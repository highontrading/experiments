"""Light, shadow, paint and film finish (NumPy at 2x). Generalised from proof-frame-2d/compose.py.

A scene is a list of LAYERS (draw order) + a light RIG. Static layers are lit once per shot (cached); dynamic layers
(characters, hands) are lit per frame, and their cast shadows are re-projected from the key light each frame.

    st = Static(rig, rasters)          # rasters: {name: RGBA float32 at 2x}  (static layers only)
    img2x = st.frame(dyn)              # dyn: {name: RGBA} for the dynamic layers of this frame
    out = finish(img2x, cam)           # camera crop + downsample to 1080x1920 + film finish
"""
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont
from scipy import ndimage as ndi
import os

SS = 2
W, H = 1080, 1920
WW, HH = W * SS, H * SS
HERE = os.path.dirname(os.path.abspath(__file__))


def gblur(a, r):
    if r <= 0:
        return a
    if r > 8:
        f = int(min(8, r // 3))
        h, w = a.shape[:2]
        sm = gblur(a[::f, ::f], r / f)
        z = (h / sm.shape[0], w / sm.shape[1]) + ((1,) if a.ndim == 3 else ())
        return ndi.zoom(sm, z, order=1)[:h, :w]
    if a.ndim == 3:
        return np.stack([ndi.gaussian_filter(a[..., k], r) for k in range(a.shape[2])], 2)
    return ndi.gaussian_filter(a, r)


def over(dst, src):
    a = src[..., 3:4]
    return dst * (1 - a) + src[..., :3] * a


def up2(a, shape):
    z = (shape[0] / a.shape[0], shape[1] / a.shape[1])
    return ndi.zoom(a, z, order=1)[:shape[0], :shape[1]]


def project(alpha, origin, s, f=2):
    """cast shadow of a mask from a point light onto a plane behind it (scale about the light), at 1/f resolution"""
    a = alpha[::f, ::f]
    ox, oy = origin[0] / f, origin[1] / f
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    out = ndi.map_coordinates(a, [oy + (yy - oy) / s, ox + (xx - ox) / s], order=1, mode="constant", cval=0.0)
    return up2(out, alpha.shape)


def rim(alpha, direction, width, blur=1.2):
    dx, dy = direction
    sh = ndi.shift(alpha, (dy * width, dx * width), order=1, mode="constant", cval=0)
    return gblur(np.clip(alpha - sh, 0, 1), blur) * alpha


def brush_field(shape, seed, angle, length=9.0, width=1.1, scale=4):
    h, w = shape
    lh, lw = h // scale + 16, w // scale + 16
    r = np.random.default_rng(seed)
    n = r.normal(0, 1, (lh, lw)).astype(np.float32)
    n = ndi.gaussian_filter(n, (width, length))
    n = ndi.rotate(n, angle, reshape=False, order=1, mode="reflect")
    n = n[8:8 + h // scale, 8:8 + w // scale]
    n = (n - n.mean()) / (n.std() + 1e-6)
    im = Image.fromarray(n.astype(np.float32), mode="F").resize((w, h), Image.BICUBIC)
    return np.asarray(im, np.float32)


_BF = {}


def paint(rgba, seed, angle, amt=0.05, hue=0.008, length=9.0):
    """gouache: stroke-shaped density variation inside the fills, kept off the ink lines. Fixed seeds -> no boiling."""
    rgb, a = rgba[..., :3], rgba[..., 3:]
    h, w = a.shape[:2]
    key = (h, w, seed, angle, length)
    if key not in _BF:
        f = 0.75 * brush_field((h, w), seed, angle, length, 1.1) + 0.25 * brush_field((h, w), seed + 1, angle + 25, 3.5, 0.9, 2)
        hj = np.stack([brush_field((h, w), seed + 5 + k, angle, 14, 1.6, 6) for k in range(3)], 2)
        _BF[key] = (f, hj)
        if len(_BF) > 12:
            _BF.pop(next(iter(_BF)))
    f, hj = _BF[key]
    lum = rgb.mean(2, keepdims=True)
    protect = np.clip((lum - 0.10) / 0.16, 0, 1)
    return np.concatenate([np.clip(rgb * (1 + amt * f[..., None] * protect) + hj * hue * protect, 0, 1), a], 2)


def watercolour(rgb, seed):
    lum = rgb.mean(2)
    e = np.abs(lum - gblur(lum, 2.5 * SS))
    rgb = rgb * (1 - np.clip(e * 2.4, 0, 0.22))[..., None]
    g = gblur(np.random.default_rng(seed).normal(0, 1, lum.shape).astype(np.float32), 0.9)
    return rgb * (1 + g[..., None] * 0.035 * (1 - lum[..., None]))


def shafts(src, origin, n=14, reach=1.9):
    f = 4
    s = src[::f, ::f]
    ox, oy = origin[0] / f, origin[1] / f
    yy, xx = np.mgrid[0:s.shape[0], 0:s.shape[1]].astype(np.float32)
    acc = np.zeros_like(s)
    for k in range(n):
        sc = 1 + (reach - 1) * k / (n - 1)
        acc += ndi.map_coordinates(s, [oy + (yy - oy) / sc, ox + (xx - ox) / sc], order=1, mode="constant") * (1 - k / n)
    return up2(acc / n, src.shape)


# ======================================================================= the light rig
class Rig:
    """Everything in DESIGN px (1080x1920); converted to 2x inside.
    key: dict(pos, col, gain, r=470, floor=0.22, cone=(edge_deg_a, edge_deg_b) or None, soft=1.2, spill=0.55,
              flicker=0)   cone = angular range (screen degrees, atan2(dy,dx)) that the key lights fully.
    amb: RGB.   cool: list of dict(mask=svg, col, blur, gain)   accent: list of dict(pos, col, r, gain, core)
    shadow: dict(scale=1.4, on=["bg"], strength=0.92, amb=0.5)   story: svg mask of the story shadow (or None)
    """

    def __init__(self, key, amb=(0.30, 0.38, 0.52), cool=(), accent=(), shadow=None, story=None, glass=None,
                 outside_gain=1.45, haze=0.06, haze_col=(0.20, 0.27, 0.32), motes=70, shaft_origin=None,
                 bounce=None, rims=None, beam=None, layer_gain=None):
        self.key = key
        self.amb = np.array(amb, np.float32)
        self.cool = list(cool)
        self.accent = list(accent)
        self.shadow = dict(scale=1.4, on=["bg"], strength=0.92, amb=0.5)
        self.shadow.update(shadow or {})
        self.story = story
        self.glass = glass
        self.outside_gain = outside_gain
        self.haze = haze
        self.haze_col = np.array(haze_col, np.float32)
        self.motes = motes
        self.shaft_origin = shaft_origin
        self.bounce = bounce
        self.rims = rims or {}
        self.beam = beam
        self.layer_gain = layer_gain or {}


def key_map(k, f=1):
    """key intensity map at 1/f of 2x resolution"""
    h, w = HH // f, WW // f
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) * f
    px, py = np.array(k["pos"], np.float32) * SS
    d = np.sqrt((xx - px) ** 2 + ((yy - py) * 1.1) ** 2) / SS
    fall = 1.0 / (1.0 + (d / k.get("r", 470.0)) ** 2)
    cone = np.ones_like(d)
    if k.get("cone"):
        a0, a1 = k["cone"]
        ang = np.degrees(np.arctan2(yy - py, xx - px))
        soft = k.get("soft", 1.2)
        # inside [a0, a1] (handles wrap by unrolling relative to a0)
        rel = (ang - a0) % 360
        span = (a1 - a0) % 360
        inside = np.clip(rel / soft, 0, 1) * np.clip((span - rel) / soft, 0, 1)
        cone = k.get("spill", 0.0) + (1 - k.get("spill", 0.0)) * inside
        cone = np.where(d < 24, 1.0, cone)
    return ((k.get("floor", 0.22) + fall) * cone).astype(np.float32)


class Static:
    """Lit static plate for one shot. order: list of (name, kind) in draw order; kind in
    'bg' (watercolour, defocus, receives cast shadows), 'mid', 'front', 'items', 'fixture' (ambient only),
    'dyn' (a dynamic layer slot: supplied per frame), 'emissive' (alpha mask added as light: needs 'col')."""

    def __init__(self, rig, rasters, order, paint_cfg=None, bg_blur=2.2, extra_masks=None):
        self.rig = rig
        self.order = order
        r = rig
        k = r.key
        self.keyc = np.array(k["col"], np.float32) * k.get("gain", 1.25)
        KM = key_map(k, 2)
        self.key = up2(KM, (HH, WW))
        self.amb = r.amb
        # cool soft sources
        spill = np.zeros((HH, WW, 3), np.float32)
        for c in r.cool:
            m = c["mask"]
            spill += gblur(m, c.get("blur", 40) * SS)[..., None] * np.array(c["col"], np.float32) * c.get("gain", 1.4)
        self.spill = spill
        yy, xx = np.mgrid[0:HH, 0:WW].astype(np.float32)
        acc = np.zeros((HH, WW, 3), np.float32)
        for a in r.accent:
            px, py = np.array(a["pos"]) * SS
            d = np.sqrt((xx - px) ** 2 + (yy - py) ** 2) / SS
            acc += (np.exp(-(d / a.get("r", 150.0)) ** 2) * a.get("gain", 0.55))[..., None] * np.array(a["col"], np.float32)
        self.accent = acc
        self.yy, self.xx = yy, xx
        self.paint_cfg = paint_cfg or {}
        P = {}
        for name, kind in order:
            if kind == "dyn" or name not in rasters:
                continue
            ras = rasters[name]
            if kind in ("emissive",):
                P[name] = ras
                continue
            pc = self.paint_cfg.get(name, {"bg": (11, 72, 0.05, 0.008), "mid": (12, 20, 0.02, 0.003),
                                           "front": (15, 2, 0.05, 0.006), "items": (16, 10, 0.025, 0.003),
                                           "fixture": (17, 30, 0.02, 0.003)}.get(kind))
            if pc:
                ras = paint(ras, *pc)
            P[name] = ras
        self.ras = P
        self.glass = rasters.get("_glass")
        self.motes_img = self._motes()
        self.lit = {}
        # ---- background plate ----
        bgname = next(n for n, kd in order if kd == "bg")
        bg = self.ras[bgname]
        bgc = watercolour(bg[..., :3], 21)
        bgc = gblur(bgc, bg_blur)
        self.bg_alb = bgc
        glass = gblur(self.glass, 1.0) if self.glass is not None else np.zeros((HH, WW), np.float32)
        self.glass_b = glass
        story = rasters.get("_story")
        self.story = gblur(story, 2.0) * (1 - glass) if story is not None else None
        self.static_sh = np.zeros((HH, WW), np.float32)
        for name, kind in order:     # big static set pieces also cast onto the wall
            if kind == "mid" and name in self.rig.shadow.get("static_casters", []):
                self.static_sh = np.maximum(self.static_sh, project(self.ras[name][..., 3], np.array(k["pos"]) * SS,
                                                                    r.shadow["scale"]))
        self.static_sh = gblur(self.static_sh, 2.0) * (1 - glass)
        # per-pixel light contributions on the bg so per-frame shadows can subtract them
        self.bg_key = bgc * (self.keyc * self.key[..., None] * 1.05)
        self.bg_amb = bgc * self.amb
        self.bg_rest = bgc * (self.spill + self.accent * 0.6)
        outside = bg[..., :3] * np.array([0.95, 1.0, 1.08], np.float32) * r.outside_gain
        self.outside = outside
        haze = np.clip(1.0 - yy / HH, 0, 1)[..., None] * r.haze
        self.haze_a = haze
        self.shafts = None
        if r.shaft_origin is not None and self.glass is not None:
            src = self.glass * np.clip(bg[..., :3].mean(2) * 1.6, 0, 1)
            self.shafts = shafts(src, np.array(r.shaft_origin) * SS, n=16, reach=1.8) * (1 - self.glass)
        # light the static non-bg layers once
        for name, kind in order:
            if name in self.ras and kind in ("mid", "front", "items"):
                self.lit[name] = self.light_layer(self.ras[name], name)
            elif name in self.ras and kind == "fixture":
                f = self.ras[name]
                self.lit[name] = np.concatenate([f[..., :3] * (self.amb * 1.1 + self.spill * 0.5), f[..., 3:]], 2)

    # -------------------------------------------------------------------------------------------
    def _motes(self):
        k = self.rig.key
        rng = np.random.default_rng(7)
        h, w = HH // 2, WW // 2
        m = np.zeros((h, w), np.float32)
        px, py = np.array(k["pos"]) * SS / 2
        for i in range(self.rig.motes):
            rr_ = rng.uniform(60, 900) * SS / 2
            a = rng.uniform(-np.pi, np.pi)
            x, y = px + np.cos(a) * rr_, py + np.sin(a) * rr_ * 0.9
            if not (0 <= x < w and 0 <= y < h):
                continue
            r = rng.uniform(1.0, 3.0) * SS / 2
            x0, x1, y0, y1 = int(max(0, x - 8 * r)), int(min(w, x + 8 * r)), int(max(0, y - 8 * r)), int(min(h, y + 8 * r))
            yy, xx = np.mgrid[y0:y1, x0:x1]
            m[y0:y1, x0:x1] += np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / (r * r))) * rng.uniform(0.3, 1.0)
        return up2(m, (HH, WW)) * self.key

    def light_layer(self, rgba, name, kmul=None, extra_key=None):
        cfg = self.rig.layer_gain.get(name, {})
        kmul = cfg.get("key", 1.0) if kmul is None else kmul
        key = self.key if extra_key is None else self.key * extra_key
        rgb = rgba[..., :3] * (self.amb * cfg.get("amb", 1.0) + self.keyc * key[..., None] * kmul
                               + self.spill * cfg.get("cool", 0.9) + self.accent * cfg.get("accent", 0.6))
        a = rgba[..., 3]
        for (dirv, width, col, amt) in self.rig.rims.get(name, []):
            rr = rim(a, dirv, width * SS)
            rgb = rgb + rr[..., None] * np.array(col, np.float32) * amt
        b = self.rig.bounce
        if b and name in b.get("layers", []):
            rr = rim(a, (0.0, 1.0), -7 * SS, blur=3 * SS)
            near = np.clip(1 - (b["y"] * SS - self.yy) / (b.get("reach", 520) * SS), 0, 1)
            rgb = rgb + rr[..., None] * np.array(b["col"], np.float32) * b.get("gain", 0.5) * near[..., None]
        return np.concatenate([rgb, rgba[..., 3:]], 2)

    # ------------------------------------------------------------------ fast per-frame path
    def prepare(self, adds=None):
        """precompute the shadow-free plate and the light that a cast shadow removes, plus the static add layer
        (emissive, glows, motes). adds: list of (2x RGB arrays) added on top at the end."""
        r = self.rig
        g = self.glass_b[..., None]
        keep = (1 - g) * (1 - self.haze_a)
        base = self.bg_amb + self.bg_key + self.bg_rest
        base = base * (1 - g) + self.outside * g
        base = base * (1 - self.haze_a) + r.haze_col * self.haze_a
        if self.shafts is not None:
            base = base + np.array([0.30, 0.42, 0.52], np.float32) * (self.shafts * 0.55)[..., None]
        if r.beam is not None:
            base = base + np.array(r.beam["col"], np.float32) * (r.beam["mask"] * r.beam.get("gain", 0.2))[..., None]
        Kp = self.bg_key * keep
        Ap = self.bg_amb * keep * r.shadow["amb"]
        # static layers drawn before the first dynamic layer are folded into the plate (they also block bg shadows)
        first_dyn = next(i for i, (n, k) in enumerate(self.order) if k == "dyn")
        block = np.zeros((HH, WW, 1), np.float32)
        for name, kind in self.order[1:first_dyn]:
            if name in self.lit:
                base = over(base, self.lit[name])
                a = self.ras[name][..., 3:4]
                block = block + a * (1 - block)
        Kp = Kp * (1 - block)
        Ap = Ap * (1 - block)
        # the static shadows (set pieces + story) stay baked in except the story, which may move
        base = base - self.static_sh[..., None] * (Ap + r.shadow["strength"] * Kp)
        self.base = base.astype(np.float32)
        self.Kp = Kp.astype(np.float32)
        self.Ap = Ap.astype(np.float32)
        self.first_dyn = first_dyn
        add = np.zeros((HH, WW, 3), np.float32)
        add += np.array([1.0, 0.82, 0.55], np.float32) * (self.motes_img * 0.9)[..., None]
        for name, kind in self.order:
            if kind == "emissive" and name in self.ras:
                m = self.ras[name]
                add += m[..., :3] * m[..., 3:]
        for x in adds or []:
            add += x
        self.add = add
        # static layers after the first dyn: premultiplied with bbox, items carry their contact shadow
        self.post = []
        for name, kind in self.order[first_dyn:]:
            if kind in ("mid", "front", "fixture") and name in self.lit:
                self.post.append((name, "over", _bbox_layer(self.lit[name])))
            elif kind == "items" and name in self.lit:
                ia = self.ras[name][..., 3]
                kx, ky = r.shadow.get("contact", (5, 14))
                cs = ndi.shift(gblur(ia[::2, ::2], 3), (ky, kx), order=1)
                cs = up2(cs, ia.shape) * (1 - ia) * 0.55
                lit = self.lit[name].copy()
                # contact shadow as a dark translucent layer under the items
                a = lit[..., 3]
                rgb = lit[..., :3] * a[..., None]
                alpha = a + cs * (1 - a)
                rgb_p = rgb  # shadow is black: contributes no colour
                out = np.concatenate([rgb_p / np.maximum(alpha, 1e-4)[..., None], alpha[..., None]], 2)
                self.post.append((name, "over", _bbox_layer(out)))
            elif kind == "dyn":
                self.post.append((name, "dyn", None))

    def slim(self):
        """drop everything the per-frame path does not need (a Static holds ~40 full-res arrays while preparing)"""
        for k in ("ras", "lit", "bg_alb", "bg_key", "bg_amb", "bg_rest", "outside", "haze_a", "shafts", "motes_img",
                  "xx", "static_sh"):
            if hasattr(self, k):
                setattr(self, k, None)
        import gc
        gc.collect()

    def frame(self, dyn, flicker=1.0, story_shift=(0, 0), story_gain=1.0, extra_shadow=None, extra_add=None):
        """dyn: {name: RGBA 2x}. flicker scales the key light (±4%)."""
        if not hasattr(self, "base"):
            self.prepare()
        r = self.rig
        kp = np.array(r.key["pos"]) * SS
        sh = np.zeros((HH, WW), np.float32)
        for n, kd in self.order:
            if kd == "dyn" and n in dyn and n in r.shadow.get("casters", [n]):
                sh = np.maximum(sh, project_bbox(dyn[n][..., 3], kp, r.shadow["scale"]))
        if sh.any():
            sh = gblur(sh[::2, ::2], 1.0)
            sh = up2(sh, (HH, WW)) * (1 - self.glass_b)
        if self.story is not None:
            st = self.story
            if story_shift != (0, 0):
                st = ndi.shift(st, (story_shift[1] * SS, story_shift[0] * SS), order=1)
            sh = np.maximum(sh, st * story_gain)
        if extra_shadow is not None:
            sh = np.maximum(sh, extra_shadow)
        S = r.shadow["strength"]
        img = self.base + (flicker - 1.0) * self.Kp - sh[..., None] * (self.Ap + (S * flicker) * self.Kp)
        for name, how, lay in self.post:
            if how == "over":
                _over_bbox(img, lay)
                continue
            if name not in dyn:
                continue
            L = dyn[name]
            y0, y1, x0, x1 = _bbox(L[..., 3], 40 * SS)
            if y1 <= y0:
                continue
            sub = L[y0:y1, x0:x1]
            a = sub[..., 3]
            ao = gblur(a[::2, ::2], 9)
            ao = up2(ao, a.shape) * (1 - a)
            img[y0:y1, x0:x1] *= (1 - r.shadow.get("halo", 0.30) * ao[..., None])
            drop = r.shadow.get("drop", {}).get(name)
            if drop:
                dx, dy, amt, bl = drop
                hs = ndi.shift(gblur(a[::2, ::2], bl), (dy, dx), order=1)
                hs = up2(hs, a.shape) * (1 - a)
                img[y0:y1, x0:x1] *= (1 - amt * hs[..., None])
            lit = self.light_layer_box(sub, name, (y0, y1, x0, x1), flicker)
            al = lit[..., 3:4]
            img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - al) + lit[..., :3] * al
        img += self.add
        if extra_add is not None:
            img += extra_add
        return np.clip(img, 0, 1.6)

    def light_layer_box(self, rgba, name, box_, flicker=1.0):
        y0, y1, x0, x1 = box_
        cfg = self.rig.layer_gain.get(name, {})
        key = self.key[y0:y1, x0:x1, None]
        rgb = rgba[..., :3] * (self.amb * cfg.get("amb", 1.0) + self.keyc * key * cfg.get("key", 1.0) * flicker
                               + self.spill[y0:y1, x0:x1] * cfg.get("cool", 0.9)
                               + self.accent[y0:y1, x0:x1] * cfg.get("accent", 0.6))
        a = rgba[..., 3]
        for (dirv, width, col, amt) in self.rig.rims.get(name, []):
            rr = rim(a, dirv, width * SS)
            rgb = rgb + rr[..., None] * np.array(col, np.float32) * amt
        b = self.rig.bounce
        if b and name in b.get("layers", []):
            rr = rim(a, (0.0, 1.0), -7 * SS, blur=3 * SS)
            yy = self.yy[y0:y1, x0:x1]
            near = np.clip(1 - (b["y"] * SS - yy) / (b.get("reach", 520) * SS), 0, 1)
            rgb = rgb + rr[..., None] * np.array(b["col"], np.float32) * b.get("gain", 0.5) * near[..., None]
        return np.concatenate([rgb, rgba[..., 3:]], 2)


def _bbox(a, margin=0):
    ys = np.where(a.max(1) > 0.002)[0]
    xs = np.where(a.max(0) > 0.002)[0]
    if len(ys) == 0:
        return 0, 0, 0, 0
    h, w = a.shape
    return (max(0, ys[0] - margin), min(h, ys[-1] + 1 + margin), max(0, xs[0] - margin), min(w, xs[-1] + 1 + margin))


def _bbox_layer(rgba):
    y0, y1, x0, x1 = _bbox(rgba[..., 3], 2)
    return (y0, y1, x0, x1, np.ascontiguousarray(rgba[y0:y1, x0:x1]))


def _over_bbox(img, lay):
    y0, y1, x0, x1, sub = lay
    if y1 <= y0:
        return
    a = sub[..., 3:4]
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a) + sub[..., :3] * a


def project_bbox(alpha, origin, s, f=3):
    """cast shadow (scale about the light) computed only inside the projected bounding box, at 1/f resolution"""
    y0, y1, x0, x1 = _bbox(alpha, 0)
    out = np.zeros(alpha.shape, np.float32)
    if y1 <= y0:
        return out
    ox, oy = origin
    # projected box
    X = np.array([x0, x1]) - ox
    Y = np.array([y0, y1]) - oy
    px0, px1 = sorted(ox + X * s)
    py0, py1 = sorted(oy + Y * s)
    H_, W_ = alpha.shape
    px0, px1 = int(max(0, px0)), int(min(W_, px1 + 1))
    py0, py1 = int(max(0, py0)), int(min(H_, py1 + 1))
    if px1 <= px0 or py1 <= py0:
        return out
    a = alpha[::f, ::f]
    yy, xx = np.mgrid[py0:py1:f, px0:px1:f].astype(np.float32)
    sx = (ox + (xx - ox) / s) / f
    sy = (oy + (yy - oy) / s) / f
    sm = ndi.map_coordinates(a, [sy, sx], order=1, mode="constant", cval=0.0)
    big = up2(sm, (py1 - py0, px1 - px0))
    out[py0:py1, px0:px1] = big
    return out


def glow(img, pos, col, core=9.0, mid=60.0, far=220.0, gains=(1.2, 0.22, 0.05), mask=None):
    """indicator-light bloom: a tight core + soft halo (masked by the fixture alpha if given)"""
    yy, xx = np.mgrid[0:HH, 0:WW].astype(np.float32)
    d = np.sqrt((xx - pos[0] * SS) ** 2 + (yy - pos[1] * SS) ** 2) / SS
    g = np.exp(-(d / core) ** 2) * gains[0] + np.exp(-(d / mid) ** 2) * gains[1] + np.exp(-(d / far) ** 2) * gains[2]
    if mask is not None:
        g = g * (1 - 0.8 * mask)
    return img + np.array(col, np.float32) * g[..., None]


# ======================================================================= camera + film finish at 1080
_FIN = {}


def camera(img2x, cam):
    """cam = (zoom, cx, cy) in design px: the design point (cx, cy) goes to the frame centre, zoomed."""
    z, cx, cy = cam
    if z == 1.0 and cx == W / 2 and cy == H / 2:
        im = Image.fromarray((np.clip(img2x, 0, 1) * 255 + 0.5).astype(np.uint8))
        return np.asarray(im.resize((W, H), Image.LANCZOS), np.float32) / 255.0
    hw, hh = W / 2 / z, H / 2 / z
    box = ((cx - hw) * SS, (cy - hh) * SS, (cx + hw) * SS, (cy + hh) * SS)
    im = Image.fromarray((np.clip(img2x, 0, 1) * 255 + 0.5).astype(np.uint8))
    im = im.transform((W, H), Image.EXTENT, box, Image.BICUBIC)
    return np.asarray(im, np.float32) / 255.0


def _static_fin(seed=1):
    if "fin" not in _FIN:
        rng = np.random.default_rng(seed)
        m = gblur(rng.normal(0, 1, (H // 16, W // 16)).astype(np.float32), 1.5)
        m = np.asarray(Image.fromarray(((m * 0.5 + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC),
                       np.float32) / 255.0 - 0.5
        p = rng.normal(0, 1, (H, W)).astype(np.float32)
        p = gblur(p, 0.7) * 0.5 + gblur(p, 3.0) * 1.2
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        v = ((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.47) / (H * 0.62)) ** 2
        vig = np.clip(1.0 - 0.42 * v ** 1.3, 0.35, 1)
        _FIN["fin"] = (m, p, vig)
    return _FIN["fin"]


def finish(img, grain_seed=0, chroma=True):
    """img: 1080x1920 RGB float. ink soften + unsharp, warm bloom, chroma blur + channel offset, mottling, lifted blacks,
    paper fibre, vignette, luminance grain"""
    m, p, vig = _static_fin()
    soft = gblur(img, 0.8)
    img = img * 0.4 + soft * 0.6
    img = np.clip(img + 0.6 * (img - gblur(img, 5.0)), 0, 1.3)
    lum = img.mean(2, keepdims=True)
    hi = np.clip(lum - 0.72, 0, None) * np.array([1.0, 0.82, 0.55], np.float32)
    img = img + gblur(hi, 22) * 0.9 + gblur(hi, 6) * 0.35
    if chroma:
        Y = img @ np.array([0.299, 0.587, 0.114], np.float32)
        C = gblur(img - Y[..., None], 2.2)
        img = Y[..., None] + C
        img[..., 0] = ndi.shift(img[..., 0], (0.6, 1.6), order=1, mode="nearest")
        img[..., 2] = ndi.shift(img[..., 2], (-0.6, -1.6), order=1, mode="nearest")
    img = img * (1 + m[..., None] * 0.07)
    brown = np.array([0.085, 0.06, 0.045], np.float32)
    img = brown + img * (1 - brown)
    img = img * (1 + p[..., None] * 0.018)
    img = img * vig[..., None]
    g = np.random.default_rng(1000 + grain_seed).normal(0, 1, (H, W)).astype(np.float32)
    img = img + g[..., None] * 0.02
    return np.clip(img, 0, 1)


def caption(img, words, red=(), y=1640, size=84):
    """Fredoka Bold, off-white with a dark outline; red words in red. Burned in last, crisp."""
    im = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).convert("RGBA")
    font = ImageFont.truetype(os.path.join(HERE, "fonts", "Fredoka-Bold.ttf"), size)
    d = ImageDraw.Draw(im)
    text = " ".join(words)
    sw = max(6, size // 10)
    maxw = W - 120
    lines_, cur = [], []
    for wd in words:
        t = " ".join(cur + [wd])
        if cur and d.textlength(t, font=font) > maxw:
            lines_.append(cur)
            cur = [wd]
        else:
            cur.append(wd)
    if cur:
        lines_.append(cur)
    lh = size * 1.12
    y0 = y - lh * (len(lines_) - 1) / 2
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ds = ImageDraw.Draw(sh)
    pos = []
    for i, ln in enumerate(lines_):
        t = " ".join(ln)
        bb = d.textbbox((0, 0), t, font=font, stroke_width=sw)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]
        yy = y0 + i * lh - (bb[3] - bb[1]) / 2 - bb[1]
        ds.text((x + 5, yy + 8), t, font=font, fill=(20, 12, 8, 170), stroke_width=sw, stroke_fill=(20, 12, 8, 170))
        pos.append((x, yy, ln))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(5)))
    d = ImageDraw.Draw(im)
    for x, yy, ln in pos:
        cx = x
        for wd in ln:
            col = (194, 58, 46) if wd in red else (238, 230, 210)
            d.text((cx, yy), wd, font=font, fill=col, stroke_width=sw, stroke_fill=(30, 21, 16))
            cx += d.textlength(wd + " ", font=font)
    return np.asarray(im.convert("RGB"), np.float32) / 255.0
