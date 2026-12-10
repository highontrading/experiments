"""VIBE FX conversion check: run every effect in edit mode on footage it was NOT designed for.

    python3 tools/fx_check.py --video raw.mp4                 # all 722 effects
    python3 tools/fx_check.py --video raw.mp4 --only pu_      # ids starting with pu_ (or a comma list of ids)
    python3 tools/fx_check.py --video raw.mp4 --sheets-only   # rebuild contact sheets from the last run

What it does (one pass over the footage, then 5 frames per effect):
  1. footage   the clip is scaled to 1080x1920 @ 30 fps; every frame gets the AI person matte, an RGBA cut-out and a
               head/body track, and one empty-room plate is rebuilt, exactly as a real edit does (vibe_fx.bridge)
  2. render    each effect runs in a 1.2 s window at 2.0 s: one frame just before, three inside, one just after
  3. judge     page errors -> fail · nothing visible inside the window -> fail · only faint/small changes -> beta
               (usually light elements made for a darker pack backdrop) · picture not back to clean footage after
               the window -> beta · otherwise ready. Manual overrides from tools/qa/overrides.json win
               ({"<id>": {"status": "beta", "note": "why"}}) — use them after looking at the contact sheets.
  4. output    tools/qa/status.json (read by tools/build.py: fail is never shipped), tools/qa/report.md,
               and contact sheets build/qa/sheet_<pack>.jpg (the middle frame of every effect) to review by eye.

This is the conversion pipeline for new effects too: write packs/<pack>/effects/<id>.js, run this with --only <id>,
look at its tile, fix, re-run, then tools/build.py.
"""
import argparse
import asyncio
import glob
import json
import math
import os
import shutil
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPTS = os.path.join(ROOT, "plugin", "skills", "edit", "scripts")
sys.path.insert(0, SCRIPTS)
QA = os.path.join(ROOT, "tools", "qa")
BUILD = os.path.join(ROOT, "build", "qa")
T0, DUR = 2.0, 1.2
SCALE = 0.5
WORKERS = 3


def prep_footage(video, wd):
    """1080x1920/30fps base + all frames' src/mask/cut + track + one plate (cached in wd)."""
    from vibe_fx import bridge
    base = os.path.join(wd, "base.mp4")
    job = os.path.join(wd, "fx")
    done = os.path.join(wd, "footage.json")
    if os.path.exists(done):
        d = json.load(open(done))
        if d.get("video") == os.path.abspath(video):
            return d["n"], {int(k): v for k, v in d["track"].items()}
    os.makedirs(job, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf",
                    "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30", "-an",
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", base], check=True)
    n = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                            "stream=nb_read_frames", "-of", "csv=p=0", base], capture_output=True, text=True).stdout)
    t = time.time()
    allf = set(range(n))
    track = bridge._footage(base, "", wd, job, allf, allf, set(), 1080, 1920, False)
    print(f"footage: {n} frames matted in {time.time() - t:.0f}s")
    span = list(range(0, n, max(1, n // 14)))
    if not bridge._plate(job, span, os.path.join(job, "plate_qa.jpg")):
        shutil.copyfile(os.path.join(job, "src", "00001.jpg"), os.path.join(job, "plate_qa.jpg"))
    json.dump({"video": os.path.abspath(video), "n": n, "track": {str(k): v for k, v in track.items()}}, open(done, "w"))
    return n, track


def page(job, eid, n, track, fontcss):
    from vibe_fx import bridge
    item = {"id": eid, "name": eid, "cat": "", "t0": T0, "t1": T0 + DUR}
    url = bridge._page(job, eid, eid, item, n, {str(k): v for k, v in track.items()}, "", fontcss)
    # every effect shares the same plate
    p = os.path.join(job, f"page_{eid}.html")
    html = open(p, encoding="utf-8").read().replace(f"/job/plate_{eid}.jpg", "/job/plate_qa.jpg")
    open(p, "w", encoding="utf-8").write(html)
    return url


def diff(a, b):
    import numpy as np
    return float(np.abs(a.astype(np.int16) - b.astype(np.int16)).mean())


def changed(a, b):
    """% of pixels that clearly changed (any channel > 40 levels): catches small but crisp elements."""
    import numpy as np
    return float((np.abs(a.astype(np.int16) - b.astype(np.int16)).max(2) > 40).mean() * 100)


def src_small(job, t, n):
    import cv2
    f = min(n - 1, int(math.floor(t * 30 + 1e-6)))
    im = cv2.imread(os.path.join(job, "src", f"{f + 1:05d}.jpg"))
    return cv2.resize(im, (int(1080 * SCALE), int(1920 * SCALE)), interpolation=cv2.INTER_AREA)


async def run(ids, n, wd, cat):
    import cv2
    import numpy as np
    from playwright.async_api import async_playwright
    from vibe_fx import bridge
    web = bridge.web_root()
    job = os.path.join(wd, "fx")
    track = json.load(open(os.path.join(wd, "footage.json")))["track"]
    srv = bridge._serve(web, job)
    host = f"http://127.0.0.1:{srv.server_address[1]}"
    fontcss = bridge._font_css(web)
    out_dir = os.path.join(BUILD, "frames")
    os.makedirs(out_dir, exist_ok=True)
    results = {}
    queue = list(ids)
    t_start = time.time()

    async def worker(browser):
        ctx = await browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=SCALE)
        while queue:
            eid = queue.pop(0)
            m = cat[eid]
            pre, post = m.get("pre", 0.06), m.get("post", 0.08)
            times = {"before": T0 - pre - 2 / 30, "in1": T0 + 0.15, "in2": T0 + 0.5, "in3": T0 + 0.9,
                     "after": T0 + DUR + post + 2 / 30}
            errs = []
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda msg: errs.append(msg.text) if msg.type == "error" and "Failed to load" not in msg.text else None)
            r = {"pack": m.get("pack"), "diff": {}}
            try:
                await pg.goto(host + page(job, eid, n, {int(k): v for k, v in track.items()}, fontcss), timeout=60000)
                await pg.evaluate("window.ready")
                for key, t in times.items():
                    await asyncio.wait_for(pg.evaluate("t => window.renderAt(t)", t), 60)
                    p = os.path.join(out_dir, f"{eid}__{key}.jpg")
                    await pg.screenshot(path=p, type="jpeg", quality=85)
                    shot = cv2.imread(p)
                    ref = src_small(job, t, n)
                    r["diff"][key] = round(diff(shot, ref), 2)
                    r.setdefault("changed", {})[key] = round(changed(shot, ref), 2)
            except Exception as e:
                errs.append(f"{type(e).__name__}: {str(e).splitlines()[0][:200]}")
            await pg.close()
            d = r["diff"]
            vis = max([d.get(k, 0) for k in ("in1", "in2", "in3")] or [0])
            uniq = list(dict.fromkeys(errs))
            if uniq:
                r["status"], r["note"] = "fail", "page error: " + uniq[0][:220]
            elif vis < 2.0 and max(r.get("changed", {}).get(k, 0) for k in ("in1", "in2", "in3")) < 0.05:
                r["status"], r["note"] = "fail", f"nothing visible in its window (diff {vis})"
            elif vis < 2.0:
                r["status"], r["note"] = "beta", ("subtle on this footage: small or light elements that were designed "
                                                  "for its pack's backdrop; best on footage that matches the pack")
            elif d.get("after", 0) > 3.0 or d.get("before", 0) > 3.0:
                r["status"], r["note"] = "beta", f"picture not clean outside its window (before {d.get('before')}, after {d.get('after')})"
            else:
                r["status"] = "ready"
            results[eid] = r
            k = len(results)
            if k % 20 == 0 or k == len(ids):
                el = time.time() - t_start
                print(f"  {k}/{len(ids)}  {el / 60:.1f} min  (≈{el / k * (len(ids) - k) / 60:.1f} min left)", flush=True)
        await ctx.close()

    try:
        async with async_playwright() as pw:
            browser = await bridge._launch(pw)
            await asyncio.gather(*[worker(browser) for _ in range(WORKERS)])
            await browser.close()
    finally:
        srv.shutdown()
    return results


def sheets(cat, status):
    """Contact sheet per pack: the middle frame of each effect with its id and status."""
    import cv2
    import numpy as np
    frames = os.path.join(BUILD, "frames")
    tw, th, cols = 216, 384, 10
    col = {"ready": (90, 200, 90), "beta": (40, 180, 240), "fail": (60, 60, 230)}
    by = {}
    for eid, m in cat.items():
        by.setdefault(m.get("pack"), []).append(eid)
    outs = []
    for pk, ids in by.items():
        ids.sort()
        rows = math.ceil(len(ids) / cols)
        sheet = np.full((rows * (th + 34), cols * tw, 3), 18, np.uint8)
        for i, eid in enumerate(ids):
            p = os.path.join(frames, f"{eid}__in2.jpg")
            im = cv2.imread(p) if os.path.exists(p) else None
            y, x = (i // cols) * (th + 34), (i % cols) * tw
            if im is not None:
                sheet[y:y + th, x:x + tw] = cv2.resize(im, (tw, th), interpolation=cv2.INTER_AREA)
            st = (status.get(eid) or {}).get("status", "?")
            cv2.rectangle(sheet, (x, y + th), (x + tw - 1, y + th + 33), col.get(st, (120, 120, 120)), -1)
            cv2.putText(sheet, eid[:24], (x + 4, y + th + 23), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (10, 10, 10), 1, cv2.LINE_AA)
        out = os.path.join(BUILD, f"sheet_{pk}.jpg")
        cv2.imwrite(out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 82])
        outs.append(out)
    return outs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--only", default="")
    ap.add_argument("--sheets-only", action="store_true")
    ap.add_argument("--workers", type=int, default=3)
    a = ap.parse_args()
    global WORKERS
    WORKERS = a.workers
    from vibe_fx import bridge
    if not bridge.web_root():
        sys.exit("run `python3 tools/build.py --web-only` first")
    cat = bridge.catalog()
    os.makedirs(QA, exist_ok=True)
    os.makedirs(BUILD, exist_ok=True)
    sp = os.path.join(QA, "status.json")
    status = json.load(open(sp)) if os.path.exists(sp) else {}
    if not a.sheets_only:
        wd = os.path.join(BUILD, "footage")
        os.makedirs(wd, exist_ok=True)
        n, _ = prep_footage(a.video, wd)
        if a.only:
            sel = [x for x in a.only.split(",") if x]
            ids = sorted(e for e in cat if any(e == s or e.startswith(s) for s in sel))
        else:
            ids = sorted(cat)
        print(f"checking {len(ids)} effects on {os.path.basename(a.video)} ({a.workers} workers)…")
        res = asyncio.run(run(ids, n, wd, cat))
        for k, v in res.items():
            status[k] = {"status": v["status"], "pack": v["pack"], "diff": v["diff"], **({"note": v["note"]} if v.get("note") else {})}
    ov = os.path.join(QA, "overrides.json")
    if os.path.exists(ov):
        for k, v in json.load(open(ov)).items():
            if k in status:
                status[k].update(v)
                status[k]["override"] = True
    json.dump(dict(sorted(status.items())), open(sp, "w"), indent=1)
    cnt = {}
    for v in status.values():
        cnt[v["status"]] = cnt.get(v["status"], 0) + 1
    L = ["# VIBE FX conversion check", "", f"Footage: `{os.path.basename(a.video)}` (not the reel base clip). "
         f"{len(status)} effects: " + ", ".join(f"{v} {k}" for k, v in sorted(cnt.items())), "",
         "| effect | pack | status | note |", "|---|---|---|---|"]
    for k, v in sorted(status.items(), key=lambda x: (x[1]["status"] == "ready", x[0])):
        if v["status"] != "ready":
            L.append(f"| `{k}` | {v.get('pack')} | {v['status']} | {v.get('note', '').replace('|', '/')} |")
    open(os.path.join(QA, "report.md"), "w").write("\n".join(L) + "\n")
    print("status:", cnt)
    for s in sheets(cat, status):
        print("sheet:", os.path.relpath(s, ROOT))


if __name__ == "__main__":
    main()
