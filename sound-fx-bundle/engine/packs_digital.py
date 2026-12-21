"""Packs 04-06: Glitch & Digital, UI & Interface, Typing & Text."""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, colored, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, square, glide,
                   reverb, mix, white, pink, brown, widen, varispeed, fade, pad_to, hz, partials, echo, crush, tri, fm,
                   peak, haas, GLOCK, CHIME, adsr)
from kit import whoosh, thump, crack, click, blip, bell, wood, chord_tone

# ============================================================== 04 GLITCH & DIGITAL


def _glitch_slices(rng, d, density=28, material=None):
    """Chop random tonal / noise material into stuttered, bit-crushed slices."""
    n = N(d)
    out = np.zeros(n)
    t = 0
    while t < n:
        ln = int(rng.uniform(0.008, 0.06) * SR)
        kind = rng.integers(0, 4)
        m = min(ln, n - t)
        if kind == 0:
            seg = square(rng.uniform(80, 2400), m, rng.uniform(0.1, 0.5))
        elif kind == 1:
            seg = crush(white(m, rng), int(rng.integers(2, 5)), int(rng.integers(2, 24)))
        elif kind == 2:
            seg = sine(glide(m, rng.uniform(200, 4000), rng.uniform(100, 6000)), m)
        else:
            seg = np.zeros(m) if rng.random() < 0.6 else saw(rng.uniform(40, 300), m)
        reps = int(rng.integers(1, 4))
        for r in range(reps):
            a = t + r * m
            if a >= n:
                break
            b = min(n, a + m)
            out[a:b] += seg[: b - a] * rng.uniform(0.4, 1.0)
        t += m * reps + int(rng.uniform(0, 1 / density) * SR)
    return out


@sound("glitch", "Glitch Burst", 3, "Chopped, stuttering digital glitch. Pair with glitch / RGB-split visuals.",
       ["glitch", "digital", "error", "rgb"])
def glitch_burst(rng, v):
    d = [0.5, 0.4, 0.65][v]
    y = _glitch_slices(rng, d)
    y = crush(y, 7, 2) * 0.8
    out = np.zeros((len(y), 2))
    seg = N(0.03)
    for i in range(0, len(y), seg):
        out[i:i + seg] = pan(y[i:i + seg], rng.uniform(-0.8, 0.8))
    return out


@sound("glitch", "Data Stutter", 2, "Rapid repeating stutter, like a frozen video buffer.", ["stutter", "buffer", "freeze"])
def data_stutter(rng, v):
    base = _glitch_slices(rng, 0.08)
    out = np.zeros(1)
    reps = [9, 14][v]
    for i in range(reps):
        ln = int(len(base) * (1 - i / (reps * 1.3)))
        out = add(out, np.concatenate([np.zeros(int(i * 0.045 * SR)), base[:ln] * (1 - i / reps * 0.5)]))
    return widen(crush(out, 6, 3), rng, 0.3)


@sound("glitch", "Bitcrush Zap", 2, "Lo-fi electric zap. Crunchy and 8-bit.", ["zap", "bitcrush", "8-bit", "electric"])
def bitcrush_zap(rng, v):
    d = 0.35
    n = N(d)
    f = glide(n, [2400, 900][v], [80, 2000][v], 0.5)
    y = (square(f, n) + 0.5 * saw(f * 1.01, n)) * perc(n, 0.12)
    return st(crush(y, 4, 6) * 0.7)


@sound("glitch", "Static Burst", 2, "TV static with mains hum. Channel changes, signal noise.", ["static", "tv", "noise", "channel"])
def static_burst(rng, v):
    d = [0.7, 1.2][v]
    n = N(d)
    t = T(n)
    hum = (sine(50, n) + 0.5 * sine(100, n) + 0.3 * sine(150, n)) * 0.25
    nz = bp(white(n, rng), 800, 9000) * (0.7 + 0.3 * (rng.random(n // 480 + 1).repeat(480)[:n]))
    y = (nz + hum) * adsr(n, 0.005, 0.05, 0.8, 0.08)
    return widen(y, rng, 0.6)


@sound("glitch", "Signal Loss", 1, "A tone breaks up and cuts out. Connection lost, call dropped.", ["signal", "lost", "drop out"])
def signal_loss(rng, v):
    d = 1.2
    n = N(d)
    tone = sine(1000, n) * 0.4
    gate = (rng.random(n // 240 + 1) > np.linspace(0, 1, n // 240 + 1) ** 0.7).repeat(240)[:n].astype(float)
    y = tone * gate + bp(white(n, rng), 1000, 6000) * (1 - gate) * 0.3 * np.linspace(0, 1, n)
    y[N(1.0):] *= 0
    return st(crush(y, 8, 2))


@sound("glitch", "Scan Beep", 1, "Scanner sweep with a confirmation beep. Face scan, barcode, analysis.", ["scan", "scanner", "analyze"])
def scan_beep(rng, v):
    d = 1.0
    n = N(d)
    t = T(n)
    sweepf = 1200 + 900 * np.sin(2 * np.pi * 1.5 * t)
    y = sine(sweepf, n) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t))
    y = pan(y, np.sin(2 * np.pi * 1.5 * t) * 0.6)
    beep = add(blip(2093, 0.09, "square"), np.zeros(1))
    return reverb(mix((0, y, 1), (d, beep, 0.5), (d + 0.12, blip(2637, 0.12, "square"), 0.5)), rng, 0.4, 0.12)


@sound("glitch", "Hologram On", 1, "Sci-fi hologram flickers to life.", ["hologram", "sci-fi", "on", "appear"])
def hologram_on(rng, v):
    d = 0.9
    n = N(d)
    u = np.linspace(0, 1, n)
    f = glide(n, 300, 1800, 0.7)
    flick = (rng.random(n // 600 + 1) > 0.3 * (1 - np.linspace(0, 1, n // 600 + 1))).repeat(600)[:n]
    y = (fm(f, 1.5, 2.0, n) * 0.4 + sine(f * 2, n) * 0.2) * flick * np.minimum(1, u * 3) * (1 - u) ** 0.5
    return reverb(widen(y, rng, 0.5), rng, 0.9, 0.2)


@sound("glitch", "Hologram Off", 1, "Hologram collapses and blinks out.", ["hologram", "sci-fi", "off", "disappear"])
def hologram_off(rng, v):
    d = 0.7
    n = N(d)
    u = np.linspace(0, 1, n)
    f = glide(n, 1800, 120, 0.5)
    flick = (rng.random(n // 600 + 1) > 0.4 * np.linspace(0, 1, n // 600 + 1)).repeat(600)[:n]
    y = (fm(f, 1.5, 2.5, n) * 0.4 + sine(f, n) * 0.2) * flick * (1 - u) ** 1.2
    return reverb(widen(y, rng, 0.5), rng, 0.8, 0.18)


@sound("glitch", "Digital Error", 2, "Harsh system-error buzz. Access denied, warnings, fails.", ["error", "denied", "warning", "buzz"])
def digital_error(rng, v):
    one = lambda f: sat(square(f, N(0.14)) * 0.6 + saw(f * 1.005, N(0.14)) * 0.4, 2.0) * adsr(N(0.14), 0.002, 0.02, 0.8, 0.02)
    if v == 0:
        y = mix((0, one(220), 1), (0.17, one(220), 1))
    else:
        y = mix((0, one(330), 1), (0.15, one(247), 1), (0.3, one(185), 1))
    return lp(crush(y, 8, 2), 6000)


@sound("glitch", "Data Stream", 1, "Computer processing chatter. Loading, hacking, AI thinking.", ["data", "computer", "processing", "ai"])
def data_stream(rng, v):
    d = 2.2
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        f = rng.choice([1047, 1319, 1568, 2093, 2637, 3136, 784])
        b = blip(f, rng.uniform(0.015, 0.05), "square") * rng.uniform(0.3, 0.8)
        out = mix((0, out, 1), (t, pan(b, rng.uniform(-0.6, 0.6)), 1))
        t += rng.uniform(0.02, 0.07)
    bed = bp(white(N(d), rng), 2000, 6000) * 0.04
    return fade(reverb(add(out, st(bed)), rng, 0.5, 0.1), 0.02, 0.15)


@sound("glitch", "Byte Blips", 2, "Fast random computer beeps, retro-terminal style.", ["blips", "beeps", "retro", "terminal"])
def byte_blips(rng, v):
    out = np.zeros((1, 2))
    t = 0.0
    for i in range([8, 12][v]):
        f = rng.choice([523, 659, 784, 1047, 1319, 1568])
        out = mix((0, out, 1), (t, blip(f, 0.04, "square"), 0.6))
        t += [0.06, 0.04][v]
    return out


@sound("glitch", "Power Up", 1, "Device boots up with a rising whine and a click.", ["power up", "boot", "start", "charge"])
def power_up(rng, v):
    d = 1.4
    n = N(d)
    u = np.linspace(0, 1, n)
    f = glide(n, 60, 1600, 2.0)
    y = (sine(f, n) * 0.6 + saw(f * 0.5, n) * 0.15) * np.minimum(1, u * 4)
    y = lp(y, 6000)
    return reverb(mix((0, y, 0.8), (d - 0.02, click(rng, 2500, 0.04, 0.004), 0.9),
                      (d, thump(0.3, 200, 90, 0.02, 0.06, 1.2), 0.5)), rng, 0.6, 0.12)


@sound("glitch", "Power Down", 1, "Everything shuts off: a falling whine into silence.", ["power down", "shutdown", "off"])
def power_down(rng, v):
    d = 1.6
    n = N(d)
    u = np.linspace(0, 1, n)
    f = glide(n, 1500, 40, 0.5)
    y = (sine(f, n) * 0.6 + saw(f * 0.5, n) * 0.2) * (1 - u) ** 1.3
    y = lp(y, 5000)
    return reverb(mix((0, click(rng, 1800, 0.04, 0.004), 0.9), (0.01, y, 0.8)), rng, 0.7, 0.12)


@sound("glitch", "Interference", 1, "Pulsing phone-on-speaker radio interference. Spy, signal, tension.", ["interference", "radio", "spy"])
def interference(rng, v):
    d = 1.5
    n = N(d)
    t = T(n)
    gate = ((t * 217) % 1 < 0.5) * ((t * 2.2) % 1 < 0.55)
    y = square(217 * 4, n) * 0.3 * gate + crush(white(n, rng), 3, 40) * 0.15 * gate
    return st(lp(y, 4000) * swell(n, 0.4, 0.5, 0.8))


# ============================================================== 05 UI & INTERFACE


@sound("ui", "Soft Click", 2, "Subtle, polished UI click for buttons and selections.", ["click", "button", "ui", "select"])
def soft_click(rng, v):
    c = click(rng, [3200, 2400][v], 0.03, 0.0012, 5)
    body = blip([1800, 1400][v], 0.02, "sine", 0.004) * 0.25
    return reverb(add(c, body), rng, 0.2, 0.05, 8000)


@sound("ui", "Tap", 2, "Finger tap on glass. Phone screens and app demos.", ["tap", "touch", "phone", "screen"])
def tap(rng, v):
    n = N(0.06)
    c = peak(white(n, rng) * perc(n, 0.002), [1300, 1700][v], 4) * 1.5
    t = sine(glide(n, [900, 1100][v], 500), n) * perc(n, 0.008) * 0.6
    return reverb(add(c, t), rng, 0.15, 0.04)


@sound("ui", "Toggle On", 1, "Switch flips on: a rising two-tick.", ["toggle", "switch", "on"])
def toggle_on(rng, v):
    return mix((0, click(rng, 2200, 0.02, 0.0015), 0.8), (0.035, blip(1760, 0.05, "sine", 0.012), 0.6),
               (0.035, click(rng, 3500, 0.02, 0.0012), 0.6))


@sound("ui", "Toggle Off", 1, "Switch flips off: a falling two-tick.", ["toggle", "switch", "off"])
def toggle_off(rng, v):
    return mix((0, click(rng, 3200, 0.02, 0.0015), 0.7), (0.035, blip(1100, 0.05, "sine", 0.012), 0.6),
               (0.035, click(rng, 1800, 0.02, 0.0012), 0.6))


@sound("ui", "Pop", 3, "Round, bubbly pop for captions, stickers and cards appearing.", ["pop", "bubble", "appear", "sticker"])
def pop(rng, v):
    d = 0.09
    n = N(d)
    f0 = [380, 520, 300][v]
    f = f0 * (1 + 2.2 * (1 - np.exp(-T(n) / 0.012)))
    y = sine(f, n) * perc(n, [0.025, 0.02, 0.035][v], 0.0008)
    y = add(y, click(rng, 2500, 0.01, 0.0006) * 0.2)
    return reverb(y, rng, 0.18, 0.05)


@sound("ui", "Notification", 2, "Bright, friendly phone notification chime.", ["notification", "alert", "ping", "dm"])
def notification(rng, v):
    notes = [[(0, 88), (0.11, 95)], [(0, 84), (0.09, 88), (0.18, 91)]][v]
    out = np.zeros((1, 2))
    for at, m in notes:
        out = mix((0, out, 1), (at, bell(rng, hz(m), 0.9, 0.35, GLOCK, 0.05), 0.5))
    return reverb(out, rng, 0.8, 0.18)


@sound("ui", "Message Sent", 1, "Quick upward whoosh-blip when a message goes out.", ["message", "sent", "send", "chat"])
def message_sent(rng, v):
    n = N(0.16)
    b = sine(glide(n, 700, 1900, 0.6), n) * perc(n, 0.05, 0.003) * 0.6
    w = whoosh(rng, 0.18, 1500, 6000, 4000, 0.4, 0.6, (0, 0.3), color=-0.3).mean(1) * 0.3
    return reverb(add(b, w), rng, 0.3, 0.08)


@sound("ui", "Message Received", 1, "Soft double-bubble for an incoming message.", ["message", "received", "chat", "dm"])
def message_received(rng, v):
    return reverb(mix((0, pop(rng, 1), 0.8), (0.09, pop(rng, 0) * 1.0, 0.9)), rng, 0.3, 0.1)


@sound("ui", "Success", 1, "Clean confirmation chime: done, saved, correct.", ["success", "done", "confirm", "check"])
def success(rng, v):
    out = mix((0, bell(rng, hz(84), 1.0, 0.3, CHIME, 0.05), 0.5), (0.08, bell(rng, hz(88), 1.0, 0.3, CHIME, 0.05), 0.5),
              (0.16, bell(rng, hz(91), 1.4, 0.45, CHIME, 0.05), 0.6))
    return reverb(out, rng, 0.9, 0.2)


@sound("ui", "Error", 1, "Gentle, modern error tone (not harsh). Wrong input, try again.", ["error", "wrong", "invalid"])
def ui_error(rng, v):
    one = lambda f: (tri(f, N(0.12)) * 0.6 + sine(f / 2, N(0.12)) * 0.4) * adsr(N(0.12), 0.003, 0.03, 0.6, 0.05)
    return reverb(mix((0, one(311), 1), (0.13, one(233), 1)), rng, 0.3, 0.08)


@sound("ui", "Card Swipe", 1, "Card or panel sliding across. App onboarding, tinder-style swipes.", ["swipe", "card", "slide"])
def card_swipe(rng, v):
    w = whoosh(rng, 0.28, 900, 5000, 2000, 0.35, 0.6, (-0.4, 0.7), color=-0.4, nper=512)
    return mix((0, w, 0.8), (0, click(rng, 2000, 0.02, 0.002), 0.3))


@sound("ui", "Like", 1, "Heart-pop for likes, hearts and reactions.", ["like", "heart", "reaction", "love"])
def like(rng, v):
    y = mix((0, pop(rng, 2), 0.9), (0.03, bell(rng, hz(93), 0.6, 0.15, GLOCK, 0.02), 0.25),
            (0.03, bell(rng, hz(100), 0.6, 0.12, GLOCK, 0.02), 0.15))
    return reverb(y, rng, 0.5, 0.12)


@sound("ui", "Hover Blip", 1, "Tiny, airy blip for hovering, highlighting and cursor moves.", ["hover", "cursor", "highlight"])
def hover(rng, v):
    return reverb(blip(2600, 0.035, "sine", 0.008) * 0.6, rng, 0.25, 0.08)


@sound("ui", "Unlock", 1, "Satisfying unlock: click, slide and chime.", ["unlock", "open", "access"])
def unlock(rng, v):
    y = mix((0, click(rng, 1500, 0.03, 0.003), 0.8), (0.04, click(rng, 2600, 0.03, 0.002), 0.7),
            (0.06, whoosh(rng, 0.15, 1000, 4000, 2000, 0.4, 0.6, (0, 0)), 0.3),
            (0.16, bell(rng, hz(90), 0.8, 0.25, CHIME, 0.03), 0.4))
    return reverb(y, rng, 0.5, 0.1)


@sound("ui", "Select", 1, "Short, crisp menu select tone.", ["select", "menu", "choose"])
def select(rng, v):
    return mix((0, blip(1568, 0.05, "tri", 0.015), 0.6), (0.05, blip(2093, 0.07, "tri", 0.02), 0.6))


@sound("ui", "Delete", 1, "Crumple-blip for deleting, trashing and removing.", ["delete", "trash", "remove"])
def delete(rng, v):
    n = N(0.25)
    cr = bp(white(n, rng), 1500, 7000) * (rng.random(n // 200 + 1).repeat(200)[:n] ** 3) * perc(n, 0.09) * 1.5
    b = sine(glide(N(0.12), 800, 250), N(0.12)) * perc(N(0.12), 0.05) * 0.5
    return reverb(add(cr, b), rng, 0.3, 0.08)


# ============================================================== 06 TYPING & TEXT


def _key(rng, kind="mech", g=1.0):
    """One keystroke: down-click, bottom-out and plastic body; small random variation each time."""
    j = rng.uniform(0.85, 1.15)
    if kind == "mech":
        down = click(rng, 3800 * j, 0.025, 0.0015, 4) * 0.7
        bottom = peak(white(N(0.04), rng) * perc(N(0.04), 0.004), 1900 * j, 3) * 1.1
        body = lp(white(N(0.05), rng), 700) * perc(N(0.05), 0.006) * 0.5
        up = click(rng, 4500 * j, 0.02, 0.001, 4) * 0.25
        y = mix((0, down, 1), (0.006, bottom, 1), (0.006, body, 1), (0.07 * j, up, 1))
    elif kind == "laptop":
        y = mix((0, peak(white(N(0.03), rng) * perc(N(0.03), 0.002), 2600 * j, 3), 0.8),
                (0.004, lp(white(N(0.03), rng), 1200) * perc(N(0.03), 0.004), 0.4))
    else:  # typewriter
        strike = peak(white(N(0.06), rng) * perc(N(0.06), 0.003), 1400 * j, 2) * 1.6
        ring = partials(2100 * j, N(0.12), [(1, 1, 1), (1.53, 0.6, 0.7), (2.4, 0.4, 0.5)], rng, 0.025) * 0.25
        thunk = thump(0.08, 260, 120, 0.01, 0.02, 1.2) * 0.6
        y = mix((0, strike, 1), (0, ring, 1), (0.003, thunk, 1))
    return y * g


def _typing(rng, d, kind="mech", wpm_gap=(0.06, 0.15)):
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        p = rng.uniform(-0.35, 0.35)
        k = _key(rng, kind, rng.uniform(0.6, 1.0))
        out = mix((0, out, 1), (t, pan(k, p), 1))
        gap = rng.uniform(*wpm_gap)
        if rng.random() < 0.12:
            gap += rng.uniform(0.12, 0.3)
            if kind != "typewriter":
                out = mix((0, out, 1), (t + gap * 0.5, _space(rng) * 0.8, 1))
        t += gap
    return out


def _space(rng):
    j = rng.uniform(0.9, 1.1)
    k = mix((0, click(rng, 2600 * j, 0.03, 0.002, 3), 0.6), (0.008, lp(white(N(0.07), rng), 900) * perc(N(0.07), 0.012), 0.9),
            (0.012, peak(white(N(0.05), rng) * perc(N(0.05), 0.004), 600, 4), 0.8))
    return k


@sound("typing", "Mechanical Key", 3, "Single mechanical keyboard keystroke. Layer for custom typing.", ["key", "keyboard", "keystroke"])
def mech_key(rng, v):
    return reverb(_key(rng, "mech"), rng, 0.2, 0.06, 6000)


@sound("typing", "Typing Short", 1, "Short burst of keyboard typing (about 1 s).", ["typing", "keyboard", "type"])
def typing_short(rng, v):
    return reverb(_typing(rng, 1.1), rng, 0.25, 0.06)


@sound("typing", "Typing Long", 1, "Longer natural typing passage (about 3 s) with pauses.", ["typing", "keyboard", "writing"])
def typing_long(rng, v):
    return fade(reverb(_typing(rng, 3.0), rng, 0.25, 0.06), 0, 0.05)


@sound("typing", "Laptop Typing", 1, "Softer, flatter laptop-keyboard typing.", ["laptop", "typing", "soft"])
def laptop_typing(rng, v):
    return reverb(_typing(rng, 2.0, "laptop", (0.05, 0.12)), rng, 0.2, 0.05)


@sound("typing", "Typewriter Key", 2, "Single vintage typewriter strike.", ["typewriter", "vintage", "key"])
def typewriter_key(rng, v):
    return reverb(_key(rng, "typewriter"), rng, 0.35, 0.1, 5000)


@sound("typing", "Typewriter Line", 1, "A full typed line: keys, the end-of-line bell and the carriage return.",
       ["typewriter", "line", "bell", "return"])
def typewriter_line(rng, v):
    keys = _typing(rng, 1.8, "typewriter", (0.09, 0.18))
    out = mix((0, keys, 1), (1.95, typewriter_bell(rng, 0), 0.6), (2.25, carriage(rng, 0), 0.9))
    return reverb(out, rng, 0.35, 0.08)


@sound("typing", "Typewriter Bell", 1, "The little bell at the end of a typewriter line.", ["bell", "ding", "typewriter"])
def typewriter_bell(rng, v):
    return reverb(bell(rng, 2350, 1.4, 0.5, GLOCK, 0.1), rng, 0.4, 0.1)


@sound("typing", "Carriage Return", 1, "Typewriter carriage ratchet and slam back.", ["carriage", "return", "typewriter"])
def carriage(rng, v):
    out = np.zeros((1, 2))
    for i in range(9):
        out = mix((0, out, 1), (i * 0.022, click(rng, 1800 + 40 * i, 0.03, 0.003, 3), 0.6))
    slide = bp(white(N(0.25), rng), 800, 4000) * swell(N(0.25), 0.6, 1, 1) * 0.15
    stop = thump(0.15, 220, 110, 0.01, 0.03, 1.3)
    return mix((0, out, 1), (0, slide, 1), (0.26, stop, 1), (0.26, crack(rng, 0.03, 1200, 6000, 0.004), 0.6))


@sound("typing", "Text Blip", 2, "Game-dialogue letter blip. 01 low, 02 high. Repeat per letter.", ["blip", "dialogue", "letter", "rpg"])
def text_blip(rng, v):
    return st(blip([440, 880][v], 0.045, "square", 0.02) * 0.6)


@sound("typing", "Enter Key", 1, "Big, satisfying enter key.", ["enter", "return", "submit"])
def enter_key(rng, v):
    return reverb(mix((0, _key(rng, "mech", 1.0), 1), (0.004, thump(0.1, 300, 140, 0.01, 0.025, 1.4), 0.6)), rng, 0.25, 0.08)


@sound("typing", "Space Bar", 1, "Space bar with its deeper rattle.", ["space", "spacebar"])
def space_bar(rng, v):
    return reverb(_space(rng), rng, 0.2, 0.06)


@sound("typing", "Text Pop", 1, "Crisp pop for a word or caption landing on screen.", ["text", "caption", "word", "pop"])
def text_pop(rng, v):
    n = N(0.07)
    y = add(sine(glide(n, 600, 1500, 0.4), n) * perc(n, 0.018), click(rng, 4000, 0.01, 0.0008) * 0.3)
    return reverb(y, rng, 0.15, 0.06)


@sound("typing", "Letter Ticks", 1, "Fast ticks for letter-by-letter text reveals (about 1 s).", ["letters", "reveal", "ticks", "typewriter"])
def letter_ticks(rng, v):
    out = np.zeros((1, 2))
    for i in range(20):
        out = mix((0, out, 1), (i * 0.05, click(rng, 3000 + 200 * rng.random(), 0.015, 0.001, 6), 0.5))
    return out


@sound("typing", "Word Thump", 2, "Soft, deep thump for each word of a kinetic-typography title.", ["word", "kinetic", "title", "thump"])
def word_thump(rng, v):
    y = add(thump(0.25, [150, 110][v], [70, 55][v], 0.015, 0.05, 1.8), click(rng, 2000, 0.02, 0.002) * 0.3)
    return reverb(y, rng, 0.3, 0.08, 3000)


@sound("typing", "Marker Scribble", 1, "Felt-marker scribble on paper or a whiteboard.", ["marker", "scribble", "draw", "write"])
def marker(rng, v):
    d = 1.2
    n = N(d)
    t = T(n)
    strokes = np.abs(np.sin(2 * np.pi * np.cumsum(6 + 3 * np.sin(2 * np.pi * 0.8 * t)) / SR)) ** 0.6
    y = sweep(white(n, rng), 2600 + 900 * strokes, 0.5, "bp") * strokes
    return reverb(widen(y * swell(n, 0.1, 0.5, 0.3), rng, 0.2), rng, 0.25, 0.06)


@sound("typing", "Pencil Tick", 1, "Pencil tapping a check mark onto paper.", ["pencil", "check", "tick", "paper"])
def pencil(rng, v):
    a = peak(white(N(0.04), rng) * perc(N(0.04), 0.003), 2800, 3) * 1.2
    s = bp(white(N(0.12), rng), 2000, 7000) * swell(N(0.12), 0.3, 1, 1) * 0.4
    return mix((0, a, 1), (0.05, s, 1))


@sound("typing", "Backspace Burst", 1, "Rapid repeated key presses: deleting, retyping, rethinking.", ["backspace", "delete", "rapid"])
def backspace(rng, v):
    out = np.zeros((1, 2))
    for i in range(8):
        out = mix((0, out, 1), (i * 0.075, _key(rng, "mech", 0.8), 1))
    return reverb(out, rng, 0.2, 0.05)
