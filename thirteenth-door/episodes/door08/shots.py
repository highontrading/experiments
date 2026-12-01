"""THE THIRTEENTH DOOR - Door 8: "The Letter". Storytelling device: Mom's letter (handwriting writes on as it is read).
Flashbacks (1882, 1904) play in sepia (fx="replay"). Every shot is anchored to the narration."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import shotkit
import cast_extra as X
import sets_shared as SS
import local as L

L.register_local()
A = epi.at
E = epi.end

# ------------------------------------------------------------------ cut points
T = dict(
    s02=A("She's been here"), s03=A("That night,"), s04=A("in Mom's careful"), s05=A("My darling June."),
    s06=A("I grew up"), s07=A("The girl in that"), s08=A("This house took her"), s09=A("And it never stopped"),
    s10=A("In nineteen-oh-four,"), s11=A("I was nine."), s12=A("The doors came,"), s13=A("she opened the last"),
    s14=A("and the house took her"), s15=A("I ran,"), s16=A("But this house always"), s17=A("When this farm"),
    s18=A("I knew it"), s19=A("I thought if"), s20=A("Tonight I'm going"), s21=A("to bring your father home."),
    s22=A("Look after Pip."), s23=A("In the morning,"), s24=A("Door eight was gone."), s25=A("And on the kitchen"),
    s26=A("written in fresh"), s27=A("was my name."), end=epi.T_TITLE,
)
T["s28"] = T["s27"] + 2.6


def letter_cam(t, dur, phrase, z0=1.45, z1=1.6, dy=60, dx=0):
    y = L.letter_y(phrase)
    return cam(t, dur, z0, z1, (540 + dx, y - 200), (560 + dx, y - 200 + dy), drift=0.6)


def letter_fx(t, extra=()):
    return FX(P.darkness([candle_light(t, 1010, 160, 560), (560, 1050, 760)] + list(extra), op=(0.5, 0.32)) +
              P.glow(1010, 200, 360, "#EDB65C", 0.10))


# ============================================================ 01-02  recap: the wax cylinder, Mom in the doorway
@shot(0.0, T["s02"], fx="replay")
def s01_recap_cylinder(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.nightstand(), 860, 1820, 0, 1.0))
    o.append(g(L.phonograph(), 820, 1560, 0, 0.9))
    lean = ease(min(1, t / 2.0))
    o.append(person("june", {"arm_f": -40, "fore_f": -50, "arm_b": 10, "head": 8 * lean}, "shock" if t > 1.2 else "scared",
                    420, 1560, 1.0, t=t))
    o.append(previously(t))
    o.append(FX(P.darkness([candle_light(t, 700, 1300, 520), (300, 700, 260)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 3.2, 1.0, 1.12, (560, 1150), (600, 1120))


@shot(T["s02"], T["s03"], fx="replay")
def s02_recap_mom(t):
    o = [BG(S2.hall(t, night=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    turn = t > 1.0
    o.append(person("mom", {"arm_f": -20, "fore_f": -40, "arm_b": 8, "head": -4 if turn else 6},
                    "hiding" if turn else "stern", 300, 1500, 0.95, t=t, extra=K.shawl()))
    o.append(FX(P.darkness([candle_light(t, 160, 1200, 380)], op=(0.6, 0.4))))
    return "".join(o), cam(t, 2.1, 1.25, 1.45, (360, 1000), (330, 980))


# ============================================================ 03  the letter on her pillow
@shot(T["s03"], T["s04"])
def s03_pillow(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    reach = ease(min(1, max(0, (t - 0.9) / 1.0)))
    ex, ey = lerp(250, 380, reach), lerp(1600, 1440, reach)
    hip = 1690
    pose = hold("june", 520, hip, 1.05, {"f": (ex - 20, ey)}, flip=True)
    pose.update({"arm_b": -20, "fore_b": -30, "head": -8})
    june = C.person(K.june_rig(), pose, "curious")
    o.append(D.cast_shadow(june, 660, 1180, 1.9, 1.7, -0.25, op=0.45, fid="jsh3"))
    o.append(person("june", pose, "curious" if t < 1.6 else "worried", 520, hip, 1.05, flip=True, t=t))
    o.append(g(L.envelope(seal=True), ex, ey, -10 + 20 * reach, 0.32))
    o.append(hand_over(pose, "f", ex - 20, ey, 1.05, flip=True))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 620), (800, 640, 260)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.8, 1.0, 1.12, (520, 1180), (460, 1200))


# ============================================================ 04  Mom's careful handwriting on the envelope
@shot(T["s04"], T["s05"])
def s04_envelope(t):
    o = [BG(L.tabletop())]
    o.append(g(P.candle(t, 4), 900, 420, 0, 1.0))
    slide = ease(min(1, max(0, (t - 0.8) / 1.4)))
    o.append(g(L.letter_sheet(), 205, 955 - 330 * slide, -6, 0.62))
    o.append(g(L.envelope(), 540, 1060, -6, 1.5))
    o.append(g(L.hairpin(), 200, 1500, 30, 1.2))
    o.append(FX(P.darkness([candle_light(t, 900, 260, 520), (560, 1000, 640)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.6, 1.0, 1.15, (540, 1000), (560, 960))


# ============================================================ 05  "My darling June..."
@shot(T["s05"], T["s06"])
def s05_letter_open(t):
    TT = T["s05"] + t
    o = [L.letter_scene(TT, t)]
    o.append(letter_fx(t))
    return "".join(o), letter_cam(t, 4.5, "My darling June.", 1.35, 1.55, 120)


# ============================================================ 06  June reads by candlelight; her shadow huge on the wall
@shot(T["s06"], T["s07"])
def s06_june_reads(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    hip = 1690
    lx, ly = 600, 1430
    pose = hold("june", 450, hip, 1.05, {"f": (lx + 40, ly + 10), "b": (lx - 60, ly + 20)})
    pose["head"] = 6
    june = C.person(K.june_rig(), pose, "scared")
    o.append(D.cast_shadow(june, 250, 1250, -2.1, 1.9, 0.3, op=0.5, fid="jsh6"))
    o.append(person("june", pose, "scared", 450, hip, 1.05, t=t))
    o.append(g(shape([(-80, -100), (80, -96), (84, 100), (-76, 104)], PAPER, seed=8780, w=3, shade=0.1, hi=0.05,
                     smooth=False) + "".join(D.thin([(-60, -70 + k * 22), (60, -72 + k * 22)], 2, "#4A3628", 8781 + k)
                                             for k in range(8)), lx - 10, ly - 30, 8))
    o.append(hand_over(pose, "f", lx + 40, ly + 10, 1.05) + hand_over(pose, "b", lx - 60, ly + 20, 1.05, seed=1))
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 640)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 1.9, 1.2, 1.3, (560, 1240), (580, 1220))


# ============================================================ 07-08  the 1882 photograph: Clara, and the mother the house took
@shot(T["s07"], T["s08"], fx="replay")
def s07_photo(t):
    o = [BG(L.tabletop(seed=5))]
    o.append(g(SS.photo_1882(t), 540, 960, -3, 1.25))
    o.append(g(P.candle(t, 5), 980, 1800, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 900, 1500, 900), (540, 900, 700)], op=(0.45, 0.28))))
    return "".join(o), cam(t, 3.3, 1.0, 1.55, (540, 960), (540, 1010), drift=0.5)


@shot(T["s08"], T["s09"], fx="replay")
def s08_photo_mother(t):
    o = [BG(L.tabletop(seed=5))]
    fade = t > 1.3
    o.append(g(SS.photo_1882(t + 3, faces=("haunted", "ghost", "scared") if fade else ("calm", "calm", "calm")),
               540, 960, -3, 1.25))
    o.append(g(P.candle(t, 5), 980, 1800, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 900, 1500, 900), (700, 900, 500)], op=(0.45, 0.28))))
    return "".join(o), cam(t, 2.9, 1.6, 1.9, (700, 900), (720, 880), drift=0.4)


# ============================================================ 09  "...it never stopped calling her back"
@shot(T["s09"], T["s10"])
def s09_letter_back(t):
    o = [L.letter_scene(T["s09"] + t, t)]
    o.append(letter_fx(t))
    return "".join(o), letter_cam(t, 2.7, "And it never stopped", 1.5, 1.6, 40)


# ============================================================ 10-11  1904: Clara brings little Edith to the farmhouse
@shot(T["s10"], T["s11"], fx="replay")
def s10_arrival(t):
    o = [BG(S2.dusk(t))]
    x = lerp(300, 470, min(1, t / 2.7))
    o.append(stand("clara_adult", walk(t * 5, 12), "worried", x, 1660, 0.44, t=t)[0])
    o.append(stand("edith", walk(t * 5 + 1.5, 14, {"arm_b": -30}), "scared", x + 100, 1680, 0.44, t=t, seed=1)[0])
    o.append(g(SS.sack(110, 120, seed=2, label=None), x - 60, 1650, 0, 0.5))
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    o.append(S2.foreground_grass(-300, 1400, 2140, 9800))
    o.append(FX(P.darkness([(740, 980, 240), (230, 380, 260), (540, 1450, 600)], op=(0.3, 0.18))))
    return "".join(o), cam(t, 2.7, 1.0, 1.12, (540, 1200), (500, 1260))


@shot(T["s11"], T["s12"], fx="replay")
def s11_edith(t):
    o = [BG(S2.dusk(t + 3))]
    o.append(stand("clara_adult", {"arm_f": 30, "fore_f": -20}, "sad", 330, 2160, 1.05, t=t)[0])
    o.append(stand("edith", {"arm_b": -40, "head": -6 + 4 * pop(t, 0.6)}, "scared", 620, 2140, 1.05, t=t, seed=1,
                   flip=True)[0])
    o.append(FX(P.darkness([(740, 980, 240), (540, 1200, 700)], op=(0.3, 0.18))))
    return "".join(o), cam(t, 1.4, 1.1, 1.18, (500, 1480), (520, 1460))


# ============================================================ 12  the doors came - one after another
@shot(T["s12"], T["s13"], fx="replay")
def s12_doors(t):
    n = 1 + 12 * min(1, t / 2.6)
    o = [BG(L.doors_corridor(t, n))]
    o.append(stand("edith", {"arm_f": -60, "fore_f": -70, "head": -8}, "shock", 420 + 160 * t / 2.9, 1960, 0.95, t=t)[0])
    o.append(FX(P.darkness([candle_light(t, 500 + 160 * t / 2.9, 1300, 520), (900, 800, 600)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.9, 0.95, 1.0, (260, 1240), (1000, 1240), drift=0.4)


# ============================================================ 13  on the thirteenth night she opened the last one alone
@shot(T["s13"], T["s14"], fx="replay")
def s13_last_door(t):
    o = [BG(S2.hall(t, night=True, door=True))]
    op = ease(min(1, max(0, (t - 0.9) / 1.4)))
    o.append(L.door_opening(op))
    s = 0.95
    x, feet = 820, 1800
    hip = feet - (150 + 32) * s
    cand = (x - 120 * s, hip - 150 * s)
    pose = hold("clara_adult", x, hip, s, {"f": cand}, flip=True)
    pose.update({"arm_b": 10})
    body = C.person(X.clara_adult_rig(), pose, "worried")
    o.append(D.cast_shadow(body, x + 120, feet - 420, 1.9, 1.8, -0.3, op=0.45, fid="csh13"))
    o.append(person("clara_adult", pose, "worried", x, hip, s, flip=True, t=t))
    o.append(g(P.candle(t, 6), cand[0], cand[1] + 20 * s, 0, 0.5))
    o.append(hand_over(pose, "f", *cand, s, flip=True))
    o.append(FX(P.darkness([candle_light(t, cand[0], cand[1] - 80, 380), (540, 1100, 260 * op)], op=(0.55, 0.36)) +
                P.glow(540, 1100, 300, "#4F6B4A", 0.3 * op)))
    return "".join(o), cam(t, 2.6, 1.0, 1.12, (640, 1150), (600, 1120))


# ============================================================ 14  ...and the house took her instead of us
@shot(T["s14"], T["s15"], fx="replay")
def s14_taken(t):
    o = [BG(S2.hall(t + 4, night=True, door=True))]
    shut = 1 - ease(min(1, t / 0.5))
    o.append(L.door_opening(0.8 * shut))
    o.append(stand("edith", {"arm_f": -80, "fore_f": -60, "arm_b": -30}, "cry" if t > 0.7 else "shock", 240, 2000, 1.0,
                   t=t, sq=antic(t, 0.5, 0.12))[0])
    o.append(g(P.candle(0, 6, lit=False), 700, 1560, 80, 0.5))     # her candle, dropped and out
    gh = C.person(X.clara_adult_rig(), {"arm_f": -20, "arm_b": 20}, "ghost")
    add_face(576, 969, 110)
    fade = max(0, 1 - t / 2.4)
    o.append(FX(P.darkness([(240, 1300, 380), (540, 1100, 200 * shut)], op=(0.55, 0.36)) +
                (X.ghost(place(gh, 560, 1260, 0.82), opacity=round(0.55 * fade, 2), fid="cg14") if fade > 0.02 else "")))
    return "".join(o), cam(t, 2.9, 1.05, 1.15, (460, 1340), (440, 1330))


# ============================================================ 15  I ran, and I swore I'd never return
@shot(T["s15"], T["s16"], fx="replay")
def s15_run(t):
    o = [BG(S2.dusk(t + 6))]
    p = min(1, t / 3.3)
    s = lerp(0.35, 0.75, p ** 1.6)
    feet = lerp(1560, 1800, p ** 1.6)
    o.append(stand("edith", walk(t * 13, 30, {"arm_f": -50, "arm_b": 40, "head": -10}), "cry", 560 + 40 * np.sin(t * 2),
                   feet, s, t=t, flip=t > 1.6)[0])
    o.append(S2.foreground_grass(-300, 1400, 2300, 9810))
    o.append(FX(P.darkness([(740, 980, 240), (560, 1500, 800)], op=(0.32, 0.2))))
    return "".join(o), cam(t, 3.3, 1.0, 1.06, (560, 1150), (560, 1180))


# ============================================================ 16  this house always wants what it is owed
@shot(T["s16"], T["s17"])
def s16_letter_owed(t):
    o = [L.letter_scene(T["s16"] + t, t)]
    o.append(letter_fx(t))
    return "".join(o), letter_cam(t, 3.3, "But this house always", 1.5, 1.7, 30, dx=-20)


# ============================================================ 17  the farm offered for almost nothing
@shot(T["s17"], T["s18"])
def s17_offer(t):
    o = [BG(L.tabletop(seed=3))]
    o.append(g(L.offer_letter(), 540, 940, -4, 1.1))
    o.append(g(SS.cup(seed=2), 160, 1600, 0, 1.6))
    stamp = pop(t, 2.3, 9, 16)
    if t > 2.3:   # the price circled by Dad's pencil
        pts = ellipse_pts(540, 1060, 220, 100, n=16, rot=-0.06, lump=0.05, seed=4)
        k = max(3, int(len(pts) * min(1, (t - 2.3) / 0.6)))
        o.append(ink(pts[:k], w=6, seed=8790, color="#2E2018"))
    o.append(FX(P.darkness([(540, 940, 760)], op=(0.3, 0.18))))
    return "".join(o), cam(t, 3.5, 1.05, 1.35, (540, 900), (540, 1040))


# ============================================================ 18  "I knew it was calling me home"
@shot(T["s18"], T["s19"])
def s18_mom_knew(t):
    o = [BG(SS.kitchen(t))]
    s = 0.8
    hip = 1720 - (190 + 32) * s
    lp = (600, 1120)
    pose = hold("dad", 520, hip, s, {"f": lp, "b": (lp[0] - 90, lp[1] + 10)})
    o.append(person("dad", pose, "grin", 520, hip, s, t=t))
    o.append(g(L.offer_letter(), lp[0] - 40, lp[1] - 40, 4, 0.22))
    o.append(hand_over(pose, "f", *lp, s) + hand_over(pose, "b", lp[0] - 90, lp[1] + 10, s, seed=1))
    turn = t > 0.9
    o.append(stand("mom", {"arm_f": -50, "fore_f": -80, "head": 4}, "sad" if turn else "worried", 900, 1690, 0.78,
                   flip=True, t=t, seed=2, extra=K.shawl())[0])
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.3, 1.3, 1.45, (720, 1130), (780, 1100))


# ============================================================ 19  it would take only me (a tear lands)
@shot(T["s19"], T["s20"])
def s19_letter_only(t):
    o = [L.letter_scene(T["s19"] + t, t)]
    o.append(letter_fx(t))
    return "".join(o), letter_cam(t, 3.4, "I thought if", 1.55, 1.75, 70)


# ============================================================ 20  Mom, that night, candle in hand, to door eight
@shot(T["s20"], T["s21"])
def s20_mom_candle(t):
    o = [BG(L.hall8_static(gone=False, night=True))]
    o.append(L.door_opening(0.0))
    s = 0.9
    x = lerp(1060, 850, min(1, t / 2.4))
    feet = 1780
    hip = feet - (150 + 32) * s
    cand = (x - 120 * s, hip - 150 * s)
    pose = hold("mom", x, hip, s, {"f": cand}, flip=True)
    pose.update(walk(t * 6, 10, {"arm_b": 14}))
    pose.update(hold("mom", x, hip, s, {"f": cand}, flip=True))
    body = C.person(K.mom_rig(), pose, "stern") + K.shawl()
    o.append(D.cast_shadow(body, x - 180, feet - 520, 2.2, 2.0, 0.35, op=0.5, fid="msh20"))
    o.append(person("mom", pose, "stern", x, hip, s, flip=True, t=t, extra=K.shawl()))
    o.append(g(P.candle(t, 7), cand[0], cand[1] + 20 * s, 0, 0.5))
    o.append(hand_over(pose, "f", *cand, s, flip=True))
    o.append(FX(P.darkness([candle_light(t, cand[0], cand[1] - 70, 460)], op=(0.55, 0.36))))
    return "".join(o), cam(t, 2.4, 1.0, 1.1, (720, 1150), (650, 1130))


# ============================================================ 21  through door eight, to bring your father home
@shot(T["s21"], T["s22"])
def s21_door8(t):
    o = [BG(L.hall8_static(gone=False, night=True))]
    op = ease(min(1, t / 0.9))
    o.append(L.door_opening(op))
    s = 0.86
    p = ease(min(1, max(0, (t - 0.6) / 1.4)))
    x = lerp(700, 560, p)
    feet = lerp(1760, 1460, p)
    sc = lerp(s, 0.62, p)
    o.append(stand("mom", walk(t * 5, 10 * p, {"arm_f": -70, "fore_f": -40}), "stern", x, feet, sc, flip=True, t=t,
                   extra=K.shawl())[0] if p < 0.97 else "")
    o.append(FX(P.darkness([(540, 1100, 300 + 60 * op), candle_light(t, x - 100, feet - 500, 300 * (1 - p))],
                           op=(0.55, 0.36)) + P.glow(540, 1080, 340, "#4F6B4A", 0.35 * op)))
    return "".join(o), cam(t, 2.0, 1.1, 1.3, (560, 1120), (540, 1080))


# ============================================================ 22  "Look after Pip."
@shot(T["s22"], T["s23"])
def s22_pip(t):
    o = [BG(S2.bedroom(t + 2))]
    o.append(g(S2.bed_detailed(1), 380, 1760, 0, 0.95))
    o.append(g(P.pillow(2), 160, 1620, 0, 0.95))
    o.append(place(C.person(K.pip_rig(), {}, "sleep"), 290, 1700, 0.62, rot=-80))
    add_face(133, 1672, 84)
    o.append(g(K.teddy(), 140, 1600, -30, 0.7))
    o.append(g(S2.quilt_detailed(1, (TEAL, OCHRE, "#C9BD9C", BRICK)), 380, 1760, 0, 0.95))
    o.append(stand("june", {"arm_f": -60, "fore_f": -50, "head": -10}, "scared", 830, 1980, 0.95, flip=True, t=t)[0])
    o.append(g(P.candle(t, 3), 980, 1540, 0, 0.7))
    o.append(FX(P.darkness([candle_light(t, 900, 1450, 600)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 2.6, 1.05, 1.15, (560, 1360), (520, 1340))


# ============================================================ 23  in the morning, Mom's bed was empty
@shot(T["s23"], T["s24"])
def s23_bed_empty(t):
    o = [BG(L.parents_room(t))]
    o.append(g(L.moms_side(), 520, 1760, 0, 1.0))
    o.append(g(S2.nightstand(), 980, 1800, 0, 0.9))
    o.append(g(L.burnt_stub(), 960, 1546, 0, 0.8))
    step = ease(min(1, t / 1.2))
    o.append(stand("june", walk(t * 6, 12 * (1 - step), {"arm_f": -20}), "shock" if t > 1.4 else "curious",
                   lerp(-160, 60, step), 2080, 1.05, t=t, sq=antic(t, 1.4, 0.07))[0])
    o.append(FX(P.darkness([(800, 900, 700), (400, 1600, 600)], op=(0.24, 0.14))))
    return "".join(o), cam(t, 3.1, 1.0, 1.12, (520, 1420), (500, 1400))


# ============================================================ 24  door eight was gone
@shot(T["s24"], T["s25"])
def s24_door_gone(t):
    o = [BG(L.hall8_static(gone=True) + "".join(
        D.poly([(x, 380), (x + w, 380), (x + w + 640, 2100), (x + 640, 2100)], "#F7EFDC", 0.16)
        for x, w in ((-120, 150), (110, 120))) + D.dust_motes(t, -100, 400, 900, 1900, 40, 5))]
    rub = 14 * np.sin(t * 6) * (t > 0.6)
    s = 1.0
    hip = 1960 - (104 + 32) * s
    pose = hold("june", 330, hip, s, {"f": (470 + rub, 1060)})
    o.append(person("june", pose, "scared", 330, hip, s, t=t))
    o.append(hand_over(pose, "f", 470 + rub, 1060, s))
    o.append(stand("pip", {"arm_f": -40, "fore_f": -70}, "scared", 800, 1700, 0.62, t=t, seed=2, flip=True,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    return "".join(o), cam(t, 2.6, 1.0, 1.1, (480, 1300), (520, 1270))


# ============================================================ 25-26  the kitchen table, fresh sawdust
@shot(T["s25"], T["s26"])
def s25_kitchen(t):
    o = [BG(SS.kitchen(t))]
    o.append(g(L.sawdust_name(), 440, 1296, 0, 0.36, 0.07))
    x = lerp(-120, 120, ease(min(1, t / 1.6)))
    o.append(stand("june", walk(t * 6, 12, {"arm_f": -10}), "curious", x, 1800, 0.95, t=t)[0])
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 1.6, 1.0, 1.05, (440, 1150), (440, 1140))


@shot(T["s26"], T["s27"])
def s26_sawdust(t):
    o = [BG(SS.kitchen(t + 2))]
    o.append(g(L.sawdust_name(), 440, 1296, 0, 0.36, 0.07))
    o.append(SS.shavings(620, 1300, 6, 0.6, seed=3, spread=60))
    for k in range(10):   # dust still settling
        u = ((t * 0.4 + k * 0.13) % 1)
        o.append(dot(380 + k * 14, 1150 + u * 150, 2.2, "#DCCFAE"))
    o.append(stand("june", {"arm_f": -30, "fore_f": -50, "head": 14}, "scared", 220, 1800, 0.95, t=t)[0])
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.3, 1.45, 1.8, (360, 1260), (420, 1330), drift=0.4)


# ============================================================ 27-28  SCARE: ...was my name.  (top-down)
@shot(T["s27"], T["s28"], trans="zoom")
def s27_name(t):
    o = [BG(L.tabletop())]
    o.append(g(L.sawdust_name(), 540, 960, -4, 0.8))
    o.append(g(L.carpenter_pencil(), 790, 1250, 32, 0.9))   # hidden clue: S. CROWE
    o.append(FX(P.darkness([(540, 960, 760)], op=(0.42, 0.26))))
    return "".join(o), cam(t, 2.6, 1.05, 1.15, (540, 960), (540, 950), drift=0.3)


@shot(T["s28"], T["end"])
def s28_name_hold(t):
    o = [BG(L.tabletop())]
    o.append(g(L.sawdust_name(), 540, 960, -4, 0.8))
    o.append(g(L.carpenter_pencil(), 790, 1250, 32, 0.9))
    head = C.person(K.june_rig(), {"head": 10}, "shock")
    creep = ease(min(1, t / 2.6))
    o.append(D.cast_shadow(head, 540, 2400 - 300 * creep, 1.4, -1.4, 0, op=0.5, fid="jsh28"))
    for k in range(6):   # big boot prints in the spilled dust, walking away
        x, y = 160 + k * 40, 1520 + k * 120
        o.append(g(shape(ellipse_pts(0, 0, 26, 58, n=10), "#CFC2A0", seed=8795 + k, w=0, outline=False, shade=0, hi=0),
                   x + (k % 2) * 40, y, 10, 1, 1).replace('fill="#CFC2A0"', 'fill="#CFC2A0" fill-opacity="0.5"', 1))
    o.append(FX(P.darkness([(540, 960, 700 - 120 * creep)], op=(0.45, 0.3))))
    return "".join(o), cam(t, 2.6, 1.0, 0.95, (540, 1060), (540, 1100), drift=0.3)


# ============================================================ end card
@shot(T["end"], epi.DUR)
def end_card_(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, 4.2, 1.0, 1.04, (540, 1300), (540, 1280), drift=0.3)
