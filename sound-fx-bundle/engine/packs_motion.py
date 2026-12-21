"""Packs 01-03: Whooshes & Transitions, Impacts & Hits, Risers & Builds."""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, colored, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, square, glide, reverb,
                   mix, white, pink, brown, widen, supersaw, varispeed, fade, pad_to, logcurve, curve, hz, partials,
                   echo, BELL, haas, crush, tri)
from kit import whoosh, thump, crack, snare, kick, cymbal, tom, chord_tone, bell

# ============================================================== 01 WHOOSHES & TRANSITIONS


@sound("whoosh", "Air Whoosh", 3, "Clean airy whoosh that sweeps across the stereo field. The everyday cut sound.",
       ["transition", "cut", "title", "swoosh"])
def air_whoosh(rng, v):
    d = [0.75, 0.95, 0.62][v]
    pans = [(-0.7, 0.7), (0.7, -0.7), (-0.4, 0.6)][v]
    y = whoosh(rng, d, 260 + 60 * v, 2200 + 500 * v, 480, 0.58, 0.95, pans)
    return reverb(y, rng, 0.7, 0.12, 6000)


@sound("whoosh", "Fast Swish", 3, "Short, bright swish for snappy jump cuts and quick text.", ["cut", "fast", "swish"])
def fast_swish(rng, v):
    d = [0.26, 0.32, 0.22][v]
    y = whoosh(rng, d, 900, 6500 - 800 * v, 2200, 0.42, 0.7, [(-0.5, 0.5), (0.5, -0.5), (-0.2, 0.3)][v],
               color=-0.5, a_pow=1.6, r_pow=2.2, nper=512)
    return reverb(y, rng, 0.35, 0.08, 9000)


@sound("whoosh", "Fly-By", 2, "Something passes close by the camera, with a doppler pitch bend.", ["doppler", "pass", "fly"])
def fly_by(rng, v):
    d = [1.6, 1.3][v]
    n = N(d)
    t = T(n)
    tc = d * 0.52
    w = d * 0.16
    prox = 1 / (1 + ((t - tc) / w) ** 2)
    dop = 1 + 0.07 * -np.tanh((t - tc) / (w * 0.7))
    f = [92, 140][v] * dop
    tone = lp(saw(f, n) + 0.6 * saw(f * 1.5, n) + 0.4 * square(f * 0.5, n), 900) * 0.5
    tone = sweep(tone, 300 + 3000 * prox, kind="lp")
    air = sweep(pink(n, rng), 400 + 3600 * prox, 1.1, "bp")
    y = (tone * 0.7 + air) * prox ** 1.3
    return reverb(pan(y, np.tanh((t - tc) / w) * 0.85), rng, 0.9, 0.12)


@sound("whoosh", "Reverse Whoosh", 2, "Swells up and stops dead: lands right on the cut.", ["reverse", "into cut", "swell"])
def reverse_whoosh(rng, v):
    d = [1.1, 0.8][v]
    y = whoosh(rng, d, 300, 2600, 1500, 0.93, 1.0, [(0.6, -0.2), (-0.6, 0.2)][v], a_pow=2.6, r_pow=0.5)
    wet = reverb(y[::-1], rng, 1.2, 0.35)[::-1]
    return wet[-N(d + 0.05):]


@sound("whoosh", "Swipe", 2, "Quick directional swipe. 01 moves left, 02 moves right. For slides and cards.",
       ["swipe", "slide", "card", "left", "right"])
def swipe(rng, v):
    d = 0.3
    pans = [(0.7, -0.8), (-0.7, 0.8)][v]
    y = whoosh(rng, d, 600, 4200, 1400, 0.4, 0.8, pans, color=-0.7, a_pow=1.3, r_pow=2.4, nper=512)
    th = pan(thump(0.12, 220, 120, 0.02, 0.04, 1.0) * 0.25, pans[1] * 0.5)
    return mix((0, y, 1), (0.08, th, 1))


@sound("whoosh", "Spin Whoosh", 1, "Rotating whoosh that speeds up, for spins, flips and twirls.", ["spin", "rotate", "flip"])
def spin_whoosh(rng, v):
    d = 1.2
    n = N(d)
    t = T(n)
    rate = 4 + 10 * (t / d) ** 1.5
    ph = 2 * np.pi * np.cumsum(rate) / SR
    y = whoosh(rng, d, 350, 2800, 700, 0.6, 0.9, (0, 0)).mean(1)
    y *= 0.55 + 0.45 * np.sin(ph) ** 2
    return reverb(pan(y, 0.8 * np.sin(ph)), rng, 0.6, 0.12)


@sound("whoosh", "Deep Sub Whoosh", 2, "Heavy, low whoosh with a sub-bass body for dramatic scene changes.",
       ["deep", "bass", "heavy", "transition"])
def sub_whoosh(rng, v):
    d = [1.3, 1.0][v]
    n = N(d)
    y = whoosh(rng, d, 90, 900, 140, 0.55, 1.2, [(-0.5, 0.5), (0.5, -0.5)][v], color=-1.6)
    sub = sat(sine(glide(n, 45, 75 if v == 0 else 60), n) * swell(n, 0.55, 2, 1.4), 2.5) * 0.6
    return reverb(y + st(sub), rng, 1.0, 0.12, 3000)


@sound("whoosh", "Whoosh Hit", 2, "A whoosh that lands on a punchy hit. Great for title reveals.", ["hit", "reveal", "title"])
def whoosh_hit(rng, v):
    w = whoosh(rng, 0.6, 300, 3000, 2600, 0.97, 0.9, (-0.6, 0.0), a_pow=2.2, r_pow=0.5)
    hit = st(add(thump(0.9, 160, 45, 0.03, 0.28, 2.2), crack(rng, 0.05, 1500, 7000, 0.01) * 0.8))
    if v == 1:
        hit = add(hit, cymbal(rng, 1.2, 0.35) * 0.25)
    return reverb(mix((0, w, 0.9), (0.58, hit, 1.0)), rng, 1.3, 0.18)


@sound("whoosh", "Silk Swish", 1, "Soft, silky high swish for elegant, minimal edits.", ["soft", "elegant", "fabric"])
def silk_swish(rng, v):
    y = whoosh(rng, 0.55, 1400, 5200, 1800, 0.5, 0.45, (-0.4, 0.4), color=-0.4, air=0.6)
    return reverb(y, rng, 0.8, 0.18, 9000)


@sound("whoosh", "Zoom", 2, "01 zooms in (rising), 02 zooms out (falling). Pair with camera zooms.",
       ["zoom", "punch in", "camera"])
def zoom(rng, v):
    d = 0.7
    n = N(d)
    up = v == 0
    f = glide(n, 180, 1400, 1.6) if up else glide(n, 1400, 160, 0.6)
    e = swell(n, 0.85 if up else 0.15, 1.8, 1.2)
    tone = (sine(f, n) + 0.3 * saw(f, n)) * e * 0.5
    air = whoosh(rng, d, 400 if up else 4000, 4000 if up else 600, 3000 if up else 300, 0.85 if up else 0.15, 1.0,
                 (0, 0)).mean(1)
    return reverb(widen(tone + air, rng, 0.4), rng, 0.6, 0.12)


@sound("whoosh", "Wind Transition", 1, "A gust of wind that blows the scene away. Natural, organic transitions.",
       ["wind", "gust", "nature"])
def wind_transition(rng, v):
    d = 2.0
    n = N(d)
    t = T(n)
    fc = 500 + 900 * swell(n, 0.5, 1.5, 1.5) + 120 * np.sin(2 * np.pi * 1.3 * t)
    a = sweep(brown(n, rng), fc, 0.8, "bp")
    b = sweep(pink(n, rng), fc * 2.1, 0.25, "bp") * 0.6
    e = swell(n, 0.5, 1.6, 1.8)
    return pan((a + b) * e, np.interp(t, [0, d], [-0.5, 0.6]))


# ============================================================== 02 IMPACTS & HITS


@sound("impact", "Cinematic Boom", 3, "Huge trailer boom: sub drop, crack and a long, wide tail.", ["boom", "trailer", "big"])
def cinematic_boom(rng, v):
    d = 3.5
    sub = thump(d, [130, 110, 160][v], [38, 32, 42][v], 0.06, [1.2, 1.6, 0.9][v], 2.6)
    crk = crack(rng, 0.08, 800, 6000, 0.02) * 1.2
    mid = lp(white(N(0.6), rng), 700) * perc(N(0.6), 0.09) * 1.2
    y = mix((0, sub, 1.0), (0, crk, 0.8), (0, mid, 0.7))
    if v == 2:
        y = mix((0, y, 1), (0, cymbal(rng, 2.5, 0.9) * 0.18, 1))
    return reverb(widen(y.mean(1), rng, 0.35), rng, [3.0, 3.5, 2.4][v], 0.28, 2500, 0.02)


@sound("impact", "Punch", 3, "Tight, punchy hit for emphasis, jump cuts and beat drops.", ["punch", "hit", "emphasis"])
def punch(rng, v):
    body = thump(0.35, [180, 150, 220][v], [55, 50, 70][v], 0.02, 0.09, 2.5)
    snap = crack(rng, 0.03, 1800, 7000, 0.004)
    flesh = lp(white(N(0.06), rng), 1800) * perc(N(0.06), 0.012)
    y = mix((0, body, 1), (0, snap, 0.6), (0, flesh, 0.7))
    return reverb(y, rng, 0.35, 0.1, 5000)


@sound("impact", "Sub Drop", 2, "Deep falling bass for drops and heavy statements. Has harmonics so it reads on phones.",
       ["sub", "bass", "drop", "808"])
def sub_drop(rng, v):
    d = [2.0, 1.4][v]
    n = N(d)
    f = glide(n, [95, 120][v], [28, 35][v], 0.7)
    y = sine(f, n) * perc(n, d * 0.45, 0.004)
    y = (sat(y, 3.5) * 0.8 + 0.2 * y) * perc(n, d * 0.5, 0.002)
    return st(y)


@sound("impact", "Metal Hit", 2, "Clanging metallic strike with a ringing tail. Industrial, sci-fi and gritty.",
       ["metal", "clang", "industrial"])
def metal_hit(rng, v):
    d = 2.4
    n = N(d)
    base = [180, 260][v]
    spec = [(r, rng.uniform(0.3, 1.0), rng.uniform(0.2, 1.0)) for r in sorted(rng.uniform(1, 9, 12))]
    ring = partials(base, n, [(1, 1, 1)] + spec, rng, 0.9)
    hit = thump(0.4, 200, 70, 0.02, 0.08, 1.5)
    y = mix((0, ring * 0.5, 1), (0, crack(rng, 0.05, 2000, 9000, 0.006), 0.6), (0, hit, 0.6))
    return reverb(widen(y.mean(1), rng, 0.3), rng, 1.8, 0.22, 7000)


@sound("impact", "Trailer Braam", 2, "Massive brassy trailer horn. Instantly cinematic.", ["braam", "trailer", "horn", "epic"])
def trailer_braam(rng, v):
    d = 3.2
    n = N(d)
    root = [33, 31][v]
    y = chord_tone(rng, [root, root + 12, root + 19, root + 24], d, "saw", 0.008, 4)
    fc = logcurve(n, [(0, 150), (0.12, 2200), (0.8, 900), (d, 200)])
    y = sweep(y, fc, kind="lp", order=3, res=0.4)
    y = sat(y * 2.0, 2.0) * adsr_(n, 0.05, 0.4, 0.75, 1.6)
    hit = thump(1.2, 120, 38, 0.05, 0.6, 2.5)
    out = mix((0, widen(y, rng, 0.6), 0.9), (0, hit, 0.8))
    return reverb(out, rng, 3.0, 0.28, 3000)


def adsr_(n, a, d, s, r):
    from synth import adsr
    return adsr(n, a, d, s, r)


@sound("impact", "Thud", 2, "Soft, woody thud. Objects landing, boxes, gentle emphasis.", ["thud", "soft", "land", "wood"])
def thud(rng, v):
    body = thump(0.4, [120, 160][v], [60, 80][v], 0.02, 0.07, 1.2)
    knock = bp(white(N(0.05), rng), 300, 1500) * perc(N(0.05), 0.01)
    return reverb(mix((0, body, 1), (0, knock, 0.5)), rng, 0.4, 0.15, 3000)


@sound("impact", "Slam", 2, "Door / lid slam with a rattle. Strong full-stop moments.", ["slam", "door", "close", "stop"])
def slam(rng, v):
    body = thump(0.6, 140, 50, 0.03, 0.16, 2.2)
    n = N(0.35)
    rat = bp(white(n, rng), 600, 3500) * perc(n, 0.08) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * [38, 52][v] * T(n))))
    y = mix((0, body, 1), (0, crack(rng, 0.04, 900, 5000, 0.006), 0.9), (0.01, rat, 0.35))
    return reverb(y, rng, [0.8, 1.3][v], 0.2, 4000)


@sound("impact", "Cinematic Snare", 2, "Big roomy snare hit for edits on the beat and hard cuts.", ["snare", "drum", "beat"])
def cine_snare(rng, v):
    y = add(snare(rng, [180, 220][v], 0.22, 0.06, 0.8), thump(0.3, 200, 90, 0.02, 0.06, 1.2) * 0.5)
    return reverb(y, rng, [1.6, 2.4][v], 0.35, 6000)


@sound("impact", "Text Slam", 2, "Short, tight slam for big words landing on screen.", ["text", "title", "word", "slam"])
def text_slam(rng, v):
    body = thump(0.3, 200, 60, 0.015, 0.07, 3.0)
    top = crack(rng, 0.06, 2500, 12000, 0.012) * 0.7
    ring = partials([1200, 900][v], N(0.4), [(1, 1, 1), (1.7, 0.6, 0.7), (2.9, 0.4, 0.5)], rng, 0.08) * 0.15
    return reverb(mix((0, body, 1), (0, top, 1), (0, ring, 1)), rng, 0.5, 0.14, 7000)


@sound("impact", "Deep Hit", 2, "Distorted 808-style hit. Modern, heavy, hip-hop energy.", ["808", "bass", "heavy"])
def deep_hit(rng, v):
    y = thump(1.4, [170, 140][v], [45, 38][v], 0.04, 0.5, 5.0)
    y = add(lp(y, 5000), crack(rng, 0.02, 2000, 8000, 0.003) * 0.4)
    return reverb(y, rng, 0.6, 0.08, 3000)


# ============================================================== 03 RISERS & BUILDS


@sound("riser", "Noise Riser", 2, "White-noise riser that builds tension into a drop. 01 is 2 s, 02 is 4 s.",
       ["riser", "build", "tension", "drop"])
def noise_riser(rng, v):
    d = [2.0, 4.0][v]
    n = N(d)
    u = np.linspace(0, 1, n)
    y = sweep(white(n, rng), glide(n, 300, 9000, 1.4), 1.3, "bp")
    y = y * u ** 2.2
    y = haas(y, 9) * 0.7 + widen(y, rng, 0.8) * 0.5
    return fade(reverb(y, rng, 1.5, 0.25, 9000, tail=False), 0, 0.01)


@sound("riser", "Synth Riser", 2, "Pitch-rising supersaw build, EDM style, for countdowns and reveals.",
       ["synth", "riser", "edm", "build"])
def synth_riser(rng, v):
    d = [3.0, 2.0][v]
    n = N(d)
    f = glide(n, hz([45, 52][v]), hz([69, 76][v]), 1.8)
    y = supersaw(f, n, rng, 7, 0.018)
    y = sweep(y, glide(n, 300, 9000, 1.5), kind="lp", order=2, res=0.6)
    u = np.linspace(0, 1, n)
    y = y * (0.2 + 0.8 * u ** 1.5)
    nz = sweep(white(n, rng), glide(n, 800, 12000), 1.0, "bp") * u ** 2 * 0.4
    return reverb(widen(y + nz, rng, 0.6), rng, 1.6, 0.25, tail=False)


@sound("riser", "Endless Riser", 1, "Shepard-tone riser that feels like it never stops climbing. Pure suspense.",
       ["shepard", "endless", "suspense", "tension"])
def shepard(rng, v):
    d = 5.0
    n = N(d)
    t = T(n)
    out = np.zeros(n)
    octaves = 7
    rate = 0.35
    for k in range(octaves):
        pos = (k + rate * t) % octaves
        f = 40 * 2 ** pos
        amp = np.exp(-0.5 * ((pos - octaves / 2) / 1.2) ** 2)
        out += sine(f, n, rng.random() * 6.28) * amp + 0.3 * saw(f, n) * amp * 0.3
    u = t / d
    out *= np.minimum(1, u * 6) * (0.6 + 0.4 * u)
    return reverb(widen(out, rng, 0.5), rng, 1.5, 0.2, tail=False)


@sound("riser", "Reverse Cymbal", 2, "Classic reversed crash swelling into the beat.", ["reverse", "cymbal", "crash", "swell"])
def reverse_cymbal(rng, v):
    d = [2.2, 1.4][v]
    c = cymbal(rng, d + 0.5, d * 0.28, 1.0, 4000) + lp(white(N(d + 0.5), rng), 9000) * perc(N(d + 0.5), d * 0.3) * 0.15
    y = reverb(c, rng, 1.5, 0.3, 9000)
    y = y[::-1]
    return y[-N(d):]


@sound("riser", "Tension Pulse", 1, "Accelerating, rising pulses. Ticking-bomb suspense.", ["pulse", "tension", "suspense", "clock"])
def tension_pulse(rng, v):
    d = 4.0
    out = np.zeros((1, 2))
    t, i = 0.0, 0
    while t < d:
        u = t / d
        f = hz(45 + 12 * u)
        n = N(0.12)
        p = (sine(f, n) + 0.3 * square(f, n)) * perc(n, 0.05) * (0.4 + 0.6 * u)
        p = add(p, crack(rng, 0.02, 3000, 9000, 0.003) * 0.25 * (0.4 + 0.6 * u))
        out = mix((0, out, 1), (t, pan(p, 0.25 * (-1) ** i), 1))
        t += 0.42 * (1 - u) ** 1.4 + 0.05
        i += 1
    return reverb(out, rng, 0.8, 0.15)


@sound("riser", "Drum Roll Build", 1, "Snare roll that speeds up and crescendos into a crash.", ["drum roll", "build", "reveal"])
def drum_roll(rng, v):
    d = 2.8
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        u = t / d
        s = snare(rng, 200, 0.07, 0.03, 0.15) * (0.25 + 0.75 * u ** 1.5)
        out = mix((0, out, 1), (t, pan(s, rng.uniform(-0.2, 0.2)), 1))
        t += 0.11 * (1 - u) + 0.028
    crash = mix((0, cymbal(rng, 2.5, 0.9, 0.9, 3500), 0.6), (0, kick(0.6), 1.0))
    out = mix((0, out, 1), (d, crash, 1))
    return reverb(out, rng, 1.4, 0.2, 7000)


@sound("riser", "Uplifter", 2, "Short, bright lift: noise plus shimmer. Good before a reveal.", ["uplifter", "lift", "short"])
def uplifter(rng, v):
    d = [1.2, 0.8][v]
    n = N(d)
    u = np.linspace(0, 1, n)
    nz = sweep(white(n, rng), glide(n, 1000, 14000, 1.2), 0.9, "bp") * u ** 1.8
    f = glide(n, 600, 2400, 1.5)
    sh = (sine(f, n) + 0.5 * sine(f * 1.5, n)) * u ** 2 * 0.25
    return fade(reverb(widen(nz + sh, rng, 0.7), rng, 1.0, 0.2, 10000, tail=False), 0, 0.008)


@sound("riser", "Downlifter", 2, "Falling sweep after a drop or a big reveal: settles the energy down.",
       ["downlifter", "fall", "after drop"])
def downlifter(rng, v):
    d = [2.4, 1.6][v]
    n = N(d)
    u = np.linspace(0, 1, n)
    nz = sweep(white(n, rng), glide(n, 12000, 300, 0.6), 1.2, "bp") * (1 - u) ** 1.4
    boom = thump(d, 110, 35, 0.08, 0.8, 2.0) * 0.8
    return reverb(widen(nz, rng, 0.7) + st(boom), rng, 1.8, 0.25, 6000)


@sound("riser", "Tape Stop", 2, "Music grinding to a halt, like a tape or record losing power.", ["tape stop", "stop", "power down"])
def tape_stop(rng, v):
    d = 1.2
    n = N(d * 1.6)
    src = chord_tone(rng, [[48, 55, 60, 64], [45, 52, 57, 60]][v], d * 1.6, "saw", 0.006, 2)
    src = lp(src, 3000) + kick(d * 1.6, 120, 50, 0.4) * 0.4
    rate = np.clip(1 - T(n) / d, 0, 1) ** 1.6
    y = varispeed(src, rate)[: N(d)]
    return widen(lp(y, 4000) * 0.8, rng, 0.3)


@sound("riser", "Tape Start", 1, "Spin-up from silence to full speed. Restart energy after a pause.", ["tape start", "spin up", "restart"])
def tape_start(rng, v):
    d = 1.0
    n = N(d * 1.4)
    src = chord_tone(rng, [52, 59, 64, 68], d * 1.4, "saw", 0.006, 2)
    src = lp(src, 3500)
    rate = np.clip(T(n) / d, 0, 1) ** 1.4
    y = varispeed(src, rate)[: N(d)]
    return widen(y, rng, 0.3)


@sound("riser", "Suction", 2, "Reverse-reverb suck-in. The sound of a hit being pulled backwards in time.",
       ["reverse", "suck", "reverse reverb"])
def suction(rng, v):
    hit = add(thump(0.5, 200, 60, 0.03, 0.12, 2.0), crack(rng, 0.05, 1500, 8000, 0.01), snare(rng, 200, 0.12, 0.05, 0.4) * (v == 1))
    y = reverb(hit, rng, 1.8, 0.6, 6000)[::-1]
    return y[-N(1.6):]


@sound("riser", "Heartbeat Build", 1, "Heartbeat that gets faster and louder. Nerves, stakes, suspense.", ["heartbeat", "nervous", "suspense"])
def heartbeat_build(rng, v):
    d = 4.0
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        u = t / d
        g = 0.35 + 0.65 * u
        b1 = lp(thump(0.25, 90, 40, 0.02, 0.07, 1.5), 300)
        out = mix((0, out, 1), (t, b1, g), (t + 0.17 - 0.06 * u, b1, g * 0.7))
        t += 0.95 - 0.55 * u
    return reverb(out, rng, 0.5, 0.1, 1500)


@sound("riser", "Laser Rise", 1, "Sci-fi charge-up with a fluttering tremolo, ending on a zap.", ["laser", "charge", "sci-fi"])
def laser_rise(rng, v):
    d = 1.6
    n = N(d)
    u = np.linspace(0, 1, n)
    f = glide(n, 200, 2400, 1.7)
    trem = 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(6 + 40 * u) / SR)
    y = (square(f, n) * 0.4 + sine(f * 2, n) * 0.4) * trem * u ** 1.2
    y = lp(y, 7000)
    zap = sine(glide(N(0.25), 3000, 300), N(0.25)) * perc(N(0.25), 0.07)
    return reverb(mix((0, widen(y, rng, 0.4), 0.8), (d, zap, 0.9)), rng, 1.0, 0.18)
