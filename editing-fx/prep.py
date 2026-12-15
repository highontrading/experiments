"""Prepare one raw clip for the Editing FX renderer.

    python3 prep.py <raw.mp4> --id walk

Writes build/<id>/:
  stt.json       word timings (ElevenLabs Scribe, cached)
  edit.json      the clean cut: kept segments, words on the output timeline, per-frame head track
  voice.wav      the cut dialogue, 48 kHz stereo, tiny fades on every cut
  src/f0001.jpg  every source frame at 1080x1920
  matte/f0001.png person matte (white + alpha) at 540x960, from MODNet

The cut drops dead air and fillers ("uh", "um") and closes long pauses, the way an editor's
first pass does. Every style in styles.js starts from this same cut and dresses the cuts its own way.
"""
import argparse, json, os, re, shutil, subprocess, sys, urllib.request
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
FILLERS = {"uh", "um", "erm", "uhm", "hmm", "ah"}
GAP_CUT = 0.45      # a pause longer than this is closed
PRE, POST = 0.10, 0.16
MODNET = os.path.join(ROOT, "build", "models", "modnet.onnx")
MODNET_URL = "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx"


def run(cmd):
    subprocess.run(cmd, check=True)


def probe(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", path])
    d = json.loads(out)
    s = d["streams"][0]
    num, den = map(int, s["r_frame_rate"].split("/"))
    return dict(w=s["width"], h=s["height"], fps=num / den, dur=float(d["format"]["duration"]))


def transcribe(raw, job):
    p = os.path.join(job, "stt.json")
    if os.path.exists(p):
        return json.load(open(p))
    wav = os.path.join(job, "stt.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-vn", "-ac", "1", "-ar", "16000", wav])
    # api.elevenlabs.io is authenticated by the session proxy; the key header is a placeholder
    out = subprocess.check_output(["curl", "-s", "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text",
                                   "-H", "xi-api-key: placeholder", "-F", "model_id=scribe_v1",
                                   "-F", "timestamps_granularity=word", "-F", "tag_audio_events=false",
                                   "-F", f"file=@{wav}"])
    d = json.loads(out)
    if "words" not in d:
        sys.exit(f"transcription failed: {out[:300]}")
    json.dump(d, open(p, "w"), indent=1)
    return d


def clean(w):
    return re.sub(r"[^\w']", "", w).lower()


def cut_list(words, dur):
    keep = [w for w in words if clean(w["text"]) not in FILLERS]
    segs = []
    for w in keep:
        if segs and w["start"] - segs[-1]["w"][-1]["end"] <= GAP_CUT:
            segs[-1]["w"].append(w)
        else:
            segs.append({"w": [w]})
    out, t = [], 0.0
    for i, s in enumerate(segs):
        a = s["w"][0]["start"] - PRE
        b = s["w"][-1]["end"] + POST
        if i > 0:
            a = max(a, (segs[i - 1]["w"][-1]["end"] + s["w"][0]["start"]) / 2)
        if i + 1 < len(segs):
            b = min(b, (s["w"][-1]["end"] + segs[i + 1]["w"][0]["start"]) / 2)
        a, b = max(0.0, a), min(dur, b)
        seg = {"src0": round(a, 3), "src1": round(b, 3), "out0": round(t, 3), "out1": round(t + b - a, 3), "words": []}
        for w in s["w"]:
            seg["words"].append({"text": w["text"], "t0": round(t + w["start"] - a, 3), "t1": round(t + w["end"] - a, 3)})
        out.append(seg)
        t += b - a
    return out, round(t, 3)


def cut_audio(raw, segs, job):
    parts = []
    for i, s in enumerate(segs):
        d = s["src1"] - s["src0"]
        parts.append(f"[0:a]atrim={s['src0']}:{s['src1']},asetpts=PTS-STARTPTS,"
                     f"afade=t=in:d=0.012,afade=t=out:st={max(0, d - 0.018):.3f}:d=0.018[a{i}]")
    fc = ";".join(parts) + ";" + "".join(f"[a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[out]"
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-ac", "2",
         os.path.join(job, "voice.wav")])


def frames(raw, job):
    d = os.path.join(job, "src")
    if os.path.isdir(d) and os.listdir(d):
        return
    os.makedirs(d, exist_ok=True)
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-vf", "scale=1080:1920:flags=lanczos", "-q:v", "2",
         os.path.join(d, "f%04d.jpg")])


def mattes(job):
    import onnxruntime as ort
    src, dst = os.path.join(job, "src"), os.path.join(job, "matte")
    names = sorted(os.listdir(src))
    raw_npz = os.path.join(job, "matte_raw.npy")
    if os.path.exists(raw_npz):
        alphas = np.load(raw_npz)
    else:
        if not os.path.exists(MODNET):
            os.makedirs(os.path.dirname(MODNET), exist_ok=True)
            urllib.request.urlretrieve(MODNET_URL, MODNET)
        so = ort.SessionOptions()
        so.intra_op_num_threads = os.cpu_count()
        sess = ort.InferenceSession(MODNET, so)
        alphas = []
        for i, n in enumerate(names):
            im = Image.open(os.path.join(src, n)).convert("RGB").resize((384, 672), Image.BILINEAR)
            x = (np.asarray(im, np.float32) / 255.0 - 0.5) / 0.5
            a = sess.run(None, {"input": x.transpose(2, 0, 1)[None]})[0][0, 0]
            alphas.append(a.astype(np.float16))
            if i % 60 == 0:
                print(f"  matte {i + 1}/{len(names)}", flush=True)
        alphas = np.stack(alphas)
        np.save(raw_npz, alphas)
    a = alphas.astype(np.float32)
    # light temporal smoothing against edge flicker
    sm = a.copy()
    sm[1:-1] = 0.25 * a[:-2] + 0.5 * a[1:-1] + 0.25 * a[2:]
    os.makedirs(dst, exist_ok=True)
    track = []
    for i, n in enumerate(names):
        m = np.clip(sm[i], 0, 1)
        # firm up the matte a little: keep soft edges, kill haze
        m = np.clip((m - 0.08) / 0.84, 0, 1)
        img = Image.fromarray((m * 255).astype(np.uint8), "L").resize((540, 960), Image.BILINEAR)
        rgba = Image.merge("RGBA", (Image.new("L", img.size, 255),) * 3 + (img,))
        rgba.save(os.path.join(dst, n.replace(".jpg", ".png")), optimize=False, compress_level=1)
        # head track from the matte: top of the head, face centre, body box
        H, W = m.shape
        rows = (m > 0.5).sum(1)
        ys = np.where(rows > W * 0.02)[0]
        if len(ys) == 0:
            track.append(None)
            continue
        top = ys[0]
        band = m[top:top + int(H * 0.09)] > 0.5
        xs = np.where(band.any(0))[0]
        cx = float(xs.mean()) / W if len(xs) else 0.5
        cols = np.where((m > 0.5).any(0))[0]
        track.append({"top": round(top / H, 4), "cx": round(cx, 4), "face": round((top + H * 0.055) / H, 4),
                      "x0": round(cols[0] / W, 4), "x1": round(cols[-1] / W, 4), "bottom": round(ys[-1] / H, 4)})
    # fill gaps and smooth the track
    last = next(t for t in track if t)
    for i, t in enumerate(track):
        track[i] = t or last
        last = track[i]
    keys = track[0].keys()
    arr = {k: np.array([t[k] for t in track]) for k in keys}
    k = np.ones(7) / 7
    for key in keys:
        v = np.pad(arr[key], 3, mode="edge")
        arr[key] = np.convolve(v, k, mode="valid")
    return [{key: round(float(arr[key][i]), 4) for key in keys} for i in range(len(track))]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("raw")
    ap.add_argument("--id", required=True)
    ap.add_argument("--title", default="")
    a = ap.parse_args()
    job = os.path.join(ROOT, "build", a.id)
    os.makedirs(job, exist_ok=True)
    raw = os.path.join(job, "raw.mp4")
    if not os.path.exists(raw):
        shutil.copy(a.raw, raw)
    info = probe(raw)
    print(f"{a.id}: {info['w']}x{info['h']} {info['fps']:.2f} fps {info['dur']:.2f} s")
    stt = transcribe(raw, job)
    words = [w for w in stt["words"] if w.get("type") == "word"]
    segs, total = cut_list(words, info["dur"])
    print(f"  transcript: {stt['text']}")
    print(f"  cut: {len(segs)} segments, {info['dur']:.1f} s -> {total:.2f} s")
    cut_audio(raw, segs, job)
    frames(raw, job)
    track = mattes(job)
    edit = {"id": a.id, "title": a.title or a.id, "src_fps": info["fps"], "src_frames": len(track), "dur": total,
            "segments": segs, "text": stt["text"], "track": track}
    json.dump(edit, open(os.path.join(job, "edit.json"), "w"))
    print(f"  wrote build/{a.id}/edit.json")


if __name__ == "__main__":
    main()
