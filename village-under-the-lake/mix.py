"""The sound of a part: voice, places, effects and music, from cut/NN.py. Used by film.py; `python3 mix.py 01` makes only the sound.

cut/NN.py has LIGHTS = [(second, number)] and def sound(S, E, W): return [ .. ] of
    bed(name, from, to, gain)          a place that goes on under everything (looped, faded at the ends, a little quieter under the voice)
    music(name, from, to, gain, at)    a piece of music, starting `at` seconds into the file
    hit(name, when, gain, pan, cut)    one sound; pan -1..1; cut = its longest length in seconds
    hush(from, to, level)              pull places and music down, for a silence
S(n) and E(n) are the start and end of shot n, W('word', n) is when the n-th `word` is spoken. Every file is brought to the same loudness first, so a gain of 1 is as loud as the voice.
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

HERE, SR, LEAD = os.path.dirname(os.path.abspath(__file__)), 48000, .8
_files = {}


def bed(name, a, b, gain=.3, fade=.6, low=None): return ("bed", name, a, b, gain, fade, low)
def music(name, a, b, gain=.3, at=0, fade=1.5): return ("music", name, a, b, gain, fade, at)
def hit(name, t, gain=.6, pan=0, cut=None, low=None): return ("hit", name, t, gain, pan, cut, low)
def hush(a, b, level=.1): return ("hush", a, b, level)


def decode(path):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()


def load(name):
    if name not in _files:
        if name == "ring":                                        # the bell as the picture shows it: two rings, then a pause, every 2.4 seconds
            x, n = decode(os.path.join(HERE, "sfx", "phone_bell.mp3")), int(2.4 * SR)
            out = np.zeros(n, np.float32)
            for at in (0, .62):
                i, k = int(at * SR), int(.42 * SR)
                part = x[:k].copy()
                out[i:i + k] += part * np.minimum(1, np.arange(k)[::-1] / (.01 * SR))
                tail = x[int(.86 * SR):int(2.0 * SR)]
                tail = tail[:n - i - k]
                out[i + k:i + k + len(tail)] += tail
            x = out
        else:
            x = decode(os.path.join(HERE, "sfx", name + ".mp3"))
        n = int(.05 * SR)
        r = np.sqrt(np.mean(x[:len(x) // n * n].reshape(-1, n) ** 2, axis=1)) + 1e-9
        x *= .1 / np.sqrt(np.mean(r[r > r.max() * .056] ** 2))
        _files[name] = np.clip(x, -1.4, 1.4)
    return _files[name]


def low_pass(x, f):
    return sosfilt(butter(3, f, "low", fs=SR, output="sos"), x, axis=0)


def make(part, plan, cut, to):
    n = int(plan["length"] * SR)
    with open(os.path.join(HERE, "audio", part, "words.json")) as f:
        words = json.load(f)
    S, E = lambda i: plan["shots"][i - 1]["start"], lambda i: plan["shots"][i - 1]["end"]

    def W(word, k=1):
        found = [w["s"] + LEAD for w in words if w["w"].strip(".,?!:;\"“”'").lower() == word.lower()]
        return found[k - 1]
    vo = decode(os.path.join(HERE, "audio", part, "vo.mp3"))
    voice = np.zeros(n, np.float32)
    i = int(LEAD * SR)
    voice[i:i + len(vo)] = vo[:n - i]
    k = int(.05 * SR)
    r = np.sqrt(np.mean(vo[:len(vo) // k * k].reshape(-1, k) ** 2, axis=1))
    voice *= .125 / np.sqrt(np.mean(r[r > r.max() * .1] ** 2))
    # the woman on the telephone whispers: bring her to 4.5 dB under Meera, so that a phone speaker carries her too
    of = {w: np.concatenate([voice[int((q["s"] + LEAD) * SR):int((q["e"] + LEAD) * SR)] for q in words if (q["who"] == "mother") == w] or [np.zeros(1)]) for w in (True, False)}
    if of[True].any():
        lift = np.clip(np.sqrt(np.mean(of[False] ** 2) / np.mean(of[True] ** 2)) * .6, 1, 2.1)
        on = np.zeros(n, np.float32)
        for q in words:
            if q["who"] == "mother":
                on[int((q["s"] + LEAD - .10) * SR):int((q["e"] + LEAD + .16) * SR)] = 1
        voice *= 1 + (lift - 1) * uniform_filter1d(on, int(.08 * SR))
    talk = np.clip(uniform_filter1d(maximum_filter1d(np.abs(voice[::64]), int(.35 * SR / 64)), int(.25 * SR / 64)) / .08, 0, 1)
    talk = np.interp(np.arange(n), np.arange(len(talk)) * 64, talk).astype(np.float32)
    under, hits, still = np.zeros((n, 2), np.float32), np.zeros((n, 2), np.float32), np.ones(n, np.float32)
    end = E(len(plan["shots"]))
    things = list(cut.sound(S, E, W)) + [music("theme", end, plan["length"], .8, 0, .05), hit("low_note", end + .02, .5)]
    for t in things:
        if t[0] in ("bed", "music"):
            kind, name, a, b, gain, fade, extra = t
            x, m = load(name), int((min(b, plan["length"]) - a) * SR)
            start = int((extra or 0) * SR) if kind == "music" else 0
            for ch, off in ((0, 0), (1, int(len(x) * .37) if kind == "bed" else int(.011 * SR))):
                y = np.take(x, np.arange(start + off, start + off + m), mode="wrap") * gain
                f_ = max(1, int(min(fade, (b - a) / 2) * SR))
                env = np.minimum(1, np.minimum(np.arange(m) / f_, (np.arange(m)[::-1] + 1) / f_))
                if kind == "bed" and extra:
                    y = low_pass(y, extra)
                j = int(a * SR)
                under[j:j + m, ch] += (y * env)[:n - j] * (1 - (.45 if kind == "bed" else .5) * talk[j:j + m])
        elif t[0] == "hit":
            _, name, when, gain, pan, longest, lows = t
            x, j = load(name).copy(), int(when * SR)
            if longest:
                x = x[:int(longest * SR)]
                q = min(len(x), int(.02 * SR))
                x[-q:] *= np.linspace(1, 0, q)
            if lows:
                x = low_pass(x, lows)
            if j < 0:
                x, j = x[-j:], 0
            x = x[:n - j]
            hits[j:j + len(x), 0] += x * gain * np.sqrt((1 - pan) / 2) * 1.414
            hits[j:j + len(x), 1] += x * gain * np.sqrt((1 + pan) / 2) * 1.414
        else:
            _, a, b, level = t
            x = np.arange(n) / SR
            still = np.minimum(still, 1 - (1 - level) * np.clip((x - a + .12) / .12, 0, 1) * np.clip((b - x) / .25, 0, 1))
    # a small room around the effects, so that they sit in the picture
    rng = np.random.default_rng(1)
    room = rng.normal(size=(int(1.1 * SR), 2)) * np.exp(-np.arange(int(1.1 * SR)) / SR * 5.5)[:, None]
    wet = np.stack([fftconvolve(low_pass(hits[:, c], 3800), room[:, c])[:n] for c in (0, 1)], 1) / 95
    out = under * still[:, None] + hits + .5 * wet + voice[:, None]
    # look-ahead limiter
    peak = maximum_filter1d(np.abs(out).max(1), int(.006 * SR))
    gain = np.minimum(1, .82 / np.maximum(peak, 1e-6))
    out *= uniform_filter1d(gain, int(.006 * SR))[:, None]
    tail = int(.12 * SR)
    out[-tail:] *= np.linspace(1, 0, tail)[:, None]
    raw = to + ".raw.wav"
    with wave.open(raw, "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=20:linear=true:" + ":".join(f"measured_{k}={m[v]}" for k, v in (("I", "input_i"), ("TP", "input_tp"), ("LRA", "input_lra"), ("thresh", "input_thresh")))
                    + f":offset={m['target_offset']}", "-ar", str(SR), to], check=True)
    os.remove(raw)


if __name__ == "__main__":
    import importlib.util
    part = sys.argv[1]
    spec = importlib.util.spec_from_file_location("cut", os.path.join(HERE, "cut", part + ".py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    with open(os.path.join(HERE, "plan", part + ".json")) as f:
        make(part, json.load(f), module, sys.argv[2] if len(sys.argv) > 2 else os.path.join("/tmp", part + ".wav"))
