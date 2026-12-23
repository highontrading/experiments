"""Frames for the cards. Library clips -> promo/build/h/<id> (720 px, hero cards) and promo/build/s/<id> (300 px, small cards) + clips.json (frames, average colour)."""
import glob, json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor
import cv2
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(D); os.chdir(ROOT); B = "promo/build"
src = open("promo/reel.js").read(); L = "out/library/clips"; small = sorted(os.path.basename(f)[:-4] for f in glob.glob(L + "/*.mp4")); hero = [i for i in small if f'"{i}"' in src or f'h/{i}"' in src]
def ex(f, d, w, extra=()):
    if os.path.isdir(d) and os.listdir(d): return
    os.makedirs(d, exist_ok=True); subprocess.run(["ffmpeg", "-v", "error", *extra, "-i", f, "-vf", f"scale={w}:-2:flags=lanczos,fps=30", "-q:v", "3", d + "/%05d.jpg"], check=True)
job = [(f"{L}/{i}.mp4", f"{B}/s/{i}", 300) for i in small] + [(f"{L}/{i}.mp4", f"{B}/h/{i}", 720) for i in hero]
job += [(f"out/grids/final/{g}.mp4", f"{B}/h/grid{g}", 900, ("-ss", str(a), "-t", "4.5")) for g, a in (("02", 5.2), ("06", 4.6), ("04", 4.4), ("09", 4.2), ("07", 4.6), ("03", 5.0))]
list(ThreadPoolExecutor(3).map(lambda j: ex(*j), job))
def info(d):
    fs = sorted(glob.glob(d + "/*.jpg")); a = cv2.imread(fs[len(fs) // 2]).reshape(-1, 3).mean(0)[::-1]; return {"n": len(fs), "c": [int(v) for v in a]}
json.dump({**{"s/" + i: info(f"{B}/s/{i}") for i in small}, **{"h/" + os.path.basename(d): info(d) for d in glob.glob(B + "/h/*")}}, open(B + "/clips.json", "w")); print(len(small), "small", len(hero), "hero")
