"""VIBE FX reel builder (CREATIVE STUDIO pack: reels cs_r01..cs_r10, 15 s total = effects + end card).

  python3 engine/build.py r03                     full reel -> out/reels/r03.mp4 (~3-6 min on 2 workers)
  python3 engine/build.py r03 --fx rack-focus     render only that effect's window, every frame -> build/r03/fx_<id>.jpg sheet
  python3 engine/build.py r03 --fx rack-focus --step 2      every 2nd frame (faster)
  python3 engine/build.py r03 --stills 1.2,5.5    single frames at reel times -> build/r03/stills_sheet.jpg (+ PNG-quality jpgs)
  python3 engine/build.py r03 --sheet             whole reel, every 3rd frame -> build/r03/sheet_*.jpg (one per 2 s)
  python3 engine/build.py r03 --skip-render       redo sound + encode from existing frames
  python3 engine/build.py r03 --timeline          print the effect windows (t0..t1, frames)
  python3 engine/build.py r03 --outro             re-render only the end card, then sound + encode (keeps the 15 s of frames)
  options: --workers N (default 2)

Narration: one ElevenLabs TTS clip per effect name (voice "Brian"), cached in build/tts/<id>.mp3, placed on an even
rhythm. Effect i runs from t0 = onset_i - 0.05 s to the next effect's t0 (the last one to the end, T = 15 s).
After the effects an end card (engine/outro.js, ~3 s) asks viewers to comment KEY to get the pack in their DMs.
"""
import argparse
import base64
import glob
import json
import math
import os
import shutil
import subprocess
import sys
import time
import urllib.request

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, "build")
SR = 48000
TOTAL = 15.0                     # whole reel incl. end card (Instagram 15 s)
T = 12.6                         # effects part; recomputed per reel = TOTAL - end card
FPS = 30
VOICE = "nPczCjzI2devNBz1zQrb"   # Brian: deep, resonant
LEAD = 0.10                      # first onset
TAILPAD = 0.55                   # last onset leaves at least this much + clip length before T
KEY = "VIBEFX"                   # end card: the word viewers comment to get the pack in their DMs
OUTRO_VO = 0.12                  # narrator starts this long into the end card
WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"]


def sh(cmd, quiet=True):
    r = subprocess.run(cmd, shell=isinstance(cmd, str), capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout[-3000:], r.stderr[-3000:])
        raise SystemExit(f"command failed: {cmd if isinstance(cmd, str) else ' '.join(cmd)}")
    if not quiet:
        print(r.stdout)
    return r.stdout


def reels():
    return json.load(open(os.path.join(ROOT, "reels", "reels.json")))


# ---------------------------------------------------------------- audio io
def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def tts(eid, text):
    os.makedirs(os.path.join(B, "tts"), exist_ok=True)
    p = os.path.join(B, "tts", f"{eid}.wav")
    if os.path.exists(p):
        return p
    body = {"text": text + ".", "model_id": "eleven_multilingual_v2", "seed": 7,
            "voice_settings": {"stability": 0.62, "similarity_boost": 0.82, "style": 0.12, "speed": 0.96}}
    for k in range(6):
        try:
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
                                         data=json.dumps(body).encode(), method="POST",
                                         headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=120) as r:
                open(p + ".mp3", "wb").write(r.read())
            break
        except Exception as e:
            print("  tts retry", eid, e)
            time.sleep(3 + 4 * k)
    # trim leading/trailing silence, keep a 15 ms pre-roll
    sh(["ffmpeg", "-v", "error", "-y", "-i", p + ".mp3", "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.015,areverse,"
        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse",
        "-ar", str(SR), "-ac", "2", p])
    os.remove(p + ".mp3")
    return p


def timeline(reel, R):
    items = [{"id": e[0], "name": e[1], "cat": e[2]} for e in reel["effects"]]
    n = len(items)
    durs = [len(decode(tts(it["id"], it["name"]))) / SR for it in items]
    slot = (T - LEAD - TAILPAD - durs[-1]) / (n - 1)
    slot = min(slot, 1.3)
    for i, it in enumerate(items):
        it["onset"] = round(LEAD + i * slot, 3)
        it["vo"] = round(durs[i], 3)
        it["t0"] = 0.0 if i == 0 else round(it["onset"] - 0.05, 3)
    for i, it in enumerate(items):
        it["t1"] = items[i + 1]["t0"] if i + 1 < n else T
    return items


# ---------------------------------------------------------------- page
def write_page(reel, R, items):
    d = os.path.join(B, reel["id"])
    os.makedirs(d, exist_ok=True)
    track = json.load(open(os.path.join(B, "track.json")))
    cfg = {"fps": FPS, "T": T, "src": "/build/src", "mask": "/build/mask", "cut": "/build/cut", "plate": "/build/plate.jpg",
           "srcFps": track["fps"], "srcN": track["n"], "track": track, "categories": R["categories"],
           "alt": {"red": "/build/alt/red", "pink": "/build/alt/pink", "purple": "/build/src"},
           "reel": {"id": reel["id"], "vol": vol_of(reel), "items": [{k: it[k] for k in ("id", "name", "cat", "t0", "t1")} for it in items]}}
    scripts = "\n".join(f'<script src="/effects/{it["id"]}.js"></script>' for it in items
                        if os.path.exists(os.path.join(ROOT, "effects", it["id"] + ".js")))
    html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/engine/theme.css"></head><body>
<div id="frame">
  <div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div>
    <div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div>
  <div id="OV" class="L"></div>
  <div id="HUD" class="L"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div>
    <div id="hudName"></div><div id="hudCat"></div></div>
  <div id="TOP" class="L"></div>
  <div id="grade" class="L"></div><canvas id="grain"></canvas><div id="wm">@ideabro.studio</div>
</div>
<script>window.CFG = {json.dumps(cfg)};</script>
<script src="/engine/runtime.js"></script>
{scripts}
</body></html>"""
    open(os.path.join(d, "page.html"), "w").write(html)
    json.dump(items, open(os.path.join(d, "timeline.json"), "w"), indent=1)
    return f"build/{reel['id']}/page.html"


def vol_of(reel):
    return reel["id"].split("_r")[-1]


def outro_dur():
    vo = tts("outro-vibefx", "Comment vibe F X, and I'll DM you")
    return max(2.3, math.ceil((OUTRO_VO + len(decode(vo)) / SR + 0.35) * FPS) / FPS)


def outro(reel, items):
    """end card page + its narrator line; returns (page, duration, vo_path)"""
    n = len(items)
    vo = tts("outro-vibefx", "Comment vibe F X, and I'll DM you")
    dur = outro_dur()
    vol = vol_of(reel)
    cfg = {"fps": FPS, "T": dur, "vol": vol, "n": n, "next": f"{int(vol) + 1:02d}", "theme": "studio", "key": KEY,
           "bg": f"/build/{reel['id']}/frames/{round(T * FPS):05d}.jpg"}
    html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/engine/theme.css"></head><body>
<script>window.CFG = {json.dumps(cfg)};</script>
<script src="/engine/outro.js"></script>
</body></html>"""
    open(os.path.join(B, reel["id"], "outro.html"), "w").write(html)
    return f"build/{reel['id']}/outro.html", dur, vo


def render(page, out, spec, workers):
    os.makedirs(out, exist_ok=True)
    r = subprocess.run(["node", os.path.join(ROOT, "engine", "render.js"), page, out, spec, str(workers)], cwd=ROOT,
                       capture_output=True, text=True)
    print(r.stdout[-4000:], r.stderr[-4000:])
    if r.returncode:
        raise SystemExit("render failed")


def sheet(files, out, cols=6, w=270, labels=None):
    """contact sheet from jpgs with frame/time labels"""
    import cv2
    tiles = []
    for k, f in enumerate(files):
        im = cv2.imread(f)
        h = int(im.shape[0] * w / im.shape[1])
        im = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
        lab = labels[k] if labels else os.path.basename(f)
        cv2.rectangle(im, (0, 0), (w, 22), (0, 0, 0), -1)
        cv2.putText(im, lab, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1, cv2.LINE_AA)
        tiles.append(im)
    while len(tiles) % cols:
        tiles.append(np.zeros_like(tiles[0]))
    rows = [np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]
    cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 88])
    return out


# ---------------------------------------------------------------- sound
_kit = {}


def kit(name):
    if name not in _kit:
        p = os.path.join(ROOT, "assets", "sfx", name + ".wav")
        if not os.path.exists(p):
            print("  missing sound", name)
            _kit[name] = np.zeros((10, 2), np.float32)
        else:
            _kit[name] = decode(p)
    return _kit[name]


def place(buf, s, at, db=0.0, pan=0.0):
    i = int(round(at * SR))
    if i < 0:
        s, i = s[-i:], 0
    n = min(len(s), len(buf) - i)
    if n <= 0:
        return
    g = 10 ** (db / 20)
    l, r = math.cos((pan + 1) * math.pi / 4) * math.sqrt(2), math.sin((pan + 1) * math.pi / 4) * math.sqrt(2)
    buf[i:i + n, 0] += s[:n, 0] * g * l
    buf[i:i + n, 1] += s[:n, 1] * g * r


def sound(reel, items, meta, out_wav, odur=0.0, ovo=None):
    TT = T + odur
    N = int(TT * SR) + SR // 2
    vo, fxb = np.zeros((N, 2), np.float32), np.zeros((N, 2), np.float32)
    for it in items:
        place(vo, decode(tts(it["id"], it["name"])), it["onset"], 0)
        m = meta.get(it["id"], {})
        for c in m.get("sfx", []):
            place(fxb, kit(c[0]), it["t0"] + c[1], c[2] if len(c) > 2 else -16, c[3] if len(c) > 3 else 0)
        place(fxb, kit("pv-tick"), it["t0"], -27, 0)         # house tick on every change (HUD)
    if ovo:   # end card: voice + its cues (times match engine/outro.js)
        o = T
        place(vo, decode(ovo), o + OUTRO_VO, 0)
        for name, at, db in ([("pv-whoosh", -0.04, -15), ("pv-glass", 0.36, -21)] +
                            [("pv-tick2", 0.6 + 0.07 * i, -19 - (i % 2)) for i in range(len(KEY))] +
                            [("pv-send", 1.08, -15), ("heart-pop", 1.38, -17), ("notification", 1.52, -17), ("pv-pop", 1.72, -22)]):
            place(fxb, kit(name), o + at, db)
    # music bed, ducked under the voice
    mu = decode(os.path.join(ROOT, "assets", "music", "bed.mp3"))[:N]
    mus = np.zeros((N, 2), np.float32)
    mus[:len(mu)] = mu
    env = np.abs(vo).max(1)
    k = int(0.12 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    duck = 1 - 0.45 * np.clip(env / 0.05, 0, 1)
    fade = np.ones(N, np.float32)
    fo = int(0.6 * SR)
    fo = int((0.9 if odur else 0.6) * SR)
    fade[int(TT * SR) - fo:int(TT * SR)] = np.linspace(1, 0, fo)
    fade[int(TT * SR):] = 0
    mix = vo * 1.0 + fxb * 0.85 + mus * (10 ** (-17 / 20)) * duck[:, None] * fade[:, None]
    mix = mix[:int(TT * SR)]
    tmp = out_wav + ".raw.wav"
    import wave
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
    sh(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", str(SR), out_wav])
    os.remove(tmp)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("reel")
    ap.add_argument("--fx")
    ap.add_argument("--step", type=int, default=1)
    ap.add_argument("--stills")
    ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--skip-render", action="store_true")
    ap.add_argument("--timeline", action="store_true")
    ap.add_argument("--outro", action="store_true")
    ap.add_argument("--workers", type=int, default=2)
    a = ap.parse_args()
    global T
    T = round(round((TOTAL - outro_dur()) * FPS) / FPS, 4)
    R = reels()
    reel = next(r for r in R["reels"] if r["id"] == a.reel)
    items = timeline(reel, R)
    page = write_page(reel, R, items)
    d = os.path.join(B, reel["id"])
    if a.timeline:
        for i, it in enumerate(items):
            print(f"{i + 1:2d} {it['id']:20s} t0 {it['t0']:6.3f}  t1 {it['t1']:6.3f}  frames {round(it['t0'] * FPS):3d}-{round(it['t1'] * FPS) - 1:3d}  vo {it['vo']:.2f}s")
        return
    if a.fx:
        it = next(x for x in items if x["id"] == a.fx)
        f0, f1 = max(0, round(it["t0"] * FPS) - 3), min(round(T * FPS) - 1, round(it["t1"] * FPS) + 2)
        fr = list(range(f0, f1 + 1, a.step))
        out = os.path.join(d, "fxframes")
        shutil.rmtree(out, ignore_errors=True)
        render(page, out, ",".join(map(str, fr)), a.workers)
        files = [os.path.join(out, f"{f + 1:05d}.jpg") for f in fr]
        p = sheet(files, os.path.join(d, f"fx_{a.fx}.jpg"), labels=[f"f{f} {f / FPS:.2f}s" for f in fr])
        print("sheet:", p, " frames:", out)
        return
    if a.stills:
        ts = [float(x) for x in a.stills.split(",")]
        fr = [min(round(T * FPS) - 1, round(t * FPS)) for t in ts]
        out = os.path.join(d, "stills")
        shutil.rmtree(out, ignore_errors=True)
        render(page, out, ",".join(map(str, fr)), a.workers)
        files = [os.path.join(out, f"{f + 1:05d}.jpg") for f in fr]
        print("sheet:", sheet(files, os.path.join(d, "stills_sheet.jpg"), cols=min(6, len(files)), w=360,
                              labels=[f"{t:.2f}s f{f}" for t, f in zip(ts, fr)]))
        return
    frames = os.path.join(d, "frames")
    if not a.skip_render and not a.outro:
        shutil.rmtree(frames, ignore_errors=True)
        render(page, frames, "all", a.workers)
    # end card, drawn after the reel's last frame exists (it starts from that frame)
    opage, odur, ovo = outro(reel, items)
    oframes = os.path.join(d, "outro")
    if not a.skip_render or not os.path.isdir(oframes):
        shutil.rmtree(oframes, ignore_errors=True)
        render(opage, oframes, "all", a.workers)
    # one numbered sequence for the encoder: reel frames, then end-card frames
    seq = os.path.join(d, "seq")
    shutil.rmtree(seq, ignore_errors=True)
    os.makedirs(seq)
    main_f = sorted(glob.glob(os.path.join(frames, "*.jpg")))[:round(T * FPS)]
    out_f = sorted(glob.glob(os.path.join(oframes, "*.jpg")))[:round(odur * FPS)]
    for k, f in enumerate(main_f + out_f):
        os.symlink(f, os.path.join(seq, f"{k + 1:05d}.jpg"))
    meta = json.load(open(os.path.join(d, "meta.json"))) if os.path.exists(os.path.join(d, "meta.json")) else {}
    wav = os.path.join(d, "mix.wav")
    sound(reel, items, meta, wav, odur, ovo)
    os.makedirs(os.path.join(ROOT, "out", "reels"), exist_ok=True)
    mp4 = os.path.join(ROOT, "out", "reels", f"{reel['id']}.mp4")
    sh(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(seq, "%05d.jpg"), "-i", wav,
        "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "16M", "-bufsize", "32M", "-pix_fmt", "yuv420p", "-profile:v", "high",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", mp4])
    sheet(out_f[::3], os.path.join(d, "sheet_outro.jpg"), labels=[f"+{k * 3 / FPS:.2f}s" for k in range(len(out_f[::3]))])
    if not a.outro:
        files = sorted(glob.glob(os.path.join(frames, "*.jpg")))[::3]
        for k in range(0, len(files), 30):
            sheet(files[k:k + 30], os.path.join(d, f"sheet_{k // 30:02d}.jpg"),
                  labels=[f"f{(k + j) * 3} {(k + j) * 3 / FPS:.2f}s" for j in range(len(files[k:k + 30]))])
    print("done:", mp4)


if __name__ == "__main__":
    main()
