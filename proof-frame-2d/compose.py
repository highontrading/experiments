"""Light, shadow and film finish for the proof frame.

Layers are rasterised at 2x (2160 x 3840) and lit in NumPy:
  - real cast shadows: Ada's silhouette projected from the lamp onto the wall (+ one that nobody casts)
  - warm point light (the desk lamp) with inverse-square-ish falloff, cool ambient, cool window spill
  - Line 13's red lamp glow, lamp bloom, a visible beam with dust motes
  - warm/cool rim lights computed from each layer's alpha
then downsampled to 1080 x 1920 and finished like an old cel on film.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont
from scipy import ndimage as ndi

from raster import rasterize, save, SS, W, H
import bg as BG
import ada as ADA
import fg as FG
from ink import ink, pts_d
from kit import fill, smooth_pts

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
WW, HH = W * SS, H * SS
LAMP = np.array(FG.LAMP) * SS


def gblur(a, r):
    """gaussian blur; big radii are done at reduced resolution (same look, a fraction of the cost)"""
    if r <= 0:
        return a
    if r > 8:
        f = int(min(8, r // 3))
        h, w = a.shape[:2]
        small = a[::f, ::f]
        sm = gblur(small, r / f)
        z = (h / sm.shape[0], w / sm.shape[1]) + ((1,) if a.ndim == 3 else ())
        out = ndi.zoom(sm, z, order=1)
        return out[:h, :w]
    if a.ndim == 3:
        return np.stack([ndi.gaussian_filter(a[..., k], r) for k in range(a.shape[2])], 2)
    return ndi.gaussian_filter(a, r)


def over(dst, src):
    a = src[..., 3:4]
    return dst * (1 - a) + src[..., :3] * a


def project(alpha, origin, s):
    """cast shadow of a mask from a point light onto a plane behind it: scale about the light"""
    ox, oy = origin
    # output pixel q samples input at o + (q - o)/s
    yy, xx = np.mgrid[0:alpha.shape[0], 0:alpha.shape[1]].astype(np.float32)
    sx = ox + (xx - ox) / s
    sy = oy + (yy - oy) / s
    return ndi.map_coordinates(alpha, [sy, sx], order=1, mode="constant", cval=0.0)


def stranger_svg(dx=-62.0, dy=0.0):
    """the shadow of a man in a hat, in profile, leaning in toward her shadow. Nobody is there:
    from the lamp's position he would have to be standing right beside her face."""
    prof = [(250, 176), (236, 250), (244, 330), (258, 400), (262, 470), (290, 640), (420, 640), (424, 520), (440, 452),
            (468, 430), (486, 404), (478, 386), (490, 372), (480, 360), (488, 348), (478, 338), (520, 312), (522, 298),
            (484, 262), (476, 226), (462, 186)]
    crown = [(268, 172), (276, 96), (320, 62), (400, 58), (444, 92), (452, 172)]
    brim = [(190, 178), (232, 160), (470, 154), (524, 170), (534, 192), (470, 186), (232, 190), (196, 194)]
    parts = [fill([(x + dx, y + dy) for x, y in p], "#fff", seed=8000 + i, wob=0.3) for i, p in enumerate([prof, crown, brim])]
    # long fingers of a raised hand, reaching across toward her shadow's throat
    for k, (bx, by, ex, ey) in enumerate([(430, 560, 520, 520), (432, 576, 528, 548), (430, 592, 522, 576),
                                          (426, 606, 506, 600)]):
        parts.append(ink([(bx + dx, by + dy), ((bx + ex) / 2 + dx, (by + ey) / 2 - 8 + dy), (ex + dx, ey + dy)], w=15,
                         seed=8100 + k, color="#fff", taper=(0.05, 0.55), wobble=0.4))
    parts.append(fill([(380 + dx, 540), (440 + dx, 548), (444 + dx, 620), (380 + dx, 640)], "#fff", seed=8110, wob=0.3))
    return "".join(parts)


def beam_svg():
    """the lamp's cone of light, spilling down-right across the shelf and up across her"""
    return fill([(150, 1300), (240, 1370), (1080, 1300), (1080, 1920), (60, 1920), (100, 1440)], "#fff", smooth=False)


def window_spill_svg():
    """cool light from the street lamp outside, falling through the panes down-left onto wall and hair"""
    x0, y0, x1, y1 = BG.GLASS_R
    return fill([(x0, y0 + 60), (x1, y0), (x1, y1), (760, 1300), (430, 1300), (420, 760)], "#fff", smooth=False)


def build_layers():
    L = {}
    L["bg"] = rasterize(BG.background(), "bg")
    L["glass"] = rasterize(BG.glass_mask(), "glass")[..., 3]
    L["board"] = rasterize(FG.board(), "board")
    L["ada"] = rasterize(ADA.ada(), "ada")
    L["hand"] = rasterize(FG.lifted_hand(), "hand")
    L["front"] = rasterize(FG.front(), "front")
    L["items"] = rasterize(FG.front_items(), "items")
    L["lamp"] = rasterize(FG.lamp(), "lamp")
    L["lampin"] = rasterize('<ellipse cx="201" cy="1374" rx="62" ry="19" transform="rotate(50 201 1374)" fill="#fff"/>',
                            "lampin")[..., 3]
    L["stranger"] = rasterize(stranger_svg(), "stranger")[..., 3]
    L["beam"] = rasterize(beam_svg(), "beam")[..., 3]
    L["spill"] = rasterize(window_spill_svg(), "spill")[..., 3]
    # painted texture: each layer gets its own stroke direction
    L["bg"] = paint(L["bg"], 11, 72, 0.05, 0.008)
    L["board"] = paint(L["board"], 12, 20, 0.02, 0.003)
    L["ada"] = paint(L["ada"], 13, 35, 0.022, 0.003, 5.0)
    L["hand"] = paint(L["hand"], 14, 60, 0.02, 0.003, 5.0)
    L["front"] = paint(L["front"], 15, 2, 0.05, 0.006)
    L["items"] = paint(L["items"], 16, 10, 0.025, 0.003)
    return L


def light_maps():
    """key = falloff x the shade's cone. The shade opens up-right; its rim cuts a HARD diagonal edge
    across the wall (two flat tones), and a weaker spill leaks down onto the shelf."""
    yy, xx = np.mgrid[0:HH, 0:WW].astype(np.float32)
    d = np.sqrt((xx - LAMP[0]) ** 2 + ((yy - LAMP[1]) * 1.1) ** 2) / SS
    fall = 1.0 / (1.0 + (d / 470.0) ** 2)
    ang = np.degrees(np.arctan2(yy - LAMP[1], xx - LAMP[0]))
    edge_up = -88.0
    cone = np.clip((ang - edge_up) / 1.2, 0, 1)                 # hard top edge (about 1 degree soft)
    cone = cone * np.where(ang > 8, 0.55, 1.0)                  # under the rim: the shelf gets spill
    cone = np.where(d < 30, 1.0, cone)
    key = (0.22 + fall) * cone
    return key, xx, yy


def rim(alpha, direction, width, blur=1.2):
    """bright edge on the side of a silhouette that faces a light"""
    dx, dy = direction
    sh = ndi.shift(alpha, (dy * width, dx * width), order=1, mode="constant", cval=0)
    r = np.clip(alpha - sh, 0, 1)
    return gblur(r, blur) * alpha


def compose(L):
    key, xx, yy = light_maps()
    amb = np.array([0.30, 0.38, 0.52], np.float32)
    keyc = np.array([1.02, 0.74, 0.42], np.float32) * 1.25
    cool = np.array([0.10, 0.17, 0.24], np.float32)
    warm_bounce = (1.0, 0.62, 0.30)
    jp, lp = FG.JACK13
    lx, ly = lp[0] * SS, lp[1] * SS
    d13 = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2) / SS
    red = np.array([1.0, 0.16, 0.10], np.float32)
    redspill = (np.exp(-(d13 / 150.0) ** 2) * 0.55)[..., None] * red

    # ---------- background plate: watercolour, defocus, cast shadows, light ----------
    bgc = watercolour(L["bg"][..., :3], 21)
    bgc = gblur(bgc, 2.2)
    glass = gblur(L["glass"], 1.0)
    occ = np.clip(L["ada"][..., 3] + L["hand"][..., 3] + L["board"][..., 3], 0, 1)
    sh_ada = project(occ, LAMP, 1.42)
    sh = np.clip(np.maximum(sh_ada, L["stranger"]), 0, 1)
    sh = gblur(sh, 2.0)
    sh *= (1 - glass)
    key_bg = key * (1 - 0.92 * sh)
    spill = gblur(L["spill"], 40) * 0.9
    lit_bg = bgc * (amb * (1 - 0.5 * sh[..., None]) + keyc * key_bg[..., None] * 1.05 + cool * spill[..., None] * 1.4)
    outside = bgc * np.array([0.95, 1.0, 1.08], np.float32) * 1.45
    lit_bg = lit_bg * (1 - glass[..., None]) + outside * glass[..., None]
    haze = np.clip(1.0 - yy / HH, 0, 1)[..., None] * 0.06
    img = lit_bg * (1 - haze) + np.array([0.20, 0.27, 0.32], np.float32) * haze
    # cool shafts: the street lamp outside streams through the wet panes into the room air
    src = glass * np.clip(L["bg"][..., :3].mean(2) * 1.6, 0, 1)
    rays = shafts(src, (2600.0 / 2 * SS, -700.0 / 2 * SS), n=16, reach=1.8) * (1 - glass)
    img = img + np.array([0.30, 0.42, 0.52], np.float32) * (rays * 0.55)[..., None]

    # ---------- midground + foreground ----------
    def light_layer(rgba, kmul=1.0, rims=None, redk=0.0, bounce=0.0):
        rgb = rgba[..., :3] * (amb + keyc * key[..., None] * kmul + cool * spill[..., None] * 0.9 + redspill * redk)
        a = rgba[..., 3]
        if rims:
            for (dirv, width, col, amt) in rims:
                r = rim(a, dirv, width)
                rgb = rgb + r[..., None] * np.array(col, np.float32) * amt
        if bounce:
            # warm light bouncing UP off the varnished shelf onto undersides
            r = rim(a, (0.0, 1.0), -7 * SS, blur=3 * SS)
            near_desk = np.clip(1 - (1440 * SS - yy) / (520 * SS), 0, 1)
            rgb = rgb + r[..., None] * np.array(warm_bounce, np.float32) * bounce * near_desk[..., None]
        return np.concatenate([rgb, rgba[..., 3:]], 2)

    board = light_layer(L["board"], 0.85, redk=1.0)
    img = over(img, board)
    ada = light_layer(L["ada"], 1.05, rims=[((-0.55, 0.83), -5 * SS, (1.0, 0.72, 0.4), 0.55),
                                            ((0.7, -0.7), -4 * SS, (0.55, 0.75, 0.9), 0.45)], redk=0.8, bounce=0.5)
    # occlusion where her body disappears behind the shelf
    ao_desk = np.exp(-np.clip(1440 * SS - yy, 0, None) / (34 * SS)) * (yy < 1440 * SS)
    ada[..., :3] *= (1 - 0.45 * ao_desk)[..., None]
    ao = gblur(L["ada"][..., 3], 18 * SS) * (1 - L["ada"][..., 3])
    img = img * (1 - 0.35 * ao[..., None])
    img = over(img, ada)
    hand = light_layer(L["hand"], 1.15, rims=[((-0.55, 0.83), -4 * SS, (1.0, 0.75, 0.45), 0.6)], redk=1.6, bounce=0.4)
    hs = ndi.shift(gblur(L["hand"][..., 3], 6 * SS), (-14 * SS, 10 * SS), order=1) * (1 - L["hand"][..., 3])
    img = img * (1 - 0.45 * hs[..., None])
    img = over(img, hand)
    front = light_layer(L["front"], 1.0, rims=[((-0.55, 0.83), -3 * SS, (1.0, 0.72, 0.4), 0.35)])
    img = over(img, front)
    # varnish: the lamp's reflection as a soft warm sheen streaking along the shelf
    sheen = np.exp(-(((xx - 420 * SS) / (260 * SS)) ** 2 + ((yy - 1478 * SS) / (22 * SS)) ** 2))
    sheen *= (yy > 1440 * SS) * (yy < 1612 * SS)
    img = img + np.array([1.0, 0.78, 0.48], np.float32) * (sheen * 0.22)[..., None]
    # contact shadows: every object on the shelf darkens the wood beside and behind it (lamp is upper-left)
    ia = L["items"][..., 3]
    cs = ndi.shift(gblur(ia, 3 * SS), (5 * SS, 14 * SS), order=1) * (1 - ia)
    cs *= (yy > 1430 * SS)
    img = img * (1 - 0.55 * cs[..., None])
    items = light_layer(L["items"], 1.0, rims=[((-0.55, 0.83), -3 * SS, (1.0, 0.72, 0.4), 0.35)], redk=0.3)
    img = over(img, items)
    lampl = np.concatenate([L["lamp"][..., :3] * (amb * 1.1), L["lamp"][..., 3:]], 2)
    img = over(img, lampl)
    img = img + np.array([0.95, 0.72, 0.40], np.float32) * (L["lampin"] * 0.55)[..., None]

    # ---------- light effects ----------
    img = img + red * (np.exp(-(d13 / 9.0) ** 2) * 1.2 + np.exp(-(d13 / 60.0) ** 2) * 0.22
                       + np.exp(-(d13 / 220.0) ** 2) * 0.05)[..., None]
    dl = np.sqrt((xx - LAMP[0]) ** 2 + (yy - LAMP[1]) ** 2) / SS
    lampmask = L["lamp"][..., 3]
    glow = np.exp(-(dl / 13.0) ** 2) * 0.9 + np.exp(-(dl / 60.0) ** 2) * 0.10 * (1 - 0.8 * lampmask)
    img = img + np.array([1.0, 0.85, 0.6], np.float32) * glow[..., None]
    beam = gblur(L["beam"], 30 * SS) * np.exp(-(dl / 700.0) ** 2)
    img = img + np.array([0.5, 0.33, 0.16], np.float32) * beam[..., None] * 0.20
    rng = np.random.default_rng(7)
    motes = np.zeros((HH, WW), np.float32)
    for k in range(90):
        r_ = rng.uniform(80, 800) * SS
        a = rng.uniform(-1.2, 0.5)
        px, py = LAMP[0] + np.cos(a) * r_, LAMP[1] + np.sin(a) * r_ * 0.8
        if not (0 <= px < WW and 0 <= py < HH):
            continue
        rr = rng.uniform(1.0, 3.0) * SS
        x0, x1, y0, y1 = int(px - 8 * rr), int(px + 8 * rr), int(py - 8 * rr), int(py + 8 * rr)
        x0, y0 = max(0, x0), max(0, y0)
        sub = np.exp(-(((xx[y0:y1, x0:x1] - px) ** 2 + (yy[y0:y1, x0:x1] - py) ** 2) / (rr * rr)))
        motes[y0:y1, x0:x1] += sub * rng.uniform(0.3, 1.0)
    img = img + np.array([1.0, 0.82, 0.55], np.float32) * (motes * key * 0.9)[..., None]
    return np.clip(img, 0, 1.4)


# ----------------------------------------------------------------- film finish at 1080
def finish(img2x, seed=1):
    im = Image.fromarray((np.clip(img2x, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((W, H), Image.LANCZOS)
    img = np.asarray(im, np.float32) / 255.0
    rng = np.random.default_rng(seed)
    # 1) soften the ink by ~1 px, then unsharp (radius 5, 60%) -> faint pale halo round the ink
    soft = gblur(img, 0.8)
    img = img * 0.4 + soft * 0.6
    blurred = gblur(img, 5.0)
    img = np.clip(img + 0.6 * (img - blurred), 0, 1.3)
    # 2) bloom from the brightest areas (warm)
    lum = img.mean(2, keepdims=True)
    hi = np.clip(lum - 0.72, 0, None) * np.array([1.0, 0.82, 0.55], np.float32)
    img = img + gblur(hi, 22) * 0.9 + gblur(hi, 6) * 0.35
    # 3) chroma blurred more than luma (old print registration), channels offset ~2 px
    Y = img @ np.array([0.299, 0.587, 0.114], np.float32)
    C = img - Y[..., None]
    C = gblur(C, 2.2)
    img = Y[..., None] + C
    img[..., 0] = ndi.shift(img[..., 0], (0.6, 1.6), order=1, mode="nearest")
    img[..., 2] = ndi.shift(img[..., 2], (-0.6, -1.6), order=1, mode="nearest")
    # 4) slow mottling (paint density drifting), lifted deep-brown blacks
    m = gblur(rng.normal(0, 1, (H // 16, W // 16)).astype(np.float32), 1.5)
    m = np.asarray(Image.fromarray(((m * 0.5 + 0.5) * 255).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC),
                   np.float32) / 255.0 - 0.5
    img = img * (1 + m[..., None] * 0.07)
    brown = np.array([0.085, 0.06, 0.045], np.float32)
    img = brown + img * (1 - brown)
    # 5) paper: fine fibre texture
    p = rng.normal(0, 1, (H, W)).astype(np.float32)
    p = gblur(p, 0.7) * 0.5 + gblur(p, 3.0) * 1.2
    img = img * (1 + p[..., None] * 0.018)
    # 6) vignette (soft, oval)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    v = ((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.47) / (H * 0.62)) ** 2
    img = img * np.clip(1.0 - 0.42 * v ** 1.3, 0.35, 1)[..., None]
    # 7) fine luminance-only grain
    g = rng.normal(0, 1, (H, W)).astype(np.float32)
    g = g * 0.7 + gblur(g, 0.9) * 0.6
    img = img + g[..., None] * 0.022
    return np.clip(img, 0, 1)


def caption(img, words, red=None, y=1770):
    """Fredoka Bold, off-white with a dark outline; one word in red. Burned in last, crisp."""
    im = Image.fromarray((img * 255 + 0.5).astype(np.uint8)).convert("RGBA")
    font = ImageFont.truetype(os.path.join(HERE, "fonts", "Fredoka-Bold.ttf"), 96)
    d = ImageDraw.Draw(im)
    text = " ".join(words)
    sw = 9
    bb = d.textbbox((0, 0), text, font=font, stroke_width=sw)
    x = (W - (bb[2] - bb[0])) / 2 - bb[0]
    yy = y - (bb[3] - bb[1]) / 2 - bb[1]
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x + 5, yy + 8), text, font=font, fill=(20, 12, 8, 170), stroke_width=sw,
                            stroke_fill=(20, 12, 8, 170))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(5)))
    d = ImageDraw.Draw(im)
    cx = x
    for i, wd in enumerate(words):
        col = (194, 58, 46) if wd == red else (238, 230, 210)
        d.text((cx, yy), wd, font=font, fill=col, stroke_width=sw, stroke_fill=(30, 21, 16))
        cx += d.textlength(wd + " ", font=font)
    return np.asarray(im.convert("RGB"), np.float32) / 255.0


def main():
    os.makedirs(OUT, exist_ok=True)
    L = build_layers()
    img2 = compose(L)
    save(np.clip(img2, 0, 1), os.path.join(HERE, "build", "lit_2x.png"))
    fin = finish(img2)
    save(fin, os.path.join(OUT, "proof_frame_clean.png"))
    cap = caption(fin, ["LINE", "THIRTEEN"], red="THIRTEEN")
    save(cap, os.path.join(OUT, "proof_frame.png"))
    save(cap, os.path.join(HERE, "build", "prev_final.jpg"), (540, 960))




def brush_field(shape, seed, angle, length=9.0, width=1.1, scale=4):
    """directional brush-stroke noise: elongated blobs at an angle, unit variance"""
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


def paint(rgba, seed, angle, amt=0.05, hue=0.015, length=9.0):
    """gouache: stroke-shaped density variation inside the fills, kept off the ink lines"""
    rgb, a = rgba[..., :3], rgba[..., 3:]
    h, w = a.shape[:2]
    f = 0.75 * brush_field((h, w), seed, angle, length, 1.1) + 0.25 * brush_field((h, w), seed + 1, angle + 25, 3.5, 0.9, 2)
    lum = rgb.mean(2, keepdims=True)
    protect = np.clip((lum - 0.10) / 0.16, 0, 1)
    m = 1 + amt * f[..., None] * protect
    hj = np.stack([brush_field((h, w), seed + 5 + k, angle, 14, 1.6, 6) for k in range(3)], 2) * hue * protect
    return np.concatenate([np.clip(rgb * m + hj, 0, 1), a], 2)


def watercolour(rgb, seed):
    """pigment pools at fill edges (edge darkening) + fine granulation in the darks"""
    lum = rgb.mean(2)
    e = np.abs(lum - gblur(lum, 2.5 * SS))
    rgb = rgb * (1 - np.clip(e * 2.4, 0, 0.22))[..., None]
    g = gblur(np.random.default_rng(seed).normal(0, 1, lum.shape).astype(np.float32), 0.9)
    return rgb * (1 + g[..., None] * 0.035 * (1 - lum[..., None]))


def shafts(src, origin, n=14, reach=1.9):
    """light streaming away from a point: accumulate copies of src scaled up about origin (quarter res)"""
    f = 4
    s = src[::f, ::f]
    ox, oy = origin[0] / f, origin[1] / f
    yy, xx = np.mgrid[0:s.shape[0], 0:s.shape[1]].astype(np.float32)
    acc = np.zeros_like(s)
    for k in range(n):
        sc = 1 + (reach - 1) * k / (n - 1)
        acc += ndi.map_coordinates(s, [oy + (yy - oy) / sc, ox + (xx - ox) / sc], order=1, mode="constant") * (1 - k / n)
    acc /= n
    out = ndi.zoom(acc, (src.shape[0] / acc.shape[0], src.shape[1] / acc.shape[1]), order=1)
    return out[:src.shape[0], :src.shape[1]]


if __name__ == "__main__":
    main()
