"""Compositing engine for the Project Mumbai impact film.
Everything is numpy float32 RGB in [0,1], 1920x1080, 24 fps."""
import os, math, subprocess, functools
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1920, 1080, 24
ROOT = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(ROOT, 'cache')
FONTS = '/usr/share/fonts/opentype/inter'

# ---------------------------------------------------------------- palette
RED = np.array([0.882, 0.165, 0.157], np.float32)      # Project Mumbai red (#E12A28, logo red lifted for screen)
WHITE = np.array([0.965, 0.953, 0.937], np.float32)    # warm white
INK = np.array([0.071, 0.067, 0.063], np.float32)      # near black
GREY = np.array([0.62, 0.61, 0.60], np.float32)

# ---------------------------------------------------------------- easing
def clamp01(x): return max(0.0, min(1.0, x))
def ease_out_expo(x): x = clamp01(x); return 1.0 if x >= 1 else 1 - 2 ** (-10 * x)
def ease_in_out_sine(x): x = clamp01(x); return -(math.cos(math.pi * x) - 1) / 2
def ease_out_cubic(x): x = clamp01(x); return 1 - (1 - x) ** 3
def ease_in_cubic(x): x = clamp01(x); return x ** 3
def ease_in_out_cubic(x):
    x = clamp01(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def lerp(a, b, t): return a + (b - a) * t
def ramp(t, a, b): return clamp01((t - a) / (b - a)) if b > a else float(t >= a)

# ---------------------------------------------------------------- plates (stills with depth parallax)
@functools.lru_cache(maxsize=64)
def load_plate(path, depth_key, crop=None, max_w=3200):
    im = Image.open(path).convert('RGB')
    if crop:
        w, h = im.size
        im = im.crop((int(crop[0] * w), int(crop[1] * h), int(crop[2] * w), int(crop[3] * h)))
    if im.width > max_w:
        im = im.resize((max_w, int(im.height * max_w / im.width)), Image.LANCZOS)
    img = np.asarray(im, np.float32) / 255.0
    dpath = os.path.join(CACHE, 'depth', depth_key + '.npy')
    if os.path.exists(dpath):
        d = np.load(dpath).astype(np.float32)
        if crop:
            dh, dw = d.shape
            d = d[int(crop[1] * dh):int(crop[3] * dh), int(crop[0] * dw):int(crop[2] * dw)]
        d = cv2.resize(d, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)
        k = max(3, int(img.shape[1] * 0.012) | 1)
        d = cv2.dilate(d, np.ones((k, k), np.uint8))           # push near-edges outward (less tearing)
        d = cv2.GaussianBlur(d, (0, 0), img.shape[1] * 0.01)
        d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    else:
        d = np.full(img.shape[:2], 0.5, np.float32)
    return img, d

_grid = None
def _out_grid():
    global _grid
    if _grid is None:
        u, v = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
        _grid = ((u - W / 2) / W, (v - H / 2) / W)   # normalized by width, centred
    return _grid

def render_plate(img, depth, p, cam):
    """cam: dict(z0,z1,cx0,cx1,cy0,cy1,dolly,px,py,ease). p in [0,1] shot progress.
    z = zoom relative to 'cover' fit; cx,cy = view centre as fraction of image."""
    e = cam.get('ease', ease_in_out_sine)(p) if cam.get('ease', 1) else p
    ih, iw = img.shape[:2]
    cover_w = min(iw, ih * W / H)                # widest 16:9 viewport in source px
    z = lerp(cam.get('z0', 1.08), cam.get('z1', 1.16), e)
    vw = cover_w / z
    half_w, half_h = vw / 2, vw * H / W / 2
    cx = np.clip(lerp(cam.get('cx0', .5), cam.get('cx1', .5), e) * iw, half_w, iw - half_w)
    cy = np.clip(lerp(cam.get('cy0', .5), cam.get('cy1', .5), e) * ih, half_h, ih - half_h)
    gu, gv = _out_grid()
    cx, cy, vw = float(cx), float(cy), float(vw)
    sx = (cx + gu * vw).astype(np.float32)
    sy = (cy + gv * vw).astype(np.float32)
    dolly, px, py = cam.get('dolly', 0.05), cam.get('px', 0.0), cam.get('py', 0.0)
    if dolly or px or py:
        d = cv2.remap(depth, sx, sy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT) - 0.45
        ec = e - 0.5
        s = 1.0 / (1.0 + dolly * ec * 2 * d)
        sx = cx + (sx - cx) * s + px * vw * ec * d
        sy = cy + (sy - cy) * s + py * vw * ec * d
        sx, sy = sx.astype(np.float32), sy.astype(np.float32)
    return cv2.remap(img, sx, sy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

# ---------------------------------------------------------------- video clips
def load_clip(path, start, dur, speed=1.0, key=None):
    """Decode dur seconds (output time) from start, at FPS, covering 1.12x frame. Cached as npy memmap."""
    key = key or os.path.splitext(os.path.basename(path))[0]
    n = int(math.ceil(dur * FPS)) + 2
    cw, ch = int(W * 1.12) // 2 * 2, int(H * 1.12) // 2 * 2
    fn = os.path.join(CACHE, 'clips', f'{key}_{start:.2f}_{dur:.2f}_{speed:.2f}.npy')
    if not os.path.exists(fn):
        os.makedirs(os.path.dirname(fn), exist_ok=True)
        vf = (f"setpts=PTS/{speed},fps={FPS},scale={cw}:{ch}:force_original_aspect_ratio=increase:flags=lanczos,"
              f"crop={cw}:{ch}")
        cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path, '-vf', vf, '-frames:v', str(n),
               '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
        raw = subprocess.run(cmd, capture_output=True).stdout
        arr = np.frombuffer(raw, np.uint8).reshape(-1, ch, cw, 3)
        np.save(fn, arr)
    return np.load(fn, mmap_mode='r')

def render_clip(frames, p, local_t, cam):
    i = min(len(frames) - 1, int(local_t * FPS))
    f = frames[i].astype(np.float32) / 255.0
    e = ease_in_out_sine(p)
    z = lerp(cam.get('z0', 1.0), cam.get('z1', 1.06), e)
    fh, fw = f.shape[:2]
    cx = fw / 2 + lerp(cam.get('dx0', 0), cam.get('dx1', 0), e) * fw
    cy = fh / 2 + lerp(cam.get('dy0', 0), cam.get('dy1', 0), e) * fh
    s = z * W / (fw / 1.12)   # zoom 1 == 1.12 overscan cropped to frame
    M = np.float32([[s, 0, W / 2 - s * cx], [0, s, H / 2 - s * cy]])
    return cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

# ---------------------------------------------------------------- grading
def luma(img): return img[..., 0] * 0.2126 + img[..., 1] * 0.7152 + img[..., 2] * 0.0722

def grade(img, g):
    """g: dict exposure, contrast, sat, temp, tint, lift(rgb), gain(rgb), fade, bw"""
    x = img
    if g.get('exposure', 0): x = x * (2 ** g['exposure'])
    t, ti = g.get('temp', 0), g.get('tint', 0)
    if t or ti: x = x * np.array([1 + t * .08, 1 - ti * .05, 1 - t * .08], np.float32)
    L = luma(x)[..., None]
    sat = g.get('sat', 1.0)
    if g.get('bw'): sat = 0.0
    if sat != 1.0: x = L + (x - L) * sat
    c = g.get('contrast', 1.0)
    if c != 1.0:
        x = np.clip(x, 0, None)
        x = 0.5 + (x - 0.5) * c
    lift = np.array(g.get('lift', (0, 0, 0)), np.float32)
    gain = np.array(g.get('gain', (1, 1, 1)), np.float32)
    x = np.clip(x, 0, 1.5)
    x = lift + x * (gain - lift)
    fade = g.get('fade', 0.0)
    if fade: x = x * (1 - fade) + fade * 0.5 * (x + 0.08)
    return x

def filmic(x):
    """soft highlight roll-off, keeps mids."""
    x = np.clip(x, 0, None)
    return np.where(x < 0.75, x, 0.75 + 0.25 * np.tanh((x - 0.75) / 0.25)).astype(np.float32)

_vig = None
def vignette(img, amt=0.32):
    global _vig
    if _vig is None:
        gu, gv = _out_grid()
        r = np.sqrt((gu * 1.0) ** 2 + (gv * 1.25) ** 2) / 0.62
        _vig = (1 - np.clip(r, 0, 1) ** 2.2).astype(np.float32)[..., None]
    return img * (1 - amt + amt * _vig)

def halation(img, amt=0.14, thresh=0.72):
    small = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    hi = np.clip(luma(small) - thresh, 0, None)[..., None] / (1 - thresh)
    glow = cv2.GaussianBlur(hi * small, (0, 0), 9)
    glow2 = cv2.GaussianBlur(hi, (0, 0), 3)
    glow = cv2.resize(glow, (W, H), interpolation=cv2.INTER_LINEAR)
    glow2 = cv2.resize(glow2, (W, H), interpolation=cv2.INTER_LINEAR)[..., None]
    return img + amt * glow * 1.4 + amt * 0.5 * glow2 * np.array([1.0, 0.36, 0.22], np.float32)

_grain = None
def grain(img, fi, amt=0.035):
    global _grain
    if _grain is None:
        rng = np.random.default_rng(7)
        _grain = []
        for _ in range(6):
            n = rng.standard_normal((H // 2 + 8, W // 2 + 8)).astype(np.float32)
            n = cv2.GaussianBlur(n, (0, 0), 0.6)
            n = cv2.resize(n, (W + 16, H + 16), interpolation=cv2.INTER_LINEAR)
            _grain.append(n / n.std())
    rng = np.random.default_rng(fi * 7919)
    g = _grain[fi % 6]
    ox, oy = rng.integers(0, 16, 2)
    g = g[oy:oy + H, ox:ox + W][..., None]
    L = luma(img)[..., None]
    w = amt * (0.35 + 1.4 * L * (1 - L) * 2)
    return img + g * w

# ---------------------------------------------------------------- typography
FONT_CACHE = {}
def font(name, size):
    k = (name, size)
    if k not in FONT_CACHE:
        FONT_CACHE[k] = ImageFont.truetype(os.path.join(FONTS, name + '.otf'), size)
    return FONT_CACHE[k]

@functools.lru_cache(maxsize=512)
def text_sprite(txt, fname, size, tracking=0.0, features=None):
    """Render white text to an alpha sprite (float32). Returns (alpha, ascent_offset, advance_w)."""
    f = font(fname, size)
    feats = list(features) if features else None
    if tracking == 0:
        bbox = f.getbbox(txt, features=feats)
        w = int(f.getlength(txt, features=feats)) + 8
        asc, desc = f.getmetrics()
        im = Image.new('L', (w + 8, asc + desc + 8), 0)
        ImageDraw.Draw(im).text((4, 4), txt, font=f, fill=255, features=feats)
        return np.asarray(im, np.float32) / 255.0, asc, f.getlength(txt, features=feats)
    # manual tracking (per glyph)
    asc, desc = f.getmetrics()
    adv = [f.getlength(c, features=feats) for c in txt]
    tr = tracking * size
    total = sum(adv) + tr * (len(txt) - 1)
    im = Image.new('L', (int(total) + 16, asc + desc + 8), 0)
    d = ImageDraw.Draw(im)
    x = 4.0
    for c, a in zip(txt, adv):
        d.text((x, 4), c, font=f, fill=255, features=feats)
        x += a + tr
    return np.asarray(im, np.float32) / 255.0, asc, total

@functools.lru_cache(maxsize=512)
def shadow_sprite(txt, fname, size, tracking=0.0, features=None):
    a, asc, adv = text_sprite(txt, fname, size, tracking, features)
    pad = int(size * 0.35) + 4
    b = np.pad(a, pad)
    b = cv2.GaussianBlur(b, (0, 0), max(2.0, size * 0.10))
    return np.clip(b * 1.6, 0, 1), pad

def blit(frame, alpha, x, y, color, opacity=1.0, clip=None):
    """Alpha-composite a sprite; (x,y) top-left in frame px. clip=(y0,y1) vertical clip in frame px."""
    if opacity <= 0.001: return
    h, w = alpha.shape
    x, y = int(round(x)), int(round(y))
    y0, y1, x0, x1 = y, y + h, x, x + w
    cy0, cy1 = (0, H) if clip is None else (max(0, int(clip[0])), min(H, int(clip[1])))
    fy0, fy1, fx0, fx1 = max(y0, cy0), min(y1, cy1), max(x0, 0), min(x1, W)
    if fy1 <= fy0 or fx1 <= fx0: return
    a = alpha[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0][..., None] * opacity
    region = frame[fy0:fy1, fx0:fx1]
    region *= (1 - a)
    region += a * np.asarray(color, np.float32)

def rect(frame, x0, y0, x1, y1, color, opacity=1.0):
    x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]
    x0, x1 = max(0, x0), min(W, x1); y0, y1 = max(0, y0), min(H, y1)
    if x1 <= x0 or y1 <= y0 or opacity <= 0: return
    frame[y0:y1, x0:x1] = frame[y0:y1, x0:x1] * (1 - opacity) + np.asarray(color, np.float32) * opacity

def words_layout(text, fname, size, tracking=0.0):
    f = font(fname, size)
    space = f.getlength(' ') + tracking * size
    out, x = [], 0.0
    for wd in text.split(' '):
        spr, asc, adv = text_sprite(wd, fname, size, tracking)
        out.append((wd, spr, asc, x))
        x += adv + space
    return out, x - space

def draw_line(frame, t, text, x, baseline, *, fname='InterDisplay-SemiBold', size=72, color=WHITE,
              t_in=0.0, t_out=1e9, stagger=0.06, dur=0.7, rise=None, tracking=-0.01, align='left',
              exit_dur=0.45, mask=True, highlight=None, hcolor=RED, opacity=1.0, shadow=0.42):
    """Masked, per-word rise-in reveal. highlight: set of words drawn in hcolor."""
    if t < t_in - 0.01 or t > t_out + exit_dur: return
    words, total = words_layout(text, fname, size, tracking)
    if align == 'center': x = x - total / 2
    elif align == 'right': x = x - total
    rise = size * 0.9 if rise is None else rise
    f = font(fname, size); asc, desc = f.getmetrics()
    top = baseline - asc - 6
    clip = (top - size * 0.1, baseline + desc + 4) if mask else None
    ex = ease_in_cubic(ramp(t, t_out, t_out + exit_dur))
    for i, (wd, spr, a, wx) in enumerate(words):
        p = ease_out_expo(ramp(t, t_in + i * stagger, t_in + i * stagger + dur))
        if p <= 0: continue
        dy = (1 - p) * rise - ex * size * 0.35
        op = (p if not mask else min(1, p * 1.6)) * (1 - ex) * opacity
        col = hcolor if (highlight and wd.strip('.,?!') in highlight) else color
        if shadow:
            sh, pad = shadow_sprite(wd, fname, size, tracking)
            blit(frame, sh, x + wx - 4 - pad, baseline - a - 4 + dy - pad + size * 0.03, (0, 0, 0), op * shadow * (p ** 2),
                 None)
        blit(frame, spr, x + wx - 4, baseline - a - 4 + dy, col, op, clip if not ex else None)
    return total

def draw_label(frame, t, text, x, y, *, t_in=0, t_out=1e9, size=19, color=WHITE, bar=True, opacity=0.92,
               align='left', shadow=True):
    """Small tracked uppercase label with red lead bar."""
    if t < t_in or t > t_out + 0.4: return
    p = ease_out_cubic(ramp(t, t_in, t_in + 0.6)); ex = ease_in_cubic(ramp(t, t_out, t_out + 0.4))
    op = p * (1 - ex) * opacity
    spr, asc, adv = text_sprite(text.upper(), 'Inter-SemiBold', size, 0.22)
    if shadow:
        sh, pad = shadow_sprite(text.upper(), 'Inter-SemiBold', size, 0.22)
    bw = 34
    if align == 'center':
        x = x - (adv + (bw + 16 if bar else 0)) / 2
    if bar:
        rect(frame, x, y - size * 0.42, x + bw * ease_out_expo(ramp(t, t_in, t_in + 0.7)), y - size * 0.42 + 3, RED, op / opacity)
        x += bw + 16
    if shadow:
        blit(frame, sh, x - 4 + (1 - p) * 14 - pad, y - asc - 4 - pad + 1, (0, 0, 0), op * 0.5)
    blit(frame, spr, x - 4 + (1 - p) * 14, y - asc - 4 + size * 0.0, color, op)

def fmt_indian(n):
    s = str(int(n))
    if len(s) <= 3: return s
    head, tail = s[:-3], s[-3:]
    parts = []
    while len(head) > 2:
        parts.insert(0, head[-2:]); head = head[:-2]
    if head: parts.insert(0, head)
    return ','.join(parts + [tail])

# ---------------------------------------------------------------- misc fx
def light_leak(frame, t, t0, dur=1.2, strength=0.55, cx=0.78, cy=0.25):
    if t < t0 or t > t0 + dur: return frame
    k = (t - t0) / dur
    a = (1 - ease_out_cubic(k)) * strength * min(1, k * 12)
    gu, gv = _out_grid()
    r = np.sqrt((gu - (cx - .5)) ** 2 + (gv - (cy - .5) * H / W) ** 2)
    g = np.exp(-(r / 0.42) ** 2)[..., None]
    return frame + a * g * np.array([1.0, 0.62, 0.38], np.float32) + a * 0.25

def letterbox(frame, amount):
    """amount 1 = 2.39:1 bars, 0 = none"""
    if amount <= 0.001: return frame
    bh = (H - W / 2.39) / 2 * amount
    frame[:int(round(bh))] = 0
    frame[H - int(round(bh)):] = 0
    return frame
