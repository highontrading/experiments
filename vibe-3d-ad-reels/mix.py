"""Soundtrack of a reel: voiceover (spread by the gaps), music bed that steps back under it, UI sounds and the films' own effects.
usage: python3 mix.py 1 silent.mp4 out.mp4"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); os.chdir(D); sys.path.insert(0, D); from timing import R, total
SR, BPM = 48000, {"bed": 120, "bed_30": 110, "bed_classy": 100}
MU = {4: ("bed", 0, 1.0, 2), 5: ("bed_classy", 0, 1.08, -2), 6: ("bed_30", 0, 1.06, -1), 7: ("bed_classy", 0, 1.04, 1), 1: ("bed_30", 0, 1.04, 2), 2: ("bed", 4, .98, -3), 3: ("bed", 0, 1.0, 0)}      # bed, first bar, tempo, semitones


def rd(f, af=None, pre=()):
    r = subprocess.run(["ffmpeg", "-v", "error", *pre, "-i", f, *(["-af", af] if af else []), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()


def wr(f, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", f], input=x.astype(np.float32).tobytes(), check=True)


def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", e, re.M)[-1]), float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", e, re.M)[-1])


def bed(n, T):
    name, b0, tempo, semi = MU[n]; b = rd(f"music/{name}.mp3"); bar = 240 / BPM[name]; nb = int(len(b) / SR / bar - .35) if name == "bed_30" else int(round(len(b) / SR / bar)); lap = nb - nb % 2; need = int(np.ceil(T * tempo / bar)) + 1; xf = int(.012 * SR); o = np.zeros((int((need + 1) * bar * SR), 2), np.float32)
    for j in range(need):
        a = int(round(([0, 1, 2, 3, 4, 5, 6, 3][j % 8] if name == "bed_classy" else (b0 + j) % lap) * bar * SR)); L = int(round(bar * SR)); s = b[a:a + L + xf].copy(); f = np.linspace(0, 1, xf)[:, None]
        if j: s[:xf] *= f
        if len(s) > L: s[L:] *= f[::-1][:len(s) - L]
        p = int(round(j * bar * SR)); o[p:p + len(s)] += s
    t = tempfile.mkdtemp(); wr(t + "/b.wav", o); o = rd(t + "/b.wav", f"rubberband=tempo={tempo}:pitch={2 ** (semi / 12):.6f}:transients=mixed:pitchq=quality") if tempo != 1 or semi else o
    o = o[: int(T * SR)]; return o * (.125 / np.sqrt((o ** 2).mean()))


def main():
    n, vid, out = int(sys.argv[1]), sys.argv[2], sys.argv[3]; T = total(n); N = int(T * SR); r = R[str(n)]; tm = tempfile.mkdtemp()
    v = rd(f"vo/{n}.mp3", "highpass=f=75,equalizer=f=3400:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=110:makeup=1.5"); vo = np.zeros((N + SR, 2), np.float32); cut = [0] + [g[0] for g in r["gaps"]] + [len(v) / SR]; off = r["lead"]
    for i in range(len(cut) - 1):
        if i: off += r["gaps"][i - 1][1]
        s = v[int(cut[i] * SR):int(cut[i + 1] * SR)].copy(); k = int(.012 * SR); lv = np.abs(s[:k]).max() if i else 0
        if lv > .03: print(f"  cut at {cut[i]} is not silent ({lv:.3f})")
        s[:k] *= np.linspace(0, 1, k)[:, None]; s[-k:] *= np.linspace(1, 0, k)[:, None]; p = int((cut[i] + off) * SR); vo[p:p + len(s)] += s[: len(vo) - p]
    vo = vo[:N]; vo *= .115 / np.sqrt((vo[np.abs(vo).max(1) > .01] ** 2).mean()); fx = np.zeros((N + 3 * SR, 2), np.float32); snd = {}
    for name, at, db, pan, *film in json.load(open(f"build/sfx{n}.json")):
        if at > T - .2: continue
        i = int(max(0, at) * SR)
        if film:      # a film effect: from, length; peaks levelled, faded at both ends
            st, du = film; x = snd.setdefault(name, rd(f"fx/{name[3:]}.mp3")); y = x[int((st + max(0, -at)) * SR):][: int(du * SR)].copy(); y *= .8 / np.abs(x).max() * 10 ** (db / 20); k = min(int(.006 * SR), len(y) // 4); q = min(int(.35 * SR), len(y) // 2); y[:k] *= np.linspace(0, 1, k)[:, None]; y[-q:] *= np.linspace(1, 0, q)[:, None] ** 1.5
        else: x = snd.setdefault(name, rd(f"sfx/{name}.wav")); a = (np.clip(pan, -1, 1) + 1) * np.pi / 4; y = x * np.array([np.cos(a), np.sin(a)]) * 1.414 * 10 ** (db / 20)
        fx[i:i + len(y)] += y[: len(fx) - i]
    fx = fx[:N]; h = 480; e = np.abs(vo).max(1); ev = np.array([e[i:i + h].max() for i in range(0, N, h)]); lv, du = 0, []
    for q in ev: lv = max(min(1, q / .08), lv - .022); du.append(lv)      # opens again over about half a second
    k = np.ones(9) / 9; du = np.convolve(np.pad(du, 4, "edge"), k, "valid"); d = np.interp(np.arange(N), np.arange(len(du)) * h, du)[:, None]; t = np.arange(N)[:, None] / SR
    b = bed(n, T); b = np.pad(b, ((0, N - len(b)), (0, 0))); b *= (.56 - .385 * d) * np.clip(t / .05, 0, 1) * np.clip((T - t) / 1.3, 0, 1) ** 1.2
    m = vo + b + fx * (1 - .25 * d) * .85; wr(tm + "/m.wav", m); i, _ = lufs(tm + "/m.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", tm + "/m.wav", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-maxrate", "11M", "-bufsize", "22M", "-pix_fmt", "yuv420p", "-af", f"volume={-14 - i:.2f}dB,alimiter=limit=0.82:level=false:attack=3:release=90", "-c:a", "aac", "-b:a", "256k", "-t", str(T), "-movflags", "+faststart", out], check=True)
    q = d[:, 0] > .5; rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); a, p = lufs(out); print(f"reel {n}: {T} s, {a:.1f} LUFS, peak {p:.1f}, voice over music {rms(vo[q]) - rms(b[q]):.1f} dB, {len(json.load(open(f'build/sfx{n}.json')))} sounds")


main()
