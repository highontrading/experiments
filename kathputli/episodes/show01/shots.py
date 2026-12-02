"""KATHPUTLI - Show 1 ("The Puppet Box"). Storytelling device: Chhoti's chalk slate.
Every shot is a function of local time returning (svg, camera), anchored to the narration with epi.at()."""
from shotkit import *
import ksets as KS

A = epi.at
E = epi.end
NIGHT = (0.5, 0.32)
STRING = tone(PAPER)[1]


def lamp_pool(t, x, y, r=420):
    return candle_light(t, x, y, r)


def chhoti_lamp(t, x, feet, s, expr, flip=False, walk_amp=0, extra=None):
    """Chhoti carrying a clay lamp in her front hand. returns (svg, flame xy)"""
    hip = feet - (100 + 32) * s
    lx = x + (-1 if flip else 1) * 130 * s
    ly = hip - 150 * s
    pose = hold("chhoti", x, hip, s, {"f": (lx, ly)}, flip=flip)
    pose.update({"arm_b": 8, "head": -3})
    if walk_amp:
        pose.update(walk(t * 6, walk_amp))
    pose.update(extra or {})
    svg, _ = stand("chhoti", pose, expr, x, feet, s, flip=flip, t=t)
    o = svg + KS.diya(t, lx - 10 * s, ly + 8 * s, 0.9 * s, seed=7) + hand_over(pose, "f", lx, ly, s, flip=flip)
    return o, (lx + 24 * s, ly - 30 * s)


def head_close(fn, expr, x, y, s, rot=0.0):
    """a face drawn big (close-up). registers the face for the caption check"""
    add_face(x, y - 110 * s, 150 * s)
    return g(fn(expr), x, y, rot, s)


def show_puppet(t, kind="ganga", x=60, walk_x=None, droop=0.0, slack=0.0, s=0.4):
    """a puppet performing on the stage (booth-local coords; stage floor at y=-300)"""
    sway = KC.puppet_sway(t, 1, 5)
    if walk_x is not None:
        x = walk_x
        sway += 6 * np.sin(t * 6)
    return KC.puppet(kind, x, -300 - 448 * s, s, sway=sway, arm_l=-10 + 12 * np.sin(t * 3), arm_r=10 - 12 * np.sin(t * 3),
                     droop=droop, slack=slack, seed=1, string_top=-1100)


# ============================================================ 01 cold open: the puppet falls into the well
@shot(0.0, A("and the whole"))
def s01_fall(t):
    dur = A("and the whole")
    tf = 2.5                                      # the fall
    p = ease(min(1, max(0, (t - tf) / 0.5)))
    def pup(tt):
        x = lerp(-40, 70, ease(min(1, tt / 2.2)))
        lean = min(1, max(0, (tt - 1.6) / 0.9))
        s = 0.4
        if tt < tf:
            return KC.puppet("ganga", x, -300 - 448 * s, s, sway=KC.puppet_sway(tt, 1, 4) + 14 * lean, arm_l=-30 * lean,
                             arm_r=40 * lean, seed=1, string_top=-1100)
        # dropped into the painted well: only the slack strings remain, the head vanishing into the well mouth
        return (KC.puppet("ganga", 100, -300 - 448 * s + 260 * p, s * (1 - 0.4 * p), sway=30, slack=min(1, p * 1.2),
                          seed=1, string_top=-1100) if p < 0.95 else
                KC.strings([(96, -380), (104, -390), (110, -384)], -1100, 7005, 0.6))
    o = [BG(KS.stage_front(t, 1.0, "well", True, pup))]
    o.append(FX(P.darkness([lamp_pool(t, 540, 1050, 700)], op=(0.42, 0.22)) + P.glow(540, 1400, 600, OCHRE, 0.16)))
    return "".join(o), cam(t, dur, 1.0, 1.18, (560, 1020), (640, 900))


# ============================================================ 02 the crowd claps
@shot(A("and the whole"), A("By morning"))
def s02_clap(t):
    dur = A("By morning") - A("and the whole")
    show = lambda tt: KC.strings([(96, -380), (104, -390), (110, -384)], -1100, 7005, 0.6)
    o = [BG(KS.booth_night(t, 1.0, show, True, clap_t=t))]
    o.append(FX(P.darkness([lamp_pool(t, 540, 1420, 620)], op=(0.52, 0.32)) + P.glow(540, 1500, 700, OCHRE, 0.14)))
    return "".join(o), cam(t, dur, 0.78, 0.86, (540, 1650), (540, 1580))


# ============================================================ 03 by morning, Ganga was gone
@shot(A("By morning"), A("Dhoolgarh,"))
def s03_gone(t):
    dur = A("Dhoolgarh,") - A("By morning")
    o = [BG(KS.well_morning(t, pots=True, ripple=1.4))]
    return "".join(o), cam(t, dur, 0.82, 1.05, (540, 1400), (430, 1540))


# ============================================================ 04 title over the dunes
@shot(A("Dhoolgarh,"), A("I was twelve."))
def s04_title(t):
    dur = A("I was twelve.") - A("Dhoolgarh,")
    o = [BG(KS.village_dawn(t + 3))]
    a = min(1, t / 0.6)
    title = (P.text("KATHPUTLI", 0, 0, 120, PAPER, family="Liberation Serif", weight=700, spacing=14) +
             ink([(-330, 34), (330, 30)], w=5, seed=8801, color=BRICK) +
             P.text("THE FEAR STORIES", 0, 90, 34, tone(PAPER)[1], family="Liberation Serif", weight=700, spacing=10))
    o.append(g(title, 540, 640, 0, 1.0, extra=f' opacity="{a:.2f}"'))
    return "".join(o), cam(t, dur, 0.62, 0.68, (540, 1250), (560, 1280))


# ============================================================ 05 the slate: "I was twelve"
@shot(A("I was twelve."), A("One morning,"))
def s05_slate(t):
    dur = A("One morning,") - A("I was twelve.")
    o = ['<rect x="-900" y="-900" width="2900" height="3900" fill="#4A3426"/>']
    o.append(D.stipple([(-900, -900), (2000, -900), (2000, 3000), (-900, 3000)], 260, 8810, "#2D1F16", 2.4, 0.5))
    sl = KS.slate([("Dhoolgarh, 1952", 84), ("Kesar (Chhoti) - age 12", 60)], t + 0.6,
                  KS.chalk_booth(180, 230, 0.6), write_speed=22)
    o.append(g(sl, 540, 900, -3, 1.12))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 920), (560, 900))


# ============================================================ 06 one morning, a booth under the banyan
@shot(A("One morning,"), A("No cart."))
def s06_booth(t):
    dur = A("No cart.") - A("One morning,")
    o = [BG(KS.village_dawn(t))]
    x = lerp(120, 300, ease(min(1, t / dur)))
    pose = walk(t * 6, 18) if t < dur * 0.8 else {}
    svg, hip = stand("chhoti", dict(pose, head=4), "curious", x, 2060, 0.82, t=t)
    o.append(svg)
    return "".join(o), cam(t, dur, 0.62, 0.8, (520, 1450), (700, 1480))


# ============================================================ 07 no cart, no tracks
@shot(A("No cart."), A("Just bells..."))
def s07_tracks(t):
    dur = A("Just bells...") - A("No cart.")
    o = [BG(KS.village_dawn(t + 1))]
    # Chhoti's bare feet at the edge of the smooth ring
    svg, hip = stand("chhoti", {"head": 12}, "wary", 420, 1980, 0.9, t=t)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.0, 1.12, (520, 1800), (760, 1760))


# ============================================================ 08a just bells: Chhoti backs away from the booth
def ring_bells(t, amp=30, rings=True, bs=0.58):
    """the booth's roof bells swinging hard, with chalky ring marks pulsing out (no wind: dust hangs still)"""
    o = []
    for k in range(7):
        x = 860 + (-240 + k * 80) * 0.72
        y = 1150 + 520 - 0.72 * 740
        o.append(KS.bell(t * 1.6, x, y, bs, seed=k, amp=amp))
        if rings:
            for j in range(2):
                ph = (t * 1.3 + k * 0.37 + j * 0.5) % 1.0
                r = (14 + 46 * ph) * bs / 0.58
                arc = [(x + r * np.cos(a), y + 70 * bs + r * np.sin(a)) for a in np.linspace(-0.6, 0.6, 7)]
                arc2 = [(x - r * np.cos(a), y + 70 * bs + r * np.sin(a)) for a in np.linspace(-0.6, 0.6, 7)]
                o.append(g(ink(arc, w=3.0, seed=8850 + k * 3 + j, color=PAPER) + ink(arc2, w=3.0, seed=8870 + k * 3 + j, color=PAPER),
                           0, 0, 0, 1.0, extra=f' opacity="{0.8 * (1 - ph):.2f}"'))
    # dust motes hanging perfectly still in the air: there is no wind
    for k in range(14):
        dx, dy = (k * 137) % 520 - 260, (k * 89) % 240 - 120
        o.append(dot(860 + dx, 1180 + dy, 3, KS.SAND_HI))
    return "".join(o)


@shot(A("Just bells..."), A("ringing with"))
def s08_bells(t):
    dur = A("ringing with") - A("Just bells...")
    o = [BG(KS.village_dawn_static() + ring_bells(t, 22, rings=False))]
    tb = 0.35                                    # she hears it: squash, then steps back
    sx, sy = antic(t, tb, 0.12)
    x = lerp(470, 410, ease(min(1, max(0, (t - tb) / 0.6))))
    pose = {"head": -14 + 4 * np.sin(t * 3), "arm_f": 30 * ease(min(1, max(0, (t - tb) / 0.4))), "fore_f": -60,
            "leg_f": -10 * ease(min(1, max(0, (t - tb) / 0.4)))}
    svg, _ = stand("chhoti", pose, "wary" if t < tb + 0.4 else "shock", x, 2120, 1.0, t=t, sq=(sx, sy))
    o.append(svg)
    return "".join(o), cam(t, dur, 0.78, 0.9, (580, 1560), (640, 1460))


# ============================================================ 08b ...ringing with no wind (bells close-up)
@shot(A("ringing with"), A("Dadi lit"), trans="zoom")
def s08b_ring(t):
    dur = A("Dadi lit") - A("ringing with")
    o = [BG(KS.village_dawn_static() + ring_bells(t, 30, bs=0.85))]
    return "".join(o), cam(t, dur, 2.4, 2.9, (860, 1190), (860, 1165), drift=0.6)


# ============================================================ 09 Dadi lights her lamp early
@shot(A("Dadi lit"), A("and told us"))
def s09_lamp(t):
    dur = A("and told us") - A("Dadi lit")
    lit = t > 0.5
    o = [BG(KS.doorstep(t, lamp=lit))]
    pose = hold("dadi", 640, 1580 - 152, 1.25, {"f": (880, 1040)})
    pose.update({"head": -6 + 16 * ease(min(1, max(0, (t - 0.9) / 0.4)))})   # she glances off toward the booth
    svg, hip = stand("dadi", pose, "stern" if t < 0.9 else "guarded", 640, 1580, 1.25, t=t)
    o.append(svg + hand_over(pose, "f", 880, 1040, 1.25))
    if t < 0.7:   # the match flaring
        o.append(KS.flame(t, 906, 1020, 0.9 + 0.5 * pop(t, 0.05), 11))
    if lit:       # the wick catches with a spring
        o.append(KS.flame(t, 932, 1034, 0.6 * pop(t, 0.5), 12))
    light = [lamp_pool(t, 900, 1000, 380)] if lit else [(900, 1020, 120)]
    o.append(FX(P.darkness(light, op=(0.46, 0.28)) + (P.glow(900, 1000, 300, OCHRE, 0.2) if lit else "")))
    return "".join(o), cam(t, dur, 1.15, 1.3, (760, 1120), (800, 1080))


# ============================================================ 10 and told us to stay inside
@shot(A("and told us"), A("Nobody listened."))
def s10_inside(t):
    dur = A("Nobody listened.") - A("and told us")
    shut = ease(min(1, max(0, (t - dur + 0.7) / 0.5)))
    o = [BG(KS.doorstep(t + 2, lamp=True, door_open=1.0 - 0.85 * shut))]
    sx, sy = antic(t, 0.25, 0.08)
    pose = {"arm_f": -80 + 22 * np.sin(t * 7), "fore_f": -40 + 15 * np.sin(t * 7 + 1), "head": -8 + 5 * np.sin(t * 7)}
    svg, _ = stand("dadi", pose, "stern", lerp(260, 320, ease(min(1, t / 0.5))), 1600, 1.1, t=t, sq=(sx, sy))
    o.append(svg)
    fl = pop(t, 0.3)
    ch, _ = stand("chhoti", {"head": 6 + 8 * fl, "arm_f": 20 * fl}, "wary", 640 + 14 * fl, 1640, 0.78, flip=True, t=t, seed=2)
    mu, _ = stand("munna", {"head": -4 - 10 * fl, "arm_f": 30 + 40 * fl}, "scared", 470 + 10 * fl, 1660, 0.7, flip=True, t=t,
                  seed=3, sq=antic(t, 0.3, 0.1))
    o.append(mu + ch)
    o.append(FX(P.darkness([lamp_pool(t, 900, 1000, 460), (460, 1200, 380)], op=(0.44, 0.26)) +
                P.glow(900, 1000, 300, OCHRE, 0.18)))
    return "".join(o), cam(t, dur, 0.82, 0.9, (560, 1250), (520, 1230))


# ============================================================ 11 nobody listened: sneaking out at night
@shot(A("Nobody listened."), A("The puppeteer sang"))
def s11_sneak(t):
    dur = A("The puppeteer sang") - A("Nobody listened.")
    o = [BG(KS.booth_night(t, 1.0, None, True))]
    x = lerp(-160, 260, t / dur)
    ch, flame = chhoti_lamp(t, x, 2600 - 10 * abs(np.sin(t * 6)), 0.8, "wary", walk_amp=18,
                            extra={"head": 14 * np.sin(min(1, t / dur) * np.pi)})   # a glance back over her shoulder
    mu, _ = stand("munna", walk(t * 7 + 1, 18), "secret", x - 170, 2620 - 16 * abs(np.sin(t * 7)), 0.64, t=t, seed=3)
    o.append(mu + ch)
    o.append(FX(P.darkness([lamp_pool(t, 540, 1420, 600), (flame[0], flame[1], 260)], op=(0.54, 0.34)) +
                P.glow(540, 1500, 640, OCHRE, 0.14)))
    return "".join(o), cam(t, dur, 0.66, 0.74, (300, 1980), (560, 1900))


# ============================================================ 12 the puppeteer sang his show (clue: no shadow)
@shot(A("The puppeteer sang"), A("A water-carrier"))
def s12_sutradhar(t):
    dur = A("A water-carrier") - A("The puppeteer sang")
    o = [BG(KS.booth_night(t, 1.0, None, False))]
    hip = 2100 - (170 + 32) * 1.15
    bar = (740, hip - 520)
    pose = hold("sutradhar", 600, hip, 1.15, {"f": (bar[0] + 60, bar[1]), "b": (bar[0] - 80, bar[1] + 10)})
    pose["head"] = 4 * np.sin(t * 1.4)
    svg, _ = stand("sutradhar", pose, "glare", 600, 2100, 1.15, t=t)
    # the booth throws a long shadow from the footlights... the Sutradhar throws none (hidden clue)
    o.append(D.cast_shadow(KS.booth_static(1.0, "well"), 540, 2240, 1.05, -0.35, 0.4, 0.5, "bsh"))
    o.append(svg)
    o.append(g(ink([(-120, 0), (120, 0)], w=14, seed=8830, color="#4A3426") +
               KC.strings([(-100, 0), (-30, 0), (40, 0), (110, 0)], 900, 8831, 0.8), bar[0], bar[1]))
    o.append(g(KC.long_hand(), bar[0] + 60, bar[1] - 10, 180, 1.15) + g(KC.long_hand(5460), bar[0] - 80, bar[1], 170, 1.15))
    o.append(FX(P.darkness([lamp_pool(t, 600, 1700, 520)], op=(0.55, 0.34)) + P.glow(600, 1900, 520, OCHRE, 0.18)))
    return "".join(o), cam(t, dur, 0.9, 1.02, (620, 1500), (620, 1420))


# ============================================================ 13 a water-carrier at a well
@shot(A("A water-carrier"), A("She looked just"))
def s13_carrier(t):
    dur = A("She looked just") - A("A water-carrier")
    pup = lambda tt: show_puppet(tt, walk_x=lerp(-150, 0, ease(min(1, tt / dur))))
    o = [BG(KS.stage_front(t, 1.0, "well", True, pup))]
    o.append(FX(P.darkness([lamp_pool(t, 540, 1050, 700)], op=(0.42, 0.22)) + P.glow(540, 1400, 600, OCHRE, 0.16)))
    return "".join(o), cam(t, dur, 1.05, 1.15, (500, 960), (520, 920))


# ============================================================ 14 she looked just like Ganga
@shot(A("She looked just"), A("Her string..."))
def s14_ganga(t):
    dur = A("Her string...") - A("She looked just")
    o = [BG(KS.booth_night(t, 1.0, lambda tt: show_puppet(tt, x=40), False))]
    expr = "smile" if t < dur * 0.55 else "worried"
    svg, _ = stand("ganga", {"head": 6, "arm_f": -20}, expr, 430, 2560, 1.25, t=t)
    o.append(svg)
    o.append(g(KS.brass_pot(1), 300, 2360, 0, 0.9))
    o.append(FX(P.darkness([lamp_pool(t, 540, 1420, 560), (430, 1900, 360)], op=(0.52, 0.32)) +
                P.glow(430, 2000, 420, OCHRE, 0.18)))
    return "".join(o), cam(t, dur, 0.92, 1.0, (520, 1820), (470, 1800))


# ============================================================ 15 her string... went slack (SCARE)
@shot(A("Her string..."), A("Next morning,"), trans="zoom")
def s15_slack(t):
    dur = A("Next morning,") - A("Her string...")
    ts = A("went slack.") - A("Her string...")
    sl = min(1, max(0, (t - ts) / 0.35))
    pup = lambda tt: show_puppet(tt, x=50, droop=0.2 + 0.8 * sl, slack=sl)
    o = [BG(KS.stage_front(t, 1.0, "well", True, pup))]
    o.append(FX(P.darkness([lamp_pool(t, 600, 800, 520)], op=(0.5, 0.3)) + P.glow(600, 900, 400, OCHRE, 0.14)))
    return "".join(o), cam(t, dur, 1.7, 1.95, (640, 720), (640, 700), drift=0.5)


# ============================================================ 16 next morning, Ganga's pots by the well... still full
@shot(A("Next morning,"), A("In the booth"))
def s16_pots(t):
    dur = A("In the booth") - A("Next morning,")
    tf = A("Still full.") - A("Next morning,")
    o = [BG(KS.well_morning(t + 4, pots=True, ripple=0.6))]
    if t > tf - 0.3:   # water brimming in the pot mouth, trembling
        for k in range(2):
            r = 10 + ((t * 18 + k * 14) % 28)
            o.append(ink([(370 - r, 1462), (370, 1466 + r * 0.2), (370 + r, 1462)], w=2, seed=8840 + k, color="#4D5C82"))
    p = ease(min(1, max(0, (t - tf + 0.6) / 0.9)))
    z0, c0 = 1.0 + 0.2 * min(1, t / tf), (lerp(480, 420, min(1, t / tf)), lerp(1560, 1600, min(1, t / tf)))
    z, cx, cy = cam(t, dur, 1, 1, c0, c0)
    return "".join(o), (lerp(z0, 2.7, p), lerp(cx, 370, p), lerp(cy, 1500, p))


# ============================================================ 18 in the booth hung a new puppet
@shot(A("In the booth"), A("with Ganga's face."))
def s18_row(t):
    dur = A("with Ganga's face.") - A("In the booth")
    o = [BG(KS.booth_inside(t, new_swing=1.0))]
    return "".join(o), cam(t, dur, 0.9, 1.05, (240, 1200), (540, 1150))


# ============================================================ 19 with Ganga's face
@shot(A("with Ganga's face."), A("I went back"), trans="zoom")
def s19_face(t):
    dur = A("I went back") - A("with Ganga's face.")
    o = [BG(KS.booth_inside_static())]
    sw = 6 * np.sin(t * 2.2)
    o.append(g(KC.puppet_head("ganga", 6000 + 2 * 7), 540, 1050, sw, 3.0))
    add_face(540, 900, 330)
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 900), (540, 880), drift=0.4)


# ============================================================ 20 I went back alone
@shot(A("I went back"), A("Under the stage,"))
def s20_alone(t):
    dur = A("Under the stage,") - A("I went back")
    o = [BG(KS.booth_night_static() + g(KS.booth(t, 0.0, "well", 0.0, True, False), 540, 1670, 0, 1.05))]
    x = lerp(160, 360, t / dur)
    ch, flame = chhoti_lamp(t, x, 2500, 0.95, "wary", walk_amp=14)
    o.append(D.cast_shadow(ch, x + 40, 2500 - 10, 1.0, -0.5, -0.6, 0.45, "csh"))
    o.append(ch)
    o.append(FX(P.darkness([lamp_pool(t, flame[0], flame[1], 330)], op=(0.6, 0.38))))
    return "".join(o), cam(t, dur, 0.66, 0.74, (480, 1900), (520, 1860))


# ============================================================ 21 under the stage, a wooden box
@shot(A("Under the stage,"), A("Inside... my"))
def s21_under(t):
    dur = A("Inside... my") - A("Under the stage,")
    o = [BG(KS.under_stage(t, lid=0.0))]
    ch, flame = chhoti_lamp(t, 1020, 2080, 0.95, "curious", flip=True)
    o.append(ch)
    o.append(FX(P.darkness([lamp_pool(t, flame[0], flame[1], 520)], op=(0.62, 0.38))))
    return "".join(o), cam(t, dur, 0.82, 0.95, (640, 1500), (700, 1520))


# ============================================================ 22 inside... my plaits
@shot(A("Inside... my"), A("My slate."))
def s22_lid(t):
    dur = A("My slate.") - A("Inside... my")
    tp = A("my plaits.") - A("Inside... my")
    lid = ease(min(1, t / max(0.4, tp * 0.9)))
    o = [BG(KS.under_stage(t, lid=lid))]
    ch, flame = chhoti_lamp(t, 930, 2080, 0.95, "wary" if t < tp else "shock", flip=True)
    if t > tp - 0.2:
        o.append(g(KC.puppet_head("chhoti", 6100), 540, 1660, 0, 0.9 + 0.1 * ease(min(1, (t - tp + 0.2) / 0.5))))
    o.append(ch)
    o.append(FX(P.darkness([lamp_pool(t, flame[0], flame[1], 520), (540, 1500, 260 * lid)], op=(0.62, 0.38)) +
                P.glow(540, 1520, 260, OCHRE, 0.12 * lid)))
    p = ease(min(1, max(0, (t - tp + 0.2) / 0.8)))
    return "".join(o), (lerp(1.0, 1.9, p), lerp(640, 520, p), lerp(1500, 1620, p))


# ============================================================ 24 my slate (a tiny copy of hers)
@shot(A("My slate."), A("My face."))
def s24_slate(t):
    dur = A("My face.") - A("My slate.")
    o = [BG(KS.under_stage_static(1.0))]
    o.append(g(KS.slate([("SHOW 1", 150)], 99, None), 540, 1600, 8, 0.32))
    o.append(FX(P.darkness([lamp_pool(t, 600, 1700, 420)], op=(0.6, 0.36)) + P.glow(600, 1700, 300, OCHRE, 0.14)))
    return "".join(o), cam(t, dur, 2.2, 2.4, (540, 1640), (550, 1630), drift=0.3)


# ============================================================ 25 my face (SCARE)
@shot(A("My face."), E("My face.") + 0.6, trans="zoom")
def s25_face(t):
    dur = E("My face.") + 0.6 - A("My face.")
    o = ['<rect x="-900" y="-900" width="2900" height="3900" fill="#1D1410"/>']
    o.append(g(KC.puppet_head("chhoti", 6100), 540, 1060, 0, 4.2))
    add_face(540, 820, 420)
    o.append(FX(P.darkness([(540, 820, 520)], op=(0.55, 0.3)) + P.glow(540, 1000, 420, OCHRE, 0.12)))
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 900), (540, 890), drift=0.3)


# ============================================================ 26 Chhoti, lit from below
@shot(E("My face.") + 0.6, A("still blank."))
def s26_terror(t):
    dur = A("still blank.") - E("My face.") - 0.6
    o = ['<rect x="-900" y="-900" width="2900" height="3900" fill="#1D1410"/>']
    o.append(head_close(KC.chhoti_head, "terror", 540, 1180, 2.6))
    o.append(KS.diya(t, 520, 1420, 2.0, seed=7))
    o.append(FX(P.darkness([lamp_pool(t, 560, 1250, 520)], op=(0.55, 0.3)) + P.glow(560, 1300, 420, OCHRE, 0.2)))
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 920), (540, 880), drift=0.6)


# ============================================================ 27 its eyes were still blank (cliffhanger hold)
@shot(A("still blank."), epi.T_TITLE)
def s27_blank(t):
    dur = epi.T_TITLE - A("still blank.")
    o = ['<rect x="-900" y="-900" width="2900" height="3900" fill="#1D1410"/>']
    tilt = 7 * ease(min(1, max(0, (t - dur + 1.2) / 0.8)))      # at the very end, the head tilts
    o.append(g(KC.puppet_head("chhoti", 6100), 540, 1080, tilt, 5.0))
    add_face(540, 780, 480)
    o.append(FX(P.darkness([(540, 720, 520)], op=(0.6, 0.32))))
    return "".join(o), cam(t, dur, 1.0, 1.35, (540, 820), (540, 740), drift=0.3)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card01(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
