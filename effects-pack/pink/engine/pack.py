"""Package the pink set for the library: effects-pack/pink/batch-01/{clips,posters,reels}/ + catalog.json"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, "build")
OUT = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else "batch-01")
for d in ("clips", "posters", "reels"):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)
R = json.load(open(os.path.join(ROOT, "reels", "reels.json")))
effects, reels = [], []
def sh(c): subprocess.run(c, check=True, capture_output=True)
for reel in R["reels"]:
    rid = reel["id"]; mp4 = os.path.join(ROOT, "out", "reels", rid + ".mp4")
    if not os.path.exists(mp4):
        print("skip", rid); continue
    tl = json.load(open(os.path.join(B, rid, "timeline.json")))
    meta = json.load(open(os.path.join(B, rid, "meta.json")))
    n = len(tl)
    for i, it in enumerate(tl):
        m = meta.get(it["id"], {})
        a = max(0, it["t0"] - 0.15); b = it["t1"] + 0.35
        sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-i", mp4, "-t", f"{b - a:.3f}", "-vf", "scale=540:960:flags=lanczos",
            "-c:v", "libx264", "-crf", "24", "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart",
            os.path.join(OUT, "clips", it["id"] + ".mp4")])
        sh(["ffmpeg", "-v", "error", "-y", "-ss", f"{it['t0'] + 0.55 * (it['t1'] - it['t0']):.3f}", "-i", mp4, "-frames:v", "1",
            "-vf", "scale=540:960:flags=lanczos", "-q:v", "3", os.path.join(OUT, "posters", it["id"] + ".jpg")])
        effects.append({"id": it["id"], "name": it["name"], "cat": it["cat"], "bg": "pink", "reel": rid, "pos": i + 1, "of": n,
                        "t0": it["t0"], "t1": it["t1"], "desc": m.get("desc", ""), "use": m.get("use", ""), "needs": m.get("needs", []),
                        "params": m.get("params", {}), "sfx": [[s[0], s[1], s[2] if len(s) > 2 else -16] for s in m.get("sfx", [])]})
    sh(["cp", mp4, os.path.join(OUT, "reels", rid + ".mp4")])
    sh(["ffmpeg", "-v", "error", "-y", "-ss", "0.8", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "3",
        os.path.join(OUT, "posters", rid + ".jpg")])
    reels.append({"id": rid, "bg": "pink", "names": [it["name"] for it in tl]})
json.dump({"effects": effects, "reels": reels}, open(os.path.join(OUT, "catalog.json"), "w"), indent=1)
print(len(effects), "effects,", len(reels), "reels ->", OUT)
