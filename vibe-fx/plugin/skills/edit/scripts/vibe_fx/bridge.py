"""VIBE FX bridge: render any of the 722 premium effects (7 colour packs) over any edited video.

Pipeline for the `fx` events of one render (all events share one pass over the footage):

  1. probe    load each effect's page in a headless browser and run it for every frame of its window without
              drawing, to learn exactly which footage frames it shows (full frames and person cut-outs)
  2. footage  one decode pass over base.mp4 (the cut + reframed + zoomed edit) with the colour look applied:
              writes those frames as JPG, and for cut-out frames a MODNet person mask (PNG) and an RGBA cut-out (WebP)
  3. track    head/body boxes from the masks (effects anchor to the head), a soft empty-set plate for the
              effects that need one (median of the frames where the person moved away, holes inpainted)
  4. draw     render the window frame by frame (JPG sequence) at the output resolution

The render graph then overlays each sequence on the graded video during its window.
Time inside a page is the edit's own output time, footage frame n = base.mp4 frame n (30 fps).
"""
import asyncio
import functools
import glob
import http.server
import json
import math
import os
import re
import shutil
import subprocess
import threading
import time
import urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
FX_DEFAULT_DUR = 1.2      # the effects are designed for ~1.2 s windows (they scale up to ~3 s)
EMBER = "FF5A1F"
WORKERS = 3


class FxClip:
    """One rendered effect window: frames/<n0+1 .. n1+1>.jpg cover output frames n0..n1."""

    def __init__(self, eid, a, b, n0, n1, frames_dir, sounds):
        self.eid, self.a, self.b, self.n0, self.n1, self.frames_dir, self.sounds = eid, a, b, n0, n1, frames_dir, sounds

    def __repr__(self):
        return f"FxClip({self.eid} {self.a:.2f}-{self.b:.2f}s, frames {self.n0}-{self.n1})"


# --------------------------------------------------------------------------- assets

def web_root():
    """The effect pages: web/ inside the plugin (written by tools/build.py), or $VIBE_FX_WEB."""
    for p in (os.path.join(HERE, "web"), os.environ.get("VIBE_FX_WEB") or ""):
        if p and os.path.exists(os.path.join(p, "engine", "runtime.js")):
            return p
    return None


@functools.lru_cache(maxsize=1)
def packs():
    """{pack id: {name, mood, accent, backdrop {hex, lab}, light, effects}} from web/packs.json."""
    root = web_root()
    p = os.path.join(root, "packs.json") if root else ""
    if not p or not os.path.exists(p):
        return {}
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def pack_of(eid):
    for k, v in packs().items():
        if eid in v.get("effects", ()):
            return k
    return "noir"


def pack_accent(pack):
    return (packs().get(pack) or {}).get("accent", EMBER)


def catalog():
    """{id: meta} from web/catalog.json (written by the plugin build script); a development checkout reads the
    effects in a headless browser once and caches the result."""
    root = web_root()
    if not root:
        return {}
    p = os.path.join(root, "catalog.json")
    if not os.path.exists(p) and os.path.isdir(os.path.join(root, "effects")):
        from vibe_engine.core import user_cache
        p = os.path.join(user_cache(), "vibe_fx_catalog.json")
        newest = max(os.path.getmtime(f) for f in glob.glob(os.path.join(root, "effects", "*.js")))
        if not os.path.exists(p) or os.path.getmtime(p) < newest:
            try:
                meta = build_catalog(root)
            except Exception:
                return {}
            with open(p, "w", encoding="utf-8") as f:
                json.dump(meta, f, indent=1)
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def build_catalog(web):
    """Load every effect in one page and read its metadata (FX_META)."""
    return asyncio.run(_build_catalog(web))


async def _build_catalog(web):
    import tempfile
    from playwright.async_api import async_playwright
    ids = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(web, "effects", "*.js")))
    job = tempfile.mkdtemp(prefix="vibefx-cat-")
    cfg = {"mode": "edit", "fps": 30, "T": 2, "src": "/job/src", "mask": "/job/m", "cut": "/job/c", "plate": "/job/p.jpg",
           "srcFps": 30, "srcN": 60, "track": {"frames": {}}, "categories": {}, "reel": {"id": "cat", "vol": "", "items": []}}
    html = PAGE.split('<script src="/effects/')[0].format(q="", fontcss="", cfg=json.dumps(cfg), pack="noir")
    html += "".join(f'<script src="/effects/{i}.js"></script>' for i in ids) + "</body></html>"
    with open(os.path.join(job, "cat.html"), "w", encoding="utf-8") as f:
        f.write(html)
    srv = _serve(web, job)
    try:
        async with async_playwright() as pw:
            b = await _launch(pw)
            pg = await b.new_page()
            await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/job/cat.html")
            await pg.evaluate("window.ready")
            meta = await pg.evaluate("window.FX_META()")
            await b.close()
    finally:
        srv.shutdown()
        shutil.rmtree(job, ignore_errors=True)
    for k, m in meta.items():
        m["dur"] = FX_DEFAULT_DUR
        m["pack"] = pack_of(k)
    return meta


def sound_file(name):
    root = web_root()
    for d in ("assets/sfx", "sfx"):
        p = os.path.join(root, d, name + ".wav") if root else ""
        if p and os.path.exists(p):
            return p
    return None


def _find_browser_paths():
    env = os.environ.get("VIBE_CHROME")
    cands = [env] if env else []
    cands += ["/opt/pw-browsers/chromium",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
              "/Applications/Chromium.app/Contents/MacOS/Chromium",
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge"]
    local = os.environ.get("LOCALAPPDATA")
    if local:
        cands.append(os.path.join(local, "Google", "Chrome", "Application", "chrome.exe"))
    return [c for c in cands if c and os.path.exists(c)]


BROWSER_ARGS = ["--disable-gpu-vsync", "--font-render-hinting=none", "--force-color-profile=srgb", "--hide-scrollbars"]


async def _launch(pw):
    """Playwright's own Chromium, else an installed Chrome / Edge."""
    errs = []
    try:
        return await pw.chromium.launch(args=BROWSER_ARGS)
    except Exception as e:
        errs.append(str(e).splitlines()[0])
    for ch in ("chrome", "msedge"):
        try:
            return await pw.chromium.launch(channel=ch, args=BROWSER_ARGS)
        except Exception as e:
            errs.append(str(e).splitlines()[0])
    for p in _find_browser_paths():
        try:
            return await pw.chromium.launch(executable_path=p, args=BROWSER_ARGS)
        except Exception as e:
            errs.append(str(e).splitlines()[0])
    raise RuntimeError("no usable browser for VIBE FX (run `python3 vibe.py install`): " + " | ".join(errs[:3]))


def available():
    """(ok, reason). Checks the pieces without starting a browser."""
    if not web_root():
        return False, "VIBE FX effect files are missing (reinstall the VIBE FX plugin)"
    try:
        import playwright  # noqa: F401
    except Exception:
        return False, "VIBE FX needs the browser renderer: run `python3 vibe.py install`"
    try:
        import cv2  # noqa: F401
        import numpy  # noqa: F401
        import onnxruntime  # noqa: F401
    except Exception:
        return False, "VIBE FX needs opencv + onnxruntime: run `python3 vibe.py install`"
    from . import license
    return license.status()


# --------------------------------------------------------------------------- local web server

class _Handler(http.server.SimpleHTTPRequestHandler):
    """/job/... -> this render's work folder, everything else -> the effect files.
    `?accent=RRGGBB&pack=<id>` on .js/.css swaps that pack's accent for another colour (brand or footage match)."""
    web = job = None
    MIME = {".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png",
            ".webp": "image/webp", ".ttf": "font/ttf", ".otf": "font/otf", ".woff2": "font/woff2", ".json": "application/json",
            ".svg": "image/svg+xml"}

    def log_message(self, *a):
        pass

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        rel = urllib.parse.unquote(u.path).lstrip("/")
        base = self.web
        if rel.startswith("job/"):
            base, rel = self.job, rel[4:]
        p = os.path.normpath(os.path.join(base, rel))
        if not p.startswith(os.path.normpath(base)) or not os.path.isfile(p):
            self.send_response(404)
            self.end_headers()
            return
        ext = os.path.splitext(p)[1].lower()
        with open(p, "rb") as f:
            data = f.read()
        qs = urllib.parse.parse_qs(u.query)
        acc = qs.get("accent", [""])[0]
        if acc and ext in (".js", ".css") and re.fullmatch(r"[0-9A-Fa-f]{6}", acc):
            data = recolor(data.decode("utf-8"), acc, pack_accent(qs.get("pack", ["noir"])[0])).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", self.MIME.get(ext, "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "max-age=3600")
        self.end_headers()
        self.wfile.write(data)


def recolor(src, acc, old=EMBER):
    """Swap a pack's accent (hex and r, g, b triplets, e.g. ember #FF5A1F / 255,90,31) for another colour,
    keeping alphas. Every pack writes its accent literally (or as var(--ember)), so this follows it everywhere."""
    r, g, b = int(acc[0:2], 16), int(acc[2:4], 16), int(acc[4:6], 16)
    o = [int(old[i:i + 2], 16) for i in (0, 2, 4)]
    src = re.sub("#" + old, "#" + acc.upper(), src, flags=re.I)
    src = re.sub(rf"\b{o[0]}\s*,\s*{o[1]}\s*,\s*{o[2]}\b", f"{r}, {g}, {b}", src)
    return src


def _serve(web, job):
    h = type("H", (_Handler,), {"web": web, "job": job})
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


# --------------------------------------------------------------------------- page

PAGE = """<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/themes/{pack}.css{q}">
<style>{fontcss}</style></head><body>
<div id="frame">
  <div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div>
    <div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div>
  <div id="OV" class="L"></div>
  <div id="HUD" class="L"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div>
    <div id="hudName"></div><div id="hudCat"></div></div>
  <div id="TOP" class="L"></div>
  <div id="grade" class="L"></div><canvas id="grain"></canvas>
</div>
<script>window.CFG = {cfg};</script>
<script src="/engine/runtime.js"></script>
<script src="/effects/{eid}.js{q}"></script>
</body></html>"""


def _font_css(web):
    """Inter is a system font on the authoring machine; the plugin bundles it."""
    d = os.path.join(web, "assets", "fonts")
    css = []
    for fam, pat in (("Inter", "Inter-"), ("Inter Display", "InterDisplay-")):
        for p in sorted(glob.glob(os.path.join(d, pat + "*.otf"))):
            name = os.path.basename(p)[len(pat):-4]
            w = {"Thin": 100, "ExtraLight": 200, "Light": 300, "Regular": 400, "Medium": 500, "SemiBold": 600,
                 "Bold": 700, "ExtraBold": 800, "Black": 900}.get(name.replace("Italic", "") or "Regular", 400)
            style = "italic" if "Italic" in name else "normal"
            css.append(f'@font-face{{font-family:"{fam}";src:url(/assets/fonts/{os.path.basename(p)});'
                       f'font-weight:{w};font-style:{style}}}')
    return "".join(css)


def _page(job, k, eid, item, total_frames, track, accent, fontcss):
    pack = pack_of(eid)
    cfg = {"mode": "edit", "fps": 30, "T": total_frames / 30.0, "src": "/job/src", "mask": "/job/mask", "cut": "/job/cut",
           "plate": f"/job/plate_{k}.jpg", "srcFps": 30, "srcN": total_frames, "track": {"fps": 30, "frames": track},
           "categories": {}, "reel": {"id": "edit", "vol": "", "items": [item]}}
    q = f"?accent={accent}&pack={pack}" if accent and accent.upper() != pack_accent(pack).upper() else ""
    html = PAGE.format(q=q, cfg=json.dumps(cfg), eid=eid, fontcss=fontcss, pack=pack)
    name = f"page_{k}.html"
    with open(os.path.join(job, name), "w", encoding="utf-8") as f:
        f.write(html)
    return "/job/" + name


# --------------------------------------------------------------------------- footage

def _modnet():
    import onnxruntime as ort
    from vibe_engine import ai
    sess = ort.InferenceSession(ai.ensure_model(), providers=["CPUExecutionProvider"])
    return sess, sess.get_inputs()[0].name


def _guided(guide, p, r, eps):
    """Fast guided filter (He et al.): snaps a soft matte to the real edges of the frame (hair, sleeves, fingers).
    Coefficients are solved at half size and applied at full size."""
    import cv2
    h, w = p.shape
    gs = cv2.resize(guide, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    ps = cv2.resize(p, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    k = (2 * max(1, r // 2) + 1,) * 2
    box = lambda x: cv2.boxFilter(x, -1, k)  # noqa: E731
    mi, mp = box(gs), box(ps)
    a = (box(gs * ps) - mi * mp) / (box(gs * gs) - mi * mi + eps)
    b = mp - a * mi
    a = cv2.resize(box(a), (w, h), interpolation=cv2.INTER_LINEAR)
    b = cv2.resize(box(b), (w, h), interpolation=cv2.INTER_LINEAR)
    return a * guide + b


def _mask(sess, iname, rgb, prev=None, short=512):
    """MODNet matte (short side `short`, 512 = final quality, 384 = preview, 256 = tracking) -> mask at the frame's
    size, edge-refined with a guided filter on the frame itself so hair and edges follow the real picture."""
    import cv2
    import numpy as np
    h, w = rgb.shape[:2]
    lng = int(round(short * max(h, w) / min(h, w) / 32)) * 32
    mw, mh = (short, lng) if h >= w else (lng, short)
    x = cv2.resize(rgb, (mw, mh), interpolation=cv2.INTER_AREA).astype(np.float32)
    x = ((x / 255.0 - 0.5) / 0.5).transpose(2, 0, 1)[None]
    m = np.clip(sess.run(None, {iname: x})[0][0, 0], 0, 1)
    if prev is not None:
        m = 0.7 * m + 0.3 * prev
    al = cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC)
    if short >= 384 and min(h, w) >= 300:
        g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
        al = _guided(g, al.astype(np.float32), max(4, int(round(min(h, w) / 135))), 2e-4)
    al = np.clip((al - 0.10) / 0.75, 0, 1)
    al = cv2.GaussianBlur(al, (3, 3), 0)
    return m, al


def _track_row(al):
    """head [cx, top, halfW, chin] and body [x0, y0, x1, y1] in 1080x1920 page pixels from a mask."""
    import cv2
    import numpy as np
    m = cv2.resize(al, (540, 960), interpolation=cv2.INTER_AREA) > 0.5
    ys, xs = np.nonzero(m)
    if len(ys) < 400:
        return None
    top = int(ys.min())
    cols = np.nonzero(m[top + 20:top + 55].any(0))[0]
    band = np.nonzero(m[top:top + 60].any(0))[0]
    cx = float((cols.min() + cols.max()) / 2) if len(cols) else float(band.mean())
    hw = float((cols.max() - cols.min()) / 2) if len(cols) else 30.0
    hw = min(max(hw, 22.0), 140.0)
    chin = top + hw * 2.55
    return {"head": [round(cx * 2, 1), top * 2, round(hw * 2, 1), round(chin * 2, 1)],
            "body": [int(xs.min()) * 2, top * 2, int(xs.max()) * 2, int(ys.max()) * 2]}


def _smooth_track(track):
    """5-tap smoothing of head boxes over runs of consecutive frames (masks jitter by a few px)."""
    import numpy as np
    keys = sorted(track)
    runs, cur = [], []
    for f in keys:
        if cur and f != cur[-1] + 1:
            runs.append(cur)
            cur = []
        cur.append(f)
    if cur:
        runs.append(cur)
    for run in runs:
        if len(run) < 3:
            continue
        for k in range(4):
            v = np.array([track[f]["head"][k] for f in run], float)
            sm = np.convolve(np.pad(v, 2, mode="edge"), np.ones(5) / 5, mode="valid")
            for f, x in zip(run, sm):
                track[f]["head"][k] = round(float(x), 1)


def _footage(base_path, look, wd, job, need_src, need_cut, need_head, RW, RH, preview):
    """One decode pass: graded JPGs for need_src; masks + RGBA cut-outs + tracking rows for need_cut;
    tracking rows only (fast low-res matte) for need_head."""
    import cv2
    import numpy as np
    from vibe_engine.core import ffmpeg
    for d in ("src", "mask", "cut"):
        os.makedirs(os.path.join(job, d), exist_ok=True)
    need_head = need_head - need_cut
    allf = need_src | need_cut | need_head
    if not allf:
        return {}
    lo, hi = min(allf), max(allf)
    # trim by frame number (exact), then grade only the frames we keep
    vf = f"trim=start_frame={lo}:end_frame={hi + 1},setpts=PTS-STARTPTS," + (look + "," if look else "") + f"scale={RW}:{RH}"
    dec = subprocess.Popen([ffmpeg(), "-v", "error", "-i", base_path, "-vf", vf,
                            "-frames:v", str(hi - lo + 1), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE, cwd=wd)
    sess = iname = None
    if need_cut or need_head:
        sess, iname = _modnet()
    short = 384 if preview else 512
    fsz = RW * RH * 3
    track, prev, prev_i = {}, None, -9
    i = lo
    while i <= hi:
        buf = dec.stdout.read(fsz)
        if len(buf) < fsz:
            break
        if i in allf:
            rgb = np.frombuffer(buf, np.uint8).reshape(RH, RW, 3)
            bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
            name = f"{i + 1:05d}"
            cv2.imwrite(os.path.join(job, "src", name + ".jpg"), bgr, [cv2.IMWRITE_JPEG_QUALITY, 93])
            if i in need_head:
                _, al = _mask(sess, iname, rgb, None, 256)
                row = _track_row(al)
                if row:
                    track[i] = row
            if i in need_cut:
                m, al = _mask(sess, iname, rgb, prev if prev_i == i - 1 else None, short)
                prev, prev_i = m, i
                a8 = (al * 255).astype(np.uint8)
                cv2.imwrite(os.path.join(job, "mask", name + ".png"), a8)
                cv2.imwrite(os.path.join(job, "cut", name + ".webp"), np.dstack([bgr, a8]), [cv2.IMWRITE_WEBP_QUALITY, 92])
                row = _track_row(al)
                if row:
                    track[i] = row
        i += 1
    dec.stdout.close()
    dec.wait()
    # frames past the end of the video (a request beyond the last frame) reuse the last one we have
    have = sorted(int(os.path.basename(p)[:5]) - 1 for p in glob.glob(os.path.join(job, "src", "*.jpg")))
    if have:
        for f in allf:
            if f > have[-1]:
                for d, ext in (("src", ".jpg"), ("mask", ".png"), ("cut", ".webp")):
                    s = os.path.join(job, d, f"{have[-1] + 1:05d}{ext}")
                    if os.path.exists(s):
                        shutil.copyfile(s, os.path.join(job, d, f"{f + 1:05d}{ext}"))
    _smooth_track(track)
    return track


def _plate(job, frames, out):
    """Soft empty-set plate: per-pixel median of the frames where the person is not, holes inpainted."""
    import cv2
    import numpy as np
    ims, ms = [], []
    for f in frames:
        s = cv2.imread(os.path.join(job, "src", f"{f + 1:05d}.jpg"))
        m = cv2.imread(os.path.join(job, "mask", f"{f + 1:05d}.png"), 0)
        if s is None or m is None:
            continue
        ims.append(s)
        ms.append(m)
    if not ims:
        return False
    H, W = ims[0].shape[:2]
    sw, sh = W // 4, H // 4
    st = np.stack([cv2.resize(x, (sw, sh), interpolation=cv2.INTER_AREA) for x in ims]).astype(np.float32)
    person = np.stack([cv2.dilate(cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA), np.ones((9, 9), np.uint8)) > 40
                       for m in ms])
    data = np.where(person[..., None], np.nan, st)
    with np.errstate(all="ignore"):
        import warnings
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            med = np.nanmedian(data, axis=0)
    hole = np.isnan(med[..., 0])
    med = np.nan_to_num(med).clip(0, 255).astype(np.uint8)
    if hole.any():
        med = cv2.inpaint(med, hole.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA)
    up = cv2.resize(med, (W, H), interpolation=cv2.INTER_CUBIC)
    up = cv2.GaussianBlur(up, (0, 0), 3)
    # where the first frame shows background, keep its real detail (feathered)
    keep = 1 - cv2.GaussianBlur((cv2.dilate(ms[0], np.ones((31, 31), np.uint8)) > 30).astype(np.float32), (0, 0), 12)
    plate = (ims[0].astype(np.float32) * keep[..., None] + up.astype(np.float32) * (1 - keep[..., None])).astype(np.uint8)
    cv2.imwrite(out, plate, [cv2.IMWRITE_JPEG_QUALITY, 92])
    return True


# --------------------------------------------------------------------------- browser passes

async def _probe_and_meta(ctx_b, url, times):
    pg = await ctx_b.new_page()
    await pg.goto(url)
    await pg.evaluate("window.ready")
    meta = await pg.evaluate("window.FX_META()")
    await pg.evaluate("window.PROBE = true")
    for t in times:
        await pg.evaluate("t => window.renderAt(t)", t)
    used = await pg.evaluate("window.probeUsed()")
    await pg.close()
    return meta, used


async def _draw(browser, url, frames, out_dir, scale, errs, progress):
    os.makedirs(out_dir, exist_ok=True)
    queue = list(frames)

    async def worker():
        ctx_b = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=scale)
        pg = await ctx_b.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "Failed to load" not in m.text else None)
        await pg.goto(url)
        await pg.evaluate("window.ready")
        while queue:
            n = queue.pop(0)
            await pg.evaluate("t => window.renderAt(t)", n / 30.0)
            await pg.screenshot(path=os.path.join(out_dir, f"{n + 1:05d}.jpg"), type="jpeg", quality=92)
            progress()
        await ctx_b.close()

    await asyncio.gather(*[worker() for _ in range(min(WORKERS, len(frames)))])


def _times(n0, n1):
    return [n / 30.0 for n in range(n0, n1 + 1)]


async def _run(specs, base_path, look, wd, RW, RH, total_frames, preview, log):
    from playwright.async_api import async_playwright
    web = web_root()
    job = os.path.join(wd, "fx")
    os.makedirs(job, exist_ok=True)
    srv = _serve(web, job)
    host = f"http://127.0.0.1:{srv.server_address[1]}"
    fontcss = _font_css(web)
    clips = []
    try:
        async with async_playwright() as pw:
            browser = await _launch(pw)
            # 1. probe every effect: which footage frames does it show?
            probe_ctx = await browser.new_context(viewport={"width": 1080, "height": 1920})
            plans = []
            for k, s in enumerate(specs):
                item = {"id": s["effect"], "name": s["effect"], "cat": "", "t0": s["a"], "t1": s["b"]}
                if s.get("params"):
                    item["params"] = s["params"]
                url = host + _page(job, k, s["effect"], item, total_frames, {}, s.get("accent"), fontcss)
                # first pass with an approximate window just to read the effect's lead-in / tail
                meta, _ = await _probe_and_meta(probe_ctx, url, [])
                m = meta.get(s["effect"])
                if not m:
                    log(f"⚠️  VIBE FX: unknown effect '{s['effect']}' — skipped.")
                    continue
                n0 = max(0, math.ceil((s["a"] - m["pre"]) * 30 - 1e-6))
                n1 = min(total_frames - 1, math.ceil((s["b"] + m["post"]) * 30 - 1e-6) - 1)
                _, used = await _probe_and_meta(probe_ctx, url, _times(n0, n1))
                src = {int(u[2:]) - 1 for u in used if u.startswith("s:")}
                cut = {int(u[2:]) - 1 for u in used if u.startswith("c:")}
                needs = set(m.get("needs") or [])
                head = set()
                if needs & {"head", "cut", "plate"}:   # head boxes for every frame shown
                    head = {min(total_frames - 1, int(math.floor(t * 30 + 1e-6))) for t in _times(n0, n1)} | src
                plate_frames = []
                if "plate" in needs:
                    span = list(range(max(0, n0 - 45), min(total_frames, n1 + 46)))
                    step = max(1, len(span) // 14)
                    plate_frames = span[::step]
                    cut |= set(plate_frames)
                plans.append(dict(k=k, spec=s, meta=m, item=item, n0=n0, n1=n1, src=src, cut=cut, head=head,
                                  plate=plate_frames))
            await probe_ctx.close()
            if not plans:
                return []
            # 2. footage: one pass for all effects
            need_src = set().union(*[p["src"] | p["cut"] for p in plans])
            need_cut = set().union(*[p["cut"] for p in plans])
            need_head = set().union(*[p["head"] for p in plans])
            t0 = time.time()
            track = _footage(base_path, look, wd, job, need_src, need_cut, need_head, RW, RH, preview)
            log(f"🎞  VIBE FX footage: {len(need_src)} frames, {len(need_cut)} cut-outs ({time.time() - t0:.0f}s)")
            # 3 + 4. plates, then draw each effect
            scale = 0.5 if preview else RW / 1080.0
            face_hits = []
            for p in plans:
                k, s = p["k"], p["spec"]
                if p["plate"] and not _plate(job, p["plate"], os.path.join(job, f"plate_{k}.jpg")):
                    shutil.copyfile(os.path.join(job, "src", f"{p['n0'] + 1:05d}.jpg"), os.path.join(job, f"plate_{k}.jpg"))
                tr = {str(f): track[f] for f in sorted(p["src"] | p["cut"] | p["head"]) if f in track}
                url = host + _page(job, k, s["effect"], p["item"], total_frames, tr, s.get("accent"), fontcss)
                out = os.path.join(job, f"frames_{k}")
                frames = list(range(p["n0"], p["n1"] + 1))
                errs, done, t1 = [], [0], time.time()

                def prog():
                    done[0] += 1

                await _draw(browser, url, frames, out, scale, errs, prog)
                # quality gate: a graphic (not a person transformation) must never sit on the face
                cat_ = p["meta"].get("cat")
                if cat_ not in ("camera", "frame") and frames:
                    try:
                        from . import director
                        pick = frames[len(frames) // 6::max(1, len(frames) // 6)][:6]
                        src = [os.path.join(job, "src", f"{n + 1:05d}.jpg") for n in pick]
                        fxp = [os.path.join(out, f"{n + 1:05d}.jpg") for n in pick]
                        ok_pairs = [(a, b) for a, b in zip(src, fxp) if os.path.exists(a) and os.path.exists(b)]
                        if ok_pairs:
                            share = director.covers_face([a for a, _ in ok_pairs], [b for _, b in ok_pairs])
                            if cat_ != "person" and share >= 0.34:
                                log(f"❌ VIBE FX {s['effect']} at {s['a']:.1f}s covers the speaker's face in "
                                    f"{share:.0%} of its frames on this footage: swap it (fx-pick, same meaning).")
                                face_hits.append(s["effect"])
                            elif cat_ == "person" and share >= 0.5:
                                log(f"⚠️  VIBE FX {s['effect']} at {s['a']:.1f}s changes the face in {share:.0%} of its "
                                    f"frames: look at the stills; if a card or panel sits on the face, swap it.")
                    except Exception as ex:
                        log(f"(face check skipped for {s['effect']}: {type(ex).__name__})")
                uniq = list(dict.fromkeys(errs))
                if uniq:
                    log(f"⚠️  VIBE FX {s['effect']}: page reported {len(uniq)} error(s): {uniq[0][:160]}")
                sounds = []
                for snd in p["meta"].get("sfx") or []:
                    name, off, db = snd[0], float(snd[1]), float(snd[2]) if len(snd) > 2 else -14.0
                    f = sound_file(name)
                    if f:
                        sounds.append((s["a"] + off, f, round(10 ** (db / 20.0) * s.get("sfx_gain", 1.0), 4)))
                clips.append(FxClip(s["effect"], s["a"], s["b"], p["n0"], p["n1"], out, sounds))
                log(f"✨ VIBE FX {s['effect']}: {len(frames)} frames ({time.time() - t1:.0f}s)")
            await browser.close()
    finally:
        srv.shutdown()
    return clips


def prepare(specs, base_path, look, wd, RW, RH, total_frames, preview=False, log=print):
    """specs: [{effect, a, b, params?, accent? (RRGGBB), sfx_gain?}] in output seconds.
    Renders every effect window to a JPG sequence; returns [FxClip]."""
    if not specs:
        return []
    return asyncio.run(_run(specs, base_path, look, wd, RW, RH, total_frames, preview, log))
