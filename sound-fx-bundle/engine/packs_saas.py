"""Pack 11: SaaS & UI Motion. Premium product-video sounds: soft, glassy, short and tuned to one key.

Every tonal sound sits in C major pentatonic (C D E G A), so any of them can be layered in one edit without
clashing. Transients are rounded (no harsh clicks), lows are a soft 'thock' you feel more than hear, and every
sound gets a small, dark room so it sits inside a mix rather than on top of it.
"""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, glide, reverb, mix,
                   white, pink, widen, fade, hz, partials, echo, tri, fm, peak, adsr)
from kit import whoosh, click

PENTA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96]       # C5 … C7, C major pentatonic


def room(x, rng, decay=0.35, mix_=0.12, damp=7000):
    return reverb(x, rng, decay, mix_, damp, pre=0.006)


def glass(rng, f, d=0.4, decay=0.07, bright=1.0):
    """Glassy tuned ping: near-harmonic partials, very fast decay, soft rounded strike."""
    n = N(d)
    y = partials(f, n, [(1, 1, 1), (2.005, 0.28 * bright, 0.55), (3.99, 0.1 * bright, 0.3), (5.98, 0.04 * bright, 0.2)],
                 rng, decay)
    k = N(0.0015)
    y[:k] *= np.linspace(0, 1, k)              # 1.5 ms attack: rounded, never a click
    return y


def thock(rng, f0=300, f1=130, tau=0.035, body=0.4):
    """The soft, felt low 'thock' of a premium button or haptic."""
    n = N(0.25)
    t = T(n)
    f = f1 + (f0 - f1) * np.exp(-t / 0.012)
    y = sine(f, n) * perc(n, tau, 0.0012)
    y = add(y, lp(white(N(0.03), rng), 1400) * perc(N(0.03), 0.005) * body)
    return lp(sat(y, 1.3), 5000)


def tick(rng, f=1800, g=1.0):
    """Haptic tick: a tiny sine with a whisper of click on top."""
    n = N(0.05)
    y = sine(f, n) * perc(n, 0.004, 0.0004) + click(rng, f * 2.4, 0.05, 0.0006, 5)[:n] * 0.12
    return y * g


def marimba(rng, f, d=1.0, decay=0.22):
    n = N(d)
    y = partials(f, n, [(1, 1, 1), (3.93, 0.32, 0.28), (9.2, 0.07, 0.12)], rng, decay)
    k = N(0.002)
    y[:k] *= np.linspace(0, 1, k)
    mallet = bp(white(N(0.01), rng), f, min(f * 4, 16000)) * perc(N(0.01), 0.0015) * 0.12
    return add(y, mallet)


def seq(events):
    out = np.zeros((1, 2))
    for at, sig, g in events:
        out = mix((0, out, 1), (at, sig, g))
    return out


# ---------------------------------------------------------------- taps, clicks, haptics
@sound("saas", "Glass Tap", 3, "Tiny tuned glass tap for taps, selects and micro-interactions. 01 C7, 02 A6, 03 E6.",
       ["tap", "glass", "select", "micro interaction", "ui"])
def glass_tap(rng, v):
    f = hz([96, 93, 88][v])
    y = add(glass(rng, f, 0.35, 0.06), sine(f / 4, N(0.06)) * perc(N(0.06), 0.012) * 0.25)
    return room(pan(y, [0.1, -0.1, 0.0][v]), rng, 0.4, 0.14)


@sound("saas", "Soft Thock", 2, "Felt, rounded low tap. The premium-button feel, great on any press.",
       ["thock", "press", "haptic", "button", "soft"])
def soft_thock(rng, v):
    return room(st(thock(rng, [320, 260][v], [140, 110][v])), rng, 0.25, 0.08, 4000)


@sound("saas", "Haptic Tick", 2, "Very short haptic tick. Use one per step, item or frame. 01 light, 02 deeper.",
       ["tick", "haptic", "step", "micro"])
def haptic_tick(rng, v):
    return room(st(tick(rng, [1900, 1300][v])), rng, 0.2, 0.06)


@sound("saas", "Trackpad Click", 1, "Deep, satisfying trackpad click with its soft release.",
       ["click", "trackpad", "cursor", "mouse", "press"])
def trackpad_click(rng, v):
    down = add(thock(rng, 220, 95, 0.02, 0.3), click(rng, 3400, 0.02, 0.0008, 5) * 0.35,
               peak(white(N(0.03), rng) * perc(N(0.03), 0.003), 900, 4) * 0.5)
    up = add(click(rng, 3900, 0.02, 0.0007, 5) * 0.22, thock(rng, 300, 180, 0.012, 0.1) * 0.35)
    return room(seq([(0, down, 1), (0.075, up, 1)]), rng, 0.25, 0.08)


@sound("saas", "Button Press", 1, "Press and release of a clean UI button.", ["button", "press", "cta", "click"])
def button_press(rng, v):
    press = add(thock(rng, 280, 150, 0.022, 0.25), click(rng, 2600, 0.02, 0.001, 4) * 0.25)
    rel = add(glass(rng, hz(91), 0.2, 0.025, 0.5) * 0.25, click(rng, 3600, 0.02, 0.0008, 5) * 0.15)
    return room(seq([(0, press, 1), (0.085, rel, 1)]), rng, 0.3, 0.1)


@sound("saas", "Hover", 1, "Airy whisper-blip for hovers and highlights.", ["hover", "highlight", "cursor", "air"])
def hover(rng, v):
    n = N(0.12)
    y = add(sine(glide(n, 3000, 3400), n) * perc(n, 0.012, 0.004) * 0.5, bp(white(n, rng), 6000, 12000) * perc(n, 0.02, 0.006) * 0.12)
    return room(pan(y, 0.15), rng, 0.3, 0.12)


@sound("saas", "Glass Toggle", 2, "Toggle with a felt low tap and a glass tick. 01 switches on (rising), 02 off (falling).",
       ["toggle", "switch", "on", "off", "settings"])
def glass_toggle(rng, v):
    lo, hi = thock(rng, 300, 140, 0.025, 0.25), glass(rng, hz(88 if v == 0 else 81), 0.3, 0.05)
    parts = [(0, lo, 1), (0.04, hi, 0.55)] if v == 0 else [(0, hi, 0.5), (0.04, lo, 0.9)]
    return room(seq(parts), rng, 0.3, 0.1)


@sound("saas", "Lock Click", 1, "Crisp double click of something locking into place.", ["lock", "snap", "secure", "confirm"])
def lock_click(rng, v):
    a = add(click(rng, 2800, 0.02, 0.0009, 5) * 0.5, thock(rng, 260, 130, 0.016, 0.2))
    b = add(click(rng, 3300, 0.02, 0.0008, 5) * 0.4, thock(rng, 220, 110, 0.02, 0.2) * 0.8)
    return room(seq([(0, a, 0.8), (0.045, b, 1)]), rng, 0.25, 0.08)


# ---------------------------------------------------------------- scroll, drag, data
@sound("saas", "Picker Scroll", 1, "Scroll-wheel picker: ticks that slow down and settle.", ["picker", "scroll", "wheel", "date picker", "ticks"])
def picker_scroll(rng, v):
    out, t, gap = [], 0.0, 0.032
    for i in range(14):
        out.append((t, pan(tick(rng, 1700 * rng.uniform(0.96, 1.04), 1 - i * 0.03), -0.2 + i * 0.03), 1))
        t += gap
        gap *= 1.13
    out.append((t + 0.02, thock(rng, 260, 140, 0.02, 0.15), 0.6))
    return room(seq(out), rng, 0.25, 0.08)


@sound("saas", "Slider Drag", 1, "Ticks climbing in pitch as a slider moves, landing on a soft stop.", ["slider", "drag", "volume", "range"])
def slider_drag(rng, v):
    out = []
    for i in range(12):
        f = 900 * (2400 / 900) ** (i / 11)
        out.append((i * 0.05, pan(sine(f, N(0.03)) * perc(N(0.03), 0.006, 0.0006), -0.4 + i * 0.07), 0.55))
    n = N(0.6)
    air = sweep(white(n, rng), glide(n, 2000, 6000), 0.5, "bp") * swell(n, 0.5, 1, 1) * 0.06
    out += [(0, air, 1), (0.6, thock(rng, 280, 150, 0.02, 0.2), 0.7)]
    return room(seq(out), rng, 0.3, 0.1)


@sound("saas", "Data Ticks", 1, "Soft, tuned ticks of data streaming in. Loading, syncing, AI thinking.", ["data", "loading", "sync", "ai", "stream"])
def data_ticks(rng, v):
    out, t = [], 0.0
    while t < 1.1:
        f = hz(rng.choice(PENTA[5:]))
        out.append((t, pan(sine(f, N(0.03)) * perc(N(0.03), 0.005, 0.0006), rng.uniform(-0.6, 0.6)), rng.uniform(0.15, 0.4)))
        t += rng.uniform(0.022, 0.05)
    return fade(room(seq(out), rng, 0.4, 0.14), 0.02, 0.15)


@sound("saas", "Number Roll", 1, "Mechanical counter rolling up and settling, for metrics and stats.", ["counter", "number", "metrics", "stats", "count up"])
def number_roll(rng, v):
    out, t = [], 0.0
    for i in range(18):
        k = add(click(rng, 2700 * rng.uniform(0.95, 1.05), 0.02, 0.0012, 6) * 0.5, peak(white(N(0.02), rng) * perc(N(0.02), 0.002), 1200, 4) * 0.4)
        out.append((t, k, 0.7))
        t += 0.028 + 0.05 * (i / 17) ** 3
    out.append((t + 0.02, glass(rng, hz(91), 0.5, 0.12), 0.45))
    return room(seq(out), rng, 0.3, 0.1)


@sound("saas", "Soft Keys", 1, "Low-profile keyboard typing: soft, deep and premium.", ["typing", "keyboard", "keys", "prompt", "soft"])
def soft_keys(rng, v):
    out, t = [], 0.0
    for i in range(13):
        j = rng.uniform(0.9, 1.1)
        k = add(lp(white(N(0.02), rng), 2500) * perc(N(0.02), 0.004) * 0.7, peak(white(N(0.04), rng) * perc(N(0.04), 0.005), 600 * j, 3) * 0.5,
                click(rng, 3800 * j, 0.02, 0.0007, 5) * 0.12)
        out.append((t, pan(k, rng.uniform(-0.25, 0.25)), rng.uniform(0.7, 1.0)))
        t += rng.uniform(0.07, 0.13) + (0.15 if rng.random() < 0.1 else 0)
    return room(seq(out), rng, 0.25, 0.07, 4000)


# ---------------------------------------------------------------- motion: swishes, slides, snaps
@sound("saas", "Micro Swish", 2, "Short, bright, airy swish for cards, chips and fast UI moves.", ["swish", "swipe", "card", "fast", "air"])
def micro_swish(rng, v):
    y = whoosh(rng, [0.24, 0.3][v], 1600, 7500, 3200, 0.45, 0.55, [(-0.35, 0.35), (0.35, -0.35)][v], color=-0.3, air=0.7, nper=512)
    return room(y, rng, 0.3, 0.1, 9000)


@sound("saas", "Panel Slide", 1, "Soft slide of a panel or drawer, landing with a quiet lock.", ["panel", "drawer", "slide", "sheet", "menu"])
def panel_slide(rng, v):
    w = whoosh(rng, 0.42, 380, 2600, 900, 0.5, 0.8, (-0.4, 0.2), color=-1.0, air=0.25)
    return room(seq([(0, w, 0.8), (0.36, lock_click(rng, 0), 0.55)]), rng, 0.3, 0.08)


@sound("saas", "Magnet Snap", 1, "An element zips into place and snaps. Drag and drop, alignment.", ["snap", "magnet", "drop", "align", "place"])
def magnet_snap(rng, v):
    n = N(0.13)
    zip_ = sweep(white(n, rng), glide(n, 1500, 7000), 0.5, "bp") * swell(n, 0.95, 2, 0.3) * 0.5
    snap = add(bp(white(N(0.02), rng), 2000, 9000) * perc(N(0.02), 0.002) * 0.6, thock(rng, 340, 160, 0.018, 0.2))
    return room(seq([(0, zip_, 1), (0.12, snap, 1)]), rng, 0.25, 0.08)


@sound("saas", "Drop In", 1, "A card or element lands softly on the screen.", ["drop", "land", "card", "place", "soft"])
def drop_in(rng, v):
    y = add(lp(sat(sine(glide(N(0.3), 150, 60, 0.4), N(0.3)) * perc(N(0.3), 0.06, 0.003), 1.2), 900),
            click(rng, 2000, 0.02, 0.002, 4) * 0.2)
    return room(st(y), rng, 0.3, 0.1, 3000)


@sound("saas", "Send", 1, "Upward airy swoosh ending in a soft pop: message sent, file uploaded, published.", ["send", "upload", "publish", "sent", "share"])
def send(rng, v):
    w = whoosh(rng, 0.32, 900, 6500, 6000, 0.88, 0.6, (-0.1, 0.3), color=-0.4, a_pow=2.0, r_pow=0.6, air=0.6)
    n = N(0.08)
    pop = sine(glide(n, hz(84), hz(96), 0.3), n) * perc(n, 0.025, 0.002) * 0.6
    return room(echo(seq([(0, w, 0.7), (0.28, pop, 1)]), 0.11, 0.18, 2), rng, 0.35, 0.1)


@sound("saas", "Glass Swipe", 1, "Sideways swipe across glass with a tick at the start.", ["swipe", "glass", "carousel", "page", "slide"])
def glass_swipe(rng, v):
    w = whoosh(rng, 0.3, 1200, 5200, 2000, 0.35, 0.6, (0.5, -0.5), color=-0.5, air=0.5, nper=512)
    return room(seq([(0, glass(rng, hz(91), 0.2, 0.03), 0.3), (0.01, w, 0.8)]), rng, 0.3, 0.1)


@sound("saas", "Zoom Glass", 1, "Smooth glassy zoom with a rising tone. Zoom into a screen or a feature.", ["zoom", "focus", "scale", "feature"])
def zoom_glass(rng, v):
    n = N(0.5)
    f = glide(n, 520, 1560, 1.4)
    tone = (sine(f, n) + 0.25 * sine(f * 2, n)) * swell(n, 0.85, 1.6, 1.2) * 0.25
    air = sweep(white(n, rng), glide(n, 1500, 8000, 1.4), 0.6, "bp") * swell(n, 0.85, 1.6, 1.2) * 0.25
    return room(seq([(0, widen(add(tone, air), rng, 0.5), 1), (0.45, glass(rng, hz(91), 0.3, 0.06), 0.5)]), rng, 0.4, 0.12)


# ---------------------------------------------------------------- open, close, morph
@sound("saas", "Modal Open", 1, "A dialog or popover blooms open: soft swell into a rounded pop.", ["modal", "open", "popover", "dialog", "expand"])
def modal_open(rng, v):
    n = N(0.32)
    sw = add(sine(glide(n, hz(67), hz(79), 0.7), n) * swell(n, 0.95, 1.8, 0.3) * 0.3,
             sweep(white(n, rng), glide(n, 1000, 5000), 0.5, "bp") * swell(n, 0.95, 2, 0.3) * 0.12)
    m = N(0.1)
    pop = sine(glide(m, hz(79), hz(91), 0.25), m) * perc(m, 0.03, 0.002) * 0.6
    return room(seq([(0, widen(sw, rng, 0.4), 1), (0.3, pop, 1), (0.3, glass(rng, hz(96), 0.3, 0.05), 0.25)]), rng, 0.45, 0.14)


@sound("saas", "Modal Close", 1, "The dialog folds away: quick falling air and a soft low tap.", ["modal", "close", "dismiss", "collapse"])
def modal_close(rng, v):
    w = whoosh(rng, 0.22, 4000, 3000, 700, 0.2, 0.6, (0.1, -0.1), color=-0.6, air=0.4, nper=512)
    return room(seq([(0, w, 0.6), (0.17, thock(rng, 260, 120, 0.025, 0.2), 0.8)]), rng, 0.3, 0.1)


@sound("saas", "Morph", 2, "Liquid shape morph with a gliding, vowel-like tone. 01 grows, 02 shrinks.", ["morph", "shape", "liquid", "blob", "transform"])
def morph(rng, v):
    n = N(0.55)
    t = T(n)
    a, b = (hz(67), hz(79)) if v == 0 else (hz(79), hz(67))
    f = glide(n, a, b, 0.8) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t) * np.exp(-t / 0.3))
    src = tri(f, n) * 0.6 + sine(f * 2, n) * 0.2
    fc = glide(n, 700, 1600) if v == 0 else glide(n, 1600, 700)
    y = sweep(src, fc, 0.7, "bp") * 1.6 + src * 0.25
    y = y * swell(n, 0.4, 1.2, 1.5)
    return room(widen(y, rng, 0.35), rng, 0.4, 0.14)


@sound("saas", "Bubble", 1, "Round, polished bubble pop for chips, badges and reactions.", ["bubble", "pop", "badge", "chip", "reaction"])
def bubble(rng, v):
    n = N(0.12)
    f = hz(79) * (1 + 0.9 * (1 - np.exp(-T(n) / 0.01)))
    y = add(sine(f, n) * perc(n, 0.03, 0.0015), sine(f * 2, n) * perc(n, 0.012) * 0.12)
    return room(y, rng, 0.35, 0.12)


# ---------------------------------------------------------------- notifications, states
@sound("saas", "Notification", 2, "Two-note marimba notification, warm and premium.", ["notification", "alert", "message", "ping"])
def notification(rng, v):
    a, b = [(79, 86), (84, 91)][v]
    return room(seq([(0, marimba(rng, hz(a), 0.9), 0.6), (0.095, marimba(rng, hz(b), 1.1, 0.3), 0.7)]), rng, 0.7, 0.18)


@sound("saas", "Success", 1, "Three rising marimba notes topped with glass: done, saved, paid.", ["success", "done", "complete", "saved", "check"])
def success(rng, v):
    return room(seq([(0, marimba(rng, hz(84), 0.8), 0.5), (0.07, marimba(rng, hz(88), 0.8), 0.5),
                     (0.14, marimba(rng, hz(91), 1.2, 0.32), 0.6), (0.14, glass(rng, hz(96), 0.8, 0.25), 0.18)]), rng, 0.9, 0.2)


@sound("saas", "Error", 1, "Gentle two-tone error: soft, low and never harsh. Wrong password, failed check.", ["error", "wrong", "invalid", "failed", "shake"])
def error(rng, v):
    def tone(f, wob=False):
        n = N(0.16)
        t = T(n)
        y = (sine(f, n) * 0.7 + tri(f, n) * 0.3) * perc(n, 0.07, 0.004)
        if wob:
            y = y * (1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 18 * t)))
        return lp(y, 1600)
    return room(seq([(0, tone(hz(57)), 0.9), (0.12, tone(hz(53), True), 0.9)]), rng, 0.3, 0.1, 3000)


@sound("saas", "Glass Ding", 1, "Single bright glass ding with a long clean tail. Highlight a feature.", ["ding", "glass", "feature", "highlight", "key point"])
def glass_ding(rng, v):
    y = add(glass(rng, hz(91), 1.8, 0.55), glass(rng, hz(103), 1.0, 0.18) * 0.12)
    return room(widen(y, rng, 0.3), rng, 1.2, 0.24, 10000)


@sound("saas", "Loading Shimmer", 1, "Soft airy shimmer that builds while something loads, resolving on a glass tap.",
       ["loading", "progress", "shimmer", "build", "wait"])
def loading_shimmer(rng, v):
    d = 1.6
    n = N(d)
    u = np.linspace(0, 1, n)
    air = sweep(white(n, rng), glide(n, 2000, 9000, 1.2), 0.5, "bp") * u ** 1.6 * 0.12
    pad = (sine(hz(72), n) + sine(hz(79), n) * 0.7 + sine(hz(84), n) * 0.4) * u ** 1.3 * 0.05
    out, t = [(0, widen(add(air, pad), rng, 0.7), 1)], 0.1
    while t < d - 0.05:
        k = t / d
        out.append((t, pan(glass(rng, hz(rng.choice(PENTA[4:])), 0.25, 0.03), rng.uniform(-0.6, 0.6)), 0.08 + 0.2 * k))
        t += 0.14 - 0.09 * k
    out.append((d, glass(rng, hz(96), 0.6, 0.12), 0.5))
    return room(seq(out), rng, 0.6, 0.15)


@sound("saas", "Logo Bloom", 1, "Premium reveal: a soft major-nine bloom, air and glass, on a felt low pulse. For logos and end cards.",
       ["logo", "reveal", "bloom", "end card", "brand", "premium"])
def logo_bloom(rng, v):
    d = 2.4
    n = N(d)
    chord = [60, 64, 67, 71, 74]                    # Cmaj9
    pad = sum(sine(hz(m) * (1 + dd), n, rng.random() * 6) for m in chord for dd in (-0.0025, 0.0025)) / 10
    pad = lp(pad, 3500) * adsr(n, 0.3, 0.5, 0.55, 1.4)
    air = sweep(pink(n, rng), glide(n, 1500, 6000, 0.6), 0.8, "bp") * swell(n, 0.15, 1.5, 2.5) * 0.08
    pulse = lp(sine(glide(N(0.5), 90, 50, 0.5), N(0.5)) * perc(N(0.5), 0.12, 0.01), 300)
    out = [(0, widen(add(pad, air), rng, 0.7), 1), (0.3, pulse, 0.7)]
    for i, m in enumerate([91, 96, 98]):
        out.append((0.32 + i * 0.09, pan(glass(rng, hz(m), 0.9, 0.25), [-0.4, 0.4, 0.0][i]), 0.25))
    return room(seq(out), rng, 1.6, 0.25, 9000)
