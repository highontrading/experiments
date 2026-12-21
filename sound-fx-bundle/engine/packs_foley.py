"""Pack 10: Foley & Ambience, procedural (physically-inspired) foley and seamless ambience loops."""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, colored, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, square, glide,
                   reverb, mix, white, pink, brown, widen, fade, pad_to, hz, partials, crush, tri, peak, adsr)
from kit import thump, crack, click, wood, whoosh


def loopify(x, d, xf=0.5):
    """Make a seamless loop of length d from a signal of length >= d + xf (equal-power crossfade)."""
    x = st(x)
    n, k = N(d), N(xf)
    y = x[:n].copy()
    a = np.sin(np.linspace(0, np.pi / 2, k))[:, None]
    y[:k] = x[:k] * a + x[n:n + k] * np.cos(np.linspace(0, np.pi / 2, k))[:, None]
    return y


def scatter(rng, d, rate, make, pans=(-0.9, 0.9), gain=(0.3, 1.0)):
    """Poisson-scatter short events across d seconds."""
    out = np.zeros((N(d), 2))
    t = rng.exponential(1 / rate)
    while t < d:
        out = mix((0, out, 1), (t, pan(make(), rng.uniform(*pans)), rng.uniform(*gain)))
        t += rng.exponential(1 / rate)
    return out[: N(d)]


# ---------------------------------------------------------------- camera & film
@sound("foley", "Camera Shutter", 2, "DSLR shutter: mirror slap and curtain. Photos, freeze-frames, snapshots.",
       ["camera", "shutter", "photo", "snapshot"])
def shutter(rng, v):
    def mech(f, g):
        return add(crack(rng, 0.03, 1500, 9000, 0.003), peak(white(N(0.04), rng) * perc(N(0.04), 0.006), f, 4) * g,
                   thump(0.06, 300, 160, 0.008, 0.012, 1.0) * 0.4)
    gap = [0.07, 0.12][v]
    y = mix((0, mech(1700, 1.2), 1), (gap, mech(2300, 0.9), 0.8))
    return reverb(y, rng, 0.25, 0.08, 6000)


@sound("foley", "Camera Flash", 1, "Flash charging whine, then the pop.", ["flash", "camera", "charge", "paparazzi"])
def flash(rng, v):
    n = N(0.9)
    whine = sine(glide(n, 1800, 9000, 0.6), n) * np.linspace(0.1, 0.5, n) * 0.25
    pop = add(crack(rng, 0.04, 800, 10000, 0.004) * 1.4, thump(0.08, 400, 200, 0.01, 0.015))
    return reverb(mix((0, whine, 1), (0.95, pop, 1)), rng, 0.4, 0.1)


@sound("foley", "Instant Camera", 1, "Instant-camera shutter and the motor ejecting the print.", ["polaroid", "instant", "print", "camera"])
def instant_camera(rng, v):
    n = N(1.1)
    t = T(n)
    motor = bp(saw(140 + 8 * np.sin(2 * np.pi * 3 * t), n), 300, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 42 * t) ** 2)
    motor = motor * adsr(n, 0.05, 0.1, 0.8, 0.12) * 0.5
    return reverb(mix((0, shutter(rng, 0), 0.9), (0.18, motor, 1), (1.3, click(rng, 1600, 0.03, 0.004), 0.6)), rng, 0.3, 0.08)


@sound("foley", "Film Projector", 1, "Seamless loop of an old film projector: frame clatter and motor.", ["projector", "film", "vintage", "loop"],
       loop=True, peak_db=-3.0)
def projector(rng, v):
    d, xf = 4.0, 0.3
    n = N(d + xf)
    t = T(n)
    out = np.zeros((n, 2))
    fps = 24
    for i in range(int((d + xf) * fps)):
        c = click(rng, rng.uniform(1100, 1500), 0.02, 0.0025, 3) * (0.7 + 0.3 * (i % 2))
        out = mix((0, out, 1), (i / fps + rng.normal(0, 0.0008), c, 0.5))[:n]
    hum = (sine(120, n) * 0.08 + saw(60, n) * 0.03)
    whir = bp(pink(n, rng), 400, 2500) * 0.15 * (1 + 0.1 * np.sin(2 * np.pi * 0.5 * t))
    y = out + st(hum + whir)
    return loopify(reverb(y, rng, 0.3, 0.1, tail=False), d, xf)


# ---------------------------------------------------------------- paper & desk
@sound("foley", "Page Flip", 2, "Turning a page of a book or magazine.", ["page", "paper", "book", "flip"])
def page_flip(rng, v):
    d = [0.38, 0.5][v]
    n = N(d)
    t = T(n)
    flutter = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * rng.uniform(25, 40) * t))
    y = sweep(white(n, rng), glide(n, 1200, 5000, 0.7), 1.3, "bp") * swell(n, 0.6, 1.4, 1.2) * flutter
    snap = bp(white(N(0.03), rng), 2000, 8000) * perc(N(0.03), 0.006)
    return reverb(mix((0, pan(y, np.linspace(-0.3, 0.3, n)), 1), (d * 0.9, snap, 0.6)), rng, 0.25, 0.08)


@sound("foley", "Paper Crumple", 1, "Crumpling a sheet of paper into a ball.", ["paper", "crumple", "crush", "trash"])
def crumple(rng, v):
    d = 1.2
    def crk():
        k = N(rng.uniform(0.004, 0.02))
        return bp(white(k, rng), rng.uniform(800, 2500), rng.uniform(4000, 11000)) * perc(k, 0.003)
    out = scatter(rng, d, 160, crk, (-0.3, 0.3), (0.2, 1.0))
    out = out * swell(len(out), 0.5, 0.6, 1.0)[:, None]
    return reverb(out, rng, 0.2, 0.06)


@sound("foley", "Pen Click", 1, "Retractable pen click.", ["pen", "click", "office"])
def pen_click(rng, v):
    return mix((0, click(rng, 3000, 0.02, 0.0015, 5), 0.8), (0.06, click(rng, 2400, 0.02, 0.0015, 5), 0.7))


@sound("foley", "Light Switch", 1, "Wall light switch flick.", ["light", "switch", "on", "off"])
def light_switch(rng, v):
    return reverb(add(click(rng, 1900, 0.03, 0.002, 4), thump(0.05, 250, 120, 0.008, 0.01) * 0.3), rng, 0.3, 0.1)


@sound("foley", "Zipper", 1, "Zip being pulled closed.", ["zip", "zipper", "bag", "jacket"])
def zipper(rng, v):
    d = 0.6
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        rate = 160 + 120 * np.sin(np.pi * t / d)
        k = N(0.006)
        out = mix((0, out, 1), (t, bp(white(k, rng), 2000, 9000) * perc(k, 0.0015), rng.uniform(0.5, 1)))
        t += 1 / rate
    return reverb(out, rng, 0.2, 0.06)


@sound("foley", "Phone Vibrate", 1, "Phone buzzing on a wooden table, twice.", ["phone", "vibrate", "buzz", "call"])
def vibrate(rng, v):
    one = N(0.42)
    t = T(one)
    m = saw(160 + 4 * np.sin(2 * np.pi * 7 * t), one) * adsr(one, 0.02, 0.02, 1, 0.04)
    rattle = peak(m, 320, 6) * 0.6 + peak(m, 900, 8) * 0.3 + lp(m, 400) * 0.6
    return reverb(mix((0, rattle, 0.7), (0.62, rattle, 0.7)), rng, 0.2, 0.06)


# ---------------------------------------------------------------- people & places
@sound("foley", "Footsteps", 1, "Four footsteps on a hard floor in a room.", ["footsteps", "walk", "steps", "floor"])
def footsteps(rng, v):
    out = np.zeros((1, 2))
    for i in range(4):
        heel = add(lp(white(N(0.06), rng), 1500) * perc(N(0.06), 0.01) * 0.8, thump(0.1, 110, 70, 0.01, 0.02, 1.0) * 0.5)
        toe = bp(white(N(0.04), rng), 600, 4000) * perc(N(0.04), 0.008) * 0.45
        out = mix((0, out, 1), (i * 0.55 + rng.normal(0, 0.01), pan(heel, (-1) ** i * 0.15), 1), (i * 0.55 + 0.07, pan(toe, (-1) ** i * 0.15), 1))
    return reverb(out, rng, 0.7, 0.18, 4000)


@sound("foley", "Door Knock", 1, "Three knocks on a wooden door.", ["knock", "door", "wood", "visitor"])
def knock(rng, v):
    def k():
        ex = white(N(0.15), rng) * perc(N(0.15), 0.003)
        return add(peak(ex, 180, 6) * 2, peak(ex, 420, 8) * 1.2, peak(ex, 1100, 10) * 0.5, thump(0.15, 160, 110, 0.01, 0.03) * 0.5)
    return reverb(mix((0, k(), 1), (0.22, k(), 0.9), (0.42, k(), 1.0)), rng, 0.5, 0.12, 3500)


@sound("foley", "Applause", 1, "Small room of people clapping (about 4 s).", ["applause", "clapping", "crowd", "cheer"], peak_db=-2.0)
def applause(rng, v):
    d = 4.0
    def clap():
        k = N(0.05)
        return bp(white(k, rng), rng.uniform(700, 1200), rng.uniform(3000, 6000)) * perc(k, rng.uniform(0.006, 0.012))
    out = scatter(rng, d, 140, clap, (-0.9, 0.9), (0.2, 1.0))
    e = adsr(len(out), 0.3, 0.3, 0.85, 1.4)
    return reverb(out * e[:, None], rng, 1.0, 0.25, 5000)


# ---------------------------------------------------------------- small sounds
@sound("foley", "Water Drop", 2, "Single, round water droplet.", ["water", "drop", "drip", "liquid"])
def water_drop(rng, v):
    n = N(0.12)
    f0 = [700, 1000][v]
    f = f0 * (1 + 1.4 * (1 - np.exp(-T(n) / 0.015)))
    y = sine(f, n) * perc(n, 0.03, 0.001)
    return reverb(y, rng, 0.8, 0.25, 6000)


@sound("foley", "Clock Ticking", 1, "Seamless 4 s loop of a mechanical clock tick-tock.", ["clock", "tick", "time", "loop"],
       loop=True, peak_db=-3.0)
def clock(rng, v):
    d = 4.0
    out = np.zeros((N(d + 0.5), 2))
    for i in range(9):
        c = add(click(rng, [2600, 2100][i % 2], 0.03, 0.002, 6), wood(rng, [1800, 1500][i % 2], 0.05, 0.008) * 0.3)
        out = mix((0, out, 1), (i * 0.5 + 0.02, c, 0.8))[: N(d + 0.5)]
    return loopify(reverb(out, rng, 0.5, 0.15, tail=False), d, 0.05)


# ---------------------------------------------------------------- ambience loops
@sound("foley", "Rain", 1, "Seamless 8 s loop of steady rain with close droplets.", ["rain", "weather", "ambience", "loop", "calm"],
       loop=True, peak_db=-3.0)
def rain(rng, v):
    d, xf = 8.0, 1.0
    n = N(d + xf)
    bed = add(hp(lp(pink(n, rng), 6000), 300) * 0.22, bp(white(n, rng), 3000, 9000) * 0.05)
    drops = scatter(rng, d + xf, 90, lambda: bp(white(N(0.01), rng), rng.uniform(1500, 4000), 10000) * perc(N(0.01), 0.002),
                    (-0.9, 0.9), (0.05, 0.4))
    y = add(widen(bed, rng, 0.9), drops)
    return loopify(y, d, xf)


@sound("foley", "Wind", 1, "Seamless 8 s loop of outdoor wind with soft gusts.", ["wind", "outdoor", "ambience", "loop"],
       loop=True, peak_db=-3.0)
def wind(rng, v):
    d = 8.0
    n = N(d)
    t = T(n)
    g = 0.6 + 0.4 * np.sin(2 * np.pi * t / d) * np.sin(2 * np.pi * 2 * t / d + 1)
    fc = 350 + 500 * g
    L = sweep(brown(n, rng), fc, 0.9, "bp") + sweep(pink(n, rng), fc * 2.6, 0.2, "bp") * 0.4
    R = sweep(brown(n, rng), fc * 1.08, 0.9, "bp") + sweep(pink(n, rng), fc * 2.4, 0.2, "bp") * 0.4
    y = np.stack([L, R], 1) * (0.5 + 0.5 * g)[:, None]
    # noise is not periodic: crossfade the tail into the head
    ext = np.concatenate([y, y[: N(1.0)]])
    return loopify(ext, d, 1.0)


@sound("foley", "Fireplace", 1, "Seamless 8 s loop of a crackling fireplace.", ["fire", "crackle", "cozy", "ambience", "loop"],
       loop=True, peak_db=-3.0)
def fireplace(rng, v):
    d, xf = 8.0, 1.0
    n = N(d + xf)
    t = T(n)
    roar = lp(brown(n, rng), 350) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.31 * t)) * 0.5
    hiss = bp(white(n, rng), 2500, 8000) * 0.03
    def pop_():
        k = N(rng.uniform(0.003, 0.015))
        return bp(white(k, rng), rng.uniform(500, 2500), rng.uniform(5000, 12000)) * perc(k, 0.002)
    crackles = scatter(rng, d + xf, 22, pop_, (-0.6, 0.6), (0.2, 1.0))
    bursts = scatter(rng, d + xf, 1.2, lambda: scatter(rng, 0.25, 60, pop_, (-0.3, 0.3), (0.1, 0.6)), (-0.5, 0.5), (0.5, 1))
    y = add(widen(roar + hiss, rng, 0.8), crackles, bursts[:n])
    return loopify(reverb(y, rng, 0.4, 0.1, tail=False), d, xf)


@sound("foley", "Ocean Waves", 1, "Seamless 8 s loop of waves rolling onto a beach.", ["ocean", "waves", "beach", "sea", "loop"],
       loop=True, peak_db=-3.0)
def ocean(rng, v):
    d = 8.0
    n = N(d)
    t = T(n)
    w = 0.5 - 0.5 * np.cos(2 * np.pi * t / d)
    w = w ** 1.6
    L = sweep(pink(n, rng), 250 + 2600 * w, kind="lp", order=2) * (0.15 + 0.85 * w)
    R = sweep(pink(n, rng), 230 + 2400 * np.roll(w, N(0.15)), kind="lp", order=2) * (0.15 + 0.85 * np.roll(w, N(0.15)))
    foam = hp(white(n, rng), 3000) * np.roll(w, N(0.6)) ** 3 * 0.12
    y = np.stack([L + foam, R + foam], 1)
    ext = np.concatenate([y, y[: N(0.5)]])
    return loopify(ext, d, 0.5)


@sound("foley", "Room Tone", 1, "Seamless 8 s loop of quiet room air. Fills dead silence between cuts.", ["room tone", "silence", "air", "loop"],
       loop=True, peak_db=-12.0)
def room_tone(rng, v):
    d = 8.0
    n = N(d + 1)
    y = add(lp(brown(n, rng), 250) * 0.6, bp(pink(n, rng), 300, 4000) * 0.08, st(sine(60, n) * 0.01 + sine(120, n) * 0.006))
    return loopify(widen(y.mean(1), rng, 0.9), d, 1.0)


@sound("foley", "City Ambience", 1, "Seamless 8 s loop of distant city traffic.", ["city", "traffic", "street", "urban", "loop"],
       loop=True, peak_db=-3.0)
def city(rng, v):
    d, xf = 8.0, 1.5
    n = N(d + xf)
    rumble = widen(lp(brown(n, rng), 300) * 0.5, rng, 0.9)
    cars = np.zeros((n, 2))
    for at in rng.uniform(-1, d, 5):
        dur = rng.uniform(2.5, 4.0)
        c = whoosh(rng, dur, 150, 900, 200, 0.5, 1.4, (rng.choice([-0.8, 0.8]), 0), color=-1.5)
        c = lp(c, 2500)
        if at < 0:
            c, at = c[N(-at):], 0
        cars = mix((0, cars, 1), (at, c, rng.uniform(0.25, 0.5)))[:n]
    horn = lp(square(392, N(0.35)) + square(494, N(0.35)), 1500) * adsr(N(0.35), 0.01, 0.05, 0.8, 0.1) * 0.05
    y = mix((0, rumble, 1), (0, pad_to(cars, n), 1), (rng.uniform(1, 6), reverb(horn, rng, 1.5, 0.5), 1))[:n]
    return loopify(y, d, xf)


@sound("foley", "Vinyl Crackle", 1, "Seamless 6 s loop of vinyl crackle and hiss. Lay under a scene for a retro feel.",
       ["vinyl", "crackle", "retro", "lofi", "loop"], loop=True, peak_db=-6.0)
def vinyl(rng, v):
    d, xf = 6.0, 0.5
    n = N(d + xf)
    hiss = bp(white(n, rng), 3000, 12000) * 0.03
    rumble = lp(brown(n, rng), 80) * 0.05 * (1 + 0.3 * np.sin(2 * np.pi * 0.555 * T(n)))
    def p():
        k = N(rng.uniform(0.0008, 0.004))
        return hp(white(k, rng), 1200) * perc(k, 0.0006)
    pops = scatter(rng, d + xf, 30, p, (-0.4, 0.4), (0.1, 1.0))
    return loopify(add(widen(hiss + rumble, rng, 0.7), pops), d, xf)
