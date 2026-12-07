"""Animated 5-slide Instagram carousel (1080x1350) for OM Foundation 'Srishti Sutra'.
A single gold 'sutra' (thread) runs seamlessly across all five slides."""
import subprocess, numpy as np, cv2, math, sys, importlib.util
from PIL import Image, ImageDraw, ImageFont
S = '/tmp/claude-0/s/717863909962/scratchpad/'
F = S + 'fonts/ttf/'
OUT = S + 'carousel/'
W, H, FPS, DUR = 1080, 1350, 30, 7.0
NF = int(DUR * FPS)
spec = importlib.util.spec_from_file_location('shots', S + 'shots.py'); sh = importlib.util.module_from_spec(spec); spec.loader.exec_module(sh)

CREAM = (246, 238, 226); GOLD = (239, 186, 112); GOLD_HI = (255, 222, 160); RED = (176, 30, 37)
ELEM = {  # colour, english, devanagari, message
    'earth': ((120, 190, 95), 'EARTH', 'धरती', 'Roots to stand on.'),
    'water': ((90, 165, 240), 'WATER', 'जल', 'Care that nourishes.'),
    'fire': ((250, 120, 45), 'FIRE', 'अग्नि', 'Courage to learn.'),
    'air': ((175, 215, 240), 'AIR', 'वायु', 'Freedom to become.'),
    'sky': ((140, 120, 255), 'SKY', 'आकाश', 'Dreams without limit.'),
}
ORDER = ['earth', 'water', 'fire', 'air', 'sky']

# ---------------------------------------------------------------- helpers
def font(n, s): return ImageFont.truetype(F + n, s, layout_engine=ImageFont.Layout.RAQM)
def text_img(txt, fnt, color, tracking=0, shadow=True):
    trk = tracking and all(ord(c) < 0x900 for c in txt)
    if trk:
        ws = [fnt.getlength(c) for c in txt]; tw = int(sum(ws) + tracking * (len(txt) - 1)) + 4
    else:
        tw = int(fnt.getlength(txt)) + 4
    a_, d_ = fnt.getmetrics(); pad = 26
    im = Image.new('RGBA', (tw + 2 * pad, a_ + d_ + 2 * pad), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if trk:
        x = pad
        for c, w in zip(txt, ws): d.text((x, pad), c, font=fnt, fill=color + (255,)); x += w + tracking
    else:
        d.text((pad, pad), txt, font=fnt, fill=color + (255,))
    a = np.array(im).astype(np.float32)
    if shadow:
        sha = cv2.GaussianBlur(a[..., 3], (0, 0), 7) * 0.6
        al = a[..., 3:] / 255
        out = np.zeros_like(a); out[..., :3] = a[..., :3]; out[..., 3] = np.maximum(a[..., 3], sha)
        out[..., :3] = np.where(al > 0, a[..., :3], 0)
        return out
    return a

def blend(fr, p, cx, cy, alpha=1.0, blur=0.0, scale=1.0, clip_bottom=None):
    if alpha <= 0.003: return
    if scale != 1.0: p = cv2.resize(p, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
    if blur > 0.4: p = cv2.GaussianBlur(p, (0, 0), blur)
    ph, pw = p.shape[:2]; x0, y0 = int(round(cx - pw / 2)), int(round(cy - ph / 2))
    fx0, fy0, fx1, fy1 = max(x0, 0), max(y0, 0), min(x0 + pw, W), min(y0 + ph, H)
    if clip_bottom is not None: fy1 = min(fy1, int(clip_bottom))
    if fx1 <= fx0 or fy1 <= fy0: return
    sub = p[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0]; a = sub[..., 3:] / 255 * alpha
    fr[fy0:fy1, fx0:fx1] = fr[fy0:fy1, fx0:fx1] * (1 - a) + sub[..., :3] * a

def sstep(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def eout(u, k=3): u = min(max(u, 0), 1); return 1 - (1 - u) ** k
def eback(u):  # ease-out-back (overshoot) for punchy pops
    u = min(max(u, 0), 1); c = 1.9; return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2
def env(t, t0, t1, fi=0.5, fo=0.4):
    if t < t0 or t > t1: return 0.0
    return sstep((t - t0) / fi if fi else 1) * sstep((t1 - t) / fo if fo else 1)

def reveal(fr, p, cx, cy, t, t0, dur=0.7, alpha=1.0, t_out=None):
    """Masked rise: text slides up from behind its own baseline."""
    u = eout((t - t0) / dur, 4)
    if u <= 0: return
    a = alpha
    if t_out is not None:
        v = sstep((t - t_out) / 0.35)
        if v >= 1: return
        a *= (1 - v); cy -= 40 * v
    ph = p.shape[0]
    base = cy + ph / 2 - 22
    blend(fr, p, cx, cy + (1 - u) * ph * 0.75, a, clip_bottom=base + 6)

class Word:
    """Big kinetic word: per-letter staggered rise with overshoot + light sweep."""
    def __init__(self, txt, fnt, color, tracking):
        self.L = []; x = 0
        for c in txt:
            w = fnt.getlength(c)
            if c != ' ': self.L.append((x + w / 2, text_img(c, fnt, color), text_img(c, fnt, GOLD_HI, shadow=False)))
            x += w + tracking
        self.w = x - tracking
    def draw(self, fr, cx, cy, t, t0, stagger=0.045, alpha=1.0, sweep_t=None, t_out=None):
        for k, (lx, p, phi) in enumerate(self.L):
            ts = t0 + k * stagger
            u = (t - ts) / 0.55
            if u <= 0: continue
            a = alpha * sstep(u * 1.6)
            yo = (1 - eback(u)) * 70
            if t_out is not None:
                v = sstep((t - t_out - k * 0.02) / 0.3); a *= (1 - v); yo -= 50 * v
            x = cx - self.w / 2 + lx
            blend(fr, p, x, cy + yo, a, blur=max(0, 6 * (1 - u * 2)))
            if sweep_t is not None:  # diagonal light sweep
                s = (t - sweep_t) * 1.6 - (lx / self.w)
                g = math.exp(-((s - 0.5) / 0.09) ** 2)
                if g > 0.02: blend(fr, phi, x, cy + yo, a * g * 0.9)

# ---------------------------------------------------------------- static assets
f_kick = font('Montserrat-Medium.ttf', 21)
f_small = font('Montserrat-Medium.ttf', 17)
f_num = font('Montserrat-Medium.ttf', 26)
f_big = font('Cinzel-SemiBold.ttf', 128)
f_title = font('Cinzel-SemiBold.ttf', 86)
f_deva = font('NotoSerifDeva-Medium.ttf', 44)
f_ital = font('Cormorant-MediumItalic.ttf', 58)
f_ital_m = font('Cormorant-MediumItalic.ttf', 46)
f_seal = font('Cinzel-SemiBold.ttf', 50)
f_seal_s = font('Cinzel-SemiBold.ttf', 40)
f_became = font('Cinzel-SemiBold.ttf', 70)

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
rr = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H * 0.42) / H) ** 2)
BG = np.zeros((H, W, 3), np.float32)
for c, (a, b) in enumerate(zip((40, 16, 14), (7, 4, 4))): BG[..., c] = b + (a - b) * np.clip(1 - rr * 1.7, 0, 1) ** 1.4
VIG = np.clip(1 - 0.55 * np.clip(np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) - 0.55, 0, None) ** 1.5, 0, 1)[..., None]
rng0 = np.random.default_rng(3)
GRAIN = [cv2.GaussianBlur(rng0.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 0.7) for _ in range(8)]

# Konark chakra line-art (gold), rotated per frame
CH = 1180
def make_chakra():
    im = Image.new('L', (CH, CH), 0); d = ImageDraw.Draw(im); c = CH / 2
    for r, w in [(560, 3), (535, 2), (420, 2), (130, 3), (95, 2), (40, 2)]:
        d.ellipse([c - r, c - r, c + r, c + r], outline=255, width=w)
    for k in range(24):
        a = 2 * math.pi * k / 24; w = 3 if k % 3 == 0 else 1
        d.line([c + 130 * math.cos(a), c + 130 * math.sin(a), c + 535 * math.cos(a), c + 535 * math.sin(a)], fill=255, width=w)
        ax, ay = c + 478 * math.cos(a + math.pi / 24), c + 478 * math.sin(a + math.pi / 24)
        d.ellipse([ax - 14, ay - 14, ax + 14, ay + 14], outline=255, width=2)
    for k in range(48):
        a = 2 * math.pi * k / 48
        d.line([c + 535 * math.cos(a), c + 535 * math.sin(a), c + 560 * math.cos(a), c + 560 * math.sin(a)], fill=255, width=2)
    return cv2.GaussianBlur(np.array(im).astype(np.float32) / 255, (0, 0), 0.8)
CHAKRA = make_chakra()

def arch_geom(x0, y0, x1, y1, ratio=0.55):
    w = x1 - x0; R = ratio * w; mid = (x0 + x1) / 2
    cxl, cxr = x0 + R, x1 - R
    apex_h = math.sqrt(R * R - (mid - cxl) ** 2); ys = y0 + apex_h
    # mask
    m = np.zeros((H, W), np.float32)
    inside_rect = (xx >= x0) & (xx <= x1) & (yy >= ys) & (yy <= y1)
    left = (xx >= x0) & (xx <= mid) & (yy < ys) & (((xx - cxl) ** 2 + (yy - ys) ** 2) <= R * R)
    right = (xx > mid) & (xx <= x1) & (yy < ys) & (((xx - cxr) ** 2 + (yy - ys) ** 2) <= R * R)
    m[inside_rect | left | right] = 1
    m = cv2.GaussianBlur(m, (0, 0), 1.2)
    # outline half path: bottom-left -> up -> apex
    pts = [(x0, y1), (x0, ys)]
    a_start = math.pi; a_end = math.pi + math.acos((cxl - mid) / R)
    for k in range(80):
        a = a_start + (a_end - a_start) * k / 79
        pts.append((cxl + R * math.cos(a), ys + R * math.sin(a)))
    pts = np.array(pts, np.float32)
    seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    return dict(mask=m, half=pts, seg=seg / seg[-1], mid=mid, x0=x0, y0=y0, x1=x1, y1=y1, ys=ys)

def draw_outline(layer, g, prog, off=0, thick=3):
    if prog <= 0: return
    pts = g['half'].copy(); mid = g['mid']
    if off:
        pts[:, 0] = np.where(pts[:, 0] < mid, pts[:, 0] - off, pts[:, 0]); pts[:, 1] = pts[:, 1] - np.where(pts[:, 1] < g['ys'], off, 0)
        pts[0, 1] += 0
    n = max(2, int(np.searchsorted(g['seg'], prog)) + 1)
    p = pts[:n]
    for side in (1, -1):
        q = p.copy()
        if side == -1: q[:, 0] = 2 * mid - q[:, 0]
        cv2.polylines(layer, [np.round(q * 4).astype(np.int32)], False, 1.0, thick, cv2.LINE_AA, shift=2)

# ---------------------------------------------------------------- footage
def footage(clip, src, n, cx, cy, zoom, aw, ah):
    """Yield graded portrait crops (aw x ah) from the HDR source with a slow push-in."""
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', f'{src:.3f}', '-i', S + f'raw/IMG_{clip}.MOV', '-t', f'{n / FPS + 0.3:.3f}',
                            '-vf', f'fps={FPS},{sh.TM}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    last = None
    for k in range(n):
        b = dec.stdout.read(1920 * 1080 * 3)
        fr = np.frombuffer(b, np.uint8).reshape(1080, 1920, 3) if len(b) == 1920 * 1080 * 3 else last
        last = fr
        z = zoom * (1 + 0.06 * k / n)
        ch = 1080 / z; s = ah / ch
        cxp = min(max(cx * 1920, ch * aw / ah / 2), 1920 - ch * aw / ah / 2); cyp = min(max(cy * 1080, ch / 2), 1080 - ch / 2)
        M = np.array([[s, 0, aw / 2 - s * cxp], [0, s, ah / 2 - s * cyp]], np.float32)
        img = cv2.warpAffine(fr, M, (aw, ah), flags=cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        yield img
    dec.stdout.close(); dec.kill()

def gradeit(img):  # reuse the film grade (LUT + sat); halation tuned for small frames
    out = np.empty_like(img)
    for c in range(3): out[..., c] = sh.LUT[img[..., c], c]
    hsv = cv2.cvtColor(out, cv2.COLOR_RGB2HSV).astype(np.float32); hsv[..., 1] = np.clip(hsv[..., 1] * 1.08, 0, 255)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
    lum = out.mean(-1); hi = np.clip((lum - 200) / 55, 0, 1)[..., None] * out
    glow = cv2.GaussianBlur(cv2.resize(hi, None, fx=0.25, fy=0.25), (0, 0), 6); glow = cv2.resize(glow, (out.shape[1], out.shape[0]))
    return np.clip(out + glow * np.array([1, .78, .6]) * 0.2, 0, 255).astype(np.uint8)

class Reel:
    """Sequence of footage segments with crossfades, for an arch of size aw x ah."""
    def __init__(self, segs, aw, ah):
        self.frames = []
        for (clip, src, t0, t1, cx, cy, zoom) in segs:
            n = int(round((t1 - t0) * FPS)) + 1
            self.frames.append((t0, t1, [gradeit(f) for f in footage(clip, src, n, cx, cy, zoom, aw, ah)]))
    def get(self, t):
        out = None
        for (t0, t1, fr) in self.frames:
            if t0 - 1e-6 <= t <= t1 + 1e-6:
                k = min(int(round((t - t0) * FPS)), len(fr) - 1); f = fr[k]
                out = f if out is None else out * 0 + f  # later segment wins inside overlap (handled below)
        # crossfade where two segments overlap
        act = [(t0, t1, fr) for (t0, t1, fr) in self.frames if t0 - 1e-6 <= t <= t1 + 1e-6]
        if len(act) == 2:
            (a0, a1, fa), (b0, b1, fb) = act
            w = sstep((t - b0) / max(a1 - b0, 1e-3))
            return fa[min(int(round((t - a0) * FPS)), len(fa) - 1)].astype(np.float32) * (1 - w) + fb[min(int(round((t - b0) * FPS)), len(fb) - 1)].astype(np.float32) * w
        return out.astype(np.float32)

# ---------------------------------------------------------------- particles
class Particles:
    def __init__(self, kind, color, n, seed):
        self.k, self.c = kind, np.array(color, np.float32); r = np.random.default_rng(seed); self.r = r
        self.p = r.uniform([0, 0], [W, H], (n, 2)); self.s = r.uniform(0.4, 1.0, n); self.ph = r.uniform(0, 6.28, n)
    def draw(self, layer, t, amt):
        if amt <= 0: return
        L = np.zeros((H // 2, W // 2), np.float32)
        for (x, y), s, ph in zip(self.p, self.s, self.ph):
            if self.k == 'fire':
                py = (y - t * 160 * s) % H; px = x + 25 * math.sin(t * 2 + ph); a = (0.5 + 0.5 * math.sin(t * 9 + ph)) * s; rad = 2.5 * s + 1
            elif self.k == 'earth':
                py = (y - t * 38 * s) % H; px = x + 18 * math.sin(t * 0.8 + ph); a = 0.55 * s; rad = 2.2 * s + 1
            elif self.k == 'water':
                py = (y + t * 120 * s) % H; px = x; a = 0.45 * s; rad = 1.8 * s + 0.8
                cv2.line(L, (int(px / 2), int(py / 2)), (int(px / 2), int((py - 22 * s) / 2)), a * 0.7, 1, cv2.LINE_AA)
            elif self.k == 'air':
                px = (x + t * 260 * s) % W; py = y + 20 * math.sin(t * 1.5 + ph); a = 0.35 * s
                cv2.line(L, (int(px / 2), int(py / 2)), (int((px - 70 * s) / 2), int(py / 2)), a, 1, cv2.LINE_AA); continue
            elif self.k == 'sky':
                px, py = x, y; a = max(0, math.sin(t * 2.2 * s + ph)) ** 6 * s; rad = 1.6 * s + 0.8
            else:  # gold dust
                py = (y - t * 22 * s) % H; px = x + 10 * math.sin(t * 0.7 + ph); a = 0.45 * s * (0.6 + 0.4 * math.sin(t * 3 + ph)); rad = 1.8 * s + 0.8
            cv2.circle(L, (int(px / 2), int(py / 2)), max(1, int(rad)), a, -1, cv2.LINE_AA)
        L = cv2.resize(L, (W, H)); g = cv2.GaussianBlur(L, (0, 0), 4)
        layer += (L * 140 + g * 260)[..., None] * (self.c / 255) * amt

# ---------------------------------------------------------------- shared chrome
EMB = np.array(Image.open(S + 'gfx/emblem.png')).astype(np.float32)
def emb(hh): return cv2.resize(EMB, (int(EMB.shape[1] * hh / EMB.shape[0]), hh), interpolation=cv2.INTER_AREA)
EMB_S, EMB_M = emb(44), emb(96)
K_OM = text_img('OM FOUNDATION', f_kick, CREAM, tracking=6)
K_SS = text_img('SRISHTI SUTRA', f_kick, GOLD, tracking=6)
COUNTER = {i: text_img(f'0{i}  /  05', f_num, GOLD, tracking=3) for i in range(1, 6)}
SWIPE = text_img('SWIPE', f_small, CREAM, tracking=6)

THREAD_Y = 1236
BEADS = {2: [(330, 'earth'), (750, 'water')], 3: [(330, 'fire'), (750, 'air')], 4: [(540, 'sky')]}
BEAD_LBL = {k: text_img(v[1], f_small, CREAM, tracking=5) for k, v in ELEM.items()}

def chrome(fr, t, idx, accent):
    a = env(t, 0.0 if idx == 1 else 0.15, 99, 0.5 if idx > 1 else 0.01, 0)
    blend(fr, EMB_S, 92, 92, a); blend(fr, K_OM, 92 + 30 + K_OM.shape[1] / 2 - 26, 92, a)
    blend(fr, COUNTER[idx], W - 80 - COUNTER[idx].shape[1] / 2 + 26, 92, a)
    w = int(eout((t - (0 if idx == 1 else 0.2)) / 1.2) * (W - 120)) if idx > 1 else W - 120
    if w > 0: fr[136:138, 60:60 + w] = fr[136:138, 60:60 + w] * 0.3 + np.array(GOLD) * 0.7 * a

def thread(fr, glow, t, idx):
    """The sutra: enters at the left edge (except slide 1), exits right edge (except slide 5)."""
    xs = 540 if idx == 1 else 0; xe = 540 if idx == 5 else W
    p = eout((t - (0.0 if idx == 1 else 0.1)) / (1.6 if idx in (1, 5) else 2.2), 2)
    if idx == 1: p = 1.0  # cover frame shows full composition
    xcur = xs + (xe - xs) * p
    if xcur > xs + 1:
        y = THREAD_Y
        fr[y - 1:y + 2, int(xs):int(xcur)] = fr[y - 1:y + 2, int(xs):int(xcur)] * 0.15 + np.array(GOLD) * 0.85
        glow[y - 1:y + 2, int(xs):int(xcur)] += np.array(GOLD) * 0.6
    # travelling spark loops toward the swipe direction
    if idx < 5:
        sp = xs + ((t * 260) % (xe - xs + 200)) - 100
        if xs <= sp <= xcur:
            cv2.circle(glow, (int(sp), THREAD_Y), 14, tuple(float(v) * 1.4 for v in GOLD_HI), -1, cv2.LINE_AA)
    # beads
    for k, (bx, el) in enumerate(BEADS.get(idx, [])):
        if xcur < bx: continue
        tb = (0.1 + 2.2 * (bx / W)) if idx > 1 else 0
        u = eback((t - tb) / 0.5); r = 17 * max(u, 0)
        if r < 1: continue
        col = ELEM[el][0]
        cv2.circle(glow, (bx, THREAD_Y), int(r * 2.6), tuple(float(c) * 0.55 for c in col), -1, cv2.LINE_AA)
        cv2.circle(fr, (bx, THREAD_Y), int(r), tuple(float(c) for c in GOLD), -1, cv2.LINE_AA)
        cv2.circle(fr, (bx, THREAD_Y), max(1, int(r * 0.62)), tuple(float(c) for c in col), -1, cv2.LINE_AA)
        blend(fr, BEAD_LBL[el], bx, THREAD_Y + 42, env(t, tb + 0.15, 99, 0.4, 0) * 0.85)
    if idx == 1:  # starting knot
        cv2.circle(fr, (540, THREAD_Y), 9, tuple(float(c) for c in GOLD), -1, cv2.LINE_AA)
        cv2.circle(glow, (540, THREAD_Y), 26, tuple(float(c) * 0.7 for c in GOLD), -1, cv2.LINE_AA)

def swipe_hint(fr, t, t0):
    a = env(t, t0, 99, 0.6, 0) * (0.65 + 0.35 * math.sin(t * 4))
    blend(fr, SWIPE, W - 150, 1300, a)
    off = 8 * math.sin(t * 4)
    for k in range(3):
        x = W - 92 + k * 13 + off
        pts = np.array([[x, 1292], [x + 8, 1300], [x, 1308]], np.int32)
        cv2.polylines(fr, [pts], False, tuple(float(c) * (a * (0.5 + 0.25 * k)) + 0 for c in GOLD), 2, cv2.LINE_AA)

def seal(fr, glow, t, t0, cx, cy, big, cap, col, rot_off=0):
    """Rotating gold seal with count-up number and circular caption."""
    u = eback((t - t0) / 0.7)
    if u <= 0: return
    R = int(118 * u)
    if R < 4: return
    cv2.circle(glow, (cx, cy), int(R * 1.08), tuple(float(c) * 0.28 for c in col), -1, cv2.LINE_AA)
    cv2.circle(fr, (cx, cy), R, (30, 12, 12), -1, cv2.LINE_AA)
    cv2.circle(fr, (cx, cy), R, tuple(float(c) for c in GOLD), 3, cv2.LINE_AA)
    cv2.circle(fr, (cx, cy), int(R * 0.74), tuple(float(c) * 0.8 for c in GOLD), 1, cv2.LINE_AA)
    # circular caption
    key = (cap, R)
    txt = (' ' + cap + '  ✦ ') * 2
    ang0 = rot_off + t * 0.5
    n = len(txt)
    for k, ch in enumerate(txt):
        if ch == ' ': continue
        a = ang0 + 2 * math.pi * k / n
        p = CIRC.get(ch)
        if p is None: continue
        rotp = cv2.warpAffine(p, cv2.getRotationMatrix2D((p.shape[1] / 2, p.shape[0] / 2), -math.degrees(a) - 90, 1.0), (p.shape[1], p.shape[0]), flags=cv2.INTER_LINEAR)
        blend(fr, rotp, cx + R * 0.87 * math.cos(a), cy + R * 0.87 * math.sin(a), min(1, u))
    # number (count-up)
    v = eout((t - t0 - 0.1) / 1.3)
    blend(fr, big(v), cx, cy - 4, min(1, u))

CIRC = {}
f_circ = font('Montserrat-Medium.ttf', 15)
for ch in set('ABCDEFGHIJKLMNOPQRSTUVWXYZ,+✦'):
    try: CIRC[ch] = text_img(ch, f_circ, GOLD_HI if ch == '✦' else CREAM, shadow=False)
    except Exception: pass
NUMC = {}
def numimg(s, f=f_seal):
    if (s, f) not in NUMC: NUMC[(s, f)] = text_img(s, f, GOLD)
    return NUMC[(s, f)]

def finish(fr, glow, n):
    out = fr + cv2.GaussianBlur(glow, (0, 0), 10) * 0.9 + glow * 0.25
    out *= VIG
    out += GRAIN[n % len(GRAIN)][..., None] * 4.5
    return np.clip(out, 0, 255).astype(np.uint8)

# ---------------------------------------------------------------- slides
ARCH = arch_geom(175, 200, 905, 1040)
ARCH5 = arch_geom(300, 170, 780, 760)
AW, AH = 730, 840; AW5, AH5 = 480, 590

def base_scene(t, n, g, reel, aw, ah, accent, chakra_y, part_list, arch_t0=0.0, full=False):
    fr = BG.copy(); glow = np.zeros_like(fr)
    # element-colour aura behind the arch
    acol = np.array(accent, np.float32)
    aura = np.clip(1 - np.sqrt(((xx - g['mid']) / 520) ** 2 + ((yy - (g['y0'] + g['y1']) / 2) / 600) ** 2), 0, 1) ** 2
    fr += aura[..., None] * acol * 0.30
    # rotating chakra
    a_ch = env(t, arch_t0, 99, 1.2, 0) if not full else 1
    if a_ch > 0:
        M = cv2.getRotationMatrix2D((CH / 2, CH / 2), t * 6, 1.0)
        ch = cv2.warpAffine(CHAKRA, M, (CH, CH))
        x0 = int(g['mid'] - CH / 2); y0 = int(chakra_y - CH / 2)
        sx0, sy0 = max(0, -x0), max(0, -y0); dx0, dy0 = max(0, x0), max(0, y0)
        w_ = min(CH - sx0, W - dx0); h_ = min(CH - sy0, H - dy0)
        fr[dy0:dy0 + h_, dx0:dx0 + w_] += ch[sy0:sy0 + h_, sx0:sx0 + w_, None] * np.array(GOLD) * 0.20 * a_ch
    for P, amt in part_list: P.draw(glow, t, amt)
    # footage through the arch with an upward wipe reveal
    wp = 1.0 if full else eout((t - arch_t0 - 0.25) / 1.1, 3)
    if wp > 0 and reel is not None:
        img = reel.get(t)
        x0, y0 = int(g['x0']), int(g['y0']); y1 = int(g['y1'])
        full_img = np.zeros((H, W, 3), np.float32)
        full_img[y1 - ah:y1, x0:x0 + aw] = img
        # darken lower part for type
        dk, gh = getattr(reel, 'dark', (0.72, 330))
        grad = np.clip((yy - (y1 - gh)) / gh, 0, 1)[..., None]
        full_img *= (1 - grad * dk)
        cut = y1 - wp * (y1 - y0 + 40)
        wipe = np.clip((yy - cut) / 60, 0, 1)
        m = (g['mask'] * wipe)[..., None]
        fr = fr * (1 - m) + full_img * m
    # outline draws on
    op = 1.0 if full else eout((t - arch_t0) / 1.4, 2)
    lay = np.zeros((H, W), np.float32)
    draw_outline(lay, g, op, 0, 3); draw_outline(lay, g, op, 16, 1)
    fr = fr * (1 - lay[..., None]) + lay[..., None] * np.array(GOLD)
    glow += lay[..., None] * np.array(GOLD) * 0.5
    return fr, glow

def make_slide(idx):
    import os; os.makedirs(OUT, exist_ok=True)
    rng = np.random.default_rng(idx)
    if idx == 1:
        reel = Reel([('6313', 34.9, 0, DUR, 0.45, 0.53, 1.55)], AW, AH)
        parts = [(Particles('dust', GOLD, 70, 11), 1.0), (Particles('fire', (250, 140, 60), 26, 12), 0.6)]
        title = Word('SRISHTI SUTRA', f_title, CREAM, 10)
        deva = text_img('सृष्टि सूत्र', f_deva, GOLD)
        q = text_img('What is a child made of?', f_ital, CREAM)
        sub = text_img('A JOURNEY THROUGH THE FIVE ELEMENTS OF LIFE', f_small, GOLD, tracking=4)
        kick = text_img('ANNUAL FUNCTION', f_kick, GOLD, tracking=8)
        def scene(t, n):
            fr, glow = base_scene(t, n, ARCH, reel, AW, AH, (230, 110, 50), 640, parts, full=True)
            chrome(fr, t, 1, GOLD)
            blend(fr, kick, 540, 832, 1.0)
            title.draw(fr, 540, 905, t + 5, 0, sweep_t=(t % 3.5) + 5 - 0.2)  # fully built from frame 0, sweeping shine
            blend(fr, deva, 540, 990, 1.0)
            blend(fr, q, 540, 1085, 1.0)
            blend(fr, sub, 540, 1150, 0.85)
            thread(fr, glow, t, 1); swipe_hint(fr, t, 0)
            return finish(fr, glow, n)
    elif idx in (2, 3):
        e1, e2 = ('earth', 'water') if idx == 2 else ('fire', 'air')
        segs = {'earth': ('6321', 49.5, 0.40, 0.50, 1.10), 'water': ('6321', 74.0, 0.50, 0.53, 1.18),
                'fire': ('6321', 98.5, 0.45, 0.52, 1.30), 'air': ('6321', 110.0, 0.40, 0.53, 1.18)}
        c1, s1, x1, y1_, z1 = segs[e1]; c2, s2, x2, y2_, z2 = segs[e2]
        reel = Reel([(c1, s1, 0, 3.8, x1, y1_, z1), (c2, s2, 3.4, DUR, x2, y2_, z2)], AW, AH)
        parts1 = Particles(e1, ELEM[e1][0], 60, 20 + idx); parts2 = Particles(e2, ELEM[e2][0], 60, 30 + idx)
        W1 = Word(ELEM[e1][1], f_big, CREAM, 14); W2 = Word(ELEM[e2][1], f_big, CREAM, 14)
        d1, d2 = text_img(ELEM[e1][2], f_deva, GOLD), text_img(ELEM[e2][2], f_deva, GOLD)
        m1, m2 = text_img(ELEM[e1][3], f_ital, CREAM), text_img(ELEM[e2][3], f_ital, CREAM)
        n1 = text_img(f'0{ORDER.index(e1)+1}', f_num, GOLD, tracking=3); n2 = text_img(f'0{ORDER.index(e2)+1}', f_num, GOLD, tracking=3)
        if idx == 2:
            big = lambda v: numimg(f'{1.5 * v:.1f}M+'); cap = 'NUTRITIOUS MEALS SERVED'
        else:
            big = lambda v: numimg(f'{int(round(1000 * v)):,}+', f_seal_s if v > 0.999 else f_seal_s); cap = 'CHILDREN EDUCATED'
        def scene(t, n):
            w = sstep((t - 3.4) / 0.6)
            col = tuple(np.array(ELEM[e1][0]) * (1 - w) + np.array(ELEM[e2][0]) * w)
            fr, glow = base_scene(t, n, ARCH, reel, AW, AH, col, 640, [(parts1, 1 - w), (parts2, w)])
            chrome(fr, t, idx, col)
            # element A
            reveal(fr, n1, 540, 845, t, 0.7, t_out=3.3)
            W1.draw(fr, 540, 935, t, 0.8, sweep_t=1.8, t_out=3.25)
            reveal(fr, d1, 540, 1035, t, 1.2, t_out=3.3)
            reveal(fr, m1, 540, 1115, t, 1.4, t_out=3.3)
            # element B
            reveal(fr, n2, 540, 845, t, 3.75)
            W2.draw(fr, 540, 935, t, 3.85, sweep_t=4.9)
            reveal(fr, d2, 540, 1035, t, 4.25)
            reveal(fr, m2, 540, 1115, t, 4.45)
            seal(fr, glow, t, 1.9, 880, 560, big, cap, col)
            thread(fr, glow, t, idx); swipe_hint(fr, t, 2.4)
            return finish(fr, glow, n)
    elif idx == 4:
        reel = Reel([('6321', 128.8, 0, 4.6, 0.47, 0.52, 1.18), ('6310', 8.6, 4.1, DUR, 0.50, 0.42, 1.45)], AW, AH)
        reel.dark = (0.90, 420)   # banner lettering in the choir shot would fight the SKY title
        parts = [(Particles('sky', (220, 210, 255), 110, 41), 1.0), (Particles('dust', GOLD, 40, 42), 0.6)]
        Wd = Word('SKY', f_big, CREAM, 18); d = text_img('आकाश', f_deva, GOLD); m = text_img('Dreams without limit.', f_ital, CREAM)
        nn = text_img('05', f_num, GOLD, tracking=3)
        big = lambda v: numimg(f'{int(round(250 * v))}+'); cap = 'ALUMNI IN DIGNIFIED JOBS'
        def scene(t, n):
            fr, glow = base_scene(t, n, ARCH, reel, AW, AH, ELEM['sky'][0], 640, parts)
            chrome(fr, t, 4, ELEM['sky'][0])
            reveal(fr, nn, 540, 845, t, 0.7)
            Wd.draw(fr, 540, 935, t, 0.8, stagger=0.09, sweep_t=2.0)
            reveal(fr, d, 540, 1035, t, 1.2); reveal(fr, m, 540, 1115, t, 1.45)
            seal(fr, glow, t, 2.2, 880, 560, big, cap, ELEM['sky'][0])
            thread(fr, glow, t, 4); swipe_hint(fr, t, 2.6)
            return finish(fr, glow, n)
    else:
        reel = Reel([('6444', 86.0, 0, DUR, 0.50, 0.50, 1.30)], AW5, AH5)
        parts = [(Particles('fire', GOLD_HI, 50, 51), 0.8), (Particles('dust', GOLD, 60, 52), 1.0)]
        l1 = text_img("They didn't just perform", f_ital_m, CREAM); l2 = text_img('the five elements.', f_ital_m, CREAM)
        became = Word('THEY BECAME THEM.', f_became, GOLD, 6)
        tag = text_img('Transforming lives. One child at a time.', font('Cormorant-MediumItalic.ttf', 38), CREAM)
        yrs = text_img('24 GLORIOUS YEARS  ·  OMFOUNDATION.IN', f_small, GOLD, tracking=4)
        cta = text_img('JOIN THE MOVEMENT', f_kick, CREAM, tracking=7)
        def scene(t, n):
            fr, glow = base_scene(t, n, ARCH5, reel, AW5, AH5, (240, 170, 90), 470, parts)
            chrome(fr, t, 5, GOLD)
            reveal(fr, l1, 540, 830, t, 0.9); reveal(fr, l2, 540, 885, t, 1.05)
            became.draw(fr, 540, 985, t, 1.6, stagger=0.035, sweep_t=3.0)
            # burst of sparks when 'THEY BECAME THEM.' lands
            if 2.0 < t < 3.6:
                u = (t - 2.0) / 1.6
                for k in range(40):
                    a = 2 * math.pi * k / 40 + k * 0.37; rad = 60 + 420 * eout(u) * (0.5 + 0.5 * ((k * 7) % 5) / 5)
                    px, py = 540 + rad * math.cos(a), 985 + 0.55 * rad * math.sin(a)
                    cv2.circle(glow, (int(px), int(py)), 3, tuple(float(c) * (1 - u) * 1.6 for c in GOLD_HI), -1, cv2.LINE_AA)
            yy_ = 1058
            wline = int(eout((t - 2.6) / 0.8) * 220)
            if wline > 0: fr[yy_:yy_ + 2, 540 - wline // 2:540 + wline // 2] = np.array(GOLD) * 0.85
            reveal(fr, tag, 540, 1100, t, 2.8); reveal(fr, yrs, 540, 1148, t, 3.1, alpha=0.85)
            thread(fr, glow, t, 5)
            # thread terminates in the emblem
            u = eback((t - 1.7) / 0.7)
            if u > 0.05:
                # soft gold halo kept behind a dark seat, so the emblem keeps its true brand red
                cv2.circle(glow, (540, THREAD_Y), int(58 * u), tuple(float(c) * 0.22 for c in GOLD), -1, cv2.LINE_AA)
                seat = np.zeros((H, W), np.float32); cv2.circle(seat, (540, THREAD_Y), int(49 * min(u, 1)), 1.0, -1, cv2.LINE_AA)
                seat = cv2.GaussianBlur(seat, (0, 0), 6); fr *= (1 - seat[..., None] * 0.75)
                ring = np.zeros((H, W), np.float32); cv2.circle(ring, (540, THREAD_Y), int(49 * min(u, 1)), 1.0, 2, cv2.LINE_AA)
                fr = fr * (1 - ring[..., None] * 0.9) + ring[..., None] * np.array(GOLD) * 0.9
                blend(fr, EMB_M, 540, THREAD_Y - 2, min(1, u), scale=0.52 + 0.26 * min(u, 1.1))
            # CTA pill
            a = env(t, 3.4, 99, 0.6, 0)
            if a > 0:
                pw, ph = cta.shape[1] + 90, 58; x0, y0 = 540 - pw // 2, 1312 - ph // 2
                lay = np.zeros((H, W), np.float32)
                cv2.line(lay, (x0 + 29, y0), (x0 + pw - 29, y0), 1.0, 2, cv2.LINE_AA)
                cv2.line(lay, (x0 + 29, y0 + ph), (x0 + pw - 29, y0 + ph), 1.0, 2, cv2.LINE_AA)
                cv2.ellipse(lay, (x0 + 29, y0 + 29), (29, 29), 0, 90, 270, 1.0, 2, cv2.LINE_AA)
                cv2.ellipse(lay, (x0 + pw - 29, y0 + 29), (29, 29), 0, -90, 90, 1.0, 2, cv2.LINE_AA)
                lay[y0 + 2:y0 + ph - 1, x0 + 29:x0 + pw - 29][lay[y0 + 2:y0 + ph - 1, x0 + 29:x0 + pw - 29] == 0] = 0
                fr = fr * (1 - lay[..., None] * a) + lay[..., None] * np.array(GOLD) * a
                pulse = 0.5 + 0.5 * math.sin(t * 3.5)
                glow += lay[..., None] * np.array(GOLD) * 0.4 * a * pulse
                blend(fr, cta, 540, 1313, a)
            return finish(fr, glow, n)
    return scene

AUDIO = {1: (8.6, 'afade=t=in:d=0.25,afade=t=out:st=6.2:d=0.8'), 2: (15.35, 'afade=t=in:d=0.05,afade=t=out:st=6.2:d=0.8'),
         3: (27.35, 'afade=t=in:d=0.2,afade=t=out:st=6.2:d=0.8'), 4: (39.35, 'afade=t=in:d=0.2,afade=t=out:st=6.2:d=0.8'),
         5: (66.35, 'afade=t=in:d=0.05,afade=t=out:st=6.0:d=1.0')}

def render(idx, stills=None):
    scene = make_slide(idx)
    if stills:
        for ts in stills:
            Image.fromarray(scene(ts, int(ts * FPS))).save(OUT + f'still_{idx}_{ts:.1f}.jpg', quality=92)
        return
    a0, af = AUDIO[idx]
    out = OUT + f'OM_Srishti_Sutra_Carousel_{idx}of5.mp4'
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-ss', str(a0), '-t', str(DUR), '-i', S + 'audio/score.mp3',
                            '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-af', af + ',loudnorm=I=-14:TP=-1.5',
                            '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-profile:v', 'high',
                            '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
                            '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-shortest', out], stdin=subprocess.PIPE)
    for n in range(NF):
        enc.stdin.write(scene(n / FPS, n).tobytes())
    enc.stdin.close(); enc.wait()
    Image.fromarray(scene(DUR - 0.05, NF - 1)).save(OUT + f'cover_{idx}of5.png')
    print('wrote', out, flush=True)

if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == 'still':
        idx = int(args[1]); render(idx, [float(x) for x in args[2:]])
    else:
        from concurrent.futures import ProcessPoolExecutor
        sel = [int(a) for a in args] or [1, 2, 3, 4, 5]
        with ProcessPoolExecutor(3) as ex: list(ex.map(render, sel))
