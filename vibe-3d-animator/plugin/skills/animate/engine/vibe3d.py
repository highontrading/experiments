#!/usr/bin/env python3
"""Vibe 3D Animator engine: turns a scene.js (Three.js) into a finished video with sound.

Run `vibe3d.py help`. Only the Python standard library is used. Drawing happens in the Chrome or Edge
that is already on the computer; FFmpeg is kept in a private folder, so nothing else is changed.
"""
import glob, hashlib, http.server, json, math, os, platform, re, shutil, signal, subprocess, sys, tempfile, threading, time, urllib.parse, webbrowser
from pathlib import Path

HERE = Path(__file__).resolve().parent
HOME = Path(os.environ.get("VIBE_3D_HOME", Path.home() / ".vibe-3d-animator"))
TEMPLATES = HERE.parent / "templates"
SIZES = {"9:16": (1080, 1920), "1:1": (1080, 1080), "16:9": (1920, 1080), "4:5": (1080, 1350)}
TYPES = {".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html; charset=utf-8", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png",
         ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".wasm": "application/wasm", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".mp3": "audio/mpeg",
         ".wav": "audio/wav", ".ogg": "audio/ogg", ".m4a": "audio/mp4"}
NOWIN = {"creationflags": 0x08000000} if os.name == "nt" else {}  # no flashing console windows on Windows

HELP = """Vibe 3D Animator
  install                         get FFmpeg into a private folder (once, about 30 MB)
  doctor                          check everything works and how fast this computer draws
  templates                       list the finished scenes a project can start from
  new DIR [--like TEMPLATE] [--size 9:16|1:1|16:9|4:5] [--fps 24|30|60]   create a project folder
  look DIR [--times 0,1.2,3] [--count 8] [--width 360]     chosen moments side by side -> work/look.jpg
  look DIR --around 2.4           12 frames in a row around a moment, to judge movement
  look DIR --at 2.4               one large, finished frame -> work/frame.jpg
  check DIR                       find mistakes: jumps in a loop, dead time, dark frames, wrong sounds
  sound DIR                       only the sound -> work/sound.wav (and into the last video, if its picture is unchanged)
  hear NAME[,NAME...]             make listening copies of built-in sounds or music
  render DIR [--draft|--best] [--jobs N]   the finished video -> out/NAME.mp4. Run it again after a stop and it goes on
  cover DIR --at 2.4              a full-size still for a thumbnail -> out/NAME-cover.png
  resize DIR NEWDIR --size 1:1    copy a project into another shape
  open DIR                        open the out folder"""


class Problem(Exception):
    pass


def need(ok, text):
    if not ok:
        raise Problem(text)


# ---------- what the computer has ----------
def chrome():
    env, c = os.environ, []
    c += [env.get("CHROME_PATH"), *(shutil.which(n) for n in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge", "brave-browser", "chrome"))]
    for base in ("/Applications", str(Path.home() / "Applications")):
        c += [f"{base}/{n}.app/Contents/MacOS/{n}" for n in ("Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium")]
    for root in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        if env.get(root):
            c += [Path(env[root]) / p for p in ("Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe", "BraveSoftware/Brave-Browser/Application/brave.exe")]
    c += ["/opt/pw-browsers/chromium", *sorted(glob.glob(str(Path.home() / ".cache/ms-playwright/chromium-*/chrome-linux*/chrome")))]
    return next((str(p) for p in c if p and Path(p).is_file()), None)


def ffmpeg():
    """The private copy, or one on this computer that can write H.264."""
    mine = sorted(glob.glob(str(HOME / "lib/imageio_ffmpeg/binaries/ffmpeg-*")))
    if mine:
        return mine[-1]
    exe = shutil.which("ffmpeg")
    if exe and b"libx264" in subprocess.run([exe, "-hide_banner", "-encoders"], capture_output=True, **NOWIN).stdout:
        return exe
    return None


def run_ffmpeg(args, cwd=None):
    exe = ffmpeg()
    need(exe, "FFmpeg is missing. Run install once")
    r = subprocess.run([exe, "-hide_banner", "-y", *map(str, args)], cwd=cwd, capture_output=True, stdin=subprocess.DEVNULL, **NOWIN)
    err = r.stderr.decode("utf-8", "replace")
    need(r.returncode == 0, "FFmpeg stopped: " + err[-500:])
    return err


def install():
    need(sys.version_info >= (3, 8), "Python 3.8 or newer is needed (python.org)")
    HOME.mkdir(parents=True, exist_ok=True)
    if not ffmpeg():
        print("Getting FFmpeg, about 30 MB ...", flush=True)
        r = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "--disable-pip-version-check", "--no-deps", "--upgrade", "--target", str(HOME / "lib"), "imageio-ffmpeg"], capture_output=True, **NOWIN)
        need(r.returncode == 0, "The download did not work: " + r.stderr.decode("utf-8", "replace")[-400:])
        need(ffmpeg(), "FFmpeg arrived without a program for this computer")
    sys.exit(0 if doctor() else 1)


def doctor():
    good = True
    def line(name, fn):
        nonlocal good
        try:
            print(f"OK    {name}: {fn()}", flush=True)
        except Exception as e:
            good = False
            print(f"FAIL  {name}: {e}", flush=True)
    def browser():
        c = chrome()
        where = "this is a Linux machine without one. If you are in Cowork or on the web, open the Code tab of the Claude desktop app on your own Mac or Windows computer" if platform.system() == "Linux" else "install Google Chrome, or set CHROME_PATH to its program file"
        need(c, where)
        return c
    def movie():
        need(ffmpeg(), "missing, run install")
        return ffmpeg()
    def draw():
        need(chrome(), "no browser to draw with")
        r = json.loads(Stage({"mode": "test", "width": 1080, "height": 1920, "fps": 24, "software": software()}).run()["result"])
        need(r["ok"], f"the test picture came out wrong on {r['gpu']}. Try again with VIBE_3D_GPU=gl, then VIBE_3D_GPU=software")
        speed(r["seconds"])
        slow = " There is no graphics card in use, so films will take long." if re.search("swiftshader|llvmpipe|basic render", r["gpu"], re.I) else ""
        return f"{r['gpu']}, {r['seconds']:.2f} s for a simple full-size frame.{slow}"
    line("Python", lambda: sys.version.split()[0]); line("FFmpeg", movie); line("Browser", browser); line("Drawing", draw)
    print("Everything is ready." if good else "Something is missing, see above.")
    return good


def speed(s=None):
    f = HOME / "speed.json"
    if s:
        HOME.mkdir(parents=True, exist_ok=True)
        f.write_text(json.dumps({"seconds": s}))
    return json.loads(f.read_text())["seconds"] if f.exists() else None


# ---------- the browser that draws ----------
def software():
    """True when there is no graphics card to use. On Linux that needs a screen (DISPLAY); Mac and Windows always have one."""
    how = os.environ.get("VIBE_3D_GPU")
    return how == "software" or (not how and platform.system() == "Linux" and not os.environ.get("DISPLAY"))


def browser_flags():
    how = os.environ.get("VIBE_3D_GPU", "")
    if software():
        angle = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
    elif how == "gl":
        angle = ["--use-angle=gl"]
    else:
        angle = {"Darwin": ["--use-angle=metal"], "Windows": ["--use-angle=d3d11"]}.get(platform.system(), ["--use-angle=gl"])
    return ["--headless=new", "--use-gl=angle", *angle, "--enable-gpu", "--ignore-gpu-blocklist", "--force_high_performance_gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-sync",
            "--disable-background-networking", "--disable-component-update", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows",
            "--disable-gpu-watchdog", "--mute-audio", "--hide-scrollbars", "--force-color-profile=srgb", "--force-device-scale-factor=1", "--window-size=800,800"] + (["--no-sandbox"] if hasattr(os, "geteuid") and os.geteuid() == 0 else [])


class Stage:
    """A small local server. Browsers ask it for work and post pictures back. Reachable only from this computer, with a secret address."""

    def __init__(self, job, project=None, frames=None, sink=None, workers=1):
        self.job, self.project, self.sink, self.workers = job, project and Path(project).resolve(), sink, workers
        self.queue, self.total, self.got, self.out, self.error = list(frames or []), len(frames or []), 0, {}, None
        self.token, self.beat, self.finished, self.lock = os.urandom(12).hex(), time.time(), set(), threading.Lock()
        me = self

        class Handler(http.server.BaseHTTPRequestHandler):
            protocol_version = "HTTP/1.1"

            def log_message(self, *a):
                pass

            def reply(self, body=b"", code=200, kind="application/octet-stream"):
                self.send_response(code)
                self.send_header("Content-Type", kind)
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(body)

            def parts(self):
                p = urllib.parse.unquote(urllib.parse.urlparse(self.path).path).strip("/").split("/", 2)
                return (p + [""])[1:3] if p[0] == me.token and len(p) > 1 else None

            def do_GET(self):
                p = self.parts()
                if not p:
                    return self.reply(code=404)
                if p[0] == "job":
                    return self.reply(json.dumps(me.job).encode(), kind="application/json")
                if p[0] == "next":
                    with me.lock:
                        n = me.queue.pop(0) if me.queue else None
                    return self.reply(json.dumps({} if n is None else {"n": n}).encode(), kind="application/json")
                root = {"engine": HERE, "project": me.project}.get(p[0])
                f = (root / p[1]).resolve() if root else None
                if not f or root not in f.parents or not f.is_file():
                    return self.reply(code=404)
                self.reply(f.read_bytes(), kind=TYPES.get(f.suffix.lower(), "application/octet-stream"))

            def do_POST(self):
                body, p = self.rfile.read(int(self.headers.get("Content-Length", 0))), self.parts()
                if not p or p[0] != "post":
                    return self.reply(code=404)
                me.beat, what = time.time(), p[1]
                if what == "error":
                    me.error = me.error or body.decode("utf-8", "replace") or "unknown"
                elif what == "log":
                    print("  note:", body.decode("utf-8", "replace"), flush=True)
                elif what.startswith("frame/"):
                    try:
                        me.sink(int(what[6:]), body)
                        me.got += 1
                    except OSError as e:
                        me.error = f"A frame could not be saved: {e}"
                elif what.startswith("done/"):
                    me.finished.add(int(what[5:]))
                elif what != "beat":
                    me.out[what] = body
                self.reply()

        self.srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.srv.daemon_threads = True
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()

    def run(self, progress=False):
        exe = chrome()
        need(exe, "Google Chrome or Microsoft Edge is needed. Install Chrome, or set CHROME_PATH")
        tmp, procs, t0, shown = Path(tempfile.mkdtemp(prefix="vibe3d-")), [], time.time(), 0
        env, patience = {**os.environ, "NO_PROXY": "127.0.0.1", "no_proxy": "127.0.0.1"}, 1200 if platform.system() == "Linux" else 300
        try:
            for i in range(self.workers):
                url = f"http://127.0.0.1:{self.srv.server_port}/{self.token}/engine/web/page.html?w={i}"
                procs.append(subprocess.Popen([exe, *browser_flags(), f"--user-data-dir={tmp / str(i)}", url], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env, **NOWIN))
            self.beat = time.time()
            while len(self.finished) < self.workers:
                time.sleep(.05)
                if self.error:
                    raise Problem("The scene stopped with a mistake:\n" + self.error)
                if time.time() - self.beat > patience:
                    raise Problem(f"The browser stopped answering for {patience // 60} minutes. Close heavy apps and try --jobs 1, or a simpler scene")
                for i, p in enumerate(procs):
                    if p.poll() is not None and i not in self.finished:
                        time.sleep(.3)
                        raise Problem("The browser closed early" + (": " + self.error if self.error else ". Close other heavy apps and try again with --jobs 1"))
                if progress and self.got and time.time() - shown > 10:
                    shown = time.time()
                    left = (shown - t0) / self.got * (self.total - self.got)
                    print(f"  {self.got} of {self.total} frames, about {clock(left)} left", flush=True)
            return self.out
        finally:
            for p in procs:
                p.terminate()
            for p in procs:
                try:
                    p.wait(10)
                except subprocess.TimeoutExpired:
                    p.kill()
            self.srv.shutdown()
            shutil.rmtree(tmp, ignore_errors=True)


# ---------- projects ----------
def clock(s):
    return f"{s:.0f} seconds" if s < 90 else f"{s / 60:.0f} minutes" if s < 5400 else f"{s / 3600:.1f} hours"


def templates():
    return sorted(p.parent.name for p in TEMPLATES.glob("*/scene.js"))


def settings(d):
    f = Path(d) / "project.json"
    need((Path(d) / "scene.js").exists(), f"There is no scene.js in {d}. Create a project with new")
    try:
        s = json.loads(f.read_text("utf-8-sig")) if f.exists() else {}
    except json.JSONDecodeError as e:
        raise Problem(f"project.json is not valid JSON: line {e.lineno}, {e.msg}")
    size, fps = s.get("size", "9:16"), s.get("fps", 24)
    need(isinstance(size, str) and size in SIZES, f"size must be one of {', '.join(SIZES)}")
    need(fps in (24, 25, 30, 50, 60), "fps must be 24, 25, 30, 50 or 60")
    name = re.sub(r'[\\/:*?"<>|]+', "-", str(s.get("name") or Path(d).resolve().name)).strip(". ") or "film"
    return {"name": name, "size": size, "fps": fps, "width": SIZES[size][0], "height": SIZES[size][1]}


def new(d, size, like, fps):
    d = Path(d)
    need(not (d / "scene.js").exists(), f"{d} already has a scene.js")
    need(size in SIZES, f"size must be one of {', '.join(SIZES)}")
    need(like in templates(), f"There is no template called {like}. Use one of: {', '.join(templates())}")
    for s in ("assets", "work", "out"):
        (d / s).mkdir(parents=True, exist_ok=True)
    src = TEMPLATES / like
    for f in src.rglob("*"):
        if f.is_file() and f.name not in ("guide.md", "preview.jpg"):
            (d / f.relative_to(src)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(f, d / f.relative_to(src))
    (d / "project.json").write_text(json.dumps({"name": d.resolve().name, "size": size, "fps": fps}, indent=1, ensure_ascii=False), "utf-8")
    print(f"Project ready: {d.resolve()}\nIt starts from the template {like}. Read {src / 'guide.md'} first.")


def job(P, mode, width=None, **more):
    k = (width or min(P["width"], P["height"])) / min(P["width"], P["height"])
    return {"mode": mode, "fps": P["fps"], "width": round(P["width"] * k / 2) * 2, "height": round(P["height"] * k / 2) * 2, "quality": "good", **more}


def look(d, times=None, count=8, width=None, around=None, at=None):
    P = settings(d)
    if at is not None:
        r, name = Stage(job(P, "look", width, single=True, times=[at]), d).run(), "frame.jpg"
    else:
        if around is not None:
            times = [max(0, around + (i - 5) / P["fps"]) for i in range(12)]
        r, name = Stage(job(P, "look", width or 360, quality="draft", times=times, count=count), d).run(), "look.jpg"
    out = Path(d) / "work" / name
    out.parent.mkdir(exist_ok=True)
    out.write_bytes(r["file"])
    print(out.resolve())


def check(d):
    P = settings(d)
    r = json.loads(Stage(job(P, "check", 160), d).run()["result"])
    print(f"{P['name']}: {P['width']}x{P['height']}, {r['duration']:g} s at {r['fps']} frames a second, {'loops, ' if r['loop'] else ''}{r['cues']} sounds, music: {r['music'] or 'none'}")
    for n in r["note"]:
        print("  " + n)
    for w in r["warn"]:
        print("  ! " + w)
    print("No mistakes found." if not r["warn"] else f"{len(r['warn'])} to look at.")
    s = speed()
    if s:
        print(f"Rendering should take roughly {clock(s * r['frames'] * 1.2)} to {clock(s * r['frames'] * 4)}, depending on how much is in the scene.")


def make_sound(d):
    """work/sound.wav at the loudness Instagram, YouTube and TikTok expect."""
    P, work = settings(d), Path(d) / "work"
    work.mkdir(exist_ok=True)
    raw, out = work / "raw.wav", work / "sound.wav"
    raw.write_bytes(Stage(job(P, "sound", 64), d).run()["file"])
    err = run_ffmpeg(["-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"])
    m = json.loads(err[err.rindex("{"):err.rindex("}") + 1])
    loud = float(m["input_i"])
    gain = max(-20, min(18, -14 - loud)) if math.isfinite(loud) else 0
    run_ffmpeg(["-v", "error", "-i", raw, "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled", "-ar", "48000", "-c:a", "pcm_s16le", out])
    raw.unlink()
    return out


def fingerprint(d, P, quality):
    """Changes whenever the picture could change. Sound-only edits are found by the sound command instead."""
    h = hashlib.sha256(json.dumps([P["width"], P["height"], P["fps"], quality]).encode())
    files = [f for f in Path(d).rglob("*") if f.is_file() and f.relative_to(d).parts[0] not in ("work", "out") and not f.name.startswith(".")]
    for f in sorted(files) + sorted((HERE / "web").glob("*.js")):
        if f.name not in ("sound.js", "project.json", "guide.md"):
            h.update(f.name.encode())
            h.update(f.read_bytes())
    return h.hexdigest()[:12]


def workers(n):
    if n:
        return max(1, n)
    cores = os.cpu_count() or 2
    return max(1, cores // 4) if software() else 2 if cores >= 8 else 1


def free_name(folder, name, ext):
    f, v = folder / f"{name}{ext}", 2
    while f.exists():
        f = folder / f"{name}-v{v}{ext}"
        v += 1
    return f


def stay_awake():
    """A long render should not stop because the computer falls asleep. Ends by itself when this program ends."""
    try:
        if platform.system() == "Darwin":
            subprocess.Popen(["caffeinate", "-i", "-w", str(os.getpid())], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        elif os.name == "nt":
            import ctypes
            ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)
    except Exception:
        pass


def render(d, quality, jobs):
    P, d = settings(d), Path(d)
    work, out, draft = d / "work", d / "out", quality == "draft"
    work.mkdir(exist_ok=True)
    out.mkdir(exist_ok=True)
    need(ffmpeg(), "FFmpeg is missing. Run install once")
    info = json.loads(Stage(job(P, "facts", 64), d).run()["result"])
    sound, T, key = make_sound(d), info["duration"], fingerprint(d, P, quality)     # the sound first: a mistake there shows in seconds
    frames = work / "frames" / key
    for old in (work / "frames").glob("*"):
        if old.name != key:
            shutil.rmtree(old, ignore_errors=True)
    frames.mkdir(parents=True, exist_ok=True)
    stay_awake()
    todo = [n for n in range(info["frames"]) if not (frames / f"{n:05d}.jpg").exists()]
    t0, k = time.time(), min(workers(jobs), max(1, len(todo)))
    if todo:
        print(f"Drawing {len(todo)} frames{' (the rest are done already)' if len(todo) < info['frames'] else ''} ...", flush=True)
        def keep(n, body):
            part = frames / f"{n:05d}.part"
            part.write_bytes(body)
            part.replace(frames / f"{n:05d}.jpg")
        Stage(job(P, "render", 540 if draft else None, quality=quality), d, todo, keep, k).run(True)
    missing = [n for n in range(info["frames"]) if not (frames / f"{n:05d}.jpg").exists()]
    need(not missing, f"{len(missing)} frames are missing. Run render again, it only draws those")
    dest = out / f"{P['name']}-draft.mp4" if draft else free_name(out, P["name"], ".mp4")
    encode(frames, P["fps"], T, sound, dest, draft)
    if not draft:
        (work / "last.json").write_text(json.dumps({"video": dest.name}), "utf-8")
    shutil.rmtree(frames, ignore_errors=True)
    print(f"Done in {clock(time.time() - t0)}: {dest.resolve()} ({dest.stat().st_size / 1e6:.1f} MB)")


def encode(frames, fps, T, sound, dest, draft):
    run_ffmpeg(["-v", "error", "-framerate", fps, "-i", "%05d.jpg", "-i", sound.resolve(), "-map", "0:v", "-map", "1:a", "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
                "-c:v", "libx264", "-profile:v", "high", "-preset", "veryfast" if draft else "slow", "-crf", "24" if draft else "17", "-maxrate", "24M", "-bufsize", "36M",
                "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "256k", "-t", f"{T:.4f}", "-movflags", "+faststart", dest.resolve()], cwd=frames)


def sound(d):
    d = Path(d)
    wav = make_sound(d)
    print(wav.resolve())
    last = d / "work" / "last.json"
    if last.exists():
        video = d / "out" / json.loads(last.read_text("utf-8"))["video"]
        if video.exists():
            P = settings(d)
            dest = free_name(d / "out", P["name"], ".mp4")
            run_ffmpeg(["-v", "error", "-i", video, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", dest])
            last.write_text(json.dumps({"video": dest.name}), "utf-8")
            print(f"The last video with the new sound: {dest.resolve()}\nIf movement or timing changed too, run render instead.")


def hear(names):
    d = Path.cwd() / "sounds-to-hear"
    d.mkdir(exist_ok=True)
    for n in names:
        f = d / f"{n}.wav"
        f.write_bytes(Stage({"mode": "hear", "fps": 24, "width": 64, "height": 64, "names": [n]}).run()["file"])
        print(f)


def cover(d, at):
    P, d = settings(d), Path(d)
    (d / "out").mkdir(exist_ok=True)
    f = free_name(d / "out", P["name"] + "-cover", ".png")
    tmp = d / "work" / "cover.jpg"
    tmp.parent.mkdir(exist_ok=True)
    tmp.write_bytes(Stage(job(P, "look", None, single=True, times=[at], quality="best"), d).run()["file"])
    run_ffmpeg(["-v", "error", "-i", tmp, "-frames:v", "1", f])
    tmp.unlink()
    print(f.resolve())


def resize(d, to, size):
    d, to = Path(d), Path(to)
    settings(d)
    need(size in SIZES, f"size must be one of {', '.join(SIZES)}")
    need(not to.exists(), f"{to} already exists")
    shutil.copytree(d, to, ignore=shutil.ignore_patterns("work", "out"))
    f = to / "project.json"
    s = json.loads(f.read_text("utf-8-sig")) if f.exists() else {}
    f.write_text(json.dumps({**s, "name": to.resolve().name, "size": size}, indent=1, ensure_ascii=False), "utf-8")
    print(f"{to.resolve()} is now {size}. Look at it before rendering: the subject may need more or less room.")


def flag(a, name, default=None, kind=str):
    if "--" + name not in a:
        return default
    i = a.index("--" + name)
    need(i + 1 < len(a), f"--{name} needs a value")
    v = a[i + 1]
    del a[i:i + 2]
    try:
        return kind(v)
    except ValueError:
        raise Problem(f"--{name} {v} is not a number")


def main():
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    for name in ("SIGTERM", "SIGHUP", "SIGBREAK"):      # when somebody stops a render, the hidden browser is closed too
        if hasattr(signal, name):
            signal.signal(getattr(signal, name), lambda *_: sys.exit("Stopped. Run the same command again to go on."))
    a = sys.argv[1:]
    cmd = a.pop(0) if a else "help"
    quality = "draft" if "--draft" in a else "best" if "--best" in a else "good"
    a = [x for x in a if x not in ("--draft", "--best")]
    times = flag(a, "times")
    o = {"times": [float(t) for t in times.split(",")] if times else None, "count": flag(a, "count", 8, int), "width": flag(a, "width", None, int), "around": flag(a, "around", None, float), "at": flag(a, "at", None, float)}
    size, like, fps, jobs = flag(a, "size"), flag(a, "like", "start"), flag(a, "fps", 24, int), flag(a, "jobs", 0, int)
    extra = [x for x in a if x.startswith("--")]
    need(not extra, f"Unknown option {' '.join(extra)}")
    need(len(a) >= {"new": 1, "look": 1, "check": 1, "sound": 1, "render": 1, "cover": 1, "open": 1, "resize": 2, "hear": 1}.get(cmd, 0), "Something is missing.\n" + HELP)
    if cmd in ("help", "-h", "--help"):
        print(HELP)
    elif cmd == "install":
        install()
    elif cmd == "doctor":
        sys.exit(0 if doctor() else 1)
    elif cmd == "templates":
        print((TEMPLATES / "index.md").read_text("utf-8"))
    elif cmd == "new":
        new(a[0], size or "9:16", like, fps)
    elif cmd == "look":
        look(a[0], **o)
    elif cmd == "check":
        check(a[0])
    elif cmd == "sound":
        sound(a[0])
    elif cmd == "hear":
        hear(a[0].split(","))
    elif cmd == "render":
        render(a[0], quality, jobs)
    elif cmd == "cover":
        need(o["at"] is not None, "Say which moment: --at 2.4")
        cover(a[0], o["at"])
    elif cmd == "resize":
        need(size, "Say which shape: --size 1:1")
        resize(a[0], a[1], size)
    elif cmd == "open":
        webbrowser.open((Path(a[0]) / "out").resolve().as_uri())
    else:
        raise Problem(f"Unknown command {cmd}\n{HELP}")


if __name__ == "__main__":
    try:
        main()
    except Problem as e:
        sys.exit(f"STOPPED: {e}")
    except KeyboardInterrupt:
        sys.exit("Stopped.")
