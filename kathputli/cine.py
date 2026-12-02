"""KATHPUTLI - cinematic finishing (ENGINE). Depth planes + computed light over the cel drawings.

    img = cine.frame(planes, fg_svg, fx_svg, (z, cx, cy), LOOK, ref=(z0, cx0, cy0), t=t, seed=fi)

planes: deep.split_planes(bg_svg) -> [(f, blur, haze, svg)]   (f = parallax factor)
LOOK:  dict(ambient=(r,g,b), key=(r,g,b), haze=(r,g,b),
            sun=(x, y)  - directional low sun at that world point (day), or
            lights=[(x, y, r, gain)] - point lights in world coords (lamps, footlights),
            shadow=(dx, q), exposure=1.0, motes=n, embers=bool, rays=0.4, sel_lines=True)
"""
import io, subprocess
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from svgout import doc

W, H = 1080, 1920
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def rasterize(svg, rgba=True):
    p = subprocess.run(["rsvg-convert", "-f", "png"], input=svg.encode(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode()[:500])
    im = Image.open(io.BytesIO(p.stdout)).convert("RGBA" if rgba else "RGB")
    return np.asarray(im, dtype=np.float32) / 255.0


def gblur(a, r):
    if r <= 0.05:
        return a
    if a.ndim == 2:
        return ndi.gaussian_filter(a, r)
    return np.stack([ndi.gaussian_filter(a[..., c], r) for c in range(a.shape[2])], 2)


def cam_tr(z, cx, cy):
    return f"translate({W / 2},{H / 2}) scale({z:.4f}) translate({-cx:.1f},{-cy:.1f})"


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
    """-> (H,W,1) key-light amount, and a per-pixel unit vector toward the light (for shading)"""
    if look.get("lights"):
        tot = np.zeros((H, W), np.float32)
        best = None
        for (x, y, r, gain) in look["lights"]:
            sx, sy = to_screen(x, y, cam)
            rr = r * cam[0]
            fo = gain / (1 + ((XX - sx) ** 2 + (YY - sy) ** 2) / (rr * rr) * 2.2)
            tot += fo
            if best is None or gain * rr > best[2]:
                best = (sx, sy, gain * rr)
        return tot[..., None], (best[0], best[1])
    sx, sy = to_screen(*look["sun"], cam)
    d = np.sqrt((XX - sx) ** 2 + (YY - sy) ** 2) / H
    fo = 0.75 + 0.45 / (1 + d * d * 3)          # day: broad, a little stronger toward the sun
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


def form_light(a, lpos, lz=260.0):
    """2.5D: normals from the silhouette, puffed by distance-to-edge; lambert + a rim facing the light"""
    inside = a > 0.5
    edt = ndi.distance_transform_edt(inside).astype(np.float32)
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
    return lam[..., None], rim[..., None]


def ground_shadow(a, dx=-1.6, q=0.18):
    """character's shadow laid on the ground plane from the feet line (dx: sideways lean per unit height,
    q: how far toward the camera it falls per unit height)"""
    ys = np.where(a.max(1) > 0.5)[0]
    if len(ys) == 0:
        return np.zeros_like(a)
    yf = float(ys.max())
    im = Image.fromarray((a * 255).astype(np.uint8))
    L = 1.0
    coef = (1, -dx * L / q, dx * L * yf / q, 0, -1 / q, yf * (1 + 1 / q))
    sh = np.asarray(im.transform((W, H), Image.AFFINE, coef, Image.BILINEAR), np.float32) / 255.0
    sh[:int(yf) - 4] = 0
    fade = np.clip(1 - (YY - yf) / (H * 0.5), 0, 1)
    return gblur(sh * fade, 5)


def shafts(src, lx, ly, n=22, reach=0.5):
    acc = np.zeros_like(src)
    im = Image.fromarray((np.clip(src, 0, 1) * 255).astype(np.uint8))
    for k in range(n):
        s = 1 + reach * k / n
        big = im.resize((int(W * s), int(H * s)), Image.BILINEAR)
        ox, oy = int(lx * s - lx), int(ly * s - ly)
        acc += np.asarray(big.crop((ox, oy, ox + W, oy + H)), np.float32) / 255.0 * (1 - k / n)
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


def frame(planes, fg_svg, fx_svg, cam, look, ref=None, t=0.0, seed=0, focus=1.0):
    ref = ref or cam
    amb = np.array(look["ambient"], np.float32)
    kc = np.array(look["key"], np.float32)
    hz = np.array(look["haze"], np.float32)
    fo, lpos = light_field(look, cam)
    img = np.zeros((H, W, 3), np.float32)
    front = []
    for (f, blur, haze, svg) in planes:
        if f > 1.0:
            front.append((f, blur, haze, svg))
            continue
        pc = plane_cam(f, cam, ref)
        lay = rasterize(doc(f'<g transform="{cam_tr(*pc)}">{svg}</g>', bg=None))
        a = lay[..., 3:4]
        rgb = lay[..., :3]
        lit_w = np.clip((f - 0.15) / 0.6, 0, 1)
        light = amb + kc * fo * look.get("set_key", 0.75)
        rgb = rgb * (1 - lit_w + lit_w * light) if f > 0 else rgb
        rgb = rgb * (1 - haze) + hz * haze
        if blur > 0:
            pm = gblur(rgb * a, blur)
            a = gblur(a, blur)
            rgb = pm / (a + 1e-5)
        img = rgb * a + img * (1 - a)
    # ---- the cel layer (characters + props)
    if fg_svg:
        fgl = rasterize(doc(f'<g transform="{cam_tr(*cam)}">{fg_svg}</g>', bg=None))
        a = fgl[..., 3]
        rgb = sel_lines(fgl[..., :3], a) if look.get("sel_lines", True) else fgl[..., :3]
        if a.max() > 0.5:
            if look.get("shadow"):
                dx, q = look["shadow"]
                sh = ground_shadow(a, dx, q)
                img = img * (1 - look.get("shadow_op", 0.55) * sh[..., None])
            lam, rim = form_light(a, lpos, lz=look.get("lz", 260))
            shade = amb * (0.8 + 0.3 * lam) + kc * fo * (0.2 + 0.95 * lam)
            rgb = rgb * shade + rim * kc * np.clip(fo * 1.6, 0, 1) * look.get("rim", 0.9)
            if look.get("back_rim", 0) > 0:
                _, rim2 = form_light(a, (W - lpos[0], -600), lz=0)
                rgb = rgb + rim2 * np.array(look.get("back_rim_col", (0.3, 0.42, 0.75)), np.float32) * look["back_rim"]
        img = rgb * a[..., None] + img * (1 - a[..., None])
    if fx_svg:
        fx = rasterize(doc(f'<g transform="{cam_tr(*cam)}">{fx_svg}</g>', bg=None))
        img = fx[..., :3] * fx[..., 3:4] + img * (1 - fx[..., 3:4])
    # ---- foreground framing (out of focus, in front of everything)
    for (f, blur, haze, svg) in front:
        pc = plane_cam(f, cam, ref)
        lay = rasterize(doc(f'<g transform="{cam_tr(*pc)}">{svg}</g>', bg=None))
        a = gblur(lay[..., 3], blur)[..., None]
        rgb = gblur(lay[..., :3] * lay[..., 3:4], blur) / (a + 1e-5)
        rgb = rgb * (amb * 0.6 + kc * fo * 0.15)
        img = rgb * a + img * (1 - a)
    # ---- atmosphere: haze glow round the light, shafts, motes, bloom
    img = img + (fo ** 2.2) * kc * look.get("glow", 0.05)
    lum = img.mean(2, keepdims=True)
    bright = np.clip(lum - look.get("ray_thresh", 0.6), 0, None) * 2 * kc / max(kc.max(), 1e-3)
    near = np.exp(-((XX - lpos[0]) ** 2 + (YY - lpos[1]) ** 2) / (2 * look.get("ray_src", 260) ** 2))[..., None]
    bright = bright * near
    if look.get("rays", 0.35) > 0:
        img = img + shafts(bright, lpos[0], lpos[1], reach=look.get("ray_reach", 0.5)) * look.get("rays", 0.35)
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
    # ---- lens: vignette, slight chromatic fringe, fine grain
    v = np.clip(1 - 0.5 * (((XX - W / 2) / W) ** 2 + ((YY - H / 2) / H) ** 2) * 2.2, 0.4, 1)[..., None]
    img = img * v
    img[..., 0] = ndi.shift(img[..., 0], (0, 1.0), order=1)
    img[..., 2] = ndi.shift(img[..., 2], (0, -1.0), order=1)
    img = img + rng.normal(0, 0.016, (H, W, 1)).astype(np.float32)
    return np.clip(img, 0, 1)
