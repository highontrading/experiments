"""Place each effect so its loudest moment lands exactly on the action, then mix to stereo 48 kHz."""
import numpy as np, subprocess, os, sys, wave
H = os.path.dirname(os.path.abspath(__file__)); L = H + '/layers'; SR = 48000
def load(k):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{L}/{k}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
_c = {}
def snd(k):
    if k not in _c: a = load(k); _c[k] = a / (np.abs(a).max() + 1e-6)
    return _c[k]
def env(a, w=240): return np.convolve(np.abs(a).mean(1), np.ones(w) / w, 'same')
def hit_point(a):
    """First moment the sound reaches 45% of its peak level: the audible impact."""
    e = env(a); return int(np.argmax(e > 0.45 * e.max()))
def rate(a, r):
    n = int(len(a) / r); x = np.arange(n) * r; i = np.arange(len(a)); return np.stack([np.interp(x, i, a[:, c]) for c in (0, 1)], 1).astype(np.float32)
class Mix:
    def __init__(s, dur): s.n = int(dur * SR); s.b = np.zeros((s.n, 2), np.float32)
    def add(s, a, at, g, pan=0.0):
        i = int(at * SR); j0 = max(0, -i); i = max(0, i); m = min(len(a) - j0, s.n - i)
        if m > 0: s.b[i:i + m] += a[j0:j0 + m] * g * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
    def hit(s, k, t, g, r=1.0, pan=0.0, maxlen=None):
        a = snd(k); a = rate(a, r) if r != 1 else a; h = hit_point(a); st = max(0, h - int(0.12 * SR)); a = a[st:].copy(); h -= st
        if maxlen: m = min(len(a), int(maxlen * SR)); a = a[:m]; f = min(m, int(0.08 * SR)); a[-f:] *= np.linspace(1, 0, f)[:, None]
        s.add(a, t - h / SR, g, pan)
    def bed(s, k, g, at=0.0, fin=0.3, fout=0.6, dur=None):
        a = snd(k); m = min(len(a), int((dur or 99) * SR), s.n - int(at * SR)); a = a[:m].copy(); f, o = int(fin * SR), int(fout * SR)
        a[:f] *= np.linspace(0, 1, f)[:, None]; a[-o:] *= np.linspace(1, 0, o)[:, None]; s.add(a, at, g)
    def loop(s, k, g, xf=0.4):
        """Fold the tail of a steady sound over its head so the end runs straight into the start."""
        a = snd(k); off = int(0.15 * SR); x = min(int(xf * SR), len(a) - off - s.n); a = a[off:off + s.n + x].copy(); w = np.linspace(0, 1, x)[:, None]
        h = a[:s.n].copy(); h[:x] = h[:x] * np.sqrt(w) + a[s.n:s.n + x] * np.sqrt(1 - w); s.b += h * g
    def write(s, p, lufs=-16, fade=True):
        b = s.b; b = np.tanh(b * 0.9) if np.abs(b).max() > 1 else b
        if fade: f = int(0.25 * SR); b[-f:] *= np.linspace(1, 0, f)[:, None]
        raw = p[:-4] + '_raw.wav'
        with wave.open(raw, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(b / max(1, np.abs(b).max() * 1.02), -1, 1) * 32767).astype('<i2').tobytes())
        import json, re
        m = subprocess.run(['ffmpeg', '-i', raw, '-af', f'loudnorm=I={lufs}:TP=-1.5:LRA=14:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
        j = json.loads(m[m.rindex('{'):]); g = min(lufs - float(j['input_i']), -1.2 - float(j['input_tp']))
        lim = lufs - float(j['input_i'])      # one fixed gain (never pumps); a limiter catches the few peaks above -1.5 dB
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={min(lim, g + 6)}dB,alimiter=limit=0.82:level=disabled:attack=1:release=60', p], check=True); os.remove(raw)
        print(os.path.basename(p), 'gain', round(min(lim, g + 6), 1))
