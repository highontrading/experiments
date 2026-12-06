"""Build one style: story -> frames -> sound -> output/styles/<style>.mp4   (and its comparison reel)

usage:
  python3 studio/build.py <style_id> --stills 0.5,3.2,8     PNG stills + contact sheet build/<id>/sheet.jpg (fast QA)
  python3 studio/build.py <style_id>                        full edited reel  -> output/styles/<id>.mp4
  python3 studio/build.py <style_id> --skip-render          redo sound + encode only
  python3 studio/build.py <style_id> --compare [--stills ...|--skip-render]   comparison reel -> output/styles/<id>-comparison.mp4
  options: --workers 4
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STUDIO = os.path.join(WS, "studio")
sys.path.insert(0, os.path.join(STUDIO, "lib"))
import st_story as ST  # noqa: E402
import st_sound as SN  # noqa: E402

OUT = os.path.join(WS, "output", "styles")
X264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "16", "-tune", "film", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def run(*a):
    subprocess.run([str(x) for x in a], check=True)


def sheet(folder, out, cols=6, width=300):
    files = sorted(f for f in os.listdir(folder) if f.endswith(".png"))
    if not files:
        return
    rows = (len(files) + cols - 1) // cols
    run("ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", os.path.join(folder, "*.png"),
        "-vf", f"scale={width}:-1,drawtext=text='%{{n}}':x=6:y=6:fontsize=18:fontcolor=red,tile={cols}x{rows}", "-frames:v", "1", out)
    print("sheet:", out, [round((int(f[:5]) - 1) / 30, 2) for f in files])


def edit(sid, a):
    S = ST.build(sid)
    page = os.path.join(STUDIO, "styles", sid, "style.html")
    b = os.path.join(STUDIO, "build", sid)
    sp = os.path.join(b, "story.json")
    if a.stills:
        st = os.path.join(b, "stills")
        shutil.rmtree(st, ignore_errors=True)
        run("node", os.path.join(STUDIO, "lib", "render.js"), page, sp, st, a.workers, a.stills)
        sheet(st, os.path.join(b, "sheet.jpg"))
        return
    fr = os.path.join(b, "frames")
    if not a.skip_render:
        shutil.rmtree(fr, ignore_errors=True)
        run("node", os.path.join(STUDIO, "lib", "render.js"), page, sp, fr, a.workers)
    wav = os.path.join(b, "edit.wav")
    SN.render(sid, wav)
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f"{sid}.mp4")
    run("ffmpeg", "-v", "error", "-y", "-framerate", 30, "-i", os.path.join(fr, "%05d.jpg"), "-i", wav, "-map", "0:v", "-map", "1:a",
        *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", out)
    print("done:", out)


def compare(sid, a):
    import st_compare as CP  # noqa: E402
    CP.build(sid, a)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("style")
    ap.add_argument("--stills", default="")
    ap.add_argument("--skip-render", action="store_true")
    ap.add_argument("--compare", action="store_true")
    ap.add_argument("--workers", default="4")
    a = ap.parse_args()
    (compare if a.compare else edit)(a.style, a)
