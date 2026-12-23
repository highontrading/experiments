"""The user's two pictures, moving. sky.jpg: clouds drift towards us over still hills (whole reel, plus front.png = the near hill as a mask).
pool.webp: the light net ripples like water, drawn again as crisp grain (8 s loop). usage: python3 promo/bg2.py sky|pool [frame ...]"""
import os, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D); from timing import total
cv2.setNumThreads(1); W, H = 1080, 1920; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); ss = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
SKY = cv2.imread(f"{D}/bg/sky.jpg").astype(np.float32); b, g, r = cv2.split(cv2.GaussianBlur(SKY, (0, 0), 2)); land = ((g > b + 6) & (yy > 1500)).astype(np.uint8)
hor = np.array([np.argmax(land[1500:, x]) + 1500 for x in range(W)], np.float32); hor = cv2.GaussianBlur(cv2.medianBlur(hor[None].astype(np.float32), 5), (0, 0), 3)[0]
hill = ss(yy, hor[None] + 1, hor[None] + 5)[..., None]          # a touch inside the edge, so the cut-out's white rim stays with the old sky
base = SKY.copy()                                                       # sky without the hills: the last clean rows run on below the horizon
for x in range(W): h0 = int(hor[x]) - 14; base[h0:, x] = base[h0 - np.arange(1, H - h0 + 1), x]
base = np.where((yy > hor[None] - 14)[..., None], cv2.GaussianBlur(base, (0, 0), 1.2), base)
NEAR = np.interp(np.arange(W), [0, 120, 250, 420, 620, 800, 940, 1079], [1748, 1724, 1714, 1717, 1737, 1766, 1792, 1822]).astype(np.float32); NEAR = cv2.GaussianBlur(NEAR[None], (0, 0), 40)[0]


def sky(f):
    n = round(total(1) * 30); t = f / 30; z = 1 + .17 * f / n; cx, cy = 560, 1330; q = 2 * np.pi * t
    u = cx + (xx - cx) / z + 7 * np.sin(yy / 210 + q / 9) + 4 * np.sin(xx / 150 - q / 7); v = cy + (yy - cy) / z + 6 * np.sin(xx / 240 + q / 8) + 3 * np.sin(yy / 130 + q / 11)
    s = cv2.remap(base, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    w = .5 + .5 * np.sin(xx / 330 + yy / 190 - q / 6.5); gr = SKY * (.93 + .15 * w ** 2)[..., None]                 # light passing over the grass
    cv2.imwrite(f"{D}/build/bg/sky/{f + 1:04d}.jpg", np.clip(s * (1 - hill) + gr * hill, 0, 255).astype(np.uint8), [1, 92])


P = cv2.imread(f"{D}/bg/pool.webp").astype(np.float32); L = P.mean(2); dens = np.clip((cv2.GaussianBlur(L, (0, 0), 1.25) - 66) / 118, 0, 1); dens = cv2.resize(dens, (W + 160, H + 200), interpolation=cv2.INTER_CUBIC); dens = cv2.GaussianBlur(dens, (0, 0), 1.1)
rn = np.random.default_rng(4).random((H, W)).astype(np.float32); rn = rn - cv2.GaussianBlur(rn, (0, 0), 1.6); rn = np.argsort(np.argsort(rn[:480, :540].ravel())).reshape(480, 540).astype(np.float32) / (480 * 540); rn = np.tile(rn, (4, 2)); th = cv2.resize(rn, (W * 2, H * 2), interpolation=cv2.INTER_CUBIC)[:H, :W]
wv = (.25 + .25 * np.sin((xx + yy) * 2 * np.pi / 6.2) + .25 + .25 * np.sin((xx - yy) * 2 * np.pi / 6.2)); TH = np.clip(.44 * th + .56 * (1 - (1 - np.abs(np.sin((xx * .94 + yy * .34) * np.pi / 6.6))) * .5 - (1 - np.abs(np.sin((xx * .34 - yy * .94) * np.pi / 6.6))) * .5), 0, 1); BL, CR = np.array([146, 53, 17], np.float32), np.array([190, 217, 214], np.float32)


def pool(f):
    p = 2 * np.pi * f / 240; u = xx + 80 + 13 * np.sin(yy / 170 + p) + 8 * np.sin(xx / 120 + yy / 260 - 2 * p) + 5 * np.sin(yy / 62 + xx / 200 + 2 * p); v = yy + 100 + 15 * np.sin(xx / 190 - p) + 9 * np.sin(yy / 140 + xx / 300 + 2 * p) + 4 * np.sin(xx / 70 - yy / 160 - 3 * p)
    d = cv2.remap(dens, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR); sh = 1 + .16 * np.sin(xx / 260 + p) * np.sin(yy / 330 - p); d = np.clip(d * sh, 0, 1); a = .95 * ss(d ** .84 * .93, TH - .15, TH + .15) * ss(d, .015, .10)
    base_ = BL * (.95 + .22 * d + .06 * np.sin(yy / 500 + p))[..., None]; cv2.imwrite(f"{D}/build/bg/pool/{f + 1:04d}.jpg", np.clip(base_ * (1 - a[..., None]) + CR * a[..., None], 0, 255).astype(np.uint8), [1, 92])


if __name__ == "__main__":
    k = sys.argv[1]; os.makedirs(f"{D}/build/bg/{k}", exist_ok=True); n = 240 if k == "pool" else round(total(1) * 30) + 2; fr = [int(q) for q in sys.argv[2:]] or range(n)
    if k == "sky": a = np.zeros((H, W, 4), np.uint8); a[..., 3] = (255 * ss(yy, NEAR[None] - 3, NEAR[None] + 9)).astype(np.uint8); cv2.imwrite(f"{D}/build/bg/front.png", a)
    with ProcessPoolExecutor(3) as p: list(p.map(globals()[k], fr, chunksize=8))
    print(k, "done", len(fr))
