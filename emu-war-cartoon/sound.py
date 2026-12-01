"""Music + every sound effect, synthesised in NumPy, then mixed under the ElevenLabs VO.

The ElevenLabs account had ~50 credits left after the narration, so the music
and SFX are generated here in code: a 1930s oom-pah march (tuba, banjo, clarinet,
snare) with mood sections, plus cartoon SFX timed from the shot list.
"""
import numpy as np, subprocess, os, wave
from scipy.signal import butter, sosfilt
import timeline as TL
from shots import SHOTS

SR = 44100
N = int(TL.DUR * SR)
HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(1932)


def tt(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.005, d=0.2, sus=0.0, r=0.05):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (sus + (1 - sus) * np.exp(-np.maximum(0, t - a) / max(d, 1e-4)))
    tail = int(r * SR)
    if tail and n > tail:
        e[-tail:] *= np.linspace(1, 0, tail)
    return e


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], btype="band", output="sos")
    return sosfilt(sos, x)


def lp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), btype="high", output="sos"), x)


def add(buf, sig, t, gain=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    if i < 0:
        sig = sig[-i:]
        i = 0
        j = min(len(buf), len(sig))
    buf[i:j] += sig[:j - i] * gain


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ----------------------------------------------------------------- instruments
def tuba(f, d):
    t = tt(d)
    ph = 2 * np.pi * f * t
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.1 * np.sin(4 * ph)
    return lp(s * env(len(t), 0.02, d * 0.5, 0.3, 0.05), 900) * 0.5


def pluck(f, d, bright=0.5):
    """Karplus-Strong banjo/piano pluck."""
    n = int(d * SR)
    p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * (0.996 if bright > 0.4 else 0.99)
    return out * 0.5


_pluck_cache = {}


def pluck_c(m, d):
    k = (m, round(d, 2))
    if k not in _pluck_cache:
        _pluck_cache[k] = pluck(midi(m), d)
    return _pluck_cache[k]


def clarinet(f, d, vib=5.5):
    t = tt(d)
    fm = f * (1 + 0.006 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t * 4))
    ph = 2 * np.pi * np.cumsum(fm) / SR
    s = np.sin(ph) + 0.45 * np.sin(3 * ph) + 0.22 * np.sin(5 * ph) + 0.1 * np.sin(7 * ph)
    return lp(s * env(len(t), 0.03, d, 0.7, 0.06), 3500) * 0.22


def brass(f0, f1, d, wah=True):
    """buzzy trombone with optional wah (sad trombone)."""
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
    s = np.tanh(saw * 2.0)
    if wah:
        cut = 400 + 1600 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t - 1.5))
        out = np.zeros_like(s)
        # cheap time-varying lowpass: blend two filters
        a = lp(s, 500)
        b = lp(s, 2200)
        m = (cut - 400) / 1600
        out = a * (1 - m) + b * m
    else:
        out = lp(s, 2400)
    return out * env(len(t), 0.03, d, 0.8, 0.08) * 0.28


def snare(d=0.12, g=1.0):
    n = int(d * SR)
    s = rng.uniform(-1, 1, n)
    return hp(s, 1500) * env(n, 0.001, d * 0.35) * 0.35 * g


def woodblock(f=900, d=0.08):
    t = tt(d)
    return np.sin(2 * np.pi * f * t) * env(len(t), 0.001, 0.025) * 0.5


def thump(f=60, d=0.25, g=1.0):
    t = tt(d)
    fr = f * (1 + 1.5 * np.exp(-t * 30))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(t), 0.002, d * 0.4) * g


def whoosh(d=0.4, up=True, g=1.0):
    n = int(d * SR)
    s = rng.normal(0, 1, n)
    t = np.linspace(0, 1, n)
    out = np.zeros(n)
    # sweep: blend of bands
    bands = [bp(s, 300, 900), bp(s, 900, 2500), bp(s, 2500, 6000)]
    w = t if up else 1 - t
    out = bands[0] * (1 - w) + bands[1] * (1 - abs(w - 0.5) * 2) + bands[2] * w
    e = np.sin(np.pi * t) ** 1.5
    return out * e * 0.5 * g


def gun_burst(d=1.15, rate=13):
    out = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        sh = hp(rng.normal(0, 1, int(0.07 * SR)), 200) * env(int(0.07 * SR), 0.001, 0.018)
        tk = k / rate + rng.uniform(0, 0.008)
        add(out, sh * 0.7, tk)
        add(out, thump(90, 0.08, 0.7), tk)
    return lp(out, 7000)


def clank(g=1.0):
    t = tt(0.6)
    s = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dc) for f, dc in ((523, 9), (1307, 12), (2113, 16), (3277, 20)))
    return (s * 0.25 + hp(rng.normal(0, 1, len(t)), 2000) * np.exp(-t * 60) * 0.5) * g


def boing(d=0.7, f=180, g=1.0):
    t = tt(d)
    fr = f * (1 + 0.6 * np.exp(-t * 4) * np.sin(2 * np.pi * 9 * t)) * (1 + 0.8 * np.exp(-t * 10))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * env(len(t), 0.002, d * 0.5) * 0.45 * g


def slide_whistle(f0, f1, d, g=1.0):
    t = tt(d)
    f = f0 + (f1 - f0) * (0.5 - 0.5 * np.cos(np.pi * t / d))
    f = f * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.02, d, 0.8, 0.05) * 0.3 * g


def ding(f=1760, d=1.0, g=1.0):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 4) * 0.3 * g


def kazoo_laugh(t0, buf, g=1.0):
    for k, m in enumerate((67, 65, 67, 64, 62)):
        add(buf, brass(midi(m), midi(m - 1), 0.12, wah=False) * 2.2, t0 + k * 0.15, g)


def drumroll(d, g=1.0):
    out = np.zeros(int(d * SR))
    t = 0
    while t < d:
        add(out, snare(0.05, 0.6 + 0.6 * t / d), t)
        t += 0.032
    return out * g


def cymbal(d=1.6, g=1.0):
    n = int(d * SR)
    return hp(rng.normal(0, 1, n), 4000) * np.exp(-np.arange(n) / SR * 2.5) * 0.3 * g


def engine(d, g=1.0):
    t = tt(d)
    f = 28 + 3 * np.sin(2 * np.pi * 0.7 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sign(np.sin(ph)) * 0.6 + rng.normal(0, 0.3, len(t))
    return lp(s, 400) * 0.25 * g


def chalk_squeak(g=1.0):
    t = tt(0.06)
    return bp(rng.normal(0, 1, len(t)), 2500, 5000) * env(len(t), 0.003, 0.03) * 0.5 * g


def rustle(d, g=1.0):
    n = int(d * SR)
    s = bp(rng.normal(0, 1, n), 1500, 6000)
    am = 0.5 + 0.5 * np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 7))
    return s * am * env(n, 0.05, d, 0.6, 0.1) * 0.25 * g


# ----------------------------------------------------------------- music
BPM = 132
BEAT = 60 / BPM
# F major progression (I I V7 V7 I IV V7 I)
PROG = [(53, (65, 69, 72)), (53, (65, 69, 72)), (48, (64, 67, 70)), (48, (64, 67, 70)),
        (53, (65, 69, 72)), (58, (65, 70, 74)), (48, (64, 67, 70)), (53, (65, 69, 72))]
MELODY = [  # (beat offset in 2-bar phrase, midi, beats)
    [(0, 72, 1), (1, 77, 0.5), (1.5, 76, 0.5), (2, 74, 1), (3, 72, 1), (4, 69, 1.5), (5.5, 70, 0.5), (6, 72, 2)],
    [(0, 76, 1), (1, 74, 0.5), (1.5, 72, 0.5), (2, 70, 1), (3, 67, 1), (4, 72, 1), (5, 70, 1), (6, 69, 2)],
    [(0, 69, 0.5), (0.5, 72, 0.5), (1, 77, 1), (2, 76, 0.5), (2.5, 74, 0.5), (3, 72, 1), (4, 74, 1), (5, 70, 1), (6, 77, 2)],
]

# mood sections on the final timeline
MEDAL_T = TL.vo_to_final(55.62)   # "won"
_SEC = [(0.0, 2.4, "silent"), (2.4, 8.85, "tense"), (8.85, 27.7, "march"), (27.7, 28.4, "silent"),
        (28.4, 35.7, "march"), (35.7, 37.95, "chase"), (37.95, 39.75, "march"), (39.75, 41.3, "sad"),
        (41.3, 42.35, "march"), (42.35, 43.85, "chase"), (43.85, 49.35, "tense"), (49.35, 54.4, "march"),
        (54.4, 56.21, "silent"), (56.21, 60.0, "fanfare")]
SECTIONS = [(TL.remap(a), TL.remap(b), m) for a, b, m in _SEC]


def mood(t):
    for a, b, m in SECTIONS:
        if a <= t < b:
            return m
    return "silent"


def music():
    out = np.zeros(N)
    nbeats = int(TL.DUR / BEAT) + 1
    for b in range(nbeats):
        t = b * BEAT
        m = mood(t + 0.01)
        if m == "silent":
            continue
        bar = b // 4
        chord = PROG[bar % 8]
        root, triad = chord
        beat = b % 4
        if m in ("march", "chase", "fanfare"):
            if beat in (0, 2):
                add(out, tuba(midi(root - 12 + (7 if beat == 2 else 0)), BEAT * 0.9), t, 0.9)
            else:
                for n in triad:
                    add(out, pluck_c(n - 12, BEAT * 0.8), t, 0.35)
            add(out, woodblock(1200 if beat % 2 else 900), t + BEAT / 2, 0.25)
            if m == "chase":
                add(out, snare(0.08, 0.7), t)
                add(out, snare(0.08, 0.5), t + BEAT / 2)
        elif m == "tense":  # pizzicato tiptoe
            add(out, pluck_c(root - 12 + (0, 7, 12, 7)[beat], BEAT * 0.5), t, 0.7)
            if beat == 3:
                add(out, woodblock(700), t + BEAT / 2, 0.3)
        elif m == "sad":
            pass
    # melody on 2-bar phrases during march/fanfare
    phrase = 8 * BEAT
    for p in range(int(TL.DUR / phrase) + 1):
        tp = p * phrase
        mel = MELODY[p % len(MELODY)]
        for off, n, ln in mel:
            t = tp + off * BEAT
            mm = mood(t + 0.01)
            if mm in ("march", "fanfare", "chase"):
                add(out, clarinet(midi(n), ln * BEAT * 0.92), t, 0.9 if mm != "chase" else 1.1)
    # sad trombone over the retreat
    for k, (m0, d) in enumerate(((58, 0.42), (57, 0.42), (56, 0.42), (55, 1.0))):
        add(out, brass(midi(m0), midi(m0 - (0.6 if k == 3 else 0.2)), d), TL.remap(39.85) + k * 0.42, 1.0)
    # victory fanfare
    for k, (n, d) in enumerate(((65, 0.18), (69, 0.18), (72, 0.18), (77, 0.9))):
        add(out, brass(midi(n), midi(n), d, wah=False), MEDAL_T + k * 0.18, 1.2)
    # end sting: ta-daa
    add(out, brass(midi(72), midi(72), 0.16, wah=False), 59.0, 1.2)
    add(out, brass(midi(77), midi(77), 0.8, wah=False), 59.2, 1.3)
    add(out, cymbal(0.9, 0.7), 59.2)
    # old-record band-limit
    return lp(hp(out, 110), 6500)


# ----------------------------------------------------------------- sfx
def sfx():
    out = np.zeros(N)
    st = {s["name"]: s["start"] for s in SHOTS}
    # whip-zoom whooshes at every shot boundary
    for s in SHOTS[1:]:
        add(out, whoosh(0.42, up=(s["trans"] == "zoom"), g=0.8), s["start"] - 0.21)
    # S1 gunfire, jam, spring
    add(out, gun_burst(1.15), 0.0, 0.9)
    add(out, clank(1.0), 1.15)
    add(out, boing(0.8, 160), 1.2, 0.9)
    add(out, slide_whistle(1400, 500, 0.5, 0.5), 1.3)
    # S2 emus' low drumming boom
    for k in range(4):
        add(out, thump(70, 0.35, 0.5), st["s02_stare"] + 0.3 + k * 0.32)
    add(out, ding(2200, 0.4, 0.3), st["s02_stare"] + 1.2)  # blink
    # S3 gulp
    add(out, slide_whistle(500, 260, 0.25, 0.6), st["s03_sweat"] + 1.45)
    add(out, woodblock(500, 0.1), st["s03_sweat"] + 0.55, 0.6)
    # S4 pin plink + calendar slam
    add(out, ding(2600, 0.5, 0.4), st["s04_map"] + 0.5)
    add(out, thump(80, 0.3, 0.9), st["s04_map"] + 1.33)
    add(out, snare(0.15, 0.8), st["s04_map"] + 1.33)
    # S5 marching feet
    t = st["s05_horde"]
    while t < st["s06_eat"]:
        add(out, thump(55 + rng.uniform(-5, 5), 0.12, 0.35), t)
        t += 0.17
    # S6 pecking + crunch
    for k in range(13):
        add(out, woodblock(1300 + 200 * (k % 2), 0.05), st["s06_eat"] + 0.1 + k * 0.16, 0.45)
    add(out, rustle(1.4, 0.6), st["s06_eat"] + 0.3)
    # S7 phone ring + gulp of the hat
    for k in range(6):
        add(out, ding(1400 + (k % 2) * 300, 0.12, 0.5), st["s07_phone"] + k * 0.06)
    add(out, slide_whistle(600, 250, 0.3, 0.6), st["s07_phone"] + 2.0)
    # S8 pop in + glint
    add(out, boing(0.3, 300, 0.7), st["s08_major"] + 0.1)
    add(out, whoosh(0.2, True, 0.9), st["s08_major"] + 0.75)
    add(out, ding(3000, 0.6, 0.4), st["s08_major"] + 0.9)
    # S9 two pops + guns landing
    add(out, boing(0.25, 340, 0.6), st["s09_soldiers"] + 0.05)
    add(out, boing(0.25, 280, 0.6), st["s09_soldiers"] + 0.45)
    add(out, clank(0.8), st["s09_soldiers"] + 1.25)
    add(out, clank(0.7), st["s09_soldiers"] + 1.37)
    # S10 crate slam + bullets tinkle
    add(out, thump(50, 0.5, 1.2), st["s10_crate"] + 0.26)
    add(out, snare(0.25, 1.0), st["s10_crate"] + 0.26)
    for k in range(6):  # pat pat pat
        add(out, woodblock(420, 0.06), st["s10_crate"] + 0.9 + k * 0.26, 0.5)
    for k in range(7):
        add(out, ding(3000 + k * 220, 0.15, 0.25), st["s10_crate"] + 0.5 + k * 0.07)
    # S11 bushes rustle
    for k in range(5):  # the Chief strolls up
        add(out, woodblock(650 + 60 * (k % 2), 0.05), st["s11_ambush"] + k * 0.11, 0.3)
    add(out, rustle(0.6, 0.9), st["s11_ambush"] + 0.68)
    for k in range(4):  # CRUNCH
        add(out, hp(rng.normal(0, 1, int(0.07 * SR)), 900) * env(int(0.07 * SR), 0.002, 0.03) * 0.8,
            st["s11_ambush"] + 0.72 + k * 0.09)
    add(out, slide_whistle(500, 1500, 0.3, 0.7), st["s11_ambush"] + 0.82)
    # S12 emus strolling (soft steps)
    for k in range(11):
        add(out, woodblock(600 + 80 * (k % 3), 0.05), st["s12_walk_in"] + k * 0.19, 0.25)
    add(out, clank(0.9), st["s12_walk_in"] + 2.15)   # BONK: the Chief pecks the barrel
    add(out, boing(0.5, 240, 0.7), st["s12_walk_in"] + 2.18)
    # S13 replay: record scratch, spring boing again
    add(out, slide_whistle(1600, 300, 0.25, 0.5), st["s13_callback"])
    add(out, boing(0.9, 150), st["s13_callback"] + 0.1, 0.8)
    add(out, slide_whistle(700, 400, 0.8, 0.5), st["s13_callback"] + 0.9)
    # S14 scatter
    add(out, slide_whistle(300, 220, 0.25, 0.4), st["s14_split"] + 0.75)   # crouch
    add(out, whoosh(0.6, True, 1.2), st["s14_split"] + 0.95)
    for k in range(30):
        add(out, woodblock(900 + rng.uniform(0, 900), 0.03), st["s14_split"] + 1.0 + k * 0.045, 0.3)
    add(out, ding(2200, 0.6, 0.3), st["s14_split"] + 2.2)
    # S15 wrench clanks + S16 engine + gunfire
    for h in (0.25, 0.75, 1.25):
        add(out, clank(0.8), st["s15_bolt"] + h)
    add(out, ding(2600, 0.5, 0.4), st["s15_bolt"] + 1.75)
    add(out, engine(st["s17_news"] - st["s15_bolt"] - 1.9), st["s15_bolt"] + 1.9, 0.8)
    add(out, gun_burst(2.0, 9), st["s16_chase"] + 0.1, 0.45)
    # S17 paper slap + kazoo laugh
    add(out, whoosh(0.5, True, 0.8), st["s17_news"])
    add(out, snare(0.12, 1.0), st["s17_news"] + 0.55)
    kazoo_laugh(st["s17_news"] + 0.8, out, 0.8)
    # S18 bugle blip on 'came back', slide down on retreat again
    add(out, brass(midi(67), midi(72), 0.25, wah=False), st["s18b_back"] + 0.05, 1.0)
    add(out, slide_whistle(1500, 300, 0.7, 0.7), st["s18c_again"] + 0.1)
    for k in range(16):
        add(out, woodblock(1000 + (k % 2) * 300, 0.03), st["s18c_again"] + 0.2 + k * 0.07, 0.3)
    kazoo_laugh(st["s18c_again"] + 0.5, out, 0.5)
    # S19 chalk + clinks
    for k in range(20):
        add(out, chalk_squeak(0.5), st["s19a_board"] + k * 0.06)
    for k in range(14):
        add(out, ding(2500 + rng.uniform(0, 1500), 0.12, 0.2), st["s19b_pile"] + k * 0.065)
    # S20 ten plinks, rising
    for k in range(10):
        add(out, ding(midi(72 + k), 0.25, 0.4), st["s20_ten"] + 0.1 + k * 0.09)
    # S21 thought-bubble bloop
    add(out, slide_whistle(300, 900, 0.2, 0.7), st["s21_boast"] + 0.8)
    # S22 globe march
    for k in range(11):
        add(out, thump(60, 0.12, 0.3), st["s22_globe"] + k * 0.18)
    add(out, slide_whistle(1200, 1600, 0.6, 0.3), st["s22_globe"] + 0.6)
    # S23 drumroll, crash, confetti pops
    d0 = st["s23a_officially"] + 0.15
    add(out, drumroll(MEDAL_T - d0, 0.9), d0)
    add(out, cymbal(1.8, 1.0), MEDAL_T)
    add(out, thump(55, 0.4, 1.0), MEDAL_T)
    for k in range(6):
        add(out, woodblock(1500 + k * 150, 0.04), MEDAL_T + 0.14 + k * 0.08, 0.3)
    # S24 wink ding
    add(out, ding(2400, 0.7, 0.5), st["s24_tag"] + 1.02)
    return out


def load_vo():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(HERE, "audio/vo_raw.mp3"), "-af",
                          f"atempo={TL.VO_SPEED}", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    v = np.frombuffer(raw, np.float32).astype(np.float64)
    out = np.zeros(N)
    cuts = [0.0] + [p for p, _ in TL.GAPS] + [len(v) / SR * TL.VO_SPEED + 1]
    fade = int(0.008 * SR)
    for a_raw, b_raw in zip(cuts[:-1], cuts[1:]):
        i, j = int(a_raw / TL.VO_SPEED * SR), min(len(v), int(b_raw / TL.VO_SPEED * SR))
        seg = v[i:j].copy()
        if len(seg) > 2 * fade:
            seg[:fade] *= np.linspace(0, 1, fade)
            seg[-fade:] *= np.linspace(1, 0, fade)
        add(out, seg, TL.vo_to_final(a_raw + 1e-6))
    return out


def follow(x, att=0.01, rel=0.25):
    """envelope follower for ducking."""
    a = np.abs(x)
    k = int(0.02 * SR)
    a = np.convolve(a, np.ones(k) / k, mode="same")
    out = np.zeros_like(a)
    ga, gr = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    # vectorised-ish: downsample, follow, upsample
    step = 220
    ds = a[::step]
    o = np.zeros_like(ds)
    for i in range(1, len(ds)):
        c = ga ** step if ds[i] > o[i - 1] else gr ** step
        o[i] = c * o[i - 1] + (1 - c) * ds[i]
    return np.interp(np.arange(len(a)), np.arange(len(ds)) * step, o)


def main():
    vo = load_vo()
    mu = music()
    fx = sfx()
    mu /= np.max(np.abs(mu)) + 1e-9
    fx /= np.max(np.abs(fx)) + 1e-9
    vo /= np.max(np.abs(vo)) + 1e-9
    duck = follow(vo)
    duck = duck / (duck.max() + 1e-9)
    mu_g = 0.30 * (1 - 0.62 * np.clip(duck * 3, 0, 1))
    mix = vo * 0.92 + mu * mu_g + fx * 0.42
    # vinyl crackle, very light
    crk = np.zeros(N)
    idx = rng.integers(0, N, 2400)
    crk[idx] = rng.uniform(-1, 1, len(idx))
    crk = hp(crk, 1500) * 0.06 + lp(rng.normal(0, 1, N), 3000) * 0.004
    mix = mix + crk
    # end fade
    mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix /= np.max(np.abs(mix)) + 1e-9
    mix *= 0.95
    pcm = (mix * 32767).astype(np.int16)
    path = os.path.join(HERE, "build/mix.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("wrote", path)


if __name__ == "__main__":
    main()
