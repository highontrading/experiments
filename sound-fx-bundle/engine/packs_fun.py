"""Packs 07-09: Money & Rewards, Magic & Shimmer, Meme & Reaction."""
import numpy as np
from registry import sound
from synth import (add, N, T, SR, colored, sweep, swell, pan, perc, sine, lp, hp, bp, sat, st, saw, square, glide,
                   reverb, mix, white, pink, brown, widen, varispeed, fade, pad_to, hz, partials, echo, crush, tri, fm,
                   peak, haas, GLOCK, CHIME, COIN, BELL, adsr, supersaw, logcurve)
from kit import whoosh, thump, crack, click, blip, bell, wood, chord_tone, snare, kick, cymbal, tom, hat

# ============================================================== 07 MONEY & REWARDS


def _coin(rng, f=2600, d=0.7):
    a = bell(rng, f, d, 0.22, COIN, 0.25)
    b = bell(rng, f * 1.335, d, 0.32, COIN, 0.2)
    return mix((0, a, 0.6), (0.055, b, 0.8))


@sound("reward", "Coin", 3, "Metallic coin pickup with a bright double ring.", ["coin", "money", "pickup"])
def coin(rng, v):
    return reverb(_coin(rng, [2600, 2200, 3100][v]), rng, 0.6, 0.12, 9000)


@sound("reward", "Coin Shower", 1, "Cascade of coins pouring out. Big wins, payouts, money rain.", ["coins", "cascade", "money rain"])
def coin_shower(rng, v):
    out = np.zeros((1, 2))
    t = 0.0
    while t < 1.6:
        c = bell(rng, rng.uniform(2000, 4200), 0.4, rng.uniform(0.08, 0.2), COIN, 0.3)
        out = mix((0, out, 1), (t, pan(c, rng.uniform(-0.8, 0.8)), rng.uniform(0.2, 0.6) * (1 - t / 2.2)))
        t += rng.exponential(0.03)
    return reverb(out, rng, 0.9, 0.15, 9000)


@sound("reward", "Cash Register", 1, "Drawer slides, bell rings, coins rattle: the ka-ching for money moments.",
       ["cash", "register", "ka-ching", "sale"])
def cash_register(rng, v):
    keys = mix((0, click(rng, 1500, 0.03, 0.004, 3), 0.7), (0.08, click(rng, 1600, 0.03, 0.004, 3), 0.7))
    drawer = add(bp(white(N(0.35), rng), 300, 2500) * swell(N(0.35), 0.3, 1, 1) * 0.5,
                 thump(0.3, 160, 80, 0.02, 0.06, 1.3) * 0.6)
    ding = bell(rng, 2093, 1.6, 0.6, BELL, 0.2)
    coins = coin_shower(rng, 0)[: N(0.6)] * 0.5
    return reverb(mix((0, keys, 1), (0.18, drawer, 1), (0.2, ding, 0.6), (0.4, coins, 1)), rng, 0.6, 0.12)


def _arp(rng, notes, step, shape="square", d=0.18, g=0.4, tau=0.12):
    out = np.zeros((1, 2))
    for i, m in enumerate(notes):
        n = N(d)
        f = hz(m)
        osc = square(f, n, 0.25) * 0.5 if shape == "square" else tri(f, n) * 0.7 if shape == "tri" else sine(f, n)
        out = mix((0, out, 1), (i * step, osc * perc(n, tau, 0.002), g))
    return out


@sound("reward", "Level Up", 2, "Fast rising arpeggio with an echo. Upgrades, progress, glow-ups.", ["level up", "upgrade", "progress", "game"])
def level_up(rng, v):
    notes = [[72, 76, 79, 84, 88, 91, 96], [67, 71, 74, 79, 83, 86, 91]][v]
    y = _arp(rng, notes, 0.055, ["square", "tri"][v], 0.25, 0.45, 0.15)
    return reverb(echo(y, 0.12, 0.3, 3), rng, 0.8, 0.12)


@sound("reward", "Achievement", 1, "Shiny achievement-unlocked chime with sparkle.", ["achievement", "unlocked", "badge"])
def achievement(rng, v):
    y = mix((0, bell(rng, hz(79), 1.6, 0.5, CHIME, 0.08), 0.4), (0.1, bell(rng, hz(84), 1.6, 0.5, CHIME, 0.08), 0.4),
            (0.2, bell(rng, hz(88), 2.2, 0.8, CHIME, 0.08), 0.5), (0.2, bell(rng, hz(91), 2.2, 0.8, CHIME, 0.08), 0.3))
    sp = _sparkles(rng, 1.0, 26, 0.4)
    return reverb(mix((0, y, 1), (0.2, sp, 0.4)), rng, 1.5, 0.22)


@sound("reward", "Win Fanfare", 1, "Short triumphant brass fanfare. Winners, results, celebrations.", ["win", "fanfare", "victory", "celebrate"])
def win_fanfare(rng, v):
    seq = [(0, [67, 72, 76], 0.14), (0.15, [67, 72, 76], 0.14), (0.3, [67, 72, 76], 0.14), (0.45, [72, 76, 79, 84], 0.9)]
    out = np.zeros((1, 2))
    for at, notes, d in seq:
        n = N(d + 0.2)
        y = chord_tone(rng, notes, d + 0.2, "saw", 0.004, 2)
        y = sweep(y, logcurve(n, [(0, 600), (0.04, 3500), (d + 0.2, 1500)]), kind="lp", order=2)
        y = y * adsr(n, 0.02, 0.08, 0.7, 0.18)
        out = mix((0, out, 1), (at, widen(y, rng, 0.4), 0.6))
    out = mix((0, out, 1), (0.45, cymbal(rng, 1.5, 0.5, 1, 5000), 0.15), (0.45, kick(0.5), 0.4))
    return reverb(out, rng, 1.4, 0.2)


@sound("reward", "Point Ding", 2, "Single clean ding for a point scored or a key fact.", ["ding", "point", "correct", "fact"])
def point_ding(rng, v):
    return reverb(bell(rng, hz([88, 84][v]), 1.4, 0.45, CHIME, 0.06), rng, 0.8, 0.15)


@sound("reward", "Combo Chime", 1, "Ascending chime run, each note higher: streaks and combos.", ["combo", "streak", "chain"])
def combo(rng, v):
    out = np.zeros((1, 2))
    for i, m in enumerate([76, 79, 83, 86, 88]):
        out = mix((0, out, 1), (i * 0.11, pan(bell(rng, hz(m), 0.8, 0.3, GLOCK, 0.05), -0.5 + i * 0.25), 0.45))
    return reverb(out, rng, 0.9, 0.18)


@sound("reward", "Jackpot", 1, "Ringing bells and a coin cascade. Biggest wins and money reveals.", ["jackpot", "casino", "big win"])
def jackpot(rng, v):
    out = np.zeros((1, 2))
    for i in range(14):
        m = [84, 88, 91, 96][i % 4]
        out = mix((0, out, 1), (i * 0.07, pan(bell(rng, hz(m), 0.5, 0.18, GLOCK, 0.05), (-1) ** i * 0.5), 0.35))
    return reverb(mix((0, out, 1), (0.3, coin_shower(rng, 0), 0.8)), rng, 1.0, 0.15)


@sound("reward", "Bonus Pickup", 2, "Bouncy pickup for collecting items, bonuses and freebies.", ["pickup", "bonus", "collect", "item"])
def bonus(rng, v):
    n = N(0.22)
    f = glide(n, hz([72, 79][v]), hz([91, 96][v]), 0.5)
    y = (square(f, n, 0.3) * 0.4 + sine(f * 2, n) * 0.3) * perc(n, 0.08, 0.002)
    return reverb(echo(y, 0.07, 0.25, 2), rng, 0.4, 0.1)


@sound("reward", "Star Collect", 1, "Twinkly star pickup with a shimmer tail.", ["star", "collect", "twinkle"])
def star_collect(rng, v):
    y = mix((0, bell(rng, hz(96), 0.7, 0.25, GLOCK, 0.05), 0.4), (0.05, bell(rng, hz(103), 0.7, 0.25, GLOCK, 0.05), 0.35),
            (0.06, _sparkles(rng, 0.6, 30, 0.2), 0.4))
    return reverb(y, rng, 0.9, 0.2)


@sound("reward", "Counter Ticks", 1, "Rapid ticking that speeds up and climbs: numbers counting up to a total.",
       ["counter", "count up", "numbers", "stats"])
def counter(rng, v):
    out = np.zeros((1, 2))
    t = 0.0
    i = 0
    while t < 1.5:
        f = 1800 + 1200 * t / 1.5
        out = mix((0, out, 1), (t, blip(f, 0.02, "sine", 0.006), 0.4), (t, click(rng, 4000, 0.01, 0.0008), 0.15))
        t += 0.09 * (1 - t / 1.8) + 0.02
        i += 1
    return reverb(mix((0, out, 1), (1.55, bell(rng, hz(91), 1.0, 0.35, CHIME, 0.05), 0.5)), rng, 0.5, 0.12)


@sound("reward", "Gem Collect", 1, "Crystal-clear gem pickup, glassy and rich.", ["gem", "crystal", "diamond", "collect"])
def gem(rng, v):
    y = mix((0, bell(rng, hz(91), 1.2, 0.4, [(1, 1, 1), (2.32, 0.5, 0.6), (4.25, 0.3, 0.4), (6.63, 0.2, 0.3)], 0.08), 0.5),
            (0.06, bell(rng, hz(98), 1.2, 0.35, [(1, 1, 1), (2.32, 0.5, 0.6), (4.25, 0.3, 0.4)], 0.05), 0.4))
    return reverb(y, rng, 1.2, 0.22, 10000)


@sound("reward", "Reward Unlock", 1, "Chest opens: a creak, a whoosh and a glittering reveal.", ["reward", "chest", "open", "loot"])
def reward_unlock(rng, v):
    creak = sweep(saw(glide(N(0.3), 90, 140), N(0.3)), 900, 0.6, "bp") * swell(N(0.3), 0.5, 1, 1) * 0.4
    y = mix((0, click(rng, 1200, 0.03, 0.004), 0.6), (0.05, creak, 1), (0.3, whoosh(rng, 0.4, 600, 5000, 3000, 0.4, 0.8, (0, 0)), 0.4),
            (0.4, achievement(rng, 0), 0.8))
    return y


@sound("reward", "Payment Received", 1, "Soft, premium two-tone chime: payment in, order confirmed.", ["payment", "received", "order", "sale"])
def payment(rng, v):
    y = mix((0, bell(rng, hz(81), 1.4, 0.5, CHIME, 0.03), 0.5), (0.14, bell(rng, hz(88), 1.8, 0.7, CHIME, 0.03), 0.55))
    return reverb(y, rng, 1.2, 0.22)


# ============================================================== 08 MAGIC & SHIMMER


def _sparkles(rng, d, density=40, tail=0.25, lo=3500, hi=11000):
    out = np.zeros((1, 2))
    t = 0.0
    while t < d:
        f = np.exp(rng.uniform(np.log(lo), np.log(hi)))
        n = N(tail)
        p = sine(f, n) * perc(n, rng.uniform(0.02, 0.08), 0.001) + 0.3 * sine(f * 2.01, n) * perc(n, 0.02)
        out = mix((0, out, 1), (t, pan(p, rng.uniform(-0.9, 0.9)), rng.uniform(0.2, 0.7)))
        t += rng.exponential(1 / density)
    return out


@sound("magic", "Sparkle", 3, "Glittering sparkle burst for highlights, reveals and 'new' moments.", ["sparkle", "glitter", "shine", "reveal"])
def sparkle(rng, v):
    d = [0.6, 0.9, 0.4][v]
    y = _sparkles(rng, d, [45, 30, 60][v])
    n = len(y)
    return reverb(y * swell(n, 0.25, 0.6, 1.2)[:, None], rng, 1.2, 0.25, 12000)


@sound("magic", "Fairy Dust", 1, "Long, airy trail of tiny sparkles (about 2 s).", ["fairy", "dust", "trail", "whimsy"])
def fairy_dust(rng, v):
    y = _sparkles(rng, 2.0, 35, 0.35, 4000, 12000)
    n = len(y)
    pans = np.sin(np.linspace(0, np.pi * 1.5, n)) * 0.3
    y = y * swell(n, 0.35, 1.0, 1.4)[:, None]
    air = sweep(white(n, rng), 8000, 0.5, "bp") * swell(n, 0.4, 1, 1.5) * 0.06
    return reverb(add(y, pan(air, pans)), rng, 1.6, 0.3, 12000)


@sound("magic", "Magic Reveal", 2, "Shimmering whoosh into a bright chime. The 'ta-da' of magic.", ["reveal", "magic", "transform"])
def magic_reveal(rng, v):
    w = whoosh(rng, 0.8, 800, 8000, 7000, 0.95, 0.8, (-0.5, 0.0), color=-0.4, a_pow=2, r_pow=0.5)
    chord = [[84, 88, 91, 96], [81, 85, 88, 93]][v]
    out = mix((0, w, 0.5), (0.3, _sparkles(rng, 0.5, 30), 0.3))
    for i, m in enumerate(chord):
        out = mix((0, out, 1), (0.78 + i * 0.03, bell(rng, hz(m), 2.0, 0.8, CHIME, 0.03), 0.3))
    return reverb(mix((0, out, 1), (0.8, _sparkles(rng, 0.8, 40), 0.4)), rng, 2.0, 0.3, 12000)


@sound("magic", "Chime Swell", 1, "Wind chimes swelling and fading. Dreamy openers and calm scenes.", ["chimes", "wind chime", "dreamy", "calm"])
def chime_swell(rng, v):
    out = np.zeros((1, 2))
    t = 0.0
    scale = [84, 86, 88, 91, 93, 96, 98, 100]
    while t < 2.2:
        dens = np.sin(np.pi * t / 2.2)
        m = rng.choice(scale)
        out = mix((0, out, 1), (t, pan(bell(rng, hz(m), 1.5, 0.6, CHIME, 0.02), rng.uniform(-0.8, 0.8)), 0.25 * (0.3 + dens)))
        t += rng.uniform(0.03, 0.12) / (0.3 + dens)
    return reverb(out, rng, 2.2, 0.3, 10000)


@sound("magic", "Twinkle", 2, "Little two-note twinkle. Cute, light, clean.", ["twinkle", "cute", "light", "small"])
def twinkle(rng, v):
    a, b = [(96, 103), (100, 96)][v]
    y = mix((0, bell(rng, hz(a), 0.7, 0.25, GLOCK, 0.03), 0.4), (0.08, bell(rng, hz(b), 0.9, 0.35, GLOCK, 0.03), 0.4))
    return reverb(y, rng, 1.2, 0.25, 12000)


@sound("magic", "Wand Swish", 2, "Swish of a magic wand with a sparkly trail.", ["wand", "swish", "spell", "magic"])
def wand(rng, v):
    w = whoosh(rng, 0.45, 1500, 7000, 3000, 0.4, 0.5, [(-0.7, 0.7), (0.7, -0.7)][v], color=-0.3, air=0.8, nper=512)
    sp = _sparkles(rng, 0.6, 50, 0.3, 5000, 12000)
    return reverb(mix((0, w, 0.7), (0.15, sp, 0.4)), rng, 1.2, 0.25, 12000)


@sound("magic", "Glitter Rise", 1, "Sparkles climbing upward into a shine.", ["rise", "glitter", "build", "shine"])
def glitter_rise(rng, v):
    out = np.zeros((1, 2))
    t = 0.0
    while t < 1.4:
        u = t / 1.4
        f = 2000 * 2 ** (u * 2.3) * rng.uniform(0.95, 1.05)
        n = N(0.3)
        p = sine(f, n) * perc(n, 0.05)
        out = mix((0, out, 1), (t, pan(p, rng.uniform(-0.7, 0.7)), 0.15 + 0.5 * u))
        t += 0.035 * (1 - u * 0.6)
    return reverb(out, rng, 1.4, 0.3, 12000)


@sound("magic", "Crystal Ping", 2, "Single glassy ping with a long, pure tail.", ["crystal", "glass", "ping", "pure"])
def crystal(rng, v):
    spec = [(1, 1, 1), (2.32, 0.4, 0.5), (4.25, 0.2, 0.3), (6.63, 0.1, 0.2)]
    return reverb(bell(rng, hz([93, 88][v]), 2.5, 1.0, spec, 0.04), rng, 2.0, 0.25, 12000)


@sound("magic", "Angel Swell", 1, "Heavenly choir-like pad swelling up. Glow-ups, before/after, divine moments.",
       ["angel", "heavenly", "choir", "pad", "glow up"])
def angel_swell(rng, v):
    d = 3.2
    n = N(d)
    y = np.zeros(n)
    for m in [60, 64, 67, 72, 76]:
        f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * T(n) + rng.random() * 6))
        for k, (fr, a) in enumerate([(1, 1), (2, 0.5), (3, 0.25), (4, 0.15)]):
            y += sine(f * fr, n, rng.random() * 6.28) * a
    # vowel-ish formants for an 'aah'
    y = 0.5 * peak(y, 800, 3) + 0.4 * peak(y, 1150, 4) + 0.2 * peak(y, 2900, 6) + 0.1 * y
    y = y * adsr(n, 1.2, 0.5, 0.8, 1.3)
    return reverb(widen(y, rng, 0.7), rng, 2.6, 0.35, 8000)


@sound("magic", "Poof", 1, "Puff of smoke: something vanishes.", ["poof", "vanish", "disappear", "smoke"])
def poof(rng, v):
    n = N(0.5)
    y = sweep(pink(n, rng), glide(n, 2500, 400), 1.3, "bp") * perc(n, 0.1, 0.01)
    return reverb(mix((0, widen(y, rng, 0.6), 1), (0.05, _sparkles(rng, 0.25, 40), 0.25)), rng, 0.9, 0.2)


@sound("magic", "Teleport", 1, "Warbling sci-fi teleport that zips away.", ["teleport", "warp", "beam", "sci-fi"])
def teleport(rng, v):
    d = 0.9
    n = N(d)
    u = np.linspace(0, 1, n)
    f = 400 + 2500 * u ** 1.5 + 300 * np.sin(2 * np.pi * 22 * T(n))
    y = (sine(f, n) * 0.5 + fm(f, 2.01, 1.5, n) * 0.3) * swell(n, 0.7, 1, 2)
    return reverb(echo(widen(y, rng, 0.5), 0.09, 0.35, 4), rng, 1.0, 0.2)


@sound("magic", "Ethereal Shine", 1, "Bright, glassy shine for logos, products and 'clean' reveals.", ["shine", "gleam", "logo", "product"])
def shine(rng, v):
    d = 1.4
    n = N(d)
    f = glide(n, 3000, 9000, 0.5)
    y = (sine(f, n) * 0.3 + sine(f * 1.5, n) * 0.15) * swell(n, 0.3, 1.2, 1.5)
    y = add(y, sweep(white(n, rng), f, 0.4, "bp") * swell(n, 0.3, 1.2, 1.5) * 0.4)
    return reverb(widen(y, rng, 0.6), rng, 1.6, 0.3, 12000)


@sound("magic", "Bell Tree", 1, "Descending bell-tree glissando. Classic fairy-tale magic.", ["bell tree", "glissando", "fairy tale"])
def bell_tree(rng, v):
    out = np.zeros((1, 2))
    for i in range(18):
        f = 7000 * 0.93 ** i
        out = mix((0, out, 1), (i * 0.045, pan(bell(rng, f, 1.0, 0.4, GLOCK, 0.03), 0.8 - i * 0.09), 0.3))
    return reverb(out, rng, 1.6, 0.25, 12000)


@sound("magic", "Spell Cast", 1, "Charged magic blast: a swirl, then a release.", ["spell", "cast", "blast", "power"])
def spell(rng, v):
    d = 0.8
    n = N(d)
    u = np.linspace(0, 1, n)
    swirl = sweep(white(n, rng), 1500 + 2500 * u + 800 * np.sin(2 * np.pi * 9 * T(n)), 0.4, "bp") * u ** 1.5
    tone = fm(glide(n, 300, 900), 1.5, 3 * u, n) * u ** 2 * 0.3
    blast = mix((0, thump(0.8, 200, 50, 0.04, 0.25, 2), 0.7), (0, _sparkles(rng, 0.5, 60), 0.4),
                (0, whoosh(rng, 0.7, 4000, 1500, 300, 0.1, 1.0, (0, 0)), 0.5))
    return reverb(mix((0, pan(add(swirl, tone), np.sin(2 * np.pi * 3 * T(n)) * 0.5), 0.7), (d, blast, 1)), rng, 1.5, 0.25)


# ============================================================== 09 MEME & REACTION


@sound("meme", "Boing", 2, "Springy cartoon boing. Bounces, jumps and silly moments.", ["boing", "spring", "bounce", "cartoon"])
def boing(rng, v):
    d = [0.7, 0.5][v]
    n = N(d)
    t = T(n)
    base = [220, 330][v] * (1 + 0.6 * t / d)
    f = base * (1 + 0.35 * np.sin(2 * np.pi * 14 * t) * np.exp(-t / 0.25))
    y = (sine(f, n) + 0.25 * saw(f, n)) * perc(n, d * 0.45, 0.003)
    y = peak(y, 900, 2) * 0.5 + y * 0.6
    return reverb(y, rng, 0.3, 0.08)


@sound("meme", "Slide Whistle Up", 1, "Cartoon slide whistle going up.", ["slide whistle", "up", "cartoon", "rise"])
def slide_up(rng, v):
    n = N(0.7)
    f = glide(n, 500, 2000, 0.8) * (1 + 0.01 * np.sin(2 * np.pi * 6 * T(n)))
    y = (sine(f, n) + 0.1 * sine(2 * f, n) + 0.05 * bp(white(n, rng), 1500, 4000)) * adsr(n, 0.03, 0.05, 0.9, 0.08)
    return reverb(y, rng, 0.4, 0.1)


@sound("meme", "Slide Whistle Down", 1, "Cartoon slide whistle going down. Falls, fails and deflation.", ["slide whistle", "down", "fall", "fail"])
def slide_down(rng, v):
    n = N(0.8)
    f = glide(n, 2000, 450, 0.7) * (1 + 0.01 * np.sin(2 * np.pi * 6 * T(n)))
    y = (sine(f, n) + 0.1 * sine(2 * f, n)) * adsr(n, 0.02, 0.05, 0.9, 0.1)
    return reverb(y, rng, 0.4, 0.1)


@sound("meme", "Record Scratch", 1, "Vinyl scratch that stops everything. 'Wait, what?' moments.", ["record scratch", "stop", "wait what", "vinyl"])
def record_scratch(rng, v):
    d = 0.9
    src = chord_tone(rng, [55, 59, 62, 67], 2.0, "saw", 0.004, 2)
    src = add(lp(src, 3500), bp(white(N(2.0), rng), 1000, 6000) * 0.15)
    n = N(d)
    t = T(n)
    rate = np.where(t < 0.18, 1 - t / 0.18 * 2.2, np.where(t < 0.36, -1.2 + (t - 0.18) / 0.18 * 3.0, 0))
    rate = rate * 1.6
    pos = np.clip(N(0.6) + np.cumsum(rate), 0, len(src) - 1)  # signed rate: back and forth
    y = np.interp(pos, np.arange(len(src)), src)
    y = st(y)[: N(0.42)]
    hiss = bp(white(N(0.42), rng), 2000, 8000) * np.abs(np.interp(T(N(0.42)), t, rate)) * 0.15
    return fade(add(y, hiss), 0, 0.02)


@sound("meme", "Sad Trombone", 1, "Wah-wah-wah-waaah descending brass. Fails and letdowns.", ["sad", "fail", "trombone", "letdown"])
def sad_trombone(rng, v):
    out = np.zeros((1, 2))
    notes = [(0, 58, 0.38), (0.42, 57, 0.38), (0.84, 56, 0.38), (1.26, 55, 1.2)]
    for at, m, d in notes:
        n = N(d)
        vib = 1 + (0.012 * np.sin(2 * np.pi * 5.5 * T(n)) * np.clip((T(n) - 0.3) / 0.3, 0, 1) if d > 1 else 0)
        f = hz(m) * vib
        y = saw(f, n) + 0.5 * square(f, n, 0.3)
        wah = logcurve(n, [(0, 300), (0.12, 1800), (d, 500)])
        y = sweep(y, wah, kind="lp", order=2, res=0.8) * adsr(n, 0.03, 0.08, 0.8, 0.12)
        out = mix((0, out, 1), (at, y, 0.5))
    return reverb(out, rng, 0.8, 0.15, 5000)


@sound("meme", "Crickets", 1, "Awkward silence crickets. When the joke doesn't land.", ["crickets", "silence", "awkward"], loop=False)
def crickets(rng, v):
    out = np.zeros((1, 2))
    for c, (f, p) in enumerate([(4600, -0.5), (4300, 0.6)]):
        t = rng.uniform(0, 0.3)
        while t < 3.0:
            for k in range(3):
                n = N(0.025)
                ch = sine(f, n) * np.sin(np.pi * np.linspace(0, 1, n)) * (0.5 + 0.5 * np.sin(2 * np.pi * 300 * T(n)))
                out = mix((0, out, 1), (t + k * 0.035, pan(ch, p), 0.4))
            t += rng.uniform(0.5, 0.8)
    return reverb(fade(out, 0.1, 0.4), rng, 1.0, 0.25, 6000)


@sound("meme", "Dramatic Sting", 1, "Dun-dun-DUNN orchestral sting. Plot twists and shocking reveals.", ["dramatic", "sting", "twist", "shock"])
def dramatic(rng, v):
    out = np.zeros((1, 2))
    for at, notes, d, g in [(0, [38, 50], 0.25, 0.6), (0.3, [37, 49], 0.25, 0.6), (0.62, [36, 48, 51, 55], 1.8, 0.8)]:
        n = N(d)
        y = chord_tone(rng, notes, d, "saw", 0.006, 3)
        y = sat(sweep(y, logcurve(n, [(0, 400), (0.05, 2200), (d, 600)]), kind="lp"), 1.8) * adsr(n, 0.01, 0.1, 0.7, 0.3)
        hit = thump(0.6, 120, 40, 0.04, 0.2, 2)
        out = mix((0, out, 1), (at, widen(y, rng, 0.4), g), (at, hit, g * 0.6))
    return reverb(out, rng, 2.2, 0.28, 5000)


@sound("meme", "Correct", 1, "Quiz-show correct-answer chime.", ["correct", "right", "quiz", "yes"])
def correct(rng, v):
    y = mix((0, bell(rng, hz(83), 0.9, 0.3, CHIME, 0.04), 0.5), (0.12, bell(rng, hz(90), 1.4, 0.5, CHIME, 0.04), 0.5))
    return reverb(y, rng, 0.8, 0.15)


@sound("meme", "Wrong Buzzer", 1, "Quiz-show wrong-answer buzzer.", ["wrong", "buzzer", "quiz", "no", "fail"])
def buzzer(rng, v):
    n = N(0.7)
    y = sat(saw(110, n) + saw(116.5, n) + square(55, n) * 0.5, 2.0) * adsr(n, 0.005, 0.02, 0.9, 0.05)
    return st(lp(y, 3000) * 0.6)


@sound("meme", "Bonk", 1, "Hollow cartoon bonk on the head.", ["bonk", "hit", "head", "cartoon"])
def bonk(rng, v):
    n = N(0.45)
    t = T(n)
    tone = sine(380 * (1 - 0.25 * t / 0.45), n) * perc(n, 0.09) + sine(760 * 1.38, n) * perc(n, 0.04) * 0.3
    return reverb(add(tone, wood(rng, 600, 0.2, 0.02) * 0.6), rng, 0.4, 0.1)


@sound("meme", "Squeak", 1, "Rubber-toy squeak.", ["squeak", "toy", "rubber", "cute"])
def squeak(rng, v):
    n = N(0.28)
    t = T(n)
    f = 1700 + 900 * np.sin(np.pi * t / 0.28) + 120 * np.sin(2 * np.pi * 35 * t)
    y = (saw(f, n) * 0.3 + sine(f, n) * 0.6) * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
    return st(peak(y, 2400, 2) * 0.5 + y * 0.4)


@sound("meme", "Cork Pop", 1, "Champagne cork pop with fizz. Celebrations and launches.", ["cork", "champagne", "celebrate", "launch"])
def cork(rng, v):
    n = N(0.08)
    p = peak(white(n, rng) * perc(n, 0.004, 0.0003), 700, 3) * 2 + sine(glide(n, 900, 400), n) * perc(n, 0.012)
    fz = N(1.6)
    fizz = hp(white(fz, rng), 4000) * (rng.random(fz) > 0.985) * 1.0
    fizz = add(fizz * perc(fz, 0.6), bp(white(fz, rng), 5000, 12000) * perc(fz, 0.5) * 0.05)
    return reverb(mix((0, p, 1), (0.05, widen(fizz, rng, 0.8), 0.6)), rng, 0.6, 0.1)


@sound("meme", "Rimshot", 1, "Ba-dum-tss drum sting after a joke.", ["rimshot", "joke", "ba dum tss", "drum"])
def rimshot(rng, v):
    y = mix((0, tom(0.4, 260, 160, 0.15), 0.6), (0.17, tom(0.4, 180, 110, 0.18), 0.7), (0.38, kick(0.5), 0.6),
            (0.38, cymbal(rng, 1.4, 0.45, 1.0, 5000), 0.45))
    return reverb(y, rng, 0.8, 0.14)


@sound("meme", "Ta-Da", 1, "Showy 'ta-da!' reveal: drum hit and bright chord.", ["ta da", "reveal", "presenting", "voila"])
def tada(rng, v):
    out = mix((0, snare(rng, 200, 0.1, 0.04, 0.2), 0.6), (0.14, kick(0.5), 0.7), (0.14, cymbal(rng, 1.6, 0.6, 1, 4500), 0.3))
    for at, notes, d in [(0, [67, 72, 76], 0.12), (0.14, [72, 76, 79, 84], 1.2)]:
        n = N(d + 0.2)
        y = chord_tone(rng, notes, d + 0.2, "saw", 0.004, 2)
        y = sweep(y, logcurve(n, [(0, 800), (0.03, 4500), (d + 0.2, 1500)]), kind="lp") * adsr(n, 0.01, 0.08, 0.7, 0.2)
        out = mix((0, out, 1), (at, widen(y, rng, 0.4), 0.5))
    return reverb(out, rng, 1.2, 0.2)


@sound("meme", "Wobble", 1, "Woozy bass wobble. Confusion, dizziness, mind-blown.", ["wobble", "dizzy", "confused", "woozy"])
def wobble(rng, v):
    d = 1.5
    n = N(d)
    t = T(n)
    f = hz(36) * (1 + 0.02 * np.sin(2 * np.pi * 1.5 * t))
    y = supersaw(f, n, rng, 5, 0.01)
    lfo = 0.5 - 0.5 * np.cos(2 * np.pi * np.cumsum(3 + 3 * t / d) / SR)
    y = sweep(y, 150 + 2200 * lfo, kind="lp", order=3, res=0.7) * adsr(n, 0.02, 0.1, 0.9, 0.2)
    return widen(sat(y * 1.5, 1.5), rng, 0.3)


@sound("meme", "Honk", 1, "Clown / bike horn honk.", ["honk", "horn", "clown", "silly"])
def honk(rng, v):
    n = N(0.32)
    f = 330 * (1 + 0.04 * np.sin(np.pi * T(n) / 0.32))
    y = square(f, n, 0.3) + square(f * 1.26, n, 0.3) * 0.6
    y = peak(y, 1200, 2) * 0.6 + lp(y, 2500) * 0.4
    return reverb(st(sat(y, 2.0) * adsr(n, 0.01, 0.03, 0.9, 0.05)), rng, 0.3, 0.08)


@sound("meme", "Bloop", 1, "Goofy, liquid bloop.", ["bloop", "liquid", "goofy", "drop"])
def bloop(rng, v):
    n = N(0.18)
    f = glide(n, 200, 900, 2.5)
    return reverb(sine(f, n) * perc(n, 0.07, 0.004), rng, 0.3, 0.1)


@sound("meme", "Zip", 1, "Quick cartoon zip, like running off-screen.", ["zip", "run", "zoom off", "cartoon"])
def zip_(rng, v):
    n = N(0.22)
    f = glide(n, 400, 3500, 0.6)
    y = (sine(f, n) * 0.6 + tri(f * 0.5, n) * 0.2) * swell(n, 0.3, 0.5, 1.5)
    return pan(y, np.linspace(-0.6, 0.8, n))


@sound("meme", "Horror Stab", 1, "Screeching string-cluster stab. Jump scares and creepy reveals.", ["horror", "scare", "creepy", "stab"])
def horror(rng, v):
    d = 1.6
    n = N(d)
    y = np.zeros(n)
    for m in [84, 85, 86, 87.5, 89]:
        f = hz(m) * (1 + 0.006 * np.sin(2 * np.pi * rng.uniform(5, 7) * T(n)))
        y += saw(f, n, rng.random())
    y = sweep(y, logcurve(n, [(0, 2000), (0.05, 9000), (d, 3000)]), kind="lp") * adsr(n, 0.005, 0.15, 0.5, 0.9)
    y = add(y, hp(white(n, rng), 5000) * perc(n, 0.4) * 0.3)
    return reverb(mix((0, widen(y, rng, 0.6), 0.5), (0, thump(1.0, 100, 35, 0.05, 0.4, 2), 0.6)), rng, 2.5, 0.3)
