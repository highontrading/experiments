"""Build the catalog's data + media from the finished reels.

  python3 catalog/build_catalog.py        -> catalog/catalog.json, catalog/clips/<id>.mp4, catalog/posters/<id>.jpg,
                                             catalog/reels/rNN.mp4 (web size), catalog/posters/rNN.jpg
Needs out/reels/rNN.mp4 and build/rNN/{timeline,meta}.json (made by engine/build.py rNN).
"""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = os.path.join(ROOT, "batch-01")   # lounge pack: one batch with all 100 effects + 10 reels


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
        ff("-i", mp4, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-crf", "24", "-maxrate", "1000k", "-bufsize", "2000k", "-preset", "slow",
           "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", os.path.join(C, "reels", f"{rid}.mp4"))
        ff("-ss", "0.6", "-i", mp4, "-frames:v", "1", "-vf", "scale=540:960", "-q:v", "4", os.path.join(C, "posters", f"{rid}.jpg"))
        reels.append({"id": rid, "bg": "lounge-sofa", "names": [it["name"] for it in tl]})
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
            effects.append({"id": it["id"], "name": it["name"], "cat": it["cat"], "bg": "lounge-sofa", "reel": rid, "pos": i + 1, "of": len(tl),
                            "t0": t0, "t1": t1, "desc": m.get("desc", ""), "use": m.get("use", ""), "needs": m.get("needs", []),
                            "params": m.get("params", {}), "sfx": m.get("sfx", [])})
        print("catalogued", rid, len(tl))
    # one poster sprite (10 x 10, 216x384 tiles, catalog order) instead of 100 poster files
    import cv2, numpy as np
    tw, th, cols = 216, 384, 10
    rows = (len(effects) + cols - 1) // cols
    sp = np.zeros((rows * th, cols * tw, 3), np.uint8)
    for k, e in enumerate(effects):
        im = cv2.resize(cv2.imread(os.path.join(C, "posters", e["id"] + ".jpg")), (tw, th), interpolation=cv2.INTER_AREA)
        c, r = k % cols, k // cols
        sp[r * th:(r + 1) * th, c * tw:(c + 1) * tw] = im
        e["sprite"] = [c, r]
    cv2.imwrite(os.path.join(C, "posters", "sprite-lounge-sofa.jpg"), sp, [cv2.IMWRITE_JPEG_QUALITY, 82])
    cat = {"sprite": {"url": "posters/sprite-lounge-sofa.jpg", "cols": cols, "rows": rows, "w": tw, "h": th},
           "effects": effects, "reels": reels}
    json.dump(cat, open(os.path.join(C, "catalog-lounge-sofa.json"), "w"), indent=1)
    print("effects:", len(effects), "reels:", len(reels))


if __name__ == "__main__":
    main()
