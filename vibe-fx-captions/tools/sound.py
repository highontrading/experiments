"""Music bed + transition SFX + voiceover mix for a reel. Everything synthesized (numpy/scipy).

    python3 tools/sound.py <reel-id>      -> build/audio/<id>.wav (48 kHz stereo, loudness-normalised)

One music preset per background (tempo, chords, instruments). The bed ducks under the voice.
A whoosh + soft hit lands on every style change; a riser and a pop on the call to action.
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 48000
rng = np.random.default_rng(11)


def hz(n):  # midi -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def tt(d):
    return np.arange(int(d * SR)) / SR


def adsr(d, a=0.01, r=0.2, curve=None):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    if curve: e = e * np.exp(-t * curve)
    rel = np.clip((d - t) / max(r, 1e-4), 0, 1)
    return e * rel


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output="sos"), x)


def noise(d):
    return rng.standard_normal(int(d * SR))


def saw(f, d, detune=0.0):
    t = tt(d); ph = (t * f * (1 + detune)) % 1.0
    return 2 * ph - 1


def tri(f, d):
    t = tt(d); ph = (t * f) % 1.0
    return 4 * np.abs(ph - 0.5) - 1


def sine(f, d, ph=0):
    return np.sin(2 * np.pi * f * tt(d) + ph)


class Bus:
    def __init__(self, n): self.x = np.zeros((n, 2))
    def put(self, sig, t, g=1.0, pan=0.0):
        i = int(t * SR)
        if i >= len(self.x) or len(sig) == 0 or i + len(sig) <= 0: return
        if i < 0: sig = sig[-i:]; i = 0
        sig = sig[:len(self.x) - i] * g
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        self.x[i:i + len(sig), 0] += sig * l; self.x[i:i + len(sig), 1] += sig * r


def mixl(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[:len(x)] += x
    return out


# ---------------------------------------------------------------- voices --
def kick(deep=1.0):
    d = 0.45; t = tt(d)
    f = 45 + 110 * deep * np.exp(-t * 28)
    return mixl(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7), 0.2 * filt(noise(0.01), "highpass", 3000))


def snare(tone=200):
    d = 0.25
    return 0.6 * filt(noise(d), "bandpass", [1200, 7000]) * adsr(d, 0.001, 0.05, 18) + 0.4 * sine(tone, d) * adsr(d, 0.001, 0.05, 30)


def clap():
    d = 0.3; x = filt(noise(d), "bandpass", [900, 4000])
    e = np.zeros(len(x))
    for k in range(3):
        o = int(k * 0.011 * SR); e[o:] += np.exp(-np.arange(len(e) - o) / SR * 60)
    return x * e * 0.5 + x * adsr(d, 0.001, 0.1, 14) * 0.5


def hat(open_=False):
    d = 0.3 if open_ else 0.06
    return filt(noise(d), "highpass", 7000) * adsr(d, 0.001, 0.02, 9 if open_ else 60)


def shaker():
    d = 0.09
    return filt(noise(d), "bandpass", [4000, 11000]) * np.sin(np.pi * tt(d) / d) ** 2


def pad(notes, d, bright=1400, kind="saw"):
    x = np.zeros(int(d * SR))
    for n in notes:
        for dt in (-0.004, 0.0, 0.005):
            x += (saw(hz(n), d, dt) if kind == "saw" else tri(hz(n), d))
    x = filt(x / (3 * len(notes)), "lowpass", bright)
    return x * adsr(d, min(0.6, d / 3), min(0.8, d / 3))


def rhodes(n, d):
    f = hz(n); t = tt(d)
    x = sine(f, d) + 0.25 * sine(2 * f, d) * np.exp(-t * 3) + 0.08 * sine(7 * f, d) * np.exp(-t * 12)
    return x * adsr(d, 0.005, 0.3, 1.4) * (1 + 0.12 * np.sin(2 * np.pi * 4.5 * t))


def pluck(n, d=0.5, curve=7, partial=2.0):
    f = hz(n)
    return (sine(f, d) + 0.35 * sine(f * partial, d) * np.exp(-tt(d) * curve * 1.5)) * adsr(d, 0.003, 0.08, curve)


def bell(n, d=1.2):
    f = hz(n); t = tt(d)
    mod = 2.4 * np.exp(-t * 4) * np.sin(2 * np.pi * f * 3.5 * t)
    return np.sin(2 * np.pi * f * t + mod) * adsr(d, 0.002, 0.3, 3.2)


def bass(n, d, kind="sine", glide_from=None):
    t = tt(d); f0 = hz(n)
    f = f0 if glide_from is None else hz(glide_from) + (f0 - hz(glide_from)) * np.minimum(1, t / 0.08)
    ph = 2 * np.pi * np.cumsum(np.full(len(t), f) if np.isscalar(f) else f) / SR
    x = np.sin(ph)
    if kind == "808": x = np.tanh(1.8 * x)
    if kind == "saw": x = filt(2 * ((ph / (2 * np.pi)) % 1) - 1, "lowpass", 500)
    return x * adsr(d, 0.005, 0.06)


def crackle(d):
    x = np.zeros(int(d * SR)); k = rng.integers(0, len(x), int(d * 40))
    x[k] = rng.uniform(-1, 1, len(k))
    return filt(x, "bandpass", [1500, 8000]) * 0.6 + filt(noise(d), "lowpass", 300) * 0.02


def whoosh(d=0.45, up=True):
    x = noise(d); t = tt(d)
    lo = np.linspace(400, 2600, len(t)) if up else np.linspace(2600, 400, len(t))
    out = np.zeros(len(x)); blk = 1024
    for i in range(0, len(x), blk):
        f = lo[i]; out[i:i + blk] = filt(x[i:i + blk], "bandpass", [f * 0.6, f * 1.6])
    return out * np.sin(np.pi * t / d) ** 1.5


def thump():
    d = 0.3; t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 30)) / SR) * np.exp(-t * 14)


def tick():
    return filt(noise(0.03), "bandpass", [2500, 6000]) * adsr(0.03, 0.001, 0.01, 90)


def riser(d=1.4):
    t = tt(d); x = noise(d)
    out = np.zeros(len(x)); blk = 1024
    for i in range(0, len(x), blk):
        f = 300 + 5000 * (i / len(x)) ** 2; out[i:i + blk] = filt(x[i:i + blk], "bandpass", [f * 0.7, f * 1.4])
    return out * (t / d) ** 2


def pop():
    d = 0.12; t = tt(d)
    return np.sin(2 * np.pi * np.cumsum(500 + 900 * np.exp(-t * 40)) / SR) * np.exp(-t * 30)


# ---------------------------------------------------------------- presets --
P = {
    "violet": dict(bpm=116, chords=[[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bassk="saw",
                   drums="four", lead="arp", padb=1800),
    "living-room": dict(bpm=80, chords=[[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]],
                        bassk="sine", drums="lofi", lead="rhodes", padb=900),
    "chair-studio": dict(bpm=94, chords=[[48, 55, 62, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 57]],
                         bassk="sine", drums="minimal", lead="marimba", padb=1100),
    "blush-pink": dict(bpm=100, chords=[[50, 54, 57, 61], [47, 50, 54, 57], [43, 47, 50, 54], [45, 49, 52, 57]],
                       bassk="sine", drums="pop", lead="bell", padb=1500),
    "rouge-red": dict(bpm=88, chords=[[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]],
                      bassk="808", drums="trap", lead="strings", padb=1000),
}


def music(bg, dur):
    p = P[bg]; beat = 60 / p["bpm"]; bar = beat * 4
    n = int(dur * SR) + SR
    bed, drm = Bus(n), Bus(n)
    nb = int(dur / bar) + 2
    for b in range(nb):
        t0 = b * bar; ch = p["chords"][b % 4]
        # pad / strings
        kind = "tri" if p["lead"] in ("rhodes", "marimba") else "saw"
        bed.put(pad(ch, bar + 0.4, p["padb"], kind), t0, 0.22 if p["lead"] != "strings" else 0.3)
        root = ch[0] - 12
        # bass
        if p["bassk"] == "808":
            bed.put(bass(root - 12, beat * 1.5, "808"), t0, 0.5); bed.put(bass(root - 12, beat * 1.0, "808", root - 7), t0 + beat * 2.5, 0.42)
        else:
            for k in (0, 1.5, 2, 3) if bg != "living-room" else (0, 2.5):
                bed.put(bass(root, beat * 0.9, p["bassk"]), t0 + k * beat, 0.36)
        # lead / keys
        if p["lead"] == "arp":
            seq = ch + [ch[1] + 12]
            for k in range(16): bed.put(pluck(seq[k % 4] + 12, 0.28, 10), t0 + k * beat / 4, 0.11, pan=0.3 * np.sin(k))
        elif p["lead"] == "rhodes":
            for k, off in enumerate((0, 1.5, 2.75)):
                for nn in ch: bed.put(rhodes(nn + 12, beat * 1.4), t0 + off * beat + 0.012 * k, 0.07)
        elif p["lead"] == "marimba":
            pat = [0, 2, 1, 3, 2, 1, 3, 0]
            for k in range(8): bed.put(pluck(ch[pat[k] % len(ch)] + 12, 0.5, 9, 4.0), t0 + k * beat / 2, 0.12, pan=-0.3 + 0.6 * (k % 2))
        elif p["lead"] == "bell":
            for k, off in enumerate((0, 0.75, 1.5, 2.5, 3.0)): bed.put(bell(ch[k % len(ch)] + 24, 1.0), t0 + off * beat, 0.07, pan=0.4 * np.sin(k * 2))
        elif p["lead"] == "strings":
            bed.put(pad([x + 12 for x in ch], bar, 2200, "saw"), t0, 0.08)
            bed.put(pluck(ch[-1] + 24, 0.8, 4), t0 + beat * 3.5, 0.06)
        # drums
        d = p["drums"]
        for k in range(4):
            tb = t0 + k * beat
            if d == "four":
                drm.put(kick(), tb, 0.55); drm.put(hat(), tb + beat / 2, 0.16)
                if k % 2: drm.put(clap(), tb, 0.25)
            elif d == "lofi":
                if k in (0, 2): drm.put(kick(0.6), tb + (0.03 if k == 2 else 0), 0.42)
                if k in (1, 3): drm.put(snare(180), tb + 0.02, 0.22)
                for s in (0, 0.58): drm.put(hat(), tb + s * beat, 0.07)
            elif d == "minimal":
                if k == 0: drm.put(kick(0.5), tb, 0.38)
                if k == 2: drm.put(kick(0.4), tb + beat / 2, 0.25)
                for s in range(4): drm.put(shaker(), tb + s * beat / 4, 0.06 if s % 2 else 0.1)
            elif d == "pop":
                if k in (0, 2): drm.put(kick(0.7), tb, 0.45)
                if k in (1, 3): drm.put(clap(), tb, 0.24)
                drm.put(hat(), tb + beat / 2, 0.1)
            elif d == "trap":
                if k == 0 or (k == 2 and b % 2): drm.put(kick(1.2), tb, 0.5)
                if k == 2: drm.put(clap(), tb, 0.3)
                for s in range(4 if k == 3 else 2): drm.put(hat(), tb + s * beat / (4 if k == 3 else 2), 0.08)
    if bg == "living-room":
        bed.put(np.tile(crackle(2.0), int(dur / 2) + 2), 0, 0.5)
    x = bed.x + drm.x
    return x[:int(dur * SR)]


def main(rid):
    reel = json.load(open(f"{ROOT}/build/reels/{rid}.json"))
    bg, dur = reel["bg"], reel["dur"]
    n = int(dur * SR)
    m = music(bg, dur)
    # duck under the voice
    env = np.array(reel["env"]); fps = reel["envFps"]
    e = np.interp(np.arange(n) / SR, np.arange(len(env)) / fps, env)
    e = np.convolve(e, np.ones(int(0.12 * SR)) / int(0.12 * SR), "same")
    m *= (1 - 0.5 * np.clip(e * 1.6, 0, 1))[:, None]
    fade = np.ones(n); fl = int(0.9 * SR); fade[-fl:] = np.linspace(1, 0, fl)
    m *= fade[:, None] * 0.28
    fx = Bus(n)
    for k, s in enumerate(reel["segments"]):
        if k: fx.put(whoosh(0.42), s["t0"] - 0.24, 0.16, pan=0.4 if k % 2 else -0.4)
        fx.put(thump(), s["t0"], 0.22 if k else 0.3); fx.put(tick(), s["t0"] + 0.02, 0.1)
    c = reel["cta"]
    fx.put(riser(1.3), c["t0"] - 1.3, 0.12); fx.put(thump(), c["t0"], 0.32)
    kw = next((w for w in c["words"] if w["w"].lower().startswith("typograph")), None)
    if kw:
        fx.put(pop(), kw["t0"] - c["t0"] + c["t0"] - 0.05, 0.25)
        sent = kw["t0"] + 1.0 + 10 / 14
        fx.put(pop(), sent, 0.2); fx.put(bell(84, 0.8), sent + 0.05, 0.09)
    # voice
    vo = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{ROOT}/build/audio/{rid}_vo.wav", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                        capture_output=True, check=True).stdout
    vo = np.frombuffer(vo, np.float32)[:n]
    v = np.zeros((n, 2)); v[:len(vo), 0] = vo; v[:len(vo), 1] = vo
    mix = v * 1.0 + m + fx.x[:n]
    mix = np.tanh(mix * 0.95) / 0.95
    tmp = f"{ROOT}/build/audio/{rid}_raw.wav"
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", tmp], input=pcm, check=True)
    out = f"{ROOT}/build/audio/{rid}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", str(SR), out], check=True)
    os.remove(tmp)
    print(out)


if __name__ == "__main__":
    for rid in sys.argv[1:]:
        main(rid)
