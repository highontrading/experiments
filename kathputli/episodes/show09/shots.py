"""KATHPUTLI - Show 9 ("The Carver's Journal"). Device: Ramkishan's journal, found under the stage floor.
Opens on Dadi's puppet (Show 8), ends on thin red string marks on Chhoti's fingers."""
from shotkit import *
import ksets as KS
import ksets2 as K
import ksets3 as K3
from kshots import *

A = epi.at
E = epi.end


def sketch_baby():
    o = [ink([(-560, 160), (-500, 60), (-380, 40), (-300, 120), (-330, 240), (-460, 280), (-560, 160)], w=4, seed=9001,
             color="#3A2A1E")]
    o.append(ink([(-470, 150), (-450, 150)], w=4, seed=9002, color="#3A2A1E") +
             ink([(-400, 150), (-380, 150)], w=4, seed=9003, color="#3A2A1E") +
             ink([(-450, 200), (-420, 214), (-390, 200)], w=3, seed=9004, color="#3A2A1E"))
    return "".join(o)


def sketch_tooth():
    return (shape([(300, 60), (420, 60), (410, 200), (380, 160), (350, 220), (320, 160)], "#F4ECD8", seed=9010, w=4,
                  shade=0.1, hi=0.1) + P.text("her first tooth!", 360, 290, 40, "#3A2A1E", family="Caveat", weight=700))


def sketch_puppet():
    return g(KC.puppet("chhoti_both", 0, 0, 0.36, sway=8, arm_l=-60, arm_r=60, seed=9, string_top=-300), 460, 200, 0, 1.0,
             extra=' opacity="0.85"')


def journal_shot(t, left, right, sketch=None, dark=False, zoom=(0.62, 0.7), c0=(540, 1000), c1=(540, 1000), dur=3.0,
                 tt=99.0, lamp=(1000, 300)):
    j = journal(left, right, sketch, t=tt, dark=dark)
    return BG(table_set(t, lamp) + K.PL(g(j, 540, 1050, -1, 0.62), 1.0)), cam(t, dur, zoom[0], zoom[1], c0, c1, drift=0.3)


# ============================================================ 01 previously: Dadi was gone
@shot(0.0, A("Her puppet"), fx="replay", look="lamp")
def s01_recap(t):
    dur = A("Her puppet")
    o = [BG(K.booth_inside(t, kinds=(), lamp=(800, 1300)))]
    o.append(big_puppet_head("dadi", 540, 1050, 3.0, rot=4 * np.sin(t * 2.2), seed=6000 + 35))
    o.append(FX(previously(t)))
    return "".join(o), cam(t, dur, 1.6, 1.7, (580, 960), (580, 950))


# ============================================================ 02 her puppet hung in the booth
@shot(A("Her puppet"), A("I lifted"), look="lamp")
def s02_hung(t):
    dur = A("I lifted") - A("Her puppet")
    kinds = ("ganga", "potter", "headwife", "vikram", "man", "dadi")
    return BG(K.booth_inside(t, kinds=kinds, new_index=5, new_swing=0.4, lamp=(900, 1500))), \
        cam(t, dur, 0.9, 0.98, (900, 1160), (840, 1150))


# ============================================================ 03 I lifted the stage floor
@shot(A("I lifted"), A("Underneath,"), look="lamp")
def s03_lift(t):
    dur = A("Underneath,") - A("I lifted")
    o = [BG(K.under_stage(t, lid=1.0))]
    ch, _ = chhoti_lamp(t, 900, 2080, 0.95, "resolve", flip=True, r=640, gain=1.4)
    bundle = shape(ellipse_pts(0, 0, 150, 60, n=14), "#C8B898", seed=9200, w=4, shade=0.2, hi=0.1, tex="ticks", tex_n=8)
    o.append(g(bundle, 400, 1900, -6, 1.0) + ch)
    return "".join(o), cam(t, dur, 0.9, 1.05, (600, 1560), (560, 1700))


# ============================================================ 04 underneath, wrapped in cloth, a carver's journal
@shot(A("Underneath,"), A("Ramkishan's."), look="paper")
def s04_cloth(t):
    dur = A("Ramkishan's.") - A("Underneath,")
    op = ease(min(1, t / 1.2))
    cloth = shape([(-500, -360), (500, -380), (520, 380), (-520, 360)], "#C8B898", seed=9210, w=4, shade=0.2, hi=0.1,
                  tex="ticks", tex_n=20)
    book = shape([(-330, -420), (330, -420), (340, 420), (-340, 420)], "#4A2A18", seed=9211, w=5, shade=0.25, hi=0.12,
                 tex="ticks", tex_n=12, smooth=False)
    flap = shape([(-500, -360), (500, -380), (480, -380 + 740 * (1 - op)), (-480, -360 + 740 * (1 - op))], "#B8A888",
                  seed=9212, w=4, shade=0.15, hi=0.1)
    return BG(table_set(t, (1000, 300)) + K.PL(g(cloth + book + flap, 540, 1050, -3, 0.9), 1.0)), \
        cam(t, dur, 0.8, 0.9, (540, 1060), (540, 1040))


# ============================================================ 05 Ramkishan's
@shot(A("Ramkishan's."), A("Gentle pages."), look="paper")
def s05_name(t):
    dur = A("Gentle pages.") - A("Ramkishan's.")
    book = (shape([(-330, -420), (330, -420), (340, 420), (-340, 420)], "#4A2A18", seed=9211, w=5, shade=0.25, hi=0.12,
                  tex="ticks", tex_n=12, smooth=False) +
            P.text("Ramkishan", 0, 0, 90, OCHRE, family="Caveat", weight=700, rot=-4))
    return BG(table_set(t, (1000, 300)) + K.PL(g(book, 540, 1050, -3, 0.9), 1.0)), \
        cam(t, dur, 1.2, 1.35, (540, 1050), (540, 1040), drift=0.3)


# ============================================================ journal close-ups: one page fills the frame, big hand,
# bright paper, and something always moving at the frame edge (the lamp being carried, a moth, a string)
INK_BROWN, INK_RED = "#2A1E16", "#9A1A12"


def page(lines, tt, size=74, speed=22.0, dark=False, red=(), red_t=0.0, red_size=None, sketch="", seed=0, x=-400,
         y=-470, lh=1.25):
    """one journal page (origin at centre, 940 x 1320). `red` lines are written after the brown ones, in red ink"""
    col = "#EEE2C4" if not dark else "#D8C49C"
    o = [paper(940, 1320, 9400 + seed, col, torn=False, stains=3)]
    o.append(ink([(-470, -660), (-470, 660)], w=10, seed=9450 + seed, color="#6A4A2E"))          # the spine edge
    for k in range(13):
        o.append(ink([(-420, -520 + k * 92), (430, -520 + k * 92)], w=1.2, seed=9460 + k, color="#C4B08A"))
    o.append(hand_text(lines, x, y, size, INK_BROWN, lh, tt, speed))
    if red:
        ry = y + len(lines) * size * lh + 20
        o.append(hand_text(list(red), x, ry + (red_size or size) * 0.2, red_size or size, INK_RED, lh, red_t, speed))
    o.append(sketch)
    return "".join(o)


def page_set(t, pg, lamp=(1000, 300), rot=-1.5, s=1.0, y=960, extra=""):
    return BG(table_set(t, lamp) + K.PL(g(pg, 540, y, rot, s), 1.0) + extra)


def flip_sheet(p, seed=0, dark=False):
    """a page turning over the spine (p 0..1), seen from above"""
    col = "#E4D6B4" if not dark else "#CDB68C"
    w = 920 * np.cos(np.pi * p)
    lift = 120 * np.sin(np.pi * p)
    pts = [(-470, -660), (-470 + w, -660 - lift), (-470 + w, 660 - lift * 0.6), (-470, 660)]
    return shape(pts, col, seed=9490 + seed, w=3, shade=0.25 * np.sin(np.pi * p), hi=0.05, smooth=False)


def moth(t, x0, y0, x1, y1, dur, s=1.0, seed=0):
    """a moth blundering across the frame toward the lamp"""
    p = min(1.0, t / dur)
    x = lerp(x0, x1, p) + 40 * s * np.sin(t * 9 + seed)
    y = lerp(y0, y1, p) + 30 * s * np.sin(t * 13 + seed * 2)
    flap = 0.35 + 0.65 * abs(np.sin(t * 38 + seed))
    o = ""
    for sx in (-1, 1):
        o += shape([(0, 0), (sx * 46 * s, -30 * s * flap), (sx * 54 * s, 6 * s), (sx * 20 * s, 22 * s)], "#B8A488",
                   seed=5300 + seed + sx, w=2.5, shade=0.2, hi=0.1)
    o += shape(ellipse_pts(0, 6 * s, 8 * s, 24 * s, n=10), "#5A4A3A", seed=5310 + seed, w=2, shade=0.2, hi=0.1)
    return g(o, x, y, 25 * np.sin(t * 5 + seed), 1.0)


def thread(t, x, top, length, seed=0, amp=18, twitch=None):
    """a real string hanging down out of the dark across the frame"""
    sw = amp * np.sin(t * 1.6 + seed) + 0.4 * amp * np.sin(t * 3.7 + seed)
    if twitch is not None and t > twitch:
        sw += 60 * np.exp(-(t - twitch) * 5) * np.sin((t - twitch) * 24)
    bot = top + length
    return ink([(x, top), (x + sw * 0.4, top + length * 0.5), (x + sw, bot)], w=3, seed=5400 + seed,
               color="#D8CCB0", taper=(0, 0), wobble=0.2, opacity=0.9)


def dust(t, n=26, seed=0, y0=1300, y1=1900):
    """grit blowing across the bottom of the frame"""
    rng = np.random.default_rng(seed)
    o = ""
    for k in range(n):
        sp = rng.uniform(300, 700)
        x = (rng.uniform(-200, 1300) + sp * t) % 1500 - 200
        y = rng.uniform(y0, y1) + 20 * np.sin(t * 3 + k)
        r = rng.uniform(3, 8)
        o += KS.op(shape(ellipse_pts(x, y, r, r * 0.7, n=6), "#A08A64", seed=9600 + k, w=0, shade=0, hi=0), "#A08A64", 0.7)
    return o


def walk_lamp(t, dur, x0, y0, x1, y1):
    """the lamp Chhoti is holding, drifting at the frame edge as she reads"""
    p = ease(min(1, t / max(dur, 1e-3)))
    return (lerp(x0, x1, p) + 14 * np.sin(t * 1.3), lerp(y0, y1, p) + 10 * np.sin(t * 1.7))


# ============================================================ 06 gentle pages (Gauri, two days old)
@shot(A("Gentle pages."), A("Gauri's first"), look="paper")
def s06_gentle(t):
    dur = A("Gauri's first") - A("Gentle pages.")
    pg = page(["Gauri, two days old.", "She holds my finger", "like a string."], t * 1.4 + 0.6, size=72,
              sketch=g(sketch_baby(), 600, -40, 0, 1.2))
    return page_set(t, pg, lamp=walk_lamp(t, dur, -40, 1500, 90, 1380)), \
        cam(t, dur, 1.0, 1.08, (540, 900), (540, 880), drift=0.4)


# ============================================================ 07 Gauri's first tooth (turn the page, the tooth sketch)
@shot(A("Gauri's first"), A("A puppet of her"), trans="whip", look="paper")
def s07_tooth(t):
    dur = A("A puppet of her") - A("Gauri's first")
    pg = page(["Her first tooth!", "She bit the", "dancer's nose."], t * 1.6 + 0.4, size=80,
              sketch=g(sketch_tooth(), -304, -190, 0, 1.4))
    m = moth(t, 1150, 300, 760, 120, dur, 1.1, seed=3)
    return page_set(t, pg, lamp=(1010, 260), rot=1.2, extra=m), cam(t, dur, 1.08, 1.18, (560, 840), (540, 900),
                                                                    drift=0.4)


# ============================================================ 08 a puppet of her, laughing (memory)
@shot(A("A puppet of her"), A("Then nineteen"), fx="replay", look="dawn")
def s08_laughing(t):
    dur = A("Then nineteen") - A("A puppet of her")
    o = [BG(K.clearing(t, "dawn", "closed", villagers=False))]
    hip = 2200 - (146 + 32) * 1.1
    pose = hold("ramkishan", 640, hip, 1.1, {"f": (780, hip - 330)})
    rk, _ = stand("ramkishan", pose, "laugh", 640, 2200, 1.1, t=t)
    pup = KC.puppet("chhoti_both", 780, hip - 120, 0.4, sway=10 * np.sin(t * 4), arm_l=-40 * np.sin(t * 6),
                    arm_r=40 * np.sin(t * 6), seed=9, string_top=hip - 330)
    gr, _ = stand("gauri", {"head": -14, "arm_f": -80 + 20 * np.sin(t * 8)}, "curious", 420, 2240, 0.8, t=t, seed=2)
    o.append(rk + pup + gr + hand_over(pose, "f", 780, hip - 330, 1.1))
    return "".join(o), cam(t, dur, 0.82, 0.9, (600, 1660), (620, 1640))


# ============================================================ 09 then 1912 (the pages turn; the year, big)
@shot(A("Then nineteen"), A("The zamindar's"), look="paper")
def s09_1912(t):
    dur = A("The zamindar's") - A("Then nineteen")
    tf = A("The famine.") - A("Then nineteen")
    fp = min(1, t / 0.55)
    pg = page(["1912."], max(0, t - 0.5) * 3.0, size=150, red=["No rain."], red_t=max(0, t - 1.0) * 2.0,
              red_size=96, seed=2, y=-380)
    pg += flip_sheet(ease(fp)) if fp < 1 else ""
    grit = dust(t - tf, seed=2) if t > tf else ""   # the famine: grit blows across the page
    return page_set(t, pg, lamp=walk_lamp(t, dur, 1120, 1500, 1020, 1420), extra=grit), \
        cam(t, dur, 1.0, 1.12, (540, 820), (520, 760), drift=0.4)


# ============================================================ 09c the zamindar's lie ("stole" struck in red)
@shot(A("The zamindar's"), A("Then the last"), look="paper")
def s09c_lie(t):
    dur = A("Then the last") - A("The zamindar's")
    tl = A("lie.") - A("The zamindar's")
    pg = page(["He says I stole.", "He paid them", "to say so.", "Gauri is frightened."], t * 1.6 + 0.4, size=74,
              seed=3, y=-420)
    p = min(1, max(0, (t - tl) / 0.35))
    if p > 0:   # a red line under "stole"
        pg += ink([(-180, -390), (-180 + 220 * p, -396)], w=7, seed=9700, color=INK_RED, taper=(0.1, 0.3))
    m = moth(t, -150, 1250, 260, 700, dur, 1.0, seed=7)
    z = 1.1 + 0.03 * t + (0.25 * ease(min(1, (t - tl) / 0.4)) if t > tl else 0)
    return page_set(t, pg, lamp=(1000, 300), extra=m), (z, 520 - 40 * min(1, max(0, (t - tl) / 0.4)),
                                                        860 - 120 * min(1, max(0, (t - tl) / 0.4)))


# ============================================================ 10 then the last pages... (the pages riffle, the light dims)
@shot(A("Then the last"), A("after the fire."), look="lamp")
def s10_after(t):
    dur = A("after the fire.") - A("Then the last")
    td = A("dated") - A("Then the last")
    k = int(t / 0.45)
    fp = (t % 0.45) / 0.45
    pg = page(["Wood for the", "dancer's arms.", "Rain on the roof."], 99, size=60, dark=True, seed=4)
    if t < td:
        pg += flip_sheet(ease(fp), seed=k, dark=k > 1)
    else:
        pg = page(["After the fire."], (t - td) * 6, size=104, dark=True, seed=4, y=-360)
    return page_set(t, pg, lamp=walk_lamp(t, dur, 980, 260, 900, 200)), \
        cam(t, dur, 1.0, 1.15, (540, 960), (540, 780), drift=0.4)


# ============================================================ 10b the fire (memory)
@shot(A("after the fire."), A('"The strings'), fx="replay", look="lamp")
def s10b_fire(t):
    dur = A('"The strings') - A("after the fire.")
    o = [BG(K.PL(dark_bg("#1A0E08"), 0.5)), fire_booth(t, burn=min(1, 0.4 + t / dur), x=540, y=1900, s=1.25)]
    return "".join(o), cam(t, dur, 0.9, 1.05, (540, 1250), (540, 1150), drift=0.6)


# ============================================================ 11 "The strings would not let me die." (a string swings in)
@shot(A('"The strings'), A("Twelve watched."), look="lamp")
def s11_strings(t):
    dur = A("Twelve watched.") - A('"The strings')
    pg = page(["The strings", "would not", "let me die."], t * 1.3 + 0.3, size=96, dark=True, seed=5, y=-420)
    th = thread(t, 140, -200, 1700, seed=2, amp=30) + thread(t, 960, -200, 1300, seed=5, amp=22,
                                                              twitch=A("die.") - A('"The strings'))
    return page_set(t, pg, lamp=(980, 260), extra=th), cam(t, dur, 1.0, 1.1, (540, 900), (540, 860), drift=0.5)


# ============================================================ 11b twelve watched (the booth's puppets, swaying)
@shot(A("Twelve watched."), A("Twelve will"), look="lamp")
def s11b_watched(t):
    dur = A("Twelve will") - A("Twelve watched.")
    kinds = ("ganga", "potter", "headwife", "vikram", "man", "dadi")
    return BG(K.booth_inside(t, kinds=kinds, new_index=5, new_swing=0.6, lamp=(900, 1500))), \
        cam(t, dur, 1.0, 1.1, (300, 1150), (800, 1120), drift=0.3)


# ============================================================ 11c twelve will be carved (pattern sheets slide past)
@shot(A("Twelve will"), A("The daughter grew"), look="paper")
def s11c_carved(t):
    dur = A("The daughter grew") - A("Twelve will")
    sheets = (("Ganga", "ganga"), ("Dadi", "dadi"), ("?", "chhoti"))
    o = ""
    for k, (nm, kind) in enumerate(sheets):
        x = 1500 - 520 * k - 560 * t / dur * 1.6 + 300
        o += g(pattern_sheet(nm, kind, seed=20 + k, face_only=False), x, 1000 + 40 * k, -4 + 4 * k, 0.95)
    return BG(table_set(t, (1000, 300)) + K.PL(o, 1.0)), cam(t, dur, 0.95, 1.0, (540, 980), (540, 960), drift=0.4)


# ============================================================ 12 "The daughter grew old."
@shot(A("The daughter grew"), A("Her granddaughter"), look="lamp")
def s12_old(t):
    dur = A("Her granddaughter") - A("The daughter grew")
    pg = page(["The daughter", "grew old."], t * 1.5 + 0.3, size=104, dark=True, seed=6, y=-400)
    m = moth(t, 1200, 700, 820, 260, dur, 1.2, seed=11)
    return page_set(t, pg, lamp=walk_lamp(t, dur, -60, 1450, 40, 1350), extra=m), \
        cam(t, dur, 1.0, 1.08, (520, 820), (540, 800), drift=0.4)


# ============================================================ 12b "Her granddaughter will do." (SCARE: red ink, snap in)
@shot(A("Her granddaughter"), A("Whoever holds"), trans="zoom", look="lamp")
def s12b_will_do(t):
    dur = A("Whoever holds") - A("Her granddaughter")
    tw = A("will do.") - A("Her granddaughter")
    pg = page(["Her granddaughter"], t * 2.2 + 0.4, size=96, dark=True, seed=7, y=-420, red=["will do."],
              red_t=max(0, t - tw) * 10, red_size=150)
    snap = ease(min(1, max(0, (t - tw) / 0.25)))
    th = thread(t, 1000, -200, 1500, seed=9, amp=20, twitch=tw)
    return page_set(t, pg, lamp=(980, 260), extra=th), \
        (lerp(1.0, 1.55, snap) + 0.04 * t, lerp(540, 460, snap), lerp(820, 820, snap))


# ============================================================ 13 "Whoever holds the strings..." (a puppet on its strings)
@shot(A("Whoever holds"), A("becomes"), look="lamp")
def s13_holds(t):
    dur = A("becomes") - A("Whoever holds")
    o = [BG(K.PL(dark_bg("#1D1410"), 0.5))]
    o.append(KC.puppet("chhoti_both", 540, 1500, 1.2, sway=KC.puppet_sway(t, 2, 5), arm_l=-30 + 20 * np.sin(t * 3),
                       arm_r=30 - 20 * np.sin(t * 3 + 1), seed=9, string_top=-400))
    light(540, 1200, 900 * K.flick(t), 1.3)
    p = ease(min(1, t / dur))
    return "".join(o), (lerp(1.0, 1.25, p), 540, lerp(500, 1400, p))


# ============================================================ 13b "...becomes the puppeteer. Forever."
@shot(A("becomes"), A("I ran"), look="lamp")
def s13b_forever(t):
    dur = A("I ran") - A("becomes")
    tf = A('Forever."') - A("becomes")
    pg = page(["becomes", "the puppeteer."], t * 2.0 + 0.3, size=100, dark=True, seed=8, y=-430, red=["Forever."],
              red_t=max(0, t - tf) * 6, red_size=140)
    th = thread(t, 120, -200, 1600, seed=12, amp=26, twitch=tf)
    lx, ly = walk_lamp(t, dur, 1000, 260, 940, 300)
    return page_set(t, pg, lamp=(lx, ly), extra=th), cam(t, dur, 1.0, 1.25, (540, 860), (520, 820), drift=0.4)


# ============================================================ 14 I ran to the box
@shot(A("I ran"), A("My puppet had"), look="night")
def s14_run(t):
    dur = A("My puppet had") - A("I ran")
    o = [BG(K.clearing(t, "night", "closed"))]
    p = t / dur
    ch, _ = chhoti_lamp(t, lerp(200, 700, p), lerp(2500, 2100, p), lerp(1.0, 0.85, p), "terror", walk_amp=28, r=360)
    o.append(ch)
    return "".join(o), cam(t, dur, 0.72, 0.8, (500, 1900), (760, 1800))


# ============================================================ 15 my puppet had both eyes painted now
@shot(A("My puppet had"), A("And on my"), trans="zoom", look="lamp")
def s15_eyes(t):
    dur = A("And on my") - A("My puppet had")
    o = [BG(K.under_stage(t, lid=1.0, lamp=(780, 1560)))]
    o.append(g(KC.puppet_head("chhoti_both", 6100), 540, 1660, 0, 1.0))
    p = ease(min(1, t / dur))
    return "".join(o), (lerp(1.4, 3.4, p), 540, lerp(1600, 1580, p))


# ============================================================ 16 and on my fingers... thin red lines (SCARE)
@shot(A("And on my"), epi.T_TITLE, look="lamp")
def s16_marks(t):
    dur = epi.T_TITLE - A("And on my")
    tl = A("thin red lines.") - A("And on my")
    o = [BG(K.PL(dark_bg("#1A120E"), 0.5) + K.PL(KS.diya(t, 540, 1700, 2.2, seed=7), 1.0))]
    o.append(hands(t, marks=min(1, max(0, (t - tl) / 1.5))))
    light(560, 1600, 900, 1.4)
    return "".join(o), cam(t, dur, 1.0, 1.3, (540, 1150), (540, 1050), drift=0.3)


@shot(epi.T_TITLE, epi.DUR, look="lamp")
def end_card09(t):
    return FX(end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION)), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1000), (540, 990), drift=0.3)
