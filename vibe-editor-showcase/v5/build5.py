"""v5 build (man): renders the "Vibe Editor studio" edit and mixes its sound.

  output/man-studio-reel.mp4   the finished reel (it carries its own before/after, so it needs no wrapper)

usage: python3 v5/build5.py [--workers 6] [--skip-render]
       (after v2/prep.py man, v5/story5.py, v5/assets5.py)
"""
import argparse
import os
import shutil
import subprocess

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
X264 = ["-c:v", "libx264", "-preset", "slow", "-crf", "15", "-tune", "film", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"]


def run(*a):
    subprocess.run(list(a), check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workers", default="6")
    ap.add_argument("--skip-render", action="store_true")
    a = ap.parse_args()
    d = os.path.join(WS, "v5build")
    run("python3", os.path.join(WS, "v5", "story5.py"))
    fr = os.path.join(d, "frames")
    if not a.skip_render:
        shutil.rmtree(fr, ignore_errors=True)
        run("node", os.path.join(WS, "v5", "render5.js"), os.path.join(d, "story.json"), fr, a.workers)
    ew = os.path.join(d, "edited.wav")
    run("python3", os.path.join(WS, "v5", "sound5.py"), ew)
    run("ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(fr, "%05d.jpg"), "-i", ew,
        "-map", "0:v", "-map", "1:a", *X264, "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart",
        os.path.join(WS, "output", "man-studio-reel.mp4"))
    print("done v5 man")


if __name__ == "__main__":
    main()
