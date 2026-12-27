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
OUT = H + '/mixes'; os.makedirs(OUT, exist_ok=True)

def opener(m, o=0.0):
    m.hit('rattle', o + 0.10, 0.45, maxlen=0.35); m.hit('whoosh', o + 0.36, 0.7); m.hit('punch', o + 0.42, 1.0); m.hit('doorslap', o + 0.40, 0.5); 
    for k, g, r in ((0, 0.62, 1.0), (1, 0.30, 0.90), (2, 0.17, 0.84), (3, 0.09, 0.80)): m.hit('boing', o + 0.95 + 0.8 * k, g, r)   # one twang per swing
def logo(m, o=0.0):
    m.hit('thud1', o + 0.42, 1.0); m.hit('thud2', o + 1.00, 0.95); m.hit('scrape', o + 1.15, 0.30, maxlen=0.6); m.hit('clunk', o + 1.86, 1.0)
    for j in range(13): m.hit('tick', o + 2.55 + 0.055 * j, 0.42, 0.92 + 0.05 * (j * 5 % 7), pan=-0.5 + j / 12)
def robot(m, o=0.0):
    m.hit('fallwhistle', o + 0.38, 0.22); m.hit('plop', o + 0.58, 0.9); m.hit('antenna', o + 0.72, 0.35); m.hit('curious', o + 1.62, 0.33)
    for t, r in ((2.17, 1.0), (2.59, 1.08), (4.60, 1.0), (5.25, 0.94)): m.hit('hop', o + t, 0.55, r)
    m.hit('chain', o + 3.42, 0.95); m.hit('lampbuzz', o + 3.50, 0.30); m.hit('chirp', o + 4.62, 0.42)
def burger(m, o=0.0):
    m.hit('bun', o + 0.42, 0.8); m.hit('lettuce', o + 0.86, 0.75); m.hit('patty', o + 1.28, 1.0); m.hit('cheese', o + 1.66, 0.7)
    for i in range(3): m.hit('veg', o + 2.02 + 0.1 * i, 0.55, 0.95 + 0.08 * i, pan=0.3 * (i - 1))
    for t, r in ((2.46, 1.25), (2.54, 1.35)): m.hit('cheese', o + t, 0.35, r)
    for i in range(5): m.hit('veg', o + 2.66 + 0.05 * i, 0.28, 1.35 + 0.06 * i)
    m.hit('bun', o + 3.22, 1.0, 0.85); m.hit('seeds', o + 3.55, 0.35); m.hit('stab', o + 3.95, 0.7)
if __name__ == '__main__':
    # showcase: 120 BPM, cuts on the beat at 2.5, 5.5 and 9.0 s
    m = Mix(12.5); a = snd('music'); x = int(0.012 * SR); w = np.linspace(0, 1, x)[:, None]
    p1 = a[int(1.0 * SR):int(7.0 * SR) + x].copy(); p2 = a[int(3.0 * SR):int(9.6 * SR)].copy()      # three bars, then bars two to four with the ending
    p1[-x:] *= 1 - w; p2[:x] *= w; m.add(p1, 0, 0.42); m.add(p2, 6.0, 0.42)
    full = [Mix(12.5) for _ in range(4)]; opener(full[0], 0.0); full[1].hit('shimmer', 3.6, 0.10); burger(full[2], 5.5 - 20 / 24); robot(full[3], 9.0 - 60 / 24)
    for x, (p, q) in zip(full, ((0, 2.5), (2.5, 5.5), (5.45, 9.0), (8.95, 12.5))):
        w = np.zeros(m.n, np.float32); i, j = int(p * SR), int(q * SR); w[i:j] = 1; f = int(0.04 * SR); w[max(0, j - f):j] = np.linspace(1, 0, min(f, j)); m.b += x.b * w[:, None] * 0.9
    m.write(OUT + '/showcase.wav', -15)
    m = Mix(5.5); opener(m); m.write(OUT + '/opener.wav')
    m = Mix(5.5); logo(m); m.bed('pad', 0.05, 1.8, 1.0, 1.0); m.write(OUT + '/logo.wav')
    m = Mix(7.0); m.bed('night', 0.07); robot(m); m.write(OUT + '/robot.wav')
    m = Mix(5.5); m.bed('sizzle', 0.06, 1.28, 0.05, 1.2); burger(m); m.write(OUT + '/burger.wav')
    m = Mix(6.0); m.loop('train', 0.5); m.loop('cafeamb', 0.35); m.hit('toot', 0.75, 0.22); m.write(OUT + '/cafe.wav', -18, fade=False)
    m = Mix(6.0); m.bed('air', 0.25); m.bed('pad', 0.5, 0, 0.8, 1.2); m.hit('shimmer', 1.6, 0.25); m.write(OUT + '/perfume.wav', -18)
