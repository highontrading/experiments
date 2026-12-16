"""OCR QA: flag finished reels that still show the effect library's demo copy (brand names from the effect
packs) instead of the style's own words.   python3 qa.py  -> /home/user/vfx-ws/logs/qa.json (incremental)"""
import glob, json, os, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor

WS = "/home/user/vfx-ws"
OUT = f"{WS}/logs/qa.json"
DEMO = re.compile(r"\b(vibe|velvet|rouge|maison|blush|nocturne|lamp hour|ideabro|theo hart|noah vale|milo|lisbon|"
                  r"studio session|oversized|homo stilus|riviera|undefined|NaN)\b", re.I)


def scan(mp4):
    sid = os.path.basename(mp4)[:-4]
    hits = []
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["nice", "-n", "19", "ffmpeg", "-v", "error", "-i", mp4, "-vf", "fps=2,scale=720:-2", f"{d}/%04d.png"], check=True)
        for f in sorted(glob.glob(f"{d}/*.png")):
            txt = subprocess.run(["nice", "-n", "19", "tesseract", f, "-", "--psm", "11"], capture_output=True, text=True).stdout
            for m in DEMO.finditer(txt):
                hits.append([round((int(os.path.basename(f)[:4]) - 1) / 2, 1), m.group(0)])
    return sid, {"mtime": os.path.getmtime(mp4), "hits": hits}


def main():
    qa = json.load(open(OUT)) if os.path.exists(OUT) else {}
    todo = [p for p in glob.glob(f"{WS}/output/*.mp4") if not os.path.basename(p).startswith("pilot")
            and qa.get(os.path.basename(p)[:-4], {}).get("mtime") != os.path.getmtime(p)]
    with ThreadPoolExecutor(4) as ex:
        for sid, r in ex.map(scan, todo):
            qa[sid] = r
            json.dump(qa, open(OUT, "w"), indent=0)
    bad = {k: sorted({w.lower() for _, w in v["hits"]}) for k, v in qa.items() if v["hits"]}
    print(f"{len(qa)} scanned · {len(bad)} with demo words")
    for k, v in sorted(bad.items()):
        print(" ", k, v, [t for t, _ in qa[k]["hits"]][:6])


if __name__ == "__main__":
    main()
