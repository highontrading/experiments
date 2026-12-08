# Mattes -> alpha PNGs (footage/<bg>/a/NNNN.png, 540x960, white + alpha) and meta.json
# (per frame body and head boxes in 1080x1920 coords). Clips u2net halos with birefnet keyframes
# (k/) when present. Temporal smoothing 1-2-1. Streams frames to keep memory low.
import sys, os, glob, json
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter, gaussian_filter, uniform_filter1d
bg = sys.argv[1]
root = os.path.join(os.path.dirname(__file__), "..", "footage", bg)
ms = sorted(glob.glob(os.path.join(root, "m", "*.png"))); n = len(ms)
keys = sorted(glob.glob(os.path.join(root, "k", "*.png")))
ki = np.array([int(os.path.basename(k)[:4]) - 1 for k in keys])
kcache = {}
def key(j):
    if j not in kcache:
        k = np.asarray(Image.open(keys[j]).convert("L"), dtype=np.float32) / 255
        kcache[j] = gaussian_filter(maximum_filter(k, size=21), 2)
        if len(kcache) > 4: kcache.pop(next(iter(kcache)))
    return kcache[j]
def raw(i):
    m = np.asarray(Image.open(ms[i]).convert("L"), dtype=np.float32) / 255
    if len(keys):
        j = int(np.searchsorted(ki, i))
        if j < len(ki) and ki[j] == i: kk = key(j)
        else: kk = np.maximum(key(max(0, j - 1)), key(min(len(ki) - 1, j)))
        m = np.minimum(m, kk)
    return m
os.makedirs(os.path.join(root, "a"), exist_ok=True)
frames = []; win = {}
for i in range(n):
    for j in (i - 1, i, i + 1):
        if 0 <= j < n and j not in win: win[j] = raw(j)
    for j in list(win):
        if j < i - 1: win.pop(j)
    s = 0.5 * win[i] + 0.25 * win[max(0, i - 1)] + 0.25 * win[min(n - 1, i + 1)]
    a = np.clip(s * 255, 0, 255).astype(np.uint8)
    Image.merge("LA", (Image.new("L", (540, 960), 255), Image.fromarray(a))).save(os.path.join(root, "a", os.path.basename(ms[i])))
    on = s > 0.5; ys, xs = np.nonzero(on)
    if len(ys) == 0: frames.append(None); continue
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    widths = on[y0:y0 + 120].sum(1)
    hw = float(np.median(widths[12:40])) if len(widths) > 40 else float(widths.max())
    band = np.nonzero(on[y0 + 10:y0 + 50])[1]
    hx = float(band.mean()) if len(band) else (x0 + x1) / 2
    frames.append({"body": [int(x0), int(y0), int(x1), int(y1)], "head": [hx - hw / 2, float(y0), hx + hw / 2, y0 + hw * 1.35]})
for k in ("body", "head"):
    arr = uniform_filter1d(np.array([fr[k] if fr else [0, 0, 0, 0] for fr in frames], float), 5, axis=0) * 2
    for fr, v in zip(frames, arr):
        if fr: fr[k] = [round(float(x), 1) for x in v]
json.dump({"bg": bg, "n": n, "frames": frames}, open(os.path.join(root, "meta.json"), "w"))
print(bg, n, "frames; frame 1:", frames[0])
