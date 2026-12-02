"""Render the finished edit (the AFTER picture) at 1080x1920.

usage: python3 after.py track                 # head tracking pass (once)
       python3 after.py chunk START END OUT    # render frames [START, END) to OUT.mp4
       python3 after.py stills T1 T2 ...       # write PNG stills for checking
"""
import sys, os, math, subprocess, functools
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter
from common import *
import plan as P

W, H = 1080, 1920
RAW = os.path.join(V2, 'raw.mp4')
MASK = os.path.join(V2, 'mask.mkv')
GRADE = ("scale=1080:1920:flags=lanczos,eq=contrast=1.07:saturation=1.06:gamma=0.97,"
         "colorbalance=rs=-0.02:bs=0.03:rh=0.02:bh=-0.01,vignette=angle=PI/5")
NFRAMES = 836


# ---------------------------------------------------------------- head tracking
def track():
    w, h = 270, 480
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', MASK, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
                       capture_output=True)
    m = np.frombuffer(p.stdout, np.uint8).reshape(-1, h, w)
    tops, cxs = [], []
    for f in m:
        rows = np.where((f > 128).sum(1) > 6)[0]
        top = rows[0] if len(rows) else 110
        band = f[top:top + 38] > 128
        ys, xs = np.nonzero(band)
        cx = xs.mean() if len(xs) else w / 2
        tops.append(top * 4.0)
        cxs.append(cx * 4.0)
    def smooth(a, k=15):
        a = np.array(a)
        pad = np.pad(a, k, mode='edge')
        return np.convolve(pad, np.ones(2 * k + 1) / (2 * k + 1), 'same')[k:-k]
    np.save(os.path.join(V2, 'head.npy'), np.stack([smooth(cxs), smooth(tops)], 1))
    print('head track', len(tops), 'top range', min(tops), max(tops))


HEAD = None


def head_at(i):
    global HEAD
    if HEAD is None:
        HEAD = np.load(os.path.join(V2, 'head.npy'))
    i = min(max(i, 0), len(HEAD) - 1)
    return HEAD[i]


# ---------------------------------------------------------------- camera
def camera(t):
    z = 1.035 + 0.012 * math.sin(t * 0.55)
    if t < 0.75:
        z *= 1 + 0.32 * (1 - ease_out(t / 0.75))
    for T in P.PUNCHES:
        if t >= T:
            d = t - T
            z *= 1 + 0.042 * ease_out(d / 0.22) * math.exp(-max(0.0, d - 0.22) / 1.1)
    fx = 540 + 14 * math.sin(t * 0.37)
    fy = 760
    return z, fx, fy


def cam_matrix(z, fx, fy):
    return np.float32([[z, 0, fx * (1 - z)], [0, z, fy * (1 - z)]])


# ---------------------------------------------------------------- stock card caches
@functools.lru_cache(maxsize=32)
def stock_frames(cid, t0, n, w, h):
    return read_frames(os.path.join(STOCK, cid + '.mp4'), t0, n, w, h)


@functools.lru_cache(maxsize=8)
def chip_img(label):
    f = font(46, 600)
    tw = int(f.getlength(label))
    w, h = tw + 76, 96
    img = Image.new('RGBA', (w + 80, h + 80), (0, 0, 0, 0))
    img.alpha_composite(shadow_for(w, h, h // 2, blur=16, alpha=0.30, pad=40), (0, 10))
    pill = Image.new('RGBA', (w, h), (255, 255, 255, 245))
    img.paste(pill, (40, 40), rounded_mask(w, h, h // 2))
    d = ImageDraw.Draw(img)
    d.ellipse((40 + 26, 40 + h // 2 - 9, 40 + 44, 40 + h // 2 + 9), fill=(52, 199, 89) if '✓' in label else BLUE_BOT)
    d.text((40 + 56, 40 + h // 2), label.replace(' ✓', ''), font=f, fill=NAVY, anchor='lm')
    return img


# ---------------------------------------------------------------- talking-head beats
def word_line(words, t, size, weight, color, revealed_alpha=1.0):
    """Render a line where each word appears (blur-in) at its time. Returns RGBA or None."""
    f = font(size, weight)
    space = f.getlength(' ')
    widths = [f.getlength(w) for _, w in words]
    total = sum(widths) + space * (len(words) - 1)
    pad = 30
    img = Image.new('RGBA', (int(total) + 2 * pad, int(size * 1.4) + 2 * pad), (0, 0, 0, 0))
    x = pad
    any_vis = False
    for (tw, w), wd in zip(words, widths):
        k = clamp((t - tw + 0.04) / 0.16)
        if k > 0:
            any_vis = True
            wi = text_rgba(w, size, weight, fill=color, tracking=-0.01, pad=20)
            wi = transform_layer(wi, alpha=k * revealed_alpha, blur=(1 - k) * 6)
            img.alpha_composite(wi, (int(x - 20), int(pad - 20 + (1 - k) * 14)))
        x += wd + space
    return img if any_vis else None


def hero_img(h, size):
    fill = 'blue'
    return text_rgba(h['text'], size, 760 if h['layer'] == 'B' else 780, fill=fill, tracking=-0.045, pad=50)


def draw_hero(layer, h, t, cx, cy, max_w, max_size):
    if not (h['t_in'] - 0.02 <= t <= h['t_out'] + 0.16):
        return None
    size = fit_size(h['text'], max_w, max_size, 760)
    img = hero_img(h, size)
    k = clamp((t - h['t_in']) / 0.24)
    e = ease_out(k)
    out = clamp((t - h['t_out']) / 0.16)
    alpha = e * (1 - out)
    scale, blur, mb, dx, dy = 1.0, 0.0, 0, 0.0, 0.0
    if h['anim'] == 'blur':
        scale = 1.18 - 0.18 * e
        blur = (1 - e) * 16
    elif h['anim'] == 'slide':
        dx = (1 - e) * 420
        mb = (1 - e) * 90
        blur = (1 - e) * 3
    elif h['anim'] == 'rise':
        dy = (1 - e) * 160
        blur = (1 - e) * 10
        scale = 0.92 + 0.08 * back_out(k)
    scale *= 1 + 0.03 * clamp((t - h['t_in']) / 3.0)  # slow creep
    blur += out * 10
    im = transform_layer(img, scale=scale, alpha=alpha, blur=blur, mblur=mb)
    paste_center(layer, im, cx + dx, cy + dy)
    # strike-through drawn on in navy
    if h.get('strike') and t >= h['strike']:
        p = ease_out((t - h['strike']) / 0.22)
        tw = img.width * scale - 100 * scale
        d = ImageDraw.Draw(layer)
        x0 = cx - tw / 2 + dx
        y = cy + dy + size * 0.08
        a = int(255 * (1 - out))
        d.line((x0, y, x0 + tw * p, y), fill=NAVY + (a,), width=max(6, int(size * 0.06)))
    return size


def ring_layers(behind, front, r, t, cx, cy):
    if not (r['words'][0][0] - 0.02 <= t <= r['t_out']):
        return
    fly = clamp((t - r['fly']) / 0.42)
    fe = ease_in(fly)
    rx, ry = 340 * (1 + 2.6 * fe), 64 * (1 + 2.6 * fe)
    n = len(r['words'])
    for i, (tw, w) in enumerate(r['words']):
        if t < tw - 0.02:
            continue
        k = ease_out((t - tw) / 0.22)
        a = 0.62 * math.pi - 1.25 * (t - tw) - 0.0
        dep = math.sin(a)
        x = cx + rx * math.cos(a)
        y = cy + ry * dep
        scale = (0.78 + 0.30 * dep) * (1.9 - 0.9 * k) * (1 + 2.2 * fe)
        sx = max(0.22, abs(dep) ** 0.6)
        older = i < n - 1 and t >= r['words'][i + 1][0]
        alpha = k * (0.42 if older else 1.0) * (1 - fly) * (0.65 if dep < 0 else 1.0)
        blur = (1 - k) * 10 + fe * 16
        img = text_rgba(w, 84, 560, fill=NAVY, tracking=-0.02, pad=24)
        im = transform_layer(img, scale=scale, alpha=alpha, blur=blur, sx=sx)
        paste_center(front if dep >= 0 else behind, im, x, y)


def orbit_layers(behind, front, o, t, cx, cy):
    if not (o['t_in'] <= t <= o['t_out'] + 0.32):
        return
    i0 = int(round(o['t_in'] * FPS))
    n = int((o['t_out'] - o['t_in'] + 0.4) * FPS) + 2
    fi = int(round(t * FPS)) - i0
    exitk = ease_in(clamp((t - o['t_out']) / 0.32))
    items = o['items']
    phase = 0.85 * (t - o['t_in']) + 0.4
    for j, it in enumerate(items):
        ent = back_out(clamp((t - o['t_in'] - 0.07 * j) / 0.32), 1.3)
        if o['t_in'] < 0.05:
            ent = 1.0  # already there on frame 1
        if ent <= 0:
            continue
        a = phase + j * 2 * math.pi / len(items)
        dep = math.sin(a)
        rr = 1 + 1.6 * exitk
        x = cx + 410 * rr * math.cos(a)
        y = cy + 78 * rr * dep
        scale = (0.70 + 0.30 * dep) * ent * (1 + 0.6 * exitk)
        alpha = (1 - exitk) * (0.82 if dep < 0 else 1.0)
        if o['kind'] == 'stock':
            fr = stock_frames(it, 4.0, n, 236, 300)[min(fi, n - 1)]
            img = card_from_rgb(fr, r=22, border=6)
        else:
            img = chip_img(it)
        im = transform_layer(img, scale=scale, alpha=alpha, blur=exitk * 8)
        paste_center(front if dep >= 0 else behind, im, x, y)


@functools.lru_cache(maxsize=4)
def checklist_base(checked_mask):
    w, h = 720, 430
    pad = 50
    img = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    img.alpha_composite(shadow_for(w, h, 40, blur=26, alpha=0.38, pad=pad), (0, 16))
    card = Image.new('RGBA', (w, h), (255, 255, 255, 240))
    img.paste(card, (pad, pad), rounded_mask(w, h, 40))
    d = ImageDraw.Draw(img)
    d.text((pad + 48, pad + 50), 'HANDLED FOR YOU', font=font(30, 650), fill=(120, 132, 150))
    d.ellipse((w + pad - 82, pad + 44, w + pad - 46, pad + 80), outline=(205, 214, 226), width=4)
    return img


def checklist_layer(front, t, cy):
    c = P.CHECKLIST
    if not (c['t_in'] <= t <= c['t_out'] + 0.25):
        return
    w, h, pad = 720, 430, 50
    img = checklist_base(0).copy()
    d = ImageDraw.Draw(img)
    allk = 0
    for j, (label, tt) in enumerate(c['items']):
        y = pad + 150 + j * 92
        k = clamp((t - tt) / 0.18)
        col = tuple(int(160 + (NAVY[i] - 160) * ease_out(clamp((t - tt + 0.3) / 0.3))) for i in range(3))
        d.text((pad + 130, y), label, font=font(52, 620), fill=col, anchor='lm')
        cxx, r = pad + 78, 26
        if k <= 0:
            d.ellipse((cxx - r, y - r, cxx + r, y + r), outline=(200, 208, 220), width=5)
        else:
            s = back_out(k, 2.2)
            rr = r * s
            d.ellipse((cxx - rr, y - rr, cxx + rr, y + rr), fill=(52, 199, 89))
            if k > 0.3:
                q = clamp((k - 0.3) / 0.7)
                pts = [(cxx - 12, y + 1), (cxx - 3, y + 11), (cxx + 14, y - 10)]
                if q < 0.5:
                    e = q / 0.5
                    pts = [pts[0], (pts[0][0] + (pts[1][0] - pts[0][0]) * e, pts[0][1] + (pts[1][1] - pts[0][1]) * e)]
                else:
                    e = (q - 0.5) / 0.5
                    pts = [pts[0], pts[1], (pts[1][0] + (pts[2][0] - pts[1][0]) * e, pts[1][1] + (pts[2][1] - pts[1][1]) * e)]
                d.line(pts, fill=(255, 255, 255), width=7, joint='curve')
            allk += 1
    # progress dots in header ring
    if allk == 3:
        q = ease_out((t - c['items'][-1][1] - 0.1) / 0.25)
        d.ellipse((w + pad - 82, pad + 44, w + pad - 46, pad + 80), fill=(52, 199, 89, int(255 * q)))
    k = back_out(clamp((t - c['t_in']) / 0.34), 1.2)
    out = ease_in(clamp((t - c['t_out']) / 0.25))
    im = transform_layer(img, scale=0.85 + 0.15 * k - 0.08 * out, alpha=clamp(k) * (1 - out), blur=out * 8)
    paste_center(front, im, 540, cy + (1 - clamp(k)) * 120)


def arrow_cursor(scale=1.0):
    s = 3
    pts = [(0, 0), (0, 46), (11, 35), (19, 54), (27, 50), (19, 32), (34, 32)]
    w, h = int(60 * scale), int(70 * scale)
    img = Image.new('RGBA', (w * s, h * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    P2 = [((x + 6) * scale * s, (y + 6) * scale * s) for x, y in pts]
    d.polygon(P2, fill=(255, 255, 255, 255))
    P3 = [((x * 0.86 + 6 + 2.6) * scale * s, (y * 0.86 + 6 + 3.6) * scale * s) for x, y in pts]
    d.polygon(P3, fill=(17, 17, 20, 255))
    img = img.resize((w, h), Image.LANCZOS)
    out = Image.new('RGBA', (w + 20, h + 20), (0, 0, 0, 0))
    sh = img.getchannel('A').filter(ImageFilter.GaussianBlur(4)).point(lambda v: int(v * 0.35))
    shi = Image.new('RGBA', img.size, (0, 0, 0, 0))
    shi.putalpha(sh)
    out.alpha_composite(shi, (12, 14))
    out.alpha_composite(img, (8, 8))
    return out


CURSOR = None


def button_layer(front, t, cy):
    global CURSOR
    b = P.BUTTON
    if not (b['t_in'] <= t <= b['t_out'] + 0.25):
        return
    w, h, pad = 600, 150, 50
    k = back_out(clamp((t - b['t_in']) / 0.3), 1.6)
    out = ease_in(clamp((t - b['t_out']) / 0.25))
    press = 1 - 0.06 * math.exp(-((t - b['click']) / 0.05) ** 2)
    img = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    img.alpha_composite(shadow_for(w, h, h // 2, blur=22, alpha=0.4, pad=pad), (0, 14))
    clicked = t >= b['click']
    fillc = (34, 104, 186, 255) if clicked else (255, 255, 255, 250)
    img.paste(Image.new('RGBA', (w, h), fillc), (pad, pad), rounded_mask(w, h, h // 2))
    d = ImageDraw.Draw(img)
    tc = (255, 255, 255) if clicked else BLUE_BOT
    d.text((pad + w / 2 - 20, pad + h / 2), 'Learn More', font=font(62, 680), fill=tc, anchor='mm')
    ax = pad + w / 2 + 175
    d.line((ax - 22, pad + h / 2, ax + 14, pad + h / 2), fill=tc, width=7)
    d.line((ax, pad + h / 2 - 15, ax + 15, pad + h / 2, ax, pad + h / 2 + 15), fill=tc, width=7)
    im = transform_layer(img, scale=(0.6 + 0.4 * k) * press - 0.1 * out, alpha=clamp(k) * (1 - out))
    paste_center(front, im, 540, cy)
    # ripple
    if clicked and t - b['click'] < 0.45:
        q = (t - b['click']) / 0.45
        rr = 40 + 260 * ease_out(q)
        d2 = ImageDraw.Draw(front)
        d2.ellipse((600 - rr, cy + 10 - rr * 0.45, 600 + rr, cy + 10 + rr * 0.45), outline=(255, 255, 255, int(200 * (1 - q))), width=5)
    # cursor glides in then clicks
    if CURSOR is None:
        CURSOR = arrow_cursor(1.6)
    p = ease_io(clamp((t - b['t_in'] - 0.05) / (b['click'] - b['t_in'] - 0.1)))
    x = 960 + (610 - 960) * p
    y = 1840 + (cy + 5 - 1840) * p
    cs = 1 - 0.12 * math.exp(-((t - b['click']) / 0.05) ** 2)
    paste_at(front, transform_layer(CURSOR, scale=cs, alpha=1 - out), int(x), int(y))


def talking_head(i, t, frame, mask):
    z, fx, fy = camera(t)
    M = cam_matrix(z, fx, fy)
    fr = cv2.warpAffine(frame, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    mk = cv2.warpAffine(mask, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    hx, htop = head_at(i)
    hx = (hx - fx) * z + fx
    htop = (htop - fy) * z + fy
    behind = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    front = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    by = htop + 70 * z             # behind-head hero line (hair overlaps the lower part of the letters)
    fyy = 1430                     # front hero line (on the shirt)
    ring_cy = htop + 175 * z
    waist = htop + 860 * z
    for r in P.RINGS:
        ring_layers(behind, front, r, t, hx, ring_cy)
    for o in P.ORBITS:
        orbit_layers(behind, front, o, t, 540, waist)
    for h in P.HEROES:
        if h['layer'] == 'B':
            short = len(h['text']) <= 5
            draw_hero(behind, h, t, 540, htop + (-25 if short else 70) * z, 1060, 360)
        else:
            draw_hero(front, h, t, 540, fyy, 1000, 330)
    for s in P.SMALLS:
        if s['words'][0][0] - 0.05 <= t <= s['t_out'] + 0.16:
            out = clamp((t - s['t_out']) / 0.16)
            if s['pos'] == 'top':
                im = word_line(s['words'], t, 66, 360, NAVY, 1 - out)
                if im:
                    paste_center(front, im, 540, htop - 205 * z)
            else:
                im = word_line(s['words'], t, 62, 420, WHITE, 1 - out)
                if im:
                    sh = transform_layer(im, blur=10, alpha=0.5)
                    shd = Image.new('RGBA', sh.size, (0, 0, 0, 0))
                    shd.putalpha(sh.getchannel('A'))
                    paste_center(front, shd, 540, fyy - 205 + 4)
                    paste_center(front, im, 540, fyy - 205)
    checklist_layer(front, t, 1460)
    button_layer(front, t, 1520)

    base = Image.fromarray(fr, 'RGB').convert('RGBA')
    base.alpha_composite(behind)
    person = Image.fromarray(fr, 'RGB')
    m_img = Image.fromarray(mk, 'L')
    # intro: matte reveal (white silhouette that melts back into the real picture)
    if t < 0.42:
        k = 1 - ease_io(t / 0.42)
        fa = fr.astype(np.float32)
        white = np.full_like(fa, 255)
        person = Image.fromarray((fa * (1 - k) + white * k).astype(np.uint8), 'RGB')
        glow = cv2.GaussianBlur(mk, (0, 0), 30).astype(np.float32) / 255.0 * k * 0.42
        b = np.asarray(base.convert('RGB')).astype(np.float32)
        b = b * (1 - glow[..., None]) + 255 * glow[..., None]
        base = Image.fromarray(b.astype(np.uint8), 'RGB').convert('RGBA')
    comp = Image.composite(person.convert('RGBA'), base, m_img)
    comp.alpha_composite(front)
    return np.asarray(comp.convert('RGB'))


# ---------------------------------------------------------------- abstract scenes
@functools.lru_cache(maxsize=1)
def scene_bg():
    y = np.linspace(0, 1, H)[:, None]
    top = np.array([246, 249, 252], np.float32)
    bot = np.array([208, 224, 239], np.float32)
    g = top * (1 - y[..., None]) + bot * y[..., None]
    g = np.repeat(g, W, 1)
    return g.astype(np.float32)


def scene_backdrop(t):
    g = scene_bg().copy()
    cx = 540 + 220 * math.sin(t * 0.6)
    cy = 700 + 120 * math.cos(t * 0.45)
    yy, xx = np.ogrid[0:H:8, 0:W:8]
    d = ((xx - cx) ** 2 + (yy - cy) ** 2) / (520 ** 2)
    hl = np.exp(-d)[..., None] * np.array([12, 10, 6], np.float32)
    hl = cv2.resize(hl.astype(np.float32), (W, H))
    return np.clip(g + hl, 0, 255).astype(np.uint8)


def icon_tile(kind, size=184):
    s = 3
    S_ = size * s
    img = Image.new('RGBA', (S_, S_), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cols = {'mail': (66, 133, 244), 'calendar': (234, 88, 72), 'sheet': (52, 168, 83), 'chat': (124, 92, 246),
            'doc': (40, 120, 220), 'crm': (245, 158, 11)}
    c = cols[kind]
    d.rounded_rectangle((0, 0, S_ - 1, S_ - 1), 44 * s, fill=(255, 255, 255, 255))
    m = S_ // 2
    u = S_ / 184
    if kind == 'mail':
        d.rounded_rectangle((40 * u, 58 * u, 144 * u, 128 * u), 10 * u, fill=c)
        d.line((44 * u, 64 * u, 92 * u, 100 * u, 140 * u, 64 * u), fill=(255, 255, 255), width=int(9 * u), joint='curve')
    elif kind == 'calendar':
        d.rounded_rectangle((44 * u, 48 * u, 140 * u, 140 * u), 14 * u, fill=(245, 245, 247), outline=c, width=int(6 * u))
        d.rectangle((44 * u, 48 * u, 140 * u, 78 * u), fill=c)
        d.text((m, 110 * u), '8', font=font(int(50 * u), 750), fill=NAVY, anchor='mm')
    elif kind == 'sheet':
        d.rounded_rectangle((46 * u, 42 * u, 138 * u, 142 * u), 10 * u, fill=c)
        for k in range(3):
            d.line((54 * u, (70 + k * 22) * u, 130 * u, (70 + k * 22) * u), fill=(255, 255, 255), width=int(5 * u))
        d.line((84 * u, 56 * u, 84 * u, 132 * u), fill=(255, 255, 255), width=int(5 * u))
    elif kind == 'chat':
        d.rounded_rectangle((40 * u, 50 * u, 144 * u, 120 * u), 26 * u, fill=c)
        d.polygon([(64 * u, 116 * u), (60 * u, 142 * u), (88 * u, 118 * u)], fill=c)
        for k in range(3):
            d.ellipse(((64 + k * 26) * u, 78 * u, (78 + k * 26) * u, 92 * u), fill=(255, 255, 255))
    elif kind == 'doc':
        d.rounded_rectangle((54 * u, 38 * u, 130 * u, 146 * u), 10 * u, fill=c)
        for k in range(4):
            d.line((66 * u, (66 + k * 18) * u, (118 - (k == 3) * 22) * u, (66 + k * 18) * u), fill=(255, 255, 255), width=int(6 * u))
    elif kind == 'crm':
        d.ellipse((70 * u, 44 * u, 114 * u, 88 * u), fill=c)
        d.pieslice((48 * u, 92 * u, 136 * u, 176 * u), 180, 360, fill=c)
    img = img.resize((size, size), Image.LANCZOS)
    pad = 36
    out = Image.new('RGBA', (size + 2 * pad, size + 2 * pad), (0, 0, 0, 0))
    out.alpha_composite(shadow_for(size, size, 44, blur=16, alpha=0.28, pad=pad), (0, 10))
    out.alpha_composite(img, (pad, pad))
    return out


TILES = {}


def scene_frame(name, t, i):
    bg = Image.fromarray(scene_backdrop(t), 'RGB').convert('RGBA')
    L = bg
    s = [x for x in P.SCENES if x['name'] == name][0]
    u = t - s['t_in']
    bob = 6 * math.sin(t * 2.1)
    if name == 'price':
        im = word_line([(6.48, 'starting'), (6.90, 'at'), (7.18, 'just')], t, 70, 330, NAVY)
        if im:
            paste_center(L, im, 540, 400)
        # rolling price
        p = clamp((t - 6.55) / (7.44 - 6.55))
        v = int(round(8 + 21 * (1 - ease_out(p) ** 1.0)))
        land = t >= 7.44
        pop = 1 + 0.10 * math.exp(-((t - 7.50) / 0.10) ** 2) if land else 1.0
        txt = '$' + str(v)
        img = text_rgba(txt, 470, 780, fill='blue', tracking=-0.05, pad=50)
        k = ease_out(clamp((t - 6.50) / 0.22))
        blur = 0 if land else 3 + 6 * (1 - p)  # motion blur while rolling
        imx = transform_layer(img, scale=pop * (1.15 - 0.15 * k), alpha=k, blur=(1 - k) * 14 + (0 if land else 2.5))
        paste_center(L, imx, 540, 655)
        # "/hour" + "all in" chip
        im2 = word_line([(8.12, 'an'), (8.72, 'hour')], t, 64, 400, NAVY)
        if im2:
            paste_center(L, im2, 470, 900)
        if t >= 9.58:
            q = back_out(clamp((t - 9.58) / 0.28), 2.0)
            w, h = 210, 84
            chip = Image.new('RGBA', (w + 60, h + 60), (0, 0, 0, 0))
            chip.alpha_composite(shadow_for(w, h, h // 2, blur=12, alpha=0.3, pad=30), (0, 8))
            chip.paste(Image.new('RGBA', (w, h), BLUE_BOT + (255,)), (30, 30), rounded_mask(w, h, h // 2))
            ImageDraw.Draw(chip).text((30 + w / 2, 30 + h / 2), 'ALL IN', font=font(38, 760), fill=WHITE, anchor='mm')
            paste_center(L, transform_layer(chip, scale=max(0.01, q)), 735, 900)
        # stock card: VA on headset
        k2 = ease_out(clamp((t - 6.62) / 0.40))
        if k2 > 0:
            fr = stock_frames('24060', 6.0, int((s['t_out'] - s['t_in'] + 1) * FPS), 680, 430)[min(int(u * FPS), int((s['t_out'] - s['t_in'] + 1) * FPS) - 1)]
            card = card_from_rgb(fr, r=34, border=8)
            paste_center(L, transform_layer(card, scale=1.35 - 0.35 * k2, alpha=k2, blur=(1 - k2) * 18), 540, 1215 + bob)
        # UI card: your VA, loading bars, check
        k3 = back_out(clamp((t - 8.40) / 0.34), 1.3)
        if k3 > 0:
            w, h, pad = 760, 200, 44
            c = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
            c.alpha_composite(shadow_for(w, h, 32, blur=20, alpha=0.30, pad=pad), (0, 12))
            c.paste(Image.new('RGBA', (w, h), (255, 255, 255, 246)), (pad, pad), rounded_mask(w, h, 32))
            d = ImageDraw.Draw(c)
            d.text((pad + 40, pad + 54), 'your virtual assistant', font=font(44, 650), fill=NAVY, anchor='lm')
            segs = 5
            for k in range(segs):
                x0 = pad + 40 + k * 136
                fillk = clamp((t - 8.70 - k * 0.18) / 0.16)
                d.rounded_rectangle((x0, pad + 106, x0 + 120, pad + 126), 10, fill=(226, 232, 240))
                if fillk > 0:
                    d.rounded_rectangle((x0, pad + 106, x0 + int(120 * fillk), pad + 126), 10, fill=(66, 140, 230))
            d.rounded_rectangle((pad + 40, pad + 148, pad + 420, pad + 160), 6, fill=(232, 236, 242))
            ck = clamp((t - 9.84) / 0.2)
            cx0, cy0 = pad + w - 64, pad + 54
            if ck > 0:
                rr = 26 * back_out(ck, 2.4)
                d.ellipse((cx0 - rr, cy0 - rr, cx0 + rr, cy0 + rr), fill=(52, 199, 89))
                if ck > 0.5:
                    d.line([(cx0 - 11, cy0 + 1), (cx0 - 3, cy0 + 10), (cx0 + 13, cy0 - 9)], fill=WHITE, width=6, joint='curve')
            else:
                d.ellipse((cx0 - 26, cy0 - 26, cx0 + 26, cy0 + 26), outline=(205, 214, 226), width=4)
            paste_center(L, transform_layer(c, scale=0.85 + 0.15 * k3, alpha=clamp(k3 * 1.4)), 540, 1600 + (1 - clamp(k3)) * 80 - bob * 0.5)
    elif name == 'tools':
        im = word_line([(15.62, 'trained'), (16.30, 'on'), (16.58, 'the')], t, 70, 330, NAVY)
        if im:
            paste_center(L, im, 540, 380)
        hk = ease_out(clamp((t - 16.66) / 0.24))
        if hk > 0:
            img = text_rgba('tools', 400, 780, fill='blue', tracking=-0.05, pad=50)
            paste_center(L, transform_layer(img, scale=1.2 - 0.2 * hk, alpha=hk, blur=(1 - hk) * 16), 540, 600)
        k2 = ease_out(clamp((t - 15.62) / 0.40))
        n = int((s['t_out'] - s['t_in'] + 1) * FPS)
        fr = stock_frames('1808', 3.0, n, 660, 400)[min(int(u * FPS), n - 1)]
        card = card_from_rgb(fr, r=34, border=8)
        paste_center(L, transform_layer(card, scale=1.35 - 0.35 * k2, alpha=k2, blur=(1 - k2) * 18), 540, 1010 + bob)
        kinds = ['mail', 'calendar', 'sheet', 'chat', 'doc', 'crm']
        for j, kd in enumerate(kinds):
            q = clamp((t - 16.74 - j * 0.09) / 0.30)
            if q <= 0:
                continue
            if kd not in TILES:
                TILES[kd] = icon_tile(kd)
            col, row = j % 3, j // 3
            x = 540 + (col - 1) * 230
            y = 1365 + row * 230 + math.sin(t * 2.4 + j) * 5
            paste_center(L, transform_layer(TILES[kd], scale=max(0.01, back_out(q, 2.0)), alpha=clamp(q * 2)), x, y)
        im3 = word_line([(17.04, 'you'), (17.48, 'already'), (17.86, 'use')], t, 64, 400, NAVY)
        if im3:
            paste_center(L, im3, 540, 1790)
    return np.asarray(L.convert('RGB'))


# ---------------------------------------------------------------- lens-distortion cut
_GRID = None


def lens_warp(img, w):
    global _GRID
    if w <= 0.001:
        return img
    if _GRID is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        nx = (xx - W / 2) / (H / 2)
        ny = (yy - H / 2) / (H / 2)
        _GRID = (nx, ny, nx * nx + ny * ny)
    nx, ny, r2 = _GRID
    k = 0.75 * w
    f = (1 + k * r2 * 0.6) / (1 + k)
    mx = (nx * f) * (H / 2) + W / 2
    my = (ny * f) * (H / 2) + H / 2
    out = cv2.remap(img, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    # radial zoom blur
    zb = 0.14 * w
    acc = out.astype(np.float32)
    N = 6
    for j in range(1, N):
        s = 1 + zb * j / (N - 1)
        M = np.float32([[s, 0, W / 2 * (1 - s)], [0, s, H / 2 * (1 - s)]])
        acc += cv2.warpAffine(out, M, (W, H), borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    acc /= N
    # chromatic split
    sh = int(10 * w)
    if sh > 0:
        acc[..., 0] = np.roll(acc[..., 0], sh, axis=1)
        acc[..., 2] = np.roll(acc[..., 2], -sh, axis=1)
    wash = 0.55 * w * w
    acc = acc * (1 - wash) + 248 * wash
    return np.clip(acc, 0, 255).astype(np.uint8)


def state_at(t):
    """Returns (source, warp): source is 'head' or a scene name; warp 0..1 lens strength."""
    for s in P.SCENES:
        for T, inside_after in ((s['t_in'], True), (s['t_out'], False)):
            if abs(t - T) < P.TRANS:
                w = 1 - abs(t - T) / P.TRANS
                after = t >= T
                src = s['name'] if (after == inside_after) else 'head'
                return src, w
        if s['t_in'] <= t < s['t_out']:
            return s['name'], 0.0
    return 'head', 0.0


def render_frame(i, frame, mask):
    t = i / FPS
    src, w = state_at(t)
    if src == 'head':
        img = talking_head(i, t, frame, mask)
    else:
        img = scene_frame(src, t, i)
    return lens_warp(img, w)


# ---------------------------------------------------------------- drivers
def decoder(path, start, n, gray=False):
    vf = GRADE if not gray else 'scale=1080:1920:flags=bicubic'
    pix = 'gray' if gray else 'rgb24'
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{start / FPS:.4f}', '-i', path, '-frames:v', str(n), '-vf', vf,
                             '-f', 'rawvideo', '-pix_fmt', pix, '-'], stdout=subprocess.PIPE)


def chunk(a, b, out):
    n = b - a
    dv = decoder(RAW, a, n)
    dm = decoder(MASK, a, n, gray=True)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', out],
                           stdin=subprocess.PIPE)
    for k in range(n):
        fb = dv.stdout.read(W * H * 3)
        mb = dm.stdout.read(W * H)
        if len(fb) < W * H * 3:
            fb = last_f
            mb = last_m
        last_f, last_m = fb, mb
        frame = np.frombuffer(fb, np.uint8).reshape(H, W, 3)
        mask = np.frombuffer(mb, np.uint8).reshape(H, W)
        enc.stdin.write(render_frame(a + k, frame, mask).tobytes())
        if k % 60 == 0:
            print(f'chunk {a}-{b}: {k}/{n}', flush=True)
    enc.stdin.close()
    enc.wait()


def stills(times, outdir):
    os.makedirs(outdir, exist_ok=True)
    for t in times:
        i = int(round(t * FPS))
        dv = decoder(RAW, i, 1)
        dm = decoder(MASK, i, 1, gray=True)
        frame = np.frombuffer(dv.stdout.read(W * H * 3), np.uint8).reshape(H, W, 3)
        mask = np.frombuffer(dm.stdout.read(W * H), np.uint8).reshape(H, W)
        img = render_frame(i, frame, mask)
        Image.fromarray(img).save(os.path.join(outdir, f'a_{t:05.2f}.png'))


if __name__ == '__main__':
    cmd = sys.argv[1]
    if cmd == 'track':
        track()
    elif cmd == 'chunk':
        chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == 'stills':
        stills([float(x) for x in sys.argv[2:]], os.path.join(V2, 'stills'))
