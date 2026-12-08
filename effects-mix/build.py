"""VIBE FX mix reels: 5 x 15 s reels that re-use existing effects from all four backgrounds.

Each effect is re-rendered at full quality in its own pack engine, at the exact reel window it was authored for
(so footage moments line up), with only that effect active and the HUD re-driven by the new reel's timeline.
Then: end card (pack of the last effect), Brian VO per name, catalog SFX, music bed, -14 LUFS, @ideabro.studio watermark.

  python3 build.py mx01 [--stage render|outro|sound|encode|all] [--workers 3]
"""
import argparse, glob, json, math, os, re, shutil, subprocess, sys, time, urllib.request, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from reels import REELS
from cat import PACKS, CATS, load

FPS, SR, TOTAL = 30, 48000, 15.0
OUT = "/home/user/work/mix/out"
B = "/home/user/work/mix/build"
VOICE = "nPczCjzI2devNBz1zQrb"   # Brian
KEY = "VIBEFX"
CAPSEG = 1.25                    # the last effect of a source reel runs to its reel end; cap it
SFXDIRS = [os.path.join(PACKS[p]["root"], "assets", "sfx") for p in ("pink", "purple", "studio")] + \
          ["/home/user/src/red/effects-pack/red/assets/sfx"]


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        print(r.stdout[-3000:], r.stderr[-3000:])
        raise SystemExit("failed: " + " ".join(cmd))
    return r.stdout


# ------------------------------------------------------------------ engine patches
def patch_runtime(pack):
    root = PACKS[pack]["root"]
    s = open(os.path.join(root, "engine", "runtime.js")).read()
    reps = [
        ('const ITEMS = CFG.reel.items;', 'const ITEMS = CFG.reel.items;\nconst HI = CFG.hud2 ? CFG.hud2.items : ITEMS, HOFF = CFG.hud2 ? CFG.hud2.off : 0;'),
        ('ITEMS.forEach(() => el("i", "", hudBar', 'HI.forEach(() => el("i", "", hudBar'),
        ('const NAMES = ITEMS.map(', 'const NAMES = HI.map('),
        ('if (mode === false) return;', 'if (mode === false) return;\n  t = t + HOFF; const ITEMS = HI;'),
        ('if (!ins) continue;', 'if (!ins || (CFG.only && ins.it.id !== CFG.only)) continue;'),
    ]
    for a, b in reps:
        assert s.count(a) == 1, (pack, a)
        s = s.replace(a, b)
    s, n = re.subn(r'hudCount\.innerHTML = `[^`]*`;',
                   'hudCount.innerHTML = `${CFG.hud2.label} — <b>${String(n + 1).padStart(2, "0")}</b> / ${String(ITEMS.length).padStart(2, "0")}`;', s)
    assert n == 1, pack
    open(os.path.join(root, "engine", "runtime_mix.js"), "w").write(s)


def patch_outro(pack):
    root = PACKS[pack]["root"]
    s = open(os.path.join(root, "engine", "outro.js")).read()
    s = s.replace("VOL.${CFG.vol}", "${CFG.label}").replace("${CFG.vol} —", "${CFG.label} —")
    s = s.replace("Vol. ${CFG.vol} · all ${N} effects", "${CFG.label2} · all ${N} effects")
    s = re.sub(r"Follow for Vol\. \$\{CFG\.next\}", "Follow for more", s)
    open(os.path.join(root, "engine", "outro_mix.js"), "w").write(s)
    return s


# ------------------------------------------------------------------ timeline
def plan(reel):
    C = load()
    segs, S = [], 0
    for pack, name in reel["fx"]:
        e = next(x for x in C[pack] if x["name"] == name)
        sib = sorted([x for x in C[pack] if x["reel"] == e["reel"]], key=lambda x: x["t0"])
        f0, f1 = round(e["t0"] * FPS), round(e["t1"] * FPS)
        f1 = min(f1, f0 + round(CAPSEG * FPS))
        n = f1 - f0
        segs.append({"pack": pack, "id": e["id"], "name": e["name"], "cat": e["cat"], "src_reel": e["reel"],
                     "t0": e["t0"], "t1": e["t1"], "f0": f0, "f1": f1, "S": S, "n": n, "sfx": e.get("sfx", []),
                     "lead": 0.10 if e["t0"] == 0 else 0.05,
                     "sib": [{"id": x["id"], "name": x["name"], "cat": x["cat"], "t0": x["t0"], "t1": x["t1"]} for x in sib]})
        S += n
    return segs, S   # S = effect frames


# ------------------------------------------------------------------ render
def page_for(reel, seg, k, segs, label):
    pack = seg["pack"]
    root = PACKS[pack]["root"]
    rel = f"build/mix/{reel['id']}_{k:02d}"
    d = os.path.join(root, rel)
    os.makedirs(d, exist_ok=True)
    track = json.load(open(os.path.join(root, "build", "track.json")))
    hud_items = [{"id": s["id"], "name": s["name"], "cat": s["cat"], "t0": round(s["S"] / FPS, 4),
                  "t1": round((s["S"] + s["n"]) / FPS, 4)} for s in segs]
    cfg = {"fps": FPS, "T": 15.0, "src": "/build/src", "mask": "/build/mask", "cut": "/build/cut", "plate": "/build/plate.jpg",
           "srcFps": track["fps"], "srcN": track["n"], "track": track, "categories": CATS,
           "reel": {"id": seg["src_reel"], "vol": "01", "items": seg["sib"]},
           "only": seg["id"], "hud2": {"items": hud_items, "off": round((seg["S"] - seg["f0"]) / FPS, 5), "label": label}}
    if pack == "purple":
        cfg["alt"] = {"red": "/build/alt/red", "pink": "/build/alt/pink", "purple": "/build/src"}
    scripts = "\n".join(f'<script src="/effects/{s["id"]}.js"></script>' for s in seg["sib"]
                        if os.path.exists(os.path.join(root, "effects", s["id"] + ".js")))
    html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/engine/theme.css"></head><body>
<div id="frame">
  <div id="world"><div id="bgL"></div><div id="vid"></div><canvas id="cb"></canvas><div id="IB"></div>
    <div id="cut"></div><canvas id="cf"></canvas><div id="IF"></div></div>
  <div id="OV" class="L"></div>
  <div id="HUD" class="L"><div id="hudBar"></div><div id="hudTop"><div id="hudBrand"></div><div id="hudCount"></div></div>
    <div id="hudName"></div><div id="hudCat"></div></div>
  <div id="TOP" class="L"></div>
  <div id="grade" class="L"></div><canvas id="grain"></canvas>
</div>
<script>window.CFG = {json.dumps(cfg)};</script>
<script src="/engine/runtime_mix.js"></script>
{scripts}
</body></html>"""
    open(os.path.join(d, "page.html"), "w").write(html)
    return root, rel


def render(root, page, out, spec, workers):
    os.makedirs(out, exist_ok=True)
    r = subprocess.run(["node", os.path.join(root, "engine", "render.js"), page, out, spec, str(workers)], cwd=root,
                       capture_output=True, text=True)
    print(r.stdout[-1500:], r.stderr[-1500:])
    if r.returncode:
        raise SystemExit("render failed")


def stage_render(reel, segs, label, workers, only=None):
    seq = os.path.join(B, reel["id"], "seq")
    os.makedirs(seq, exist_ok=True)
    for pack in {s["pack"] for s in segs}:
        patch_runtime(pack)
    for k, seg in enumerate(segs):
        if only is not None and k not in only:
            continue
        root, rel = page_for(reel, seg, k, segs, label)
        out = os.path.join(root, rel, "frames")
        shutil.rmtree(out, ignore_errors=True)
        print(f"[{reel['id']}] {k + 1:2d}/{len(segs)} {seg['id']} frames {seg['f0']}-{seg['f1'] - 1}")
        render(root, rel + "/page.html", out, f"{seg['f0']}-{seg['f1'] - 1}", workers)
        for j in range(seg["n"]):
            src = os.path.join(out, f"{seg['f0'] + j + 1:05d}.jpg")
            dst = os.path.join(seq, f"{seg['S'] + j + 1:05d}.jpg")
            shutil.copyfile(src, dst)


def tts(key, text):
    d = os.path.join(B, "tts")
    os.makedirs(d, exist_ok=True)
    p = os.path.join(d, re.sub(r"[^a-z0-9_-]+", "-", key.lower()) + ".wav")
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
            print("  tts retry", key, e)
            time.sleep(3 + 4 * k)
    sh(["ffmpeg", "-v", "error", "-y", "-i", p + ".mp3", "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.015,areverse,"
        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse",
        "-ar", str(SR), "-ac", "2", p])
    os.remove(p + ".mp3")
    return p


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def outro_info(reel, segs, nfx):
    vo = tts("outro-vibefx", "Comment vibe F X, and I'll D M you")
    dur_f = round(TOTAL * FPS) - nfx
    return vo, dur_f


def stage_outro(reel, segs, nfx, label, label2, workers):
    last = segs[-1]
    pack = last["pack"]
    root = PACKS[pack]["root"]
    patch_outro(pack)
    _, dur_f = outro_info(reel, segs, nfx)
    rel = f"build/mix/{reel['id']}_outro"
    d = os.path.join(root, rel)
    os.makedirs(d, exist_ok=True)
    shutil.copyfile(os.path.join(B, reel["id"], "seq", f"{nfx:05d}.jpg"), os.path.join(d, "bg.jpg"))
    cfg = {"fps": FPS, "T": dur_f / FPS, "vol": "01", "label": label, "label2": label2, "n": len(segs), "next": "02",
           "key": KEY, "bg": f"/{rel}/bg.jpg"}
    if pack == "purple":
        cfg["theme"] = "purple"
    html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/engine/theme.css"></head><body>
<script>window.CFG = {json.dumps(cfg)};</script>
<script src="/engine/outro_mix.js"></script>
</body></html>"""
    open(os.path.join(d, "outro.html"), "w").write(html)
    out = os.path.join(d, "frames")
    shutil.rmtree(out, ignore_errors=True)
    render(root, rel + "/outro.html", out, "all", workers)
    seq = os.path.join(B, reel["id"], "seq")
    files = sorted(glob.glob(os.path.join(out, "*.jpg")))[:dur_f]
    assert len(files) == dur_f, (len(files), dur_f)
    for j, f in enumerate(files):
        shutil.copyfile(f, os.path.join(seq, f"{nfx + j + 1:05d}.jpg"))
    return pack


# ------------------------------------------------------------------ sound
_kit = {}


def kit(name):
    if name not in _kit:
        for dd in SFXDIRS:
            p = os.path.join(dd, name + ".wav")
            if os.path.exists(p):
                _kit[name] = decode(p)
                break
        else:
            print("  missing sound", name)
            _kit[name] = np.zeros((10, 2), np.float32)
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


OUTRO_CUES = {
    "red": [("pv-whoosh", -0.04, -15), ("pv-glass", 0.45, -21)] + [("pv-tick2", 0.70 + 0.08 * j, -19 - j % 2) for j in range(6)] +
           [("pv-send", 1.30, -15), ("heart-pop", 1.58, -17), ("notification", 1.74, -17), ("pv-pop", 1.98, -22)],
    "pink": [("pv-whoosh", -0.04, -16), ("pv-glass", 0.36, -21)] + [("pv-tick2", 0.6 + 0.07 * j, -20) for j in range(6)] +
            [("pv-send", 1.08, -15), ("heart-pop", 1.38, -17), ("notification", 1.55, -17)],
    "purple": [("pv-whoosh", -0.04, -15), ("pv-glass", 0.36, -21)] + [("pv-tick2", 0.6 + 0.07 * j, -19 - j % 2) for j in range(6)] +
              [("pv-send", 1.08, -15), ("heart-pop", 1.38, -17), ("notification", 1.52, -17), ("pv-pop", 1.72, -22)],
}
OUTRO_VO = {"red": 0.15, "pink": 0.15, "purple": 0.12}


def stage_sound(reel, segs, nfx, opack):
    TT = TOTAL
    N = int(TT * SR)
    vo, fxb = np.zeros((N + SR, 2), np.float32), np.zeros((N + SR, 2), np.float32)
    for s in segs:
        st = s["S"] / FPS
        place(vo, decode(tts("fx-" + s["name"], s["name"])), st + s["lead"], 0)
        for c in s["sfx"]:
            place(fxb, kit(c[0]), st + c[1], c[2] if len(c) > 2 else -16, c[3] if len(c) > 3 else 0)
        place(fxb, kit("pv-tick"), st, -27, 0)
    o = nfx / FPS
    ovo, _ = outro_info(reel, segs, nfx)
    place(vo, decode(ovo), o + OUTRO_VO.get(opack, 0.15), 0)
    for name, at, db in OUTRO_CUES.get(opack, OUTRO_CUES["red"]):
        place(fxb, kit(name), o + at, db)
    mu = decode(os.path.join(PACKS["studio"]["root"], "assets", "music", "bed.mp3"))
    mus = np.zeros_like(vo)
    mus[:min(len(mu), len(mus))] = mu[:len(mus)]
    env = np.abs(vo).max(1)
    k = int(0.12 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    duck = 1 - 0.45 * np.clip(env / 0.05, 0, 1)
    fade = np.ones(len(vo), np.float32)
    fo = int(0.8 * SR)
    fade[N - fo:N] = np.linspace(1, 0, fo)
    fade[N:] = 0
    mix = vo + fxb * 0.85 + mus * (10 ** (-17 / 20)) * duck[:, None] * fade[:, None]
    mix = mix[:N]
    d = os.path.join(B, reel["id"])
    tmp, wav = os.path.join(d, "mix.raw.wav"), os.path.join(d, "mix.wav")
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR), w.writeframes(pcm.tobytes())
    # two-pass loudnorm to -14 LUFS / -1.5 dBTP
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    sh(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, "-ar", str(SR), wav])
    os.remove(tmp)
    return wav


# ------------------------------------------------------------------ encode
WM_POS = (0, 0)   # set from the watermark png (full-frame transparent overlay)


def stage_encode(reel, segs, nfx, opack):
    d = os.path.join(B, reel["id"])
    seq = os.path.join(d, "seq")
    n = len(glob.glob(os.path.join(seq, "*.jpg")))
    assert n == round(TOTAL * FPS), n
    # watermark: one overlay per background, switched per segment; end card uses its pack
    wm = {p: os.path.join(HERE, "wm", f"wm_{p}.png") for p in ("studio", "pink", "red", "purple")}
    spans = {p: [] for p in wm}
    for s in segs:
        spans[s["pack"]].append((s["S"], s["S"] + s["n"]))
    spans[opack].append((nfx, n))
    inputs = ["-framerate", str(FPS), "-i", os.path.join(seq, "%05d.jpg")]
    fc, last, idx = [], "0:v", 1
    for p, sp in spans.items():
        if not sp:
            continue
        inputs += ["-loop", "1", "-framerate", str(FPS), "-i", wm[p]]
        en = "+".join(f"between(n,{a},{b - 1})" for a, b in sp)
        fc.append(f"[{last}][{idx}:v]overlay=0:0:shortest=1:enable='{en}'[v{idx}]")
        last, idx = f"v{idx}", idx + 1
    fc.append(f"[{last}]format=yuv420p[vout]")
    wav = os.path.join(d, "mix.wav")
    os.makedirs(OUT, exist_ok=True)
    mp4 = os.path.join(OUT, f"{reel['id']}.mp4")
    sh(["ffmpeg", "-v", "error", "-y"] + inputs + ["-i", wav, "-filter_complex", ";".join(fc), "-map", "[vout]", "-map", f"{idx}:a",
        "-frames:v", str(n), "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-maxrate", "20M", "-bufsize", "40M",
        "-profile:v", "high", "-r", str(FPS), "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", mp4])
    return mp4


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("reel")
    ap.add_argument("--stage", default="all")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--only")
    a = ap.parse_args()
    i = next(k for k, r in enumerate(REELS) if r["id"] == a.reel)
    reel = REELS[i]
    label, label2 = f"MIX.{i + 1:02d}", f"Mix {i + 1:02d}"
    segs, nfx = plan(reel)
    os.makedirs(os.path.join(B, reel["id"]), exist_ok=True)
    json.dump({"segs": segs, "nfx": nfx}, open(os.path.join(B, reel["id"], "plan.json"), "w"), indent=1)
    print(f"{reel['id']}: {len(segs)} effects, {nfx / FPS:.2f} s + end card {(round(TOTAL * FPS) - nfx) / FPS:.2f} s")
    st = a.stage
    if st in ("render", "all"):
        stage_render(reel, segs, label, a.workers, only=[int(x) for x in a.only.split(",")] if a.only else None)
    opack = segs[-1]["pack"]
    if opack == "studio":
        raise SystemExit("end card needs a VIBEFX pack (pink/red/purple) as the last effect")
    if st in ("outro", "all"):
        stage_outro(reel, segs, nfx, label, label2, a.workers)
    if st in ("sound", "all"):
        stage_sound(reel, segs, nfx, opack)
    if st in ("encode", "sound", "all"):
        print("done:", stage_encode(reel, segs, nfx, opack))


if __name__ == "__main__":
    main()
