"""KATHPUTLI - Show 1 ("The Puppet Box"), deep-set version. Storytelling device: Chhoti's chalk slate.
Every shot is a function of local time returning (svg, camera), anchored to the narration with epi.at().
Geography (ksets2): the banyan clearing with the booth at BX; Dadi's house faces it; the well is east."""
from shotkit import *
import ksets as KS
import ksets2 as K
from kshots import *

A = epi.at
E = epi.end


# ============================================================ 01 cold open: the puppet falls into the well
@shot(0.0, A("and the whole"), look="night")
def s01_fall(t):
    dur = A("and the whole")
    tf = 2.5
    p = ease(min(1, max(0, (t - tf) / 0.5)))

    def pup(tt):
        x = lerp(-40, 70, ease(min(1, tt / 2.2)))
        lean = min(1, max(0, (tt - 1.6) / 0.9))
        s = 0.4
        if tt < tf:
            return KC.puppet("ganga", x, -300 - 448 * s, s, sway=KC.puppet_sway(tt, 1, 4) + 14 * lean, arm_l=-30 * lean,
                             arm_r=40 * lean, seed=1, string_top=-1100)
        return (KC.puppet("ganga", 100, -300 - 448 * s + 260 * p, s * (1 - 0.4 * p), sway=30, slack=min(1, p * 1.2),
                          seed=1, string_top=-1100) if p < 0.95 else
                KC.strings([(96, -380), (104, -390), (110, -384)], -1100, 7005, 0.6))
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.0, 1.18, (560, 1020), (640, 900))


# ============================================================ 02 the whole village clapped
@shot(A("and the whole"), A("By morning"), look="night")
def s02_clap(t):
    dur = A("By morning") - A("and the whole")
    show = lambda tt: KC.strings([(96, -380), (104, -390), (110, -384)], -1100, 7005, 0.6)
    o = [BG(K.clearing(t, "night", "show", show=show, torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, clap_t=t))
    return "".join(o), cam(t, dur, 0.7, 0.8, (720, 1720), (820, 1640))


# ============================================================ 03 by morning, Ganga was gone
@shot(A("By morning"), A("Dhoolgarh,"), look="dawn")
def s03_gone(t):
    dur = A("Dhoolgarh,") - A("By morning")
    return BG(K.well(t, "dawn", pots=True, ripple=1.4, villagers=False)), \
        cam(t, dur, 0.8, 1.0, (540, 1400), (430, 1560))


# ============================================================ 04 title: Dhoolgarh at dawn
@shot(A("Dhoolgarh,"), A("I was twelve."), look="dawn")
def s04_title(t):
    dur = A("I was twelve.") - A("Dhoolgarh,")
    o = [BG(K.clearing(t + 3, "dawn", None, fg_grass=True))]
    o.append(FX(title_card(t)))
    return "".join(o), cam(t, dur, 0.6, 0.66, (420, 1300), (560, 1330))


# ============================================================ 05 the slate: "I was twelve"
@shot(A("I was twelve."), A("One morning,"), look="paper")
def s05_slate(t):
    dur = A("One morning,") - A("I was twelve.")
    o = [BG(table_set(t, (1000, 560)) + K.PL(g(KS.slate([("Dhoolgarh, 1952", 84), ("Kesar (Chhoti) - age 12", 60)],
                                                         t + 0.6, KS.chalk_booth(180, 230, 0.6), write_speed=22),
                                               540, 980, -3, 1.12), 1.0))]
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 980), (560, 960))


# ============================================================ 06 one morning, a booth under our banyan
@shot(A("One morning,"), A("No cart."), look="dawn")
def s06_booth(t):
    dur = A("No cart.") - A("One morning,")
    o = [BG(K.clearing(t, "dawn", "closed"))]
    x = lerp(200, 400, ease(min(1, t / dur)))
    pose = walk(t * 6, 18) if t < dur * 0.8 else {}
    svg, _ = stand("chhoti", dict(pose, head=4), "curious", x, 2140, 0.85, t=t)
    o.append(svg)
    return "".join(o), cam(t, dur, 0.66, 0.76, (520, 1520), (700, 1520))


# ============================================================ 07 no cart, no tracks: just the smooth ring
@shot(A("No cart."), A("Just bells..."), look="dawn")
def s07_tracks(t):
    dur = A("Just bells...") - A("No cart.")
    o = [BG(K.clearing(t + 1, "dawn", "closed"))]
    svg, _ = stand("chhoti", {"head": 12}, "wary", 470, 1990, 0.9, t=t)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.0, 1.12, (600, 1760), (780, 1720))


# ============================================================ 08 just bells: she backs away
@shot(A("Just bells..."), A("ringing with"), look="dawn")
def s08_bells(t):
    dur = A("ringing with") - A("Just bells...")
    o = [BG(K.clearing(t + 1, "dawn", "closed", bells=False) + K.PL(ring_bells(t, 22, rings=False), 1.0))]
    tb = 0.35
    sx, sy = antic(t, tb, 0.12)
    x = lerp(520, 460, ease(min(1, max(0, (t - tb) / 0.6))))
    pose = {"head": -14 + 4 * np.sin(t * 3), "arm_f": 30 * ease(min(1, max(0, (t - tb) / 0.4))), "fore_f": -60,
            "leg_f": -10 * ease(min(1, max(0, (t - tb) / 0.4)))}
    svg, _ = stand("chhoti", pose, "wary" if t < tb + 0.4 else "shock", x, 2120, 1.0, t=t, sq=(sx, sy))
    o.append(svg)
    return "".join(o), cam(t, dur, 0.8, 0.92, (620, 1580), (680, 1480))


# ============================================================ 08b ...ringing with no wind
@shot(A("ringing with"), A("Dadi lit"), trans="zoom", look="dawn")
def s08b_ring(t):
    dur = A("Dadi lit") - A("ringing with")
    o = [BG(K.clearing(t + 1, "dawn", "closed", bells=False, villagers=False) + K.PL(ring_bells(t, 30, bs=0.85), 1.0))]
    return "".join(o), cam(t, dur, 2.3, 2.7, (K.BX, 1180), (K.BX, 1160), drift=0.6)


# ============================================================ 09 Dadi lit her lamp early
@shot(A("Dadi lit"), A("and told us"), look="dusk")
def s09_lamp(t):
    dur = A("and told us") - A("Dadi lit")
    lit = t > 0.5
    o = [BG(K.doorstep(t, "dusk", lamp=lit))]
    pose = hold("dadi", 640, 1580 - 152, 1.25, {"f": (880, 1040)})
    pose.update({"head": -6 + 16 * ease(min(1, max(0, (t - 0.9) / 0.4)))})
    svg, _ = stand("dadi", pose, "stern" if t < 0.9 else "guarded", 640, 1580, 1.25, t=t)
    o.append(svg + hand_over(pose, "f", 880, 1040, 1.25))
    if t < 0.7:
        o.append(KS.flame(t, 906, 1020, 0.9 + 0.5 * pop(t, 0.05), 11))
        light(906, 1000, 200, 1.0)
    if lit:
        o.append(KS.flame(t, 932, 1034, 0.6 * pop(t, 0.5), 12))
    return "".join(o), cam(t, dur, 1.1, 1.25, (740, 1120), (800, 1080))


# ============================================================ 10 and told us to stay inside
@shot(A("and told us"), A("Nobody listened."), look="dusk")
def s10_inside(t):
    dur = A("Nobody listened.") - A("and told us")
    shut = ease(min(1, max(0, (t - dur + 0.7) / 0.5)))
    o = [BG(K.doorstep(t + 2, "dusk", lamp=True, door_open=round(1.0 - 0.85 * shut, 1)))]
    sx, sy = antic(t, 0.25, 0.08)
    pose = {"arm_f": -80 + 22 * np.sin(t * 7), "fore_f": -40 + 15 * np.sin(t * 7 + 1), "head": -8 + 5 * np.sin(t * 7)}
    svg, _ = stand("dadi", pose, "stern", lerp(300, 360, ease(min(1, t / 0.5))), 1600, 1.1, t=t, sq=(sx, sy))
    fl = pop(t, 0.3)
    ch, _ = stand("chhoti", {"head": 6 + 8 * fl, "arm_f": 20 * fl}, "wary", 700 + 14 * fl, 1640, 0.78, flip=True, t=t,
                  seed=2)
    mu, _ = stand("munna", {"head": -4 - 10 * fl, "arm_f": 30 + 40 * fl}, "scared", 540 + 10 * fl, 1660, 0.7, flip=True,
                  t=t, seed=3, sq=antic(t, 0.3, 0.1))
    o.append(svg + mu + ch)
    return "".join(o), cam(t, dur, 0.8, 0.88, (560, 1250), (540, 1230))


# ============================================================ 11 nobody listened: sneaking out at night
@shot(A("Nobody listened."), A("The puppeteer sang"), look="night")
def s11_sneak(t):
    dur = A("The puppeteer sang") - A("Nobody listened.")
    o = [BG(K.clearing(t, "night", "show", curtain=0.0, torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2, skip=((0, 0), (0, 1))))
    x = lerp(-200, 300, t / dur)
    ch, _ = chhoti_lamp(t, x, 2620 - 10 * abs(np.sin(t * 6)), 0.8, "wary", walk_amp=18,
                        extra={"head": 14 * np.sin(min(1, t / dur) * np.pi)})
    mu, _ = stand("munna", walk(t * 7 + 1, 18), "secret", x - 170, 2640 - 16 * abs(np.sin(t * 7)), 0.64, t=t, seed=3)
    o.append(mu + ch)
    return "".join(o), cam(t, dur, 0.64, 0.72, (300, 2000), (560, 1920))


# ============================================================ 12 the puppeteer sang his show (clue: he throws no shadow)
@shot(A("The puppeteer sang"), A("A water-carrier"), look="night")
def s12_sutradhar(t):
    dur = A("A water-carrier") - A("The puppeteer sang")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, x=40), torches=[(250, 2000)]))]
    feet = 2160
    hip = feet - (170 + 32) * 1.15
    bar = (700, hip - 520)
    pose = hold("sutradhar", 560, hip, 1.15, {"f": (bar[0] + 60, bar[1]), "b": (bar[0] - 80, bar[1] + 10)})
    pose["head"] = 4 * np.sin(t * 1.4)
    svg, _ = stand("sutradhar", pose, "glare", 560, feet, 1.15, t=t)
    o.append(svg)
    o.append(g(ink([(-120, 0), (120, 0)], w=14, seed=8830, color="#4A3426") +
               KC.strings([(-100, 0), (-30, 0), (40, 0), (110, 0)], 900, 8831, 0.8), bar[0], bar[1]))
    o.append(g(KC.long_hand(), bar[0] + 60, bar[1] - 10, 180, 1.15) + g(KC.long_hand(5460), bar[0] - 80, bar[1], 170, 1.15))
    return "".join(o), cam(t, dur, 0.84, 0.96, (640, 1560), (640, 1480))


# ============================================================ 13 a water-carrier at a well
@shot(A("A water-carrier"), A("She looked just"), look="night")
def s13_carrier(t):
    dur = A("She looked just") - A("A water-carrier")
    pup = lambda tt: show_puppet(tt, walk_x=lerp(-150, 0, ease(min(1, tt / dur))))
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.05, 1.15, (500, 960), (520, 920))


# ============================================================ 14 she looked just like Ganga (Ganga in the crowd)
@shot(A("She looked just"), A("Her string..."), look="night")
def s14_ganga(t):
    dur = A("Her string...") - A("She looked just")
    o = [BG(K.clearing(t, "night", "show", show=lambda tt: show_puppet(tt, x=40), torches=[(250, 2000), (1480, 2000)]))]
    o.append(K.crowd(t, rows=2))
    expr = "smile" if t < dur * 0.55 else "worried"
    svg, _ = stand("ganga", {"head": 6, "arm_f": -20}, expr, 430, 2620, 1.25, t=t)
    o.append(svg + g(KS.brass_pot(1), 250, 2620, 0, 1.0))
    light(K.BX, K.BOOTH_Y - 300, 700, 0.4)
    return "".join(o), cam(t, dur, 0.9, 0.98, (560, 1860), (500, 1840))


# ============================================================ 15 her string... went slack (SCARE)
@shot(A("Her string..."), A("Next morning,"), trans="zoom", look="night")
def s15_slack(t):
    dur = A("Next morning,") - A("Her string...")
    ts = A("went slack.") - A("Her string...")
    sl = min(1, max(0, (t - ts) / 0.35))
    pup = lambda tt: show_puppet(tt, x=50, droop=0.2 + 0.8 * sl, slack=sl)
    return BG(K.stage_front(t, 1.0, "well", True, pup)), cam(t, dur, 1.7, 1.95, (640, 720), (640, 700), drift=0.5)


# ============================================================ 16 next morning, Ganga's pots by the well... still full
@shot(A("Next morning,"), A("In the booth"), look="dawn")
def s16_pots(t):
    dur = A("In the booth") - A("Next morning,")
    tf = A("Still full.") - A("Next morning,")
    o = [BG(K.well(t + 4, "dawn", pots=True, ripple=0.6))]
    if t > tf - 0.3:
        for k in range(2):
            r = 10 + ((t * 18 + k * 14) % 28)
            o.append(ink([(370 - r, 1462), (370, 1466 + r * 0.2), (370 + r, 1462)], w=2, seed=8840 + k, color="#4D5C82"))
    p = ease(min(1, max(0, (t - tf + 0.6) / 0.9)))
    z0, c0 = 0.95 + 0.2 * min(1, t / tf), (lerp(520, 440, min(1, t / tf)), lerp(1500, 1560, min(1, t / tf)))
    return "".join(o), (lerp(z0, 2.6, p), lerp(c0[0], 380, p), lerp(c0[1], 1520, p))


# ============================================================ 17 in the booth hung a new puppet
@shot(A("In the booth"), A("with Ganga's face."), look="lamp")
def s17_row(t):
    dur = A("with Ganga's face.") - A("In the booth")
    return BG(K.booth_inside(t, new_swing=1.0, lamp=(540, 1500))), cam(t, dur, 0.88, 1.02, (260, 1180), (540, 1150))


# ============================================================ 18 with Ganga's face
@shot(A("with Ganga's face."), A("I went back"), trans="zoom", look="lamp")
def s18_face(t):
    dur = A("I went back") - A("with Ganga's face.")
    o = [BG(K.booth_inside(t, kinds=(), lamp=(700, 1300)))]
    o.append(big_puppet_head("ganga", 540, 1050, 3.0, rot=6 * np.sin(t * 2.2), seed=6000 + 14))
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 900), (540, 880), drift=0.4)


# ============================================================ 19 I went back alone
@shot(A("I went back"), A("Under the stage,"), look="night")
def s19_alone(t):
    dur = A("Under the stage,") - A("I went back")
    o = [BG(K.clearing(t, "night", "closed"))]
    x = lerp(360, 620, t / dur)
    ch, _ = chhoti_lamp(t, x, 2260, 0.9, "wary", walk_amp=14, r=380)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.72, 0.84, (560, 1860), (740, 1780))


# ============================================================ 20 under the stage, a wooden box
@shot(A("Under the stage,"), A("Inside... my"), look="lamp")
def s20_under(t):
    dur = A("Inside... my") - A("Under the stage,")
    o = [BG(K.under_stage(t, lid=0.0))]
    ch, _ = chhoti_lamp(t, 930, 2080, 0.95, "curious", flip=True, r=620, gain=1.4)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.82, 0.95, (640, 1500), (700, 1520))


# ============================================================ 21 inside... my plaits
@shot(A("Inside... my"), A("My slate."), look="lamp")
def s21_lid(t):
    dur = A("My slate.") - A("Inside... my")
    tp = A("my plaits.") - A("Inside... my")
    lid = ease(min(1, t / max(0.4, tp * 0.9)))
    o = [BG(K.under_stage(t, lid=round(lid, 2)))]
    ch, _ = chhoti_lamp(t, 930, 2080, 0.95, "wary" if t < tp else "shock", flip=True, r=620, gain=1.4)
    if t > tp - 0.2:
        o.append(g(KC.puppet_head("chhoti", 6100), 540, 1660, 0, 0.9 + 0.1 * ease(min(1, (t - tp + 0.2) / 0.5))))
    o.append(ch)
    p = ease(min(1, max(0, (t - tp + 0.2) / 0.8)))
    return "".join(o), (lerp(1.0, 1.9, p), lerp(640, 520, p), lerp(1500, 1620, p))


# ============================================================ 22 my slate (a tiny copy of hers)
@shot(A("My slate."), A("My face."), look="lamp")
def s22_slate(t):
    dur = A("My face.") - A("My slate.")
    o = [BG(K.under_stage(t, lid=1.0, lamp=(700, 1640)))]
    o.append(g(KC.puppet_head("chhoti", 6100), 400, 1660, -10, 0.9))
    o.append(g(KS.slate([("SHOW 1", 150)], 99, None), 620, 1640, 8, 0.32))
    return "".join(o), cam(t, dur, 2.0, 2.2, (560, 1620), (580, 1610), drift=0.3)


# ============================================================ 23 my face (SCARE)
@shot(A("My face."), E("My face.") + 0.6, trans="zoom", look="lamp")
def s23_face(t):
    dur = E("My face.") + 0.6 - A("My face.")
    o = [BG(K.PL(dark_bg(), 0.5) + K.PL(big_puppet_head("chhoti", 540, 1060, 4.2), 1.0))]
    light(560, 1500, 900, 1.3)
    return "".join(o), cam(t, dur, 1.0, 1.06, (540, 900), (540, 890), drift=0.3)


# ============================================================ 24 Chhoti, lit from below
@shot(E("My face.") + 0.6, A("still blank."), look="lamp")
def s24_terror(t):
    dur = A("still blank.") - E("My face.") - 0.6
    back = (g(KS.under_stage_static(1.0), 560, 520, 0, 1.0) +
            g(KC.puppet("ganga", 0, 0, 0.6, sway=6, droop=0.3, seed=2, string_top=-500), 1060, 560, 0, 1.0) +
            g(KC.puppet("king", 0, 0, 0.6, sway=-4, droop=0.2, seed=3, string_top=-500), 60, 520, 0, 1.0))
    o = [BG(K.PL(back, 0.6, 6, 0.06))]
    svg, _ = lamp_in_hands(t, "chhoti", "terror", 520, 1860, 2.2, r=650)
    o.append(svg)
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 960), (540, 920), drift=0.5)


# ============================================================ 25 its eyes were still blank (cliffhanger hold)
@shot(A("still blank."), epi.T_TITLE, look="lamp")
def s25_blank(t):
    dur = epi.T_TITLE - A("still blank.")
    tilt = 7 * ease(min(1, max(0, (t - dur + 1.2) / 0.8)))
    o = [BG(K.PL(dark_bg(), 0.5) + K.PL(big_puppet_head("chhoti", 540, 1080, 5.0, rot=tilt), 1.0))]
    light(540, 1400, 900, 1.1)
    return "".join(o), cam(t, dur, 1.0, 1.35, (540, 820), (540, 740), drift=0.3)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card01(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
