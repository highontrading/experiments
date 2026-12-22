"""One clip per effect for the library page: the effect alone on studio footage, 720x1280, with only its own UI sounds.

usage: python3 tools/library.py [effect ...]      -> out/library/clips/<effect>.mp4 + posters/<effect>.jpg + effects.json
Effects used in the ten grid videos keep their settings from there; the first 18 pieces reuse their solid-colour clip (out/clips).
"""
import collections, glob, json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
SR, FPS, W, H = 48000, 30, 720, 1280
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..")); os.chdir(ROOT)
OUT = "out/library"; SFX = "web/assets/sfx"
UI = json.loads(re.sub(r'([{,]\s*)(\w+):', r'\1"\2":', re.search(r"const UI = (\{.*?\});", open("tools/grid.js").read(), re.S)[1]))
LK = lambda clip, wall=None, flip=False, **k: {"clip": clip, **({"wall": wall} if wall else {}), **({"flip": True} if flip else {}), **k}
# pieces that only appear in the earlier edits, set on the newer footage
EXTRA = {
    "cam-punch": (LK("cobalt"), 4.6, {"beats": [[.5, 1.14, 1.0], [2.5, 1.14, 1.0]], "drift": .02}),
    "card-orbit": (LK("crimson"), 3.8, {"theme": "dark", "kicker": "YOUR STACK", "title": "automated."}),
    "chat-thread": (LK("white", "#DCE7F6", mix=.94), 3.5, {"incoming": "Can it run my inbox?", "outgoing": "Already did. 214 replies sent.", "theme": "light"}),
    "line-chart-behind": (LK("emerald"), 3.6, {"theme": "dark", "behind": True}),
    "panel-captions": (LK("crimson"), 3.4, {"words": ["Why", "waste", "hours", "on", "work"], "beat": .52, "behind": True}),
    "ring-metric": (LK("lilac"), 3.2, {"value": "4.2", "unit": "h", "pct": .7, "label": "saved every day", "theme": "light", "accent": "2F6BFF", "y": 230, "r": 165}),
    "schedule-card": (LK("coral", "#1C1430", True, mix=.94), 3.5, {"theme": "dark"}),
    "versus-bars": (LK("white"), 2.8, {"big": "But", "them": "Competitor's", "you": "Yours"}),
    "word-roller": (LK("white", "#F1E7CF", mix=.94), 2.8, {"lead": "does anyone understand its", "words": ["value", "difference", "advantage", "uniqueness"]}),
}


def rd(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)


def sound(cues, T, f):
    fx = np.zeros((int((T + 3) * SR), 2), np.float32)
    for n, at, db, pan in cues:
        x = rd(f"{SFX}/{n}.wav"); i = int(max(0, at) * SR); a = (np.clip(pan, -1, 1) + 1) * np.pi / 4; g = 10 ** (db / 20) * 1.414
        y = x[: len(fx) - i] * np.array([np.cos(a), np.sin(a)]) * g; fx[i:i + len(y)] += y
    fx = fx[: int(T * SR)]; fx = fx * np.clip((T - np.arange(len(fx)) / SR) / .2, 0, 1)[:, None]; pk = np.abs(fx).max()
    if pk > 0: fx = fx * (.5 / pk)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", f], input=fx.astype(np.float32).tobytes(), check=True)


def finish(name, vin, cues, T, still, wav):
    sound(cues, T, wav); o = f"{OUT}/clips/{name}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *vin, "-i", wav, "-map", "0:v", "-map", "1:a", "-vf", f"scale={W}:{H}:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-t", f"{T:.3f}", "-movflags", "+faststart", o], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{still:.2f}", "-i", o, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "5", f"{OUT}/posters/{name}.jpg"], check=True)
    print(f"{name}: {T:.1f} s, {len(cues)} sounds, {os.path.getsize(o) / 1e6:.2f} MB", flush=True)


def picks():
    """for every effect, the use of it on the least-shown look"""
    use = collections.defaultdict(list); n = collections.Counter(); out = {}
    for p in sorted(glob.glob("grids/[0-9]*.json")):
        for t in json.load(open(p))["tiles"]:
            for i in t["items"]: use[i["effect"]].append((t, i))
    for e in sorted(use, key=lambda e: (len(use[e]), e)):
        t, i = min(use[e], key=lambda u: n[u[0]["look"]["clip"]]); n[t["look"]["clip"]] += 1; L = i["t1"] - i["t0"]; c = t.get("cut", 99)
        s = (t.get("s", 0) + i["t0"]) if i["t0"] < c else t.get("s2", 0) + i["t0"] - c
        nf = len(glob.glob(f"footage/m/{t['look']['clip']}/src/*.jpg")) or 390
        out[e] = {"look": t["look"], "s": round(min(max(0, s - .25), nf / FPS - L - .7), 3), "len": L, "params": i["params"], **({"sfx": i["sfx"]} if "sfx" in i else {})}
    for e, (lk, L, pr) in EXTRA.items(): out[e] = {"look": lk, "s": 1.0, "len": L, "params": pr}
    return out


def main():
    only = sys.argv[1:]; [os.makedirs(f"{OUT}/{d}", exist_ok=True) for d in ("clips", "posters")]; tmp = tempfile.mkdtemp(prefix="mfx-lib-")
    cat, bun = json.load(open("web/catalog.json")), json.load(open("bundle.json"))
    P = picks(); todo = [e for e in P if (e in only if only else not os.path.exists(f"{OUT}/posters/{e}.jpg"))]; todo.sort(key=lambda e: P[e]["len"])
    pool = ThreadPoolExecutor(2)
    for it in bun["items"]:
        e = it["effect"]
        if (only and e not in only) or (not only and os.path.exists(f"{OUT}/posters/{e}.jpg")): continue
        T = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=duration", "-select_streams", "v", "-of", "csv=p=0", f"out/clips/{e}.mp4"], capture_output=True, text=True).stdout); L = T - bun["lead"] - bun["tail"]; D = cat[e]["dur"]; cues = []
        for n, a, db, pan in cat[e]["sfx"]:
            n = n if n.startswith("mfxu-") else UI.get(n[4:])
            if n: cues.append((n, bun["lead"] + a + (L - D if a > D - .8 else 0), db, pan or 0))
        pool.submit(finish, e, ["-i", f"out/clips/{e}.mp4"], cues, T, T * .62, f"{tmp}/{e}.wav").result()
    for g in range(0, len(todo), 4):
        G = todo[g:g + 4]; T = max(P[e]["len"] for e in G) + .55
        show = {"T": T, "frame": {"gap": 0, "margin": (1080 - 2 * W) // 2}, "tiles": [{"look": P[e]["look"], "s": P[e]["s"], "items": [{"effect": e, "t0": .25, "t1": .25 + P[e]["len"], "params": P[e]["params"], **({"sfx": P[e]["sfx"]} if "sfx" in P[e] else {})}]} for e in G]}
        while len(show["tiles"]) < 4: show["tiles"].append({**show["tiles"][0], "items": []})
        js, raw = f"{tmp}/{g}.json", f"{tmp}/r{g}"; json.dump(show, open(js, "w"))
        r = subprocess.run(["node", "tools/grid.js", js, f"{tmp}/{g}.mp4", "--raw", raw], capture_output=True, text=True); print((r.stdout + r.stderr).strip(), flush=True)
        if r.returncode: print("FAILED", G, flush=True)
        cues = json.load(open(f"{tmp}/{g}.cues.json"))
        for k, e in enumerate(G):
            t = P[e]["len"] + .55; finish(e, ["-framerate", str(FPS), "-i", f"{raw}/t{k}/%05d.jpg"], [c[:4] for c in cues if c[4] == k], t, .25 + P[e]["len"] * .62, f"{tmp}/{e}.wav")
        subprocess.run(["rm", "-rf", raw])
    print("LIBRARY DONE", len(glob.glob(f"{OUT}/clips/*.mp4")), flush=True)


main()
