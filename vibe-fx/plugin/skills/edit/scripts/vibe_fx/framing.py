"""What kind of video this is, and how to frame it as a 9:16 reel.

    analyse(video, cache_dir) -> {
        "kind":   "talking" | "podcast" | "product",
        "aspect": w / h,
        "faces":  number of distinct people seen,
        "reframe": the edit.json "reframe" block that puts the speaker in the vertical frame,
        "say":    one line for the user,
    }

talking   one person on camera (selfie, studio, desk). Vertical stays as shot; a landscape shot is cropped
          around the person.
podcast   two or more people in a wide shot. The vertical crop follows whoever is talking (a camera cut at
          each speaker change, held at least HOLD seconds so it never flickers).
product   nobody on camera (product, screen recording, b-roll). Effects that cut out or follow a person are
          left out; the frame is cropped to the centre of interest.

Speaker detection is mouth motion: per face cluster, how much the lower third of the face box changes between
frames 0.2 s apart. No extra model needed (YuNet for faces, already used by the shot check).
"""
import json
import os
import subprocess

FPS = 5            # analysis frame rate
HOLD = 2.0         # shortest shot when cutting between speakers (s)
MAX_FRAMES = 900   # long videos are sampled more sparsely


def _read(video, w, h, fps):
    import numpy as np
    from vibe_engine.core import ffmpeg
    r = subprocess.run([ffmpeg(), "-v", "error", "-i", video, "-vf", f"fps={fps},scale={w}:{h}:flags=area",
                        "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True)
    n = len(r.stdout) // (w * h * 3)
    return np.frombuffer(r.stdout[:n * w * h * 3], np.uint8).reshape(n, h, w, 3)


def _cluster(xs, gap=0.18):
    """1-D clusters of face centres (fractions of width): [[centre, count], ...], biggest first."""
    out = []
    for x in sorted(xs):
        if out and x - out[-1][-1] < gap:
            out[-1].append(x)
        else:
            out.append([x])
    cl = [[sum(c) / len(c), len(c)] for c in out]
    return sorted(cl, key=lambda c: -c[1])


def _crop_x(cx, aspect):
    """reframe "x" (0..1 of the spare width) that centres a point at cx (0..1 of the source width)."""
    vis = (9 / 16) / aspect            # visible share of the width in a 9:16 crop
    if vis >= 1:
        return 0.5
    left = min(max(cx - vis / 2, 0.0), 1 - vis)
    return round(left / (1 - vis), 3)


def analyse(video, cache_dir=None, probe=None):
    st = os.stat(video)
    key = f"{os.path.abspath(video)}|{st.st_size}|{int(st.st_mtime)}|2"
    p = os.path.join(cache_dir, "framing.json") if cache_dir else None
    if p and os.path.exists(p):
        try:
            d = json.load(open(p, encoding="utf-8"))
            if d.get("key") == key:
                return d["framing"]
        except Exception:
            pass
    import cv2
    import numpy as np
    from . import director
    if probe is None:
        from vibe_engine.core import probe as _probe
        probe = _probe(video)
    W0, H0, dur = probe["width"], probe["height"], probe["duration"]
    aspect = W0 / max(H0, 1)
    fps = FPS if dur * FPS <= MAX_FRAMES else max(0.5, MAX_FRAMES / max(dur, 1))
    aw = 480 if aspect >= 1 else 288
    ah = int(round(aw / aspect / 2)) * 2
    frames = _read(video, aw, ah, fps)
    mp = director._face_model()
    det = cv2.FaceDetectorYN.create(mp, "", (aw, ah), 0.6, 0.3, 5000) if mp else None
    step = max(1, int(round(fps)))                 # faces once a second, mouths every frame
    dets = {}
    for i in range(0, len(frames), step):
        if det is None:
            break
        _, f = det.detect(frames[i])
        dets[i] = [] if f is None else [tuple(map(float, r[:4])) for r in f if r[3] > ah * 0.06]
    seen = [b for v in dets.values() for b in v]
    with_face = sum(1 for v in dets.values() if v)
    centres = [(x + w / 2) / aw for x, y, w, h in seen]
    cl = [c for c in _cluster(centres) if c[1] >= max(2, 0.25 * max(len(dets), 1))]
    faces = len(cl)
    res = {"aspect": round(aspect, 3), "faces": faces, "kind": "talking", "reframe": {"mode": "crop", "x": 0.5, "y": 0.5}}
    if not dets or with_face < 0.3 * len(dets):
        res["kind"] = "product"
        # centre of interest: where the picture changes and has detail, averaged over time
        g = frames[::max(1, len(frames) // 24)].astype(np.int16).mean(-1)
        detail = np.abs(np.diff(g, axis=2)).mean(axis=(0, 1))
        col = np.convolve(detail, np.ones(9) / 9, "same")
        cx = float((np.arange(col.size) * col).sum() / max(col.sum(), 1e-6)) / aw
        res["reframe"]["x"] = _crop_x(cx, aspect)
        res["say"] = ("no one on camera (product, screen or b-roll): effects that follow a person are left out"
                      + ("; the vertical crop is centred on the busiest part" if aspect > 0.75 else ""))
    elif faces >= 2 and aspect > 0.75:
        res["kind"] = "podcast"
        res["reframe"] = _speaker_track(frames, dets, cl, fps, aspect, aw, ah)
        n = len(res["reframe"].get("keys", []))
        res["say"] = (f"{faces} people in a wide shot (podcast/interview): the vertical crop follows whoever is "
                      f"talking ({n} camera cuts)")
    else:
        main = cl[0][0] if cl else 0.5
        res["reframe"]["x"] = _crop_x(main, aspect)
        if faces >= 2:
            res["say"] = f"{faces} people in a vertical shot: framed as shot"
        else:
            res["say"] = ("one person on camera" + (": the vertical crop is centred on them" if aspect > 0.75 else ""))
    if p:
        os.makedirs(cache_dir, exist_ok=True)
        json.dump({"key": key, "framing": res}, open(p, "w", encoding="utf-8"), indent=1)
    return res


def _speaker_track(frames, dets, cl, fps, aspect, aw, ah):
    """reframe {"mode": "track", "keys": [[src_time, x], ...]} that cuts to the active speaker."""
    import numpy as np
    people = [c[0] for c in cl[:4]]
    # a face box per person: median of detections near its centre
    boxes = []
    for cx in people:
        bs = [b for v in dets.values() for b in v if abs((b[0] + b[2] / 2) / aw - cx) < 0.1]
        boxes.append(np.median(np.array(bs), axis=0) if bs else None)
    lag = max(1, int(round(fps * 0.2)))
    act = np.zeros((len(frames), len(people)))
    g = frames.astype(np.int16).mean(-1)
    for k, b in enumerate(boxes):
        if b is None:
            continue
        x, y, w, h = b
        y0, y1 = int(y + h * 0.62), int(min(ah, y + h * 1.05))
        x0, x1 = int(max(0, x + w * 0.2)), int(min(aw, x + w * 0.8))
        if y1 <= y0 or x1 <= x0:
            continue
        m = g[:, y0:y1, x0:x1]
        d = np.abs(m[lag:] - m[:-lag]).mean(axis=(1, 2))
        act[lag:, k] = np.maximum(d - np.percentile(d, 10), 0)   # above that face's own noise floor
    # one-second windows -> who talks most, then hold
    win = max(1, int(round(fps)))
    secs = []
    for i in range(0, len(frames), win):
        a = act[i:i + win].mean(0)
        best = int(np.argmax(a))
        srt = np.sort(a)
        secs.append(best if len(a) < 2 or srt[-1] > srt[-2] * 1.15 else None)
    first = [b for b in secs[:3] if b is not None]
    who, keys, cur, since = [], [], None, -1e9
    if first:
        cur, since = max(set(first), key=first.count), 0.0
        keys.append([0.0, _crop_x(people[cur], aspect)])
    for s, b in enumerate(secs):
        t = s * win / fps
        if b is None:
            b = cur if cur is not None else 0
        if b != cur and (cur is None or t - since >= HOLD):
            # only switch if the new speaker holds the floor for the next second too
            nxt = secs[s + 1] if s + 1 < len(secs) else b
            if cur is None or nxt in (b, None):
                cur, since = b, t
                keys.append([round(t, 2), _crop_x(people[b], aspect)])
        who.append(cur)
    if not keys:
        keys = [[0.0, _crop_x(people[0], aspect)]]
    keys[0][0] = 0.0
    return {"mode": "track", "keys": keys, "y": 0.5}
