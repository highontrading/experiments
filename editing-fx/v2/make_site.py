"""Build the Editing FX v2 library bundle (v2/site/) from the rendered reels.
   python3 site.py            -> clips/<id>.mp4 (web encode), posters/<id>.jpg, raw/<clip>.mp4, catalog.json, thumb.jpg
   index.html is hand-written and reads catalog.json."""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build  # noqa: E402
import dsl  # noqa: E402
from looks import LOOKS  # noqa: E402

WS = build.WS
SITE = os.path.join(HERE, "site")
for d in ("clips", "posters", "raw"):
    os.makedirs(os.path.join(SITE, d), exist_ok=True)

CLIP_INFO = {
    "terrace": {"title": "Rooftop terrace", "who": "Woman in white on a sunlit terrace, talking to camera",
                "line": "Claude's biggest lie… it only does the basics? Then explain this. Claude edited this entire video. Not me."},
    "walk": {"title": "Marina walk", "who": "Man walking along Dubai Marina, phone-shot vlog",
             "line": "Walking in Dubai Marina, shooting on my phone. No editor, no timeline. Raw clip to Claude, and just tell it what I want."},
    "lounge": {"title": "Lamplit lounge", "who": "Man on a green sofa under a lamplit gallery wall",
               "line": "The best thing you can do is take a moment, step back and look at the bigger picture… take it easy and breathe."},
    "studio": {"title": "Concrete studio", "who": "Man standing in a dark concrete studio, no speech",
               "line": "A silent full-body take: every style here is music-led and the type carries the story."},
}

EV_LABEL = {"zoom": "Camera zoom", "spotlight": "Spotlight", "rack_focus": "Rack focus", "letterbox": "Letterbox bars",
            "light_leak": "Light leak", "orbit_text": "Orbiting type", "typewall": "Type wall", "sparkles": "Sparkles",
            "lower_third": "Lower third", "stamp": "Stamp", "impact": "Manga impact", "blackout": "Blackout card",
            "flash": "Flash", "word_sticker": "Word sticker", "frame": "Designed frame", "doodle": "Doodle",
            "list_panel": "Agenda panel", "notes_wall": "Notes wall", "notification": "Notification", "story_sticker": "Story sticker"}


def look_name(look):
    return look.replace("-", " ").title().replace("Bw", "B&W").replace("Y2K", "Y2K")


def fx_name(eid):
    f = build.FXIDX.get(eid)
    return (f["name"], f["cat"], f["pack"]) if f else (eid, "", "")


def strip(t):
    return re.sub(r"<[^>]+>", "", str(t)).replace("*", "").replace("|", " ")


def recipe(s):
    p = s["plan"]
    out = []
    for e in p["events"]:
        try:
            t = build.resolve(s["clip"], p["cuts"], e["at"])
        except Exception:
            t = 0.0
        k = e["type"]
        if k == "fx":
            name, cat, pack = fx_name(e["effect"])
            pr = e.get("params") or {}
            word = next((strip(v) for kk in ("word", "title", "text", "line1", "quote", "headline", "caption", "label")
                         for v in [pr.get(kk)] if isinstance(v, str) and v), "")
            out.append({"t": round(t, 2), "d": e.get("dur"), "k": "fx", "n": name, "c": cat, "x": word, "id": e["effect"]})
        elif k in ("title", "text"):
            out.append({"t": round(t, 2), "d": e.get("dur"), "k": "type", "n": "Title" if k == "title" else "Text",
                        "c": f"{e.get('style', 'fade')} · {e.get('font') or 'brand font'}" + (" · behind" if e.get("behind") else ""),
                        "x": strip(e["text"])})
        elif k == "zoom":
            out.append({"t": round(t, 2), "k": "cam", "n": "Camera zoom", "c": f"{e.get('style')} ×{e.get('amount')}", "x": ""})
        else:
            out.append({"t": round(t, 2), "d": e.get("dur"), "k": "ev", "n": EV_LABEL.get(k, k.replace("_", " ").title()),
                        "c": "", "x": strip(e.get("text", ""))})
    return sorted(out, key=lambda r: r["t"])


def poster_time(s, rec):
    f = [r for r in rec if r["k"] == "fx"]
    if f:
        r = f[0]
        return r["t"] + (r["d"] or 1.4) * 0.55
    return 2.0


ff = lambda *a: subprocess.run(["nice", "-n", "5", "ffmpeg", "-v", "error", "-y", *a], check=True)


def web(item):
    sid, pt = item
    src = f"{WS}/output/{sid}.mp4"
    dst = f"{SITE}/clips/{sid}.mp4"
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        ff("-i", src, "-vf", "scale=576:1024:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "27",
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", dst)
    pst = f"{SITE}/posters/{sid}.jpg"
    if not os.path.exists(pst) or os.path.getmtime(pst) < os.path.getmtime(src):
        ff("-ss", f"{pt:.2f}", "-i", src, "-frames:v", "1", "-vf", "scale=432:768:flags=lanczos", "-q:v", "4", pst)


def main():
    styles, _ = build.build(write=False)
    done = [s for s in styles if os.path.exists(f"{WS}/output/{s['id']}.mp4")]
    cat = []
    for s in done:
        rec = recipe(s)
        cap = s["captions"] if s["clip"] != "studio" else {"enabled": False}
        cat.append({"id": s["id"], "name": s["name"], "clip": s["clip"], "fam": s["fam"], "desc": s["desc"], "use": s["use"],
                    "look": look_name(s["look"]), "custom_look": s["look"] in LOOKS,
                    "captions": cap.get("style") if cap.get("enabled", True) else None,
                    "cap_font": cap.get("font"), "music": s["music"], "recipe": rec,
                    "fx": sum(r["k"] == "fx" for r in rec), "pt": round(poster_time(s, rec), 2)})
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(web, [(c["id"], c["pt"]) for c in cat]))
    clips = []
    for c in ["terrace", "walk", "lounge", "studio"]:
        raw = f"{SITE}/raw/{c}.mp4"
        if not os.path.exists(raw):
            ff("-i", f"{WS}/inbox/{c}.mp4", "-vf", "scale=576:1024:flags=lanczos", "-c:v", "libx264", "-preset", "slow",
               "-crf", "27", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", raw)
            ff("-ss", "1.5", "-i", f"{WS}/inbox/{c}.mp4", "-frames:v", "1", "-vf", "scale=432:768", "-q:v", "4",
               f"{SITE}/posters/raw-{c}.jpg")
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", raw],
                                   capture_output=True, text=True).stdout)
        clips.append(dict(id=c, dur=round(dur, 1), count=sum(x["clip"] == c for x in cat), **CLIP_INFO[c]))
    fams = {k: v for k, v in dsl.FAMILIES.items() if any(x["fam"] == k for x in cat)}
    n_fx = len({r["id"] for x in cat for r in x["recipe"] if r["k"] == "fx"})
    json.dump({"clips": clips, "families": fams, "styles": cat, "distinct_fx": n_fx},
              open(f"{SITE}/catalog.json", "w"), ensure_ascii=False, separators=(",", ":"))
    # artifact thumbnail: 6 posters side by side
    pick = [x["id"] for x in cat][:: max(1, len(cat) // 6)][:6]
    if pick:
        ins = sum((["-i", f"{SITE}/posters/{p}.jpg"] for p in pick), [])
        ff(*ins, "-filter_complex", "".join(f"[{i}]scale=200:356[v{i}];" for i in range(len(pick))) +
           "".join(f"[v{i}]" for i in range(len(pick))) + f"hstack=inputs={len(pick)}[o]", "-map", "[o]", "-q:v", "4",
           f"{SITE}/thumb.jpg")
    print(f"{len(cat)} styles · {n_fx} distinct effects · site size",
          subprocess.run(["du", "-sh", SITE], capture_output=True, text=True).stdout.split()[0])


if __name__ == "__main__":
    main()
