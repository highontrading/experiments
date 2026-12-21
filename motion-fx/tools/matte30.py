"""Matte the retimed 30 fps clips (tools/smooth.sh) at 720x1280: footage/m/<name>/{src/*.jpg, mask/*.png, track.json}.

usage: python3 tools/matte30.py model.onnx name [name...]
Same MODNet matte and track rules as tools/matte.py. The alpha is smoothed over time in both directions (no lag behind
a moving hand) and the head / body track is low-passed, so nothing anchored to a person can shiver.
"""
import json, os, subprocess, sys
import cv2
import numpy as np
import onnxruntime as ort
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from matte import track_row

W, H = 720, 1280
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "footage")


def lowpass(v, s):
    r = int(3 * s); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    return np.convolve(np.pad(v, r, mode="edge"), k, mode="valid")


def main():
    so = ort.SessionOptions(); so.intra_op_num_threads = int(os.environ.get("THREADS", "4"))
    sess = ort.InferenceSession(sys.argv[1], so, providers=["CPUExecutionProvider"]); iname = sess.get_inputs()[0].name
    for name in sys.argv[2:]:
        out = os.path.join(ROOT, "m", name)
        for d in ("src", "mask"):
            os.makedirs(os.path.join(out, d), exist_ok=True)
        dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", os.path.join(ROOT, "smooth", name + ".mp4"), "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
        ms = []
        while True:
            b = dec.stdout.read(W * H * 3)
            if len(b) < W * H * 3:
                break
            f = np.frombuffer(b, np.uint8).reshape(H, W, 3)
            cv2.imwrite(os.path.join(out, "src", f"{len(ms) + 1:05d}.jpg"), f, [cv2.IMWRITE_JPEG_QUALITY, 95])
            x = cv2.resize(f[..., ::-1], (512, 896), interpolation=cv2.INTER_AREA).astype(np.float32)
            ms.append(np.clip(sess.run(None, {iname: ((x / 255 - .5) / .5).transpose(2, 0, 1)[None]})[0][0, 0], 0, 1).astype(np.float16))
        rows, last = [], None
        for i in range(len(ms)):
            a, c = ms[max(0, i - 1)], ms[min(len(ms) - 1, i + 1)]
            m = (0.2 * a + 0.6 * ms[i] + 0.2 * c).astype(np.float32)
            al = np.clip((cv2.resize(m, (W, H), interpolation=cv2.INTER_CUBIC) - .10) / .75, 0, 1)
            al = cv2.GaussianBlur(al, (3, 3), 0)
            # keep the person only: drop specks that are not connected to the main shape
            n, lab, st, _ = cv2.connectedComponentsWithStats((al > .3).astype(np.uint8))
            if n > 2:
                keep = 1 + int(st[1:, 4].argmax())
                al = al * cv2.dilate((lab == keep).astype(np.uint8), np.ones((9, 9), np.uint8))
            cv2.imwrite(os.path.join(out, "mask", f"{i + 1:05d}.png"), (al * 255).astype(np.uint8))
            r = track_row(cv2.resize(al, (1080, 1920))) or last; rows.append(json.loads(json.dumps(r))); last = r
        for key in ("head", "body"):
            for k in range(4):
                v = lowpass(np.array([r[key][k] for r in rows], float), 7)
                for r, x in zip(rows, v):
                    r[key][k] = round(float(x), 1)
        json.dump({"fps": 30, "frames": rows}, open(os.path.join(out, "track.json"), "w"))
        h = np.array([r["head"] for r in rows]); b = np.array([r["body"] for r in rows])
        print(f"{name}: {len(rows)} frames  head {np.median(h, 0).round().tolist()} body {np.median(b, 0).round().tolist()}", flush=True)


if __name__ == "__main__":
    main()
