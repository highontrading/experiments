"""Frames for the cards. The eight films -> build/h/<film> (720 px) and build/s/<film> (300 px), plus build/clips.json (frame count, average colour).
usage: python3 clips.py FOLDER_WITH_THE_FILMS"""
import glob, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(D)
FILMS = ["rickshaw", "whale", "guardian", "duel", "glider", "bazaar", "controls", "penguins"]


def cut(f):
    if os.path.isdir(f"build/h/{f}") and os.listdir(f"build/h/{f}"): return
    os.makedirs(f"build/h/{f}", exist_ok=True); os.makedirs(f"build/s/{f}", exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-i", f"{sys.argv[1]}/{f}.mp4", "-filter_complex", "[0]split[a][b];[a]scale=720:-2:flags=lanczos[x];[b]scale=300:-2:flags=lanczos[y]", "-map", "[x]", "-q:v", "3", f"build/h/{f}/%05d.jpg", "-map", "[y]", "-q:v", "4", f"build/s/{f}/%05d.jpg"], check=True)


def info(d): fs = sorted(glob.glob(d + "/*.jpg")); return {"n": len(fs), "c": [int(v) for v in np.asarray(Image.open(fs[len(fs) // 2])).reshape(-1, 3).mean(0)]}


list(ThreadPoolExecutor(3).map(cut, FILMS))
if not os.path.isdir("build/h/whale_full"):      # the one card that fills the screen, at full size
    os.makedirs("build/h/whale_full"); subprocess.run(["ffmpeg", "-v", "error", "-i", f"{sys.argv[1]}/whale.mp4", "-q:v", "2", "build/h/whale_full/%05d.jpg"], check=True)
json.dump({f: info(f"build/h/{f}") for f in FILMS + ["whale_full"]}, open("build/clips.json", "w")); print(open("build/clips.json").read())
