#!/usr/bin/env python3
"""
Premium talking-head reel renderer — 4 hand-designed styles.

Inputs (made once from the raw clip):
  plate.mp4   — the cut (pauses removed) talking-head, cropped to a mid-shot, 1080x1920
  mattes.npy  — per-frame person matte (MODNet) of the *uncropped* cut, (N, 1024, 576) uint8
  words.json  — [[word, start, end], ...] on the cut timeline
  base.mp4    — the cut with audio (voice track)

Each style = background design + speaker grade + rim light + caption system +
3 full-screen designed cutaway scenes + its own transition + optional
"behind the head" word + sound design.

  python3 reel_styles.py --style 1 --dir <work dir> --out out.mp4
"""
import argparse, json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
LIB = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/library"
FD = os.path.join(LIB, "fonts")
SFX = os.path.join(LIB, "sfx")
FONTS = dict(inter=os.path.join(FD, "Inter-Bold.otf"), interx=os.path.join(FD, "Inter-ExtraBold.otf"),
             anton=os.path.join(FD, "Anton-Regular.ttf"), bebas=os.path.join(FD, "BebasNeue-Regular.ttf"),
             serif=os.path.join(FD, "InstrumentSerif-Regular.ttf"), serifi=os.path.join(FD, "InstrumentSerif-Italic.ttf"),
             pop=os.path.join(FD, "Poppins-SemiBold.ttf"), popb=os.path.join(FD, "Poppins-Bold.ttf"),
             mont=os.path.join(FD, "Montserrat-ExtraBold.ttf"))
_FC = {}
def F(name, size):
    k = (name, int(size))
    if k not in _FC: _FC[k] = ImageFont.truetype(FONTS[name], int(size))
    return _FC[k]

# crop used to make plate.mp4 from the 1080x1920 cut (matte coords are scaled from this)
CROP = (175, 175, 771, 1371)

# ------------------------------------------------------------------ easing
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def eo(x): x = clamp(x); return 1 - (1 - x) ** 3
def eio(x): x = clamp(x); return 0.5 - 0.5 * math.cos(math.pi * x)
def eback(x, s=1.5): x = clamp(x) - 1; return x * x * ((s + 1) * x + s) + 1
def lerp(a, b, t): return a + (b - a) * t

# ------------------------------------------------------------------ drawing utils
def rgba(c, a=255): return (int(c[0]), int(c[1]), int(c[2]), int(a))

def text_size(font, s):
    b = font.getbbox(s); return b[2] - b[0], b[3] - b[1], b

def draw_text_layer(size, items, glow=None, shadow=None):
    """items: [(x, y, text, font, color_rgba)] drawn on a transparent layer, with optional glow/shadow."""
    layer = Image.new("RGBA", size)
    d = ImageDraw.Draw(layer)
    for x, y, s, f, c in items: d.text((x, y), s, font=f, fill=c)
    out = Image.new("RGBA", size)
    if shadow:
        r, a, dy = shadow
        sh = Image.new("RGBA", size, (0, 0, 0, 0))
        al = layer.getchannel("A").filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * a))
        sh.putalpha(al); out.alpha_composite(sh, (0, dy))
    if glow:
        col, r, a = glow
        g = Image.new("RGBA", size, rgba(col))
        g.putalpha(layer.getchannel("A").filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(min(255, v * a))))
        out.alpha_composite(g)
    out.alpha_composite(layer)
    return out

def with_alpha(img, a):
    if a >= 0.999: return img
    im = img.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a))); return im

def paste_c(canvas, img, cx, cy, a=1.0, s=1.0):
    if a <= 0.003: return
    if abs(s - 1) > 1e-3: img = img.resize((max(1, int(img.width * s)), max(1, int(img.height * s))), Image.BICUBIC)
    canvas.alpha_composite(with_alpha(img, a), (int(cx - img.width / 2), int(cy - img.height / 2)))

def rounded(w, h, r, fill, shadow=None, outline=None, ow=2):
    pad = 60 if shadow else 0
    img = Image.new("RGBA", (w + 2 * pad, h + 2 * pad))
    if shadow:
        a, rr, dy = shadow
        m = Image.new("L", img.size, 0)
        ImageDraw.Draw(m).rounded_rectangle([pad, pad + dy, pad + w, pad + h + dy], r, fill=int(255 * a))
        m = m.filter(ImageFilter.GaussianBlur(rr))
        s = Image.new("RGBA", img.size, (0, 0, 0, 255)); s.putalpha(m); img.alpha_composite(s)
    ImageDraw.Draw(img).rounded_rectangle([pad, pad, pad + w, pad + h], r, fill=fill, outline=outline, width=ow if outline else 0)
    return img

def lowres_field(fn, scale=4):
    """compute a smooth RGB field at low res and upscale (fast backgrounds)."""
    w, h = W // scale, H // scale
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    arr = fn(x / w, y / h)
    return np.array(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)).astype(np.float32)

def radial(x, y, cx, cy, rx, ry): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))

RNG = np.random.default_rng(11)
GRAIN = [RNG.normal(0, 1, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(5)]
def grain(arr, fi, amt):
    g = GRAIN[fi % 5]
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)
    return arr + g * amt

YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
def vignette(strength=0.35):
    v = ((XX - W / 2) / (W * 0.8)) ** 2 + ((YY - H * 0.45) / (H * 0.75)) ** 2
    return np.clip(1 - strength * v, 0, 1)[..., None]

# ------------------------------------------------------------------ media
class Plate:
    def __init__(self, path):
        self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        self.i = -1; self.last = None
    def get(self, fi):
        while self.i < fi:
            b = self.p.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            self.last = np.frombuffer(b, np.uint8).reshape(H, W, 3); self.i += 1
        return self.last

class Mattes:
    def __init__(self, path):
        M = np.load(path)
        self.M = M
        sx = M.shape[2] / 1080.0
        x, y, w, h = CROP
        self.box = (int(x * sx), int(y * sx), int((x + w) * sx), int((y + h) * sx))
    def get(self, fi):
        m = self.M[min(fi, len(self.M) - 1)]
        im = Image.fromarray(m).crop(self.box).resize((W, H), Image.BILINEAR)
        return np.array(im).astype(np.float32) / 255.0

def fg_unmix(frame, m):
    """recover foreground colour from the bright studio background (removes grey halo)."""
    I = frame.astype(np.float32)
    bgw = (m < 0.03).astype(np.float32)
    # per-row background colour estimate
    rs = (I * bgw[..., None]).sum(1); rc = bgw.sum(1)[:, None]
    B = rs / np.maximum(rc, 1)
    # rows with no bg pixels: fill with nearest valid
    valid = rc[:, 0] > 20
    if valid.any():
        idx = np.where(valid)[0]
        for c in range(3): B[:, c] = np.interp(np.arange(H), idx, B[idx, c])
    B = np.array(Image.fromarray(np.clip(B, 0, 255).astype(np.uint8)[:, None, :].repeat(8, 1)).filter(ImageFilter.GaussianBlur(20)))[:, :1, :].astype(np.float32)
    mm = np.maximum(m, 0.06)[..., None]
    Fg = (I - (1 - mm) * B) / mm
    Fg = np.where(m[..., None] > 0.96, I, Fg)
    return np.clip(Fg, 0, 255)

def grade(img, sat=1.0, contrast=1.0, lift=(0, 0, 0), gain=(1, 1, 1), gamma=1.0, warmth=0.0):
    x = img / 255.0
    l = (x * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    x = l + (x - l) * sat
    x = (x - 0.5) * contrast + 0.5
    x = x * np.array(gain) + np.array(lift)
    x = np.clip(x, 0, 1) ** (1 / gamma)
    if warmth: x = x + np.array([warmth, warmth * 0.3, -warmth])[None, None] * (x * (1 - x)) * 2
    return np.clip(x * 255, 0, 255)

def soft_glow_mask(m, r=40, scale=4):
    sm = Image.fromarray((m * 255).astype(np.uint8)).resize((W // scale, H // scale), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r / scale))
    return np.array(sm.resize((W, H), Image.BILINEAR)).astype(np.float32) / 255.0

def zoom_img(arr_or_img, s, cx=0.5, cy=0.4):
    im = arr_or_img if isinstance(arr_or_img, Image.Image) else Image.fromarray(arr_or_img)
    if abs(s - 1) < 1e-3: return im
    w, h = W / s, H / s
    x0, y0 = cx * W - w * cx, cy * H - h * cy
    return im.transform((W, H), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BICUBIC)

# ------------------------------------------------------------------ transitions
def tr_zoomblur(a, b, p):
    """a→b: a pushes in + blurs out, b settles from slight zoom + blur."""
    e = eio(p)
    A = zoom_img(a, 1 + 0.14 * e).filter(ImageFilter.GaussianBlur(16 * math.sin(math.pi * min(1, p * 1.2)) + 0.01))
    B = zoom_img(b, 1.10 - 0.10 * e).filter(ImageFilter.GaussianBlur(16 * (1 - e) + 0.01))
    return Image.blend(A, B, e)

def tr_streak(a, b, p, col=(120, 200, 255)):
    e = eio(p)
    A = a.filter(ImageFilter.GaussianBlur(10 * math.sin(math.pi * p) + 0.01))
    B = b.filter(ImageFilter.GaussianBlur(10 * math.sin(math.pi * p) + 0.01))
    out = np.array(Image.blend(A, B, e)).astype(np.float32)
    k = math.sin(math.pi * p)
    band = np.exp(-((YY[:, :1] - H * (0.25 + 0.5 * p)) / 70) ** 2)
    out += band[..., None] * np.array(col) * 1.1 * k
    out += np.array(col) * 0.25 * k
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def _hblur(img, amt):
    if amt < 1: return img
    arr = np.array(img).astype(np.float32); acc = np.zeros_like(arr); n = 7
    for i in range(n):
        acc += np.roll(arr, int((i - n // 2) * amt / n), 1)
    return Image.fromarray((acc / n).astype(np.uint8))

def tr_push(a, b, p):
    e = eio(p)
    off = int(W * e)
    canvas = Image.new("RGB", (W, H))
    canvas.paste(a, (-off, 0)); canvas.paste(b, (W - off, 0))
    return _hblur(canvas, 120 * math.sin(math.pi * p))

def tr_cardup(a, b, p):
    e = eio(p)
    A = zoom_img(a, 1 + 0.05 * e)
    A = Image.fromarray((np.array(A).astype(np.float32) * (1 - 0.45 * e)).astype(np.uint8)).convert("RGBA")
    y = int(H * (1 - e))
    r = int(70 * (1 - e))
    m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, W - 1, H - 1], r, fill=255)
    card = b.convert("RGBA"); card.putalpha(m)
    sh = Image.new("RGBA", (W, H + 200), (0, 0, 0, 0))
    sm = Image.new("L", (W, H + 200), 0); ImageDraw.Draw(sm).rounded_rectangle([20, 60, W - 20, H + 60], r + 20, fill=150)
    sh.putalpha(sm.filter(ImageFilter.GaussianBlur(40)))
    A.alpha_composite(sh, (0, y - 100)); A.alpha_composite(card, (0, y))
    return A.convert("RGB")

TRANS = dict(zoomblur=tr_zoomblur, streak=tr_streak, push=tr_push, cardup=tr_cardup)

# ------------------------------------------------------------------ caption layout
def layout_lines(lines, fonts, colors, line_gap=8, word_gap=0.28):
    """lines: [[(text, role), ...], ...]; fonts/colors: role -> font/color. returns items + (w,h)."""
    rows = []
    for ln in lines:
        ws = []
        for txt, role in ln:
            f = fonts[role]
            w, h, b = text_size(f, txt)
            asc, desc = f.getmetrics()
            ws.append((txt, role, f, w, asc, desc, b))
        gap = [int(fonts[r].size * word_gap) for _, r, *_ in ws]
        rw = sum(x[3] for x in ws) + sum(gap[:-1])
        asc = max(x[4] for x in ws); desc = max(x[5] for x in ws)
        rows.append((ws, rw, asc, desc, gap))
    tw = max(r[1] for r in rows)
    th = sum(r[2] + r[3] for r in rows) * 0.82 + line_gap * (len(rows) - 1)
    items = []; y = 0
    for ws, rw, asc, desc, gap in rows:
        x = (tw - rw) / 2
        for k, (txt, role, f, w, a, d, b) in enumerate(ws):
            items.append((x - b[0], y + (asc - a), txt, f, colors[role]))
            x += w + (gap[k] if k < len(gap) else 0)
        y += (asc + desc) * 0.82 + line_gap
    return items, (int(tw), int(th))

def caption_img(lines, fonts, colors, glow=None, shadow=(18, 0.85, 6), pad=60):
    items, (tw, th) = layout_lines(lines, fonts, colors)
    size = (tw + 2 * pad, th + 2 * pad + 40)
    items = [(x + pad, y + pad, s, f, c) for x, y, s, f, c in items]
    return draw_text_layer(size, items, glow=glow, shadow=shadow)

# ------------------------------------------------------------------ the style definitions
WORDS = None
def wt(i): return WORDS[i][1]
def we(i): return WORDS[i][2]

class Style:
    name = ""
    trans = "zoomblur"; tdur = 0.24
    cutaways = []      # (start, end, scene_fn)
    captions = []      # (first_word, last_word, lines)
    behind = []        # (start, end, text, font, size, color, y)
    sfx = []           # (time, name, vol)
    punches = []       # times of punch-in zooms
    cap_y = 0.80
    def bg(self, t): raise NotImplementedError
    def speaker_grade(self, Fg): return Fg
    rim = None         # (rgb, strength, radius)
    vig = 0.35; grain_amt = 3.0

    # ---- caption system (override)
    def cap_fonts(self): return {}
    def cap_colors(self): return {}
    cap_glow = None
    def cap_anim(self, img, canvas, p, out_p):
        e = eo(p / 0.6) if p < 0.6 else 1
        paste_c(canvas, img, W / 2, H * self.cap_y + 22 * (1 - e), a=e * (1 - out_p), s=0.96 + 0.04 * e)

def in_cutaway(st, t):
    for a, b, fn in st.cutaways:
        if a <= t < b: return (a, b, fn)
    return None

# ================================================================== STYLE 1 — NOIR STUDIO (minimal mono + orange)
ORANGE = (255, 122, 26)
class Noir(Style):
    name = "noir"
    trans = "zoomblur"
    rim = ((255, 190, 140), 0.22, 40)
    vig = 0.45; grain_amt = 3.5
    cap_y = 0.81
    def __init__(self):
        self.cutaways = [(4.02, 5.30, self.sc_views), (6.02, 7.84, self.sc_two), (10.50, 11.62, self.sc_ten)]
        k = "k"
        self.captions = [(0, 0, [[("Here's", "n")]]), (1, 2, [[("something", "n"), ("nobody", k)]]),
                         (3, 5, [[("tells you about", "n")]]), (6, 6, [[("reels.", k)]]),
                         (7, 8, [[("your", "n"), ("content", k)]]), (9, 10, [[("is fine,", "n")]]),
                         (11, 12, [[("it's your", "n")]]),
                         (18, 19, [[("people", "n"), ("decide", k)]]), (20, 20, [[("in", "n")]]),
                         (28, 31, [[("so the", "n"), ("same video,", k)]]), (32, 33, [[("edited", k), ("right,", "n")]]),
                         (34, 35, [[("can do", "n")]]), (39, 42, [[("let me", "n"), ("show you.", k)]])]
        self.behind = [(2.64, 4.02, "CONTENT", "anton", 236, (62, 58, 56), 0.165)]
        self.punches = [1.06, 2.0, 2.8, 8.34, 9.34, 12.0]
        self.sfx = [(0.0, "whoosh-long", 0.25), (3.92, "whoosh", 0.4), (4.6, "tick", 0.25), (5.22, "whoosh-fast", 0.35),
                    (5.94, "whoosh", 0.4), (6.1, "tick-tock", 0.3), (7.76, "whoosh-fast", 0.35), (10.42, "whoosh", 0.4),
                    (10.7, "pop", 0.35), (11.55, "whoosh-fast", 0.35), (12.0, "transition-hit", 0.25)]
        self.bgf = lowres_field(lambda x, y: np.stack([
            16 + 38 * radial(x, y, 0.5, 0.30, 0.55, 0.38) + 6 * y,
            15 + 30 * radial(x, y, 0.5, 0.30, 0.55, 0.38) + 4 * y,
            16 + 24 * radial(x, y, 0.5, 0.30, 0.55, 0.38) + 6 * y], -1))
    def bg(self, t):
        return self.bgf * (0.94 + 0.06 * math.sin(t * 0.8))
    def speaker_grade(self, Fg):
        return grade(Fg, sat=0.82, contrast=1.12, lift=(0.0, 0.0, 0.01), gain=(1.02, 1.0, 0.97), gamma=0.98, warmth=0.05)
    def cap_fonts(self): return {"n": F("inter", 64), "k": F("inter", 64)}
    def cap_colors(self): return {"n": (255, 255, 255, 255), "k": rgba(ORANGE)}

    # --- scenes (R3 language: white/grey clean studio, black screens, orange UI)
    def sc_views(self, t, d):
        img = Image.new("RGBA", (W, H), (236, 236, 238, 255))
        g = lowres_field(lambda x, y: np.stack([236 - 18 * y + 8 * radial(x, y, .5, .35, .6, .4)] * 3, -1))
        img = Image.fromarray(g.astype(np.uint8)).convert("RGBA")
        # card
        p = eback(t / 0.45, 1.2)
        card = rounded(760, 420, 44, (255, 255, 255, 255), shadow=(0.22, 34, 22))
        dr = ImageDraw.Draw(card)
        ox = 60
        dr.text((ox + 56, ox + 50), "Views", font=F("inter", 40), fill=(120, 120, 128, 255))
        v = int(lerp(12480, 312, eio((t - 0.25) / 0.85)))
        dr.text((ox + 52, ox + 110), f"{v:,}", font=F("interx", 150), fill=(18, 18, 22, 255))
        # red down chip
        ch = rounded(210, 66, 33, (255, 236, 232, 255))
        ImageDraw.Draw(ch).text((70, 13), "-97%", font=F("inter", 34), fill=(232, 64, 48, 255))
        ImageDraw.Draw(ch).polygon([(28, 22), (52, 22), (40, 44)], fill=(232, 64, 48, 255))
        card.alpha_composite(ch, (ox + 56, ox + 300))
        # sparkline falling
        pts = [(ox + 340 + i * 50, ox + 300 + int(60 * (i / 7) ** 1.6 * eio((t - 0.2) / 0.8))) for i in range(8)]
        dr.line(pts, fill=rgba(ORANGE), width=7, joint="curve")
        paste_c(img, card, W / 2, H * 0.43, a=eo(t / 0.25), s=0.9 + 0.1 * p)
        # label
        lab = caption_img([[("editing is", "n"), ("killing", "k")], [("your views.", "n")]],
                          {"n": F("inter", 58), "k": F("inter", 58)}, {"n": (20, 20, 24, 255), "k": rgba(ORANGE)}, shadow=None)
        paste_c(img, lab, W / 2, H * 0.67, a=eo((t - 0.15) / 0.3))
        return img.convert("RGB")

    def sc_two(self, t, d):
        img = Image.new("RGBA", (W, H), (8, 8, 10, 255))
        e = eo(t / 0.35)
        big = draw_text_layer((900, 360), [(40, 10, "2 seconds.", F("interx", 150), (255, 255, 255, 255))])
        paste_c(img, big, W / 2, H * 0.44, a=e, s=0.94 + 0.06 * e)
        # progress line
        x0, x1, y = 190, 890, int(H * 0.53)
        dr = ImageDraw.Draw(img)
        dr.rounded_rectangle([x0, y, x1, y + 10], 5, fill=(40, 40, 46, 255))
        pr = clamp((t - 0.15) / 1.5)
        dr.rounded_rectangle([x0, y, x0 + int((x1 - x0) * pr), y + 10], 5, fill=rgba(ORANGE))
        # stay / scroll
        a2 = eo((t - 0.75) / 0.3)
        stay = draw_text_layer((420, 120), [(10, 10, "stay", F("inter", 64), (255, 255, 255, 255))])
        orr = draw_text_layer((200, 120), [(10, 22, "or", F("serifi", 64), (150, 150, 160, 255))])
        scr = draw_text_layer((420, 120), [(10, 10, "scroll?", F("inter", 64), rgba(ORANGE))])
        paste_c(img, stay, W * 0.34 + 70, H * 0.61, a=a2)
        paste_c(img, orr, W * 0.5 + 10, H * 0.61, a=eo((t - 0.95) / 0.3))
        paste_c(img, scr, W * 0.72 + 60, H * 0.61, a=eo((t - 1.15) / 0.3))
        return img.convert("RGB")

    def sc_ten(self, t, d):
        g = lowres_field(lambda x, y: np.stack([242 - 14 * y] * 3, -1))
        img = Image.fromarray(g.astype(np.uint8)).convert("RGBA")
        dr = ImageDraw.Draw(img)
        base = int(H * 0.66)
        g1 = eo((t - 0.05) / 0.4); g2 = eback((t - 0.2) / 0.6, 1.1)
        h1, h2 = int(110 * g1), int(620 * g2)
        bw = 230
        for (cx, hh, col, lab, val) in ((W * 0.33, h1, (200, 200, 206), "raw", "1×"), (W * 0.67, h2, ORANGE, "edited", "10×")):
            bar = rounded(bw, max(2, hh), 36, rgba(col), shadow=(0.18, 24, 14))
            img.alpha_composite(bar, (int(cx - bw / 2 - 60), base - max(2, hh) - 60))
            tl = draw_text_layer((360, 150), [(10, 10, val, F("interx", 100), (20, 20, 24, 255))])
            paste_c(img, tl, cx, base - hh - 80, a=clamp(hh / 60))
            ll = draw_text_layer((300, 90), [(10, 10, lab, F("inter", 44), (110, 110, 118, 255))])
            paste_c(img, ll, cx, base + 55)
        dr.line([(120, base), (W - 120, base)], fill=(205, 205, 210, 255), width=3)
        lab = caption_img([[("ten times", "n"), ("better.", "k")]], {"n": F("inter", 62), "k": F("serifi", 84)},
                          {"n": (20, 20, 24, 255), "k": rgba(ORANGE)}, shadow=None)
        paste_c(img, lab, W / 2, H * 0.80, a=eo((t - 0.3) / 0.3))
        return img.convert("RGB")

# ================================================================== STYLE 2 — MIDNIGHT BLUE GLOW
BLUE = (120, 200, 255)
class Blue(Style):
    name = "blue"
    trans = "streak"
    rim = ((90, 170, 255), 0.65, 50)
    vig = 0.5; grain_amt = 3.0
    cap_y = 0.81
    cap_glow = ((90, 180, 255), 18, 1.4)
    def __init__(self):
        self.cutaways = [(3.70, 5.30, self.sc_search), (6.02, 7.84, self.sc_ring), (9.32, 11.62, self.sc_chart)]
        self.captions = [(0, 1, [[("here's something", "s")]]), (2, 2, [[("nobody", "k")]]), (3, 5, [[("tells you about", "s")]]),
                         (6, 6, [[("reels", "k")]]), (7, 8, [[("your", "s")], [("content", "k")]]), (9, 10, [[("is", "s")], [("fine", "k")]]),
                         (18, 19, [[("people", "s")], [("decide", "k")]]), (20, 20, [[("in", "s")]]),
                         (28, 30, [[("so the", "s")], [("same", "k")]]), (31, 31, [[("video", "k")]]),
                         (39, 42, [[("let me", "s")], [("show you", "k")]])]
        self.behind = [(1.0, 2.62, "reels", "serifi", 420, (70, 120, 210), 0.16)]
        self.punches = [2.0, 2.8, 8.34, 12.0]
        self.sfx = [(0.0, "whoosh-long", 0.25), (3.6, "whoosh", 0.4), (3.85, "typing", 0.35), (5.22, "whoosh-fast", 0.3),
                    (5.94, "whoosh", 0.4), (6.1, "tick-tock", 0.3), (7.76, "whoosh-fast", 0.3), (9.24, "whoosh", 0.4),
                    (9.6, "swoosh-up", 0.35), (10.6, "sparkle", 0.35), (11.55, "whoosh-fast", 0.3), (12.0, "sparkle", 0.25)]
        self.bgf = lowres_field(lambda x, y: np.stack([
            4 + 20 * radial(x, y, .5, .30, .5, .35) + 6 * radial(x, y, .15, .8, .4, .3),
            10 + 50 * radial(x, y, .5, .30, .5, .35) + 14 * radial(x, y, .15, .8, .4, .3),
            28 + 120 * radial(x, y, .5, .30, .5, .35) + 40 * radial(x, y, .15, .8, .4, .3)], -1))
        r = np.random.default_rng(5)
        self.bokeh = [(r.uniform(0, W), r.uniform(0, H), r.uniform(10, 40), r.uniform(.1, .35), r.uniform(0, 6)) for _ in range(14)]
    def bg(self, t):
        a = self.bgf * (0.92 + 0.08 * math.sin(t * 1.1))
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert("RGBA")
        for x, y, r, al, ph in self.bokeh:
            yy = (y - 14 * t) % H
            dot = Image.new("RGBA", (int(r * 6), int(r * 6)))
            ImageDraw.Draw(dot).ellipse([r * 2, r * 2, r * 4, r * 4], fill=(120, 190, 255, int(255 * al * (0.6 + 0.4 * math.sin(t + ph)))))
            img.alpha_composite(dot.filter(ImageFilter.GaussianBlur(r * 0.8)), (int(x - r * 3), int(yy - r * 3)))
        return np.array(img.convert("RGB")).astype(np.float32)
    def speaker_grade(self, Fg):
        x = grade(Fg, sat=0.9, contrast=1.1, gain=(0.93, 0.99, 1.08), lift=(0.0, 0.01, 0.03), gamma=0.96)
        return x
    def cap_fonts(self): return {"s": F("inter", 40), "k": F("serifi", 104)}
    def cap_colors(self): return {"s": (235, 243, 255, 235), "k": (190, 228, 255, 255)}

    def _blue_bg(self, t):
        return lowres_field(lambda x, y: np.stack([
            3 + 14 * radial(x, y, .5, .45 + .03 * math.sin(t), .6, .4),
            8 + 40 * radial(x, y, .5, .45 + .03 * math.sin(t), .6, .4),
            30 + 110 * radial(x, y, .5, .45 + .03 * math.sin(t), .6, .4)], -1), scale=6)

    def sc_search(self, t, d):
        img = Image.fromarray(self._blue_bg(t).astype(np.uint8)).convert("RGBA")
        e = eo(t / 0.35)
        bar = Image.new("RGBA", (880, 150))
        bd = ImageDraw.Draw(bar)
        bd.rounded_rectangle([10, 10, 870, 140], 65, fill=(10, 24, 52, 230), outline=(120, 200, 255, 255), width=3)
        q = "why is my reel dying?"
        n = int(len(q) * clamp((t - 0.25) / 0.8))
        bd.ellipse([52, 52, 90, 90], outline=(160, 210, 255, 255), width=5); bd.line([(84, 86), (100, 102)], fill=(160, 210, 255, 255), width=6)
        bd.text((126, 46), q[:n], font=F("inter", 46), fill=(235, 245, 255, 255))
        if (int(t * 3) % 2 == 0) or n < len(q):
            cx = 126 + text_size(F("inter", 46), q[:n])[0] + 6 if n else 126
            bd.rectangle([cx, 50, cx + 4, 100], fill=(140, 210, 255, 255))
        glow = Image.new("RGBA", bar.size, (90, 170, 255, 255)); glow.putalpha(bar.getchannel("A").filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * 0.7)))
        g2 = Image.new("RGBA", bar.size); g2.alpha_composite(glow); g2.alpha_composite(bar)
        paste_c(img, g2, W / 2, H * 0.42, a=e, s=0.92 + 0.08 * e)
        # results: falling views pill
        a2 = eo((t - 1.0) / 0.3)
        pill = rounded(520, 96, 48, (14, 30, 62, 235), outline=(90, 150, 230, 255), ow=2)
        ImageDraw.Draw(pill).text((44, 22), "views", font=F("inter", 40), fill=(170, 200, 240, 255))
        ImageDraw.Draw(pill).text((220, 22), "▼ 92%", font=F("interx", 40), fill=(255, 120, 120, 255)) if False else None
        ImageDraw.Draw(pill).polygon([(222, 38), (252, 38), (237, 64)], fill=(255, 110, 120, 255))
        ImageDraw.Draw(pill).text((268, 22), "92%", font=F("interx", 40), fill=(255, 130, 140, 255))
        paste_c(img, pill, W / 2, H * 0.53 + 20 * (1 - a2), a=a2)
        lab = caption_img([[("it's your editing", "s")], [("killing your views", "k")]], self.cap_fonts() | {"k": F("serifi", 92)},
                          self.cap_colors(), glow=self.cap_glow, shadow=None)
        paste_c(img, lab, W / 2, H * 0.68, a=eo((t - 0.2) / 0.3))
        return img.convert("RGB")

    def sc_ring(self, t, d):
        img = Image.fromarray(self._blue_bg(t + 2).astype(np.uint8)).convert("RGBA")
        e = eo(t / 0.3)
        cx, cy, R = W // 2, int(H * 0.43), 300
        ring = Image.new("RGBA", (W, H))
        rd = ImageDraw.Draw(ring)
        rd.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(40, 70, 120, 255), width=10)
        sweep = 360 * clamp((t - 0.1) / 1.6)
        rd.arc([cx - R, cy - R, cx + R, cy + R], -90, -90 + sweep, fill=(140, 215, 255, 255), width=14)
        gl = Image.new("RGBA", (W, H), (90, 180, 255, 255)); gl.putalpha(ring.getchannel("A").filter(ImageFilter.GaussianBlur(20)).point(lambda v: int(v * .6)))
        img.alpha_composite(with_alpha(gl, e)); img.alpha_composite(with_alpha(ring, e))
        num = draw_text_layer((520, 360), [(30, 0, "2s", F("serif", 300), (230, 244, 255, 255))], glow=((90, 180, 255), 24, 1.2))
        paste_c(img, num, cx, cy + 10, a=e, s=0.9 + 0.1 * eback(t / 0.5))
        lab = caption_img([[("whether to", "s")], [("stay or scroll", "k")]], self.cap_fonts(), self.cap_colors(), glow=self.cap_glow, shadow=None)
        paste_c(img, lab, W / 2, H * 0.68, a=eo((t - 0.6) / 0.3))
        return img.convert("RGB")

    def sc_chart(self, t, d):
        img = Image.fromarray(self._blue_bg(t + 4).astype(np.uint8)).convert("RGBA")
        e = eo(t / 0.35)
        cw, ch = 860, 620
        card = Image.new("RGBA", (cw + 120, ch + 120))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle([60, 60, 60 + cw, 60 + ch], 50, fill=(16, 34, 70, 215), outline=(110, 170, 240, 160), width=2)
        cd.text((120, 110), "Same video, edited right", font=F("inter", 38), fill=(170, 200, 240, 255))
        val = lerp(1.2, 12.0, eio((t - 0.3) / 1.2))
        cd.text((116, 160), f"{val:.1f}K", font=F("interx", 120), fill=(240, 248, 255, 255))
        cd.text((120, 300), "views", font=F("inter", 34), fill=(130, 160, 210, 255))
        pts = [0.06, 0.08, 0.1, 0.16, 0.26, 0.45, 0.7, 1.0]
        pr = eio((t - 0.3) / 1.2)
        gx0, gx1, gy0, gy1 = 120, 60 + cw - 60, 60 + ch - 60, 370
        P = [(gx0 + (gx1 - gx0) * i / 7, gy0 - (gy0 - gy1) * v) for i, v in enumerate(pts)]
        k = 1 + int(pr * 7)
        sub = P[:k]
        if k < 8:
            f = pr * 7 - (k - 1); a, b = P[k - 1], P[k]
            sub = sub + [(lerp(a[0], b[0], f), lerp(a[1], b[1], f))]
        if len(sub) > 1:
            poly = sub + [(sub[-1][0], gy0), (gx0, gy0)]
            cd.polygon(poly, fill=(90, 170, 255, 50))
            cd.line(sub, fill=(150, 220, 255, 255), width=8, joint="curve")
            x, y = sub[-1]; cd.ellipse([x - 14, y - 14, x + 14, y + 14], fill=(200, 240, 255, 255))
        gl = Image.new("RGBA", card.size, (90, 170, 255, 255)); gl.putalpha(card.getchannel("A").filter(ImageFilter.GaussianBlur(30)).point(lambda v: int(v * .35)))
        cc = Image.new("RGBA", card.size); cc.alpha_composite(gl); cc.alpha_composite(card)
        # chip
        if pr > 0.85:
            chip = rounded(170, 74, 37, (150, 220, 255, 255))
            ImageDraw.Draw(chip).text((38, 12), "10×", font=F("interx", 44), fill=(8, 24, 50, 255))
            cc.alpha_composite(with_alpha(chip, eo((pr - 0.85) / 0.15)), (60 + cw - 230, 120))
        paste_c(img, cc, W / 2, H * 0.42, a=e, s=0.92 + 0.08 * e)
        lab = caption_img([[("can do", "s")], [("ten times better", "k")]], self.cap_fonts(), self.cap_colors(), glow=self.cap_glow, shadow=None)
        paste_c(img, lab, W / 2, H * 0.70, a=eo((t - 1.0) / 0.3))
        return img.convert("RGB")

# ================================================================== STYLE 3 — WARM PICTOGRAM (R1 language)
YEL = (255, 226, 80); RED = (236, 84, 44)
class Pictogram(Style):
    name = "pictogram"
    trans = "push"
    rim = ((255, 170, 90), 0.32, 44)
    vig = 0.55; grain_amt = 4.0
    cap_y = 0.80
    cap_glow = ((255, 210, 60), 16, 0.9)
    def __init__(self):
        self.cutaways = [(4.02, 5.30, self.sc_phone), (5.52, 7.10, self.sc_hourglass), (10.20, 11.62, self.sc_growth)]
        self.captions = [(0, 1, [[("HERE'S SOMETHING", "s")], [("NOBODY", "b")]]), (3, 6, [[("TELLS YOU ABOUT", "s")], [("REELS", "b")]]),
                         (7, 8, [[("YOUR", "s")], [("CONTENT", "b")]]), (9, 12, [[("IS FINE,", "b")], [("IT'S YOUR", "s")]]),
                         (18, 18, [[("PEOPLE", "b")]]), (25, 27, [[("STAY", "b")], [("OR SCROLL", "s")]]),
                         (28, 29, [[("SO THE", "s")]]), (30, 31, [[("SAME", "b")], [("VIDEO", "s")]]),
                         (32, 33, [[("EDITED", "b")], [("RIGHT", "s")]]), (39, 42, [[("LET ME", "s")], [("SHOW YOU", "b")]])]
        self.behind = []
        self.punches = [1.06, 2.0, 2.8, 7.08, 8.34, 9.34, 12.0]
        self.sfx = [(0.0, "whoosh-long", 0.2), (3.94, "swish", 0.45), (4.3, "pop", 0.3), (5.24, "swish", 0.4),
                    (5.46, "swish", 0.45), (5.8, "tick-tock", 0.3), (7.04, "swish", 0.4), (10.12, "swish", 0.45),
                    (10.5, "swoosh-up", 0.35), (11.56, "swish", 0.4), (12.0, "ding", 0.2)]
        self.bgf = lowres_field(lambda x, y: np.stack([
            10 + 120 * radial(x, y, .12, .10, .22, .14) + 30 * radial(x, y, .5, .35, .7, .5),
            8 + 80 * radial(x, y, .12, .10, .22, .14) + 22 * radial(x, y, .5, .35, .7, .5),
            6 + 30 * radial(x, y, .12, .10, .22, .14) + 16 * radial(x, y, .5, .35, .7, .5)], -1))
    def bg(self, t):
        fl = 0.95 + 0.05 * math.sin(t * 7.3) * math.sin(t * 2.1)   # warm lamp flicker
        return self.bgf * fl
    def speaker_grade(self, Fg):
        return grade(Fg, sat=0.95, contrast=1.15, gain=(1.05, 0.99, 0.9), lift=(0.01, 0.005, 0.0), gamma=0.95, warmth=0.06)
    def cap_fonts(self): return {"s": F("bebas", 56), "b": F("anton", 128)}
    def cap_colors(self): return {"s": (255, 255, 255, 255), "b": rgba(YEL)}

    def _paper(self, t):
        def f(x, y):
            base = 226 - 16 * y
            d = (x * 0.9 + y * 0.55 + 0.02 * t)
            stripes = 0.5 + 0.5 * np.sin(d * 2 * math.pi * 3.2)
            sh = 1 - 0.10 * np.clip(stripes * 1.6 - 0.4, 0, 1) * (1 - radial(x, y, .55, .5, .6, .5) * 0.6)
            v = base * sh
            return np.stack([v + 2, v, v - 4], -1)
        return lowres_field(f, scale=6)

    def _label(self, small, key):
        return caption_img([[(small, "s")], [(key, "k")]], {"s": F("bebas", 50), "k": F("serifi", 150)},
                           {"s": (20, 20, 22, 255), "k": rgba(RED)}, shadow=(10, 0.18, 6))

    def sc_phone(self, t, d):
        img = Image.fromarray(self._paper(t).astype(np.uint8)).convert("RGBA")
        e = eback(t / 0.45, 1.3)
        ic = Image.new("RGBA", (520, 760))
        dr = ImageDraw.Draw(ic)
        dr.rounded_rectangle([110, 40, 410, 640], 46, fill=(14, 14, 16, 255))
        dr.rounded_rectangle([132, 92, 388, 588], 22, fill=(226, 224, 220, 255))
        # play glyph on screen, heart with falling count
        dr.polygon([(222, 260), (222, 400), (330, 330)], fill=(14, 14, 16, 255))
        # down arrow beside phone
        k = eo((t - 0.3) / 0.5)
        ay = 180 + int(200 * k)
        dr.rectangle([450, 160, 478, ay], fill=rgba(RED)); dr.polygon([(430, ay), (498, ay), (464, ay + 50)], fill=rgba(RED))
        paste_c(img, ic, W / 2, H * 0.40, a=eo(t / 0.2), s=0.85 + 0.15 * e)
        paste_c(img, self._label("KILLING YOUR", "views"), W / 2, H * 0.69, a=eo((t - 0.15) / 0.25))
        return img.convert("RGB")

    def sc_hourglass(self, t, d):
        img = Image.fromarray(self._paper(t + 3).astype(np.uint8)).convert("RGBA")
        e = eback(t / 0.45, 1.3)
        ic = Image.new("RGBA", (520, 720))
        dr = ImageDraw.Draw(ic)
        dr.rounded_rectangle([90, 40, 430, 80], 14, fill=(14, 14, 16, 255)); dr.rounded_rectangle([90, 600, 430, 640], 14, fill=(14, 14, 16, 255))
        dr.polygon([(120, 80), (400, 80), (275, 330), (245, 330)], outline=(14, 14, 16, 255), width=14)
        dr.polygon([(245, 350), (275, 350), (400, 600), (120, 600)], outline=(14, 14, 16, 255), width=14)
        pr = clamp(t / 1.4)
        cx = 260
        ht = 230 * (1 - pr) * 0.9
        if ht > 3:
            ys = 330 - ht; hw = 140 * ht / 250
            dr.polygon([(cx - hw, ys), (cx + hw, ys), (cx, 330)], fill=(14, 14, 16, 255))
        hb = 170 * pr
        if hb > 3:
            dr.polygon([(cx - 135, 588), (cx + 135, 588), (cx + 20, 588 - hb), (cx - 20, 588 - hb)], fill=(14, 14, 16, 255))
        if pr < 1: dr.line([(cx, 330), (cx, 588 - hb)], fill=(14, 14, 16, 255), width=5)
        rot = 6 * math.sin(t * 3)
        ic = ic.rotate(rot, resample=Image.BICUBIC)
        paste_c(img, ic, W / 2, H * 0.40, a=eo(t / 0.2), s=0.85 + 0.15 * e)
        paste_c(img, self._label("DECIDE IN", "two seconds"), W / 2, H * 0.69, a=eo((t - 0.15) / 0.25))
        return img.convert("RGB")

    def sc_growth(self, t, d):
        img = Image.fromarray(self._paper(t + 6).astype(np.uint8)).convert("RGBA")
        ic = Image.new("RGBA", (700, 700))
        dr = ImageDraw.Draw(ic)
        for i in range(5):
            g = eback((t - 0.08 * i) / 0.5, 1.2)
            hh = int((70 + i * 110) * g)
            x = 90 + i * 110
            if hh > 2: dr.rounded_rectangle([x, 600 - hh, x + 80, 600], 12, fill=(14, 14, 16, 255) if i < 4 else rgba(RED))
        k = eo((t - 0.4) / 0.5)
        if k > 0:
            ex, ey = 90 + int(560 * k), 520 - int(440 * k)
            dr.line([(90, 520), (ex, ey)], fill=rgba(RED), width=18)
            if k > 0.95: dr.polygon([(ex - 10, ey - 40), (ex + 44, ey - 34), (ex + 20, ey + 16)], fill=rgba(RED))
        dr.rectangle([60, 600, 660, 614], fill=(14, 14, 16, 255))
        paste_c(img, ic, W / 2, H * 0.40, a=eo(t / 0.2))
        paste_c(img, self._label("TEN TIMES", "better"), W / 2, H * 0.71, a=eo((t - 0.15) / 0.25))
        return img.convert("RGB")

    def cap_anim(self, img, canvas, p, out_p):
        e = eback(p / 0.5, 1.6) if p < 0.5 else 1
        paste_c(canvas, img, W / 2, H * self.cap_y, a=clamp(p / 0.15) * (1 - out_p), s=0.82 + 0.18 * e)

# ================================================================== STYLE 4 — PEACH SOCIAL (R4 language)
PEACH = (255, 120, 40)
class Peach(Style):
    name = "peach"
    trans = "cardup"
    rim = ((255, 220, 190), 0.22, 50)
    vig = 0.25; grain_amt = 2.5
    cap_y = 0.81
    def __init__(self):
        self.cutaways = [(0.80, 2.50, self.sc_orbit), (5.38, 6.70, self.sc_two), (9.30, 11.62, self.sc_pillars)]
        self.captions = [(0, 0, [[("Here's", "n")]]), (7, 8, [[("your", "n"), ("content", "k")]]), (9, 10, [[("is fine,", "n")]]),
                         (11, 13, [[("it's your", "n"), ("editing", "k")]]), (14, 15, [[("that's", "n"), ("killing", "k")]]),
                         (16, 17, [[("your", "n"), ("views.", "k")]]), (23, 25, [[("whether to", "n"), ("stay", "k")]]),
                         (26, 27, [[("or", "n"), ("scroll.", "k")]]), (28, 31, [[("so the", "n"), ("same video,", "k")]]),
                         (39, 42, [[("let me", "n"), ("show you.", "k")]])]
        self.behind = [(2.64, 3.70, "content", "serifi", 250, (255, 255, 255), 0.165)]
        self.punches = [3.34, 4.04, 7.48, 8.34, 12.0]
        self.sfx = [(0.72, "swoosh-up", 0.4), (1.1, "pop", 0.3), (1.4, "pop", 0.3), (1.7, "pop", 0.3), (2.42, "swipe", 0.35),
                    (5.30, "swoosh-up", 0.4), (5.6, "tick", 0.3), (6.62, "swipe", 0.35), (9.22, "swoosh-up", 0.4),
                    (9.6, "pop", 0.3), (9.9, "pop", 0.3), (11.55, "swipe", 0.35), (12.0, "heart-pop", 0.25)]
        self.bgf = lowres_field(lambda x, y: np.stack([
            250 - 8 * y + 0 * x, 226 - 60 * y + 10 * radial(x, y, .5, .3, .5, .4), 200 - 110 * y + 20 * radial(x, y, .5, .3, .5, .4)], -1))
    def bg(self, t): return self.bgf
    def speaker_grade(self, Fg):
        return grade(Fg, sat=1.02, contrast=1.06, gain=(1.03, 1.0, 0.96), lift=(0.01, 0.005, 0.0), gamma=1.03, warmth=0.04)
    def cap_fonts(self): return {"n": F("popb", 58), "k": F("serifi", 92)}
    def cap_colors(self): return {"n": (255, 255, 255, 255), "k": (255, 236, 214, 255)}

    def _grad(self, t):
        return lowres_field(lambda x, y: np.stack([
            255 - 0 * y, 252 - 120 * y ** 1.4 + 6 * radial(x, y, .5, .4, .5, .4), 248 - 220 * y ** 1.3 + 10 * radial(x, y, .5, .4, .5, .4)], -1), scale=6)

    def _avatar(self, r, seed):
        rr = np.random.default_rng(seed)
        pal = [((255, 196, 150), (240, 110, 60)), ((255, 170, 190), (210, 80, 110)), ((255, 220, 160), (230, 140, 40)),
               ((200, 170, 255), (120, 90, 220)), ((170, 220, 255), (70, 140, 230)), ((255, 190, 120), (200, 90, 40))]
        c1, c2 = pal[seed % len(pal)]
        s = 2 * r
        y, x = np.mgrid[0:s, 0:s] / s
        col = (np.array(c1) * (1 - y[..., None]) + np.array(c2) * y[..., None]).astype(np.uint8)
        av = Image.fromarray(col).convert("RGBA")
        m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).ellipse([0, 0, s - 1, s - 1], fill=255); av.putalpha(m)
        ring = Image.new("RGBA", (s + 16, s + 16)); ImageDraw.Draw(ring).ellipse([0, 0, s + 15, s + 15], fill=(255, 255, 255, 255))
        ring.alpha_composite(av, (8, 8))
        # head + shoulders silhouette for a "person" avatar
        d = ImageDraw.Draw(ring)
        d.ellipse([s * 0.36 + 8, s * 0.2 + 8, s * 0.64 + 8, s * 0.5 + 8], fill=(255, 255, 255, 200))
        d.pieslice([s * 0.18 + 8, s * 0.55 + 8, s * 0.82 + 8, s * 1.15 + 8], 180, 360, fill=(255, 255, 255, 200))
        sh = Image.new("RGBA", (s + 80, s + 80)); sm = Image.new("L", sh.size, 0)
        ImageDraw.Draw(sm).ellipse([32, 44, s + 48, s + 60], fill=120); sh.putalpha(sm.filter(ImageFilter.GaussianBlur(14)))
        sh.alpha_composite(ring, (32, 32))
        return sh

    def sc_orbit(self, t, d):
        img = Image.fromarray(self._grad(t).astype(np.uint8)).convert("RGBA")
        dr = ImageDraw.Draw(img)
        cx, cy = W // 2, int(H * 0.45)
        for k, R in enumerate((180, 300, 420)):
            a = int(120 * eo((t - 0.05 * k) / 0.4))
            dr.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(255, 160, 100, a), width=3)
        tit = caption_img([[("Every creator", "n")]], {"n": F("popb", 56)}, {"n": (30, 22, 18, 255)}, shadow=None)
        paste_c(img, tit, W / 2, H * 0.17, a=eo(t / 0.3))
        sub = caption_img([[("nobody tells you about", "n"), ("reels", "k")]], {"n": F("pop", 40), "k": F("serifi", 64)},
                          {"n": (120, 90, 70, 255), "k": rgba(PEACH)}, shadow=None)
        paste_c(img, sub, W / 2, H * 0.22, a=eo((t - 0.15) / 0.3))
        center = self._avatar(90, 3)
        paste_c(img, center, cx, cy, a=eo(t / 0.3), s=0.6 + 0.4 * eback(t / 0.5))
        for i in range(5):
            ang = t * 0.55 + i * 2 * math.pi / 5
            R = (300, 420, 300, 420, 300)[i]
            a = eback((t - 0.25 - 0.12 * i) / 0.4)
            av = self._avatar(52 if R == 300 else 44, 10 + i)
            paste_c(img, av, cx + R * math.cos(ang), cy + R * math.sin(ang) * 0.92, a=clamp(a), s=max(0.01, a))
        return img.convert("RGB")

    def sc_two(self, t, d):
        img = Image.fromarray(self._grad(t + 2).astype(np.uint8)).convert("RGBA")
        e = eback(t / 0.5, 1.4)
        card = rounded(640, 640, 70, (255, 255, 255, 255), shadow=(0.25, 40, 26))
        cd = ImageDraw.Draw(card)
        num = "2"
        cd.text((60 + 150, 60 + 40), num, font=F("serif", 440), fill=rgba(PEACH))
        cd.text((60 + 330, 60 + 330), "sec", font=F("popb", 70), fill=(40, 30, 26, 255))
        paste_c(img, card, W / 2, H * 0.43, a=eo(t / 0.25), s=0.8 + 0.2 * e)
        lab = caption_img([[("people", "n"), ("decide", "k"), ("in", "n")]], {"n": F("popb", 56), "k": F("serifi", 86)},
                          {"n": (40, 30, 26, 255), "k": rgba(PEACH)}, shadow=None)
        paste_c(img, lab, W / 2, H * 0.68, a=eo((t - 0.2) / 0.3))
        return img.convert("RGB")

    def sc_pillars(self, t, d):
        img = Image.fromarray(self._grad(t + 4).astype(np.uint8)).convert("RGBA")
        base = int(H * 0.66)
        for i, (cx, hh, lab, val, dl) in enumerate(((W * 0.32, 180, "raw", "1×", 0.1), (W * 0.68, 640, "edited right", "10×", 0.3))):
            g = eback((t - dl) / 0.6, 1.15)
            h = max(4, int(hh * g)); bw = 280
            p = Image.new("RGBA", (bw, h))
            y, x = np.mgrid[0:h, 0:bw]
            col = np.dstack([np.full((h, bw), 255), 200 - 90 * (y / max(1, h)), 150 - 130 * (y / max(1, h)), np.full((h, bw), 255)]).astype(np.uint8)
            if i == 0: col[..., :3] = (255, 236, 222)
            p = Image.fromarray(col, "RGBA")
            m = Image.new("L", (bw, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, bw - 1, h + 40], 40, fill=255); p.putalpha(m)
            sh = Image.new("RGBA", (bw + 120, h + 120)); sm = Image.new("L", sh.size, 0)
            ImageDraw.Draw(sm).rounded_rectangle([60, 80, bw + 60, h + 80], 40, fill=110); sh.putalpha(sm.filter(ImageFilter.GaussianBlur(24)))
            img.alpha_composite(sh, (int(cx - bw / 2 - 60), base - h - 60)); img.alpha_composite(p, (int(cx - bw / 2), base - h))
            tv = draw_text_layer((360, 200), [(20, 10, val, F("serif", 150), (255, 255, 255, 255) if i else rgba(PEACH))])
            paste_c(img, tv, cx, base - h + 110 if i else base - h - 90, a=clamp(g * 2 - 0.4))
            tl = draw_text_layer((420, 90), [(10, 10, lab, F("pop", 40), (60, 44, 36, 255))])
            paste_c(img, tl, cx, base + 50, a=eo((t - dl) / 0.3))
        lab = caption_img([[("can do", "n"), ("ten times better", "k")]], {"n": F("popb", 52), "k": F("serifi", 80)},
                          {"n": (40, 30, 26, 255), "k": rgba(PEACH)}, shadow=None)
        paste_c(img, lab, W / 2, H * 0.80, a=eo((t - 0.9) / 0.3))
        return img.convert("RGB")

STYLES = {1: Noir, 2: Blue, 3: Pictogram, 4: Peach}

# ------------------------------------------------------------------ renderer
class Renderer:
    def __init__(self, st, d):
        self.st, self.d = st, d
        self.plate = Plate(os.path.join(d, "plate.mp4"))
        self.mat = Mattes(os.path.join(d, "mattes.npy"))
        self.vig = vignette(st.vig)
        self.cap_cache = {}
        self.behind_cache = {}

    def zoom_at(self, t):
        z = 1.0 + 0.012 * t / 12.5 * 4  # slow continuous push
        for p in self.st.punches:
            if p <= t < p + 1.6:
                z += 0.07 * eo((t - p) / 0.12) * (1 - eio((t - p - 0.9) / 0.7))
        return z

    def speaker(self, fi, t):
        st = self.st
        fr = self.plate.get(fi)
        m = self.mat.get(fi)
        Fg = st.speaker_grade(fg_unmix(fr, m))
        bg = st.bg(t).astype(np.float32)
        # behind-the-head words (between background and person)
        for a, b, txt, fnt, size, col, y in st.behind:
            if a <= t < b:
                key = (txt, fnt, size, col)
                if key not in self.behind_cache:
                    f = F(fnt, size); w, h, bb = text_size(f, txt)
                    self.behind_cache[key] = draw_text_layer((w + 80, h + 120), [(40 - bb[0], 40 - bb[1], txt, f, rgba(col))],
                                                             shadow=(20, 0.35, 10))
                lay = self.behind_cache[key]
                p = (t - a) / 0.45; q = (b - t) / 0.3
                al = eo(p) * clamp(q)
                base = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)).convert("RGBA")
                paste_c(base, lay, W / 2, H * y + 50 * (1 - eo(p)), a=al, s=1.08 - 0.08 * eo(p))
                bg = np.array(base.convert("RGB")).astype(np.float32)
        out = Fg * m[..., None] + bg * (1 - m[..., None])
        if st.rim:
            col, s, r = st.rim
            g = soft_glow_mask(m, r)
            halo = np.clip(g - m, 0, 1) * s
            out = out + halo[..., None] * np.array(col)
        out = out * self.vig
        out = grain(out, fi, st.grain_amt)
        img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
        img = zoom_img(img, self.zoom_at(t), 0.5, 0.36)
        return img

    def captions(self, canvas, t):
        st = self.st
        for i0, i1, lines in st.captions:
            a, b = wt(i0) - 0.04, we(i1) + 0.06
            nxt = [wt(c[0]) - 0.04 for c in st.captions if wt(c[0]) - 0.04 > a]
            if nxt: b = min(max(b, min(nxt)), min(nxt))
            if not (a <= t < b + 0.12): continue
            if in_cutaway(st, t): continue
            key = (i0, i1)
            if key not in self.cap_cache:
                self.cap_cache[key] = caption_img(lines, st.cap_fonts(), st.cap_colors(), glow=st.cap_glow)
            p = (t - a); outp = clamp((t - b) / 0.12)
            st.cap_anim(self.cap_cache[key], canvas, p, outp)

    def frame(self, fi):
        st = self.st; t = fi / FPS
        sp = self.speaker(fi, t)
        td = st.tdur
        cur = None
        for a, b, fn in st.cutaways:
            if a - td / 2 <= t < b + td / 2: cur = (a, b, fn)
        if cur is None:
            img = sp.convert("RGBA")
            self.captions(img, t)
            return img.convert("RGB")
        a, b, fn = cur
        lt = t - a
        scene = fn(max(0.0, lt), b - a)
        spc = sp.convert("RGBA"); self.captions(spc, t); spc = spc.convert("RGB")
        if t < a + td / 2:
            p = (t - (a - td / 2)) / td
            return TRANS[st.trans](spc, scene, p)
        if t >= b - td / 2:
            p = (t - (b - td / 2)) / td
            if st.trans == "cardup":   # exit: card slides away upward
                e = eio(p)
                base = spc.copy().convert("RGBA")
                y = int(-H * e)
                base.alpha_composite(scene.convert("RGBA"), (0, y))
                return base.convert("RGB")
            return TRANS[st.trans](scene, spc, p)
        # scene grain for organic feel
        arr = grain(np.array(scene).astype(np.float32), fi, st.grain_amt * 0.7)
        return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

def mix_audio(st, d, video_tmp, out):
    voice = os.path.join(d, "base.mp4")
    inputs = ["-i", video_tmp, "-i", voice]
    filt = ["[1:a]volume=1.0[v0]"]
    labs = ["[v0]"]
    for k, (tm, name, vol) in enumerate(st.sfx):
        inputs += ["-i", os.path.join(SFX, name + ".wav")]
        ms = int(max(0, tm) * 1000)
        filt.append(f"[{k + 2}:a]volume={vol},adelay={ms}|{ms}[s{k}]"); labs.append(f"[s{k}]")
    filt.append("".join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=first,alimiter=limit=0.95[a]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(filt), "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)

def main():
    global WORDS
    ap = argparse.ArgumentParser()
    ap.add_argument("--style", type=int, required=True)
    ap.add_argument("--dir", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--stills", type=float, nargs="*")
    ap.add_argument("--duration", type=float, default=12.45)
    a = ap.parse_args()
    WORDS = json.load(open(os.path.join(a.dir, "words.json")))
    st = STYLES[a.style]()
    R = Renderer(st, a.dir)
    if a.stills:
        frames = sorted(int(round(t * FPS)) for t in a.stills)
        ims = []
        for fi in frames: ims.append(R.frame(fi).resize((360, 640)))
        sheet = Image.new("RGB", (360 * len(ims), 640))
        for i, im in enumerate(ims): sheet.paste(im, (360 * i, 0))
        sheet.save(a.out); print("stills ->", a.out); return
    N = int(a.duration * FPS)
    tmp = a.out + ".video.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for fi in range(N):
        enc.stdin.write(np.array(R.frame(fi)).tobytes())
    enc.stdin.close(); enc.wait()
    mix_audio(st, a.dir, tmp, a.out); os.remove(tmp)
    print("wrote", a.out)

if __name__ == "__main__":
    main()
