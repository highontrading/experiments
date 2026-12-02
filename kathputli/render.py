"""Python -> SVG -> rsvg-convert -> Pillow/NumPy -> FFmpeg.

    python3 render.py stills            # contact sheet, one still per shot
    python3 render.py frames [a b]      # render video frames a..b to build/picture.mp4
"""
import sys, os, io, subprocess, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from multiprocessing import Pool

import epi as TL
import shotkit
import epi
import looks
import deep as DP
import cine
import svgout
SHOTS = epi._load("episode_shots", os.path.join(epi.EP_DIR, "shots.py")).SHOTS
BUILD = os.path.join(epi.EP_DIR, "build")
os.makedirs(BUILD, exist_ok=True)
from svgout import doc
from palette import PAPER, INK, CAPTION, CAPTION_RED

W, H = 1080, 1920
TR = 0.20          # whip transition half-length (s)
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, "fonts/Fredoka-Bold.ttf")


# ------------------------------------------------------------------ composition
def shot_at(t):
    for i, s in enumerate(SHOTS):
        if s["start"] <= t < s["end"]:
            return i
    return len(SHOTS) - 1


TWOS = 15.0       # characters/props animate "on twos" (15 drawings/s); the camera stays smooth at 30


def split_hud(svg):
    """<!--HUD-->...<!--/HUD--> is screen space (titles, tags): never moved or scaled by the camera."""
    hud = []
    while True:
        a = svg.find("<!--HUD-->")
        if a < 0:
            return svg, "".join(hud) or None
        b = svg.find("<!--/HUD-->", a)
        hud.append(svg[a + 10:b])
        svg = svg[:a] + svg[b + 11:]


def split_fx(svg):
    """Shots put night darkness / light spill in <!--FX-->...<!--/FX--> - composited over everything."""
    a = svg.find("<!--FX-->")
    if a < 0:
        return svg, None
    b = svg.find("<!--/FX-->", a)
    return svg[:a] + svg[b + 10:], svg[a + 9:b]


def split_layers(svg):
    """Shots wrap their set in <!--BG-->...<!--/BG--> so it can be painted separately."""
    a = svg.find("<!--BG-->")
    if a < 0:
        return None, svg
    b = svg.find("<!--/BG-->", a)
    return svg[a + 9:b], svg[:a] + svg[b + 10:]


def ref_cam(i):
    """the shot's camera at its first frame: background planes are cached at this framing (parallax origin)"""
    s = SHOTS[i]
    if "ref" not in s:
        s["ref"] = tuple(float(v) for v in s["draw"](0.0)[1])
    return s["ref"]


def compose(t):
    i = shot_at(t)
    s = SHOTS[i]
    ref = ref_cam(i)
    lt = t - s["start"]
    lq = np.floor(lt * TWOS + 1e-6) / TWOS
    stut = any(a <= t < a + d for a, d in TL.STUTTERS)
    if stut:   # scare stutter: drawings hold and jump
        lq = np.floor(lt * 7.5) / 7.5
    svg, _ = s["draw"](lq)
    faces = list(shotkit.FACES)
    lights = list(looks.LIGHTS)
    _, (z, cx, cy) = s["draw"](lt)
    lights = list(looks.LIGHTS) or lights          # lights follow the smooth clock (flicker)
    if stut:
        r = np.random.default_rng(int(t * 30))
        cx += r.uniform(-28, 28)
        cy += r.uniform(-28, 28)
        z *= 1 + r.uniform(0, 0.06)
    blur = 0.0
    kind = None
    dip = 0.0
    if i + 1 < len(SHOTS) and s["end"] - t < TR:          # outgoing whip
        p = 1 - (s["end"] - t) / TR
        kind = SHOTS[i + 1]["trans"]
        if kind == "cut":                                 # hard cut: no transition at all
            kind = None
        elif kind == "zoom":
            z *= 1 + 3.5 * p * p
            blur = p
        elif kind == "dip":
            dip = p
        elif kind == "cut":
            kind = None
        else:
            cx += 1500 * p * p * (1 if SHOTS[i + 1]["name"].endswith("back") else -1)
            blur = p
    elif i > 0 and lt < TR:                               # incoming whip
        p = 1 - lt / TR
        kind = s["trans"]
        if kind == "cut":
            kind = None
        elif kind == "zoom":
            z *= 1 + 3.5 * p * p
            blur = p
        elif kind == "dip":
            dip = p
        elif kind == "cut":
            kind = None
        else:
            cx -= 1500 * p * p * (1 if s["name"].endswith("back") else -1)
            blur = p
    svg, hud = split_hud(svg)
    svg, fx = split_fx(svg)
    bg, fg = split_layers(svg)
    planes = DP.split_planes(bg) if bg else []
    lk = s["look"](lt) if callable(s["look"]) else s["look"]
    look = looks.get(lk, lights)
    cam = (z, cx, cy)
    faces = [((f[0] - cx) * z + W / 2, (f[1] - cy) * z + H / 2, (f[2] if len(f) > 2 else 120) * z) for f in faces]
    return dict(planes=planes, fg=fg.strip() or None, fx=fx, cam=cam, ref=ref, look=look, hud=hud), \
        dict(blur=blur, kind=kind, fx=s["fx"], shot=i, lt=lt, z=z, dip=dip, t=t, faces=faces)


def rasterize(svg, rgba=False):
    p = subprocess.run(["rsvg-convert", "-f", "png"], input=svg.encode(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode()[:500])
    im = Image.open(io.BytesIO(p.stdout)).convert("RGBA" if rgba else "RGB")
    return np.asarray(im, dtype=np.float32) / 255.0


def granulation():
    """Static watercolour pigment texture: low-frequency washes + fine granules."""
    if "gran" not in _cache:
        rng = np.random.default_rng(7)
        acc = np.zeros((H, W), np.float32)
        for div, amp in ((96, 0.05), (24, 0.03), (6, 0.025), (2, 0.02)):
            n = rng.normal(0, 1, (H // div + 2, W // div + 2)).astype(np.float32)
            im = Image.fromarray(((n * 40) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
            acc += (np.asarray(im, np.float32) / 255.0 - 0.5) * 2 * amp
        _cache["gran"] = (1 + acc)[..., None]
    return _cache["gran"]


def paint_bg(bg):
    """Make the set read as a painted watercolour backdrop behind crisp cel characters."""
    bg = blur(bg, 1.4)
    lum = bg.mean(2, keepdims=True)
    bg = bg * 0.84 + lum * 0.16          # a touch less saturated
    bg = bg * 0.93 + 0.055               # lighter, pushed back
    return np.clip(bg * granulation(), 0, 1)


def layered(docs):
    img = _layered(docs)
    if docs.get("fx"):
        fx = rasterize(docs["fx"], rgba=True)
        a = fx[..., 3:4]
        img = fx[..., :3] * a + img * (1 - a)
    return img


def _layered(docs):
    if docs["bg"] is None:
        return rasterize(docs["fg"])
    bg = paint_bg(rasterize(docs["bg"]))
    fg = rasterize(docs["fg"], rgba=True)
    a = fg[..., 3:4]
    # soft contact shadow of the cel layer onto the painted backdrop
    sh = Image.fromarray((a[..., 0] * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    sh = sh.filter(ImageFilter.GaussianBlur(3)).resize((W, H), Image.BILINEAR)
    sh = np.roll(np.asarray(sh, np.float32) / 255.0, (16, 10), (0, 1))[..., None]
    bg = bg * (1 - 0.26 * sh)
    return fg[..., :3] * a + bg * (1 - a)


# ------------------------------------------------------------------ finishing
_cache = {}


def vignette():
    if "vig" not in _cache:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((x - W / 2) / (W * 0.62)) ** 2 + ((y - H / 2) / (H * 0.6)) ** 2)
        _cache["vig"] = np.clip(1.0 - 0.75 * np.clip(d - 0.35, 0, None) ** 1.4, 0.25, 1)[..., None]
    return _cache["vig"]


def gate():
    """Rounded film-gate edge."""
    if "gate" not in _cache:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        r = 70.0
        dx = np.maximum(np.maximum(r + 14 - x, x - (W - r - 14)), 0)
        dy = np.maximum(np.maximum(r + 14 - y, y - (H - r - 14)), 0)
        d = np.sqrt(dx * dx + dy * dy)
        m = np.clip((r - d) / 22.0, 0, 1)
        m = np.minimum(m, np.clip(np.minimum.reduce([x, y, W - 1 - x, H - 1 - y]) / 10.0, 0, 1))
        _cache["gate"] = (0.12 + 0.88 * m)[..., None]
    return _cache["gate"]


def paper_tex():
    if "paper" not in _cache:
        rng = np.random.default_rng(42)
        n = rng.normal(0, 1, (H // 4, W // 4)).astype(np.float32)
        im = Image.fromarray(((n * 30) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        im = im.filter(ImageFilter.GaussianBlur(1.5))
        fib = np.asarray(im, np.float32) / 255.0 - 0.5
        # a few long fibres
        fimg = Image.new("L", (W, H), 128)
        d = ImageDraw.Draw(fimg)
        for _ in range(140):
            x, y = rng.uniform(0, W), rng.uniform(0, H)
            a = rng.uniform(0, np.pi)
            L = rng.uniform(20, 70)
            d.line([(x, y), (x + np.cos(a) * L, y + np.sin(a) * L)], fill=int(rng.choice([100, 150])), width=1)
        fb = np.asarray(fimg.filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255.0 - 0.5
        _cache["paper"] = (1 + 0.05 * fib + 0.06 * fb)[..., None]
    return _cache["paper"]


def blur(img, r):
    im = Image.fromarray((img * 255).clip(0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255.0


def zoom_blur(img, amt):
    if amt < 0.02:
        return img
    acc = img.copy()
    n = 6
    im = Image.fromarray((img * 255).astype(np.uint8))
    for k in range(1, n + 1):
        s = 1 + amt * 0.22 * k / n
        w2, h2 = int(W * s), int(H * s)
        big = im.resize((w2, h2), Image.BILINEAR)
        x0, y0 = (w2 - W) // 2, (h2 - H) // 2
        acc += np.asarray(big.crop((x0, y0, x0 + W, y0 + H)), np.float32) / 255.0
    return acc / (n + 1)


def pan_blur(img, amt):
    if amt < 0.02:
        return img
    r = int(4 + amt * 70)
    k = np.cumsum(np.pad(img, ((0, 0), (r, r), (0, 0)), mode="edge"), axis=1)
    return (k[:, 2 * r:] - k[:, :-2 * r])[:, :W] / (2 * r)


def finish(img, info, fi):
    rng = np.random.default_rng(fi * 7919 + 13)
    # soft ink bleed: lines spread a touch into the paper
    soft = blur(img, 1.6)
    img = img * 0.72 + np.minimum(img, soft) * 0.28
    # whip blur
    if info["blur"] > 0:
        img = zoom_blur(img, info["blur"]) if info["kind"] == "zoom" else pan_blur(img, info["blur"])
    # light bloom (warm)
    lum = img.mean(2, keepdims=True)
    hi = np.clip(lum - 0.78, 0, None) * np.array([1.0, 0.86, 0.6], np.float32)
    small = Image.fromarray((hi * 255 * 3).clip(0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    small = small.filter(ImageFilter.GaussianBlur(10)).resize((W, H), Image.BILINEAR)
    img = img + np.asarray(small, np.float32) / 255.0 * 0.32
    # faded vintage grade: slightly desaturated, lifted blacks, warm
    lum = img.mean(2, keepdims=True)
    img = img * 0.82 + lum * 0.18
    img = img * np.array([0.95, 0.95, 0.9], np.float32) + np.array([0.022, 0.02, 0.014], np.float32)
    # film-burn dip between scenes
    if info.get("dip", 0) > 0:
        p = info["dip"]
        if "burn" not in _cache:
            y, x = np.mgrid[0:H, 0:W].astype(np.float32)
            _cache["burn"] = (x, y)
        x, y = _cache["burn"]
        r2 = np.random.default_rng(info["shot"] * 31)
        bx, by = r2.uniform(0, W), r2.choice([0, H])
        d = np.sqrt((x - bx) ** 2 + (y - by) ** 2) / (H * (0.25 + 0.9 * p))
        burn = np.clip(1 - d, 0, 1)[..., None] ** 1.5
        img = img * (1 - 0.92 * p) + burn * np.array([0.85, 0.42, 0.12], np.float32) * p * 0.9
    for a0, d0 in TL.FLASHES:   # blood-red flash on the scare
        if a0 <= info.get("t", -1) < a0 + d0:
            img = img * 0.35 + np.array([0.62, 0.08, 0.05], np.float32) * 0.65
    # replay flashback: sepia + scratches
    if info["fx"] == "replay":
        l = img.mean(2, keepdims=True)
        sep = np.concatenate([l * 1.08, l * 0.92, l * 0.7], 2)
        img = img * 0.35 + sep * 0.65
        for _ in range(3):
            x = int(rng.uniform(0, W))
            img[:, max(0, x - 1):x + 1] *= 0.6
    # paper, vignette, flicker
    img = img * paper_tex() * vignette() * gate()
    img *= 1 + rng.normal(0, 0.012)
    # grain (luma, slightly clumped)
    gsmall = rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32)
    gr = np.asarray(Image.fromarray(((gsmall * 40) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BILINEAR),
                    np.float32) / 255.0 - 0.5
    img = img + gr[..., None] * 0.07
    # dust specks
    for _ in range(int(rng.integers(0, 4))):
        x, y = int(rng.uniform(20, W - 20)), int(rng.uniform(20, H - 20))
        r = int(rng.uniform(1, 3))
        img[y - r:y + r, x - r:x + r] *= 0.55
    # gate weave
    dx, dy = int(rng.integers(-1, 2)), int(rng.integers(-1, 2))
    img = np.roll(img, (dy, dx), (0, 1))
    return np.clip(img, 0, 1)


def iris(img, t):
    return img
    t0 = TL.DUR - 0.75
    if t < t0:
        return img
    p = (t - t0) / 0.6
    r = max(0.0, 1 - p) ** 1.5 * 1400
    if "iris_grid" not in _cache:
        y, x = np.mgrid[0:H, 0:W].astype(np.float32)
        _cache["iris_grid"] = (x, y)
    x, y = _cache["iris_grid"]
    cx, cy = 805, 880          # on the Chief's winking eye
    m = np.clip((r - np.sqrt((x - cx) ** 2 + (y - cy) ** 2)) / 4, 0, 1)[..., None]
    return img * m + np.array([0.09, 0.06, 0.04], np.float32) * (1 - m)


# ------------------------------------------------------------------ captions (burned last)
CAPS = TL.captions()


def badge(img, t):
    """series counter, top right: SHOW 1/13"""
    if t >= TL.T_TITLE - 0.2:
        return img
    im = Image.fromarray((img * 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype(FONT, 40)
    txt = TL.BADGE
    bb = d.textbbox((0, 0), txt, font=font, stroke_width=5)
    x, y = W - 60 - (bb[2] - bb[0]), 92
    d.line([(x - 62, y + 2), (x - 26, y + 2)], fill=CAPTION, width=4)           # tiny puppet icon: control bar
    for sx in (x - 56, x - 44, x - 32):
        d.line([(sx, y + 2), (sx, y + 16)], fill=CAPTION, width=2)
    d.ellipse([x - 52, y + 14, x - 36, y + 30], fill=CAPTION)
    d.polygon([(x - 44, y + 30), (x - 30, y + 52), (x - 58, y + 52)], fill=CAPTION)
    d.text((x, y), txt, font=font, fill=CAPTION, stroke_width=5, stroke_fill=INK)
    return np.asarray(im, np.float32) / 255.0


def caption_layer(img, t):
    if t >= TL.T_TITLE:
        return img
    cur = [c for c in CAPS if c["s"] <= t < c["e"]]
    if not cur:
        return img
    c = cur[0]
    age = t - c["s"]
    from rig import spring
    sc = 0.62 + 0.38 * spring(age, 13, 22)
    size = int(104 * sc)
    font = ImageFont.truetype(FONT, size)
    im = Image.fromarray((img * 255).astype(np.uint8))
    d = ImageDraw.Draw(im)
    text = c["text"]
    bbox = d.textbbox((0, 0), text, font=font, stroke_width=int(10 * sc))
    tw = bbox[2] - bbox[0]
    if tw > 960:
        size = int(size * 960 / tw)
        font = ImageFont.truetype(FONT, size)
        bbox = d.textbbox((0, 0), text, font=font, stroke_width=int(10 * sc))
        tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    x = W / 2 - tw / 2 - bbox[0]
    y = 1440 - th / 2 - bbox[1]
    sw = max(4, int(11 * sc))
    # soft drop shadow then yellow fill with rounded sepia outline
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((x + 6, y + 9), text, font=font, fill=(30, 18, 10, 150), stroke_width=sw,
                            stroke_fill=(30, 18, 10, 150))
    sh = sh.filter(ImageFilter.GaussianBlur(4))
    im = Image.alpha_composite(im.convert("RGBA"), sh)
    d = ImageDraw.Draw(im)
    d.text((x, y), text, font=font, fill=CAPTION_RED if c.get("red") else CAPTION, stroke_width=sw, stroke_fill=INK)
    return np.asarray(im.convert("RGB"), np.float32) / 255.0


# ------------------------------------------------------------------ pipeline
def finish_cine(img, info, fi):
    """transitions, scare flash, flashback tint on top of the cinematic frame"""
    rng = np.random.default_rng(fi * 7919 + 13)
    if info["blur"] > 0:
        img = zoom_blur(img, info["blur"]) if info["kind"] == "zoom" else pan_blur(img, info["blur"])
    if info.get("dip", 0) > 0:
        p = info["dip"]
        if "burn" not in _cache:
            y, x = np.mgrid[0:H, 0:W].astype(np.float32)
            _cache["burn"] = (x, y)
        x, y = _cache["burn"]
        r2 = np.random.default_rng(info["shot"] * 31)
        bx, by = r2.uniform(0, W), r2.choice([0, H])
        d = np.sqrt((x - bx) ** 2 + (y - by) ** 2) / (H * (0.25 + 0.9 * p))
        burn = np.clip(1 - d, 0, 1)[..., None] ** 1.5
        img = img * (1 - 0.92 * p) + burn * np.array([0.85, 0.42, 0.12], np.float32) * p * 0.9
    for a0, d0 in TL.FLASHES:
        if a0 <= info.get("t", -1) < a0 + d0:
            img = img * 0.35 + np.array([0.62, 0.08, 0.05], np.float32) * 0.65
    if info["fx"] == "replay":
        l = img.mean(2, keepdims=True)
        sep = np.concatenate([l * 1.08, l * 0.92, l * 0.7], 2)
        img = img * 0.35 + sep * 0.65
        for _ in range(3):
            x = int(rng.uniform(0, W))
            img[:, max(0, x - 1):x + 1] *= 0.6
    return np.clip(img, 0, 1)


def render_frame(fi):
    t = fi / TL.FPS
    docs, info = compose(t)
    img = cine.frame(docs["planes"], docs["fg"], docs["fx"], docs["cam"], docs["look"], ref=docs["ref"], t=t,
                     seed=fi)
    if docs.get("hud"):
        hud = cine.rasterize(svgout.doc(docs["hud"], bg=None))
        img = hud[..., :3] * hud[..., 3:4] + img * (1 - hud[..., 3:4])
    img = finish_cine(img, info, fi)
    img = badge(img, t)
    img = caption_layer(img, t)
    return (img * 255).astype(np.uint8)


def frames(a, b, out):
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(TL.FPS),
           "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", out]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    with Pool(4, maxtasksperchild=40) as pool:
        for k, fr in enumerate(pool.imap(render_frame, range(a, b), chunksize=2)):
            ff.stdin.write(fr.tobytes())
            if k % 60 == 0:
                el = time.time() - t0
                print(f"frame {a + k}/{b}  {el:.0f}s  ({el / (k + 1):.2f}s/f)", flush=True)
    ff.stdin.close()
    ff.wait()
    print("done", out, f"{time.time() - t0:.0f}s")


def stills():
    """Contact sheet: one still per shot (at its key action), with shot labels."""
    times = []
    for s in SHOTS:
        mid = s["start"] + (s["end"] - s["start"]) * 0.62
        times.append((s["name"], mid))
    with Pool(4, maxtasksperchild=40) as pool:
        imgs = pool.map(render_frame, [int(t * TL.FPS) for _, t in times])
    cols = 7
    tw, th = 270, 480
    rows = (len(imgs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * 12, rows * (th + 40) + 12), (24, 16, 10))
    d = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(FONT, 22)
    for k, (im, (name, t)) in enumerate(zip(imgs, times)):
        r, c = divmod(k, cols)
        x, y = 12 + c * (tw + 12), 12 + r * (th + 40)
        sheet.paste(Image.fromarray(im).resize((tw, th), Image.LANCZOS), (x, y))
        d.text((x, y + th + 6), f"{k + 1:02d} {name[4:]}  {t:.1f}s", font=font, fill=(240, 220, 180))
        Image.fromarray(im).save(os.path.join(BUILD, f"still_{k + 1:02d}.jpg"), quality=88)
    sheet.save(os.path.join(BUILD, "contact_sheet.jpg"), quality=90)
    print("contact sheet ->", os.path.join(BUILD, "contact_sheet.jpg"))


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "stills"
    if mode == "stills":
        stills()
    elif mode == "frames":
        a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
        b = int(sys.argv[3]) if len(sys.argv) > 3 else int(round(TL.DUR * TL.FPS))
        out = sys.argv[4] if len(sys.argv) > 4 else os.path.join(BUILD, "picture.mp4")
        frames(a, b, out)
    elif mode == "one":
        t = float(sys.argv[2])
        Image.fromarray(render_frame(int(t * TL.FPS))).save(os.path.join(BUILD, "one.jpg"), quality=92)
