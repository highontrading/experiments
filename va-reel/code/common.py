"""Shared helpers: fonts, text rendering, easing, compositing."""
import os, math, functools
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

V2 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(V2, 'assets')
STOCK = os.path.join(V2, 'stock')
FONT_PATH = os.path.join(ASSETS, 'Inter.ttf')
MONO_PATH = '/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/library/fonts/SpaceMono-Bold.ttf'
FPS = 30

# palette
BLUE_TOP = (88, 166, 240)
BLUE_BOT = (34, 104, 186)
NAVY = (22, 32, 48)
WHITE = (255, 255, 255)


@functools.lru_cache(maxsize=256)
def font(size, weight=400, mono=False):
    if mono:
        return ImageFont.truetype(MONO_PATH, int(size))
    f = ImageFont.truetype(FONT_PATH, int(size))
    f.set_variation_by_axes([min(32, max(14, size / 4)), weight])
    return f


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_in(x):
    x = clamp(x)
    return x ** 3


def ease_io(x):
    x = clamp(x)
    return 3 * x * x - 2 * x * x * x


def back_out(x, s=1.7):
    x = clamp(x)
    x -= 1
    return x * x * ((s + 1) * x + s) + 1


def text_size(s, size, weight, tracking=0.0):
    f = font(size, weight)
    w = 0
    for ch in s:
        w += f.getlength(ch) + tracking * size
    w -= tracking * size
    asc, desc = f.getmetrics()
    return int(math.ceil(w)), asc + desc


@functools.lru_cache(maxsize=512)
def text_rgba(s, size, weight=700, fill='blue', tracking=-0.035, pad=40):
    """Render text to a tightly padded RGBA PIL image. fill: 'blue' gradient, or an RGB tuple."""
    f = font(size, weight)
    w, h = text_size(s, size, weight, tracking)
    W, H = w + 2 * pad, h + 2 * pad
    mask = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(mask)
    x = pad
    for ch in s:
        d.text((x, pad), ch, font=f, fill=255)
        x += f.getlength(ch) + tracking * size
    if fill == 'blue':
        g = np.zeros((H, W, 3), np.float32)
        asc, desc = f.getmetrics()
        y0, y1 = pad + asc * 0.25, pad + asc
        tt = np.clip((np.arange(H) - y0) / max(1, (y1 - y0)), 0, 1)[:, None]
        for c in range(3):
            g[:, :, c] = BLUE_TOP[c] * (1 - tt) + BLUE_BOT[c] * tt
        rgb = Image.fromarray(g.astype(np.uint8), 'RGB')
        a = np.asarray(mask, np.float32) * 0.96
        img = rgb.convert('RGBA')
        img.putalpha(Image.fromarray(a.astype(np.uint8)))
        # subtle inner depth: darker 2px edge shadow below the glyphs
        sh = Image.new('RGBA', (W, H), (10, 30, 60, 0))
        sha = mask.filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * 0.22))
        sh.putalpha(sha)
        base = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        base.alpha_composite(sh, (0, 6))
        base.alpha_composite(img)
        return base
    img = Image.new('RGBA', (W, H), tuple(fill) + (0,))
    img.putalpha(mask)
    return img


def fit_size(s, max_w, max_size, weight=700, tracking=-0.035):
    w, _ = text_size(s, 100, weight, tracking)
    return int(min(max_size, max_w * 100 / max(w, 1)))


def transform_layer(img, scale=1.0, alpha=1.0, blur=0.0, mblur=0, sx=1.0):
    """Scale / fade / blur an RGBA PIL image. mblur = horizontal motion blur length in px."""
    if scale != 1.0 or sx != 1.0:
        w = max(2, int(img.width * scale * sx))
        h = max(2, int(img.height * scale))
        img = img.resize((w, h), Image.BICUBIC)
    if blur > 0.4 or mblur > 1.5:
        a = np.asarray(img).astype(np.float32)
        # premultiply to avoid dark fringes
        a[..., :3] *= a[..., 3:4] / 255.0
        if blur > 0.4:
            k = int(blur * 3) | 1
            a = cv2.GaussianBlur(a, (k, k), blur)
        if mblur > 1.5:
            k = int(mblur) | 1
            ker = np.ones((1, k), np.float32) / k
            a = cv2.filter2D(a, -1, ker)
        al = a[..., 3:4]
        a[..., :3] = np.where(al > 0.5, a[..., :3] * 255.0 / np.maximum(al, 1e-3), 0)
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
    if alpha < 0.999:
        a = img.getchannel('A').point(lambda v, k=alpha: int(v * k))
        img = img.copy()
        img.putalpha(a)
    return img


def paste_center(layer, img, cx, cy):
    x = int(round(cx - img.width / 2))
    y = int(round(cy - img.height / 2))
    paste_at(layer, img, x, y)


def paste_at(layer, img, x, y):
    # clip to layer bounds for alpha_composite
    W, H = layer.size
    sx0, sy0 = max(0, -x), max(0, -y)
    dx0, dy0 = max(0, x), max(0, y)
    w = min(img.width - sx0, W - dx0)
    h = min(img.height - sy0, H - dy0)
    if w <= 0 or h <= 0:
        return
    if sx0 or sy0 or w != img.width or h != img.height:
        img = img.crop((sx0, sy0, sx0 + w, sy0 + h))
    layer.alpha_composite(img, (dx0, dy0))


def rounded_mask(w, h, r, ss=3):
    m = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)


def shadow_for(w, h, r, blur=22, alpha=0.35, spread=0, pad=50, color=(10, 20, 35)):
    W, H = w + 2 * pad, h + 2 * pad
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).rounded_rectangle((pad - spread, pad - spread, pad + w + spread, pad + h + spread), r, fill=int(255 * alpha))
    m = m.filter(ImageFilter.GaussianBlur(blur))
    img = Image.new('RGBA', (W, H), color + (0,))
    img.putalpha(m)
    return img


def card_from_rgb(rgb, r=26, border=6, border_color=(255, 255, 255), shadow=True):
    """rgb: HxWx3 uint8 -> RGBA PIL card with white border, rounded corners and drop shadow."""
    h, w = rgb.shape[:2]
    W, H = w + 2 * border, h + 2 * border
    card = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    bg = Image.new('RGBA', (W, H), border_color + (255,))
    card.paste(bg, (0, 0), rounded_mask(W, H, r + border))
    inner = Image.fromarray(rgb, 'RGB').convert('RGBA')
    card.paste(inner, (border, border), rounded_mask(w, h, r))
    if not shadow:
        return card
    pad = 40
    sh = shadow_for(W, H, r + border, blur=18, alpha=0.4, pad=pad)
    out = Image.new('RGBA', sh.size, (0, 0, 0, 0))
    out.alpha_composite(sh, (0, 14))
    out.alpha_composite(card, (pad, pad))
    return out


def read_frames(path, t0, n, w, h, crop_aspect=None, fps=FPS):
    """Read n frames starting at t0 seconds, center-cropped to w:h aspect and scaled to w x h."""
    import subprocess
    vf = f"fps={fps},scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h}"
    p = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-i', path, '-frames:v', str(n), '-vf', vf,
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    a = np.frombuffer(p.stdout, np.uint8)
    k = len(a) // (w * h * 3)
    a = a[:k * w * h * 3].reshape(k, h, w, 3)
    if k < n:  # loop if short
        a = np.concatenate([a] * (n // max(k, 1) + 1))[:n]
    return a
