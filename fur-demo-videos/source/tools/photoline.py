# usage: python3 -I photoline.py photo.jpg out_prefix key=val...
# keys: w=1100 (output width) crop=x0,y0,x1,y1 (fractions) ell=cx,cy,rx,ry (fractions of output) feather=0.35
#       sig=1.6 p=20 eps=-0.02 phi=50 minsz=60 keepred=0 gamma=1.0 inv=0
# outputs: _photo.png (RGBA graded duotone, alpha=soft vignette), _ink.png, _time.png
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.graph import MCP_Geometric
src, pre = sys.argv[1], sys.argv[2]
kv = dict(a.split('=') for a in sys.argv[3:])
f = lambda k, d: float(kv.get(k, d))
im = Image.open(src).convert('RGB')
if 'crop' in kv:
    c = [float(v) for v in kv['crop'].split(',')]
    im = im.crop((int(c[0]*im.width), int(c[1]*im.height), int(c[2]*im.width), int(c[3]*im.height)))
W = int(f('w', 1100)); H = int(round(im.height * W / im.width))
im = im.resize((W, H), Image.LANCZOS)
rgb = np.asarray(im).astype(np.float32) / 255
L = rgb @ np.array([0.299, 0.587, 0.114], np.float32)
# normalise tones
lo, hi = np.percentile(L, 1), np.percentile(L, 99.5)
L = np.clip((L - lo) / (hi - lo), 0, 1) ** f('gamma', 1.0)
if f('inv', 0): L = 1 - L
# soft elliptical vignette mask
e = [float(v) for v in kv.get('ell', '0.5,0.5,0.5,0.5').split(',')]
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx / W - e[0]) / e[2]) ** 2 + ((yy / H - e[1]) / e[3]) ** 2)
fe = f('feather', 0.35)
mask = np.clip((1 - r) / fe, 0, 1); mask = mask * mask * (3 - 2 * mask)
fr = np.minimum(np.minimum(yy, H - 1 - yy), np.minimum(xx, W - 1 - xx)) / (0.07 * min(H, W))
fr = np.clip(fr, 0, 1); mask = mask * fr * fr * (3 - 2 * fr)
lsub = np.ones_like(mask); al = None
if 'subj' in kv:
    from rembg import remove, new_session
    al = np.asarray(remove(im, session=new_session(kv['subj']), only_mask=True, post_process_mask=True)).astype(np.float32) / 255
    al0 = al.copy(); al = nd.grey_dilation(al, size=int(W * f('dil', 0.012)) | 1)
    soft = np.clip(nd.gaussian_filter(al, W * f('soft', 0.025)), 0, 1)
    bgk = f('bgk', 0.3)
    mask = mask * (bgk + (1 - bgk) * soft)
    lsub = np.clip(nd.gaussian_filter(al, W * 0.008) * 1.5, 0, 1)
    Image.fromarray((al * 255).astype(np.uint8)).save(pre + '_subj.png')
# duotone grade: maroon-black -> warm sepia -> cream
stops = np.array([[0, 14, 3, 7], [0.38, 74, 32, 24], [0.72, 185, 138, 94], [1.0, 244, 231, 210]], np.float32)
col = np.stack([np.interp(L, stops[:, 0], stops[:, k]) for k in (1, 2, 3)], -1) / 255
if f('keepred', 0):
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    red = np.clip((R - np.maximum(G, B)) * 3.0 - 0.3, 0, 1)
    red = nd.gaussian_filter(red, 1.5)
    deep = np.stack([R * 0.95, G * 0.55, B * 0.55], -1)
    col = col * (1 - red[..., None] * 0.85) + deep * red[..., None] * 0.85
Image.fromarray((np.dstack([np.clip(col, 0, 1), mask]) * 255).astype(np.uint8), 'RGBA').save(pre + '_photo.png')
# XDoG lines from a 2x upsampled, lightly smoothed luminance
up = 2
L2 = np.asarray(Image.fromarray((L * 255).astype(np.uint8)).resize((W * up, H * up), Image.LANCZOS)).astype(np.float32) / 255
L2 = nd.median_filter(L2, 3)
sig = f('sig', 1.6); P = f('p', 20); eps = f('eps', -0.02); phi = f('phi', 50)
g1 = nd.gaussian_filter(L2, sig); g2 = nd.gaussian_filter(L2, sig * 1.6)
D = (1 + P) * g1 - P * g2
ink = np.clip(1 - np.where(D >= eps, 1.0, 1 + np.tanh(phi * (D - eps))), 0, 1)
m2 = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize((W * up, H * up), Image.BILINEAR)).astype(np.float32) / 255
if f('contour', 0):
    A2 = np.asarray(Image.fromarray((al0 * 255).astype(np.uint8)).resize((W * up, H * up), Image.BILINEAR)).astype(np.float32) / 255
    A2 = nd.gaussian_filter(A2, 1.5); ins = A2 > 0.5
    ink = (ins ^ nd.binary_erosion(ins, iterations=2)).astype(np.float32)
    ink = nd.gaussian_filter(ink, 0.7) * 1.5
ink *= np.clip(m2 * 1.6 - 0.25, 0, 1)
ink *= np.asarray(Image.fromarray(lsub.astype(np.float32), 'F').resize((W * up, H * up), Image.BILINEAR))
m = ink > 0.3
lab, n = nd.label(m, structure=np.ones((3, 3)))
sz = nd.sum(m, lab, range(1, n + 1))
ink[np.isin(lab, np.where(sz < f('minsz', 60) * up * up)[0] + 1)] = 0
m = ink > 0.3
lab, n = nd.label(m, structure=np.ones((3, 3)))
Hh, Ww = m.shape
y2, x2 = np.mgrid[0:Hh, 0:Ww]
sweep = (y2 / Hh * 0.75 + x2 / Ww * 0.25)
seeds = []; t0 = np.zeros(n + 1, np.float32)
for k, sl in enumerate(nd.find_objects(lab)):
    ys, xs = np.nonzero(lab[sl] == k + 1)
    j = np.argmin(ys * 10 + xs); y0, x0 = ys[j] + sl[0].start, xs[j] + sl[1].start
    seeds.append((y0, x0)); t0[k + 1] = sweep[y0, x0]
cost = np.where(m, 1.0, np.inf)
dist, _ = MCP_Geometric(cost).find_costs(seeds)
T = t0[lab] + np.where(m, dist, 0) / (max(Hh, Ww) * 0.9)
T = np.minimum(T, sweep + 0.25)
idx = nd.distance_transform_edt(~m, return_distances=False, return_indices=True)
T = T[idx[0], idx[1]]
lo, hi = np.percentile(T[m], 0.5), np.percentile(T[m], 99.5)
T = np.clip((T - lo) / (hi - lo), 0, 1) * 0.94
ink_o = np.clip(np.asarray(Image.fromarray(ink.astype(np.float32), 'F').resize((W, H), Image.BOX)) * 1.35, 0, 1)
T_o = np.clip(np.asarray(Image.fromarray(T.astype(np.float32), 'F').resize((W, H), Image.BILINEAR)), 0, 1)
T_o[ink_o < 0.02] = 1
Image.fromarray((ink_o * 255).astype(np.uint8)).save(pre + '_ink.png')
Image.fromarray((T_o * 255).astype(np.uint8)).save(pre + '_time.png')
print(pre, W, H, 'components', n)
