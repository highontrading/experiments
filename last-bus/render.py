"""The Last Bus episode renderer.

    EPISODE_DIR=episodes/ep01 python3 render.py stills        # contact sheet: one lit still per shot (+ cards)
    EPISODE_DIR=episodes/ep01 python3 render.py still 12 [t]  # one shot at shot-relative time t -> build/still_12.png
    EPISODE_DIR=episodes/ep01 python3 render.py frames [-j 4] # every shot -> build/shots/NNN.mp4 -> build/picture.mp4
    EPISODE_DIR=episodes/ep01 python3 render.py shots 3 4 5   # re-render only these shots, then re-concat

Pipeline per frame: shot actors -> SVG (drawings on twelves: 12 new drawings a second, scare stutter at 6) ->
rsvg -> lit by the set's Stage (static plate cached per shot) -> camera (smooth, 30 fps) -> grade -> film finish ->
screen overlay -> caption -> transition dip / scare flash -> ffmpeg (CRF 16 per shot, concat without re-encode).
"""
import sys, os, io, time, subprocess, hashlib, importlib.util
import numpy as np
from PIL import Image, ImageDraw, ImageFont

import epi as TL
import shotlib as SL
import sets as SETS
import light as LT
from stage import Stage
from raster import rasterize_mem, svg_doc

HERE = os.path.dirname(os.path.abspath(__file__))
W, H, FPS = 1080, 1920, TL.FPS
BUILD = os.path.join(TL.EP_DIR, "build")
os.makedirs(os.path.join(BUILD, "shots"), exist_ok=True)
DRAW_RATE = 8.0
DIP = 0.30           # seconds of fade on each side of a "dip" cut


def _load_shots():
    spec = importlib.util.spec_from_file_location("episode_shots", os.path.join(TL.EP_DIR, "shots.py"))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return SL.resolve(m.SHOTS)


SHOTS = _load_shots()
for _s in SHOTS:            # soundkit reads start/trans (whoosh on dips)
    _s.setdefault("trans", "cut")
CAPS = TL.captions()


# =========================================================================== cards
def _txt(x, y, s, size, fill, family="Fredoka", weight=700, anchor="middle", extra=""):
    s = s.replace("&", "&amp;")
    return (f'<text x="{x}" y="{y}" font-family="{family}" font-weight="{weight}" font-size="{size}" fill="{fill}" '
            f'text-anchor="{anchor}" {extra}>{s}</text>')


def ticket_svg(holes=0, tilt=-4.0, y=900):
    """the series' logo: a 1996 MSRTC-style paper ticket (invented route), punched twice"""
    from palette import BONE, INK, ACCENT, WARM
    x0, w, h = 190, 700, 1000
    edge = "".join(f'<circle cx="{x0 + 20 + k * 44}" cy="{y - h / 2}" r="11" fill="#140D09"/>' for k in range(16))
    edge += "".join(f'<circle cx="{x0 + 20 + k * 44}" cy="{y + h / 2}" r="11" fill="#140D09"/>' for k in range(16))
    hs = ""
    for k in range(holes):
        cx, cy = x0 + 560 - k * 70, y + 330
        hs += f'<circle cx="{cx}" cy="{cy}" r="22" fill="#140D09"/><circle cx="{cx}" cy="{cy}" r="22" fill="none" stroke="#8A7A60" stroke-width="3"/>'
    rows = ""
    for k, (a, b) in enumerate([("ROUTE", "13"), ("FROM", "SONWADI"), ("TO", "GHATMALI"), ("BUS", "4417"),
                                 ("FARE", "Rs 4.50")]):
        yy = y - 60 + k * 62
        rows += _txt(x0 + 80, yy, a, 34, "#6E5E48", anchor="start") + _txt(x0 + 620, yy, b, 40, INK, anchor="end")
        rows += f'<path d="M{x0 + 80},{yy + 16} H{x0 + 620}" stroke="#B8A888" stroke-width="2" stroke-dasharray="6 8"/>'
    body = (f'<g transform="rotate({tilt} 540 {y})">'
            f'<rect x="{x0 - 10}" y="{y - h / 2 + 18}" width="{w}" height="{h}" rx="8" fill="#000" opacity="0.45"/>'
            f'<rect x="{x0}" y="{y - h / 2}" width="{w}" height="{h}" rx="6" fill="{BONE}"/>'
            f'<rect x="{x0 + 30}" y="{y - h / 2 + 40}" width="{w - 60}" height="{h - 80}" rx="4" fill="none" stroke="{INK}" stroke-width="4"/>'
            + _txt(540, y - 360, "SAHYADRI STATE TRANSPORT", 32, "#6E5E48")
            + _txt(540, y - 250, "THE LAST", 118, INK)
            + _txt(540, y - 130, "BUS", 150, ACCENT)
            + rows
            + _txt(540, y + 330, "NIGHT SERVICE  11:40", 30, "#6E5E48")
            + _txt(540, y + 420, "NEVER STOP AT 13", 40, ACCENT, family="Caveat", extra='font-style="italic"')
            + edge + hs + '</g>')
    return body


def logo_frame(t):
    """0 .. VO_OFFSET: the ticket swings in under a warm bulb, punched twice (sonic logo: bell ting-ting, punch)"""
    from palette import WARM
    holes = (t >= 1.05) + (t >= 1.35)
    u = min(t / 0.6, 1.0)
    tilt = -4 + 10 * (1 - SL.ease(u)) * np.cos(t * 9)
    y = 900 + 260 * (1 - SL.ease(u))
    sub = f"NIGHT {TL.NUMBER}/13  ·  {TL.cfg.TITLE.upper()}"
    body = ('<defs><radialGradient id="g" cx="0.5" cy="0.38" r="0.7"><stop offset="0" stop-color="#5A3A22"/>'
            '<stop offset="1" stop-color="#120B08"/></radialGradient></defs>'
            '<rect width="1080" height="1920" fill="url(#g)"/>' + ticket_svg(holes, tilt, y)
            + _txt(540, 1610, sub, 56, "#E8DCC0"))
    img = rasterize_mem(body)[..., :3]
    return LT.finish(LT.camera(img, (1.0, 540, 960)), grain_seed=int(t * FPS))


def end_frame(t):
    """T_TITLE .. DUR: title card + next-episode tease + the comment question"""
    from palette import ACCENT
    lt = t - TL.T_TITLE
    a2 = min(max((lt - 0.8) / 0.4, 0), 1)
    a3 = min(max((lt - 1.6) / 0.4, 0), 1)
    nxt = getattr(TL.cfg, "END_NEXT", "")
    q = getattr(TL.cfg, "END_QUESTION", "")
    body = ('<defs><radialGradient id="g" cx="0.5" cy="0.4" r="0.75"><stop offset="0" stop-color="#3A2518"/>'
            '<stop offset="1" stop-color="#0E0806"/></radialGradient></defs>'
            '<rect width="1080" height="1920" fill="url(#g)"/>'
            + f'<g transform="translate(540 520) scale(0.42) translate(-540 -900)">{ticket_svg(2, -3, 900)}</g>'
            + _txt(540, 900, f"NIGHT {TL.NUMBER}/13", 54, "#C9B48E")
            + _txt(540, 1010, TL.cfg.TITLE.upper(), 92, "#EDE2C8")
            + (f'<g opacity="{a2:.2f}">' + (_txt(540, 1230, "NEXT NIGHT:", 46, "#C9B48E") if TL.NUMBER < 13 else "")
               + _wrap(nxt, 540, 1320, 70, "#EDE2C8") + '</g>')
            + f'<g opacity="{a3:.2f}">' + _wrap(q, 540, 1560, 62, ACCENT, family="Caveat") + "</g>")
    img = rasterize_mem(body)[..., :3]
    return LT.finish(LT.camera(img, (1.0, 540, 960)), grain_seed=int(t * FPS))


def _wrap(s, x, y, size, fill, family="Fredoka", maxc=22):
    words, lines, cur = s.split(), [], ""
    for w in words:
        if cur and len(cur) + 1 + len(w) > maxc:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + " " + w).strip()
    if cur:
        lines.append(cur)
    return "".join(_txt(x, y + k * size * 1.15, ln, size, fill, family=family) for k, ln in enumerate(lines))


# =========================================================================== shots
_STAGES = {}
_BUILD_LOCK = None


def _init_worker(lock):
    global _BUILD_LOCK
    _BUILD_LOCK = lock


def stage_for(s):
    k = (s["set"], repr(sorted(s["st"].items())), repr(sorted(s["slot_pos"].items())))
    if k not in _STAGES:
        if len(_STAGES) >= 1:
            _STAGES.clear()
        import gc
        gc.collect()
        spec = SETS.REGISTRY[s["set"]](s["st"])
        if _BUILD_LOCK is not None:      # one static plate is built at a time (each build peaks at ~5 GB)
            with _BUILD_LOCK:
                stg = Stage(spec, s["slot_pos"], tag=hashlib.md5(repr(k).encode()).hexdigest()[:6])
                gc.collect()
        else:
            stg = Stage(spec, s["slot_pos"], tag=hashlib.md5(repr(k).encode()).hexdigest()[:6])
        _STAGES[k] = (stg, spec)
    return _STAGES[k]


def stutter_at(t):
    return any(a <= t < a + d for a, d in TL.STUTTERS)


def lit_drawing(s, tq):
    """the lit 2x image of shot s at (quantised) absolute time tq"""
    stg, spec = stage_for(s)
    dyn = {}
    for a in s["cast"]:
        for k, v in a.at_time(tq, s["start"], spec).items():
            if v:
                dyn[k] = dyn.get(k, "") + v
    if s["fx"]:
        v = s["fx"](tq, tq - s["start"])
        if v:
            dyn["fx"] = v
    fl = s["flicker"](tq) if s["flicker"] else SL.flicker_bulb(tq, 0.03)
    kw = {}
    if s["story"]:
        dx, dy, g = s["story"](tq, tq - s["start"])
        kw = dict(story_shift=(dx, dy), story_gain=g)
    return stg.frame(dyn, flicker=fl, **kw)


SEPIA = np.array([1.08, 0.88, 0.62], np.float32)


def grade(img, g):
    if not g:
        return img
    if g == "sepia":
        y = img @ np.array([0.3, 0.59, 0.11], np.float32)
        return np.clip(y[..., None] * SEPIA * 1.05 + 0.03, 0, 1)
    if g == "cold":
        return np.clip(img * np.array([0.86, 0.97, 1.1], np.float32), 0, 1)
    return img


def caption_at(t):
    for c in CAPS:
        if c["s"] <= t < c["e"]:
            return c
    return None


def screen_overlay(img, svg):
    lay = rasterize_mem(svg, ss=1)
    a = lay[..., 3:4]
    return img * (1 - a) + lay[..., :3] * a


def frame_at(i, t, cache):
    s = SHOTS[i]
    lt = t - s["start"]
    dur = s["end"] - s["start"]
    rate = DRAW_RATE / 2 if stutter_at(t) else DRAW_RATE
    tq = s["start"] + np.floor(lt * rate + 1e-6) / rate
    if cache.get("tq") != tq:
        cache["tq"], cache["img"] = tq, lit_drawing(s, tq)
    z, cx, cy = s["cam"](min(max(lt / dur, 0), 1))
    if stutter_at(t):
        r = np.random.default_rng(int(t * FPS))
        cx += r.uniform(-22, 22)
        cy += r.uniform(-22, 22)
        z *= 1 + r.uniform(0, 0.05)
    hw, hh = W / 2 / z, H / 2 / z               # keep the camera inside the set
    cx = min(max(cx, hw), W - hw)
    cy = min(max(cy, hh), H - hh)
    img = LT.camera(cache["img"], (z, cx, cy))
    img = grade(img, s["grade"])
    out = LT.finish(img, grain_seed=int(t * FPS))
    if s["overlay"]:
        out = screen_overlay(out, s["overlay"](t, lt))
    c = caption_at(t)
    if c:
        words = c["text"].split()
        red = set(words) if c["red"] else set()
        out = LT.caption(out, words, red=red)
    # transitions: dip to black around "dip" cuts
    f = 1.0
    if s["trans"] == "dip" and i > 0:
        f = min(f, lt / DIP)
    if i + 1 < len(SHOTS) and SHOTS[i + 1]["trans"] == "dip":
        f = min(f, (s["end"] - t) / DIP)
    if i == 0:
        f = min(f, lt / 0.25)
    if i == len(SHOTS) - 1:
        f = min(f, (s["end"] - t) / 0.5)
    out = out * min(max(f, 0), 1)
    for a, d in TL.FLASHES:
        if a <= t < a + d:
            out = np.clip(out * 0.35 + np.array([0.75, 0.12, 0.08], np.float32) * 0.9, 0, 1)
    return out


# =========================================================================== encoding
def frames_of(i):
    f0 = int(round(SHOTS[i]["start"] * FPS))
    f1 = int(round(SHOTS[i]["end"] * FPS))
    return f0, f1


def _ffmpeg(path):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "16",
                             "-pix_fmt", "yuv420p", "-tune", "grain", path], stdin=subprocess.PIPE)


def _u8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


def render_segment(job):
    kind, i = job
    t0 = time.time()
    path = os.path.join(BUILD, "shots", f"{kind}_{i:03d}.mp4")
    if kind == "logo":
        f0, f1 = 0, int(round(SHOTS[0]["start"] * FPS))
        fn = lambda t: logo_frame(t)
    elif kind == "end":
        f0, f1 = int(round(TL.T_TITLE * FPS)), int(round(TL.DUR * FPS))
        fn = lambda t: end_frame(t)
    else:
        f0, f1 = frames_of(i)
        cache = {}
        fn = lambda t: frame_at(i, t, cache)
    p = _ffmpeg(path + ".tmp.mp4")
    for f in range(f0, f1):
        p.stdin.write(_u8(fn(f / FPS)).tobytes())
    p.stdin.close()
    p.wait()
    os.replace(path + ".tmp.mp4", path)
    return kind, i, f1 - f0, time.time() - t0


def jobs():
    return [("logo", 0)] + [("shot", i) for i in range(len(SHOTS))] + [("end", 0)]


def concat():
    lst = os.path.join(BUILD, "shots", "list.txt")
    with open(lst, "w") as f:
        for kind, i in jobs():
            f.write(f"file '{kind}_{i:03d}.mp4'\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
                    os.path.join(BUILD, "picture.mp4")], check=True)
    print("->", os.path.join(BUILD, "picture.mp4"))


def run(js, nproc):
    from multiprocessing import Pool
    js = sorted(js, key=lambda j: -(frames_of(j[1])[1] - frames_of(j[1])[0]) if j[0] == "shot" else 0)
    t0 = time.time()
    from multiprocessing import Lock
    with Pool(nproc, initializer=_init_worker, initargs=(Lock(),), maxtasksperchild=6) as pool:
        for kind, i, n, dt in pool.imap_unordered(render_segment, js):
            print(f"  {kind} {i:3d}: {n} frames in {dt:.0f}s ({dt / max(n, 1):.2f}s/f)   [{time.time() - t0:.0f}s]",
                  flush=True)


# =========================================================================== stills
def still(i, lt=None):
    s = SHOTS[i]
    if lt is None:
        lt = (s["end"] - s["start"]) * 0.6
    return frame_at(i, s["start"] + lt, {})


def contact_sheet(path=None):
    from multiprocessing import Pool
    path = path or os.path.join(BUILD, "contact_sheet.jpg")
    from multiprocessing import Lock
    with Pool(3, initializer=_init_worker, initargs=(Lock(),), maxtasksperchild=4) as pool:
        ims = pool.map(_still_small, range(len(SHOTS)), chunksize=1)
    ims = [_small(logo_frame(1.6))] + ims + [_small(end_frame(TL.DUR - 0.2))]
    cols = 8
    rows = (len(ims) + cols - 1) // cols
    tw, th = ims[0].size
    sheet = Image.new("RGB", (cols * tw, rows * (th + 30)), (16, 12, 10))
    d = ImageDraw.Draw(sheet)
    names = ["logo"] + [f"{k} {s['name']}" for k, s in enumerate(SHOTS)] + ["end"]
    for k, (im, nm) in enumerate(zip(ims, names)):
        x, y = (k % cols) * tw, (k // cols) * (th + 30)
        sheet.paste(im, (x, y))
        d.text((x + 6, y + th + 6), nm[:30], fill=(220, 210, 190))
    sheet.save(path, quality=88)
    print("->", path)


def _small(img):
    return Image.fromarray(_u8(img)).resize((270, 480), Image.LANCZOS)


def _still_small(i):
    try:
        return _small(still(i))
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"!! shot {i} {SHOTS[i]['name']} failed: {e}", flush=True)
        return Image.new("RGB", (270, 480), (120, 20, 20))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "frames"
    nproc = 3
    if "-j" in sys.argv:
        nproc = int(sys.argv[sys.argv.index("-j") + 1])
    if cmd == "stills":
        contact_sheet()
    elif cmd == "still":
        i = int(sys.argv[2])
        lt = float(sys.argv[3]) if len(sys.argv) > 3 else None
        img = still(i, lt)
        Image.fromarray(_u8(img)).save(os.path.join(BUILD, f"still_{i}.png"))
        print("->", os.path.join(BUILD, f"still_{i}.png"))
    elif cmd == "frames":
        run(jobs(), nproc)
        concat()
    elif cmd == "shots":
        ids = [int(a) for a in sys.argv[2:] if a.isdigit()]
        run([("shot", i) for i in ids], nproc)
        concat()
    elif cmd == "list":
        for k, s in enumerate(SHOTS):
            print(f"{k:3d} {s['start']:6.2f}-{s['end']:6.2f} ({s['end'] - s['start']:4.2f}s) {s['set']:6s} {s['trans']:4s} {s['name']}")
