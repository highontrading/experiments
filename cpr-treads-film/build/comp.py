import subprocess, sys, math, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from timeline import SHOTS, FPS, starts

W, H = 1920, 1080
BAR = 103                       # 2.2:1 letterbox inside 16:9
STARTS, TOTAL = starts()
NF = int(round(TOTAL * FPS))
F = "fonts/"
FONT = {
    "cinzel": F + "f1.ttf", "cinzel_sb": F + "f2.ttf",
    "corm_it": F + "f3.ttf", "corm": F + "f4.ttf", "corm_md": F + "f5.ttf",
    "inter_l": F + "f6.ttf", "inter_m": F + "f7.ttf",
}
_fc = {}
def font(name, size):
    k = (name, size)
    if k not in _fc: _fc[k] = ImageFont.truetype(FONT[name], size)
    return _fc[k]

def ease(x):  # easeInOutCubic
    x = min(max(x, 0), 1)
    return 4*x*x*x if x < .5 else 1 - (-2*x+2)**3/2
def eout(x):
    x = min(max(x, 0), 1); return 1 - (1-x)**3

# ---------- text rendering ----------
_tc = {}
def render_text(text, fname, size, track, color=(255, 255, 255), shadow=True):
    key = (text, fname, size, round(track, 1), color, shadow)
    if key in _tc: return _tc[key]
    f = font(fname, size)
    asc, desc = f.getmetrics()
    widths = [f.getlength(c) for c in text]
    tw = int(sum(widths) + track * (len(text) - 1)) + 2
    pad = 40
    im = Image.new("RGBA", (tw + 2*pad, asc + desc + 2*pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    x = pad
    for c, w in zip(text, widths):
        d.text((x, pad), c, font=f, fill=color + (255,))
        x += w + track
    if shadow:
        a = im.split()[3]
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
        sh.putalpha(a.filter(ImageFilter.GaussianBlur(size / 6)).point(lambda v: int(v * 0.55)))
        sh = Image.composite(Image.new("RGBA", im.size, (0, 0, 0, 255)), sh, sh)
        sh.putalpha(a.filter(ImageFilter.GaussianBlur(size / 6)).point(lambda v: int(v * 0.5)))
        im = Image.alpha_composite(sh, im)
    arr = np.asarray(im).astype(np.float32) / 255.0
    if len(_tc) > 400: _tc.clear()
    _tc[key] = (arr, tw, pad, asc)
    return _tc[key]

def text_width(text, fname, size, track):
    f = font(fname, size)
    return sum(f.getlength(c) for c in text) + track * (len(text) - 1)

def blit(frame, arr, x, y, alpha):
    """frame float32 HxWx3 0..1; arr RGBA float; (x,y) top-left; alpha multiplier"""
    if alpha <= 0.002: return
    h, w = arr.shape[:2]
    x0, y0 = int(round(x)), int(round(y))
    fx0, fy0 = max(x0, 0), max(y0, 0)
    fx1, fy1 = min(x0 + w, W), min(y0 + h, H)
    if fx1 <= fx0 or fy1 <= fy0: return
    sub = arr[fy0 - y0:fy1 - y0, fx0 - x0:fx1 - x0]
    a = sub[..., 3:4] * alpha
    reg = frame[fy0:fy1, fx0:fx1]
    reg[:] = reg * (1 - a) + sub[..., :3] * a

# ---------- supers ----------
# each: text, font, size, track0, track1, x, y(center of cap line), t_in, t_out, align, fade, rise
S = []
def sup(text, fn, size, t_in, t_out, x=960, y=540, tr=(4, 8), align="c", fade=0.7, rise=16, color=(255, 255, 255)):
    S.append(dict(text=text, fn=fn, size=size, tr=tr, x=x, y=y, t0=t_in, t1=t_out, al=align, fade=fade, rise=rise, col=color))

# 1. hook
sup("Where does a river belong?", "corm_it", 66, 0.9, 3.9, tr=(1, 3), fade=0.8)
# 2. rivers named across South Asia (L2 @17.8)
names = [("INDUS", 19.8), ("GANGA", 20.7), ("BRAHMAPUTRA", 21.8), ("KAVERI", 23.4)]
gap = 90
ws = [text_width(n, "cinzel", 34, 10) for n, _ in names]
tot = sum(ws) + gap * (len(names) - 1)
x = 960 - tot / 2
for (n, t), w in zip(names, ws):
    sup(n, "cinzel", 34, t, 26.2, x=x + w / 2, y=830, tr=(10, 12), fade=0.6, rise=10)
    x += w + gap
for i in range(3):
    xa = 960 - tot / 2 + sum(ws[:i + 1]) + gap * i + gap / 2
    sup("·", "cinzel", 34, names[i + 1][1], 26.2, x=xa, y=830, tr=(0, 0), fade=0.6, rise=10, color=(200, 220, 230))
# 3. questions (L5 @40.6)
sup("Who decides?", "corm_it", 76, 40.7, 42.0, tr=(1, 2), fade=0.35, rise=10)
sup("Who shares?", "corm_it", 76, 42.1, 43.5, tr=(1, 2), fade=0.35, rise=10)
sup("Who carries the weight?", "corm_it", 76, 43.6, 48.2, tr=(1, 3), fade=0.45, rise=10)
# 4. CPR / TREADS (L6 @52.8)
sup("CENTRE FOR POLICY RESEARCH", "inter_m", 24, 53.0, 55.0, tr=(12, 16), fade=0.5, rise=8)
sup("TREADS", "cinzel_sb", 128, 55.2, 61.9, y=495, tr=(28, 46), fade=0.9, rise=14)
sup("Transboundary Rivers, Ecologies & Development Studies", "corm_it", 42, 56.0, 61.9, y=610, tr=(1, 2), fade=0.9, rise=10, color=(225, 235, 240))
# 5. focus areas (L7 @64.6)
items = [("01", "Inter-state river conflicts & cooperation", 65.0),
         ("02", "Water federalism", 68.4),
         ("03", "Urban water security", 69.4)]
for k, (num, txt, t) in enumerate(items):
    y = 690 + k * 68
    sup(num, "inter_m", 20, t, 71.9, x=150, y=y + 4, tr=(3, 3), align="l", fade=0.5, rise=0, color=(160, 205, 215))
    sup(txt, "corm_md", 44, t, 71.9, x=205, y=y, tr=(0.5, 1), align="l", fade=0.6, rise=0)
# 6. evidence / dialogue / governance (L8 @72.0)
names2 = [("EVIDENCE", 72.45), ("DIALOGUE", 73.8), ("GOVERNANCE", 77.6)]
ws2 = [text_width(n, "cinzel", 30, 10) for n, _ in names2]
tot2 = sum(ws2) + gap * 2
x = 960 - tot2 / 2
for (n, t), w in zip(names2, ws2):
    sup(n, "cinzel", 30, t, 80.2, x=x + w / 2, y=830, tr=(10, 12), fade=0.6, rise=10)
    x += w + gap
for i in range(2):
    xa = 960 - tot2 / 2 + sum(ws2[:i + 1]) + gap * i + gap / 2
    sup("·", "cinzel", 30, names2[i + 1][1], 80.2, x=xa, y=830, tr=(0, 0), fade=0.6, rise=10, color=(200, 220, 230))
# 7. closing line (L9 @82.9)
sup("Rivers know no borders.", "corm_it", 70, 83.0, 87.2, y=495, tr=(1, 2.5), fade=0.8, rise=12)
sup("Neither should understanding.", "corm_it", 70, 84.9, 87.2, y=585, tr=(1, 2.5), fade=0.8, rise=12)
# 8. end card
sup("TREADS", "cinzel_sb", 112, 88.2, 99, y=455, tr=(36, 44), fade=1.0, rise=12)
sup("Transboundary Rivers, Ecologies & Development Studies", "corm_it", 40, 89.0, 99, y=575, tr=(1, 1.5), fade=0.9, rise=8, color=(225, 235, 240))
sup("CENTRE FOR POLICY RESEARCH", "inter_m", 21, 89.6, 99, y=665, tr=(10, 12), fade=0.8, rise=6, color=(185, 215, 225))
sup("cprindia.org", "inter_l", 19, 90.0, 99, y=705, tr=(3, 4), fade=0.8, rise=6, color=(165, 185, 195))
RULE = (88.7, 99, 545)  # t_in, t_out, y

def _ss(a, b, v):
    x = np.clip((v - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
_Y, _X = np.mgrid[0:H, 0:W].astype(np.float32)
M_BOTTOM = (0.55 * _ss(600, 960, _Y))[..., None]
M_LEFT = (0.72 * (1 - _ss(250, 1250, _X)) * _ss(520, 860, _Y))[..., None]
M_CENTER = (0.5 * np.exp(-(((_X - 960) / 760) ** 2 + ((_Y - 545) / 230) ** 2)))[..., None]
SCRIMS = [(40.4, 48.4, M_CENTER), (54.9, 62.0, M_CENTER), (19.6, 26.4, M_BOTTOM), (64.8, 72.1, M_LEFT), (72.3, 80.4, M_BOTTOM)]

def draw_supers(frame, t):
    for t0, t1, m in SCRIMS:
        if t0 <= t <= t1:
            a = min(ease((t - t0) / 0.8), ease((t1 - t) / 0.8))
            frame *= (1 - m * a)
    for s in S:
        if not (s["t0"] <= t <= s["t1"]): continue
        a = min(ease((t - s["t0"]) / s["fade"]), ease((s["t1"] - t) / s["fade"]))
        p = (t - s["t0"]) / max(s["t1"] - s["t0"], 0.01)
        tr = s["tr"][0] + (s["tr"][1] - s["tr"][0]) * p
        arr, tw, pad, asc = render_text(s["text"], s["fn"], s["size"], tr, s["col"])
        dy = s["rise"] * (1 - eout((t - s["t0"]) / (s["fade"] * 1.6)))
        x = s["x"] - tw / 2 - pad if s["al"] == "c" else s["x"] - pad
        y = s["y"] - asc * 0.62 - pad + dy
        blit(frame, arr, x, y, a)
    # end-card rule line
    t0, t1, y = RULE
    if t >= t0:
        w = 380 * ease((t - t0) / 1.4)
        if w > 1:
            x0, x1 = int(960 - w / 2), int(960 + w / 2)
            frame[y:y + 2, x0:x1] = frame[y:y + 2, x0:x1] * 0.35 + np.array([0.62, 0.78, 0.84]) * 0.65

# ---------- watermark ----------
wm_arr, wm_tw, wm_pad, wm_asc = render_text("attention labs", "inter_l", 22, 2.5, (255, 255, 255), shadow=False)

# ---------- look ----------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
VIG = (1 - 0.32 * np.clip(r - 0.45, 0, 1) ** 1.6)[..., None].astype(np.float32)
rng = np.random.default_rng(7)
GRAIN = [cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 0.7)[..., None] * 0.022 for _ in range(10)]

# ---------- sources ----------
class Seg:
    def __init__(self, k):
        self.k = k; self.p = None; self.i = 0
    def frame(self, idx):
        if self.p is None:
            self.p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f"segs/s{self.k:02d}.mp4", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
            self.last = None
        while self.i <= idx:
            buf = self.p.stdout.read(W * H * 3)
            if len(buf) < W * H * 3: break
            self.last = np.frombuffer(buf, np.uint8).reshape(H, W, 3); self.i += 1
        return self.last
    def close(self):
        if self.p: self.p.stdout.close(); self.p.wait(); self.p = None

def still(k, idx):
    t = idx / FPS
    out = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.4f}", "-i", f"segs/s{k:02d}.mp4", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(out, np.uint8).reshape(H, W, 3)

def zoomed(img, z):
    if abs(z - 1) < 1e-4: return img
    M = np.float32([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)

def shot_layers(f, getter):
    t = f / FPS
    layers = []
    for k, (clip, inp, dur, spd, z0, z1, dis, ex) in enumerate(SHOTS):
        s = STARTS[k]
        if s - 1e-6 <= t < s + dur + dis:
            idx = f - int(round(s * FPS))
            n = int(round((dur + dis) * FPS))
            img = getter(k, idx)
            z = z0 + (z1 - z0) * (idx / max(n - 1, 1))
            img = zoomed(img, z).astype(np.float32) / 255.0
            # fade-in weight if previous shot dissolves into this one
            prevdis = SHOTS[k - 1][6] if k > 0 else 0
            w = ease((t - s) / prevdis) if prevdis > 0 else 1.0
            layers.append((img, w))
    return layers

def render(f, getter):
    t = f / FPS
    layers = shot_layers(f, getter)
    frame = layers[0][0]
    for img, w in layers[1:]:
        frame = frame * (1 - w) + img * w
    frame = frame * VIG
    frame = frame + GRAIN[f % len(GRAIN)]
    # global fades
    g = ease(t / 1.4) * ease((TOTAL - t) / 1.2)
    frame = frame * g
    draw_supers(frame, t)
    frame[:BAR] = 0; frame[H - BAR:] = 0
    blit(frame, wm_arr, 1880 - wm_tw - wm_pad, H - BAR / 2 - wm_asc * 0.6 - wm_pad, 0.62)
    return (np.clip(frame, 0, 1) * 255).astype(np.uint8)

if __name__ == "__main__":
    mode = sys.argv[1]
    if mode == "stills":
        for tt in map(float, sys.argv[2:]):
            f = int(round(tt * FPS))
            img = render(f, still)
            Image.fromarray(img).save(f"stills/t{tt:05.1f}.jpg", quality=88)
            print("still", tt)
    else:
        out = sys.argv[2]
        segs = [Seg(k) for k in range(len(SHOTS))]
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                                "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-maxrate", "22M", "-bufsize", "44M", "-pix_fmt", "yuv420p", "-tune", "grain", out], stdin=subprocess.PIPE)
        for f in range(NF):
            t = f / FPS
            for k, sg in enumerate(segs):
                if sg.p and t > STARTS[k] + SHOTS[k][2] + SHOTS[k][6] + 0.1: sg.close()
            img = render(f, lambda k, i: segs[k].frame(i))
            enc.stdin.write(img.tobytes())
            if f % 240 == 0: print("frame", f, "/", NF, flush=True)
        enc.stdin.close(); enc.wait()
        print("done")
