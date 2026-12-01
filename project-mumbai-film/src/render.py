"""Render the film: python render.py [--stills t1,t2,...] [--from F --to F] [--jobs N]"""
import sys, os, math, argparse, subprocess, functools
import numpy as np, cv2
from PIL import Image
import engine as E
import timeline as T
from engine import W, H, FPS

LOGO_RED = np.load(os.path.join(E.CACHE, 'logo_red.npy')).astype(np.float32)
LOGO_DARK = np.load(os.path.join(E.CACHE, 'logo_dark.npy')).astype(np.float32)

# ------------------------------------------------------------------ shot renderers
@functools.lru_cache(maxsize=6)
def plate(path, key, crop):
    return E.load_plate(path, key, crop, max_w=2600)

@functools.lru_cache(maxsize=4)
def clip(src, start, dur, speed):
    return E.load_clip(src, start, dur, speed)

@functools.lru_cache(maxsize=40)
def tile_img(path, key, crop, tw, th):
    img, _ = plate(path, key, crop)
    ih, iw = img.shape[:2]
    s = max(tw / iw, th / ih)
    r = cv2.resize(img, (int(math.ceil(iw * s)), int(math.ceil(ih * s))), interpolation=cv2.INTER_AREA)
    y0, x0 = (r.shape[0] - th) // 2, (r.shape[1] - tw) // 2
    return np.ascontiguousarray(r[y0:y0 + th, x0:x0 + tw])

def window(i):
    s = T.S[i]
    nxt = T.S[i + 1]['xin'] if i + 1 < len(T.S) else 0
    return s['t0'], s['t1'] + nxt

def render_shot(i, t):
    s = T.S[i]
    a, b = window(i)
    p = (t - a) / (b - a)
    k = s['kind']
    if k == 'plate':
        src = s['src']
        img, dep = plate(src['path'], src['key'], src['crop'])
        f = E.render_plate(img, dep, p, s['cam'])
        if s.get('blur'):
            sm = cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
            sm = cv2.GaussianBlur(sm, (0, 0), s['blur'] / 4 * 2)
            f = cv2.resize(sm, (W, H), interpolation=cv2.INTER_LINEAR)
    elif k == 'clip':
        fr = clip(s['src'], s['start'], b - a + 0.1, s.get('speed', 1.0))
        f = E.render_clip(fr, p, t - a, s['cam'])
    elif k == 'mosaic':
        f = render_mosaic(s, t - a, p)
    elif k == 'black':
        return np.zeros((H, W, 3), np.float32)
    elif k == 'endcard':
        return render_endcard(t)
    elif k == 'credit':
        return render_credit(t)
    if s.get('grade'): f = E.grade(f, s['grade'])
    if s.get('scrim'): f = scrim(f)
    if s.get('fade_in'):
        fa, fb = s['fade_in']; f = f * E.ease_in_out_sine(E.ramp(t, fa, fb))
    if s.get('fade_out'):
        fa, fb = s['fade_out']; f = f * (1 - E.ease_in_out_sine(E.ramp(t, fa, fb)))
    return f

_scrim = None
def scrim(f):
    global _scrim
    if _scrim is None:
        y = np.linspace(0, 1, H, dtype=np.float32)
        a = np.clip((y - 0.5) / 0.5, 0, 1) ** 1.6 * 0.62
        top = np.clip((0.16 - y) / 0.16, 0, 1) ** 2 * 0.25
        _scrim = (1 - a - top)[:, None, None]
    return f * _scrim

def render_mosaic(s, lt, p):
    tiles = s['tiles']
    cols, rows, gap = 6, 4, 10
    canvas_w, canvas_h = int(W * 1.18), int(H * 1.18)
    tw = (canvas_w - gap * (cols + 1)) // cols
    th = (canvas_h - gap * (rows + 1)) // rows
    can = np.zeros((canvas_h, canvas_w, 3), np.float32) + 0.02
    cxm, cym = (cols - 1) / 2, (rows - 1) / 2
    for idx in range(cols * rows):
        c, r = idx % cols, idx // cols
        src = tiles[idx % len(tiles)]
        dist = math.hypot(c - cxm, (r - cym) * 1.2)
        tp = E.ease_out_expo(E.ramp(lt, dist * 0.09, dist * 0.09 + 0.7))
        if tp <= 0: continue
        img = tile_img(src['path'], src['key'], src['crop'], tw, th)
        x = gap + c * (tw + gap); y = gap + r * (th + gap)
        sc = 1.12 - 0.12 * tp
        if abs(sc - 1) > 0.002:
            M = cv2.getRotationMatrix2D((tw / 2, th / 2), 0, sc)
            img = cv2.warpAffine(img, M, (tw, th), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        can[y:y + th, x:x + tw] = can[y:y + th, x:x + tw] * (1 - tp) + img * tp
    z = 1.0 + 0.10 * (1 - E.ease_out_cubic(p))     # slow pull back
    sc = z * W / canvas_w
    M = np.float32([[sc, 0, W / 2 - sc * canvas_w / 2], [0, sc, H / 2 - sc * canvas_h / 2]])
    f = cv2.warpAffine(can, M, (W, H), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR)
    # darken toward centre for the title
    gu, gv = E._out_grid()
    r = np.sqrt(gu ** 2 + (gv * 1.6) ** 2)
    f = f * (0.38 + 0.4 * np.clip(r / 0.6, 0, 1))[..., None]
    return f

LOGO_W = 980
def render_endcard(t):
    bg = np.empty((H, W, 3), np.float32); bg[:] = E.WHITE
    t0 = 86.40
    sc = LOGO_W / LOGO_RED.shape[1]
    lw, lh = LOGO_W, int(LOGO_RED.shape[0] * sc)
    red = cv2.resize(LOGO_RED, (lw, lh), interpolation=cv2.INTER_AREA)
    dark = cv2.resize(LOGO_DARK, (lw, lh), interpolation=cv2.INTER_AREA)
    x0, y0 = (W - lw) // 2, 330
    split_x = int(300 * sc)   # mark | rule
    split_y = int(262 * sc)                                       # wordmark | tagline
    # gentle global drift
    drift = (t - t0) * 6
    y0 = int(y0 - drift)
    # mark: rise+fade
    pm = E.ease_out_expo(E.ramp(t, t0 + 0.45, t0 + 1.5))
    mark = red.copy(); mark[:, split_x:] = 0
    E.blit(bg, mark, x0, y0 + (1 - pm) * 26, E.RED * 0 + np.array([0.85, 0.14, 0.11], np.float32), pm)
    # rule: wipe
    pr = E.ease_in_out_cubic(E.ramp(t, t0 + 0.8, t0 + 1.7))
    rule = red.copy(); rule[:, :split_x] = 0
    cut = int(split_x + (lw - split_x) * pr); rule[:, cut:] = 0
    E.blit(bg, rule, x0, y0, np.array([0.85, 0.14, 0.11], np.float32), 1.0 if pr > 0 else 0)
    # wordmark: masked rise
    pw = E.ease_out_expo(E.ramp(t, t0 + 0.75, t0 + 1.8))
    wm = dark.copy(); wm[split_y:] = 0
    shift = int((1 - pw) * 70)
    if pw > 0:
        wm2 = np.zeros_like(wm); wm2[shift:] = wm[:lh - shift] if shift else wm
        wm2[split_y - 10:] = 0
        E.blit(bg, wm2, x0, y0, E.INK, min(1, pw * 1.5))
    # tagline
    pt = E.ease_out_cubic(E.ramp(t, t0 + 1.5, t0 + 2.4))
    tg = dark.copy(); tg[:split_y] = 0
    E.blit(bg, tg, x0, y0 + (1 - pt) * 12, E.INK, pt)
    # hindi line + url (sans)
    by = y0 + lh + 120
    E.draw_line(bg, t, 'Mumbai Ke Liye Kuchh Bhi Karega', 960, by, fname='InterDisplay-Medium', size=40,
                color=E.INK, t_in=88.85, t_out=99, align='center', tracking=0.0, stagger=0.05)
    E.draw_label(bg, t, 'projectmumbai.org', 960, by + 64, t_in=89.6, t_out=99, color=np.array([0.35, 0.34, 0.33], np.float32), size=18, align='center', bar=False, opacity=1)
    # fade in from previous handled by xin; fade to black at end
    fb = E.ease_in_out_sine(E.ramp(t, 92.45, 93.1))
    return bg * (1 - fb)

def render_credit(t):
    f = np.zeros((H, W, 3), np.float32)
    E.draw_label(f, t, 'Presented by', 960, 500, t_in=93.45, t_out=95.75, size=18, color=np.array([0.6, 0.6, 0.6], np.float32), bar=False, align='center', opacity=1)
    E.draw_line(f, t, 'Attention Labs', 960, 600, fname='InterDisplay-SemiBold', size=78, color=E.WHITE,
                t_in=93.7, t_out=95.75, align='center', tracking=-0.015, stagger=0.08, exit_dur=0.5)
    return f

# ------------------------------------------------------------------ overlays
def draw_overlays(f, t):
    for kind, a in T.O:
        if t < a['t_in'] - 0.05 or t > a['t_out'] + 0.8: continue
        if kind == 'dim':
            k = E.ease_in_out_sine(E.ramp(t, a['t_in'], a['t_in'] + 0.45)) * (1 - E.ease_in_out_sine(E.ramp(t, a['t_out'], a['t_out'] + 0.45)))
            if k > 0:
                gu, gv = E._out_grid()
                if not hasattr(draw_overlays, 'rad'):
                    draw_overlays.rad = (1 - 0.35 * np.clip(np.sqrt(gu ** 2 + (gv * 1.4) ** 2) / 0.6, 0, 1))[..., None].astype(np.float32)
                f *= (1 - a['amt'] * k * draw_overlays.rad)
            continue
        if kind == 'line':
            kw = {k: v for k, v in a.items() if k not in ('text', 'x', 'baseline')}
            E.draw_line(f, t, a['text'], a['x'], a['baseline'], **kw)
        elif kind == 'label':
            kw = {k: v for k, v in a.items() if k not in ('text', 'x', 'y')}
            E.draw_label(f, t, a['text'], a['x'], a['y'], **kw)
        elif kind == 'stat':
            E.draw_label(f, t, a['eyebrow'], T.LX, 790, t_in=a['t_in'], t_out=a['t_out'])
            E.draw_line(f, t, a['big'], T.LX, 900, fname='InterDisplay-Bold', size=108, t_in=a['t_in'] + 0.05, t_out=a['t_out'])
            E.draw_line(f, t, a['caption'], T.LX, 952, fname='Inter-Regular', size=28, tracking=0, stagger=0.025,
                        t_in=a['t_in'] + 0.3, t_out=a['t_out'], opacity=0.86)
        elif kind == 'counter':
            draw_counter(f, t, a)
        elif kind == 'row':
            draw_row(f, t, a)

def draw_counter(f, t, a):
    t_in, t_out = a['t_in'], a['t_out']
    p = E.ease_out_cubic(E.ramp(t, t_in, t_in + 0.5)); ex = E.ease_in_cubic(E.ramp(t, t_out, t_out + 0.4))
    op = p * (1 - ex)
    if op <= 0: return
    r = E.ease_out_expo(E.ramp(t, *a['t_roll']) ** 0.9)
    val = a['value'] * r
    # round to a "nice" roll so digits don't flicker illegibly at the end
    txt = E.fmt_indian(round(val / 1000) * 1000 if r < 1 else a['value'])
    size = 196
    spr, asc, adv = E.text_sprite(txt, 'InterDisplay-Bold', size, -0.02, ('tnum',))
    plus, pasc, padv = E.text_sprite('+', 'InterDisplay-Bold', size, 0)
    total = adv + padv + 10
    x = 960 - total / 2
    base = 590
    dy = (1 - p) * 40 - ex * 30
    E.blit(f, spr, x - 4, base - asc - 4 + dy, E.WHITE, op)
    E.blit(f, plus, x + adv + 10 - 4, base - pasc - 4 + dy, E.RED, op * E.ease_out_cubic(E.ramp(t, a['t_roll'][1] - 0.3, a['t_roll'][1] + 0.2)))
    # thin red rule + label
    pl = E.ease_out_expo(E.ramp(t, a['label_in'], a['label_in'] + 0.8))
    rw = 120 * pl
    E.rect(f, 960 - rw / 2, base + 52, 960 + rw / 2, base + 55, E.RED, op)
    E.draw_label(f, t, a['label'], 960, base + 112, t_in=a['label_in'], t_out=t_out, size=22, bar=False, align='center', opacity=1)

def draw_row(f, t, a):
    xs = [480, 960, 1440]
    E.draw_label(f, t, a['eyebrow'], 960, 400, t_in=a['t_in'], t_out=a['t_out'], size=18, bar=False, align='center', opacity=0.8)
    for i, ((big, lab), x) in enumerate(zip(a['items'], xs)):
        ti = a['t_in'] + i * 0.12
        E.draw_line(f, t, big, x, 600, fname='InterDisplay-Bold', size=140, align='center', t_in=ti, t_out=a['t_out'], tracking=-0.02)
        E.draw_label(f, t, lab, x, 668, t_in=ti + 0.15, t_out=a['t_out'], size=20, bar=False, align='center', opacity=1)
    # dividers
    p = E.ease_out_expo(E.ramp(t, a['t_in'] + 0.2, a['t_in'] + 0.9)) * (1 - E.ease_in_cubic(E.ramp(t, a['t_out'], a['t_out'] + 0.4)))
    for x in (720, 1200):
        E.rect(f, x, 600 - 110 * p, x + 1.5, 600 + 30 * p, E.WHITE, 0.35 * p)

# ------------------------------------------------------------------ frame
def letterbox_amount(t):
    if t < T.TURN: return 1.0
    return 1 - E.ease_out_expo(E.ramp(t, T.TURN, T.TURN + 0.7))

def frame_at(fi):
    t = fi / FPS
    idx = [i for i, s in enumerate(T.S) if window(i)[0] <= t < window(i)[1]]
    if not idx: idx = [len(T.S) - 1]
    cur = idx[-1]
    f = render_shot(cur, t)
    s = T.S[cur]
    if s['xin'] > 0 and t < s['t0'] + s['xin'] and cur > 0:
        prev = render_shot(cur - 1, t)
        k = E.ease_in_out_sine((t - s['t0']) / s['xin'])
        f = prev * (1 - k) + f * k
    kind = s['kind']
    photographic = kind in ('plate', 'clip', 'mosaic')
    if photographic or (kind == 'endcard' and t < s['t0'] + s['xin']):
        for (lt, d, st) in T.LIGHT_LEAKS:
            f = E.light_leak(f, t, lt, d, st)
        f = E.filmic(f)
        f = E.halation(f, 0.12)
        f = E.vignette(f, 0.30)
    draw_overlays(f, t)
    f = E.grain(f, fi, 0.016 if kind != 'endcard' else 0.008)
    f = E.letterbox(f, letterbox_amount(t))
    return (np.clip(f, 0, 1) * 255 + 0.5).astype(np.uint8)

# ------------------------------------------------------------------ main
def render_range(args):
    a, b, out = args
    cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
           '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '13', '-tune', 'film', '-pix_fmt', 'yuv420p',
           '-x264-params', 'keyint=48', out]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(a, b):
        pr.stdin.write(frame_at(fi).tobytes())
        if (fi - a) % 48 == 0: print(f'[{a}-{b}] {fi}', flush=True)
    pr.stdin.close(); pr.wait()
    return out

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--stills', default=None)
    ap.add_argument('--out', default=os.path.join(T.SCR, 'film', 'build'))
    ap.add_argument('--jobs', type=int, default=4)
    ap.add_argument('--from_t', type=float, default=0); ap.add_argument('--to_t', type=float, default=T.END)
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    if args.stills:
        for ts in args.stills.split(','):
            fi = int(round(float(ts) * FPS))
            Image.fromarray(frame_at(fi)).save(os.path.join(args.out, f'still_{float(ts):06.2f}.jpg'), quality=90)
            print('still', ts, flush=True)
        sys.exit()
    from multiprocessing import Pool
    F0, F1 = int(args.from_t * FPS), int(round(args.to_t * FPS))
    n = args.jobs * 3
    bounds = [F0 + (F1 - F0) * i // n for i in range(n + 1)]
    jobs = [(bounds[i], bounds[i + 1], os.path.join(args.out, f'seg_{i:02d}.mp4')) for i in range(n)]
    with Pool(args.jobs) as pool:
        outs = pool.map(render_range, jobs, chunksize=1)
    with open(os.path.join(args.out, 'segs.txt'), 'w') as fh:
        for o in outs: fh.write(f"file '{o}'\n")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', os.path.join(args.out, 'segs.txt'),
                    '-c', 'copy', os.path.join(args.out, 'picture.mp4')], check=True)
    print('done picture')
