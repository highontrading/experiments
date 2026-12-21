#!/usr/bin/env python3
"""plate.py LOOKDIR... : the empty set behind the person (plate.jpg), for pieces that blur or repaint only the wall.

Median of what shows around the person over the clip; what is never seen is grown inwards from its surroundings."""
import cv2, glob, numpy as np, sys
for d in sys.argv[1:]:
    S, C = sorted(glob.glob(d + "/src/*.jpg"))[::18], sorted(glob.glob(d + "/cut/*.*"))[::18]
    x, vis = [], []
    for a, c in zip(S, C):
        m = cv2.dilate(cv2.imread(c, -1)[..., 3], np.ones((19, 19), np.uint8)); x.append(cv2.imread(a)); vis.append(m < 4)
    x, vis = np.stack(x).astype(np.float32), np.stack(vis); x[~vis] = np.nan
    seen = vis.any(0); med = np.zeros(x.shape[1:], np.float32); med[seen] = np.nanmedian(x[:, seen], 0)
    out, have = med.copy(), seen.astype(np.float32)
    for s in (6, 12, 24, 48, 96, 192):
        w = cv2.GaussianBlur(seen.astype(np.float32), (0, 0), s); f = cv2.GaussianBlur(med, (0, 0), s) / np.maximum(w, 1e-6)[..., None]
        k = (have == 0) & (w > .04); out[k] = f[k]; have[k] = 1
    soft = cv2.GaussianBlur(out, (0, 0), 9); a = cv2.GaussianBlur((~seen).astype(np.float32), (0, 0), 4)[..., None]
    out = np.where(seen[..., None], out, out * (1 - a) + soft * a); cv2.imwrite(d + "/plate.jpg", np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95]); print(d)
