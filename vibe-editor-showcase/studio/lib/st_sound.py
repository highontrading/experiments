"""Sound for a style: its music bed + sound effects, mixed under the voice and mastered to -14 LUFS.

style.json:
  "music": {"prompt": "instrumental ... no vocals", "db": -19, "duck": 0.55, "start": 0.0}
           generated once with ElevenLabs Music (40 s) and cached in studio/cache/music/<style>.mp3
  "sfx":   {"name": {"prompt": "single camera shutter click, close, dry", "dur": 0.8}, ...}
           generated once with ElevenLabs sound effects, cached in studio/cache/sfx/<style>/<name>.mp3

styles/<id>/sound.py defines   def cues(mx, S, kit, syn):   and adds sounds with
  mx.add(kit("shutter"), t, db, pan)          a generated sound effect (numpy stereo-safe mono array)
  mx.add(kit("pv-whoosh"), t, db)             the old premium kit in sounds/pv-*.wav also works
  mx.add(syn.mallet(syn.note(74)), t, db)     synthesised tones (see syn.* below), all mono float32 at SR
  kit("x", rate=1.2, rev=True, hp=300, lp=8000, maxlen=0.4)  simple variations
S is the story dict (S["M"] moments, S["words"], S["T"], S["D"], S["cuts"]).

usage: python3 studio/lib/st_sound.py <style_id> <out.wav> [--offset I --total T]   (offset: comparison intro)
"""
import argparse
import importlib.util
import json
import os
import subprocess
import sys
import time
import urllib.request

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

WS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
STUDIO = os.path.join(WS, "studio")


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


_prev = sys.modules.get("sound")
_TS = _load("sound", os.path.join(WS, "tools", "sound.py"))
syn = _load("sound5", os.path.join(WS, "v5", "sound5.py"))  # mallet felt thock harmonica crystal key click switch shutter bubble servo glide penta norm
if _prev is not None:
    sys.modules["sound"] = _prev
else:
    del sys.modules["sound"]
SR, room_ir, master = _TS.SR, _TS.room_ir, _TS.master

syn.note = lambda m: 440.0 * 2 ** ((m - 69) / 12)
syn.SR = SR


def _decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def _el(url, body, out, tries=6):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    for k in range(tries):
        req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST",
                                     headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = r.read()
            open(out, "wb").write(data)
            return out
        except urllib.error.HTTPError as e:
            msg = e.read()[:300]
            if e.code in (429, 500, 502, 503) and k < tries - 1:
                time.sleep(8 * (k + 1))
                continue
            raise RuntimeError(f"ElevenLabs {e.code}: {msg}")
        except Exception:
            if k < tries - 1:
                time.sleep(8 * (k + 1))
                continue
            raise


def music_path(style_id, cfg):
    p = os.path.join(STUDIO, "cache", "music", f"{style_id}.mp3")
    if not os.path.exists(p):
        m = cfg["music"]
        _el("https://api.elevenlabs.io/v1/music", {"prompt": m["prompt"], "music_length_ms": int(m.get("length", 40) * 1000)}, p)
    return p


class Kit:
    def __init__(self, style_id, cfg):
        self.style, self.cfg, self.cache = style_id, cfg, {}

    def path(self, name):
        if name.startswith("pv-"):
            return os.path.join(WS, "sounds", name + ".wav")
        p = os.path.join(STUDIO, "cache", "sfx", self.style, name + ".mp3")
        if not os.path.exists(p):
            spec = self.cfg.get("sfx", {}).get(name)
            if not spec:
                raise KeyError(f"sound {name!r} is not in style.json sfx")
            body = {"text": spec["prompt"], "prompt_influence": spec.get("influence", 0.6)}
            if spec.get("dur"):
                body["duration_seconds"] = max(0.5, min(22, float(spec["dur"])))
            _el("https://api.elevenlabs.io/v1/sound-generation", body, p)
        return p

    def __call__(self, name, rate=1.0, rev=False, hp=None, lp=None, maxlen=None, fade=0.01):
        key = (name, rate, rev, hp, lp, maxlen)
        if key in self.cache:
            return self.cache[key]
        x = _decode(self.path(name))
        # trim leading silence so the hit lands on its time
        nz = np.flatnonzero(np.abs(x) > 0.02 * (np.abs(x).max() + 1e-9))
        if len(nz):
            x = x[max(0, nz[0] - int(0.004 * SR)):]
        if rate != 1.0:
            x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x).astype(np.float32)
        if rev:
            x = x[::-1].copy()
        if hp:
            x = sosfilt(butter(2, hp, "hp", fs=SR, output="sos"), x).astype(np.float32)
        if lp:
            x = sosfilt(butter(2, lp, "lp", fs=SR, output="sos"), x).astype(np.float32)
        if maxlen:
            x = x[: int(maxlen * SR)]
        f = int(fade * SR)
        if f and len(x) > 2 * f:
            x[-f:] *= np.linspace(1, 0, f)
        x = (x / (np.abs(x).max() + 1e-9)).astype(np.float32)
        self.cache[key] = x
        return x


class Mix:
    """mx.add(sound, t, db, pan): t is reel time; the comparison offset is applied for you."""
    def __init__(self, total, offset=0.0):
        self.x = np.zeros((int((total + 2) * SR), 2), np.float32)
        self.off = offset

    def add(self, s, at, db=-20.0, pan=0.0):
        if s is None:
            return
        s = np.asarray(s, np.float32)
        g = 10 ** (db / 20)
        Lg, Rg = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        i = int(max(0, at + self.off) * SR)
        j = min(len(self.x), i + len(s))
        if j > i:
            if s.ndim == 2:
                self.x[i:j] += s[: j - i] * g
            else:
                self.x[i:j, 0] += s[: j - i] * g * Lg
                self.x[i:j, 1] += s[: j - i] * g * Rg

    def add_abs(self, s, at, db=-20.0, pan=0.0):
        """absolute time (comparison intro/outro cues)."""
        o, self.off = self.off, 0.0
        self.add(s, at, db, pan)
        self.off = o


def load_cues(style_id):
    p = os.path.join(STUDIO, "styles", style_id, "sound.py")
    spec = importlib.util.spec_from_file_location(f"cues_{style_id}", p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.cues


def render(style_id, out, offset=0.0, total=None, extra=None):
    """extra(mx, kit, syn): additional absolute-time cues (comparison intro/outro)."""
    cfg = json.load(open(os.path.join(STUDIO, "styles", style_id, "style.json")))
    S = json.load(open(os.path.join(STUDIO, "build", style_id, "story.json")))
    total = total or S["T"] + offset
    n = int(total * SR)
    kit = Kit(style_id, cfg)
    mx = Mix(total, offset)
    load_cues(style_id)(mx, S, kit, syn)
    if extra:
        extra(mx, kit, syn)
    sx = mx.x[:n]
    wet = fftconvolve(sx, room_ir(float(cfg.get("room", 0.8))), axes=0)[:n].astype(np.float32)
    sx = sx + float(cfg.get("wet", 0.14)) * wet
    v, _ = sf.read(os.path.join(WS, "v2build", S["job"], "voice.wav"), dtype="float32", always_2d=True)
    voice = np.zeros((n, 2), np.float32)
    i0 = int(offset * SR)
    m = min(len(v), n - i0)
    voice[i0: i0 + m] = v[:m]
    env = np.convolve(np.abs(voice).max(1), np.ones(int(0.12 * SR)) / int(0.12 * SR), "same")
    venv = np.clip(env / 0.07, 0, 1)
    mix = voice + sx * (1 - 0.25 * venv)[:, None]
    if cfg.get("music"):
        mu = _decode_st(music_path(style_id, cfg))
        mc = cfg["music"]
        st = int(float(mc.get("start", 0.0)) * SR)
        mu = mu[st: st + n]
        bed = np.zeros((n, 2), np.float32)
        bed[: len(mu)] = mu
        duck = np.convolve(1 - float(mc.get("duck", 0.5)) * venv, np.ones(int(0.2 * SR)) / int(0.2 * SR), "same")
        t = np.arange(n) / SR
        fade = np.clip(t / 0.25, 0, 1) * np.clip((total - 0.1 - t) / 1.2, 0, 1)
        bed *= (10 ** (float(mc.get("db", -19)) / 20) * duck * fade)[:, None]
        mix = mix + bed
    mix *= np.clip((total - 0.03 - np.arange(n) / SR) / 0.5, 0, 1)[:, None]
    master(mix.astype(np.float32), out)
    print(f"sound {style_id}: {total:.2f}s -> {out}")


def _decode_st(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    return x / (np.abs(x).max() + 1e-9) * 0.9


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("style")
    ap.add_argument("out")
    ap.add_argument("--offset", type=float, default=0.0)
    ap.add_argument("--total", type=float, default=0.0)
    a = ap.parse_args()
    render(a.style, a.out, a.offset, a.total or None)
