"""Re-record single sentences of a voiceover and splice them in (word timings and the gaps in reels.json move along). Run once per change."""
import base64, json, os, re, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); SR = 44100
exec(open(f"{D}/vo.py").read().split("S = {")[0])
P = {1: ("I", "folder.", "I packed over seven hundred and fifty effects into one folder."), 2: ("Eighty-seven", "videos.", "Over seven hundred and fifty effects, made for talking videos."), 3: ("Eighty-seven", "chat.", "Over seven hundred and fifty effects. One chat.")}
rd = lambda f: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
R = json.load(open(f"{D}/reels.json"))
for n, (a, b, tx) in P.items():
    W = json.load(open(f"{D}/vo/{n}.json")); names = [w[0] for w in W]
    if a not in names[:1] + names[1:] or "seven" in names: continue
    i = names.index(a); j = i + names[i:].index(b); f = f"{D}/build/p{n}.mp3"
    d = json.loads(subprocess.run(["curl", "-sS", "-m", "120", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128", "-H", "Content-Type: application/json", "-H", "xi-api-key: proxy-injected", "-d", json.dumps({"text": tx, "model_id": MODEL, "voice_settings": {"stability": .45, "similarity_boost": .8, "speed": 1.06}})], capture_output=True, text=True).stdout)
    open(f, "wb").write(base64.b64decode(d["audio_base64"])); al = d["alignment"]; N, w = [], ""
    for c, s, e in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
        if c.isspace():
            if w: N.append([w, t0, t1])
            w = ""
        else:
            if not w: t0 = s
            w += c; t1 = e
    x, y = rd(f"{D}/vo/{n}.mp3"), rd(f); c0 = 0 if i == 0 else (W[i - 1][2] + W[i][1]) / 2; c1 = (W[j][2] + W[j + 1][1]) / 2; pre = 0 if i == 0 else W[i][1] - c0; post = c1 - W[j][2]
    y0 = max(0, N[0][1] - pre); y1 = min(len(y) / SR, N[-1][2] + post); seg = y[int(y0 * SR):int(y1 * SR)].copy(); old = x[int(W[i][1] * SR):int(W[j][2] * SR)]; lv = lambda q: np.sqrt((q[np.abs(q) > .02] ** 2).mean()); g = lv(old) / lv(seg); k = int(.008 * SR); seg *= g; seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
    z = np.concatenate([x[:int(c0 * SR)], seg, x[int(c1 * SR):]]); dl = len(seg) / SR - (c1 - c0); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", f"{D}/vo/{n}.mp3"], input=z.astype(np.float32).tobytes(), check=True)
    W = W[:i] + [[q[0], round(q[1] - y0 + c0, 3), round(q[2] - y0 + c0, 3)] for q in N] + [[q[0], round(q[1] + dl, 3), round(q[2] + dl, 3)] for q in W[j + 1:]]; json.dump(W, open(f"{D}/vo/{n}.json", "w")); R[str(n)]["gaps"] = [[round(q + (dl if q >= W[i][1] + .5 else 0), 3), v] for q, v in R[str(n)]["gaps"]]
    print(n, f"moved by {dl:+.2f} s, level x{g:.2f}", " ".join(f"{q[0]}@{q[1]:.2f}" for q in W[max(0, i - 2):i + len(N) + 3]), R[str(n)]["gaps"])
json.dump(R, open(f"{D}/reels.json", "w"), indent=1)
