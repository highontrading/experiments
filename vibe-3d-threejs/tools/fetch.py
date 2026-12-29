"""Real places and scanned objects from Poly Haven (CC0: free for any use, no credit needed), made ready for a scene.
  python3 -I tools/fetch.py model NAME [2k]          -> assets/models/NAME/NAME.gltf
  python3 -I tools/fetch.py place NAME YAW [SPAN]    -> assets/places/NAME/: light.json, env.hdr (reflections), bg.bin (the picture you see)
YAW is the direction the film looks at, in degrees: 0 is the middle of the panorama, 90 a quarter turn to the right. It becomes -z in the scene."""
import json, os, sys, urllib.request
import numpy as np
H = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets'); C = os.environ.get('PH_CACHE', '/tmp/ph/cache'); os.makedirs(C, exist_ok=True)
def get(url, path=None):
    r = urllib.request.Request(url, headers={'User-Agent': 'asset-fetch/1.0'})
    if path and os.path.exists(path): return path
    d = urllib.request.urlopen(r, timeout=300).read()
    if not path: return d
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path + '.part', 'wb').write(d); os.replace(path + '.part', path); return path

def model(name, res='2k'):
    f = json.loads(get(f'https://api.polyhaven.com/files/{name}'))['gltf']; g = f.get(res, f[sorted(f)[0]])['gltf']; d = f'{H}/models/{name}'
    get(g['url'], f'{d}/{name}.gltf')
    for k, v in g['include'].items():
        p = os.path.normpath(f'{d}/{k}'); assert p.startswith(d); get(v['url'], p)
    j = json.load(open(f'{d}/{name}.gltf')); print(name, [(n.get('name'), n.get('translation')) for n in j['nodes']][:40], [m['name'] for m in j['materials']])

def halton(i, b):
    f, r = 1, 0
    while i: f /= b; r += f * (i % b); i //= b
    return r

def place(name, yaw=0, span=150, look=None):
    import cv2
    f = json.loads(get(f'https://api.polyhaven.com/files/{name}'))['hdri']; res = '16k' if '16k' in f else '8k'; d = f'{H}/places/{name}'; os.makedirs(d, exist_ok=True)
    os.environ['OPENCV_IO_MAX_IMAGE_PIXELS'] = str(2 ** 40)
    img = cv2.imread(get(f[res]['hdr']['url'], f'{C}/{name}_{res}.hdr'), cv2.IMREAD_UNCHANGED)[:, :, ::-1]; h, w = img.shape[:2]
    img = np.roll(img, -int(round(yaw / 360 * w)), 1)                                    # the middle of the picture is now straight ahead (-z)
    k = w // 2048; s = cv2.resize(img, (2048, 1024), interpolation=cv2.INTER_AREA).astype(np.float64); th = (np.arange(1024) + .5) / 1024 * np.pi; ph = (np.arange(2048) + .5) / 2048 * 2 * np.pi - np.pi
    dw = (np.pi / 1024) ** 2 * np.sin(th)[:, None]; lum = s @ [.2126, .7152, .0722]; at = lambda y, x: [np.sin(th[y]) * np.sin(ph[x]), np.cos(th[y]), -np.sin(th[y]) * np.cos(ph[x])]
    y, x = np.unravel_index(lum.argmax(), lum.shape); sun = np.array(at(y, x)); T, P = np.meshgrid(th, ph, indexing='ij'); D = np.stack([np.sin(T) * np.sin(P), np.cos(T), -np.sin(T) * np.cos(P)], -1)
    near = D @ sun > np.cos(np.radians(6)); level = np.percentile(lum[near], 60) if near.any() else 1; cap = max(level * 1.5, 1e-3); over = np.where(near[..., None], s * np.clip(1 - cap / np.maximum(lum, 1e-9), 0, 1)[..., None], 0); E = (over * dw[..., None]).sum((0, 1)); rest = s - over
    up = np.maximum(D[..., 1:2], 0); Eg = (rest * up * dw[..., None]).sum((0, 1)); share = (E @ [.2126, .7152, .0722]) * max(sun[1], 0) / ((E @ [.2126, .7152, .0722]) * max(sun[1], 0) + Eg @ [.2126, .7152, .0722])
    if share < .12: E = E * 0; rest = s; Eg = (rest * up * dw[..., None]).sum((0, 1))      # no clear sun: everything comes from the sky and the lamps
    r = rest * (T < np.pi / 2)[..., None]; l2 = r @ [.2126, .7152, .0722] * dw * np.maximum(D[..., 1], .12); tot = l2.sum(); rows = np.cumsum(l2.sum(1)) / tot; out = []
    for i in range(1, 97):      # lamps that together are the sky: sent where the light is
        yy = min(np.searchsorted(rows, halton(i, 2)), 1023); c = np.cumsum(l2[yy]); xx = min(np.searchsorted(c / c[-1], halton(i, 3)), 2047); q = l2[yy, xx] / tot / dw[yy, 0]; out.append([*np.round(at(yy, xx), 4).tolist(), *np.round(r[yy, xx] / q, 4).tolist()])
    cv2.imwrite(f'{d}/env.hdr', np.minimum(cv2.resize(rest, (1024, 512), interpolation=cv2.INTER_AREA), 400).astype(np.float32)[:, :, ::-1])
    a, b = int(w * (.5 - span / 720)), int(w * (.5 + span / 720)); t0, t1 = int(h * .12), int(h * .92); c = img[t0:t1, a:b]
    if max(c.shape[:2]) > 7600: q = 7600 / max(c.shape[:2]); c = cv2.resize(c, None, fx=q, fy=q, interpolation=cv2.INTER_AREA)
    m = np.clip(c.astype(np.float32), 0, 65000); top = np.maximum(m.max(2), 1e-6); e = np.clip(np.floor(np.log2(top)) + 1 + 15, 0, 31); sc = np.exp2(e - 15 - 9)[..., None]; q = np.clip(np.round(m / sc), 0, 511).astype(np.uint32)
    (q[..., 0] | q[..., 1] << 9 | q[..., 2] << 18 | e.astype(np.uint32) << 27).astype('<u4').tofile(f'{d}/bg.bin')
    j = dict(name=name, yaw=yaw, bg=dict(w=c.shape[1], h=c.shape[0], u0=a / w, u1=b / w, v0=t0 / h, v1=t1 / h), sun=dict(dir=np.round(sun, 4).tolist(), E=np.round(E, 4).tolist()), ground=np.round(Eg, 4).tolist(), median=float(np.median(lum)), sky=out); json.dump(j, open(f'{d}/light.json', 'w'))
    v = cv2.resize(img, (2048, 1024), interpolation=cv2.INTER_AREA); v = v / (np.percentile(v, 92) + 1e-6); cv2.imwrite(f'{C}/{name}_view.jpg', (np.clip(v, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[:, :, ::-1])
    print(name, res, 'median', round(j['median'], 3), 'sun', j['sun'], 'share', round(float(share), 2), 'ground', j['ground'], c.shape)

a = sys.argv[1:]; {'model': model, 'place': lambda n, y=0, s=150: place(n, float(y), float(s))}[a[0]](*a[1:])
