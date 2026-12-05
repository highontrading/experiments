"""v2 prep: gentle cut plan, source frames, person tracking, clean voice track.

Only long silences and the fluffed retake are removed; every remaining cut becomes a
face-aligned morph dissolve (see story.py), so the reel breathes instead of jump-cutting.

usage: python3 v2/prep.py <man|woman>
"""
import json
import os
import subprocess
import sys

import numpy as np
import soundfile as sf

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/scripts"
FPS, W, H, SR = 30, 1080, 1920, 48000

# source-time segments to keep (cut points sit in the middle of silences, >=0.3 s from speech)
SEGMENTS = {
    "man": [(0.82, 8.95), (9.80, 14.58), (15.68, 20.98), (22.82, 29.86)],
    "woman": [(0.82, 14.58), (16.22, 21.10), (23.40, 29.98)],
}
XFADE_AUDIO = 0.22


def build_dir(job):
    d = os.path.join(WS, "v2build", job)
    os.makedirs(d, exist_ok=True)
    return d


def extract_frames(job, d):
    src = os.path.join(d, "src")
    if os.path.isdir(src) and len(os.listdir(src)) > 800:
        return
    os.makedirs(src, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(WS, "inbox", f"{job}-raw.mp4"),
                    "-vf", "scale=1080:1920:flags=lanczos", "-q:v", "2", os.path.join(src, "%05d.jpg")], check=True)


def track(job, d):
    """Per source frame: head centre x, head top y, head width, chin y (1080x1920 coords)."""
    out = os.path.join(d, "track.json")
    if os.path.exists(out):
        return json.load(open(out))
    sys.path.insert(0, ENGINE)
    from vibe_engine import ai
    import onnxruntime as ort
    from PIL import Image
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    MW, MH = ai.mask_size(W, H, False)
    files = sorted(os.listdir(os.path.join(d, "src")))
    res = []
    for k, f in enumerate(files):
        img = np.asarray(Image.open(os.path.join(d, "src", f)).convert("RGB").resize((MW, MH), Image.BILINEAR)).astype(np.float32)
        x = ((img / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1) > 0.5
        rows = m.sum(1)
        ys = np.nonzero(rows > 3)[0]
        if len(ys) == 0:
            res.append(None)
            continue
        top = ys[0]
        band = m[top: top + int(0.075 * MH)]
        xs = np.nonzero(band.any(0))[0]
        cx = float(np.nonzero(band)[1].mean())
        hw = float(band[int(band.shape[0] * 0.6):].sum(1).max()) if band.shape[0] > 4 else float(len(xs))
        # chin: first row below the head where the mask widens sharply (shoulders) ~ approximated
        widths = rows[top: top + int(0.25 * MH)]
        sh = np.nonzero(widths > hw * 1.9)[0]
        chin = top + (sh[0] if len(sh) else int(0.11 * MH))
        res.append({"cx": cx * W / MW, "top": top * H / MH, "hw": hw * W / MW, "chin": chin * H / MH})
        if k % 150 == 0:
            print(f"  track {k}/{len(files)}", flush=True)
    # fill gaps
    last = next(r for r in res if r)
    for i, r in enumerate(res):
        if r is None:
            res[i] = last
        last = res[i]
    json.dump(res, open(out, "w"))
    return res


def voice(job, d, segs):
    """Cut voice from the raw take with equal-power crossfades at every cut, cleaned up."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(WS, "inbox", f"{job}-raw.mp4"), "-vn",
                        "-af", "highpass=f=85,afftdn=nr=8:nf=-44,lowpass=f=15500,"
                               "acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2",
                        "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    a = np.frombuffer(r.stdout, np.float32).reshape(-1, 2)
    h = XFADE_AUDIO / 2
    total = sum(b - s for s, b in segs)
    out = np.zeros((int(total * SR) + SR, 2), np.float32)
    o = 0.0
    for k, (s, b) in enumerate(segs):
        s0 = s - (h if k > 0 else 0)
        b0 = b + (h if k < len(segs) - 1 else 0)
        piece = a[int(s0 * SR): int(b0 * SR)].copy()
        n = int(XFADE_AUDIO * SR)
        t = np.linspace(0, 1, n)[:, None]
        if k > 0:
            piece[:n] *= np.sin(t * np.pi / 2)
        if k < len(segs) - 1:
            piece[-n:] *= np.cos(t * np.pi / 2)
        i = int((o - (h if k > 0 else 0)) * SR)
        out[i: i + len(piece)] += piece[: len(out) - i]
        o += b - s
    out = out[: int(total * SR)]
    f = int(0.03 * SR)
    out[:f] *= np.linspace(0, 1, f)[:, None]
    out[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))[:, None]
    sf.write(os.path.join(d, "voice.wav"), out, SR, subtype="FLOAT")
    return total


def main():
    job = sys.argv[1]
    d = build_dir(job)
    segs = SEGMENTS[job]
    extract_frames(job, d)
    tr = track(job, d)
    total = voice(job, d, segs)
    print(f"{job}: {len(segs)} segments, {len(segs) - 1} cuts, {total:.2f}s, {len(tr)} tracked frames")


if __name__ == "__main__":
    main()
