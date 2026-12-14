"""Command-line interface for the VIBE FX engine (built on the Vibe Editor engine)."""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time

from . import ai, render
from .core import (DEFAULT_BRAND, LIB, VERSION, WS_DIRS, VibeError, build_segments, captions_reg, die, ensure_fonts,
                   ffmpeg, ffmpeg_candidates, find_ws, fmt_ts, fonts_reg, has_libass, info, job_dir, lib, load_json,
                   looks_reg, probe, reset_ffmpeg, resolve_job, run_ff, save_json, set_ws, slug,
                   sounds_reg, timeline_text, transcribe, TimeMap, ws_paths)

PIP_PKGS = ["faster-whisper", "imageio-ffmpeg", "fonttools", "onnxruntime", "numpy"]
FX_PKGS = ["playwright", "opencv-python-headless"]   # VIBE FX browser renderer + image tools


def pip_install(pkgs):
    base = [sys.executable, "-m", "pip", "install", "--upgrade", "--disable-pip-version-check"]
    last = ""
    for extra in ([], ["--user"], ["--break-system-packages"], ["--user", "--break-system-packages"]):
        p = subprocess.run(base + extra + pkgs, capture_output=True, text=True)
        if p.returncode == 0:
            return True, ""
        last = p.stderr[-800:]
    return False, last


def cmd_install(a):
    info(f"Python {sys.version.split()[0]} at {sys.executable}")
    if sys.version_info < (3, 9):
        die("Python 3.9 or newer is needed.")
    info("Installing speech engine, ffmpeg, font tools and AI cut-out runtime (one time, a few minutes)…")
    ok, err = pip_install(PIP_PKGS)
    if not ok:
        ok, err = pip_install(PIP_PKGS[:3])
        if not ok:
            die("pip install failed:\n" + err)
        info("⚠️  AI cut-out runtime could not be installed — everything else works.")
    info("✅ Python packages installed")
    reset_ffmpeg()
    info(f"✅ ffmpeg: {ffmpeg()}")
    if not a.skip_model:
        info(f"Downloading speech model '{a.model}' (one time)…")
        from faster_whisper import WhisperModel
        WhisperModel(a.model, device="cpu", compute_type="int8")
        info("✅ Speech model ready")
        if ai.available():
            try:
                ai.ensure_model()
                info("✅ AI cut-out model ready")
            except VibeError as e:
                info(f"⚠️  {e}")
    if render.vibe_fx:
        install_fx()
    info("\n🎉 VIBE FX is installed. Run `doctor` to double-check.")


def fx_browser_ok():
    import asyncio
    from vibe_fx import bridge

    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as pw:
            b = await bridge._launch(pw)
            await b.close()
    try:
        asyncio.run(go())
        return True, ""
    except Exception as e:
        return False, str(e).splitlines()[0][:300]


def install_fx():
    info("Installing the VIBE FX renderer…")
    ok, err = pip_install(FX_PKGS)
    if not ok:
        info("⚠️  VIBE FX packages could not be installed — premium effects will be skipped:\n" + err)
        return
    ok, why = fx_browser_ok()
    if not ok:
        info("Downloading the VIBE FX browser (one time, ~150 MB)…")
        p = subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"], capture_output=True, text=True)
        ok, why = fx_browser_ok()
        if not ok:
            info("⚠️  No browser for VIBE FX: " + (p.stderr[-400:] or why) +
                 "\n   Installing Google Chrome also works (it is found automatically).")
            return
    info("✅ VIBE FX ready (122 premium effects)")


def cmd_doctor(a):
    ok = True

    def row(good, label, fix="", soft=False):
        nonlocal ok
        if not soft:
            ok = ok and good
        info(f"{'✅' if good else ('⚠️ ' if soft else '❌')} {label}" + ("" if good else f"\n     fix: {fix}"))

    row(sys.version_info >= (3, 9), f"Python {sys.version.split()[0]}", "Install Python 3.10+ from python.org")
    try:
        import faster_whisper  # noqa
        row(True, f"Speech engine (faster-whisper {faster_whisper.__version__})")
    except Exception:
        row(False, "Speech engine missing", "python3 vibe.py install")
    ff = next((c for c in ffmpeg_candidates() if has_libass(c)), None)
    row(bool(ff), f"ffmpeg with subtitles/motion support: {ff or 'missing'}", "python3 vibe.py install")
    try:
        import fontTools  # noqa
        row(True, "Font tools (your own fonts are measured exactly)")
    except Exception:
        row(False, "Font tools missing (own fonts less precise)", "python3 vibe.py install", soft=True)
    if ai.available():
        mp = ai.model_path()
        row(os.path.exists(mp), "AI cut-out (person effects)" +
            ("" if os.path.exists(mp) else " — model downloads on first use"), "python3 vibe.py install", soft=True)
    else:
        row(False, "AI cut-out runtime missing (text-behind / cut-out effects disabled)", "python3 vibe.py install", soft=True)
    if render.vibe_fx:
        fok, why = render.vibe_fx.available()
        if fok:
            fok, why = fx_browser_ok()
        row(fok, f"VIBE FX: {len(render.vibe_fx.catalog())} premium effects" + ("" if fok else f" — {why}"),
            "python3 vibe.py install", soft=True)
    else:
        info("ℹ️  VIBE FX effect files are missing: reinstall the VIBE FX plugin")
    ws = find_ws(a.ws)
    set_ws(ws)
    fonts = fonts_reg()
    nuser = sum(1 for f in fonts.values() if f.get("_user"))
    row(len(fonts) > 10, f"Library: {len(fonts)} fonts ({nuser} yours), {len(sounds_reg())} sounds, "
        f"{len(captions_reg())} caption styles, {len(looks_reg())} looks")
    row(os.path.exists(os.path.join(ws, "vibe.json")), f"Workspace: {ws}",
        "python3 vibe.py init \"<folder>\"  (creates inbox/, output/, brand/ …)")
    try:
        tf = os.path.join(ws, ".vibe_write_test")
        open(tf, "w").close()
        os.remove(tf)
        row(True, "Workspace is writable")
    except Exception as e:
        row(False, f"Workspace not writable ({e})", "Choose a folder you own, e.g. Documents/VIBE FX")
    if ff and a.render_test:
        t0 = time.time()
        tmp = os.path.join(ws, ".vibe", "doctor")
        os.makedirs(tmp, exist_ok=True)
        from .text import ass_header
        with open(os.path.join(tmp, "t.ass"), "w", encoding="utf-8") as f:
            f.write(ass_header(1080, 1920, [("T", "Poppins Black", 90, "&H00FFFFFF", "&H00FFFFFF", "&H00000000", "&H00000000",
                                             False, False, 1, 6, 0)])
                    + "Dialogue: 0,0:00:00.00,0:00:01.00,T,,0,0,0,,{\\an5\\pos(540,960)}Vibe ✓\n")
        try:
            fdir = os.path.relpath(ensure_fonts(ws), tmp).replace("\\", "/")
            run_ff(["-f", "lavfi", "-i", "color=c=0x222222:s=1080x1920:d=1:r=30", "-vf",
                    f"ass=t.ass:fontsdir={fdir}", "-c:v", "libx264", "-preset", "ultrafast", "t.mp4"],
                   cwd=tmp, desc="render test")
            row(True, f"Test render OK ({time.time() - t0:.1f}s)")
        except VibeError as e:
            row(False, f"Test render failed: {e}", "see error above")
    info("\nAll good! 🎬" if ok else "\nSome checks failed — apply the fixes above.")
    sys.exit(0 if ok else 1)


def cmd_init(a):
    ws = os.path.abspath(a.path)
    os.makedirs(ws, exist_ok=True)
    for d in WS_DIRS:
        os.makedirs(os.path.join(ws, d), exist_ok=True)
    os.makedirs(os.path.join(ws, "styles", "effects"), exist_ok=True)
    if not os.path.exists(os.path.join(ws, "vibe.json")):
        save_json(os.path.join(ws, "vibe.json"), {"vibe_editor": VERSION, "created": time.strftime("%Y-%m-%d")})
    bp = ws_paths(ws)["brand"]
    if not os.path.exists(bp):
        save_json(bp, DEFAULT_BRAND)
    ensure_fonts(ws)
    readme = os.path.join(ws, "START HERE.txt")
    with open(readme, "w", encoding="utf-8") as f:
        f.write(
            "VIBE EDITOR\n===========\n\n"
            "inbox/       Put your raw videos here.\n"
            "output/      Finished reels, covers and captions appear here.\n"
            "brand/       Your logo + brand.json (colours, fonts, caption style, CTA).\n"
            "broll/       Extra clips or images to cut away to.\n"
            "music/       Background music you have the rights to use.\n"
            "references/  Reels or screenshots you love, so Claude can match the style.\n"
            "fonts/       Your own fonts (.ttf / .otf) — usable in every effect.\n"
            "sounds/      Your own sound effects (.wav / .mp3) — use them by file name.\n"
            "looks/       Your own colour grades (.cube LUT files).\n"
            "styles/      Your saved caption styles, looks and custom effects.\n\n"
            "Then just tell Claude:  /vibe-fx:edit  add premium effects to my latest video\n")
    info(f"✅ Workspace ready: {ws}")
    for d in WS_DIRS:
        info(f"   {d}/")


def cmd_prep(a):
    src = os.path.abspath(a.video)
    if not os.path.exists(src):
        die(f"Video not found: {src}")
    ws = find_ws(a.ws or os.path.dirname(src))
    if not os.path.exists(os.path.join(ws, "vibe.json")):
        info(f"(No workspace found — creating one at {ws})")
        cmd_init(argparse.Namespace(path=ws))
    set_ws(ws)
    name = slug(a.name or os.path.splitext(os.path.basename(src))[0])
    jd = job_dir(ws, name)
    os.makedirs(jd, exist_ok=True)
    pr = probe(src)
    if not pr["has_video"]:
        die("That file has no video track.")
    hold = float(getattr(a, "hold_end", 0) or 0)
    if hold > 0:   # end-card room: the last frame held (and silence) for `hold` seconds, as a copy in the job folder
        from .core import ffmpeg
        held = os.path.join(jd, "source_hold.mp4")
        af = ["-af", f"apad=pad_dur={hold}"] if pr["has_audio"] else []
        run_ok = subprocess.run([ffmpeg(), "-v", "error", "-y", "-i", src, "-vf",
                                 f"tpad=stop_mode=clone:stop_duration={hold}", *af, "-c:v", "libx264", "-crf", "14",
                                 "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", held],
                                capture_output=True)
        if run_ok.returncode != 0:
            die("Could not add the end-card hold: " + run_ok.stderr.decode(errors="ignore")[-300:])
        src = held
        pr = probe(src)
    info(f"🎬 {os.path.basename(src)}: {pr['width']}x{pr['height']}, {pr['duration']:.1f}s, "
         f"audio={'yes' if pr['has_audio'] else 'no'}")
    from .core import load_brand
    brand = load_brand(ws)
    lang = a.lang or (brand.get("language") if brand.get("language") not in (None, "", "auto") else None)
    words, det = ([], None)
    if pr["has_audio"] and not a.no_transcribe:
        words, det = transcribe(src, lang, a.model)
    save_json(os.path.join(jd, "words.json"), words)
    save_json(os.path.join(jd, "job.json"), {"name": name, "source": src, "probe": pr, "language": det,
                                             "created": time.strftime("%Y-%m-%d %H:%M")})
    edit_path = os.path.join(jd, "edit.json")
    if not os.path.exists(edit_path) or a.reset:
        rf = {"mode": "crop", "x": 0.5, "y": 0.5}
        try:   # what kind of video (talking / podcast / product) and where the vertical crop goes
            from vibe_fx import framing
            fa = framing.analyse(src, jd, pr)
            rf = fa["reframe"]
            info(f"🧩 {fa['say']}")
        except Exception as ex:
            info(f"(framing check skipped: {type(ex).__name__})")
        save_json(edit_path, {
            "format": a.format or "9:16",
            "reframe": rf,
            "look": brand.get("look", "clean-neutral"),
            "template": None,
            "cuts": {"remove_pauses": True, "max_pause": 0.45, "remove_fillers": True, "drop_words": [], "drop": [],
                     **({"hold_end": hold} if hold > 0 else {})},
            "captions": {"enabled": True, "style": brand.get("caption_style", "vibe"), "emphasis": []},
            "audio": {"denoise": False, "loudness": -14},
            "events": [],
        })
    with open(os.path.join(jd, "transcript.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(f"#{w['i']:<4} {fmt_ts(w['start'])}  {w['text']}" + ("  (?)" if w["p"] < 0.5 else "")
                          for w in words))
    edit = load_json(edit_path)
    segs = build_segments(words, pr["duration"], edit.get("cuts"))
    tm = TimeMap(segs)
    tl = timeline_text(tm.words(words))
    with open(os.path.join(jd, "timeline.txt"), "w", encoding="utf-8") as f:
        f.write(tl)
    info(f"\n✂️  Auto-cut: {pr['duration']:.1f}s → {tm.duration:.1f}s ({len(segs)} pieces kept)")
    info(f"📁 Job: {name}  ({jd})")
    info("\n--- Edited timeline (output time) ---")
    info(tl if tl else "(no speech detected)")
    try:
        _studio_summary(jd, src, top=3)
    except Exception as ex:  # the shot check is advice, never a blocker
        info(f"\n(shot check skipped: {type(ex).__name__}: {str(ex)[:160]})")


# --------------------------------------------------------------------------- VIBE FX studio: shot, templates, picking

def _job_or_video(x, ws=None):
    """(job folder or None, source video) from a job name/folder or a video path."""
    if os.path.isfile(x):
        return None, os.path.abspath(x)
    if os.path.isdir(x) and os.path.exists(os.path.join(x, "job.json")):
        jd = x
    else:
        _, jd = resolve_job(argparse.Namespace(job=x, ws=ws))
    return jd, load_json(os.path.join(jd, "job.json"))["source"]


def _studio(jd, src):
    """shot + colour match + catalog for a job (both cached in the job folder)."""
    vf = render.vibe_fx
    if not vf:
        die("VIBE FX effect files are missing: reinstall the VIBE FX plugin.")
    from vibe_fx import director, palette
    s = director.shot(src, jd)
    m = palette.match_cached(src, vf.bridge.packs(), jd)
    return s, m, vf.catalog(), director


def _studio_summary(jd, src, top=3):
    s, m, cat, director = _studio(jd, src)
    pk = render.vibe_fx.bridge.packs()
    ok = sum(1 for e in cat.values() if director.fits(e, s)[0])
    info(f"\n🎥 Shot: {s['say']}. {ok} of {len(cat)} effects fit.")
    info(f"🎨 Colour: footage #{m['bg']['hex']} → {pk[m['packs'][0][0]]['name']} first; accent #{m['accent']} "
         f"({m['accent_name']}) for effects and caption highlights.")
    rk = director.rank_templates(s, m, cat)[:top]
    info("📐 Best templates: " + " · ".join(f"{t['id']} {t['name']} ({t['fit']}/{t['total']} fit)" for t in rk))


def cmd_shot(a):
    jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
    s, m, cat, director = _studio(jd, src)
    if a.json:
        print(json.dumps(s))
        return
    ok = sum(1 for e in cat.values() if director.fits(e, s)[0])
    info(f"Shot: {s['say']}\n  framing={s['framing']} camera={s['camera']} (motion {s['camera_score']}) "
         f"light={'yes' if s['light'] else 'no'} · {ok} of {len(cat)} effects fit")
    if s["framing"] in ("half", "close"):
        info("  Tip: films framed head to toe with a still camera unlock every effect in the library.")


def cmd_templates(a):
    vf = render.vibe_fx
    if not vf:
        die("VIBE FX effect files are missing: reinstall the VIBE FX plugin.")
    from vibe_fx import director
    cat = vf.catalog()
    if a.id:
        t = director.template(a.id)
        if not t:
            die(f"No template '{a.id}'. Run `templates`.")
        info(f"{t['id']} — {t['name']} ({t['pack']} pack)")
        s = None
        if a.job:
            jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
            s = director.shot(src, jd)
        for e in t["effects"]:
            m = cat.get(e) or {}
            ok, why = director.fits(m, s)
            info(f"  {'✓' if ok else '✗'} {e:26s} {m.get('name', '')[:22]:22s} {'/'.join(m.get('meanings') or []):28s} "
                 f"{m.get('use', '')[:70]}" + ("" if ok else f"  [{why}]"))
        return
    if a.job:
        jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
        s, m, cat, director = _studio(jd, src)
        rows = director.rank_templates(s, m, cat)[: a.n]
        info(f"Templates for this video (shot: {s['framing']}, colour: best pack {m['packs'][0][0]}):")
    else:
        rows = [dict(t, fit=len(t["effects"]), total=len(t["effects"])) for t in director.templates()]
        info(f"{len(rows)} templates (the library's reels as recipes). Add a job to rank them for a video.")
    for t in rows:
        names = ", ".join((cat.get(e) or {}).get("name", e) for e in t["effects"][:5])
        info(f"  {t['id']:8s} {t['name']:24s} {t['fit']:2d}/{t['total']} fit · {names}…")


def cmd_fx_pick(a):
    jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
    s, m, cat, director = _studio(jd, src)
    if a.meaning not in director.MEANINGS:
        die(f"Unknown meaning '{a.meaning}'. One of: {', '.join(director.MEANINGS)}")
    edit = load_json(os.path.join(jd, "edit.json"), {}) if jd else {}
    tid = a.template or edit.get("template")
    tpl = director.template(tid) if tid else None
    packs = [tpl["pack"]] if tpl else []
    packs += [k for k, _ in m["packs"] if k not in packs][: max(0, a.packs - len(packs))]
    used = {e.get("effect") for e in edit.get("events") or [] if e.get("type") == "fx"}
    rows = director.pick(a.meaning, cat, s, packs, tpl, used, n=a.n)
    info(f"'{a.meaning}' ({director.MEANINGS[a.meaning]}) · template {tid or '—'} · packs {', '.join(packs)}:")
    if not rows:
        info("  nothing fits: try a nearby meaning, or add a pack with --packs 3")
    for eid, mm, in_t in rows:
        p = ", ".join(f"{k}={json.dumps(v, ensure_ascii=False)[:30]}" for k, v in (mm.get("params") or {}).items())
        info(f"  {'★' if in_t else ' '} {eid:26s} {mm['name'][:22]:22s} {mm['cat']:7s} {mm['use'][:90]}"
             + (f"\n{'':32s}params: {p}" if p else ""))


def cmd_fx_draft(a):
    """AI decides: read the script, choose the few lines that need a visual, and an effect for each."""
    jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
    if not jd:
        die("fx-draft needs a prepped job (run prep first).")
    s, m, cat, director = _studio(jd, src)
    edit_path = os.path.join(jd, "edit.json")
    edit = load_json(edit_path, {})
    job = load_json(os.path.join(jd, "job.json"))
    words = load_json(os.path.join(jd, "words.json"), [])
    if not words:
        die("No speech in this video: place effects by time instead (\"at\": seconds), or name them.")
    segs = build_segments(words, job["probe"]["duration"], edit.get("cuts"))
    tm = TimeMap(segs)
    tid = a.template or edit.get("template")
    if not tid:
        rk = director.rank_templates(s, m, cat)
        tid = rk[0]["id"] if rk else None
    tpl = director.template(tid) if tid else None
    packs = ([tpl["pack"]] if tpl else []) + [k for k, _ in m["packs"] if not tpl or k != tpl["pack"]][:1]
    rf = edit.get("reframe") or {}
    from .fx_video import track_x
    cuts = [t for t, _ in track_x(rf, tm)][1:] if rf.get("mode") == "track" else []
    lines = director.lines_from_words(tm.words(words))
    fixed = []
    for e in render.finishing_events(edit, tm, words):
        a_ = float(e["at"])
        fixed.append({"effect": e["effect"], "a": a_, "b": a_ + float(e["dur"]), "at": "", "meaning": e["meaning"]})
    ev = director.draft(lines, cat, s, tpl, packs, tm.duration, cuts, max_fx=a.max, fixed=fixed)
    info(f"Draft for {tm.duration:.1f}s · template {tid or '—'} · {len(ev)} effect(s):")
    for e in ev:
        info(f"  {e['effect']:26s} at \"{e['at']}\"  · {e['why']}")
    if a.write:
        keep = [e for e in edit.get("events") or [] if e.get("type") != "fx"]
        edit["events"] = keep + [{k: v for k, v in e.items() if k != "why"} for e in ev]
        if tid and not edit.get("template"):
            edit["template"] = tid
        save_json(edit_path, edit)
        info(f"Written to {edit_path} (other events kept). Read it against the script, then `check`.")


def cmd_fx_sheet(a):
    """Contact sheet: several effects on the buyer's own clip, one labelled frame each, recoloured to the video."""
    import shutil
    import tempfile
    jd, src = _job_or_video(a.job, getattr(a, 'ws', None))
    s, m, cat, director = _studio(jd, src)
    vf = render.vibe_fx
    if a.effects:
        ids = [x.strip() for x in a.effects.split(",") if x.strip()]
    else:
        tid = a.template
        if not tid:
            rk = director.rank_templates(s, m, cat)
            tid = rk[0]["id"] if rk else None
        t = director.template(tid) if tid else None
        if not t:
            die("Name effects (--effects a,b,c) or a template (--template <id>).")
        ids = t["effects"]
    bad = [x for x in ids if x not in cat]
    if bad:
        die(f"Unknown effect(s): {', '.join(bad)}. Use `list fx`.")
    fitting = [x for x in ids if director.fits(cat[x], s)[0]]
    skipped = [x for x in ids if x not in fitting]
    ids = fitting[: a.n]
    if not ids:
        die("None of those effects fit this video.")
    edit = load_json(os.path.join(jd, "edit.json"), {}) if jd else {}
    pr = probe(src)
    tmp = tempfile.mkdtemp(prefix="vibefx-sheet-")
    try:
        W, H = 540, 960
        dur = min(pr["duration"], 12.0)
        t0 = max(0.0, min(dur - 2.0, dur * 0.35))
        base = os.path.join(tmp, "base.mp4")
        from .fx_video import reframe_filter
        rf = reframe_filter(pr, W, H, edit.get("reframe") or (s.get("reframe") or {}), at=t0)
        run_ff(["-i", src, "-t", f"{dur:.3f}", "-vf", f"fps=30,{rf}", "-an", "-c:v", "libx264", "-crf", "16",
                "-preset", "veryfast", "-pix_fmt", "yuv420p", base], desc="sheet base")
        acc = (m.get("accent") or "").lstrip("#")
        specs = [{"effect": e, "a": t0, "b": t0 + 1.4, "params": {}, "accent": acc, "sfx": False, "theme": "video"}
                 for e in ids]
        clips = vf.prepare(specs, base, "", tmp, W, H, int(round(dur * 30)), True, log=info)
        from PIL import Image, ImageDraw, ImageFont
        cells = []
        for c in clips:
            n = c.n0 + int((c.n1 - c.n0) * 0.55)
            f = os.path.join(c.frames_dir, f"{n + 1:05d}.jpg")
            if os.path.exists(f):
                cells.append((c.eid, Image.open(f).convert("RGB").resize((360, 640))))
        if not cells:
            die("Nothing rendered.")
        cols = min(5, len(cells))
        rows = (len(cells) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * 380 + 20, rows * 700 + 20), (16, 15, 14))
        d = ImageDraw.Draw(sheet)
        try:
            fnt = ImageFont.truetype(os.path.join(vf.bridge.web_root(), "assets", "fonts", "IBMPlexMono-Medium.ttf"), 18)
        except Exception:
            fnt = ImageFont.load_default()
        for i, (eid, im) in enumerate(cells):
            x, y = 20 + (i % cols) * 380, 20 + (i // cols) * 700
            sheet.paste(im, (x, y))
            d.text((x, y + 650), f"{cat[eid]['name'].upper()}  ·  {eid}", fill=(236, 228, 214), font=fnt)
        ws = find_ws(a.ws or os.path.dirname(jd or src))
        name = slug(os.path.basename(jd) if jd else os.path.splitext(os.path.basename(src))[0])
        out = os.path.join(ws_paths(ws)["output"], f"{name}-effects-sheet.jpg")
        os.makedirs(os.path.dirname(out), exist_ok=True)
        sheet.save(out, quality=90)
        info(f"🖼  {len(cells)} effects on this clip, recoloured to it → {out}")
        if skipped:
            info(f"   left out (don't fit this video): {', '.join(skipped)}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


TASTE = [
    "Every face is clear: no card, chart or type sits on the speaker's face (a Hook Title tucked behind the hair is fine).",
    "Every word on screen is readable at phone size and spelled right; params carry the speaker's own words, no defaults.",
    "Colours look native to this video: no colour that appears nowhere else in the frame, one accent at most.",
    "Nothing is cut off at the frame edges or hidden under Instagram's buttons (right ~120 px, bottom ~320 px).",
    "Each effect says something the words say at that moment; no two effects say the same thing.",
    "The edit breathes: clean footage between effects, the opening line lands in the first second, the end card is last.",
]


def cmd_taste(a):
    """Taste pass before delivery: one frame from the middle of every effect in the last render, labelled, plus the
    checklist to judge it by. Open the sheet and fix anything that fails before the user sees the video."""
    ws, jd = resolve_job(a)
    lr = load_json(os.path.join(jd, "last_render.json"))
    win = sorted((load_json(os.path.join(jd, "fx-windows.json"), {}) or {}).get("fx") or [], key=lambda w: w["from"])
    if not lr:
        die("Render first.")
    src = lr["file"]
    shots = [("opening", 0.4)] + [(f"{w['name']} {w['from']:.1f}s", w["from"] + 0.55 * (w["to"] - w["from"])) for w in win]
    shots.append(("last frame", max(0.0, lr["duration"] - 0.2)))
    from PIL import Image, ImageDraw, ImageFont
    import tempfile
    tmp = tempfile.mkdtemp(prefix="vibefx-taste-")
    cells = []
    for i, (lab, t) in enumerate(shots):
        f = os.path.join(tmp, f"{i:02d}.jpg")
        run_ff(["-ss", f"{t:.3f}", "-i", src, "-frames:v", "1", "-vf", "scale=360:640", "-q:v", "3", f], desc="taste")
        if os.path.exists(f):
            cells.append((lab, Image.open(f).convert("RGB")))
    cols = min(5, len(cells))
    rows = (len(cells) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 380 + 20, rows * 690 + 20), (16, 15, 14))
    d = ImageDraw.Draw(sheet)
    try:
        fnt = ImageFont.truetype(os.path.join(render.vibe_fx.bridge.web_root(), "assets", "fonts", "IBMPlexMono-Medium.ttf"), 17)
    except Exception:
        fnt = ImageFont.load_default()
    for i, (lab, im) in enumerate(cells):
        x, y = 20 + (i % cols) * 380, 20 + (i // cols) * 690
        sheet.paste(im, (x, y))
        d.text((x, y + 648), lab.upper()[:34], fill=(236, 228, 214), font=fnt)
    out = os.path.join(jd, "taste.jpg")
    sheet.save(out, quality=88)
    shutil.rmtree(tmp, ignore_errors=True)
    info(f"👁  Taste sheet ({len(cells)} frames) → {out}\nOpen it and check:")
    for i, line in enumerate(TASTE, 1):
        info(f"  {i}. {line}")


def cmd_fix(a):
    ws, jd = resolve_job(a)
    words = load_json(os.path.join(jd, "words.json"), [])
    try:
        fixes = load_json(a.fixes) if os.path.exists(a.fixes) else json.loads(a.fixes)
    except json.JSONDecodeError as e:
        die(f"Fixes must be JSON like {{\"12\":\"word\"}} ({e})")
    by_i = {w["i"]: w for w in words}
    removed = set()
    for k, v in fixes.items():
        try:
            lo, hi = (map(int, str(k).split("-")) if "-" in str(k) else (int(k), int(k)))
        except ValueError:
            die(f"Bad word index '{k}'")
        if lo not in by_i or hi not in by_i:
            die(f"Word index {k} not found")
        by_i[lo]["text"] = v
        by_i[lo]["end"] = by_i[hi]["end"]
        removed.update(range(lo + 1, hi + 1))
    words = [w for w in words if w["i"] not in removed]
    save_json(os.path.join(jd, "words.json"), words)
    info(f"✅ Applied {len(fixes)} fixes")
    cmd_timeline(a)


def cmd_timeline(a):
    ws, jd = resolve_job(a)
    job = load_json(os.path.join(jd, "job.json"))
    words = load_json(os.path.join(jd, "words.json"), [])
    edit = load_json(os.path.join(jd, "edit.json"), {})
    segs = build_segments(words, job["probe"]["duration"], edit.get("cuts"))
    tm = TimeMap(segs)
    tl = timeline_text(tm.words(words))
    with open(os.path.join(jd, "timeline.txt"), "w", encoding="utf-8") as f:
        f.write(tl)
    info(f"Output length: {tm.duration:.1f}s  ({len(segs)} pieces)\n")
    info(tl)


def cmd_render(a):
    render.render_job(a)


def cmd_check(a):
    render.check_job(a)


def cmd_list(a):
    ws = find_ws(a.ws)
    set_ws(ws)
    what = a.what

    def mark(v):
        return " ★yours" if v.get("_user") else ""
    if what in ("captions", "all"):
        reg = captions_reg()
        info(f"CAPTION STYLES ({len(reg)})")
        for k, v in reg.items():
            info(f"  {k:16s} {v.get('desc', '')}{mark(v)}")
    if what in ("looks", "all"):
        reg = looks_reg()
        info(f"\nLOOKS ({len(reg)})")
        for k, v in reg.items():
            info(f"  {k:16s} {v.get('desc', '')}{mark(v)}")
    if what in ("sfx", "sounds", "all"):
        reg = sounds_reg()
        info(f"\nSOUND EFFECTS ({len(reg)})")
        for k, v in reg.items():
            info(f"  {k:16s} {v.get('desc', '')}{mark(v)}")
    if what in ("fonts", "all"):
        reg = fonts_reg()
        info(f"\nFONTS ({len(reg)})")
        for k, v in reg.items():
            info(f"  {k:24s} {v.get('desc', '')}{mark(v)}")
    if what in ("basics", "all"):
        docs = render.all_effect_docs()
        info(f"\nBASIC EDITS ({len(docs)}; options in reference/edit-plan.md)")
        for k in sorted(docs):
            info(f"  {k:16s} {docs[k]}")
    if what in ("fx", "all"):
        list_fx(a)


FX_CATS = {"person": "Person · AI cut-out", "camera": "Camera & video", "text": "Text & titles", "ui": "UI mockups",
           "data": "Data & infographics", "decor": "Decor & graphics", "frame": "Frames & transitions"}


def list_fx(a):
    vf = render.vibe_fx
    if not vf:
        info("\nVIBE FX effect files are missing: reinstall the VIBE FX plugin.")
        return
    cat = vf.catalog()
    if getattr(a, "id", None):
        m = cat.get(a.id)
        if not m:
            die(f"No VIBE FX effect '{a.id}'. Run `list fx`.")
        pk = vf.bridge.packs().get(m.get("pack"), {})
        info(f"{a.id} — {m['name']}  [{FX_CATS.get(m['cat'], m['cat'])} · {pk.get('name', m.get('pack', ''))} pack]"
             f"\n  {m['desc']}\n  Use: {m['use']}")
        if pk:
            info(f"  Designed for: {pk.get('backdrop', {}).get('desc', '')} · accent #{pk.get('accent')}")
        info(f"  Means: {', '.join(m.get('meanings') or [])} · fits: "
             f"{'full-body shots' if m.get('fit') == 'full' else 'any shot'}"
             f"{', still camera' if m.get('camera') == 'locked' else ''} · role: {m.get('role', '')}")
        info(f"  Needs: {', '.join(m.get('needs') or []) or 'nothing (works on any shot)'}")
        info(f"  Params: {json.dumps(m.get('params') or {}, ensure_ascii=False)}")
        info(f'  Event: {{"type": "fx", "effect": "{a.id}", "at": "<phrase>", "dur": {m.get("dur", 1.2)}'
             + (f', "params": {json.dumps(m.get("params"), ensure_ascii=False)}' if m.get("params") else "") + "}")
        return
    q = (getattr(a, "find", None) or "").lower()
    rows = [(k, m) for k, m in sorted(cat.items(), key=lambda x: (x[1]["cat"], x[0]))
            if (not getattr(a, "cat", None) or m["cat"] == a.cat)
            and (not getattr(a, "pack", None) or m.get("pack") == a.pack)
            and (not getattr(a, "meaning", None) or a.meaning in (m.get("meanings") or []))
            and (not q or q in (k + " " + m["name"] + " " + m["desc"] + " " + m["use"]).lower())]
    info(f"\nVIBE FX — PREMIUM EFFECTS ({len(rows)} of {len(cat)}) — "
         f"use {{\"type\": \"fx\", \"effect\": \"<id>\", \"at\": …}}; `list fx --id <id>` for params")
    last = None
    for k, m in rows:
        if m["cat"] != last:
            last = m["cat"]
            info(f"  — {FX_CATS.get(last, last)}")
        p = ", ".join(m.get("params") or {})
        info(f"  {k:24s} {m['name'][:22]:22s} {m.get('pack', ''):15s} {m['use'][:80]}" + (f"  [params: {p}]" if p else ""))


def cmd_fx_match(a):
    """Rank the VIBE FX colour packs for a video and pick the accent that suits its colours."""
    vf = render.vibe_fx
    if not vf:
        die("VIBE FX effect files are missing: reinstall the VIBE FX plugin.")
    from vibe_fx import palette
    v = a.video
    if os.path.isdir(v):   # a job folder: its source video
        try:
            v = json.load(open(os.path.join(v, "job.json"), encoding="utf-8"))["source"]
        except Exception:
            die(f"{a.video} is not a job folder (no job.json): pass the video file instead")
    if not os.path.exists(v):
        die(f"Video not found: {v}")
    pk = vf.bridge.packs()
    m = palette.match(v, pk)
    cat = vf.catalog()
    counts = {}
    for e in cat.values():
        counts[e.get("pack")] = counts.get(e.get("pack"), 0) + 1
    info(f"\nFootage colour: #{m['bg']['hex']} ({'light' if m['light'] else 'dark'}) · Lab {m['bg']['lab']}")
    info(f"Accent for \"accent\": \"match\": #{m['accent']} ({m['accent_name']}): {m['why']}")
    info("Packs, best colour match first (distance; under ~40 = made for footage like this):")
    for k, d in m["packs"]:
        p = pk[k]
        info(f"  {k:16s} {d:6.1f}  {p['name']:18s} {counts.get(k, 0):3d} effects · {p['backdrop']['desc']}")
    if a.json:
        print(json.dumps(m))


def cmd_activate(a):
    if not render.vibe_fx:
        die("VIBE FX effect files are missing: reinstall the VIBE FX plugin.")
    from vibe_fx import license
    ok, msg = license.deactivate() if a.remove else license.activate(a.key)
    info(("✅ " if ok else "❌ ") + msg)
    sys.exit(0 if ok else 1)


def cmd_save(a):
    """Save a caption style / look into the workspace's styles/ folder."""
    ws = find_ws(a.ws)
    set_ws(ws)
    try:
        data = load_json(a.json) if os.path.exists(a.json) else json.loads(a.json)
    except json.JSONDecodeError as e:
        die(f"Style must be valid JSON ({e})")
    name = slug(a.name)
    if True:
        fname = {"caption": "captions.json", "look": "looks.json"}[a.kind]
        path = os.path.join(ws, "styles", fname)
        cur = load_json(path, {}) or {}
        if a.kind == "caption":
            base = dict(captions_reg().get(data.pop("base", "vibe"), {}))
            base.pop("_user", None)
            base.update(data)
            data = base
        if a.kind == "look" and not (data.get("filter") or data.get("lut")):
            die('A look needs "filter" (ffmpeg filters) or "lut" (path to a .cube file).')
        cur[name] = data
        save_json(path, cur)
    info(f"✅ Saved {a.kind} '{name}' → {path}")


def cmd_fonts(a):
    ws = find_ws(a.ws)
    set_ws(ws)
    reg = fonts_reg()
    mine = {k: v for k, v in reg.items() if v.get("_user")}
    if not mine:
        info("No fonts of yours yet. Put .ttf / .otf files in the workspace's fonts/ (or brand/) folder.")
    for k, v in mine.items():
        info(f"  {k:24s} → \"{v['family']}\"  (use \"font\": \"{k}\")")
    ensure_fonts(ws)


def main(argv=None):
    ap = argparse.ArgumentParser(prog="vibe.py", description="VIBE FX engine")
    ap.add_argument("--version", action="version", version=VERSION)
    sp = ap.add_subparsers(dest="cmd", required=True)

    p = sp.add_parser("install")
    p.add_argument("--model", default="small")
    p.add_argument("--skip-model", action="store_true")
    p.set_defaults(fn=cmd_install)

    p = sp.add_parser("doctor")
    p.add_argument("--ws")
    p.add_argument("--no-render-test", dest="render_test", action="store_false")
    p.set_defaults(fn=cmd_doctor)

    p = sp.add_parser("init")
    p.add_argument("path")
    p.set_defaults(fn=cmd_init)

    p = sp.add_parser("prep")
    p.add_argument("video")
    p.add_argument("--name")
    p.add_argument("--ws")
    p.add_argument("--lang")
    p.add_argument("--model", default="small")
    p.add_argument("--format", choices=list(render.FORMATS))
    p.add_argument("--reset", action="store_true")
    p.add_argument("--no-transcribe", action="store_true")
    p.add_argument("--hold-end", type=float, default=0, help="hold the last frame N seconds (room for an end card)")
    p.set_defaults(fn=cmd_prep)

    p = sp.add_parser("fix")
    p.add_argument("job")
    p.add_argument("fixes")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_fix)

    p = sp.add_parser("timeline")
    p.add_argument("job")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_timeline)

    for nm, fn in (("render", cmd_render), ("check", cmd_check)):
        p = sp.add_parser(nm)
        p.add_argument("job")
        p.add_argument("--ws")
        p.add_argument("--preview", action="store_true")
        p.add_argument("--format", choices=list(render.FORMATS))
        p.add_argument("--edit")
        p.add_argument("--preset", default="medium")
        p.add_argument("--crf", type=int, default=18)
        p.set_defaults(fn=fn)

    p = sp.add_parser("stills")
    p.add_argument("job")
    p.add_argument("--ws")
    p.add_argument("--times")
    p.add_argument("--file")
    p.set_defaults(fn=render.cmd_stills)

    p = sp.add_parser("peek")
    p.add_argument("video")
    p.add_argument("--n", default=12)
    p.add_argument("--start")
    p.add_argument("--end")
    p.add_argument("--width", type=int, default=360)
    p.add_argument("--out")
    p.add_argument("--ws")
    p.set_defaults(fn=render.cmd_peek)

    p = sp.add_parser("cover")
    p.add_argument("job")
    p.add_argument("--title", required=True)
    p.add_argument("--sub")
    p.add_argument("--at")
    p.add_argument("--position", choices=["top", "center", "bottom"], default="top")
    p.add_argument("--font")
    p.add_argument("--format", choices=list(render.FORMATS))
    p.add_argument("--ws")
    p.set_defaults(fn=render.cmd_cover)

    p = sp.add_parser("list")
    p.add_argument("what", nargs="?", default="all",
                   choices=["all", "captions", "looks", "sfx", "sounds", "fonts", "basics", "fx"])
    p.add_argument("--ws")
    p.add_argument("--cat", help="fx: only this category (person, camera, text, ui, data, decor, frame)")
    p.add_argument("--find", help="fx: search name / description")
    p.add_argument("--meaning", help="fx: only effects that carry this meaning (see reference/vibe-fx.md)")
    p.add_argument("--id", help="fx: full details of one effect")
    p.add_argument("--pack", help="fx: only this colour pack (noir, red, pink, purple, lounge, studio, creative-studio)")
    p.set_defaults(fn=cmd_list)

    p = sp.add_parser("fx-match", help="match VIBE FX colour packs + accent to a video")
    p.add_argument("video")
    p.add_argument("--json", action="store_true")
    p.set_defaults(fn=cmd_fx_match)
    p = sp.add_parser("shot", help="framing, camera and light of a video: which effects fit it")
    p.add_argument("job", help="job name/folder or a video file")
    p.add_argument("--json", action="store_true")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_shot)

    p = sp.add_parser("templates", help="the library's reels as templates, ranked for a video")
    p.add_argument("job", nargs="?", help="job name/folder or a video file (ranks the templates for it)")
    p.add_argument("--id", help="show one template's effects (✓ fits this video, ✗ doesn't)")
    p.add_argument("--n", type=int, default=8)
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_templates)

    p = sp.add_parser("taste", help="taste pass: a frame from every effect in the last render + the checklist")
    p.add_argument("job", nargs="?", default="latest")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_taste)
    p = sp.add_parser("fx-sheet", help="contact sheet: effects (a template or a list) on this clip, one frame each")
    p.add_argument("job")
    p.add_argument("--template")
    p.add_argument("--effects")
    p.add_argument("--n", type=int, default=10)
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_fx_sheet)
    p = sp.add_parser("fx-draft", help="AI decides: draft effects for the lines of the script that need a visual")
    p.add_argument("job")
    p.add_argument("--template")
    p.add_argument("--max", type=int)
    p.add_argument("--write", action="store_true")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_fx_draft)
    p = sp.add_parser("fx-pick", help="effects that carry a meaning and fit this video, template first")
    p.add_argument("job")
    p.add_argument("meaning")
    p.add_argument("--template")
    p.add_argument("--packs", type=int, default=2, help="how many colour-matched packs to search (default 2)")
    p.add_argument("--n", type=int, default=6)
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_fx_pick)

    p = sp.add_parser("activate")
    p.add_argument("key", nargs="?", default="")
    p.add_argument("--remove", action="store_true", help="forget the key on this computer")
    p.set_defaults(fn=cmd_activate)

    p = sp.add_parser("save")
    p.add_argument("kind", choices=["caption", "look"])
    p.add_argument("name")
    p.add_argument("json", help="JSON text or a .json file")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_save)

    p = sp.add_parser("fonts")
    p.add_argument("--ws")
    p.set_defaults(fn=cmd_fonts)

    a = ap.parse_args(argv)
    try:
        a.fn(a)
    except VibeError as e:
        print(f"\n❌ {e}", file=sys.stderr)
        sys.exit(1)
    except KeyboardInterrupt:
        sys.exit(130)
    except BrokenPipeError:
        pass


_unused = (LIB, lib)
