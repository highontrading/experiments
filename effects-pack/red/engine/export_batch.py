"""Export reels into the library merge format: effects-pack/red/batch-NN/{clips,posters,reels,catalog.json}.
usage: python3 engine/export_batch.py 01 rd_r01 rd_r02 ...
"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
batch, reels = sys.argv[1], sys.argv[2:]
out = os.path.join(ROOT, f"batch-{batch}")
for d in ("clips", "posters", "reels"):
    os.makedirs(os.path.join(out, d), exist_ok=True)
R = {r["id"]: r for r in json.load(open(os.path.join(ROOT, "reels", "reels.json")))["reels"]}
cat = {"effects": [], "reels": []}
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for rid in reels:
    mp4 = os.path.join(ROOT, "out", "reels", rid + ".mp4")
    tl = json.load(open(os.path.join(ROOT, "build", rid, "timeline.json")))
    meta = json.load(open(os.path.join(ROOT, "build", rid, "meta.json")))
    ff("-i", mp4, "-c", "copy", os.path.join(out, "reels", rid + ".mp4"))
    ff("-ss", "13.4", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:-1", "-q:v", "3", os.path.join(out, "posters", rid + ".jpg"))
    cat["reels"].append({"id": rid, "bg": "red", "names": [it["name"] for it in tl]})
    for i, it in enumerate(tl):
        a, b = max(0, it["t0"] - 0.08), min(12.4, it["t1"] + 0.12)
        ff("-ss", f"{a:.3f}", "-i", mp4, "-t", f"{b - a:.3f}", "-an", "-vf", "scale=720:-2", "-c:v", "libx264", "-crf", "24",
           "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", os.path.join(out, "clips", it["id"] + ".mp4"))
        pk = it["t0"] + 0.6 * (it["t1"] - it["t0"])
        ff("-ss", f"{pk:.3f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:-1", "-q:v", "3", os.path.join(out, "posters", it["id"] + ".jpg"))
        m = meta.get(it["id"], {})
        cat["effects"].append({"id": it["id"], "name": it["name"], "cat": it["cat"], "bg": "red", "reel": rid, "pos": i + 1, "of": len(tl),
                               "t0": it["t0"], "t1": it["t1"], "desc": m.get("desc", ""), "use": m.get("use", ""),
                               "needs": m.get("needs", []), "params": m.get("params", {}), "sfx": m.get("sfx", [])})
json.dump(cat, open(os.path.join(out, "catalog.json"), "w"), indent=1)
print("batch", out, len(cat["effects"]), "effects", len(cat["reels"]), "reels")
