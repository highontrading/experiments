"""Mux reels, cut preview clips, build poster sprites and the catalog for the library site.

    python3 tools/finish.py [reel-id ...]     (default: every build/reels/*.json that has video + audio)

out/reels/<id>.mp4      full quality 1080x1920 for posting (H.264 + AAC 256k)
site/reels/<id>.mp4     720p web copy for the library page
site/clips/<style>.mp4  that style's 3-4 s window from its reel (540p, with voice)
site/sprites/*.jpg      poster frames packed 10 per row
site/catalog.json       styles + reels
"""
import glob, json, os, subprocess, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SITE, OUT, B = f"{ROOT}/site", f"{ROOT}/out", f"{ROOT}/build"
for d in ("reels", "clips", "sprites"): os.makedirs(f"{SITE}/{d}", exist_ok=True)
os.makedirs(f"{OUT}/reels", exist_ok=True); os.makedirs(f"{B}/posters", exist_ok=True)
run = lambda *a: subprocess.run(list(a), check=True)
BG_ORDER = ["living-room", "chair-studio", "blush-pink", "rouge-red", "violet"]


def finish(rid):
    reel = json.load(open(f"{B}/reels/{rid}.json"))
    v, a = f"{B}/video/{rid}.mp4", f"{B}/audio/{rid}.wav"
    full = f"{OUT}/reels/{rid}.mp4"
    run("ffmpeg", "-v", "error", "-y", "-i", v, "-i", a, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "slow", "-crf", "19",
        "-maxrate", "9M", "-bufsize", "18M", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", full)
    run("ffmpeg", "-v", "error", "-y", "-i", full, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-b:v", "520k",
        "-maxrate", "750k", "-bufsize", "1.5M", "-c:a", "aac", "-b:a", "80k", "-movflags", "+faststart", f"{SITE}/reels/{rid}.mp4")  # artifact cap: 256 MiB total
    for k, s in enumerate(reel["segments"]):
        t0, t1 = s["t0"], s["t1"]
        run("ffmpeg", "-v", "error", "-y", "-ss", f"{t0:.3f}", "-i", full, "-t", f"{t1 - t0:.3f}", "-vf", "scale=540:960:flags=lanczos",
            "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", f"{SITE}/clips/{s['style']}.mp4")
        run("ffmpeg", "-v", "error", "-y", "-ss", f"{t0 + min(2.2, (t1 - t0) * 0.62):.3f}", "-i", full, "-frames:v", "1", "-vf", "scale=216:384", "-q:v", "3",
            f"{B}/posters/{s['style']}.jpg")
    run("ffmpeg", "-v", "error", "-y", "-ss", "1.6", "-i", full, "-frames:v", "1", "-vf", "scale=216:384", "-q:v", "3", f"{B}/posters/reel_{rid}.jpg")
    print("finished", rid)


def catalog():
    styles = {m["id"]: m for m in json.load(open(f"{B}/styles.json"))}
    reels, entries = [], []
    for coll, pre in (("captions", ""), ("poster", "poster-")):
        for bg in BG_ORDER:
            for f in sorted(glob.glob(f"{B}/reels/{pre}{bg}-*.json")):
                r = json.load(open(f))
                if r.get("collection", "captions") != coll or not os.path.exists(f"{SITE}/reels/{r['id']}.mp4"): continue
                names = [styles[s["style"]]["name"] for s in r["segments"] if s["style"] in styles]
                theme = r.get("theme") or r["id"]
                reels.append({"id": r["id"], "bg": bg, "coll": coll, "title": theme[:1].upper() + theme[1:], "names": names})
                for k, s in enumerate(r["segments"]):
                    m = styles.get(s["style"])
                    if not m: continue
                    entries.append({"id": m["id"], "name": m["name"], "cat": m["family"], "bg": bg, "coll": coll, "fonts": m["fonts"], "desc": m["desc"],
                                    "use": m["use"], "needs": m["needs"], "reel": r["id"], "pos": k + 1, "of": len(r["segments"]), "t0": s["t0"], "t1": s["t1"]})
    def sheet(name, ids):
        rows = (len(ids) + 9) // 10
        run("montage", *[f"{B}/posters/{i}.jpg" for i in ids], "-tile", f"10x{rows}", "-geometry", "216x384+0+0", "-background", "#000", "-quality", "82", f"{SITE}/sprites/{name}.jpg")
        return rows
    for coll in ("captions", "poster"):
        for bg in BG_ORDER:
            es = [e for e in entries if e["bg"] == bg and e["coll"] == coll]
            if not es: continue
            name = bg if coll == "captions" else f"poster-{bg}"
            rows = sheet(name, [e["id"] for e in es])
            for i, e in enumerate(es): e["sp"] = [f"sprites/{name}.jpg", i, rows]
        rs = [r for r in reels if r["coll"] == coll]
        if rs:
            name = "reels" if coll == "captions" else "poster-reels"
            rows = sheet(name, [f"reel_{r['id']}" for r in rs])
            for i, r in enumerate(rs): r["sp"] = [f"sprites/{name}.jpg", i, rows]
    json.dump({"styles": entries, "reels": reels}, open(f"{SITE}/catalog.json", "w"), separators=(",", ":"))
    print(len(entries), "styles,", len(reels), "reels in catalog")


if __name__ == "__main__":
    ids = sys.argv[1:] or [os.path.basename(f)[:-5] for f in sorted(glob.glob(f"{B}/reels/*.json"))
                           if os.path.exists(f"{B}/video/{os.path.basename(f)[:-5]}.mp4") and os.path.exists(f"{B}/audio/{os.path.basename(f)[:-5]}.wav")]
    for rid in ids:
        if rid != "catalog": finish(rid)
    catalog()
