"""Comparison reel for a style: raw takes vs the style's edit, on one of the templates in studio/compare/.

style.json "compare":
  {"template": "c01",            studio/compare/c01.html (+ c01.py with def cues(mx, C, kit, syn) for intro/outro sounds)
   "I": 2.0, "O": 2.6,           intro / outro seconds around the edit
   "wipe": [13.1, 16.6],         optional: reel-time window for a before/after wipe (templates that have one)
   "texts": {...}, "palette": {...}, "opts": {...}}   free-form, read by the template (see its header comment)

The template page gets window.CFG = {T, N, fps, I, O, D, frames, job, M, words, wipe, texts, palette, opts, beats}
 - frames: folder with ed/00001.jpg.. and raw/00001.jpg.. (720x1280), frame k = reel time (k-1)/30
 - D: edit length; the edit plays from t = I to I + D; T = I + D + O
 - beats: reel times of the style's big moments (style.json "beats": [moment exprs]) for punches
Use studio/lib/cmp.js in the template for helpers and video frames.
Sound: the style's own edit mix (music runs under the whole comparison) + the template's intro/outro cues.
"""
import importlib.util
import json
import os
import shutil
import subprocess
import sys

from PIL import Image

WS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STUDIO = os.path.join(WS, "studio")
sys.path.insert(0, os.path.join(STUDIO, "lib"))
import st_sound as SN  # noqa: E402
import st_story as ST  # noqa: E402


def _B():
    m = sys.modules.get("__main__")
    if m is not None and hasattr(m, "X264"):
        return m
    spec = importlib.util.spec_from_file_location("studio_build", os.path.join(STUDIO, "build.py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def run(*a):
    subprocess.run([str(x) for x in a], check=True)


def build(sid, a):
    cfg = json.load(open(os.path.join(STUDIO, "styles", sid, "style.json")))
    cc = cfg["compare"]
    b = os.path.join(STUDIO, "build", sid)
    S = json.load(open(os.path.join(b, "story.json")))
    I, O, D = float(cc.get("I", 2.0)), float(cc.get("O", 2.6)), S["T"]
    T = round(I + D + O, 3)
    cm = os.path.join(b, "cmp")
    fr = os.path.join(b, "frames")
    if not os.path.isdir(fr) or len(os.listdir(fr)) < S["N"]:
        raise SystemExit("render the edit first: python3 studio/build.py " + sid)
    if not os.path.isdir(os.path.join(cm, "raw")) or len(os.listdir(os.path.join(cm, "raw"))) < S["N"]:
        shutil.rmtree(cm, ignore_errors=True)
        os.makedirs(os.path.join(cm, "ed"))
        os.makedirs(os.path.join(cm, "raw"))
        run("ffmpeg", "-v", "error", "-y", "-i", os.path.join(fr, "%05d.jpg"), "-vf", "scale=720:1280:flags=lanczos",
            "-q:v", "2", os.path.join(cm, "ed", "%05d.jpg"))
        raw_frames = json.load(open(os.path.join(WS, "v2build", S["job"], "story.json")))["frames"]
        for f in range(S["N"]):
            ly = raw_frames[min(f, len(raw_frames) - 1)]
            dom = ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]
            Image.open(os.path.join(WS, "v2build", S["job"], "src", f"{dom[0]:05d}.jpg")).resize((720, 1280), Image.LANCZOS).save(
                os.path.join(cm, "raw", f"{f + 1:05d}.jpg"), quality=92)
    page = os.path.join(STUDIO, "compare", cc["template"] + ".html")
    beats = [round(ST.resolve(x, S["M"], S["words"]), 3) for x in cfg.get("beats", [])]
    C = {"T": T, "N": int(round(T * 30)), "fps": 30, "I": I, "O": O, "D": D, "job": S["job"], "style": sid,
         "frames": os.path.relpath(cm, os.path.dirname(page)), "M": S["M"], "words": S["words"],
         "wipe": cc.get("wipe"), "texts": cc.get("texts", {}), "palette": cc.get("palette", {}), "opts": cc.get("opts", {}),
         "beats": beats}
    cp = os.path.join(b, "compare.json")
    json.dump(C, open(cp, "w"))
    if a.stills:
        st = os.path.join(b, "cmp_stills")
        shutil.rmtree(st, ignore_errors=True)
        run("node", os.path.join(STUDIO, "lib", "render.js"), page, cp, st, a.workers, a.stills)
        _B().sheet(st, os.path.join(b, "cmp_sheet.jpg"))
        return
    cf = os.path.join(b, "cmpframes")
    if not a.skip_render:
        shutil.rmtree(cf, ignore_errors=True)
        run("node", os.path.join(STUDIO, "lib", "render.js"), page, cp, cf, a.workers)
    extra = None
    tp = os.path.join(STUDIO, "compare", cc["template"] + ".py")
    if os.path.exists(tp):
        spec = importlib.util.spec_from_file_location("tcues", tp)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        extra = lambda mx, kit, syn: mod.cues(mx, C, kit, syn)  # noqa: E731
    wav = os.path.join(b, "compare.wav")
    SN.render(sid, wav, offset=I, total=T, extra=extra)
    out = os.path.join(WS, "output", "styles", f"{sid}-comparison.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    X264 = _B().X264
    run("ffmpeg", "-v", "error", "-y", "-framerate", 30, "-i", os.path.join(cf, "%05d.jpg"), "-i", wav, "-map", "0:v", "-map", "1:a",
        *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
    print("done:", out)
