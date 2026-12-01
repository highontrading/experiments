"""THE THIRTEENTH DOOR - Door 12 ("The Bargain"). Device: a face-to-face bargain - shot / reverse-shot between
June and Silas Crowe, each exchange framed closer than the last."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L
import cast_extra as X
import sets_shared as SS

X.register()
A = epi.at

def lit(lights, op=(0.5, 0.32), glows=""):
    return FX(P.darkness(lights, op=op) + glows)


def lamp_light(t, r=None, extra=(), op=(0.54, 0.34)):
    """the workshop's swinging lantern (over the bench at x~540) plus extra pools"""
    lights = SS.workshop_lights(t)
    if r:
        lights = [(lights[0][0], lights[0][1], r)] + lights[1:]
    return lit(lights + list(extra), op=op, glows=P.glow(540, 640, 300, "#FFE7A8", 0.12))


def workshop(t, name="JUNE", clue=True):
    """the shared workshop + this episode's dressing: Silas's lost family on the wall, the PIP door in the dark"""
    o = [BG(SS.workshop(t, name))]
    o.append(g(L.family_tintype(), -130, 860, 4, 0.8))
    if clue:   # hidden clue: on a half-built door in the dark at the right, PIP is already pencilled in
        o.append(L.carved_letters("PIP", 0.5, 1460, 980, 60, seed=12))
    return o


def silas_front(t, expr, x, feet, s, pose=None, flip=True, seed=0):
    pose = pose or {"arm_f": -20, "fore_f": -30, "arm_b": 10, "head": -4}
    sv, _ = stand("silas", pose, expr, x, feet, s, flip=flip, t=t, seed=seed)
    return sv


def june_front(t, expr, x, feet, s, pose=None, flip=False, seed=1):
    pose = pose or {"arm_f": -20, "fore_f": -20, "arm_b": 10, "head": 4}
    sv, _ = stand("june", pose, expr, x, feet, s, flip=flip, t=t, seed=seed)
    return sv


# ============================================================ 01 recap: the door with JUNE on it
@shot(0.0, A("my name"), fx="replay")
def s01_recap(t):
    o = workshop(t, clue=False)
    o.append(previously(t))
    o.append(g(X.silas_back(max(0, np.sin(t * 6))), 560, 1740, 0, 0.85))
    o.append(lamp_light(t))
    return "".join(o), cam(t, 2.5, 1.15, 1.3, (600, 1150), (580, 1100))


# ============================================================ 02 he was carving my name into a door
@shot(A("my name"), A("June,"))
def s02_carving(t):
    o = workshop(t, "JUN" if t < 1.2 else "JUNE")
    o.append(g(X.silas_back(max(0, np.sin(t * 7))), 560, 1740, 0, 0.85))
    o.append(june_front(t, "scared", 90, 1760, 0.62, flip=False))
    o.append(lamp_light(t, extra=[(80, 1600, 260)]))
    return "".join(o), cam(t, 1.9, 1.0, 1.05, (520, 1300), (540, 1280))


# ============================================================ 03 "June," without turning around. "You're early."
@shot(A("June,"), A("Where's my"))
def s03_back(t):
    o = workshop(t)
    lift = max(0, np.sin(t * 5)) if t < 1.6 else 0.0
    o.append(g(X.silas_back(lift), 560, 1740, 0, 0.85))
    o.append(L.bench_fg(t).join(('<g transform="translate(-100,1880)">', "</g>")))
    o.append(lamp_light(t))
    return "".join(o), cam(t, 4.0, 1.25, 1.4, (640, 1250), (650, 1200))


# ============================================================ 04 "Where's my brother?"
@shot(A("Where's my"), A("Safe."))
def s04_brother(t):
    o = workshop(t)
    o.append(june_front(t, "brave", 360, 2250, 1.15, pose={"arm_f": -30, "fore_f": -40, "arm_b": 20, "head": 6}))
    o.append(lamp_light(t, extra=[(360, 1500, 360)]))
    return "".join(o), cam(t, 1.3, 1.25, 1.3, (420, 1690), (420, 1680))


# ============================================================ 05 "Safe. Behind the last door. Waiting for you."
@shot(A("Safe."), A("Silas Crowe"))
def s05_safe(t):
    o = workshop(t)
    o.append(g(X.silas_back(0.0), 560, 1740, 0, 0.85))
    o.append(lamp_light(t, extra=[(560, 1100, 220)]))
    return "".join(o), cam(t, 3.6, 1.4, 1.55, (640, 1150), (640, 1100))


# ============================================================ 06 Silas Crowe put down his chisel
@shot(A("Silas Crowe"), A("and turned"), trans="zoom")
def s06_chisel(t):
    o = [BG(SS.workshop(t))]
    o.append(L.bench_fg(t).join(('<g transform="translate(-100,1250) scale(1.4)">', "</g>")))
    down = ease(min(1, t / 1.2))
    cx, cy = 560, 1000 + 230 * down
    o.append(g(SS.chisel(260, 3), cx, cy, 80, 1.6))
    o.append(g(C.tube((1300, 700), (cx + 40, cy - 30), 130, 110, PAPER, 6100) + g(C.mitten(6101), cx + 30, cy - 20, 70, 3.2)))
    if down > 0.98:
        o.append(SS.shavings(cx, 1240, 8, 1.4, seed=61))
    o.append(lamp_light(t, r=900, extra=[(560, 1200, 420)]))
    return "".join(o), cam(t, 2.0, 1.0, 1.08, (560, 1150), (560, 1170))


# ============================================================ 07 ...and turned
@shot(A("and turned"), A("I saw"))
def s07_turn(t):
    o = workshop(t)
    sw = 1.0
    if t < 1.0:
        sq = antic(t, 0.9, 0.06)
        o.append(g(X.silas_back(0.0), 640, 1760, 0, 0.9 * sq[0], 0.9 * sq[1]))
    else:
        o.append(silas_front(t, "calm", 640, 1760, 0.9, flip=True))
    o.append(lamp_light(t))
    return "".join(o), cam(t, 2.4, 1.4, 1.45, (660, 1150), (660, 1120))


# ============================================================ 08 in the lamplight, I saw his face at last
@shot(A("I saw"), A("Kind,"))
def s08_face(t):
    o = workshop(t)
    o.append(silas_front(t, "calm", 640, 1760, 0.9))
    o.append(lamp_light(t, r=520))
    return "".join(o), cam(t, 2.3, 1.9, 2.1, (620, 1200), (620, 1170))


# ============================================================ 09 kind, almost. Tired.
@shot(A("Kind,"), A("A father"))
def s09_kind(t):
    tired = t > A("Tired.") - A("Kind,")
    o = workshop(t)
    o.append(silas_front(t, "grief" if tired else "kind", 640, 1760, 0.9,
                         pose={"arm_f": -20, "fore_f": -30, "arm_b": 10, "head": 8 if tired else -2}))
    o.append(lamp_light(t, r=520))
    return "".join(o), cam(t, 2.9, 2.1, 2.3, (620, 1180), (620, 1160))


# ============================================================ 10 a father who had never stopped grieving
@shot(A("A father"), A("Every family"))
def s10_grief(t):
    o = workshop(t, clue=False)
    hx, hy = 720, 1250
    pose = hold("silas", 640, 1760 - (232 + 32) * 0.9, 0.9, {"f": (hx, hy)}, flip=True)
    pose.update({"head": 16, "arm_b": 10})
    o.append(silas_front(t, "grief", 640, 1760, 0.9, pose=pose))
    o.append(g(L.family_tintype(), hx, hy - 60, -8, 1.0))
    o.append(hand_over(pose, "f", hx, hy, 0.9, flip=True))
    o.append(lamp_light(t, r=560))
    return "".join(o), cam(t, 3.0, 1.6, 1.75, (660, 1080), (680, 1110))


# ============================================================ 11 "Every family must leave someone behind," he said.
@shot(A("Every family"), A("A mother stayed"))
def s11_reverse(t):
    o = workshop(t)
    o.append(june_front(t, "scared", 520, 2050, 1.0, pose={"arm_f": -10, "arm_b": 10, "head": 2}))
    o.append(X.silas_silhouette({"arm_f": -20}, "stern", False, fid="s11sil").join(
        ('<g transform="translate(1000,1760) scale(-1.35,1.35)">', "</g>")))
    o.append(lamp_light(t, extra=[(520, 1500, 360)]))
    return "".join(o), cam(t, 3.6, 1.35, 1.48, (560, 1550), (560, 1530))


def glimpse(t, who, expr, year, fid):
    o = [BG(S2.hall(t, night=True, door=True))]
    o.append(g(P.the_door(), 540, 1450, 0, 1.0))
    sv, _ = stand(who, {"arm_f": -20, "fore_f": -10, "head": -6}, expr, 540, 1520, 0.95, t=t)
    o.append(X.ghost(sv, 0.7, fid=fid))
    o.append(FX(P.darkness([(540, 1100, 520)], op=(0.45, 0.3)) + L.memory_frame(year, t)))
    return "".join(o), cam(t, 2.5, 1.05, 1.15, (540, 1150), (540, 1120))


# ============================================================ 12 a mother stayed in 1882
@shot(A("A mother stayed"), A("A mother stayed", 2), fx="replay")
def s12_1882(t):
    return glimpse(t, "whitlock_mother", "ghost", "1882", "s12g")


# ============================================================ 13 a mother stayed in 1904
@shot(A("A mother stayed", 2), A("This time"), fx="replay")
def s13_1904(t):
    return glimpse(t, "clara", "worried", "1904", "s13g")


# ============================================================ 14 "This time, it should be you."
@shot(A("This time"), A("You have her"))
def s14_you(t):
    o = workshop(t)
    reach = ease(min(1, t / 0.8))
    o.append(silas_front(t, "stern", 640, 1760, 0.95, pose={"arm_f": -20 - 70 * reach, "fore_f": -10, "head": 4}))
    o.append(lamp_light(t, r=560))
    return "".join(o), cam(t, 2.3, 1.85, 2.05, (560, 1105), (560, 1075))


# ============================================================ 15 "You have her face."
@shot(A("You have her"), A("And if"))
def s15_her_face(t):
    o = workshop(t)
    sc, _ = stand("clara", {"head": 4}, "calm", 560, 2050, 1.15, t=t)
    o.append(X.ghost(sc, 0.35 * min(1, t / 0.8), fid="s15g"))
    o.append(june_front(t, "awe", 520, 2120, 1.2))
    o.append(lamp_light(t, extra=[(520, 1600, 420)]))
    return "".join(o), cam(t, 1.6, 2.0, 2.1, (530, 1625), (530, 1615))


# ============================================================ 16 "And if I don't open it?"
@shot(A("And if"), A("Then the house"))
def s16_if(t):
    o = workshop(t)
    o.append(june_front(t, "brave", 520, 2120, 1.2, pose={"arm_f": -10, "arm_b": 10, "head": -6}))
    o.append(lamp_light(t, extra=[(520, 1600, 420)]))
    return "".join(o), cam(t, 1.8, 2.3, 2.45, (530, 1670), (530, 1660))


# ============================================================ 17 "Then the house keeps all of them. Forever."
@shot(A("Then the house"), A("And suddenly"))
def s17_forever(t):
    o = workshop(t)
    pose = {"arm_f": -10, "fore_f": -20, "head": -4}
    o.append(D.cast_shadow(C.person(X.silas_rig(), pose, "stern"), 900, 1500, -2.0, 1.9, 0.3, op=0.45, fid="s17sh"))
    o.append(silas_front(t, "stern", 620, 1760, 0.9, pose=pose))
    o.append(lamp_light(t, r=480, op=(0.55, 0.36)))
    return "".join(o), cam(t, 3.2, 2.3, 2.6, (600, 1160), (600, 1130))


# ============================================================ 18 and suddenly, I understood the torn rule
@shot(A("And suddenly"), A("The house can"))
def s18_understood(t):
    o = workshop(t)
    o.append(june_front(t, "shock", 520, 2120, 1.2, pose={"arm_f": -60, "fore_f": -90, "arm_b": 10, "head": 6}))
    u = min(1, max(0, (t - 1.2) / 0.5))
    if u > 0:   # the torn Rules sheet rises up in her memory
        o.append(f'<g opacity="{u:.2f}">' + g(L.rules_sheet(False), 560, 1220 - 40 * u, -4, 0.5) + "</g>")
    o.append(lamp_light(t, extra=[(520, 1600, 440), (560, 1200, 360)]))
    return "".join(o), cam(t, 3.7, 1.6, 1.7, (530, 1600), (540, 1570))


# ============================================================ 19 the house can only keep the one who opens the last door alone
@shot(A("The house can"), A("Alone."), trans="zoom")
def s19_rule(t):
    o = [BG(D.rect(-900, -900, 1980, 2900, D.WOOD) + D.floor(-300, 2900, 540, seed=19))]
    o.append(g(L.rules_sheet(t > 1.0), 540, 760, -2, 1.05))
    slide = ease(min(1, max(0, (t - 0.6) / 1.0)))
    o.append(g(L.rules_scrap(min(1, max(0, (t - 1.4) / 1.8))), 548 + 500 * (1 - slide), 1207 + 60 * (1 - slide), -1, 1.05))
    o.append(g(P.candle(t, 4), 940, 1760, 0, 0.8))
    o.append(lit([candle_light(t, 920, 1580, 900)], op=(0.45, 0.28)))
    return "".join(o), cam(t, 3.7, 1.0, 1.08, (540, 900), (545, 930))


# ============================================================ 20 Alone.
@shot(A("Alone."), A("I ran back"))
def s20_alone(t):
    o = [BG(SS.workshop(t))]
    pose = {"arm_f": 10, "arm_b": -10, "head": -10}
    june = C.person(K.june_rig(), pose, "scared")
    o.append(D.cast_shadow(june, 540, 1500, 2.6, 2.6, -0.1, op=0.5, fid="s20sh"))
    sv, _ = stand("june", pose, "scared", 540, 1880, 0.7, t=t)
    o.append(sv)
    o.append(g(P.candle(t, 6), 640, 1880, 0, 0.5))
    o.append(lit([candle_light(t, 640, 1800, 520), (540, 1100, 300)], op=(0.55, 0.36)))
    return "".join(o), cam(t, 3.6, 1.0, 1.12, (540, 1400), (540, 1450))


# ============================================================ 21 I ran back through the corridor
@shot(A("I ran back"), A("through every"))
def s21_run(t):
    o = [BG(SS.corridor(t))]
    sv, _ = stand("june", walk(t * 12, 34, {"arm_f": -30}), "scared", 200 + t * 300, 1780, 0.8, t=t)
    o.append(sv)
    o.append(lit([(200 + t * 300, 1300, 460), (900, 900, 240)]))
    return "".join(o), cam(t, 1.9, 1.0, 1.0, (500, 1290), (700, 1290))


# ============================================================ 22 through every door, all the way home
@shot(A("through every"), A("But when"))
def s22_doors(t):
    o = [BG(SS.corridor(t * 2))]
    for k in range(5):   # doors flashing past
        x = 1500 - ((t * 1400 + k * 520) % 2600)
        o.append(g(P.door_frame() + P.the_door(k % 2 == 0), x, 1700, 0, 1.3))
    s = 0.6 + 0.12 * t
    sv, _ = stand("june", walk(t * 12, 34, {"arm_f": -30}), "brave", 540, 1560 + 120 * t, s, t=t)
    o.append(sv)
    o.append(lit([(540, 1250, 560)]))
    return "".join(o), cam(t, 2.4, 1.0, 1.06, (540, 1270), (540, 1320))


# ============================================================ 23 but when I reached my bedroom
@shot(A("But when"), A("door thirteen"))
def s23_bedroom(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.door13(t, 0, 0.6), -40, 1460, 0, 0.9))
    sv, _ = stand("june", walk(t * 10, 22 * (1 - min(1, t / 1.2))), "scared", 980 - 180 * min(1, t / 1.2), 1980, 0.9,
                  flip=True, t=t)
    o.append(sv)
    o.append(lit([(980, 1350, 460), (-40, 1450, 240)], glows=P.glow(-40, 1460, 280, "#71906A", 0.2)))
    return "".join(o), cam(t, 1.7, 1.0, 1.04, (560, 1440), (540, 1430))


# ============================================================ 24 door thirteen was already there
@shot(A("door thirteen"), A("Pip's bed"))
def s24_door13(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.door13(t, 0, 0.9), 540, 1480, 0, 1.0))
    o.append(lit([(540, 1100, 460)], glows=P.glow(540, 1480, 380, "#71906A", 0.26)))
    return "".join(o), cam(t, 2.6, 1.05, 1.3, (540, 1150), (540, 1050))


# ============================================================ 25 Pip's bed was empty
@shot(A("Pip's bed"), A("And from"))
def s25_empty(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.pip_bed_empty(), 560, 1700, 0, 1.15))
    o.append(g(L.teddy_fallen(), 900, 1820, 0, 1.0))
    o.append(g(S2.nightstand(), 1020, 1760, 0, 0.9))
    o.append(g(P.candle(t, 3), 1000, 1520, 0, 0.6))
    o.append(lit([candle_light(t, 1000, 1430, 620)]))
    return "".join(o), cam(t, 2.7, 1.15, 1.25, (600, 1350), (640, 1400))


# ============================================================ 26 and from the other side...
@shot(A("And from"), A("someone knocked"))
def s26_other_side(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.door13(t, 0, 0.9), 540, 1480, 0, 1.0))
    pose = {"arm_f": -20, "arm_b": 10, "head": -4}
    sv = person("june", pose, "scared", 540, 1900, 1.2, t=t)
    o.append(sv)
    o.append(lit([(540, 1250, 520)], glows=P.glow(540, 1480, 380, "#71906A", 0.26)))
    return "".join(o), cam(t, 1.8, 1.0, 1.08, (540, 1510), (540, 1460))


KNOCKS = (0.0, 0.45, 0.9)


def knock_amt(t):
    return sum(np.exp(-max(0, t - k) * 12) * (t >= k) for k in KNOCKS)


# ============================================================ 27 someone knocked (SCARE)
@shot(A("someone knocked"), A("someone knocked") + 2.4, trans="zoom")
def s27_knock(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L.door13(t, min(1, knock_amt(t)), 1.0), 540, 1480, 0, 1.0))
    o.append(lit([(540, 1000, 420), (685, 1080, 120)], glows=P.glow(685, 1080, 90, "#EDB65C", 0.3) +
                 P.glow(540, 1480, 400, "#71906A", 0.3)))
    z, cx, cy = cam(t, 2.4, 1.7, 1.85, (620, 1080), (640, 1070))
    return "".join(o), (z * (1 + 0.015 * knock_amt(t)), cx, cy)


# ============================================================ 28 three times. The cliffhanger.
@shot(A("someone knocked") + 2.4, epi.T_TITLE)
def s28_three_times(t):
    o = [BG(S2.bedroom(t))]
    kt = t + 2.4 - (A("Three times") - A("someone knocked"))
    o.append(g(L.door13(t, min(1, knock_amt(kt) * 0.6), 1.0), 540, 1480, 0, 1.0))
    pose = {"arm_f": -40, "fore_f": -50, "arm_b": 10, "head": 6}
    june = C.person(K.june_rig(), pose, "shock")
    o.append(D.cast_shadow(june, 540, 1150, 2.0, 1.8, 0.0, op=0.45, fid="s28sh"))
    o.append(g(L.pip_bed_empty(), 1120, 1800, 0, 0.8))
    sv = person("june", pose, "shock", 360, 1900, 1.2, t=t)
    o.append(sv)
    o.append(g(P.candle(t, 2), 160, 2140, 0, 0.8))
    o.append(lit([candle_light(t, 160, 2000, 620), (540, 1150, 360)],
                 glows=P.glow(540, 1480, 400, "#71906A", 0.3) + P.glow(685, 1100, 80, "#EDB65C", 0.3)))
    return "".join(o), cam(t, 4.4, 1.0, 1.08, (540, 1490), (520, 1460))


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_12(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.cfg.TITLE_HOLD, 1.0, 1.05, (540, 1200), (540, 1180))
