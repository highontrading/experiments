"""assets/clips/*.mp4 -> build/clips/<name>/f0001.jpg ... (30 fps) + build/clips/index.js (frame counts)"""
import glob, json, os, subprocess
os.makedirs("build/clips", exist_ok=True)
counts = {}
for f in sorted(glob.glob("assets/clips/*.mp4")):
    name = os.path.basename(f)[:-4]
    d = f"build/clips/{name}"
    os.makedirs(d, exist_ok=True)
    for old in glob.glob(d + "/*.jpg"): os.remove(old)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f, "-q:v", "3", d + "/f%04d.jpg"], check=True)
    counts[name] = len(glob.glob(d + "/*.jpg"))
open("build/clips/index.js", "w").write("window.CLIPS = " + json.dumps(counts) + ";\n")
print(counts)
