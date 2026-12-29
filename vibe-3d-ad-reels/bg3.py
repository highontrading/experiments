"""Four pictures, moving: the soft shapes drift, the texture is drawn new and sharp at full size. 10 s seamless loops -> build/bg/<name>/0001.jpg
led: a wall of lamps, the light flows behind a grid that stands still. lime, green: blurred colour under fine film grain. stars: the picture itself, bent like cloth behind frosted glass.
usage: python3 bg3.py led|lime|stars|green [frame ...]"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); cv2.setNumThreads(1); W, H, N = 1080, 1920, 300; K = sys.argv[1] if len(sys.argv) > 1 else "led"
src = cv2.imread(f"{D}/bg/{K}.png")[..., :3]


def field(img, w, h, mx, my):      # the picture, soft, with a mirrored border to drift into
    a = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA if img.shape[1] > w else cv2.INTER_CUBIC); return cv2.copyMakeBorder(a, my, my, mx, mx, cv2.BORDER_REFLECT_101)


def flow(x, y, p, a):      # a slow swirl that returns to its start; x, y in 0..1
    s = np.sin; return a * (s(5.1 * y + p) + .6 * s(3.7 * x - 4.3 * y - p + 1.3) + .35 * s(9 * y + 4 * x + 2 * p)), a * (1.15 * s(4.4 * x - p + .8) + .7 * s(3.1 * y + 5.2 * x + p) + .3 * s(8 * x - 6 * y - 2 * p))


if K == "led":
    P = 11.25; nx, ny = int(W / P) + 1, int(H / P) + 1; low = cv2.GaussianBlur(src.astype(np.float32), (0, 0), 5); F = field(low, nx * 4, ny * 4, 80, 80)
    gy, gx = np.mgrid[0:ny, 0:nx].astype(np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); ix, iy = np.clip((xx / P).astype(int), 0, nx - 1), np.clip((yy / P).astype(int), 0, ny - 1); dist = np.hypot(xx - (ix + .5) * P, yy - (iy + .5) * P)
else:
    q = 1 if K == "stars" else 4; w, h = W // q, H // q; m = 200 // q
    if K == "stars": s = src[: int(src.shape[1] * H / W * 1.08)]; F = field(s, w, h, m, m)
    else: F = field(cv2.GaussianBlur(src[:, 4:-6], (0, 0), 7), w, h, m, m).astype(np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); r = np.random.default_rng(5); G = [cv2.GaussianBlur(r.normal(0, 1, (H + 64, W + 64)).astype(np.float32), (0, 0), .75) for _ in range(4)] if q > 1 else []; G = [g / g.std() for g in G]; SP = r.random((H + 64, W + 64)).astype(np.float32)


def one(f):
    p = 2 * np.pi * f / N
    if K == "led":
        u, v = flow(gx / nx, gy / ny, p, 20); c = cv2.remap(F, gx * 4 + 80 + u, gy * 4 + 80 + v, cv2.INTER_LINEAR); c = np.clip(c / 150, 0, 1.6); b = c.max(2); rad = 1.0 + 3.9 * np.clip(b, 0, 1) ** .6; rd = rad[iy, ix]; on = np.clip(rd - dist + .6, 0, 1)[..., None]
        core = c / np.maximum(b[..., None], .02); lit = (core * np.clip(b, .035, 1)[..., None] ** .85 * 235)[iy, ix]; glow = cv2.resize(cv2.GaussianBlur(np.clip(c, 0, 1) * 62, (0, 0), 1.4), (W, H), interpolation=cv2.INTER_LINEAR); o = lit * on + glow * (1 - on) * .55
    elif K == "stars":
        u, v = flow(xx / W, yy / H, p, 24); o = cv2.remap(F, xx + 200 + u, yy + 200 + v, cv2.INTER_LINEAR).astype(np.float32)
    else:
        u, v = flow(xx / w, yy / h, p, 13); c = cv2.resize(cv2.remap(F, xx + m + u, yy + m + v, cv2.INTER_LINEAR), (W, H), interpolation=cv2.INTER_CUBIC); i = np.random.default_rng(f).integers(0, 64, 2); g = G[f % 4][i[0]:i[0] + H, i[1]:i[1] + W]; L = c.mean(2)
        if K == "green": o = c + (g * 10.5)[..., None]
        else:
            dark = (np.clip((104 - L) / 26, 0, 1) * np.clip((c[..., 1] - c[..., 0] + 6) / 14, 0, 1))[..., None]; c = c * (1 - dark) + dark * np.array([44, 40, 34], np.float32)      # near black, with sparks of lime
            amp = np.interp(L, [40, 70, 130, 160, 200], [13, 19, 19, 12, 9]); o = c + (g * amp)[..., None]; sp = SP[i[1]:i[1] + H, i[0]:i[0] + W]; o = np.where(sp[..., None] < .2 * dark, np.array([44, 196, 158], np.float32) * (.45 + .55 * sp[..., None] / .2), o)
    cv2.imwrite(f"{D}/build/bg/{K}/{f + 1:04d}.jpg", np.clip(o, 0, 255).astype(np.uint8), [1, 90])


if __name__ == "__main__":
    os.makedirs(f"{D}/build/bg/{K}", exist_ok=True); fr = [int(x) for x in sys.argv[2:]] or range(N)
    with ProcessPoolExecutor(4 if len(fr) > 3 else 1) as p: list(p.map(one, fr, chunksize=8))
    print(K, "done", len(fr))
