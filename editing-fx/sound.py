"""Sound for one Editing FX render: dialogue + the style's sound cues + its music bed, ducked and mastered.

    python3 sound.py --footage walk --style punch-cut     -> out/walk/punch-cut.mp4

Reads build/<footage>/voice.wav, build/<footage>/<style>.cues.json and <style>.video.mp4.
Music beds are synthesized here (numpy only), one recipe per style 'kind', in A minor.
"""
import argparse, json, os, subprocess, wave
import numpy as np

ROOT = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rng = np.random.default_rng(7)


def read_wav(p):
    with wave.open(p) as w:
        n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        raw = w.readframes(n)
    dt = {2: np.int16, 4: np.int32}[sw]
    x = np.frombuffer(raw, dt).astype(np.float32) / np.iinfo(dt).max
    x = x.reshape(-1, ch)
    if ch == 1:
        x = np.repeat(x, 2, 1)
    if sr != SR:
        t = np.arange(int(len(x) * SR / sr)) * sr / SR
        x = np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in range(2)], 1)
    return x


def write_wav(p, x):
    x = np.clip(x, -1, 1)
    with wave.open(p, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def db(g):
    return 10 ** (g / 20)


def lowpass(x, fc, q=0.0):
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    h = 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X * (h[:, None] if x.ndim == 2 else h), n=len(x), axis=0)


def highpass(x, fc):
    return x - lowpass(x, fc)


# ---------- instruments (mono float arrays) ----------
def env(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    t = np.arange(n) / SR
    hold = hold if hold is not None else n / SR
    e = np.where(t < a, t / max(a, 1e-6), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-6)))
    rel = np.clip((t - hold) / max(r, 1e-6), 0, 1)
    return e * (1 - rel)


def note_hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def tone(m, dur, kind="sine", a=0.01, d=0.4, s=0.3, r=0.2, det=0.0):
    n = int((dur + r) * SR)
    t = np.arange(n) / SR
    f = note_hz(m)
    ph = 2 * np.pi * f * t
    if kind == "sine":
        y = np.sin(ph)
    elif kind == "keys":   # electric-piano-ish
        y = np.sin(ph) + 0.35 * np.sin(2 * ph) * np.exp(-t * 3) + 0.15 * np.sin(3 * ph) * np.exp(-t * 6)
    elif kind == "piano":
        y = (np.sin(ph) + 0.5 * np.sin(2 * ph) * np.exp(-t * 2) + 0.25 * np.sin(3 * ph) * np.exp(-t * 4) + 0.1 * np.sin(4.01 * ph) * np.exp(-t * 6))
    elif kind == "saw":
        y = sum(np.sin(k * ph * (1 + det * (k % 2))) / k for k in range(1, 14))
    elif kind == "square":
        y = sum(np.sin(k * ph) / k for k in range(1, 14, 2))
    elif kind == "bell":
        y = np.sin(ph + 1.8 * np.sin(3.5 * ph) * np.exp(-t * 3))
    elif kind == "marimba":
        y = np.sin(ph) * np.exp(-t * 6) + 0.3 * np.sin(4 * ph) * np.exp(-t * 18)
    else:
        y = np.sin(ph)
    return y * env(n, a, d, s, r, dur)


def pluck(m, dur=0.6, bright=0.5):
    f = note_hz(m)
    p = max(2, int(SR / f))
    n = int(dur * SR)
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.994 + 0.005 * bright)
    return out * env(n, 0.001, dur, 0, 0.05)


def kick(dur=0.35, f0=150, f1=45, click=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
    y[:200] += click * rng.uniform(-1, 1, 200) * np.linspace(1, 0, 200)
    return y


def s808(m, dur=0.6):
    n = int(dur * SR); t = np.arange(n) / SR
    f = note_hz(m) * (1 + 1.5 * np.exp(-t * 40))
    y = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 2.5)
    return y


def snare(dur=0.25, tone_mix=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = highpass(rng.uniform(-1, 1, n), 1500) * np.exp(-t * 22)
    return nz + tone_mix * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)


def clap(dur=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    nz = highpass(rng.uniform(-1, 1, n), 1000)
    e = np.exp(-t * 25) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 60) * (t > 0.012) + 0.5 * np.exp(-np.maximum(t - 0.024, 0) * 60) * (t > 0.024)
    return nz * e


def hat(dur=0.06, open_=False):
    n = int((0.3 if open_ else dur) * SR); t = np.arange(n) / SR
    return highpass(rng.uniform(-1, 1, n), 7000) * np.exp(-t * (8 if open_ else 70))


def shaker(dur=0.09):
    n = int(dur * SR); t = np.arange(n) / SR
    return highpass(rng.uniform(-1, 1, n), 4000) * np.sin(np.pi * t / dur) ** 2


def add(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    x = x[: len(buf) - i] if x.ndim == 1 else x[: len(buf) - i]
    if x.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        buf[i:i + len(x), 0] += x * g * l * 1.414
        buf[i:i + len(x), 1] += x * g * r * 1.414
    else:
        buf[i:i + len(x)] += x * g


# A minor progressions (midi roots + chord tones)
PROG = {
    "dark": [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],        # Am F C G
    "warm": [[53, 57, 60, 64], [57, 60, 64, 67], [50, 53, 57, 60], [52, 55, 59, 62]],  # Fmaj7 Am7 Dm7 Em7
    "lift": [[57, 60, 64], [55, 59, 62], [53, 57, 60], [55, 59, 62]],        # Am G F G
}


def music(kind, bpm, dur):
    n = int(dur * SR) + SR
    b = np.zeros((n, 2))
    beat = 60 / bpm
    bars = int(dur / (beat * 4)) + 2
    prog = PROG["warm"] if kind in ("lofi", "tape", "minimal", "piano", "pluck") else PROG["lift"] if kind in ("bouncy",) else PROG["dark"]
    for bar in range(bars):
        t0 = bar * beat * 4
        ch = prog[bar % len(prog)]
        if kind in ("pulse", "synthwave", "synth", "trap", "drone"):
            # pads
            pk = "saw" if kind in ("synthwave", "synth") else "sine"
            for m in ch:
                x = tone(m, beat * 4, pk, a=0.25 if kind != "trap" else 0.05, d=2, s=0.8, r=0.4, det=0.004)
                if pk == "saw":
                    x = lowpass(x, 1400 if kind == "synthwave" else 900)
                add(b, x, t0, 0.08 if kind != "drone" else 0.1, pan=(m % 3 - 1) * 0.4)
        if kind == "drone":
            x = tone(ch[0] - 24, beat * 4, "saw", a=1.0, d=3, s=0.9, r=1.0, det=0.003)
            add(b, lowpass(x, 300), t0, 0.12)
            sh = tone(ch[2] + 24, beat * 4, "sine", a=1.5, d=3, s=0.7, r=1.0)
            add(b, sh, t0, 0.03, pan=0.5)
        for k in range(4):
            tb = t0 + k * beat
            if kind in ("pulse", "synthwave", "synth", "bouncy"):
                add(b, kick(), tb, 0.55)
                add(b, hat(), tb + beat / 2, 0.12, pan=0.3)
            if kind in ("synthwave",) and k in (1, 3):
                add(b, snare(0.35), tb, 0.3)
            if kind == "bouncy":
                if k in (1, 3):
                    add(b, clap(), tb, 0.3)
                add(b, tone(ch[k % 3] - 12, beat * 0.45, "marimba", a=0.002, d=0.3, s=0, r=0.1), tb, 0.35)
                add(b, tone(ch[(k + 1) % 3] + 12, beat * 0.3, "marimba", a=0.002, d=0.2, s=0, r=0.1), tb + beat * 0.5, 0.2, pan=0.4)
            if kind in ("pulse", "synth"):
                add(b, lowpass(tone(ch[0] - 24, beat * 0.45, "saw", a=0.003, d=0.15, s=0.3, r=0.05), 500), tb + beat / 2, 0.25)
            if kind == "synth":
                for s16 in range(4):
                    add(b, lowpass(tone(ch[(k + s16) % 3] + 12, beat / 4 * 0.8, "saw", a=0.002, d=0.08, s=0.1, r=0.04), 1800), tb + s16 * beat / 4, 0.05, pan=(s16 % 2 - 0.5))
            if kind == "synthwave":
                for s8 in range(2):
                    add(b, lowpass(tone(ch[(k * 2 + s8) % 3] + 12, beat / 2 * 0.8, "square", a=0.003, d=0.2, s=0.2, r=0.05), 2500), tb + s8 * beat / 2, 0.06, pan=0.3)
                add(b, lowpass(tone(ch[0] - 24, beat * 0.9, "saw", a=0.005, d=0.3, s=0.6, r=0.05), 400), tb, 0.22)
            if kind == "trap":
                if k in (0,) or (k == 2 and bar % 2):
                    add(b, s808(ch[0] - 24, beat * 1.5), tb, 0.5)
                    add(b, kick(0.2, 180, 60, 0.4), tb, 0.35)
                if k == 2:
                    add(b, clap(), tb, 0.35); add(b, snare(0.2), tb, 0.2)
                for s16 in range(4 if k != 3 else 8):
                    add(b, hat(0.03), tb + s16 * beat / (4 if k != 3 else 8), 0.1, pan=0.25)
                if k == 0:
                    add(b, tone(ch[2] + 12, beat * 1.5, "bell", a=0.002, d=0.8, s=0, r=0.2), tb, 0.07, pan=-0.3)
            if kind in ("lofi", "tape"):
                if k in (0, 2):
                    add(b, lowpass(kick(0.3, 110, 45, 0.1), 2000), tb + (0.03 if k == 2 else 0), 0.45)
                if k in (1, 3):
                    add(b, lowpass(snare(0.2, 0.5), 4000), tb + 0.02, 0.22)
                add(b, lowpass(hat(), 6000), tb + beat / 2 + 0.03, 0.07, pan=0.3)
            if kind == "pluck":
                add(b, shaker(), tb + beat / 2, 0.08, pan=0.4)
                if k in (0, 2):
                    add(b, lowpass(kick(0.25, 120, 50, 0.05), 1500), tb, 0.3)
                for s8 in range(2):
                    m = ch[(k * 2 + s8) % len(ch)] + 12
                    add(b, pluck(m, 0.5), tb + s8 * beat / 2, 0.22, pan=(s8 - 0.5) * 0.6)
            if kind == "minimal":
                if k % 2 == 0:
                    add(b, tone(ch[(k // 2) % len(ch)] + 12, beat * 1.2, "bell", a=0.002, d=0.6, s=0, r=0.3), tb, 0.05, pan=0.3)
                add(b, lowpass(kick(0.25, 90, 45, 0.0), 800), tb, 0.25 if k % 2 == 0 else 0)
            if kind == "piano":
                if k == 0:
                    for m in ch:
                        add(b, tone(m, beat * 3.5, "piano", a=0.003, d=1.5, s=0.2, r=0.6), tb + 0.01 * (m % 4), 0.07)
                add(b, tone(ch[(k + 1) % len(ch)] + 12, beat * 0.9, "piano", a=0.003, d=0.7, s=0.1, r=0.4), tb + beat / 2, 0.06, pan=0.3)
        if kind in ("lofi", "tape", "minimal"):
            for m in ch:
                add(b, lowpass(tone(m, beat * 4, "keys", a=0.02, d=1.6, s=0.35, r=0.3), 2500), t0, 0.07, pan=(m % 3 - 1) * 0.3)
            add(b, tone(ch[0] - 24, beat * 4, "sine", a=0.02, d=1.5, s=0.5, r=0.2), t0, 0.18 if kind != "minimal" else 0.1)
        if kind == "pluck":
            add(b, tone(ch[0] - 24, beat * 4, "sine", a=0.02, d=1, s=0.5, r=0.2), t0, 0.15)
    b = b[: int(dur * SR)]
    if kind == "tape":  # wow and flutter
        t = np.arange(len(b)) / SR
        warp = t + 0.0025 * np.sin(2 * np.pi * 0.5 * t) + 0.0006 * np.sin(2 * np.pi * 6 * t)
        b = np.stack([np.interp(warp * SR, np.arange(len(b)), b[:, c]) for c in range(2)], 1)
    if kind in ("lofi", "tape"):
        b = lowpass(b, 5000)
        crackle = np.zeros(len(b)); idx = rng.integers(0, len(b), int(len(b) / SR * 25)); crackle[idx] = rng.uniform(-0.3, 0.3, len(idx))
        b += np.repeat(lowpass(crackle, 4000)[:, None], 2, 1) * 0.6
    # fade in / out
    fi, fo = int(0.3 * SR), int(0.8 * SR)
    b[:fi] *= np.linspace(0, 1, fi)[:, None]; b[-fo:] *= np.linspace(1, 0, fo)[:, None]
    pk = np.abs(b).max() or 1
    return b / pk


def synth_cue(name):
    if name == "buzz":  # neon flicker
        n = int(0.45 * SR); t = np.arange(n) / SR
        y = sum(np.sin(2 * np.pi * 120 * k * t) / k for k in range(1, 12))
        gate = (rng.uniform(0, 1, int(n / 600) + 1) > 0.35).repeat(600)[:n]
        y = y * gate * np.exp(-t * 3) * 0.5
        return np.repeat(y[:, None], 2, 1)
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--footage", default="walk")
    ap.add_argument("--style", required=True)
    a = ap.parse_args()
    job = os.path.join(ROOT, "build", a.footage)
    meta = json.load(open(os.path.join(job, f"{a.style}.cues.json")))
    dur = meta["dur"]
    n = int(dur * SR)
    voice = read_wav(os.path.join(job, "voice.wav"))[:n]
    mix = np.zeros((n, 2))
    mix[: len(voice)] += voice
    # duck music under the voice
    vm = np.abs(voice).mean(1)
    k = int(0.06 * SR)
    venv = np.convolve(vm, np.ones(k) / k, mode="same")
    venv = np.pad(venv, (0, n - len(venv)))
    duck = 1 - 0.55 * np.clip(venv / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(int(0.15 * SR)) / int(0.15 * SR), mode="same")
    m = meta.get("music")
    if m:
        bed = music(m["kind"], m["bpm"], dur)
        mix += bed[:n] * db(m.get("gain", -24) + 6) * duck[:, None]
    sfx_dir = os.path.join(ROOT, "assets", "sfx")
    cache = {}
    for c in meta["cues"]:
        s = c["s"]
        if s not in cache:
            p = os.path.join(sfx_dir, s + ".wav")
            cache[s] = read_wav(p) if os.path.exists(p) else synth_cue(s)
        x = cache[s]
        if x is None:
            print("  missing cue", s); continue
        add(mix, x, max(0, c["t"]), db(c.get("g", -6)))
    out_dir = os.path.join(ROOT, "out", a.footage)
    os.makedirs(out_dir, exist_ok=True)
    wav = os.path.join(job, f"{a.style}.mix.wav")
    write_wav(wav, mix / max(1.0, np.abs(mix).max() / 0.98))
    out = os.path.join(out_dir, f"{a.style}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(job, f"{a.style}.video.mp4"), "-i", wav,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", "48000",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], check=True)
    print(f"  {a.style}: {out}")


if __name__ == "__main__":
    main()
