"""Prepare the PURPLE base clip for the effects engine.

  build/src/NNNNN.jpg    1080x1920 footage frames (made by ffmpeg, 24 fps source)
  build/mask/NNNNN.png   full-res greyscale alpha of the person (MODNet)
  build/track.json       per frame: head box [cx, top, halfW, chin], body box [x0, y0, x1, y1], hands hint
  build/plate.jpg        the empty set, aligned to the footage frame

usage: python3 engine/prep.py
"""
import glob
import json
import os

import cv2
import numpy as np
import onnxruntime as ort

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, "build")
MODEL = os.path.expanduser("~/.cache/vibe-editor/modnet.onnx")
MW, MH = 512, 896


def masks():
    os.makedirs(os.path.join(B, "mask"), exist_ok=True)
    sess = ort.InferenceSession(MODEL, providers=["CPUExecutionProvider"])
    iname = sess.get_inputs()[0].name
    files = sorted(glob.glob(os.path.join(B, "src", "*.jpg")))
    for fn in files:
        out = os.path.join(B, "mask", os.path.basename(fn).replace(".jpg", ".png"))
        if os.path.exists(out):
            continue
        im = cv2.cvtColor(cv2.imread(fn), cv2.COLOR_BGR2RGB)
        x = cv2.resize(im, (MW, MH), interpolation=cv2.INTER_AREA).astype(np.float32)
        x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
        m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
        al = cv2.resize(m, (1080, 1920), interpolation=cv2.INTER_CUBIC)
        al = np.clip((al - 0.10) / 0.75, 0, 1)
        al = cv2.GaussianBlur(al, (3, 3), 0)
        cv2.imwrite(out, (al * 255).astype(np.uint8))
    return files


def track(files):
    rows = []
    for fn in files:
        m = cv2.imread(os.path.join(B, "mask", os.path.basename(fn).replace(".jpg", ".png")), 0) > 128
        ys, xs = np.nonzero(m)
        if len(ys) == 0:
            rows.append(None)
            continue
        top = int(ys.min())
        # head = mask rows from top to top+~150 px (at this framing the head is ~190 px tall)
        band = m[top:top + 120]
        bx = np.nonzero(band.any(0))[0]
        cols = np.nonzero(m[top + 40:top + 110].any(0))[0]
        cx = float((cols.min() + cols.max()) / 2) if len(cols) else float(bx.mean())
        hw = float((cols.max() - cols.min()) / 2) if len(cols) else 60.0
        chin = top + int(hw * 2.55)
        rows.append({"head": [round(cx, 1), top, round(hw, 1), chin],
                     "body": [int(xs.min()), top, int(xs.max()), int(ys.max())]})
    # smooth head track (AI masks jitter by a few px)
    for k in range(4):
        vals = np.array([r["head"][k] for r in rows], dtype=float)
        ker = np.ones(5) / 5
        sm = np.convolve(np.pad(vals, 2, mode="edge"), ker, mode="valid")
        for r, v in zip(rows, sm):
            r["head"][k] = round(float(v), 1)
    json.dump({"fps": 24, "n": len(rows), "frames": rows}, open(os.path.join(B, "track.json"), "w"))
    return rows


def plate():
    """Align the empty-set photo to the footage: match the background of frame 0 outside the person."""
    src = cv2.imread(os.path.join(B, "src", "00001.jpg"))
    msk = cv2.imread(os.path.join(B, "mask", "00001.png"), 0)
    emp = cv2.imread(os.path.join(ROOT, "assets", "footage", "empty_raw.jpg"))
    bgmask = (cv2.dilate(msk, np.ones((61, 61), np.uint8)) < 20).astype(np.uint8) * 255
    orb = cv2.SIFT_create(4000)
    k1, d1 = orb.detectAndCompute(cv2.cvtColor(emp, cv2.COLOR_BGR2GRAY), None)
    k2, d2 = orb.detectAndCompute(cv2.cvtColor(src, cv2.COLOR_BGR2GRAY), bgmask)
    good = []
    if d1 is not None and d2 is not None:
        mt = cv2.BFMatcher().knnMatch(d1, d2, k=2)
        good = [a for a, b in mt if a.distance < 0.72 * b.distance]
    print("plate matches:", len(good))
    if len(good) >= 25:
        p1 = np.float32([k1[g.queryIdx].pt for g in good])
        p2 = np.float32([k2[g.trainIdx].pt for g in good])
        A, inl = cv2.estimateAffinePartial2D(p1, p2, method=cv2.RANSAC, ransacReprojThreshold=4)
        print("affine:", A.round(3).tolist(), "inliers:", int(inl.sum()))
        out = cv2.warpAffine(emp, A, (1080, 1920), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    else:
        out = cv2.resize(emp, (1080, 1920), interpolation=cv2.INTER_LANCZOS4)
    # colour-match the plate to the footage background (mean/std per channel in Lab)
    a = cv2.cvtColor(out, cv2.COLOR_BGR2LAB).astype(np.float32)
    s = cv2.cvtColor(src, cv2.COLOR_BGR2LAB).astype(np.float32)
    sel = bgmask > 0
    for c in range(3):
        am, asd = a[..., c][sel].mean(), a[..., c][sel].std() + 1e-3
        sm, ssd = s[..., c][sel].mean(), s[..., c][sel].std() + 1e-3
        a[..., c] = (a[..., c] - am) * (ssd / asd) + sm
    out = cv2.cvtColor(np.clip(a, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)
    cv2.imwrite(os.path.join(B, "plate.jpg"), out, [cv2.IMWRITE_JPEG_QUALITY, 94])
    # check: blend for eyeballing
    chk = src.copy()
    chk[sel] = (0.5 * src[sel] + 0.5 * out[sel]).astype(np.uint8)
    cv2.imwrite(os.path.join(B, "plate_check.jpg"), np.hstack([src, out, chk])[::3, ::3])


def cuts():
    """person RGBA webp per frame (pre-composited cut-out)"""
    os.makedirs(os.path.join(B, "cut"), exist_ok=True)
    for fn in sorted(glob.glob(os.path.join(B, "src", "*.jpg"))):
        out = os.path.join(B, "cut", os.path.basename(fn).replace(".jpg", ".webp"))
        if os.path.exists(out):
            continue
        im = cv2.imread(fn)
        m = cv2.imread(os.path.join(B, "mask", os.path.basename(fn).replace(".jpg", ".png")), 0)
        rgba = np.dstack([im, m])
        cv2.imwrite(out, rgba, [cv2.IMWRITE_WEBP_QUALITY, 92])


if __name__ == "__main__":
    import subprocess
    if not glob.glob(os.path.join(B, "src", "*.jpg")):
        os.makedirs(os.path.join(B, "src"), exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(ROOT, "assets", "footage", "base_raw.mp4"),
                        "-vf", "scale=1080:1920:flags=lanczos", "-q:v", "2", os.path.join(B, "src", "%05d.jpg")], check=True)
    fs = masks()
    rs = track(fs)
    print("frames", len(rs), "head f0", rs[0]["head"], "body f0", rs[0]["body"])
    plate()
    cuts()
