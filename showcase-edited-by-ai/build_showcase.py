#!/usr/bin/env python3
"""
Vibe Editor plugin — "EDITED BY AI" showcase ad compositor.

Builds a 1080x1920 / 60 fps motion-design ad from 4 finished reels:
animated fluted-glass background with two drifting lights, a 3D fanned card
deck (perspective, float, glossy floor reflection), an extruded chrome
headline with a light glint, social-proof comment bubble, plugin tag, a chat
prompt bar that types and sends, and a late plugin pill reveal.

Usage:
  python3 build_showcase.py --reels a.mp4 b.mp4 c.mp4 d.mp4 --out showcase.mp4
  (optional) --theme {black,purple,white,combo} --workers 4 --duration 12.5 --fps 60
No music is added (silent stereo track) so the music bed can be dropped in later.
"""
import argparse, math, os, subprocess, sys, tempfile
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FONT_DIR = os.environ.get("VIBE_FONTS", "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/library/fonts")
F_ANTON = os.path.join(FONT_DIR, "Anton-Regular.ttf")
F_INTER = os.path.join(FONT_DIR, "Inter-Bold.otf")
F_POP = os.path.join(FONT_DIR, "Poppins-SemiBold.ttf")
F_SERIF_I = os.path.join(FONT_DIR, "InstrumentSerif-Italic.ttf")

# ---------------------------------------------------------------- copy
COPY = dict(
    handle="creator_daily · 2m",
    comment="No way this wasn't a human editor.",
    tag="Vibe Editor plugin",
    headline="EDITED BY AI",
    sub_a="1 clip.", sub_b="4 styles.",
    prompt="Edit this clip in 4 premium styles",
    chip="vibe-editor",
    pill="Vibe Editor plugin  ·  1 prompt, 4 styles",
    card_labels=["Noir Studio", "Blue Glow", "Pictogram", "Peach Social"],
)
ACC_A = (139, 92, 246)    # violet
ACC_B = (255, 138, 120)   # rose-gold

# ---------------------------------------------------------------- background colourways
CHROME = [(0.0, (255, 255, 255)), (0.36, (214, 219, 232)), (0.50, (120, 128, 150)),
          (0.545, (246, 247, 252)), (0.74, (182, 188, 205)), (1.0, (104, 110, 132))]
BLACK_CHROME = [(0.0, (104, 106, 122)), (0.36, (40, 40, 52)), (0.50, (12, 12, 18)),
                (0.545, (178, 180, 198)), (0.74, (62, 62, 78)), (1.0, (22, 22, 30))]
THEMES = {
    # deep black glass, warm-white + cool-white lights (monochrome, studio)
    "black": dict(base=((5, 5, 7), (10, 10, 13), (18, 17, 22)), mix=(0.62, 0.38),
                  colA=(255, 222, 196), kA=0.34, colB=(206, 214, 255), kB=0.30,
                  vig=(0.55, 0.22), grain=2.6, fade_to=0, dust=(255, 236, 220), dust_k=0.75,
                  sub=((255, 255, 255), (232, 226, 214), (0, 0, 0, 170)),
                  chrome=CHROME, extrude=(14, 14, 18), dshadow=0.6,
                  card_sh=((0, 0, 0), 0.70), panel_stroke=None, refl=0.26),
    # rich purple glass, violet + pink lights
    "purple": dict(base=((22, 10, 46), (40, 18, 82), (66, 28, 118)), mix=(0.62, 0.38),
                   colA=(255, 140, 200), kA=0.55, colB=(150, 100, 255), kB=0.85,
                   vig=(0.50, 0.30), grain=3.0, fade_to=0, dust=(255, 214, 236), dust_k=1.0,
                   sub=((255, 255, 255), (236, 222, 255), (20, 0, 40, 160)),
                   chrome=CHROME, extrude=(30, 16, 62), dshadow=0.55,
                   card_sh=((10, 2, 24), 0.62), panel_stroke=None, refl=0.30),
    # bright white / pearl glass, soft lavender + warm lights, dark chrome type
    "white": dict(base=((226, 225, 232), (232, 231, 238), (214, 210, 226)), mix=(0.80, 0.20),
                  colA=(40, 34, 26), kA=0.9, colB=(26, 24, 40), kB=0.9,
                  vig=(0.20, 0.70), grain=1.8, fade_to=255, dust=(150, 128, 230), dust_k=0.45,
                  sub=((18, 18, 26), (112, 72, 226), (0, 0, 0, 40)),
                  chrome=BLACK_CHROME, extrude=(78, 50, 170), dshadow=0.28,
                  card_sh=((40, 30, 70), 0.40), panel_stroke=(0, 0, 0, 22), refl=0.22),
    # combo: black top melting into deep purple, white + violet lights
    "combo": dict(base=((4, 4, 8), (22, 12, 48), (92, 42, 172)), mix=(0.62, 0.38),
                  colA=(255, 255, 255), kA=0.42, colB=(170, 120, 255), kB=0.80,
                  vig=(0.50, 0.30), grain=2.8, fade_to=0, dust=(255, 255, 255), dust_k=0.9,
                  sub=((255, 255, 255), (230, 220, 255), (0, 0, 0, 160)),
                  chrome=CHROME, extrude=(24, 14, 52), dshadow=0.55,
                  card_sh=((4, 2, 14), 0.65), panel_stroke=None, refl=0.30),
}
TH = THEMES["purple"]
def set_theme(name):
    global TH
    TH = THEMES[name]

# ---------------------------------------------------------------- easing
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out_cubic(x): x = clamp(x); return 1 - (1 - x) ** 3
def ease_in_out(x): x = clamp(x); return 0.5 - 0.5 * math.cos(math.pi * x)
def ease_out_back(x, s=1.4):
    x = clamp(x); x -= 1; return x * x * ((s + 1) * x + s) + 1
def spring(x, k=7.0, w=9.0):
    if x <= 0: return 0.0
    return 1 - math.exp(-k * x) * math.cos(w * x)
def prog(t, start, dur): return clamp((t - start) / dur)

# ---------------------------------------------------------------- drawing helpers (2x supersampled)
SS = 2
def font(path, size): return ImageFont.truetype(path, int(size * SS))

def sparkle(draw, cx, cy, r, fill):
    """4-point star icon (our own mark)."""
    pts = []
    for i in range(64):
        a = 2 * math.pi * i / 64
        c, s = math.cos(a), math.sin(a)
        pts.append((cx + r * c ** 3, cy + r * s ** 3))  # astroid: concave 4-point star
    draw.polygon(pts, fill=fill)

def grad_sparkle(size, r_frac=0.46):
    """Gradient violet->rose sparkle on transparent, returns RGBA (size x size)."""
    s = size * SS
    mask = Image.new("L", (s, s), 0)
    sparkle(ImageDraw.Draw(mask), s / 2, s / 2, s * r_frac, 255)
    y, x = np.mgrid[0:s, 0:s] / s
    k = np.clip((x + y) / 2, 0, 1)[..., None]
    col = (np.array(ACC_A) * (1 - k) + np.array(ACC_B) * k).astype(np.uint8)
    img = Image.fromarray(np.dstack([col, np.array(mask)]), "RGBA")
    return img.resize((size, size), Image.LANCZOS)

def panel(w, h, r, fill=(255, 255, 255, 255), shadow=0.35, sblur=22, soff=10, pad=40, stroke=None):
    if stroke is None: stroke = TH["panel_stroke"]
    if TH["fade_to"] == 255: fill = (255, 255, 255, 255); shadow = shadow * 0.6
    """Rounded panel with soft drop shadow. Returns (RGBA image, (ox, oy)) where ox,oy is panel origin inside image."""
    iw, ih = (w + 2 * pad) * SS, (h + 2 * pad) * SS
    img = Image.new("RGBA", (iw, ih), (0, 0, 0, 0))
    if shadow:
        sh = Image.new("L", (iw, ih), 0)
        ImageDraw.Draw(sh).rounded_rectangle([pad * SS, (pad + soff) * SS, (pad + w) * SS, (pad + h + soff) * SS], r * SS, fill=int(255 * shadow))
        sh = sh.filter(ImageFilter.GaussianBlur(sblur * SS))
        img.paste(Image.new("RGBA", (iw, ih), (8, 6, 20, 255)), (0, 0), sh)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([pad * SS, pad * SS, (pad + w) * SS, (pad + h) * SS], r * SS, fill=fill,
                        outline=stroke, width=(2 * SS if stroke else 0))
    return img, d, pad

def finish(img):
    return img.resize((img.width // SS, img.height // SS), Image.LANCZOS)

def text_w(f, s): b = f.getbbox(s); return b[2] - b[0]

# ---------------------------------------------------------------- static UI assets
def make_bubble():
    w, h = 690, 96
    img, d, p = panel(w, h, h // 2, fill=(246, 246, 250, 255), shadow=0.45)
    P = p * SS
    # avatar
    cx, cy, rr = P + 52 * SS, P + h * SS // 2, 30 * SS
    av = Image.new("RGBA", (2 * rr, 2 * rr))
    y, x = np.mgrid[0:2 * rr, 0:2 * rr] / (2 * rr)
    col = np.dstack([140 + 60 * y, 150 + 40 * x, 175 + 30 * y]).astype(np.uint8)
    m = Image.new("L", (2 * rr, 2 * rr), 0); ImageDraw.Draw(m).ellipse([0, 0, 2 * rr - 1, 2 * rr - 1], fill=255)
    img.paste(Image.fromarray(col), (cx - rr, cy - rr), m)
    fh, fc = font(F_POP, 20), font(F_INTER, 31)
    d.text((P + 96 * SS, P + 14 * SS), COPY["handle"], font=fh, fill=(120, 122, 135, 255))
    d.text((P + 96 * SS, P + 40 * SS), COPY["comment"], font=fc, fill=(18, 18, 24, 255))
    return finish(img)

def make_tag():
    ft = font(F_INTER, 30)
    tw = text_w(ft, COPY["tag"]) // SS
    w, h = tw + 96, 66
    img, d, p = panel(w, h, 16, fill=(255, 255, 255, 255), shadow=0.4)
    P = p * SS
    sp = grad_sparkle(34 * SS)
    img.alpha_composite(sp, (P + 22 * SS, P + 16 * SS))
    d.text((P + 68 * SS, P + 12 * SS), COPY["tag"], font=ft, fill=(16, 16, 22, 255))
    return finish(img)

def make_pill(text):
    ft = font(F_INTER, 30)
    tw = text_w(ft, text) // SS
    w, h = tw + 100, 70
    img, d, p = panel(w, h, h // 2, fill=(255, 255, 255, 255), shadow=0.5)
    P = p * SS
    sp = grad_sparkle(36 * SS)
    img.alpha_composite(sp, (P + 24 * SS, P + 17 * SS))
    d.text((P + 72 * SS, P + 14 * SS), text, font=ft, fill=(16, 16, 22, 255))
    return finish(img)

def make_icon_tile():
    s = 64
    img, d, p = panel(s, s, 16, fill=(236, 233, 245, 255), shadow=0.45)
    sp = grad_sparkle(40 * SS)
    img.alpha_composite(sp, ((p + 12) * SS, (p + 12) * SS))
    return finish(img)

PROMPT_W, PROMPT_H = 770, 88
def make_prompt(nchars, caret, press=0.0, ripple=-1.0):
    img, d, p = panel(PROMPT_W, PROMPT_H, PROMPT_H // 2, fill=(248, 246, 250, 255), shadow=0.45)
    P = p * SS
    sp = grad_sparkle(30 * SS)
    img.alpha_composite(sp, (P + 26 * SS, P + 29 * SS))
    ft = font(F_POP, 28)
    txt = COPY["prompt"][:nchars]
    d.text((P + 70 * SS, P + 24 * SS), txt, font=ft, fill=(22, 22, 30, 255))
    if caret:
        cx = P + 70 * SS + text_w(ft, txt) + 4 * SS
        d.rectangle([cx, P + 26 * SS, cx + 3 * SS, P + 62 * SS], fill=(124, 92, 246, 255))
    # chip
    fc = font(F_INTER, 19)
    cw = text_w(fc, COPY["chip"]) // SS + 44
    bx1 = P + (PROMPT_W - 76) * SS
    cx0 = bx1 - (cw + 14) * SS
    d.rounded_rectangle([cx0, P + 25 * SS, cx0 + cw * SS, P + 63 * SS], 12 * SS, fill=(234, 232, 240, 255))
    sp2 = grad_sparkle(16 * SS)
    img.alpha_composite(sp2, (cx0 + 10 * SS, P + 36 * SS))
    d.text((cx0 + 32 * SS, P + 32 * SS), COPY["chip"], font=fc, fill=(90, 88, 104, 255))
    # send button (gradient circle)
    r = int(30 * (1 - 0.12 * press))
    bcx, bcy = P + (PROMPT_W - 44) * SS, P + PROMPT_H * SS // 2
    if ripple >= 0:
        rr = int((30 + 40 * ripple) * SS)
        a = int(140 * (1 - ripple))
        d.ellipse([bcx - rr, bcy - rr, bcx + rr, bcy + rr], outline=(139, 92, 246, a), width=3 * SS)
    s2 = 2 * r * SS
    yy, xx = np.mgrid[0:s2, 0:s2] / max(1, s2)
    k = np.clip((xx + yy) / 2, 0, 1)[..., None]
    col = (np.array(ACC_A) * (1 - k) + np.array(ACC_B) * k).astype(np.uint8)
    m = Image.new("L", (s2, s2), 0); ImageDraw.Draw(m).ellipse([0, 0, s2 - 1, s2 - 1], fill=255)
    img.paste(Image.fromarray(col), (bcx - r * SS, bcy - r * SS), m)
    # arrow
    a = 12 * SS
    d.line([bcx, bcy + a, bcx, bcy - a], fill=(255, 255, 255, 255), width=4 * SS)
    d.line([bcx - a * 0.75, bcy - a * 0.2, bcx, bcy - a], fill=(255, 255, 255, 255), width=4 * SS)
    d.line([bcx + a * 0.75, bcy - a * 0.2, bcx, bcy - a], fill=(255, 255, 255, 255), width=4 * SS)
    return finish(img)

def make_subline():
    fa, fb = font(F_INTER, 44), font(F_SERIF_I, 58)
    wa, wb = text_w(fa, COPY["sub_a"]), text_w(fb, COPY["sub_b"])
    gap = 14 * SS
    iw, ih = wa + gap + wb + 40 * SS, 100 * SS
    img = Image.new("RGBA", (iw, ih))
    d = ImageDraw.Draw(img)
    sh = Image.new("RGBA", (iw, ih))
    ds = ImageDraw.Draw(sh)
    ca, cb, csh = TH["sub"]
    for dd, col in ((ds, csh), (d, None)):
        dd.text((20 * SS, 26 * SS), COPY["sub_a"], font=fa, fill=col or ca + (255,))
        dd.text((20 * SS + wa + gap, 16 * SS), COPY["sub_b"], font=fb, fill=col or cb + (255,))
    sh = sh.filter(ImageFilter.GaussianBlur(8 * SS))
    out = Image.new("RGBA", (iw, ih)); out.alpha_composite(sh, (0, 4 * SS)); out.alpha_composite(img)
    return finish(out)

# ---------------------------------------------------------------- chrome 3D headline
def make_headline(target_w=760):
    text = COPY["headline"]
    size = 300
    f = ImageFont.truetype(F_ANTON, size)
    b = f.getbbox(text)
    size = int(size * target_w / (b[2] - b[0]))
    f = ImageFont.truetype(F_ANTON, size)
    b = f.getbbox(text)
    tw, th = b[2] - b[0], b[3] - b[1]
    pad = 60; depth = 16
    iw, ih = tw + 2 * pad, th + 2 * pad + depth
    mask = Image.new("L", (iw, ih), 0)
    ImageDraw.Draw(mask).text((pad - b[0], pad - b[1]), text, font=f, fill=255)
    M = np.array(mask).astype(float) / 255
    # letter spans (x ranges) for per-letter animation
    spans = []
    x = pad - b[0]
    for ch in text:
        cb = f.getbbox(ch)
        adv = f.getlength(ch)
        if ch != " ":
            spans.append((int(x + cb[0]) - 4, int(x + cb[2]) + 6))
        x += adv
    # face gradient (chrome)
    yy = (np.arange(ih) - pad) / th
    stops = TH["chrome"]
    col = np.zeros((ih, 3))
    for i in range(3):
        col[:, i] = np.interp(yy, [s for s, _ in stops], [c[i] for _, c in stops])
    face = np.repeat(col[:, None, :], iw, 1)
    # bevel lighting from mask gradient
    Mb = np.array(mask.filter(ImageFilter.GaussianBlur(3))).astype(float) / 255
    gy = np.zeros_like(Mb); gy[1:-1] = Mb[2:] - Mb[:-2]
    gx = np.zeros_like(Mb); gx[:, 1:-1] = Mb[:, 2:] - Mb[:, :-2]
    light = (gy * 1.0 + gx * 0.35)          # top/left edges bright
    face = face + (light[..., None] * 260)
    face = np.clip(face, 0, 255)
    # extrusion
    ext = np.zeros((ih, iw, 4))
    for k in range(depth, 0, -1):
        sh = np.roll(np.roll(M, k, 0), int(k * 0.35), 1)
        shade = 1 - k / depth
        c = np.array(TH["extrude"]) * (0.55 + 0.45 * shade)
        a = sh[..., None]
        ext[..., :3] = ext[..., :3] * (1 - a) + c * a
        ext[..., 3] = np.maximum(ext[..., 3], sh)
    # drop shadow
    sh = Image.fromarray((np.roll(M, depth + 18, 0) * 255 * TH["dshadow"]).astype(np.uint8)).filter(ImageFilter.GaussianBlur(20))
    S = np.array(sh).astype(float) / 255
    out = np.zeros((ih, iw, 4))
    out[..., 3] = S; out[..., :3] = np.array([4, 4, 14])
    def over(dst, rgb, a):
        a = a[..., None]
        na = a[..., 0] + dst[..., 3] * (1 - a[..., 0])
        dst[..., :3] = (rgb * a + dst[..., :3] * dst[..., 3:4] * (1 - a)) / np.maximum(na[..., None], 1e-6)
        dst[..., 3] = na
    over(out, ext[..., :3], ext[..., 3])
    over(out, face, M)
    img = Image.fromarray(np.clip(out * [1, 1, 1, 255], 0, 255).astype(np.uint8), "RGBA")
    return img, M, spans, pad

# ---------------------------------------------------------------- background
class Background:
    def __init__(self):
        y = np.linspace(0, 1, H)
        top, mid, bot = (np.array(c, float) for c in TH["base"])
        self.base = np.where(y[:, None] < 0.5, top + (mid - top) * (y[:, None] / 0.5), mid + (bot - mid) * ((y[:, None] - 0.5) / 0.5))
        x = np.arange(W)
        self.sw = W / 24
        k = np.floor(x / self.sw)
        self.xc = (k + 0.5) * self.sw
        self.u = (x - self.xc) / self.sw
        c = np.cos(np.pi * self.u)
        self.shade = (0.50 + 0.50 * np.sign(c) * np.abs(c) ** 0.7) * (1 - 0.7 * np.exp(-((np.abs(self.u) - 0.5) / 0.035) ** 2))
        yy, xx = np.mgrid[0:H, 0:W]
        v = ((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H * 0.48) / (H * 0.62)) ** 2
        vk, vfloor = TH["vig"]
        self.vig = np.clip(1.05 - vk * v, vfloor, 1.0)[..., None].astype(np.float32)
        rng = np.random.default_rng(7)
        self.grain = [rng.normal(0, TH["grain"], (H, W, 1)).astype(np.float32) for _ in range(6)]
        yv = np.arange(H)
        self.VA = np.exp(-((yv - 1180) / 700) ** 2)
        self.VB = np.exp(-((yv - 520) / 760) ** 2)

    def frame(self, t, fi):
        lxA = W / 2 + 340 * math.sin(2 * math.pi * t / 6.4 + 0.4)
        lxB = W / 2 - 320 * math.sin(2 * math.pi * t / 7.7 + 1.3)
        xsA = self.xc - 5.0 * self.u * self.sw
        IA = np.exp(-((xsA - lxA) / 280) ** 2) * 0.55 + np.exp(-((self.xc - lxA) / 420) ** 2) * 0.45
        IB = np.exp(-((xsA - lxB) / 320) ** 2) * 0.55 + np.exp(-((self.xc - lxB) / 460) ** 2) * 0.45
        bA = 0.70 + 0.30 * math.sin(2 * math.pi * t / 5.1)
        bB = 0.80 + 0.20 * math.sin(2 * math.pi * t / 4.3 + 2.0)
        fade = ease_in_out(t / 0.7)
        colA = np.array(TH["colA"], float) * TH["kA"] * bA
        colB = np.array(TH["colB"], float) * TH["kB"] * bB
        s = self.shade[None, :, None]
        m0, m1 = TH["mix"]
        img = self.base[:, None, :] * (m0 + m1 * s) \
            + s * (self.VA[:, None, None] * IA[None, :, None] * colA + self.VB[:, None, None] * IB[None, :, None] * colB)
        img = img * self.vig
        img = img * fade + TH["fade_to"] * (1 - fade) + self.grain[fi % 6]
        return np.clip(img, 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- 3D card projection
CARD_W, CARD_H, CARD_R = 340, 604, 28
FOCAL = 1900.0
CARDS = [  # final cx, cy, rotZ (deg), rotY (deg)
    (222, 1036, -7.0, 12.0),
    (440, 1008, -2.0, 5.0),
    (656, 1002, 1.2, -5.0),
    (872, 1034, 4.2, -12.0),
]

def project(cx, cy, rz, ry, scale):
    hw, hh = CARD_W / 2 * scale, CARD_H / 2 * scale
    pts = np.array([[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]], float)
    a = math.radians(ry)
    Ry = np.array([[math.cos(a), 0, math.sin(a)], [0, 1, 0], [-math.sin(a), 0, math.cos(a)]])
    b = math.radians(rz)
    Rz = np.array([[math.cos(b), -math.sin(b), 0], [math.sin(b), math.cos(b), 0], [0, 0, 1]])
    p = pts @ Ry.T @ Rz.T
    z = p[:, 2] + FOCAL
    return np.stack([cx + p[:, 0] * FOCAL / z, cy + p[:, 1] * FOCAL / z], 1)

def persp_coeffs(dst, src):
    A, B = [], []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, float), np.array(B, float))

CARD_MASK = None
def card_mask():
    global CARD_MASK
    if CARD_MASK is None:
        m = Image.new("L", (CARD_W * 2, CARD_H * 2), 0)
        ImageDraw.Draw(m).rounded_rectangle([0, 0, CARD_W * 2 - 1, CARD_H * 2 - 1], CARD_R * 2, fill=255)
        CARD_MASK = m.resize((CARD_W, CARD_H), Image.LANCZOS)
    return CARD_MASK

LABEL_CACHE = {}
def card_label(i):
    if i not in LABEL_CACHE:
        f = ImageFont.truetype(F_INTER, 19 * SS)
        tw = text_w(f, COPY["card_labels"][i])
        w, h = tw + 30 * SS, 36 * SS
        img = Image.new("RGBA", (w, h))
        ImageDraw.Draw(img).rounded_rectangle([0, 0, w - 1, h - 1], h // 2, fill=(14, 12, 24, 170), outline=(255, 255, 255, 60), width=SS)
        ImageDraw.Draw(img).text((15 * SS, 7 * SS), COPY["card_labels"][i], font=f, fill=(255, 255, 255, 240))
        LABEL_CACHE[i] = finish(img)
    return LABEL_CACHE[i]

def card_image(frame_rgb, i, label_a):
    im = Image.fromarray(frame_rgb).convert("RGBA")
    # subtle glass sheen at top + inner rim
    sheen = np.zeros((CARD_H, CARD_W, 4), np.uint8)
    g = np.clip(1 - np.arange(CARD_H) / (CARD_H * 0.35), 0, 1) ** 2
    sheen[..., :3] = 255; sheen[..., 3] = (g * 26).astype(np.uint8)[:, None]
    im.alpha_composite(Image.fromarray(sheen, "RGBA"))
    if label_a > 0:
        lab = card_label(i).copy()
        lab.putalpha(lab.getchannel("A").point(lambda v: int(v * label_a)))
        im.alpha_composite(lab, (16, 16))
    rim = Image.new("RGBA", (CARD_W, CARD_H))
    ImageDraw.Draw(rim).rounded_rectangle([0, 0, CARD_W - 1, CARD_H - 1], CARD_R, outline=(255, 255, 255, 46), width=2)
    im.alpha_composite(rim)
    im.putalpha(card_mask())
    return im

# ---------------------------------------------------------------- reel frames
def load_reel(path, fps_src=30):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps_src},scale={CARD_W}:{CARD_H}:flags=lanczos",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (CARD_W * CARD_H * 3)
    return np.frombuffer(raw, np.uint8)[: n * CARD_W * CARD_H * 3].reshape(n, CARD_H, CARD_W, 3)

# ---------------------------------------------------------------- scene
class Scene:
    def __init__(self, reels, duration, fps):
        self.T, self.fps = duration, fps
        self.bg = Background()
        self.reels = [load_reel(p) for p in reels]
        self.bubble = make_bubble()
        self.tag = make_tag()
        self.pill = make_pill(COPY["pill"])
        self.tile = make_icon_tile()
        self.sub = make_subline()
        self.head, self.headM, self.spans, self.hpad = make_headline()
        self.prompt_cache = {}
        # slow floating dust / bokeh (ASMR depth layer)
        rng = np.random.default_rng(3)
        self.dust = [(rng.uniform(0, W), rng.uniform(150, H - 150), rng.uniform(4, 16), rng.uniform(0.15, 0.55),
                      rng.uniform(6, 22), rng.uniform(0, 6.28)) for _ in range(26)]
        self.dot = {}

    def dot_sprite(self, r):
        r = int(r)
        if r not in self.dot:
            s = r * 6
            m = Image.new("L", (s, s), 0)
            ImageDraw.Draw(m).ellipse([s / 2 - r, s / 2 - r, s / 2 + r, s / 2 + r], fill=255)
            m = m.filter(ImageFilter.GaussianBlur(r * 0.9))
            img = Image.new("RGBA", (s, s), TH["dust"] + (255,)); img.putalpha(m)
            self.dot[r] = img
        return self.dot[r]

    def draw_dust(self, canvas, t):
        for (x, y, r, a, sp, ph) in self.dust:
            yy = (y - sp * t) % H
            xx = x + 18 * math.sin(t * 0.35 + ph)
            tw = TH["dust_k"] * a * (0.6 + 0.4 * math.sin(t * 0.9 + ph * 2)) * ease_in_out(t / 1.2)
            spr = self.dot_sprite(r)
            if tw > 0.01:
                im = spr.copy(); im.putalpha(im.getchannel("A").point(lambda v, tw=tw: int(v * tw)))
                canvas.alpha_composite(im, (int(xx - spr.width / 2), int(yy - spr.height / 2)))

    def paste_center(self, canvas, img, cx, cy, alpha=1.0, scale=1.0, rot=0.0):
        if alpha <= 0.003: return
        im = img
        if abs(scale - 1) > 1e-3:
            im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BICUBIC)
        if abs(rot) > 1e-3:
            im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        if alpha < 0.999:
            im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
        canvas.alpha_composite(im, (int(round(cx - im.width / 2)), int(round(cy - im.height / 2))))

    # ----- cards
    def card_state(self, i, t):
        fx, fy, frz, fry = CARDS[i]
        st = 0.20 + i * 0.09
        p = spring((t - st) / 1.0, k=6.0, w=8.5)
        a = ease_out_cubic((t - st) / 0.45)
        cx = 540 + (fx - 540) * p
        cy = 1180 + (fy - 1180) * p
        rz = 0 + frz * p
        ry = 75 * (1 - p) + fry * p
        sc = 0.55 + 0.45 * p
        # idle float (after intro): slow, ASMR-smooth
        f = clamp((t - st - 0.9) / 0.8)
        cy += f * 6 * math.sin(2 * math.pi * (t * 0.22 + i * 0.27))
        rz += f * 0.45 * math.sin(2 * math.pi * (t * 0.17 + i * 0.31))
        ry += f * 2.5 * math.sin(2 * math.pi * (t * 0.13 + i * 0.19))
        return cx, cy, rz, ry, sc, a

    def draw_cards(self, layer, shadow_layer, t):
        for i in range(4):
            cx, cy, rz, ry, sc, a = self.card_state(i, t)
            if a <= 0: continue
            reel = self.reels[i]
            fr = reel[min(len(reel) - 1, int(t * 30))]
            lab_a = ease_out_cubic((t - 1.9 - i * 0.12) / 0.5)
            card = card_image(fr, i, lab_a)
            dst = project(cx, cy, rz, ry, sc)
            x0, y0 = np.floor(dst.min(0)).astype(int) - 2
            x1, y1 = np.ceil(dst.max(0)).astype(int) + 2
            bw, bh = x1 - x0, y1 - y0
            src = [(0, 0), (CARD_W, 0), (CARD_W, CARD_H), (0, CARD_H)]
            co = persp_coeffs(dst - [x0, y0], src)
            warped = card.transform((bw, bh), Image.PERSPECTIVE, tuple(co), Image.BICUBIC)
            if a < 0.999:
                warped.putalpha(warped.getchannel("A").point(lambda v: int(v * a)))
            # depth shading: cards turned away get a touch darker on their far side
            # soft shadow (blurred at 1/4 res)
            al = warped.getchannel("A").resize((max(1, bw // 4), max(1, bh // 4)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
            al = al.resize((bw, bh), Image.BILINEAR).point(lambda v, k=TH["card_sh"][1]: int(v * k))
            sh = Image.new("RGBA", (bw, bh), TH["card_sh"][0] + (255,)); sh.putalpha(al)
            layer.alpha_composite(sh, (int(x0 + 6), int(y0 + 26)))
            layer.alpha_composite(warped, (int(x0), int(y0)))

    # ----- headline
    def draw_headline(self, canvas, t, cx=540, cy=452):
        img, spans = self.head, self.spans
        ox, oy = int(cx - img.width / 2), int(cy - img.height / 2)
        all_done = t > 0.45 + len(spans) * 0.045 + 0.6
        if all_done:
            canvas.alpha_composite(img, (ox, oy))
        else:
            for k, (a, b) in enumerate(spans):
                p = (t - 0.45 - k * 0.045) / 0.6
                if p <= 0: continue
                e = ease_out_back(p, 1.2)
                al = ease_out_cubic(p * 1.4)
                crop = img.crop((max(0, a), 0, min(img.width, b), img.height))
                blur = (1 - ease_out_cubic(p)) * 10
                if blur > 0.5: crop = crop.filter(ImageFilter.GaussianBlur(blur))
                if al < 1: crop.putalpha(crop.getchannel("A").point(lambda v, al=al: int(v * al)))
                canvas.alpha_composite(crop, (ox + max(0, a), int(oy + 70 * (1 - e))))
        # glint sweeps (every 4.2 s after the reveal)
        if t > 1.5:
            ph = ((t - 1.5) % 4.2) / 1.1
            if ph < 1:
                M = self.headM
                hh, ww = M.shape
                xs = -250 + (ww + 500) * ease_in_out(ph)
                yy, xx = np.mgrid[0:hh, 0:ww]
                band = np.exp(-(((xx - xs) + (yy - hh / 2) * 0.45) / 38) ** 2) * M * 0.85
                gl = np.zeros((hh, ww, 4), np.uint8)
                gl[..., :3] = 255; gl[..., 3] = (band * 255).astype(np.uint8)
                canvas.alpha_composite(Image.fromarray(gl, "RGBA"), (ox, oy))

    def prompt_img(self, t):
        t0, t1 = 1.9, 3.3
        n = len(COPY["prompt"])
        nch = int(n * clamp((t - t0) / (t1 - t0)))
        caret = (t < t1 + 0.35) and (int(t * 2.4) % 2 == 0 or t < t1)
        tp = 3.55
        press = math.sin(math.pi * clamp((t - tp) / 0.22)) if tp <= t <= tp + 0.22 else 0.0
        rip = clamp((t - tp) / 0.7) if tp <= t <= tp + 0.7 else -1.0
        key = (nch, caret, round(press, 2), round(rip, 2))
        if key not in self.prompt_cache:
            if len(self.prompt_cache) > 400: self.prompt_cache.clear()
            self.prompt_cache[key] = make_prompt(nch, caret, press, rip)
        return self.prompt_cache[key]

    def render(self, fi):
        t = fi / self.fps
        bg = self.bg.frame(t, fi)
        canvas = Image.fromarray(bg).convert("RGBA")
        self.draw_dust(canvas, t)
        # card deck on its own layer → glossy floor reflection first
        layer = Image.new("RGBA", (W, H))
        self.draw_cards(layer, None, t)
        mirror_y = 1352
        refl = layer.crop((0, mirror_y - 420, W, mirror_y)).transpose(Image.FLIP_TOP_BOTTOM)
        rf = np.linspace(TH["refl"], 0.0, refl.height) ** 1.25
        ra = (np.array(refl.getchannel("A")).astype(float) * rf[:, None]).astype(np.uint8)
        refl.putalpha(Image.fromarray(ra))
        refl = refl.filter(ImageFilter.GaussianBlur(2))
        canvas.alpha_composite(refl, (0, mirror_y + 4))
        canvas.alpha_composite(layer)
        # headline + copy
        self.draw_headline(canvas, t)
        pb = spring((t - 0.15) / 0.9, 7, 9); ab = ease_out_cubic((t - 0.15) / 0.4)
        self.paste_center(canvas, self.bubble, 540, 238 - 40 * (1 - pb), ab)
        pt = ease_out_back((t - 0.75) / 0.5, 2.2); at = ease_out_cubic((t - 0.75) / 0.25)
        self.paste_center(canvas, self.tag, 548, 322, at, 0.6 + 0.4 * pt, -3.0 + 9 * (1 - pt))
        ps = ease_out_cubic((t - 1.15) / 0.6)
        self.paste_center(canvas, self.sub, 540, 652 + 18 * (1 - ps), ps)
        # prompt row
        pr = spring((t - 1.35) / 0.9, 7, 9); ar = ease_out_cubic((t - 1.35) / 0.4)
        self.paste_center(canvas, self.tile, 150, 1446 + 60 * (1 - pr), ar)
        self.paste_center(canvas, self.prompt_img(t), 594, 1446 + 60 * (1 - pr), ar)
        # plugin pill reveal (frosted → solid, settles)
        tp = 9.2
        if t > tp:
            p = ease_out_cubic((t - tp) / 0.4)
            s = 0.94 + 0.06 * ease_out_back((t - tp) / 0.5, 1.6)
            if p < 1:
                region = canvas.crop((540 - 330, 1336 - 60, 540 + 330, 1336 + 60)).filter(ImageFilter.GaussianBlur(14 * (1 - p) + 0.01))
                canvas.paste(region, (540 - 330, 1336 - 60))
            self.paste_center(canvas, self.pill, 540, 1336, p, s)
        return np.array(canvas.convert("RGB"))

# ---------------------------------------------------------------- render (parallel chunks)
G = {}
def _init(reels, T, fps, theme="purple"):
    set_theme(theme)
    G["scene"] = Scene(reels, T, fps)

def _chunk(args):
    a, b, path, fps = args
    sc = G["scene"]
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(fps), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "15",
                          "-pix_fmt", "yuv420p", path], stdin=subprocess.PIPE)
    for fi in range(a, b):
        p.stdin.write(sc.render(fi).tobytes())
    p.stdin.close(); p.wait()
    return path

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--reels", nargs=4, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--duration", type=float, default=12.5)
    ap.add_argument("--fps", type=int, default=60)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--theme", choices=sorted(THEMES), default="purple")
    ap.add_argument("--still", type=float, nargs="*", help="only write PNG stills at these times")
    a = ap.parse_args()
    set_theme(a.theme)
    if a.still:
        sc = Scene(a.reels, a.duration, a.fps)
        for t in a.still:
            Image.fromarray(sc.render(int(round(t * a.fps)))).save(f"{os.path.splitext(a.out)[0]}_{t:05.2f}.png")
        return
    N = int(round(a.duration * a.fps))
    tmp = tempfile.mkdtemp(prefix="showcase_")
    k = a.workers
    bounds = [(N * i // k, N * (i + 1) // k, os.path.join(tmp, f"part{i}.mp4"), a.fps) for i in range(k)]
    with Pool(k, initializer=_init, initargs=(a.reels, a.duration, a.fps, a.theme)) as pool:
        parts = pool.map(_chunk, bounds)
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-shortest",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", a.out], check=True)
    print("wrote", a.out)

if __name__ == "__main__":
    main()
