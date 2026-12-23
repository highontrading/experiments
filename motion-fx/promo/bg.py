"""Halftone star field behind the reels: a dot screen whose dots swell under slow four-point stars. 8 s seamless loops -> promo/build/bg/<n>/0001.jpg"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); W, H, N, P = 1080, 1920, 240, 15.5
SEED = {1: 3, 2: 11, 3: 27}


def field(n, f, X, Y):
    r = np.random.default_rng(SEED[n]); z = np.zeros_like(X); ph = 2 * np.pi * f / N
    for k in range(40):
        big = k < 7; x0, y0 = r.uniform(0, W), r.uniform(-60, H * .95); s = r.uniform(330, 520) if big else r.uniform(34, 70); a0 = r.uniform(0, np.pi / 2); q = r.uniform(0, 6.28); lv = r.uniform(.55, .95) if big else r.uniform(.4, .9)
        if big: x0 = [830, 300, 930, 700, 1010, 180, 560][k] if n == 1 else W - [830, 300, 930, 700, 1010, 180, 560][k] if n == 2 else [240, 860, 120, 640, 980, 420, 760][k]; y0 = [700, 380, 260, 940, 420, 900, 120][k] + r.uniform(-60, 60)
        a = a0 + .16 * np.sin(ph + q); x = X - x0 - 26 * np.cos(ph + q); y = Y - y0 - 20 * np.sin(ph + 2 * q); u = np.abs(x * np.cos(a) + y * np.sin(a)) / s; v = np.abs(-x * np.sin(a) + y * np.cos(a)) / s
        m = 1 if big else (1 + r.integers(1, 3)); tw = .5 + .5 * np.sin(m * ph + q); z += lv * (.55 + .45 * tw) * np.clip(1 - (np.sqrt(u) + np.sqrt(v)) ** 1.25, 0, 1) ** .9
    e = (X * .72 + Y - 1830) if n == 1 else ((W - X) * .72 + Y - 1830) if n == 2 else (Y - 1560 + 90 * np.sin(X / 300))
    return np.clip(z, 0, 1.05), 1 / (1 + np.exp(np.clip(e / 26, -40, 40)))


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
LAT = []
for o in (0, P / 2):
    i, j = np.floor((yy - o + P / 2) / P).astype(int), np.floor((xx - o + P / 2) / P).astype(int); LAT.append((i + 1, j + 1, np.hypot(yy - (i * P + o), xx - (j * P + o)), o))


def one(a):
    n, f = a; out = np.zeros((H, W), np.float32)
    for i, j, d, o in LAT:
        gy, gx = np.mgrid[-1:i.max(), -1:j.max()].astype(np.float32) * P + o; z, m = field(n, f, gx, gy)
        r = (.95 + 5.6 * z ** .75) * m; lum = (72 + 125 * z) * np.clip(m * 1.4, 0, 1); lum = lum * np.clip(gy / 420 + .35, .35, 1); out = np.maximum(out, np.clip(r[i, j] - d + .5, 0, 1) * np.clip(r[i, j] * 1.6, 0, 1) * lum[i, j])
    img = np.stack([out * 1.0, out * .985, out * .985], 2) + 4; cv2.imwrite(f"{D}/build/bg/{n}/{f + 1:04d}.jpg", np.clip(img, 0, 255).astype(np.uint8), [1, 93])


if __name__ == "__main__":
    fr = [int(q) for q in sys.argv[1:]] or range(N); [os.makedirs(f"{D}/build/bg/{n}", exist_ok=True) for n in SEED]
    with ProcessPoolExecutor(2) as p: list(p.map(one, [(n, f) for n in SEED for f in fr], chunksize=8))
