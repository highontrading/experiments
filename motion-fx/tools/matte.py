"""Cut the person out of a raw clip, frame by frame, so graphics can sit behind them.

Same method as the VIBE FX editor (MODNet matte at a 512 px short side, blended with the previous frame for
stability, then the same head / body tracking rules), written out in the layout the shared runtime reads:

  footage/<name>/src/00001.jpg    frames at 30 fps, 1080x1920
  footage/<name>/mask/00001.png   alpha matte
  footage/<name>/cut/00001.webp   the person with alpha (pre-composited)
  footage/<name>/track.json       {"fps": 30, "frames": [{head: [cx, top, halfW, chin], body: [x0, y0, x1, y1]}, ...]}

usage: python3 tools/matte.py footage/<name>.mp4 [model.onnx]
The MODNet model (Apache 2.0) is downloaded once to ~/.cache/motion-fx/modnet.onnx when not given.
"""
import json
import os
import subprocess
import sys
import urllib.request

import cv2
import numpy as np
import onnxruntime as ort

MODEL_URL = "https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx"
W, H = 1080, 1920


def model(path=None):
    if path and os.path.exists(path):
        return path
    p = os.path.join(os.path.expanduser("~/.cache/motion-fx"), "modnet.onnx")
    if not os.path.exists(p):
        os.makedirs(os.path.dirname(p), exist_ok=True)
        urllib.request.urlretrieve(MODEL_URL, p + ".part")
        os.replace(p + ".part", p)
    return p


def matte(sess, iname, rgb, prev, short=512):
    h, w = rgb.shape[:2]
    lng = int(round(short * max(h, w) / min(h, w) / 32)) * 32
    mw, mh = (short, lng) if h >= w else (lng, short)
    x = cv2.resize(rgb, (mw, mh), interpolation=cv2.INTER_AREA).astype(np.float32)
    x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
    m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
    if prev is not None:
        m = 0.7 * m + 0.3 * prev
    al = cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC)
    al = np.clip((al - 0.10) / 0.75, 0, 1)
    return m, cv2.GaussianBlur(al, (3, 3), 0)


def track_row(al):
    m = cv2.resize(al, (540, 960), interpolation=cv2.INTER_AREA) > 0.5
    ys, xs = np.nonzero(m)
    if len(ys) < 400:
        return None
    top = int(ys.min())
    cols = np.nonzero(m[top + 20:top + 55].any(0))[0]
    band = np.nonzero(m[top:top + 60].any(0))[0]
    cx = float((cols.min() + cols.max()) / 2) if len(cols) else float(band.mean())
    hw = min(max(float((cols.max() - cols.min()) / 2) if len(cols) else 30.0, 22.0), 140.0)
    return {"head": [round(cx * 2, 1), top * 2, round(hw * 2, 1), round((top + hw * 2.55) * 2, 1)],
            "body": [int(xs.min()) * 2, top * 2, int(xs.max()) * 2, int(ys.max()) * 2]}


def smooth(rows):
    for k in range(4):
        v = np.array([r["head"][k] for r in rows], float)
        sm = np.convolve(np.pad(v, 2, mode="edge"), np.ones(5) / 5, mode="valid")
        for r, x in zip(rows, sm):
            r["head"][k] = round(float(x), 1)


def main():
    src = sys.argv[1]
    out = os.path.splitext(src)[0]
    for d in ("src", "mask", "cut"):
        os.makedirs(os.path.join(out, d), exist_ok=True)
    sess = ort.InferenceSession(model(sys.argv[2] if len(sys.argv) > 2 else None), providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    # decode at 30 fps, cover-crop to exactly 1080x1920
    vf = f"fps=30,scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    rows, prev, i, last = [], None, 0, None
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        prev, al = matte(sess, iname, rgb, prev)
        a8 = (al * 255).astype(np.uint8)
        name = f"{i + 1:05d}"
        cv2.imwrite(os.path.join(out, "src", name + ".jpg"), bgr, [cv2.IMWRITE_JPEG_QUALITY, 94])
        cv2.imwrite(os.path.join(out, "mask", name + ".png"), a8)
        cv2.imwrite(os.path.join(out, "cut", name + ".webp"), np.dstack([bgr, a8]), [cv2.IMWRITE_WEBP_QUALITY, 92])
        r = track_row(al) or last or {"head": [540, 560, 120, 860], "body": [300, 560, 780, 1920]}
        rows.append(json.loads(json.dumps(r))); last = r
        i += 1
        if i % 60 == 0:
            print(f"  {i} frames", flush=True)
    dec.wait()
    smooth(rows)
    with open(os.path.join(out, "track.json"), "w") as f:
        json.dump({"fps": 30, "frames": rows}, f)
    print(f"{i} frames -> {out}")


if __name__ == "__main__":
    main()
