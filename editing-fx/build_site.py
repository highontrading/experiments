"""Build the Editing FX Library page bundle in site/ from the finished reels.
   python3 build_site.py walk      (needs out/<id>/*.mp4, build/<id>/*.cues.json, build/<id>/edit.json)
   Then publish site/ (index.html is hand-written; this rebuilds catalog, clips, posters, thumb)."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FOOT = sys.argv[1] if len(sys.argv) > 1 else "walk"
SITE, OUT, JOB = (os.path.join(ROOT, p) for p in ("site", f"out/{FOOT}", f"build/{FOOT}"))
GROUP = {"punch-cut": "social", "kinetic-rush": "social", "paper-cut": "playful", "comic-panel": "playful",
         "feature-doc": "cinematic", "golden-diary": "cinematic", "neon-noir": "cinematic", "cover-story": "editorial",
         "depth-layer": "editorial", "clean-studio": "editorial", "tape-deck": "retro", "signal-loss": "retro"}
ff = lambda *a: subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
for d in ("clips", "posters", "raw"): os.makedirs(os.path.join(SITE, d), exist_ok=True)

raw_json = os.path.join(JOB, "catalog.raw.json")
subprocess.run(["node", os.path.join(ROOT, "catalog.js"), raw_json], check=True, cwd="/tmp")
styles = [s for s in json.load(open(raw_json)) if os.path.exists(os.path.join(OUT, s["id"] + ".mp4"))]

def web(sid):
    src = os.path.join(OUT, sid + ".mp4")
    ff("-i", src, "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", f"{SITE}/clips/{sid}.mp4")
    ff("-ss", "1.85", "-i", src, "-frames:v", "1", "-vf", "scale=480:854", "-q:v", "4", f"{SITE}/posters/{sid}.jpg")
with ThreadPoolExecutor(4) as ex: list(ex.map(web, [s["id"] for s in styles]))
ff("-i", os.path.join(JOB, "raw.mp4"), "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k",
   "-movflags", "+faststart", f"{SITE}/raw/{FOOT}.mp4")
ff("-ss", "2.0", "-i", os.path.join(JOB, "raw.mp4"), "-frames:v", "1", "-vf", "scale=480:854", "-q:v", "4", f"{SITE}/posters/raw.jpg")

edit = json.load(open(os.path.join(JOB, "edit.json")))
info = None
for s in styles:
    c = json.load(open(os.path.join(JOB, s["id"] + ".cues.json")))
    info = info or c["info"]
    s["group"] = GROUP.get(s["id"], s["fam"])
    s["cues"] = sorted(({"t": round(q["t"], 2), "s": q["s"]} for q in c["cues"]), key=lambda q: q["t"])
raw_dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(JOB, "raw.mp4")],
                               capture_output=True, text=True).stdout)
cat = {"footage": [{"id": FOOT, "title": edit.get("title", FOOT), "raw_dur": round(raw_dur, 1), "dur": edit["dur"],
                    "segments": [{k: round(g[k], 2) for k in ("src0", "src1", "out0", "out1")} for g in edit["segments"]],
                    "cuts": info["cuts"], "beats": [{k: b[k] for k in ("type", "t0", "end", "word")} for b in info["beats"]],
                    "text": edit["text"]}], "styles": styles}
json.dump(cat, open(f"{SITE}/catalog.json", "w"), ensure_ascii=False, separators=(",", ":"))

W, H, pw, ph, gap = 1200, 630, 172, 306, 14
im = Image.new("RGB", (W, H), (10, 10, 11)); d = ImageDraw.Draw(im)
for i, sid in enumerate(["punch-cut", "neon-noir", "cover-story", "kinetic-rush", "paper-cut", "comic-panel"]):
    if not os.path.exists(f"{SITE}/posters/{sid}.jpg"): continue
    p = Image.open(f"{SITE}/posters/{sid}.jpg").resize((pw, ph), Image.LANCZOS)
    m = Image.new("L", (pw, ph), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, pw - 1, ph - 1), 12, fill=255)
    im.paste(p, (36 + i * (pw + gap), H - ph - 36), m)
F = lambda n, s: ImageFont.truetype(os.path.join(ROOT, "assets/fonts", n), s)
d.text((36, 40), "VIBE FX", font=F("InstrumentSerif-Regular.ttf", 96), fill=(242, 237, 227))
d.text((36 + d.textlength("VIBE FX ", font=F("InstrumentSerif-Regular.ttf", 96)), 40), "Editing Library",
       font=F("InstrumentSerif-Italic.ttf", 96), fill=(242, 237, 227))
d.text((40, 160), f"{len(styles)} complete editing styles · one raw clip, cut and finished {len(styles)} ways",
       font=F("Inter-Medium.otf", 24), fill=(255, 90, 31))
im.save(f"{SITE}/thumb.jpg", quality=88)
print(f"site/: {len(styles)} styles, catalog {os.path.getsize(f'{SITE}/catalog.json')} bytes")
