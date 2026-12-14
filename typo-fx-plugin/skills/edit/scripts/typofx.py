#!/usr/bin/env python3
"""Typo FX engine: put the Typo FX typography library on any raw talking video.

    python3 typofx.py doctor                     check everything is installed
    python3 typofx.py install [--model small]    install the speech model, AI cut-out and renderer (one time)
    python3 typofx.py init "<folder>/Typo FX"    create the workspace (inbox, output, brand, references, styles)

    python3 typofx.py list [--q words] [--mood m] [--niche n] [--energy e] [--moment m]
                           [--collection captions|poster] [--free] [--cutout yes|no] [--limit 20] [--json]
    python3 typofx.py show <style-id>            everything about one style + its preview link
    python3 typofx.py presets                    the ready looks

    python3 typofx.py prep <video> [--name n] [--lang en|hi|auto] [--model small] [--fit crop|pad]
    python3 typofx.py fix <job> '{"12":"Claude","38-39":"20-minute"}'   correct transcript words
    python3 typofx.py auto <job> --preset <id>   write a starting plan.json from a preset
    python3 typofx.py plan <job>                 check plan.json and build the timeline (runs the AI cut-out if needed)
    python3 typofx.py storyboard <job>           one still per line -> storyboard.jpg (look at it!)
    python3 typofx.py try <job> <style-id> [--line N]   a short clip of one style on the creator's own video
    python3 typofx.py render <job> [--draft] [--from S --to S]   render with the original audio -> output/

<job> is a job name (under <workspace>/.typofx/jobs/) or a path to a job folder.
"""
import argparse, json, math, os, re, shutil, subprocess, sys, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
EDIT = HERE.parent
ENGINE = EDIT / "engine"
LIB = EDIT / "library"
CONF_DIR = Path(os.environ.get("TYPOFX_HOME", Path.home() / ".typo-fx"))
CONF = CONF_DIR / "config.json"
RUNTIME = CONF_DIR / "runtime"
FPS = 30
W, H = 1080, 1920
STOP = set("a an the and or but so to of in on at for with is are was were be been it its it's this that these those i you he she we they me my your our their as by from if then than not no do does did just really very can will would could should have has had what when where who how why about into out up down over too also only".split())


# ------------------------------------------------------------------ utils --
def say(*a):
    print(*a, flush=True)


def die(msg, code=1):
    print("ERROR: " + msg, file=sys.stderr)
    sys.exit(code)


def run(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def load_json(p, default=None):
    p = Path(p)
    if not p.exists():
        return default
    return json.loads(p.read_text(encoding="utf-8"))


def save_json(p, data, indent=1):
    Path(p).write_text(json.dumps(data, indent=indent, ensure_ascii=False), encoding="utf-8")


def config():
    return load_json(CONF, {}) or {}


def workspace(args=None):
    ws = getattr(args, "workspace", None) or os.environ.get("TYPOFX_WORKSPACE") or config().get("workspace")
    return Path(ws) if ws else None


def catalog():
    return load_json(LIB / "catalog.json")


def presets():
    return {p["id"]: p for p in load_json(LIB / "presets.json")["presets"]}


def user_styles_dir(ws):
    d = ws / "styles" if ws else None
    return d if d and d.exists() else None


def all_styles(ws=None):
    """library catalog + the creator's own styles (styles/*.json sidecars written by the style skill)."""
    st = {e["id"]: e for e in catalog()["styles"]}
    ud = user_styles_dir(ws)
    if ud:
        for f in ud.rglob("*.json"):
            try:
                e = json.loads(f.read_text())
                if isinstance(e, dict) and e.get("id"):
                    e.setdefault("tier", "own")
                    e.setdefault("portable", True)
                    e["own"] = True
                    st[e["id"]] = e
            except Exception:
                pass
    return st


def job_dir(name, args=None):
    p = Path(name)
    if p.exists() and (p / "job.json").exists():
        return p.resolve()
    ws = workspace(args)
    if ws and (ws / ".typofx" / "jobs" / name / "job.json").exists():
        return (ws / ".typofx" / "jobs" / name).resolve()
    die(f"job '{name}' not found (run prep first)")


def ffprobe(video):
    out = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(video)],
                         capture_output=True, text=True, check=True).stdout
    d = json.loads(out)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    return float(d["format"]["duration"]), v, a


def node():
    return shutil.which("node") or die("Node.js is not installed. Run install, or install Node 18+ from nodejs.org.")


def node_env():
    env = dict(os.environ)
    env["TYPOFX_RUNTIME"] = str(RUNTIME)
    return env


# ------------------------------------------------------------- doctor ----
def cmd_doctor(args):
    ok = True

    def chk(name, good, fix=""):
        nonlocal ok
        ok &= bool(good)
        say(("✅ " if good else "❌ ") + name + ("" if good else f"  -> {fix}"))

    chk("ffmpeg", shutil.which("ffmpeg") and shutil.which("ffprobe"), "install ffmpeg (run install)")
    chk("Node.js 18+", shutil.which("node"), "install Node.js from nodejs.org")
    for mod, why in (("numpy", "core"), ("PIL", "images"), ("scipy", "mattes"), ("faster_whisper", "speech to text"), ("rembg", "AI cut-out")):
        try:
            __import__(mod)
            chk(f"python: {mod} ({why})", True)
        except Exception:
            chk(f"python: {mod} ({why})", False, "run install")
    if shutil.which("node"):
        r = subprocess.run([node(), "-e", "const p=require('path'),os=require('os');let ok=0;for(const t of ['playwright',p.join(process.env.TYPOFX_RUNTIME,'node_modules','playwright')]){try{require(t);ok=1;break}catch(e){}}process.exit(ok?0:1)"],
                           env=node_env(), capture_output=True)
        chk("renderer (playwright)", r.returncode == 0, "run install")
    ws = workspace(args)
    chk(f"workspace ({ws})" if ws else "workspace", ws and ws.exists(), "run init \"<folder>/Typo FX\"")
    cat = catalog()
    chk(f"library: {cat['count']} styles ({cat['free_count']} free)", cat["count"] > 0)
    if ok and not args.no_render_test:
        say("render test …")
        try:
            r = subprocess.run([node(), str(ENGINE / "render.js"), "meta", "--out", str(CONF_DIR / "styles_meta.json")], env=node_env(), capture_output=True, text=True, timeout=180)
            chk("render test", r.returncode == 0, r.stderr[-400:])
        except Exception as e:
            chk("render test", False, str(e))
    say("\nAll good." if ok else "\nSome things need fixing.")
    return 0 if ok else 1


def cmd_install(args):
    CONF_DIR.mkdir(parents=True, exist_ok=True)
    py = [sys.executable, "-m", "pip", "install", "--upgrade"]
    say("Installing speech engine, AI cut-out and image tools (a few minutes the first time) …")
    run(py + ["numpy", "pillow", "scipy", "faster-whisper", "rembg", "onnxruntime"])
    if not shutil.which("ffmpeg"):
        say("ffmpeg not found: on Mac `brew install ffmpeg`, on Windows `winget install ffmpeg`, on Linux `sudo apt install ffmpeg`.")
    if shutil.which("npm"):
        RUNTIME.mkdir(parents=True, exist_ok=True)
        if not (RUNTIME / "package.json").exists():
            save_json(RUNTIME / "package.json", {"name": "typo-fx-runtime", "private": True})
        run(["npm", "install", "--silent", "playwright@1"], cwd=RUNTIME)
        run(["npx", "--yes", "playwright", "install", "chromium"], cwd=RUNTIME)
    else:
        say("Node.js / npm not found: install Node.js 18+ from nodejs.org, then run install again.")
    say("Downloading the speech model …")
    from faster_whisper import WhisperModel
    WhisperModel(args.model, device="cpu", compute_type="int8")
    say("Downloading the AI cut-out model …")
    from rembg import new_session
    new_session("u2net_human_seg")
    cfg = config()
    cfg["model"] = args.model
    save_json(CONF, cfg)
    say("Done. Run doctor to check.")


def cmd_init(args):
    ws = Path(args.folder).expanduser().resolve()
    for d in ("inbox", "output", "brand", "references", "styles", "fonts", ".typofx/jobs"):
        (ws / d).mkdir(parents=True, exist_ok=True)
    if not (ws / "brand" / "brand.json").exists():
        shutil.copy(EDIT / "reference" / "brand.example.json", ws / "brand" / "brand.json")
    cfg = config()
    cfg["workspace"] = str(ws)
    CONF_DIR.mkdir(parents=True, exist_ok=True)
    save_json(CONF, cfg)
    say(f"Workspace ready: {ws}")


# ------------------------------------------------------------ library ----
def cmd_list(args):
    ws = workspace(args)
    st = list(all_styles(ws).values())
    q = (args.q or "").lower().split()

    def match(e):
        if args.free and e.get("tier") != "free":
            return False
        if args.collection and e.get("collection") != args.collection:
            return False
        if args.mood and args.mood not in e.get("mood", []):
            return False
        if args.niche and args.niche not in e.get("niche", []):
            return False
        if args.energy and e.get("energy") != args.energy:
            return False
        if args.moment and args.moment not in e.get("moments", []):
            return False
        if args.cutout and e.get("cutout") != (args.cutout == "yes"):
            return False
        if not args.all and not e.get("portable", True):
            return False
        if q:
            hay = " ".join([e["id"], e.get("name", ""), e.get("desc", ""), e.get("use", ""), " ".join(e.get("mood", [])), " ".join(e.get("niche", [])), e.get("family") or ""]).lower()
            return all(w in hay for w in q)
        return True

    res = [e for e in st if match(e)]
    res.sort(key=lambda e: (e.get("tier") != "own", e.get("tier") != "free", e["id"]))
    if args.json:
        print(json.dumps(res[: args.limit], ensure_ascii=False, indent=1))
        return
    say(f"{len(res)} styles" + (f" (showing {args.limit})" if len(res) > args.limit else ""))
    for e in res[: args.limit]:
        mark = {"free": "FREE", "own": "★OWN"}.get(e.get("tier"), "PRO ")
        say(f"{mark} {e['id']:<22} {e.get('name',''):<20} {e.get('collection',''):<8} {e.get('energy',''):<6} {'cut-out ' if e.get('cutout') else ''}| {e.get('use','')[:90]}")


def preview_url(e):
    p = e.get("preview")
    if not p:
        return None
    base = catalog().get("preview_base", "")
    return f"{base}{p['reel']}.mp4#t={p['t0']:.2f},{p['t1']:.2f}"


def cmd_show(args):
    e = all_styles(workspace(args)).get(args.id) or die(f"no style '{args.id}'")
    e = dict(e)
    url = preview_url(e)
    if url:
        e["preview_url"] = url
    print(json.dumps(e, indent=1, ensure_ascii=False))


def cmd_presets(args):
    for p in presets().values():
        say(f"{p['id']:<16} {p['name']:<16} {p['energy']:<6} {p['tier']:<4} for: {p['for']}")
        say(f"{'':<16} hook {p['hook']} · body {p['body'] or '(plain)'} · accents {', '.join(p['accents'])} · cta {p['cta']}")


# --------------------------------------------------------------- prep ----
def transcribe(audio, lang, model_name):
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segs, info = model.transcribe(str(audio), language=None if lang in (None, "auto") else lang, word_timestamps=True,
                                  vad_filter=True, beam_size=5)
    words = []
    for s in segs:
        for w in s.words or []:
            t = w.word.strip()
            if not t:
                continue
            words.append({"w": t, "t0": round(w.start, 3), "t1": round(w.end, 3), "p": round(w.probability, 2)})
    return words, info.language


def import_words(path):
    """word timings from another tool: JSON [{w|word|text, t0|start, t1|end}] or an .srt (timed evenly per cue)."""
    p = Path(path)
    if p.suffix.lower() == ".srt":
        words = []
        ts = lambda x: sum(float(a) * b for a, b in zip(x.replace(",", ".").split(":"), (3600, 60, 1)))
        for block in re.split(r"\n\s*\n", p.read_text(encoding="utf-8-sig")):
            m = re.search(r"([\d:,.]+)\s*-->\s*([\d:,.]+)\s*\n(.+)", block, re.S)
            if not m:
                continue
            a, b, toks = ts(m.group(1)), ts(m.group(2)), m.group(3).split()
            step = (b - a) / max(1, len(toks))
            words += [{"w": t, "t0": round(a + i * step, 3), "t1": round(a + (i + 0.9) * step, 3), "p": 1.0} for i, t in enumerate(toks)]
        return words
    out = []
    for w in json.loads(p.read_text(encoding="utf-8")):
        out.append({"w": str(w.get("w") or w.get("word") or w.get("text")).strip(), "t0": float(w.get("t0", w.get("start"))), "t1": float(w.get("t1", w.get("end"))), "p": 1.0})
    return out


def chunk_lines(words, max_dur=3.8, max_words=9):
    lines, cur = [], []
    for i, w in enumerate(words):
        if cur:
            gap = w["t0"] - words[i - 1]["t1"]
            dur = w["t1"] - words[cur[0]]["t0"]
            prev = words[i - 1]["w"]
            brk = gap > 0.45 or dur > max_dur or len(cur) >= max_words or (re.search(r"[.?!]$", prev) and words[i - 1]["t1"] - words[cur[0]]["t0"] > 1.2)
            if brk:
                lines.append(cur)
                cur = []
        cur.append(i)
    if cur:
        lines.append(cur)
    # merge very short lines into a neighbour when they are close
    out = []
    for ln in lines:
        if out and len(ln) <= 2 and words[ln[0]]["t0"] - words[out[-1][-1]]["t1"] < 0.35 and len(out[-1]) + len(ln) <= max_words + 2:
            out[-1] += ln
        else:
            out.append(ln)
    return [{"n": k, "from": ln[0], "to": ln[-1], "t0": words[ln[0]]["t0"], "t1": words[ln[-1]]["t1"],
             "text": " ".join(words[i]["w"] for i in ln)} for k, ln in enumerate(out)]


def envelope(wav_path, fps=FPS):
    import numpy as np
    with wave.open(str(wav_path)) as wf:
        sr, ch, n = wf.getframerate(), wf.getnchannels(), wf.getnframes()
        a = np.frombuffer(wf.readframes(n), dtype=np.int16).astype(np.float32)
    if ch > 1:
        a = a.reshape(-1, ch).mean(1)
    hop = sr // fps
    k = len(a) // hop
    rms = np.sqrt((a[: k * hop].reshape(k, hop) ** 2).mean(1) + 1e-9)
    ref = np.percentile(rms, 95) or 1
    return [round(float(x), 3) for x in np.clip(rms / ref, 0, 1)]


def write_transcript(jd, words, lines):
    out = []
    for ln in lines:
        out.append(f"L{ln['n']:<3} {ln['t0']:6.2f}-{ln['t1']:6.2f}  " + " ".join(f"#{i} {words[i]['w']}{'(?)' if words[i].get('p', 1) < 0.5 else ''}" for i in range(ln["from"], ln["to"] + 1)))
    (jd / "transcript.txt").write_text("\n".join(out) + "\n", encoding="utf-8")
    return out


def cmd_prep(args):
    video = Path(args.video).expanduser().resolve()
    if not video.exists():
        die(f"video not found: {video}")
    ws = workspace(args)
    base = (ws / ".typofx" / "jobs") if ws else (video.parent / ".typofx" / "jobs")
    name = args.name or re.sub(r"[^a-z0-9]+", "-", video.stem.lower()).strip("-")[:40] or "job"
    jd = base / name
    (jd / "f").mkdir(parents=True, exist_ok=True)
    (jd / "a").mkdir(exist_ok=True)
    dur, v, a = ffprobe(video)
    if not v:
        die("that file has no video stream")
    say(f"Video: {dur:.1f}s, {v.get('width')}x{v.get('height')}" + ("" if a else " (no audio!)"))
    if args.fit == "pad":
        vf = f"fps={FPS},split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:5[bg];[b]scale={W}:{H}:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2"
    else:
        vf = f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    for old in (jd / "f").glob("*.jpg"):
        old.unlink()
    say("Extracting frames …")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", vf, "-q:v", "3", str(jd / "f" / "%04d.jpg")])
    n = len(list((jd / "f").glob("*.jpg")))
    if a:
        run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "2", "-ar", "48000", str(jd / "audio.wav")])
        run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", str(jd / "audio16.wav")])
        env = envelope(jd / "audio16.wav")
        if args.words:
            words, lang = import_words(args.words), args.lang or "en"
        else:
            say("Transcribing (speech to text) …")
            model = args.model or config().get("model", "small")
            words, lang = transcribe(jd / "audio16.wav", args.lang, model)
    else:
        words, lang, env = [], args.lang or "en", []
    lines = chunk_lines(words)
    save_json(jd / "words.json", words)
    save_json(jd / "lines.json", lines)
    save_json(jd / "env.json", env, indent=None)
    meta = load_json(jd / "meta.json") or {}
    meta.update({"n": n, "fps": FPS})
    meta.setdefault("frames", [None] * n)
    if len(meta["frames"]) != n:
        meta["frames"] = [None] * n
    save_json(jd / "meta.json", meta, indent=None)
    save_json(jd / "job.json", {"name": name, "video": str(video), "dur": round(dur, 3), "frames": n, "lang": lang,
                                "workspace": str(ws) if ws else None, "fit": args.fit})
    t = write_transcript(jd, words, lines)
    say(f"Job: {name}  ({jd})  language: {lang}  words: {len(words)}  lines: {len(lines)}")
    say("\n".join(t))


def cmd_fix(args):
    jd = job_dir(args.job, args)
    words = load_json(jd / "words.json")
    fixes = json.loads(args.fixes)
    # apply from the end so ranges keep their indices
    for k in sorted(fixes, key=lambda s: -int(s.split("-")[0])):
        a, b = (int(x) for x in (k.split("-") + [k])[:2])
        if not (0 <= a <= b < len(words)):
            die(f"bad word range {k}")
        nw = {"w": fixes[k], "t0": words[a]["t0"], "t1": words[b]["t1"], "p": 1.0}
        words[a:b + 1] = [nw] if fixes[k] != "" else []
    lines = chunk_lines(words)
    save_json(jd / "words.json", words)
    save_json(jd / "lines.json", lines)
    if (jd / "plan.json").exists():
        say("Note: word numbers changed. Re-check plan.json line/word numbers (or re-run auto).")
    say("\n".join(write_transcript(jd, words, lines)))


# --------------------------------------------------------------- plan ----
def auto_emph(words, idx):
    cands = [i for i in idx if re.sub(r"\W", "", words[i]["w"]).lower() not in STOP and len(re.sub(r"\W", "", words[i]["w"])) >= 4]
    if not cands:
        return []
    num = [i for i in cands if re.search(r"\d", words[i]["w"])]
    return [num[0]] if num else [max(cands, key=lambda i: len(words[i]["w"]))]


def cmd_auto(args):
    jd = job_dir(args.job, args)
    lines = load_json(jd / "lines.json")
    ps = presets()
    ws = workspace(args)
    for look in (load_json(ws / "brand" / "brand.json", {}) or {}).get("my_looks", []) if ws else []:
        ps[look["id"]] = dict({"name": look["id"], "every": 2, "accents": [], "body": None}, **look)
    p = ps.get(args.preset) or die(f"no preset '{args.preset}'. See: presets")
    p.setdefault("name", p["id"])
    if not p["accents"]:
        p["accents"] = [p["body"]]
    segs, acc_i = [], 0
    for k, ln in enumerate(lines):
        if k == 0:
            st, why = p["hook"], "hook"
        elif k == len(lines) - 1 and len(lines) > 2:
            st, why = p["cta"], "cta"
        elif k % max(1, p.get("every", 2)) == 0:
            st, why = p["accents"][acc_i % len(p["accents"])], "accent"
            acc_i += 1
        else:
            st, why = p["body"], "body"
        segs.append({"line": k, "style": st, "role": why, "text": ln["text"]})
    plan = {"preset": p["id"], "brand_colors": False, "watermark": False, "segments": segs}
    save_json(jd / "plan.json", plan)
    say(f"plan.json written from preset {p['name']} ({len(segs)} lines). Edit it, then run plan.")


def build_timeline(jd, args):
    job = load_json(jd / "job.json")
    words = load_json(jd / "words.json")
    lines = load_json(jd / "lines.json")
    plan = load_json(jd / "plan.json") or die("no plan.json in the job (write one, or run auto)")
    ws = Path(job["workspace"]) if job.get("workspace") else workspace(args)
    styles = all_styles(ws)
    brand = load_json(ws / "brand" / "brand.json", {}) if ws else {}
    warn, err = [], []
    segs = []
    for k, s in enumerate(plan.get("segments", [])):
        st = s.get("style")
        if not st:
            continue                                  # plain line, footage only
        if st not in styles:
            err.append(f"segment {k}: unknown style '{st}'")
            continue
        e = styles[st]
        if not e.get("portable", True):
            warn.append(f"segment {k}: {st} is anchored to the demo room; check the storyboard")
        if "line" in s:
            lines_sel = s["line"] if isinstance(s["line"], list) else [s["line"], s["line"]]
            if not (0 <= lines_sel[0] <= lines_sel[-1] < len(lines)):
                err.append(f"segment {k}: line {s['line']} out of range (0-{len(lines)-1})")
                continue
            a, b = lines[lines_sel[0]]["from"], lines[lines_sel[-1]]["to"]
        elif "words" in s:
            a, b = s["words"]
            if not (0 <= a <= b < len(words)):
                err.append(f"segment {k}: words {s['words']} out of range")
                continue
        else:
            err.append(f"segment {k}: needs 'line' or 'words'")
            continue
        idx = list(range(a, b + 1))
        if len(idx) > 14:
            warn.append(f"segment {k}: {len(idx)} words is long for one style; split it")
        em = s.get("emph")
        if em is None:
            em_idx = auto_emph(words, idx)
        else:
            em_idx = []
            for x in em:
                if isinstance(x, int):
                    em_idx.append(x)
                else:
                    em_idx += [i for i in idx if re.sub(r"\W", "", words[i]["w"]).lower() == re.sub(r"\W", "", str(x)).lower()]
        src = {}
        if s.get("zoom"):
            src = {"zoom": float(s["zoom"]), "punch": True, "fx": s.get("fx", 0.5), "fy": s.get("fy", 0.4)}
        segs.append({"style": st, "a": a, "b": b, "seed": k, "src": src, "brand": s.get("brand", True), "cutout": e.get("cutout", False),
                     "opt": s.get("opt", {}),
                     "words": [{"w": s.get("text_override", {}).get(str(i), words[i]["w"]), "emph": i in em_idx, "t0": words[i]["t0"], "t1": words[i]["t1"]} for i in idx]})
    segs.sort(key=lambda x: x["a"])
    for i in range(1, len(segs)):
        if segs[i]["a"] <= segs[i - 1]["b"]:
            err.append(f"segments overlap at word #{segs[i]['a']} ({segs[i-1]['style']} / {segs[i]['style']})")
    dur = job["dur"]
    late = [s for s in segs if s["words"][0]["t0"] >= dur - 0.3]
    for s in late:
        warn.append(f"{s['style']}: its words start after the video ends; skipped")
    segs = [s for s in segs if s not in late]
    for i, s in enumerate(segs):
        prev_end = segs[i - 1]["t1"] if i else 0.0
        s["t0"] = round(max(prev_end, s["words"][0]["t0"] - 0.25), 3)
        nxt = segs[i + 1]["words"][0]["t0"] - 0.25 if i + 1 < len(segs) else dur
        s["t1"] = round(min(nxt, max(s["words"][-1]["t1"] + 0.6, s["t0"] + 2.2), dur), 3)
        if s["t1"] - s["t0"] < 1.0:
            warn.append(f"{s['style']} on screen only {s['t1']-s['t0']:.1f}s")
    tl = {"job": str(jd), "fps": FPS, "srcFps": FPS, "frames": job["frames"], "dur": dur,
          "segments": [{k: v for k, v in s.items() if k not in ("a", "b", "cutout")} for s in segs],
          "env": load_json(jd / "env.json", []), "envFps": FPS, "label": False,
          "watermark": (brand.get("handle") and ("@" + brand["handle"].lstrip("@"))) if plan.get("watermark") else False,
          "userStyles": str(ws / "styles") if ws and (ws / "styles").exists() else None}
    if plan.get("brand_colors") and brand.get("colors"):
        c = brand["colors"]
        tl["brandPal"] = {k: c[k] for k in ("ink", "dark", "accent", "light") if k in c}
    return tl, segs, warn, err


def frames_needed(segs, n, all_frames=False):
    need = set()
    for s in segs:
        if s["cutout"] or all_frames:
            need.update(range(max(1, int(s["t0"] * FPS) + 1), min(n, int(math.ceil(s["t1"] * FPS)) + 1) + 1))
    return need


def mattes(jd, need, stride=6):
    """AI cut-out for every frame in `need`, and head/body boxes on every `stride`-th frame of the whole video."""
    import numpy as np
    from PIL import Image
    meta = load_json(jd / "meta.json")
    n = meta["n"]
    have = {int(p.stem) for p in (jd / "a").glob("*.png")}
    todo = sorted((need | set(range(1, n + 1, stride)) | {n}) - have)
    if todo:
        from rembg import new_session, remove
        sess = new_session(os.environ.get("TYPOFX_MATTE_MODEL", "u2net_human_seg"))
        say(f"AI cut-out on {len(todo)} frames …")
        for k, i in enumerate(todo):
            im = Image.open(jd / "f" / f"{i:04d}.jpg").convert("RGB").resize((540, 960), Image.LANCZOS)
            m = remove(im, session=sess, only_mask=True, post_process_mask=False)
            Image.merge("LA", (Image.new("L", (540, 960), 255), m.convert("L"))).save(jd / "a" / f"{i:04d}.png")
            if k % 60 == 0:
                say(f"  {k}/{len(todo)}")
    # boxes from every alpha we have, then interpolate + smooth across all frames
    boxes = {}
    for p in sorted((jd / "a").glob("*.png")):
        i = int(p.stem)
        al = np.asarray(Image.open(p).getchannel("A"), dtype=np.float32) / 255
        on = al > 0.5
        ys, xs = np.nonzero(on)
        if len(ys) < 200:
            continue
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
        widths = on[y0:y0 + 120].sum(1)
        hw = float(np.median(widths[12:40])) if len(widths) > 40 else float(widths.max())
        band = np.nonzero(on[y0 + 10:y0 + 50])[1]
        hx = float(band.mean()) if len(band) else (x0 + x1) / 2
        boxes[i] = np.array([x0, y0, x1, y1, hx - hw / 2, y0, hx + hw / 2, y0 + hw * 1.35], dtype=np.float64) * 2
    frames = [None] * n
    if boxes:
        ks = sorted(boxes)
        arr = np.array([boxes[k] for k in ks])
        xs = np.arange(1, n + 1)
        full = np.stack([np.interp(xs, ks, arr[:, j]) for j in range(8)], 1)
        from scipy.ndimage import uniform_filter1d
        full = uniform_filter1d(full, 5, axis=0)
        for i in range(n):
            v = [round(float(x), 1) for x in full[i]]
            frames[i] = {"body": v[0:4], "head": v[4:8]}
    meta["frames"] = frames
    save_json(jd / "meta.json", meta, indent=None)


def cmd_plan(args):
    jd = job_dir(args.job, args)
    tl, segs, warn, err = build_timeline(jd, args)
    for w in warn:
        say("⚠️  " + w)
    if err:
        for e in err:
            say("❌ " + e)
        die("plan has errors")
    need = frames_needed(segs, tl["frames"])
    mattes(jd, need)
    save_json(jd / "timeline.json", tl)
    covered = sum(s["t1"] - s["t0"] for s in tl["segments"])
    say(f"✅ timeline: {len(tl['segments'])} styled lines, {covered:.1f}s of {tl['dur']:.1f}s covered, {sum(1 for s in segs if s['cutout'])} with the AI cut-out")
    for s in tl["segments"]:
        say(f"  {s['t0']:6.2f}-{s['t1']:6.2f}  {s['style']:<22} " + " ".join(("*" + w["w"] + "*") if w["emph"] else w["w"] for w in s["words"]))


def render_stills(jd, tl_path, times, out_dir):
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in out_dir.glob("*.jpg"):
        f.unlink()
    r = subprocess.run([node(), str(ENGINE / "render.js"), "stills", str(tl_path), "--times", ",".join(f"{t:.3f}" for t in times), "--dir", str(out_dir)],
                       env=node_env(), capture_output=True, text=True)
    if r.returncode:
        die("render failed:\n" + r.stderr[-1500:])
    if r.stderr.strip():
        say(r.stderr.strip()[-800:])
    return sorted(out_dir.glob("still_*.jpg"))


def contact_sheet(files, labels, out, cols=4, w=270, h=480):
    from PIL import Image, ImageDraw
    rows = math.ceil(len(files) / cols)
    sheet = Image.new("RGB", (cols * (w + 6) + 6, rows * (h + 40) + 6), (18, 18, 18))
    d = ImageDraw.Draw(sheet)
    for k, (f, lab) in enumerate(zip(files, labels)):
        im = Image.open(f).convert("RGB").resize((w, h), Image.LANCZOS)
        x, y = 6 + (k % cols) * (w + 6), 6 + (k // cols) * (h + 40)
        sheet.paste(im, (x, y))
        d.text((x + 4, y + h + 6), lab[:44], fill=(235, 235, 235))
    sheet.save(out, quality=88)
    return out


def cmd_storyboard(args):
    jd = job_dir(args.job, args)
    tl_path = jd / "timeline.json"
    if not tl_path.exists():
        die("run plan first")
    tl = load_json(tl_path)
    times, labels = [], []
    for k, s in enumerate(tl["segments"]):
        last = s["words"][-1]["t1"]
        times.append(min(s["t1"] - 0.3, max(s["t0"] + 0.6, last - 0.05)))
        labels.append(f"{k}. {s['style']} @{s['t0']:.1f}s")
    files = render_stills(jd, tl_path, times, jd / "stills")
    out = contact_sheet(files, labels, jd / "storyboard.jpg")
    say(str(out))


def cmd_try(args):
    jd = job_dir(args.job, args)
    lines = load_json(jd / "lines.json")
    ln = args.line if args.line is not None else 0
    plan_path, keep = jd / "plan.json", None
    if plan_path.exists():
        keep = plan_path.read_text()
    save_json(plan_path, {"segments": [{"line": ln, "style": args.style}]})
    try:
        tl, segs, warn, err = build_timeline(jd, args)
    finally:
        if keep is not None:
            plan_path.write_text(keep)
        else:
            plan_path.unlink()
    if err:
        die("; ".join(err))
    mattes(jd, frames_needed(segs, tl["frames"]))
    s = tl["segments"][0]
    tl_path = jd / f"try_{args.style}.json"
    save_json(tl_path, tl)
    ws = Path(load_json(jd / "job.json").get("workspace") or ".")
    out = (ws / "output" if (ws / "output").exists() else jd) / f"try_{args.style}_L{ln}.mp4"
    tmp = jd / "try_video.mp4"
    run([node(), str(ENGINE / "render.js"), "video", str(tl_path), "--out", str(tmp), "--from", str(int(s["t0"] * FPS)), "--to", str(int(s["t1"] * FPS)), "--width", "720"], env=node_env())
    mux(jd, tmp, out, s["t0"], s["t1"] - s["t0"])
    say(str(out))


def mux(jd, video, out, start, length):
    audio = jd / "audio.wav"
    if audio.exists():
        run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-ss", f"{start:.3f}", "-t", f"{length:.3f}", "-i", str(audio), "-map", "0:v", "-map", "1:a",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(out)])
    else:
        shutil.copy(video, out)


def cmd_render(args):
    jd = job_dir(args.job, args)
    tl_path = jd / "timeline.json"
    if not tl_path.exists():
        die("run plan first")
    tl = load_json(tl_path)
    job = load_json(jd / "job.json")
    a = float(args.start or 0)
    b = float(args.end or tl["dur"])
    ws = Path(job["workspace"]) if job.get("workspace") else None
    outdir = ws / "output" if ws and (ws / "output").exists() else jd
    suffix = "-draft" if args.draft else ""
    out = outdir / f"{job['name']}-typofx{suffix}.mp4"
    tmp = jd / f"video{suffix}.mp4"
    say(f"Rendering {b - a:.1f}s ({'draft 720p' if args.draft else 'final 1080x1920'}) …")
    run([node(), str(ENGINE / "render.js"), "video", str(tl_path), "--out", str(tmp), "--from", str(int(a * FPS)), "--to", str(int(math.ceil(b * FPS))),
         "--width", "720" if args.draft else "1080"], env=node_env())
    mux(jd, tmp, out, a, b - a)
    say(str(out))


# --------------------------------------------------------------- main ----
def main():
    ap = argparse.ArgumentParser(description="Typo FX engine", formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    ap.add_argument("--workspace", help="workspace folder (default: the one from init)")
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("doctor"); p.add_argument("--no-render-test", action="store_true"); p.set_defaults(fn=cmd_doctor)
    p = sp.add_parser("install"); p.add_argument("--model", default="small"); p.set_defaults(fn=cmd_install)
    p = sp.add_parser("init"); p.add_argument("folder"); p.set_defaults(fn=cmd_init)
    p = sp.add_parser("list")
    for k in ("q", "mood", "niche", "energy", "moment", "collection"):
        p.add_argument("--" + k)
    p.add_argument("--cutout", choices=["yes", "no"])
    p.add_argument("--free", action="store_true"); p.add_argument("--all", action="store_true", help="include scene-locked styles")
    p.add_argument("--limit", type=int, default=25); p.add_argument("--json", action="store_true"); p.set_defaults(fn=cmd_list)
    p = sp.add_parser("show"); p.add_argument("id"); p.set_defaults(fn=cmd_show)
    p = sp.add_parser("presets"); p.set_defaults(fn=cmd_presets)
    p = sp.add_parser("prep"); p.add_argument("video"); p.add_argument("--name"); p.add_argument("--lang", default="auto")
    p.add_argument("--model"); p.add_argument("--words", help="use word timings from a JSON or .srt file instead of transcribing")
    p.add_argument("--fit", choices=["crop", "pad"], default="crop"); p.set_defaults(fn=cmd_prep)
    p = sp.add_parser("fix"); p.add_argument("job"); p.add_argument("fixes"); p.set_defaults(fn=cmd_fix)
    p = sp.add_parser("auto"); p.add_argument("job"); p.add_argument("--preset", required=True); p.set_defaults(fn=cmd_auto)
    p = sp.add_parser("plan"); p.add_argument("job"); p.set_defaults(fn=cmd_plan)
    p = sp.add_parser("storyboard"); p.add_argument("job"); p.set_defaults(fn=cmd_storyboard)
    p = sp.add_parser("try"); p.add_argument("job"); p.add_argument("style"); p.add_argument("--line", type=int); p.set_defaults(fn=cmd_try)
    p = sp.add_parser("render"); p.add_argument("job"); p.add_argument("--draft", action="store_true")
    p.add_argument("--from", dest="start"); p.add_argument("--to", dest="end"); p.set_defaults(fn=cmd_render)
    args = ap.parse_args()
    sys.exit(args.fn(args) or 0)


if __name__ == "__main__":
    main()
