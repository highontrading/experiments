"""Build the catalog's data + media from the finished reels.

  python3 catalog/build_catalog.py        -> catalog/catalog.json, catalog/clips/<id>.mp4, catalog/posters/<id>.jpg,
                                             catalog/reels/rNN.mp4 (web size), catalog/posters/rNN.jpg
Needs out/reels/rNN.mp4 and build/rNN/{timeline,meta}.json (made by engine/build.py rNN).
"""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "batch-01")   # creative studio pack: one batch with all 100 effects + 10 reels


def ff(*a):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)


def main():
    R = json.load(open(os.path.join(ROOT, "reels", "reels.json")))
    for d in ("clips", "posters", "reels"):
        os.makedirs(os.path.join(C, d), exist_ok=True)
    effects, reels = [], []
    for r in R["reels"]:
        rid = r["id"]
        mp4 = os.path.join(ROOT, "out", "reels", f"{rid}.mp4")
        if not os.path.exists(mp4):
            print("skip (not rendered):", rid)
            continue
        tl = json.load(open(os.path.join(ROOT, "build", rid, "timeline.json")))
        meta = json.load(open(os.path.join(ROOT, "build", rid, "meta.json")))
        # web copy of the reel + poster
        ff("-i", mp4, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-crf", "24", "-preset", "slow",
           "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", os.path.join(C, "reels", f"{rid}.mp4"))
        ff("-ss", "0.6", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "4", os.path.join(C, "posters", f"{rid}.jpg"))
        reels.append({"id": rid, "bg": "creative-studio", "names": [it["name"] for it in tl]})
        for i, it in enumerate(tl):
            m = meta.get(it["id"], {})
            t0, t1 = it["t0"], it["t1"]
            # clip: the effect's window (+ a hair of lead-in), narration included
            a = max(0.0, t0 - 0.03)
            ff("-ss", f"{a:.3f}", "-i", mp4, "-t", f"{t1 - a:.3f}", "-vf", "scale=540:960:flags=lanczos",
               "-c:v", "libx264", "-crf", "23", "-preset", "slow", "-pix_fmt", "yuv420p",
               "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", os.path.join(C, "clips", f"{it['id']}.mp4"))
            ff("-ss", f"{t0 + (t1 - t0) * 0.55:.3f}", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:960",
               "-q:v", "4", os.path.join(C, "posters", f"{it['id']}.jpg"))
            effects.append({"id": it["id"], "name": it["name"], "cat": it["cat"], "bg": "creative-studio", "reel": rid, "pos": i + 1, "of": len(tl),
                            "t0": t0, "t1": t1, "desc": m.get("desc", ""), "use": m.get("use", ""), "needs": m.get("needs", []),
                            "params": m.get("params", {}), "sfx": m.get("sfx", [])})
        print("catalogued", rid, len(tl))
    json.dump({"effects": effects, "reels": reels}, open(os.path.join(C, "catalog.json"), "w"), indent=1)
    print("effects:", len(effects), "reels:", len(reels))


if __name__ == "__main__":
    main()
