"""Wrap the finished edit in the 'AI editor' screen: comment hook, before/after panels, live status, 3D timeline.

usage: python3 ui.py chunk START END OUT | python3 ui.py stills T1 T2 ...
"""
import sys, os, math, subprocess, functools
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter
from common import *
import plan as P

W, H = 1080, 1920
RAW = os.path.join(V2, 'raw.mp4')
AFTER = os.path.join(V2, 'render', 'after_full.mp4')
MASTER = os.path.join(V2, 'audio', 'master.wav')
VW, VH = 446, 792
SRC_XY = (70, 408)
PRG_XY = (566, 408)
COMMENT = 'Cheap VAs never actually work out.'
BRAND = ('vibe', 'studio')
PROJECT = 'va_hiring_ad'
ORANGE = (238, 112, 72)
GREY = (140, 146, 158)
DGREY = (90, 95, 105)


def mono(size):
    return font(size, mono=True)


def tc(t):
    f = int(round(t * FPS))
    return f"00:00:{f // FPS:02d}:{f % FPS:02d}"


# ---------------------------------------------------------------- static layers
def fluted_bg():
    x = np.arange(W)
    strip = 64
    ph = (x % strip) / strip
    shade = 0.55 + 0.45 * np.cos(ph * 2 * np.pi - 0.9)  # cylinder shading per flute
    y = np.linspace(0, 1, H)[:, None]
    base = np.array([38, 50, 62], np.float32)
    lum = (0.95 - 0.55 * y) * shade[None, :]
    img = base[None, None, :] * lum[..., None] + 6
    # soft vertical highlight band
    hb = np.exp(-((x - 300) / 260.0) ** 2)[None, :] * (1 - y) * 22
    img += hb[..., None]
    return np.clip(img, 0, 255).astype(np.uint8)


def streak(t):
    """Moving light streak across the lower fluted glass."""
    yy, xx = np.mgrid[0:240, 0:W].astype(np.float32)
    c = (t * 90) % (W + 600) - 300
    d = (xx - c) + (yy - 120) * 0.9
    s = np.exp(-(d / 70) ** 2) * (0.4 + 0.6 * ((xx % 64) / 64))
    return (s * 60)[..., None] * np.array([0.7, 0.85, 1.0], np.float32)


def rr(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)


@functools.lru_cache(maxsize=1)
def static_layer():
    img = Image.fromarray(fluted_bg(), 'RGB').convert('RGBA')
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    # shadows
    ov.alpha_composite(shadow_for(1000, 990, 22, blur=30, alpha=0.6, pad=60, color=(0, 0, 0)), (40 - 60, 300 - 60 + 18))
    ov.alpha_composite(shadow_for(760, 128, 28, blur=24, alpha=0.5, pad=60, color=(0, 0, 0)), (160 - 60, 150 - 60 + 12))
    d = ImageDraw.Draw(ov)
    # comment card
    rr(d, (160, 150, 920, 278), 28, fill=(18, 20, 24, 225), outline=(255, 255, 255, 60), width=2)
    d.ellipse((186, 172, 232, 218), fill=(70, 74, 82))
    d.ellipse((201, 181, 217, 197), fill=(150, 154, 162))
    d.pieslice((193, 199, 225, 231), 180, 360, fill=(150, 154, 162))
    d.text((250, 188), 'follower', font=font(28, 700), fill=WHITE, anchor='ls')
    fw = font(28, 700).getlength('follower')
    d.text((250 + fw + 8, 188), '· 2h', font=font(26, 400), fill=GREY, anchor='ls')
    d.text((250, 230), COMMENT, font=font(35, 450), fill=WHITE, anchor='ls')
    d.text((250, 264), 'Reply', font=font(24, 600), fill=GREY, anchor='ls')
    hx, hy = 884, 196
    d.polygon([(hx, hy + 14), (hx - 15, hy), (hx - 15, hy - 6), (hx - 9, hy - 12), (hx - 3, hy - 12), (hx, hy - 7),
               (hx + 3, hy - 12), (hx + 9, hy - 12), (hx + 15, hy - 6), (hx + 15, hy)], outline=(220, 222, 228), width=3)
    # app window
    rr(d, (40, 300, 1040, 1292), 22, fill=(12, 13, 16, 255), outline=(255, 255, 255, 26), width=2)
    # brand mark: gradient play-dot
    for k in range(18, 0, -1):
        c = tuple(int(a + (b - a) * k / 18) for a, b in zip((120, 90, 245), (70, 160, 250)))
        d.ellipse((64 + 18 - k, 325 - k, 64 + 18 + k, 325 + k), fill=c)
    d.polygon([(77, 317), (77, 333), (90, 325)], fill=WHITE)
    d.text((108, 334), BRAND[0], font=font(27, 750), fill=WHITE, anchor='ls')
    bw = font(27, 750).getlength(BRAND[0])
    d.text((108 + bw + 6, 334), BRAND[1], font=font(27, 400), fill=GREY, anchor='ls')
    x = 108 + bw + 6 + font(27, 400).getlength(BRAND[1]) + 26
    for m in ['File', 'Edit', 'Clip', 'Text']:
        d.text((x, 333), m, font=font(21, 450), fill=(170, 175, 185), anchor='ls')
        x += font(21, 450).getlength(m) + 18
    d.text((680, 333), PROJECT, font=font(22, 500), fill=(205, 208, 215), anchor='ms')
    d.line((40, 352, 1040, 352), fill=(255, 255, 255, 18), width=2)
    # panels
    for x0, label in ((52, 'SOURCE'), (548, 'PROGRAM')):
        rr(d, (x0, 362, x0 + 480, 1280), 14, fill=(19, 20, 24, 255), outline=(255, 255, 255, 16), width=2)
        d.text((x0 + 16, 392), label, font=font(21, 750), fill=(220, 223, 230), anchor='ls')
    d.text((516, 392), 'raw.mp4', font=mono(19), fill=DGREY, anchor='rs')
    lw = font(21, 750).getlength('PROGRAM')
    d.ellipse((548 + 16 + lw + 10, 380, 548 + 16 + lw + 20, 390), fill=(235, 72, 72))
    d.text((548 + 16 + lw + 26, 392), 'LIVE', font=font(21, 750), fill=(235, 72, 72), anchor='ls')
    d.text((70, 1236), '1080×1920 · 30p · 27.9s', font=mono(18), fill=DGREY, anchor='ls')
    d.text((70, 1262), 'untouched · no grade · no captions', font=font(19, 450), fill=DGREY, anchor='ls')
    img.alpha_composite(ov)
    return img


@functools.lru_cache(maxsize=2)
def video_mask():
    return rounded_mask(VW, VH, 10)


def chip(text, fill, color, size=19):
    f = font(size, 800)
    w = int(f.getlength(text)) + 22
    h = size + 16
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 7, fill=fill)
    d.text((w / 2, h / 2 + 1), text, font=f, fill=color, anchor='mm')
    return im


@functools.lru_cache(maxsize=64)
def status_img(tag, text):
    f = font(24, 520)
    tg = chip(tag, P.TAG_COLORS.get(tag, (120, 120, 130)) + (255,), (15, 15, 20), 17)
    tw = int(f.getlength(text))
    w = 22 + 26 + 12 + tg.width + 12 + tw + 24
    h = 52
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 14, fill=(24, 26, 31, 245), outline=(255, 255, 255, 30), width=2)
    for k in range(10, 0, -1):
        c = tuple(int(a + (b - a) * k / 10) for a, b in zip((120, 90, 245), (70, 160, 250)))
        d.ellipse((22 + 13 - k, h / 2 - k, 22 + 13 + k, h / 2 + k), fill=c)
    im.alpha_composite(tg, (22 + 26 + 12, (h - tg.height) // 2))
    d.text((22 + 26 + 12 + tg.width + 12, h / 2 + 1), text, font=f, fill=(232, 234, 240), anchor='lm')
    return im


# ---------------------------------------------------------------- timeline
TLW, TLH = 1060, 440
SPAN = 8.0
X0, X1 = 150, 1040
ROW0, ROWH = 112, 36
CLIPS = P.clips()


@functools.lru_cache(maxsize=1)
def envelope():
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', MASTER, '-ac', '1', '-ar', '6000', '-f', 'f32le', '-'],
                                     capture_output=True).stdout, np.float32)
    hop = 60  # 100 Hz
    e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)])
    return e / (e.max() + 1e-9)


def cursor_icon(color):
    im = Image.new('RGBA', (26, 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(2, 2), (2, 24), (8, 18), (13, 28), (17, 26), (12, 16), (20, 16)], fill=color + (255,), outline=(255, 255, 255, 255))
    return im


def timeline_flat(t):
    im = Image.new('RGBA', (TLW, TLH), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, TLW - 1, TLH - 1), 22, fill=(13, 14, 17, 250), outline=(255, 255, 255, 26), width=2)
    d.text((24, 46), tc(t), font=mono(34), fill=(246, 200, 60), anchor='ls')
    d.text((268, 44), '/ ' + tc(P.DUR), font=mono(20), fill=GREY, anchor='ls')
    playing = '▶ PLAYING · FINAL CUT' if t < 27.55 else '■ DONE · FINAL CUT'
    d.text((470, 44), playing, font=font(20, 700), fill=(225, 228, 235), anchor='ls')
    d.text((TLW - 22, 44), 'SNAP · RIPPLE · 1080×1920 30p', font=font(17, 600), fill=DGREY, anchor='rs')
    ws = min(max(0.0, t - 2.6), P.DUR - SPAN)
    X = lambda tt: X0 + (tt - ws) / SPAN * (X1 - X0)
    # ruler
    for s in range(int(ws), int(ws + SPAN) + 2):
        x = X(s)
        if X0 <= x <= X1:
            d.line((x, 70, x, 80), fill=(90, 95, 105), width=2)
            d.text((x + 4, 84), f'{s // 60:02d}:{s % 60:02d}', font=mono(15), fill=DGREY, anchor='ls')
            for q in (0.25, 0.5, 0.75):
                xq = X(s + q)
                if X0 <= xq <= X1:
                    d.line((xq, 74, xq, 79), fill=(55, 58, 66), width=1)
    rows = {name: ROW0 + k * ROWH for k, name in enumerate(P.TRACKS)}
    for name, y in rows.items():
        d.text((22, y + 24), name, font=font(16, 750), fill=(150, 155, 166), anchor='ls')
    cursors = []
    for tr, label, a, b in CLIPS:
        y = rows[tr]
        col = P.TRACK_COLORS[tr]
        full = (b - a) > 20
        if full:
            right = min(b, t + 1.4)
            frac_done = right >= b
        else:
            r0 = a - 1.1
            if t < r0:
                continue
            frac = clamp((t - r0) / 0.7)
            right = a + (b - a) * frac
            frac_done = frac >= 1
            if not frac_done:
                cursors.append((tr, X(right), y))
        xa, xb = max(X(a), X0), min(X(right), X1)
        if xb - xa < 3:
            continue
        d.rounded_rectangle((xa, y + 5, xb, y + 31), 7, fill=col + (255,))
        f = font(15, 800)
        lab = label
        while lab and f.getlength(lab) > xb - xa - 14:
            lab = lab[:-1]
        if lab:
            d.text((xa + 8, y + 19), lab, font=f, fill=(18, 18, 24), anchor='lm')
    # camera keyframes
    yC = rows['CAMERA']
    d.line((X0, yC + 18, X1, yC + 18), fill=(40, 44, 52), width=2)
    for T in sorted(P.PUNCHES):
        if t >= T - 1.1 and X0 <= X(T) <= X1:
            x = X(T)
            d.polygon([(x, yC + 8), (x + 9, yC + 18), (x, yC + 28), (x - 9, yC + 18)], fill=(88, 150, 245))
            if t < T - 0.4:
                cursors.append(('CAMERA', x, yC))
    # mix waveform (drawn up to just ahead of the playhead)
    yM = rows['MIX'] + 18
    e = envelope()
    upto = min(P.DUR, t + 0.25)
    for xpix in range(X0, X1, 3):
        tt = ws + (xpix - X0) / (X1 - X0) * SPAN
        if tt > upto or tt < 0:
            continue
        v = e[min(len(e) - 1, int(tt * 100))]
        hgt = 2 + v * 16
        d.line((xpix, yM - hgt, xpix, yM + hgt), fill=(80, 210, 130), width=2)
    if t < 27.0:
        cursors.append(('MIX', X(upto), rows['MIX']))
    # cursors with name chips
    seen = set()
    for tr, x, y in cursors:
        if tr in seen or not (X0 - 5 <= x <= X1 + 5):
            continue
        seen.add(tr)
        col = P.TRACK_COLORS.get(tr, (88, 150, 245) if tr == 'CAMERA' else (80, 210, 130))
        im.alpha_composite(cursor_icon(col), (int(x) - 2, int(y) + 16))
        nm = chip(P.CURSOR_NAMES.get(tr, 'AI'), col + (255,), (15, 15, 20), 14)
        ny = int(y) + 22 if int(y) + 22 + nm.height < TLH - 8 else int(y) - 12
        if x + 30 + nm.width < TLW:
            im.alpha_composite(nm, (int(x) + 24, ny))
        else:
            im.alpha_composite(nm, (int(x) - nm.width - 6, ny))
    # playhead
    xp = X(t)
    d.line((xp, 66, xp, TLH - 14), fill=(255, 255, 255), width=3)
    d.polygon([(xp - 9, 62), (xp + 9, 62), (xp, 74)], fill=(255, 255, 255))
    return im


QUAD_DST = np.float32([[118, 1306], [962, 1306], [1068, 1760], [12, 1760]])
QUAD_SRC = np.float32([[0, 0], [TLW, 0], [TLW, TLH], [0, TLH]])
PERSP = cv2.getPerspectiveTransform(QUAD_SRC, QUAD_DST)


def timeline_warped(t):
    flat = np.asarray(timeline_flat(t)).astype(np.float32)
    flat[..., :3] *= flat[..., 3:4] / 255.0
    out = cv2.warpPerspective(flat, PERSP, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
    return out  # premultiplied RGBA float


# ---------------------------------------------------------------- frame
def compose(i, before_rgb, after_rgb):
    t = i / FPS
    img = static_layer().copy()
    # light streak in the glass under the timeline
    base = np.asarray(img).astype(np.float32)
    base[1680:1920, :, :3] += streak(t)
    img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8), 'RGBA')
    vm = video_mask()
    img.paste(Image.fromarray(before_rgb, 'RGB'), SRC_XY, vm)
    img.paste(Image.fromarray(after_rgb, 'RGB'), PRG_XY, vm)
    img.alpha_composite(chip('BEFORE', (40, 42, 48, 235), (225, 228, 235)), (SRC_XY[0] + 14, SRC_XY[1] + 14))
    img.alpha_composite(chip('AFTER', ORANGE + (255,), (255, 255, 255)), (PRG_XY[0] + 14, PRG_XY[1] + 14))
    d = ImageDraw.Draw(img)
    d.text((1012, 392), tc(t), font=mono(19), fill=DGREY, anchor='rs')
    # header status pill
    done = t >= 27.55
    if done:
        q = ease_out((t - 27.55) / 0.2)
        txt, col = '✓ edit complete', (80, 205, 120)
    else:
        txt, col = '● AI editing', ORANGE
    f = font(21, 650)
    tw = f.getlength(txt)
    x1 = 1026
    d.rounded_rectangle((x1 - tw - 30, 310, x1, 342), 9, fill=tuple(int(12 + c * 0.16) for c in col) + (255,), outline=col + (255,), width=2)
    if not done:
        pulse = 0.55 + 0.45 * math.sin(t * 6)
        d.text((x1 - 15, 327), txt[2:], font=f, fill=col, anchor='rm')
        d.ellipse((x1 - tw - 18, 321, x1 - tw - 8, 331), fill=tuple(int(c * pulse) for c in col))
    else:
        d.text((x1 - 15, 327), txt, font=f, fill=col, anchor='rm')
    # status pill under PROGRAM (slides up on change)
    cur = [s for s in P.STATUS if s[0] <= t + 1e-6][-1]
    st = status_img(cur[1], cur[2])
    if st.width > 470:
        st = st.resize((470, int(st.height * 470 / st.width)), Image.LANCZOS)
    k = ease_out((t - cur[0]) / 0.18)
    st = transform_layer(st, alpha=clamp(0.2 + 0.8 * k))
    paste_at(img, st, 1012 - st.width, int(1216 + (1 - k) * 10))
    # timeline
    tl = timeline_warped(t)
    out = np.asarray(img.convert('RGB')).astype(np.float32)
    a = tl[..., 3:4] / 255.0
    out = out * (1 - a) + tl[..., :3]
    return np.clip(out, 0, 255).astype(np.uint8)


def dec(path, start, n, vf, pix='rgb24'):
    return subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{start / FPS:.4f}', '-i', path, '-frames:v', str(n), '-vf', vf,
                             '-f', 'rawvideo', '-pix_fmt', pix, '-'], stdout=subprocess.PIPE)


BEFORE_VF = f'scale={VW}:{VH}:flags=lanczos,hue=s=0,eq=contrast=0.96:brightness=-0.02'
AFTER_VF = f'scale={VW}:{VH}:flags=lanczos'


def chunk(a, b, out):
    n = b - a
    db_ = dec(RAW, a, n, BEFORE_VF)
    da = dec(AFTER, a, n, AFTER_VF)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', out],
                           stdin=subprocess.PIPE)
    sz = VW * VH * 3
    for k in range(n):
        bb = db_.stdout.read(sz)
        ab = da.stdout.read(sz)
        if len(bb) < sz:
            bb = lb
        if len(ab) < sz:
            ab = la
        lb, la = bb, ab
        fr = compose(a + k, np.frombuffer(bb, np.uint8).reshape(VH, VW, 3), np.frombuffer(ab, np.uint8).reshape(VH, VW, 3))
        enc.stdin.write(fr.tobytes())
        if k % 60 == 0:
            print(f'ui {a}-{b}: {k}/{n}', flush=True)
    enc.stdin.close()
    enc.wait()


def stills(times):
    od = os.path.join(V2, 'stills')
    os.makedirs(od, exist_ok=True)
    for t in times:
        i = int(round(t * FPS))
        bb = dec(RAW, i, 1, BEFORE_VF).stdout.read()
        ab = dec(AFTER, i, 1, AFTER_VF).stdout.read()
        fr = compose(i, np.frombuffer(bb, np.uint8).reshape(VH, VW, 3), np.frombuffer(ab, np.uint8).reshape(VH, VW, 3))
        Image.fromarray(fr).save(os.path.join(od, f'ui_{t:05.2f}.png'))


if __name__ == '__main__':
    if sys.argv[1] == 'chunk':
        chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    else:
        stills([float(x) for x in sys.argv[2:]])
