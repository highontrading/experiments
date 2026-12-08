"""Clean plate for the STUDIO CHAIR pack: the seamless backdrop with the man AND the chair removed.
The backdrop is a smooth grey-blue seamless, so we fit a smooth 2-D polynomial per Lab channel to the
background pixels (outside a dilated union of all person masks) and add matched grain."""
import glob, os, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(ROOT, "build")
ms = sorted(glob.glob(os.path.join(B, "mask_raw", "*.png"))) or sorted(glob.glob(os.path.join(B, "mask", "*.png")))
U = None
for f in ms[::6]:
    m = cv2.imread(f, 0); U = m if U is None else np.maximum(U, m)
bg = cv2.dilate((U > 10).astype(np.uint8), np.ones((71, 71), np.uint8)) == 0
src = np.median(np.stack([cv2.imread(os.path.join(B, "src", f"{i:05d}.jpg")).astype(np.float32) for i in range(1, 358, 30)]), 0)
lab = cv2.cvtColor(src.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
s = 8; h, w = 1920 // s, 1080 // s
labs = cv2.resize(lab, (w, h), interpolation=cv2.INTER_AREA); bgs = cv2.resize(bg.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); X = xx / w; Y = yy / h
deg = 5
terms = [X ** i * Y ** j for i in range(deg + 1) for j in range(deg + 1 - i)]
A = np.stack([t[bgs] for t in terms], 1)
out = np.zeros_like(labs)
for c in range(3):
    coef, *_ = np.linalg.lstsq(A, labs[..., c][bgs], rcond=None)
    out[..., c] = sum(cf * t for cf, t in zip(coef, terms))
def fit(bgs):
    A = np.stack([t[bgs] for t in terms], 1); o = np.zeros_like(labs)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(A, labs[..., c][bgs], rcond=None); o[..., c] = sum(cf * t for cf, t in zip(coef, terms))
    return o
for it in range(2):
    fit0 = cv2.resize(out, (1080, 1920), interpolation=cv2.INTER_CUBIC)
    d = lab - fit0
    key = (np.maximum(d[..., 2], d[..., 1] * 1.2) > 5) | (-d[..., 0] > 22)
    bg = bg & (cv2.dilate(key.astype(np.uint8), np.ones((41, 41), np.uint8)) == 0)
    bgs = cv2.resize(bg.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
    out = fit(bgs)
full = cv2.resize(out, (1080, 1920), interpolation=cv2.INTER_CUBIC)
# keep real pixels where we trust them (outside the dilated union), feathered
alpha = cv2.GaussianBlur(cv2.erode(bg.astype(np.uint8), np.ones((81, 81), np.uint8)).astype(np.float32), (0, 0), 22)
res = lab * alpha[..., None] + full * (1 - alpha[..., None])
rgb = cv2.cvtColor(np.clip(res, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
rng = np.random.default_rng(3); g = rng.normal(0, 1.6, (1920, 1080, 1)).astype(np.float32)
rgb = np.clip(rgb + g * (1 - alpha[..., None]), 0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(B, "plate.jpg"), rgb, [cv2.IMWRITE_JPEG_QUALITY, 94])
cv2.imwrite("/tmp/look/plate_fit.jpg", np.hstack([cv2.resize(src.astype(np.uint8), (360, 640)), cv2.resize(rgb, (360, 640))]))
# sample colours
for y in (200, 600, 1000, 1400, 1800):
    print(y, rgb[y, 100][::-1], rgb[y, 540][::-1], rgb[y, 1000][::-1])
