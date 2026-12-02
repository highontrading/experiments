"""KATHPUTLI - cinematic finishing (ENGINE). Depth planes + computed light over the cel drawings.

    img = cine.frame(planes, fg_svg, fx_svg, cam, look, ref=ref_cam, t=t, seed=fi)

planes: deep.split_planes(bg_svg) -> [(f, blur, haze, svg)]   (f = parallax factor; f<1 behind, f>1 in front)
look:  dict(ambient=(r,g,b), key=(r,g,b), haze=(r,g,b),
            sun=(x, y)  - a low sun at that world point (day), or
            lights=[(x, y, r, gain)] - point lights in world coords (lamps, footlights, torches),
            shadow=(dx, q), exposure, motes, rays, rim, back_rim, sat, bloom_thresh, fg_shade, lz ...)
Static background planes (f < 1) are rasterised once per shot onto a large canvas and warped per frame.
"""
import io, subprocess, hashlib
import numpy as np
import cv2
from PIL import Image
from svgout import doc

W, H = 1080, 1920
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
_pcache = {}


def rasterize(svg, rgba=True):
    p = subprocess.run(["rsvg-convert", "-f", "png"], input=svg.encode(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode()[:500])
    im = Image.open(io.BytesIO(p.stdout)).convert("RGBA" if rgba else "RGB")
    return np.asarray(im, dtype=np.float32) / 255.0


def gblur(a, r):
    if r <= 0.05:
        return a
    if r >= 6:     # wide blurs: do them on a downsampled copy (same look, a fraction of the time)
        k = int(min(4, r // 3))
        h, w = a.shape[:2]
        sm = cv2.resize(a, (w // k, h // k), interpolation=cv2.INTER_AREA)
        sm = cv2.GaussianBlur(sm, (0, 0), float(r) / k)
        out = cv2.resize(sm, (w, h), interpolation=cv2.INTER_LINEAR)
        return out.reshape(a.shape)
    return cv2.GaussianBlur(a, (0, 0), float(r))


def cam_tr(z, cx, cy, w=W, h=H):
    return f"translate({w / 2},{h / 2}) scale({z:.4f}) translate({-cx:.1f},{-cy:.1f})"


def plane_cam(f, cam, ref):
    """parallax: a plane with factor f follows the camera's change from `ref` by f (zoom too)"""
    z, cx, cy = cam
    z0, cx0, cy0 = ref
    zf = z0 * (z / z0) ** f
    return zf, cx0 + (cx - cx0) * f, cy0 + (cy - cy0) * f


def to_screen(x, y, cam):
    z, cx, cy = cam
    return (x - cx) * z + W / 2, (y - cy) * z + H / 2


def light_field(look, cam):
    """-> (H,W,1) key-light amount and the screen position of the dominant light"""
    if look.get("lights"):
        tot = np.zeros((H, W), np.float32)
        best = None
        for (x, y, r, gain) in look["lights"]:
            sx, sy = to_screen(x, y, cam)
            rr = max(r * cam[0], 1.0)
            tot += gain / (1 + ((XX - sx) ** 2 + (YY - sy) ** 2) / (rr * rr) * 2.2)
            if best is None or gain * rr > best[2]:
                best = (sx, sy, gain * rr)
        return tot[..., None], (best[0], best[1])
    sx, sy = to_screen(*look.get("sun", (1180, 1080)), cam)
    d = np.sqrt((XX - sx) ** 2 + (YY - sy) ** 2) / H
    fo = 0.75 + 0.45 / (1 + d * d * 3)
    if look.get("fg_shade"):                     # low sun: the near ground lies in long shadow
        fo = fo * (1 - look["fg_shade"] * np.clip((YY - sy) / (H - sy + 1e-3), 0, 1) ** 1.3)
    return fo[..., None], (sx, sy)


def sel_lines(rgb, a, k=0.4):
    """ink lines take a darkened version of the colour they sit on, instead of flat black"""
    lum = rgb.mean(2)
    inkm = np.clip((0.2 - lum) / 0.1, 0, 1) * (a > 0.5)
    w = (1 - inkm) * a
    fill = gblur(rgb * w[..., None], 4) / (gblur(w, 4)[..., None] + 1e-4)
    line = fill * k + np.array([0.035, 0.02, 0.03], np.float32)
    m = inkm[..., None] * 0.8
    return rgb * (1 - m) + line * m


def _edt(a):
    return cv2.distanceTransform((a > 0.5).astype(np.uint8), cv2.DIST_L2, 5)


def form_light(a, lpos, lz=260.0, edt=None):
    """2.5D: normals from the silhouette, puffed by distance-to-edge; lambert + a rim facing the light"""
    inside = a > 0.5
    if edt is None:
        edt = _edt(a)
    hgt = gblur(np.sqrt(np.clip(edt, 0, 60) / 60.0), 6) * 60
    gy, gx = np.gradient(hgt)
    n = np.stack([-gx, -gy, np.ones_like(gx) * 1.1], 2)
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.stack([lpos[0] - XX, lpos[1] - YY, np.full_like(XX, lz)], 2)
    L /= np.linalg.norm(L, axis=2, keepdims=True)
    lam = np.clip((n * L).sum(2), 0, 1)
    band = np.clip(1 - edt / 7.0, 0, 1) * inside
    g2 = np.stack(np.gradient(gblur(a, 3))[::-1], 2)
    g2 /= np.linalg.norm(g2, axis=2, keepdims=True) + 1e-6
    l2 = L[..., :2] / (np.linalg.norm(L[..., :2], axis=2, keepdims=True) + 1e-6)
    rim = band * np.clip(-(g2 * l2).sum(2), 0, 1) ** 1.5
    return lam[..., None], rim[..., None], edt


def ground_shadow(a, dx=-1.6, q=0.18):
    """the cel layer's shadow laid on the ground from its feet line"""
    ys = np.where(a.max(1) > 0.5)[0]
    if len(ys) == 0:
        return np.zeros_like(a)
    yf = float(ys.max())
    M = np.array([[1, -dx / q, dx * yf / q], [0, -1 / q, yf * (1 + 1 / q)]], np.float32)
    sh = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderValue=0)
    sh[:max(0, int(yf) - 4)] = 0
    fade = np.clip(1 - (YY - yf) / (H * 0.5), 0, 1)
    return gblur(sh * fade, 5)


def shafts(src, lx, ly, n=18, reach=0.5):
    acc = np.zeros_like(src)
    for k in range(n):
        s = 1 + reach * k / n
        M = np.array([[1 / s, 0, lx - lx / s], [0, 1 / s, ly - ly / s]], np.float32)
        acc += cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR) * (1 - k / n)
    return acc / n


def motes(rng, t, lx, ly, r, count, col, drift=1.0):
    m = np.zeros((H, W), np.float32)
    for k in range(count):
        ang, rad = rng.uniform(0, 2 * np.pi), abs(rng.normal(0, r * 0.7))
        x = lx + np.cos(ang) * rad + 14 * np.sin(t * 0.7 + k) * drift
        y = ly + np.sin(ang) * rad * 1.3 - ((t * 18 * drift + k * 37) % (r * 0.9))
        if 1 <= x < W - 1 and 1 <= y < H - 1:
            m[int(y), int(x)] += rng.uniform(0.4, 1.0) * 3
    return gblur(m, 1.1)[..., None] * 8 * col


def tone(x, exposure=1.0):
    """filmic (ACES fit) applied in linear light, back to display gamma"""
    x = np.clip(x, 0, None) ** 2.2 * exposure
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip((x * (a * x + b)) / (x * (c * x + d) + e), 0, 1) ** (1 / 2.2)


# ------------------------------------------------------------------ cached background planes
CANVAS_M = 1.7      # canvas is this much bigger than the frame (room for pans and pull-backs)
CANVAS_SS = 1.25    # and this much sharper (room for push-ins)


def _plane_canvas(svg, ref, blur, haze, hz):
    """premultiplied RGBA canvas of a static plane, drawn at the shot's reference camera"""
    key = (hashlib.md5(svg.encode()).hexdigest(), ref, blur, haze, tuple(hz))
    if key in _pcache:
        return _pcache[key]
    z0, cx0, cy0 = ref
    zr = z0 * CANVAS_SS
    wc, hc = int(W * CANVAS_M * CANVAS_SS), int(H * CANVAS_M * CANVAS_SS)
    lay = rasterize(doc(f'<g transform="{cam_tr(zr, cx0, cy0, wc, hc)}">{svg}</g>', w=wc, h=hc, bg=None))
    a = lay[..., 3:4]
    rgb = lay[..., :3] * (1 - haze) + hz * haze
    pm = np.concatenate([rgb * a, a], 2)
    if blur > 0:
        pm = gblur(pm, blur * CANVAS_SS)
    while len(_pcache) >= 10:       # ~75 MB each (float16): keep memory per worker under ~1 GB
        _pcache.pop(next(iter(_pcache)))
    _pcache[key] = (pm.astype(np.float16), zr, cx0, cy0, wc, hc)
    return _pcache[key]


def _warp_canvas(entry, pc):
    pm, zr, cx0, cy0, wc, hc = entry
    pm = pm.astype(np.float32)
    zf, cxf, cyf = pc
    k = zr / zf      # canvas px per screen px
    M = np.array([[k, 0, (cxf - W / (2 * zf) - cx0) * zr + wc / 2],
                  [0, k, (cyf - H / (2 * zf) - cy0) * zr + hc / 2]], np.float32)
    return cv2.warpAffine(pm, M, (W, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)


def frame(planes, fg_svg, fx_svg, cam, look, ref=None, t=0.0, seed=0):
    ref = ref or cam
    amb = np.array(look["ambient"], np.float32)
    kc = np.array(look["key"], np.float32)
    hz = np.array(look["haze"], np.float32)
    fo, lpos = light_field(look, cam)
    img = np.zeros((H, W, 3), np.float32)
    front = []
    for pl in planes:
        f, blur, haze, svg = pl[:4]
        anim = len(pl) > 4 and pl[4]
        if f > 1.0:
            front.append((f, blur, haze, svg))
            continue
        pc = plane_cam(f, cam, ref)
        if f < 1.0 and not anim:
            pm = _warp_canvas(_plane_canvas(svg, ref, blur, haze, hz), pc)
            a = pm[..., 3:4]
            rgb = pm[..., :3] / (a + 1e-5)
        else:
            lay = rasterize(doc(f'<g transform="{cam_tr(*pc)}">{svg}</g>', bg=None))
            a = lay[..., 3:4]
            rgb = lay[..., :3]
            if f < 1.0:
                rgb = rgb * (1 - haze) + hz * haze
            if blur > 0:
                pm = gblur(np.concatenate([rgb * a, a], 2), blur)
                a = pm[..., 3:4]
                rgb = pm[..., :3] / (a + 1e-5)
        lit_w = float(np.clip((f - 0.15) / 0.6, 0, 1))
        if f > 0:
            light = amb + kc * fo * look.get("set_key", 0.75)
            rgb = rgb * (1 - lit_w + lit_w * light)
        img = rgb * a + img * (1 - a)
    # ---- the cel layer (characters + props)
    if fg_svg:
        fgl = rasterize(doc(f'<g transform="{cam_tr(*cam)}">{fg_svg}</g>', bg=None))
        a = fgl[..., 3]
        if a.max() > 0.5:
            rgb = sel_lines(fgl[..., :3], a) if look.get("sel_lines", True) else fgl[..., :3]
            if look.get("shadow"):
                dx, q = look["shadow"]
                sh = ground_shadow(a, dx, q)
                img = img * (1 - look.get("shadow_op", 0.55) * sh[..., None])
            else:   # soft contact occlusion under/behind the cel layer
                occ = gblur(a, 14)
                img = img * (1 - 0.3 * np.roll(occ, (12, 6), (0, 1))[..., None])
            lam, rim, edt = form_light(a, lpos, lz=look.get("lz", 260))
            shade = amb * (0.8 + 0.3 * lam) + kc * fo * (0.2 + 0.95 * lam)
            rgb = rgb * shade + rim * kc * np.clip(fo * 1.6, 0, 1) * look.get("rim", 0.9)
            if look.get("back_rim", 0) > 0:
                _, rim2, _ = form_light(a, (W - lpos[0], -600), lz=0, edt=edt)
                rgb = rgb + rim2 * np.array(look.get("back_rim_col", (0.3, 0.42, 0.75)), np.float32) * look["back_rim"]
            img = rgb * a[..., None] + img * (1 - a[..., None])
    if fx_svg:
        fx = rasterize(doc(f'<g transform="{cam_tr(*cam)}">{fx_svg}</g>', bg=None))
        img = fx[..., :3] * fx[..., 3:4] + img * (1 - fx[..., 3:4])
    # ---- foreground framing (out of focus, in front of everything)
    for (f, blur, haze, svg) in front:
        pc = plane_cam(f, cam, ref)
        pm = _warp_canvas(_plane_canvas(svg, ref, blur, 0.0, hz), pc)
        a = pm[..., 3:4]
        rgb = pm[..., :3] / (a + 1e-5) * (amb * 0.6 + kc * fo * 0.15)
        img = rgb * a + img * (1 - a)
    # ---- atmosphere: glow round the light, shafts, motes, bloom
    img = img + (fo ** 2.2) * kc * look.get("glow", 0.05)
    if look.get("rays", 0.35) > 0:
        lum = img.mean(2, keepdims=True)
        bright = np.clip(lum - look.get("ray_thresh", 0.6), 0, None) * 2 * kc / max(kc.max(), 1e-3)
        near = np.exp(-((XX - lpos[0]) ** 2 + (YY - lpos[1]) ** 2) / (2 * look.get("ray_src", 260) ** 2))[..., None]
        img = img + shafts(np.ascontiguousarray(bright * near, np.float32), lpos[0], lpos[1],
                           reach=look.get("ray_reach", 0.5)) * look.get("rays", 0.35)
    rng = np.random.default_rng(seed)
    if look.get("motes", 0):
        img = img + motes(rng, t, lpos[0], lpos[1], look.get("mote_r", 600), look["motes"],
                          np.array(look.get("mote_col", kc / max(kc.max(), 1e-3)), np.float32))
    b4 = np.clip(img - look.get("bloom_thresh", 1.0), 0, None)
    img = img + gblur(b4, 16) * 0.8 + gblur(b4, 55) * 0.55
    img = tone(img, look.get("exposure", 1.0) * 1.6)
    if look.get("sat", 1.0) != 1.0:
        l = img.mean(2, keepdims=True)
        img = np.clip(l + (img - l) * look["sat"], 0, 1)
    v = np.clip(1 - 0.5 * (((XX - W / 2) / W) ** 2 + ((YY - H / 2) / H) ** 2) * 2.2, 0.4, 1)[..., None]
    img = img * v
    img[:, 1:, 0] = img[:, :-1, 0]       # 1px chromatic fringe
    img[:, :-1, 2] = img[:, 1:, 2]
    img = img + rng.normal(0, 0.016, (H, W, 1)).astype(np.float32)
    return np.clip(img, 0, 1).astype(np.float32)
