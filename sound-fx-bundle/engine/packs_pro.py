"""Pack 12: Pro Motion & Brand Tags. After Effects / Premiere-grade motion-design sounds and sonic-logo tags.

Every sound is layered the way pro motion packs are: a felt low body, a mid 'movement' layer and a high air or
glass layer, panned and placed in a small dark room. Tonal parts use the same C major pentatonic as the SaaS pack,
so both packs layer cleanly in one edit.
"""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, glide, reverb, mix,
                   white, pink, brown, widen, fade, hz, echo, tri, fm, peak, adsr, varispeed, supersaw)
from kit import whoosh, click
from packs_saas import glass, thock, tick, marimba, seq, room, PENTA


def body(d=0.4, f0=110, f1=50, tau=0.12, g=0.6):
    n = N(d)
    t = T(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.05)
    return lp(sat(sine(f, n) * perc(n, tau, 0.004), 1.4), 600) * g


def air(rng, d, f0, f1, peakpos=0.5, bw=0.6, g=0.3):
    n = N(d)
    return sweep(white(n, rng), glide(n, f0, f1), bw, "bp") * swell(n, peakpos, 1.6, 1.6) * g


# ---------------------------------------------------------------- whooshes & glides
@sound("pro", "Silk Whoosh Pro", 3, "Layered premium whoosh: low body, airy movement and a faint tonal shimmer. Every cut, every title.",
       ["whoosh", "transition", "premium", "layered", "silk"])
def silk_whoosh_pro(rng, v):
    d = [0.7, 0.55, 0.9][v]
    pans = [(-0.7, 0.7), (0.7, -0.7), (-0.5, 0.5)][v]
    mid = whoosh(rng, d, 300, 2400, 600, 0.55, 0.9, pans, color=-1.0, air=0.25)
    hi = whoosh(rng, d, 2500, 9000, 4000, 0.58, 0.45, pans, color=-0.2, air=0.6) * 0.45
    n = N(d)
    tone = sine(glide(n, hz(79), hz(86), 0.5), n) * swell(n, 0.6, 2, 2) * 0.05
    low = st(body(d, 70, 45, d * 0.35, 0.35)) * swell(n, 0.55, 2, 1.5)[:, None]
    return room(add(mid, hi, widen(tone, rng, 0.6), low), rng, 0.55, 0.12, 6000)


@sound("pro", "Air Puff", 2, "Soft puff of air with a tiny low body, for elements appearing and dissolving.",
       ["air", "puff", "appear", "soft", "element"])
def air_puff(rng, v):
    n = N(0.22)
    a = bp(white(n, rng), [1800, 1200][v], [7000, 5000][v]) * perc(n, 0.04, 0.008) * 0.6
    return room(add(widen(a, rng, 0.6), st(body(0.2, 140, 80, 0.03, 0.25))), rng, 0.3, 0.1)


@sound("pro", "Glide", 2, "Smooth swoosh with a gliding tone. 01 glides in (rising), 02 glides out (falling). For slides and panels.",
       ["glide", "slide", "in", "out", "panel", "smooth"])
def glide_(rng, v):
    d = 0.6
    n = N(d)
    up = v == 0
    f = glide(n, hz(72), hz(84), 0.8) if up else glide(n, hz(84), hz(72), 1.2)
    tone = (sine(f, n) + 0.25 * sine(f * 2, n)) * swell(n, 0.7 if up else 0.3, 1.5, 1.5) * 0.12
    w = whoosh(rng, d, 600 if up else 3000, 4000, 2500 if up else 500, 0.7 if up else 0.3, 0.7,
               (-0.5, 0.4) if up else (0.4, -0.5), color=-0.6, air=0.4)
    return room(add(w, widen(tone, rng, 0.5)), rng, 0.5, 0.12)


@sound("pro", "Snap Zoom", 1, "Fast zoom-in rush ending on a crisp snap. Punch-ins and scale-ups.",
       ["zoom", "snap", "punch in", "scale", "camera"])
def snap_zoom(rng, v):
    n = N(0.32)
    rush = add(sweep(white(n, rng), glide(n, 800, 9000, 1.6), 0.7, "bp") * swell(n, 0.97, 2.4, 0.2) * 0.6,
               sine(glide(n, 200, 1400, 1.8), n) * swell(n, 0.97, 2.4, 0.2) * 0.12)
    snap = add(bp(white(N(0.03), rng), 2500, 11000) * perc(N(0.03), 0.003), body(0.25, 180, 70, 0.04, 0.5))
    return room(seq([(0, widen(rush, rng, 0.5), 1), (0.31, snap, 1)]), rng, 0.35, 0.1)


@sound("pro", "Swipe Reveal", 1, "Soft swipe that opens onto a little glass shimmer. Reveals and wipes.",
       ["swipe", "reveal", "wipe", "shimmer"])
def swipe_reveal(rng, v):
    w = whoosh(rng, 0.38, 900, 5500, 2500, 0.45, 0.6, (-0.6, 0.6), color=-0.4, air=0.5, nper=512)
    sh = seq([(i * 0.04, pan(glass(rng, hz(PENTA[6 + i]), 0.5, 0.08), -0.3 + 0.2 * i), 0.18) for i in range(4)])
    return room(seq([(0, w, 0.8), (0.2, sh, 1)]), rng, 0.7, 0.16)


@sound("pro", "Paper Slide", 1, "A card or sheet sliding across a surface, with soft friction. Tactile UI and collage edits.",
       ["paper", "slide", "card", "friction", "tactile"])
def paper_slide(rng, v):
    n = N(0.45)
    t = T(n)
    fr = sweep(pink(n, rng), 1800 + 1200 * np.sin(np.pi * t / 0.45), 0.9, "bp") * swell(n, 0.4, 1.2, 1.4)
    fr = fr * (0.75 + 0.25 * np.abs(np.sin(2 * np.pi * 23 * t)))
    return room(add(pan(fr, np.linspace(-0.4, 0.5, n)) * 0.7, st(body(0.2, 120, 70, 0.03, 0.2))), rng, 0.25, 0.08)


# ---------------------------------------------------------------- shape & liquid
@sound("pro", "Liquid Morph", 2, "Wet, bubbly morph of one shape into another. 01 up, 02 down.", ["liquid", "morph", "blob", "shape", "wet"])
def liquid_morph(rng, v):
    d = 0.7
    n = N(d)
    t = T(n)
    a, b = (hz(64), hz(76)) if v == 0 else (hz(76), hz(64))
    f = glide(n, a, b, 0.7) * (1 + 0.05 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.35))
    src = tri(f, n) * 0.5 + sine(f * 1.5, n) * 0.25
    fc = (glide(n, 500, 2200) if v == 0 else glide(n, 2200, 500)) * (1 + 0.25 * np.sin(2 * np.pi * 13 * t))
    wet = sweep(src, fc, 0.5, "bp") * 1.8
    bub = seq([(rng.uniform(0, d * 0.8), sine(glide(N(0.05), 600 * rng.uniform(0.8, 1.6), 1400), N(0.05)) * perc(N(0.05), 0.012), 0.12) for _ in range(6)])
    return room(add(widen(wet * swell(n, 0.45, 1.2, 1.4), rng, 0.4), bub), rng, 0.45, 0.14)


@sound("pro", "Shape Pop", 3, "Rounded, satisfying pop with a breath of air. Icons, stickers, shapes appearing.",
       ["pop", "shape", "icon", "sticker", "appear"])
def shape_pop(rng, v):
    n = N(0.14)
    base = hz([79, 84, 74][v])
    f = base * (1 + 1.1 * (1 - np.exp(-T(n) / 0.008)))
    y = add(sine(f, n) * perc(n, 0.035, 0.0012), sine(f * 2, n) * perc(n, 0.01) * 0.1,
            bp(white(N(0.03), rng), 3000, 9000) * perc(N(0.03), 0.006) * 0.12)
    return room(y, rng, 0.35, 0.12)


@sound("pro", "Rubber Snap", 1, "Elastic stretch that snaps back. Bouncy UI, playful scale animations.", ["rubber", "elastic", "stretch", "snap", "bounce"])
def rubber_snap(rng, v):
    d = 0.42
    n = N(d)
    t = T(n)
    f = glide(n, 180, 420, 1.5) * (1 + 0.04 * np.sin(2 * np.pi * 30 * t))
    stretch = (saw(f, n) * 0.25 + sine(f, n) * 0.5) * swell(n, 0.95, 1.8, 0.2)
    stretch = lp(stretch, 2500) * 1.1
    snap = add(sine(glide(N(0.15), 900, 300), N(0.15)) * perc(N(0.15), 0.04), click(rng, 2400, 0.02, 0.0015, 4) * 0.3)
    return room(seq([(0, stretch, 1), (d - 0.02, snap, 0.8)]), rng, 0.3, 0.1)


# ---------------------------------------------------------------- hits & textures
@sound("pro", "Spark Hit", 1, "Glassy hit with a sparkle tail and a soft sub. Logos, key words, product shots.", ["hit", "spark", "glass", "logo", "impact"])
def spark_hit(rng, v):
    hit = add(glass(rng, hz(91), 0.8, 0.15), glass(rng, hz(96), 0.6, 0.1) * 0.5, body(0.6, 120, 45, 0.18, 0.55),
              bp(white(N(0.04), rng), 3000, 12000) * perc(N(0.04), 0.006) * 0.4)
    sp = seq([(0.05 + rng.uniform(0, 0.5), pan(glass(rng, hz(rng.choice(PENTA[7:])), 0.3, 0.04), rng.uniform(-0.8, 0.8)), rng.uniform(0.05, 0.15)) for _ in range(14)])
    return room(add(st(hit), sp), rng, 1.1, 0.2, 9000)


@sound("pro", "Soft Sub Drop", 1, "Elegant, rounded sub drop with air on top. Calm reveals and scene starts.", ["sub", "drop", "bass", "reveal", "soft"])
def soft_sub(rng, v):
    n = N(1.4)
    s = sine(glide(n, 75, 38, 0.6), n) * perc(n, 0.5, 0.01)
    s = lp(sat(s, 1.6), 400) * 0.9
    a = air(rng, 0.6, 6000, 2000, 0.1, 0.8, 0.15)
    return room(add(st(s), widen(a, rng, 0.6)), rng, 0.6, 0.08, 3000)


@sound("pro", "Grain Swell", 1, "Textured, grainy swell that builds into a cut. Film-grain intros and reveals.", ["swell", "grain", "riser", "texture", "build"])
def grain_swell(rng, v):
    d = 1.6
    n = N(d)
    u = np.linspace(0, 1, n)
    bed = sweep(pink(n, rng), glide(n, 600, 5000, 1.3), 1.0, "bp") * u ** 1.8 * 0.5
    grains = (rng.random(n) > 1 - (0.002 + 0.02 * u ** 2)) * rng.uniform(-1, 1, n)
    grains = bp(grains, 1500, 9000) * 1.2 * u ** 1.6
    tone = (sine(hz(60), n) + sine(hz(67), n) * 0.6 + sine(hz(72), n) * 0.4) * u ** 2.2 * 0.06
    return fade(reverb(add(widen(bed, rng, 0.7), widen(grains, rng, 0.8), widen(tone, rng, 0.4)), rng, 0.8, 0.15, 7000, 0.006, tail=False), 0, 0.01)


@sound("pro", "Shutter Glide", 1, "Smooth, premium camera shutter with a soft mechanical glide. Photo moments and freeze frames.", ["shutter", "camera", "photo", "freeze"])
def shutter_glide(rng, v):
    a = add(click(rng, 1900, 0.03, 0.002, 4) * 0.6, body(0.12, 220, 120, 0.02, 0.3))
    g_ = sweep(white(N(0.09), rng), glide(N(0.09), 3000, 1200), 0.5, "bp") * swell(N(0.09), 0.5, 1, 1) * 0.3
    b = add(click(rng, 2400, 0.03, 0.0015, 4) * 0.5, body(0.1, 260, 140, 0.015, 0.2))
    return room(seq([(0, a, 1), (0.02, g_, 1), (0.09, b, 0.9)]), rng, 0.3, 0.08)


@sound("pro", "Tape Rewind", 1, "Fast tape rewind chatter with a pitch rush. Flashbacks, undo, 'back to the start'.", ["rewind", "tape", "flashback", "undo", "reverse"])
def tape_rewind(rng, v):
    d = 0.9
    n = N(d * 3)
    src = add((sine(hz(72), n) + sine(hz(79), n) * 0.6) * 0.3, bp(white(n, rng), 1500, 6000) * 0.25)
    src = src * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 34 * T(n))))
    rate = np.linspace(-1.5, -4.0, N(d))
    pos = np.clip(n - 1 + np.cumsum(rate), 0, n - 1)
    y = np.interp(pos, np.arange(n), src) * swell(N(d), 0.5, 0.4, 0.8)
    return room(widen(lp(y, 7000), rng, 0.5), rng, 0.3, 0.08)


@sound("pro", "Focus Pull", 1, "Soft tonal sweep like a lens pulling focus. Blur-to-sharp moments.", ["focus", "lens", "blur", "sharp", "camera"])
def focus_pull(rng, v):
    d = 0.8
    n = N(d)
    f = glide(n, hz(67), hz(79), 0.6)
    tone = (sine(f, n) + 0.3 * sine(f * 1.5, n)) * swell(n, 0.75, 1.4, 1.3) * 0.15
    a = air(rng, d, 1500, 6000, 0.75, 0.5, 0.25)
    return room(add(widen(tone, rng, 0.6), widen(a, rng, 0.6)), rng, 0.7, 0.16)


# ---------------------------------------------------------------- HUD & data
@sound("pro", "HUD Scan", 1, "Hologram HUD scanning sweep with data ticks. Tech overlays and tracking shots.", ["hud", "scan", "hologram", "tech", "tracking"])
def hud_scan(rng, v):
    d = 1.1
    n = N(d)
    t = T(n)
    sw = sine(1200 + 500 * np.sin(2 * np.pi * 0.9 * t), n) * 0.12 * (0.6 + 0.4 * np.sin(2 * np.pi * 24 * t))
    ticks = seq([(i * 0.07, pan(tick(rng, hz(PENTA[5 + i % 5]) * 2, 0.5), np.sin(i) * 0.6), 0.4) for i in range(15)])
    return room(add(pan(sw * swell(n, 0.5, 0.5, 0.5), np.sin(2 * np.pi * 0.9 * t) * 0.6), ticks), rng, 0.45, 0.12)


@sound("pro", "HUD Lock On", 1, "Target-lock beeps tightening into a confirm. Highlights, callouts, tracking a subject.", ["lock on", "target", "hud", "callout", "highlight"])
def hud_lock(rng, v):
    out, t, gap = [], 0.0, 0.16
    for i in range(6):
        out.append((t, tick(rng, hz(91), 0.8), 0.5))
        t += gap
        gap *= 0.72
    out.append((t + 0.03, add(glass(rng, hz(96), 0.6, 0.12), glass(rng, hz(91), 0.6, 0.12) * 0.6), 0.5))
    return room(seq(out), rng, 0.4, 0.12)


@sound("pro", "Data Cascade", 1, "Fast descending tuned ticks, like data pouring in. Stats, dashboards, AI results.", ["data", "cascade", "stats", "dashboard", "ai"])
def data_cascade(rng, v):
    notes = PENTA[::-1] + PENTA[::-1][:4]
    out = [(i * 0.035, pan(sine(hz(m), N(0.05)) * perc(N(0.05), 0.012, 0.0008), np.sin(i * 1.3) * 0.7), 0.35) for i, m in enumerate(notes)]
    return room(seq(out), rng, 0.6, 0.16)


# ---------------------------------------------------------------- brand tags (sonic logos)
@sound("pro", "Brand Tag Bright", 1, "Sonic logo: bright three-note glass arpeggio on a soft sub. Intros and end cards.", ["brand", "tag", "logo", "sonic logo", "intro", "bright"])
def tag_bright(rng, v):
    out = [(i * 0.11, pan(glass(rng, hz(m), 1.2, 0.35), [-0.3, 0.3, 0][i]), 0.4) for i, m in enumerate([84, 91, 88])]
    out.append((0.22, st(body(0.8, 90, 45, 0.25, 0.45)), 1))
    out.append((0.22, glass(rng, hz(96), 1.6, 0.6), 0.2))
    return room(seq(out), rng, 1.3, 0.22, 9000)


@sound("pro", "Brand Tag Warm", 1, "Sonic logo: warm marimba motif over a soft pad. Friendly brands and creators.", ["brand", "tag", "logo", "warm", "marimba"])
def tag_warm(rng, v):
    n = N(1.8)
    pad = sum(sine(hz(m) * (1 + dd), n, rng.random() * 6) for m in (60, 64, 67, 72) for dd in (-0.003, 0.003)) / 8
    pad = lp(pad, 2000) * adsr(n, 0.25, 0.4, 0.5, 1.0) * 0.6
    out = [(0, widen(pad, rng, 0.6), 1)] + [(i * 0.12, marimba(rng, hz(m), 1.0, 0.28), 0.55) for i, m in enumerate([72, 76, 79, 84])]
    return room(seq(out), rng, 1.0, 0.18)


@sound("pro", "Brand Tag Tech", 1, "Sonic logo: digital blips rushing into a clean chord. Tech, SaaS and AI brands.", ["brand", "tag", "logo", "tech", "ai", "saas"])
def tag_tech(rng, v):
    blips = [(i * 0.045, pan(tick(rng, hz(PENTA[3 + i % 6]) * 2, 0.6), -0.6 + i * 0.12), 0.45) for i in range(10)]
    n = N(1.6)
    chord = sum(sine(hz(m), n, rng.random() * 6) for m in (72, 76, 79, 84)) / 4 * adsr(n, 0.01, 0.3, 0.4, 1.1) * 0.5
    w = whoosh(rng, 0.45, 800, 6000, 5000, 0.95, 0.6, (-0.2, 0.2), color=-0.4, a_pow=2, r_pow=0.5, air=0.6)
    return room(seq(blips + [(0.05, w, 0.5), (0.47, widen(chord, rng, 0.6), 1), (0.47, glass(rng, hz(96), 1.0, 0.3), 0.25),
                             (0.47, st(body(0.6, 110, 50, 0.15, 0.4)), 1)]), rng, 1.0, 0.2)


@sound("pro", "Brand Tag Cinematic", 1, "Sonic logo: deep hit blooming into a wide, airy chord. Trailers and premium brands.", ["brand", "tag", "logo", "cinematic", "trailer"])
def tag_cine(rng, v):
    n = N(2.6)
    chord = sum(saw(hz(m) * (1 + dd), n, rng.random()) for m in (48, 55, 60, 64, 67) for dd in (-0.004, 0.004)) / 10
    chord = sweep(chord, glide(n, 300, 2400, 0.4), kind="lp") * adsr(n, 0.08, 0.6, 0.5, 1.6) * 0.35
    hit = add(body(1.2, 120, 35, 0.4, 0.9), bp(white(N(0.06), rng), 1000, 8000) * perc(N(0.06), 0.012) * 0.5)
    return room(seq([(0, st(hit), 1), (0, widen(chord, rng, 0.7), 1), (0.05, air(rng, 1.5, 4000, 1200, 0.1, 0.8, 0.12), 1)]), rng, 1.8, 0.25, 5000)


@sound("pro", "Brand Tag Minimal", 1, "Sonic logo: two clean glass notes. Quiet, confident, minimal brands.", ["brand", "tag", "logo", "minimal", "clean"])
def tag_minimal(rng, v):
    return room(seq([(0, glass(rng, hz(84), 1.4, 0.45), 0.5), (0.16, glass(rng, hz(91), 1.8, 0.6), 0.55)]), rng, 1.2, 0.22, 10000)


@sound("pro", "Brand Tag Playful", 1, "Sonic logo: bouncy rising pops with a sparkle. Fun brands and kids' content.", ["brand", "tag", "logo", "playful", "fun"])
def tag_playful(rng, v):
    pops = [(i * 0.09, shape_pop(rng, [2, 0, 1][i % 3]), 0.7) for i in range(3)]
    return room(seq(pops + [(0.3, glass(rng, hz(96), 0.8, 0.2), 0.3), (0.32, glass(rng, hz(100), 0.6, 0.15), 0.15)]), rng, 0.6, 0.15)


@sound("pro", "Follow Tag", 1, "Tap, bubble and a bright chime: the 'follow / subscribe' moment.", ["follow", "subscribe", "cta", "tag", "like"])
def follow_tag(rng, v):
    return room(seq([(0, thock(rng, 280, 140, 0.02, 0.2), 0.8), (0.08, shape_pop(rng, 0), 0.6),
                     (0.18, marimba(rng, hz(88), 0.8, 0.25), 0.4), (0.27, marimba(rng, hz(93), 1.0, 0.3), 0.45)]), rng, 0.8, 0.18)


@sound("pro", "End Card Bloom", 1, "Soft whoosh blooming into a shimmering chord and sparkle. End cards and outros.", ["end card", "outro", "bloom", "logo", "shimmer"])
def end_bloom(rng, v):
    w = whoosh(rng, 0.6, 500, 5000, 4000, 0.9, 0.8, (-0.4, 0.3), color=-0.6, a_pow=2, r_pow=0.5, air=0.5)
    n = N(2.2)
    pad = sum(sine(hz(m) * (1 + dd), n, rng.random() * 6) for m in (60, 67, 71, 74, 79) for dd in (-0.0025, 0.0025)) / 10
    pad = lp(pad, 3500) * adsr(n, 0.2, 0.5, 0.5, 1.2) * 0.8
    sp = seq([(rng.uniform(0, 0.8), pan(glass(rng, hz(rng.choice(PENTA[6:])), 0.5, 0.08), rng.uniform(-0.8, 0.8)), 0.12) for _ in range(12)])
    return room(seq([(0, w, 0.6), (0.55, widen(pad, rng, 0.7), 1), (0.6, sp, 1), (0.55, st(body(0.6, 90, 45, 0.2, 0.35)), 1)]), rng, 1.4, 0.22)
