"""Premium sound design + mix: processed voice, synthesized ambient pad, layered SFX, -14 LUFS master."""
import os, subprocess, math, json
import numpy as np
from common import V2, ease_out
import plan as P

SR = 48000
LIB = '/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-editor/skills/edit/library/sfx'
MK = os.path.join(V2, 'sfx')
OUT = os.path.join(V2, 'audio')
os.makedirs(OUT, exist_ok=True)
N = int(P.DUR * SR) + SR // 2


def load(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if af:
        cmd += ['-af', af]
    cmd += ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    return a


_cache = {}


def sfx(name):
    if name not in _cache:
        p = os.path.join(MK, name + '.mp3') if name[0].isdigit() else os.path.join(LIB, name + '.wav')
        a = load(p)
        pk = np.max(np.abs(a)) or 1.0
        a = a / pk  # peak-normalise, gains below are relative to full scale
        env = np.sqrt(np.convolve((a ** 2).mean(1), np.ones(480) / 480, 'same'))
        _cache[name] = (a, int(np.argmax(env)))
    return _cache[name]


def db(g):
    return 10 ** (g / 20)


MIX = np.zeros((N, 2), np.float32)


def put(sig, t, gain_db=0.0, pan=0.0, align='start', bus=MIX):
    """Place sig at t seconds. align='peak' lines the loudest point up with t."""
    a = sig
    off = 0
    if isinstance(sig, str):
        a, pk = sfx(sig)
        if align == 'peak':
            off = pk
    i = int(t * SR) - off
    if i < 0:
        a = a[-i:]
        i = 0
    j = min(N, i + len(a))
    if j <= i:
        return
    g = db(gain_db)
    l, r = g * min(1, 1 - pan), g * min(1, 1 + pan)
    bus[i:j, 0] += a[:j - i, 0] * l
    bus[i:j, 1] += a[:j - i, 1] * r


def resample(name, ratio):
    a, pk = sfx(name)
    n = int(len(a) / ratio)
    x = np.linspace(0, len(a) - 1, n)
    return np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in range(2)], 1).astype(np.float32)


# ---------------------------------------------------------------- synthesized elements
def tvec(sec):
    return np.arange(int(sec * SR)) / SR


def stereo(m, width=0.0):
    return np.stack([m, m], 1).astype(np.float32)


def reverb_tail(x, sec=0.9, mix=0.22, seed=1):
    rng = np.random.default_rng(seed)
    n = int(sec * SR)
    ir = rng.standard_normal((n, 2)).astype(np.float32) * np.exp(-np.arange(n) / (sec * SR / 6))[:, None]
    ir /= np.sqrt((ir ** 2).sum(0))
    out = np.zeros((len(x) + n, 2), np.float32)
    out[:len(x)] += x
    for c in range(2):
        cv = np.convolve(x[:, c], ir[:, c])
        out[:len(cv), c] += mix * cv
    return out


def glass_ping(f=1760.0, dec=0.32):
    t = tvec(1.2)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t / dec)
         + 0.45 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / (dec * 0.6))
         + 0.18 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (dec * 0.35)))
    s *= np.minimum(1, t / 0.002)
    return reverb_tail(stereo(s / 1.6), 1.0, 0.35)


def marimba(f):
    t = tvec(0.6)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.16) + 0.25 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / 0.05))
    s *= np.minimum(1, t / 0.001)
    return reverb_tail(stereo(s / 1.3), 0.7, 0.25)


def sub_boom(f0=92, f1=36, sec=0.9):
    t = tvec(sec)
    f = f1 + (f0 - f1) * np.exp(-t / 0.09)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / 0.32) * np.minimum(1, t / 0.004)
    s = np.tanh(1.6 * s) / np.tanh(1.6)
    return stereo(s)


def air_whoosh(sec=0.7, peak=0.45, lo=600, hi=5000, seed=3):
    """Filtered-noise whoosh with a moving band (pans L->R)."""
    rng = np.random.default_rng(seed)
    n = int(sec * SR)
    noise = rng.standard_normal(n).astype(np.float32)
    spec = np.fft.rfft(noise)
    fr = np.fft.rfftfreq(n, 1 / SR)
    band = np.exp(-((np.log(fr + 1) - np.log((lo * hi) ** 0.5)) ** 2) / 0.9)
    s = np.fft.irfft(spec * band, n)
    t = np.arange(n) / SR
    env = np.where(t < peak, (t / peak) ** 2.2, np.exp(-(t - peak) / (0.18)))
    s = s * env
    s /= np.max(np.abs(s)) + 1e-9
    pan = np.clip((t / sec) * 2 - 1, -1, 1) * 0.6
    return np.stack([s * (1 - pan) / 1.3, s * (1 + pan) / 1.3], 1).astype(np.float32)


def pad_bed():
    """Warm, slowly breathing D-major-9 pad, very low under the voice."""
    t = np.arange(N) / SR
    notes = [73.42, 110.0, 146.83, 185.0, 220.0, 329.63, 277.18]
    amps = [0.55, 0.45, 0.35, 0.28, 0.22, 0.12, 0.10]
    L = np.zeros(N, np.float32)
    R = np.zeros(N, np.float32)
    for k, (f, a) in enumerate(zip(notes, amps)):
        lfo = 0.75 + 0.25 * np.sin(2 * np.pi * (0.07 + 0.013 * k) * t + k)
        L += a * lfo * (np.sin(2 * np.pi * f * 0.9985 * t) + 0.3 * np.sin(2 * np.pi * f * 2 * t + 0.3))
        R += a * lfo * (np.sin(2 * np.pi * f * 1.0015 * t + 0.5) + 0.3 * np.sin(2 * np.pi * f * 2 * t + 0.9))
    s = np.stack([L, R], 1)
    s /= np.max(np.abs(s))
    # swell in the abstract scenes, fade in/out
    g = np.full(N, 0.55, np.float32)
    for sc in P.SCENES:
        a, b = sc['t_in'], sc['t_out']
        g += 0.45 * np.clip(np.minimum((t - a + 0.4) / 0.6, (b + 0.3 - t) / 0.5), 0, 1)
    g *= np.clip(t / 1.2, 0, 1) * np.clip((P.DUR + 0.4 - t) / 0.8, 0, 1)
    return (s * g[:, None]).astype(np.float32)


# ---------------------------------------------------------------- voice
def voice():
    raw = os.path.join(V2, 'raw.mp4')
    af = ("highpass=f=85,lowpass=f=16000,equalizer=f=250:t=q:w=1:g=-2.5,equalizer=f=3800:t=q:w=1.2:g=2.5,"
          "equalizer=f=10000:t=q:w=1:g=1.5,deesser=i=0.35,acompressor=threshold=0.09:ratio=3:attack=6:release=90:makeup=2")
    v = load(raw, af)
    out = np.zeros((N, 2), np.float32)
    out[:min(N, len(v))] = v[:N]
    return out


def build():
    V = voice()
    t_ = P
    # ---- intro: UI clicks + pull-out swoosh + sub
    put(sub_boom(80, 32, 1.2), 0.0, -9)
    put(air_whoosh(0.9, 0.55, 300, 3500, seed=11), 0.0, -17)
    for k, tt in enumerate([0.02, 0.06, 0.11, 0.15, 0.21, 0.27]):
        put(resample('2568', 0.9 + 0.08 * k), tt, -23, pan=(-0.4 + 0.16 * k))
    # ---- 3D rings: tick per word, whoosh on fly-through
    for r in P.RINGS:
        for k, (tw, w) in enumerate(r['words']):
            put(resample('3124', 1.0 + 0.1 * k), tw, -21, pan=0.3 - 0.2 * k)
        put('1492', r['fly'] + 0.22, -15, align='peak')
        put(air_whoosh(0.5, 0.32, 900, 7000, seed=7), r['fly'], -19)
    # ---- hero words
    alt = ['166', '1471', '1487']
    for k, h in enumerate(P.HEROES):
        if h['layer'] == 'B':
            put(alt[k % 3], h['t_in'] + 0.06, -14, align='peak', pan=(0.25 if h['anim'] == 'slide' else 0))
            put(sub_boom(70, 34, 0.6), h['t_in'], -19)
        else:
            put('swoosh-up', h['t_in'] + 0.10, -17, align='peak')
            put('2182', h['t_in'] + 0.12, -17, align='peak')
            put(sub_boom(110, 45, 0.4), h['t_in'] + 0.1, -18)
        if h.get('strike'):
            put('1487', h['strike'] + 0.08, -13, align='peak', pan=0.3)
    # ---- small words: a whisper of a tick on the first word
    for s in P.SMALLS:
        put(resample('2568', 1.25), s['words'][0][0], -26)
    # ---- orbits
    for o in P.ORBITS:
        if o['t_in'] > 0.05:
            put('1490', o['t_in'] + 0.25, -17, align='peak')
        put('1485', o['t_out'] + 0.05, -20, align='peak')
    # ---- lens-warp cuts
    for sc in P.SCENES:
        T = sc['t_in']
        put('790', T, -24, align='peak')
        put('reverse-whoosh', T, -17, align='peak')
        put(sub_boom(95, 30, 1.4), T, -6)
        put('2299', T, -12)
        put('2594', T - 0.02, -17)
        put('1489', T + 0.15, -17, align='peak')
        T = sc['t_out']
        put('1714', T, -15, align='peak')
        put('2594', T - 0.02, -19)
        put(sub_boom(85, 32, 0.9), T, -11)
    # ---- price scene
    prev = None
    for k in range(int(6.55 * 30), int(7.44 * 30) + 1):
        tt = k / 30
        p = min(1, max(0, (tt - 6.55) / (7.44 - 6.55)))
        v = int(round(8 + 21 * (1 - ease_out(p))))
        if v != prev and tt < 7.43:
            put(resample('1117', 1.0 + (29 - v) * 0.02), tt, -21)
        prev = v
    put(glass_ping(1760), 7.44, -9)
    put(sub_boom(100, 38, 1.0), 7.44, -11)
    put('2350', 7.50, -18, align='peak')
    put('1471', 6.75, -18, align='peak')
    put('166', 8.45, -18, align='peak')
    for k in range(5):
        put(resample('2568', 1.3 + 0.06 * k), 8.70 + k * 0.18 + 0.12, -25)
    put('pop', 9.60, -16)
    put(glass_ping(2093), 9.86, -11)
    # ---- tools scene
    put('1471', 15.78, -18, align='peak')
    put(sub_boom(80, 34, 0.7), 16.66, -15)
    put('166', 16.72, -14, align='peak')
    for j, f in enumerate([587.3, 659.3, 740.0, 880.0, 987.8, 1174.7]):
        put(marimba(f), 16.76 + j * 0.09, -15, pan=(-0.35 + 0.14 * j))
    tp = sfx('typing')[0]
    put(tp[:int(1.1 * SR)] * np.linspace(1, 0, int(1.1 * SR))[:, None], 15.75, -25)
    put(glass_ping(2349), 17.92, -17)
    # ---- checklist
    put('1490', P.CHECKLIST['t_in'] + 0.22, -17, align='peak')
    for k, (_, tt) in enumerate(P.CHECKLIST['items']):
        put(glass_ping([1568, 1760, 2093][k]), tt + 0.02, -11)
    put('2350', P.CHECKLIST['items'][-1][1] + 0.25, -21, align='peak')
    # ---- CTA button
    put('pop', P.BUTTON['t_in'], -15)
    put(air_whoosh(0.35, 0.25, 1500, 8000, seed=5), P.BUTTON['t_in'] + 0.05, -26)
    put('mouse-click', P.BUTTON['click'] - 0.01, -9)
    put(glass_ping(2637, 0.25), P.BUTTON['click'] + 0.02, -16)
    # ---- finale
    put('1143', 27.36, -8, align='peak')
    put('2350', 27.40, -16, align='peak')
    put(sub_boom(90, 30, 1.4), 27.32, -8)
    put(glass_ping(1760, 0.5), 27.58, -18)

    sfx_bus = MIX.copy()
    bed = pad_bed()
    # duck bed + sfx a touch under the voice
    venv = np.sqrt(np.convolve((V ** 2).mean(1), np.ones(SR // 20) / (SR // 20), 'same'))
    venv = venv / (venv.max() + 1e-9)
    duck = 1 - 0.45 * np.clip(venv * 4, 0, 1)
    bed *= duck[:, None]
    sfx_bus *= (1 - 0.18 * np.clip(venv * 4, 0, 1))[:, None]
    lv, ls_, lb = lufs(V), lufs(sfx_bus), lufs(bed)
    gs = (lv - 9.0) - ls_          # SFX bus sits 9 LU under the voice
    gb = (lv - 20.0) - lb          # ambient bed 20 LU under the voice
    print(f'voice {lv:.1f} LUFS, sfx {ls_:.1f} -> gain {gs:+.1f} dB, bed {lb:.1f} -> gain {gb:+.1f} dB')
    sfx_bus *= db(gs)
    bed *= db(gb)
    mix = V + sfx_bus + bed
    mix = np.tanh(mix * 0.9) / 0.9
    path = os.path.join(OUT, 'premix.wav')
    write_wav(path, mix)
    write_wav(os.path.join(OUT, 'sfx_only.wav'), sfx_bus + bed)
    master(path, os.path.join(OUT, 'master.wav'))


def lufs(a):
    tmp = os.path.join(OUT, '_m.wav')
    write_wav(tmp, a)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    seg = r[r.rfind('Integrated'):]
    return float(seg.split('I:')[1].split('LUFS')[0])


def write_wav(path, a):
    a = np.clip(a, -1, 1)
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', path],
                         stdin=subprocess.PIPE)
    p.stdin.write(a.astype(np.float32).tobytes())
    p.stdin.close()
    p.wait()


def master(src, dst):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    js = json.loads(r[r.rfind('{'):r.rfind('}') + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
          f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true,aresample=48000")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', af, '-c:a', 'pcm_s24le', dst], check=True)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    print(r[r.rfind('Integrated'):][:400])


if __name__ == '__main__':
    build()
