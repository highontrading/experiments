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
    if r <= 0:
        return a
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
    L["lamp"] = rasterize(FG.lamp(), "lamp")
    L["lampin"] = rasterize('<ellipse cx="201" cy="1374" rx="62" ry="19" transform="rotate(50 201 1374)" fill="#fff"/>',
                            "lampin")[..., 3]
    L["stranger"] = rasterize(stranger_svg(), "stranger")[..., 3]
    L["beam"] = rasterize(beam_svg(), "beam")[..., 3]
    L["spill"] = rasterize(window_spill_svg(), "spill")[..., 3]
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

    # ---------- background plate: defocus, cast shadows, light ----------
    bgc = gblur(L["bg"][..., :3], 2.2)
    glass = gblur(L["glass"], 1.0)
    occ = np.clip(L["ada"][..., 3] + L["hand"][..., 3], 0, 1)
    sh_ada = project(occ, LAMP, 1.42)
    sh = np.clip(np.maximum(sh_ada, L["stranger"]), 0, 1)
    sh = gblur(sh, 2.0)                      # slight penumbra, still a hard shape
    sh *= (1 - glass)
    # the shadow is where the lamp is blocked: kill the key light there
    key_bg = key * (1 - 0.92 * sh)
    spill = gblur(L["spill"], 40) * 0.9
    lit_bg = bgc * (amb * (1 - 0.5 * sh[..., None]) + keyc * key_bg[..., None] * 1.05 + cool * spill[..., None] * 1.4)
    # the view outside isn't lit by the room lamp
    outside = bgc * np.array([0.95, 1.0, 1.08], np.float32) * 1.45
    lit_bg = lit_bg * (1 - glass[..., None]) + outside * glass[..., None]
    # distance haze (cool), thicker toward the top
    haze = np.clip(1.0 - yy / HH, 0, 1)[..., None] * 0.06
    img = lit_bg * (1 - haze) + np.array([0.20, 0.27, 0.32], np.float32) * haze

    # ---------- midground + foreground ----------
    def light_layer(rgba, kmul=1.0, rims=None):
        rgb = rgba[..., :3] * (amb + keyc * key[..., None] * kmul + cool * spill[..., None] * 0.9)
        a = rgba[..., 3]
        if rims:
            for (dirv, width, col, amt) in rims:
                r = rim(a, dirv, width)
                rgb = rgb + r[..., None] * np.array(col, np.float32) * amt
        return np.concatenate([rgb, rgba[..., 3:]], 2)

    board = light_layer(L["board"], 0.85)
    img = over(img, board)
    # Ada: warm rim from the lamp side (lower-left), cool rim from the window (upper-right)
    ada = light_layer(L["ada"], 1.05, rims=[((-0.55, 0.83), -5 * SS, (1.0, 0.72, 0.4), 0.55),
                                            ((0.7, -0.7), -4 * SS, (0.55, 0.75, 0.9), 0.45)])
    # soft contact/occlusion shadow of Ada onto the wall right behind her
    ao = gblur(L["ada"][..., 3], 18 * SS) * (1 - L["ada"][..., 3])
    img = img * (1 - 0.35 * ao[..., None])
    img = over(img, ada)
    hand = light_layer(L["hand"], 1.15, rims=[((-0.55, 0.83), -4 * SS, (1.0, 0.75, 0.45), 0.6)])
    # the hand throws a soft shadow onto the board behind it
    hs = ndi.shift(gblur(L["hand"][..., 3], 6 * SS), (-14 * SS, 10 * SS), order=1) * (1 - L["hand"][..., 3])
    img = img * (1 - 0.45 * hs[..., None])
    img = over(img, hand)
    front = light_layer(L["front"], 1.0, rims=[((-0.55, 0.83), -3 * SS, (1.0, 0.72, 0.4), 0.35)])
    img = over(img, front)
    # the lamp is not lit by its own bulb: ambient only
    lampl = np.concatenate([L["lamp"][..., :3] * (amb * 1.1), L["lamp"][..., 3:]], 2)
    img = over(img, lampl)
    # the inside of the shade is lit by the bulb (emissive), not by the room
    img = img + np.array([0.95, 0.72, 0.40], np.float32) * (L["lampin"] * 0.55)[..., None]

    # ---------- light effects ----------
    # Line 13: red lamp bloom + red spill on the hand and her face
    jp, lp = FG.JACK13
    lx, ly = lp[0] * SS, lp[1] * SS
    d13 = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2) / SS
    red = np.array([1.0, 0.16, 0.10], np.float32)
    img = img + red * (np.exp(-(d13 / 9.0) ** 2) * 1.2 + np.exp(-(d13 / 60.0) ** 2) * 0.22
                       + np.exp(-(d13 / 220.0) ** 2) * 0.05)[..., None]
    # the lamp: hot core bloom and a visible warm cone with drifting dust
    dl = np.sqrt((xx - LAMP[0]) ** 2 + (yy - LAMP[1]) ** 2) / SS
    lampmask = L["lamp"][..., 3]
    glow = np.exp(-(dl / 13.0) ** 2) * 0.9 + np.exp(-(dl / 60.0) ** 2) * 0.10 * (1 - 0.8 * lampmask)
    img = img + np.array([1.0, 0.85, 0.6], np.float32) * glow[..., None]
    beam = gblur(L["beam"], 30 * SS) * np.exp(-(dl / 700.0) ** 2)
    img = img + np.array([0.5, 0.33, 0.16], np.float32) * beam[..., None] * 0.20
    rng = np.random.default_rng(7)
    motes = np.zeros((HH, WW), np.float32)
    for k in range(70):
        t = rng.uniform(0, 1)
        r_ = rng.uniform(80, 760) * SS
        a = rng.uniform(-0.75, 0.55)
        px, py = LAMP[0] + np.cos(a) * r_, LAMP[1] + np.sin(a) * r_ * 0.8
        if not (0 <= px < WW and 0 <= py < HH):
            continue
        rr = rng.uniform(1.2, 3.2) * SS
        x0, x1, y0, y1 = int(px - 8 * rr), int(px + 8 * rr), int(py - 8 * rr), int(py + 8 * rr)
        x0, y0 = max(0, x0), max(0, y0)
        sub = np.exp(-(((xx[y0:y1, x0:x1] - px) ** 2 + (yy[y0:y1, x0:x1] - py) ** 2) / (rr * rr)))
        motes[y0:y1, x0:x1] += sub * rng.uniform(0.3, 1.0)
    img = img + np.array([1.0, 0.82, 0.55], np.float32) * (motes * key * 0.9)[..., None]
    # window: a few cool shafts through the rain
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


if __name__ == "__main__":
    main()
