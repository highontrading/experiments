"""THE THIRTEENTH DOOR - Door 13 ("The Thirteenth Door"), the finale. Device: EVERYTHING AT ONCE -
every earlier episode's artefact flashes past as the house collapses."""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L
import cast_extra as X
import sets_shared as SS

X.register()
A, E = epi.at, epi.end
L12 = L.L12


def lit(lights, op=(0.5, 0.32), glows=""):
    return FX(P.darkness(lights, op=op) + glows)


def shake(t, t0, amt=1.0, k=14):
    return amt * np.exp(-max(0, t - t0) * k) * np.sin((t - t0) * 60) if t >= t0 else 0.0


# ============================================================ 01 recap: door thirteen in June's bedroom
@shot(0.0, A("Pip's bed"), fx="replay")
def s01_recap(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L12.door13(t, 0.6 if 0.3 < t % 1.0 < 0.5 else 0.0, 0.9), 540, 1480, 0, 1.0))
    o.append(previously(t))
    o.append(lit([candle_light(t, 900, 1500, 520), (540, 1100, 300)], glows=P.glow(540, 1470, 320, "#71906A", 0.2)))
    o.append(g(P.candle(t, 2), 900, 1660, 0, 0.7))
    return "".join(o), cam(t, 2.7, 1.0, 1.12, (540, 1060), (540, 1000))


# ============================================================ 02 Pip's bed was empty
@shot(A("Pip's bed"), A("And I knew"))
def s02_bed_empty(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L12.door13(t, 0, 0.7), -60, 1460, 0, 0.9))
    o.append(g(L12.pip_bed_empty(), 600, 1720, 0, 1.0))
    o.append(g(L12.teddy_fallen(), 920, 1820, 0, 0.9))
    pose = {"arm_f": -50, "fore_f": -40, "arm_b": 10, "head": -8}
    sv, _ = stand("june", pose, "scared", 180, 2330, 1.25, t=t)
    o.append(D.cast_shadow(C.person(K.june_rig(), pose, "scared"), 200, 1300, 1.6, 1.5, -0.25, op=0.4, fid="s02sh"))
    o.append(sv)
    o.append(g(P.candle(t, 3), 420, 2100, 0, 0.7))
    o.append(lit([candle_light(t, 420, 1960, 640), (-60, 1440, 220)], glows=P.glow(-60, 1440, 260, "#71906A", 0.2)))
    return "".join(o), cam(t, 2.8, 1.0, 1.06, (480, 1675), (500, 1655))


# ============================================================ 03 I couldn't open it alone
@shot(A("And I knew"), A("So I went"))
def s03_alone(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(L12.door13(t, 0, 0.8), 540, 1480, 0, 1.0))
    reach = min(1, t / 1.3)
    back = max(0, (t - 1.6) / 0.5)
    pose = {"arm_f": -70 * reach * (1 - min(1, back)) - 10, "fore_f": -30, "arm_b": 15, "head": 4}
    sv, _ = stand("june", pose, "brave" if t > 1.7 else "scared", 230, 2380, 1.3, flip=False, t=t)
    o.append(sv)
    o.append(lit([(250, 1450, 460), (540, 1440, 260)], glows=P.glow(540, 1460, 300, "#71906A", 0.22)))
    return "".join(o), cam(t, 2.7, 1.0, 1.06, (480, 1720), (470, 1690))


# ============================================================ 04 so I went back for all of them
@shot(A("So I went"), A("Dad,"))
def s04_went_back(t):
    o = [BG(SS.corridor(t))]
    ph = t * 9
    sv, _ = stand("june", walk(ph, 26, {"arm_f": -60, "fore_f": -40}), "brave", 380 + t * 160, 1720, 0.72, t=t)
    o.append(sv)
    o.append(lit([(380 + t * 160, 1250, 420), (900, 900, 220)]))
    return "".join(o), cam(t, 2.3, 1.0, 1.06, (520, 1240), (620, 1220))


# ============================================================ 05 Dad, counting in room six
@shot(A("Dad,"), A("Mom,"))
def s05_dad_room6(t):
    o = [BG(L.small_room(6, paper=False) + L.tally_wall(70 + int(t * 6)))]
    o.append(P.text("6", 540, 330, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    k = int(t * 2.4) % 5
    pose = {"arm_f": -100, "fore_f": -40 - 10 * np.sin(t * 9), "arm_b": 20, "head": 6}
    sv, _ = stand("dad", pose, "worried", 600, 1760, 0.85, flip=True, t=t)
    o.append(sv)
    o.append(D.cast_shadow(C.person(K.dad_rig(), pose, "worried"), 760, 1250, -1.4, 1.3, 0.2, op=0.35, fid="s05sh"))
    o.append(g(P.candle(t, 5), 230, 1760, 0, 0.7))
    o.append(P.text(["one", "two", "three", "four", "five"][k], 900, 900, 60, "#F7EFDC", rot=-6))
    o.append(lit([candle_light(t, 230, 1600, 640)]))
    return "".join(o), cam(t, 2.6, 1.0, 1.1, (560, 1150), (580, 1100))


# ============================================================ 06 Mom, in room eight, holding her mother's hand
@shot(A("Mom,"), A("I led them"))
def s06_mom_room8(t):
    o = [BG(L.small_room(8))]
    o.append(P.text("8", 540, 330, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    pm = {"arm_f": -30, "fore_f": -20, "arm_b": 10, "head": -6}
    sv, _ = stand("mom", pm, "sad", 420, 1760, 0.78, t=t, extra=K.shawl())
    o.append(sv)
    pc = {"arm_f": -30, "fore_f": -20, "arm_b": 10, "head": 6}
    sc, _ = stand("clara", pc, "ghost", 700, 1760, 0.78, flip=True, t=t, seed=2)
    o.append(X.ghost(sc, 0.6, fid="s06g"))
    o.append(g(C.mitten(9990), 560, 1360 + 4 * np.sin(t * 2), 0, 1.1))       # the held hands
    o.append(lit([(560, 1200, 560)], glows=P.glow(700, 1200, 360, "#71906A", 0.2)))
    return "".join(o), cam(t, 3.5, 1.3, 1.42, (560, 1330), (560, 1300))


# ============================================================ 07 I led them into the corridor
@shot(A("I led them"), A("Every family"))
def s07_led(t):
    o = [BG(SS.corridor(t))]
    ph = t * 8
    x = 300 + t * 60
    for k, (who, dx, s, ex, extra) in enumerate((("dad", 330, 0.6, "worried", ""), ("mom", 200, 0.56, "worried", K.shawl()),
                                                ("june", 0, 0.5, "brave", ""))):
        sv, _ = stand(who, walk(ph + k, 22), ex, x + dx, 1760 - k * 10, s, flip=True, t=t, seed=k, extra=extra)
        o.append(sv)
    sc, _ = stand("clara", walk(ph + 2, 20), "ghost", x + 470, 1720, 0.52, flip=True, t=t)
    o.append(X.ghost(sc, 0.5, fid="s07g"))
    o.append(lit([(x + 60, 1300, 380), (x + 300, 1200, 360)], glows=P.glow(x + 470, 1200, 220, "#71906A", 0.2)))
    return "".join(o), cam(t, 3.4, 1.0, 1.05, (560, 1420), (600, 1400))


# ============================================================ 08 every family this house had ever kept
@shot(A("Every family"), A("We stood"))
def s08_families(t):
    o = [BG(SS.corridor(t))]
    who = ["whitlock_father", "whitlock_mother", "clara_child", "silas_none", "clara", "whitlock_father", "whitlock_mother"]
    for k in range(7):
        w = who[k]
        if w == "silas_none":
            w = "clara_child"
        depth = k / 6
        s = 0.62 - 0.32 * depth
        x = 160 + (k % 4) * 240 + (t * 40 * (1 - depth))
        sv, _ = stand(w, walk(t * 7 + k, 18), "ghost" if "ghost" in X.EXPRESSIONS.get(w, ()) else "calm", x,
                      1820 - depth * 420, s, flip=True, t=t, seed=k)
        o.insert(1, X.ghost(sv, 0.62 - 0.25 * depth, fid=f"s08g{k}", tint="mould" if depth > 0.6 else "bone"))
    o.append(lit([(540, 1300, 520)], op=(0.46, 0.3), glows=P.glow(540, 1100, 520, "#71906A", 0.18)))
    return "".join(o), cam(t, 3.3, 1.06, 1.0, (540, 1250), (540, 1230))


# ============================================================ 09 we stood together before the thirteenth door
@shot(A("We stood"), A("Forty hands"))
def s09_before(t):
    o = [BG(SS.corridor(t))]
    o.append(g(L12.door13(t, 0, 0.9), 540, 1420, 0, 1.0))
    crowd = [("whitlock_father", 120, 0.5, 1), ("whitlock_mother", 960, 0.5, 1), ("clara", 230, 0.55, 1),
             ("clara_child", 880, 0.45, 1)]
    for k, (w, x, s, gh) in enumerate(crowd):
        ex = "ghost" if "ghost" in X.EXPRESSIONS.get(w, ()) else "calm"
        sv, _ = stand(w, {"arm_f": -20}, ex, x, 1780, s, flip=x > 540, t=t, seed=k)
        o.append(X.ghost(sv, 0.55, fid=f"s09g{k}"))
    for k, (w, x, s, ex, extra) in enumerate((("dad", 330, 0.66, "stern", ""), ("mom", 760, 0.62, "stern", K.shawl()),
                                             ("june", 540, 0.62, "brave", ""))):
        sv, _ = stand(w, {"arm_f": -30, "head": -4}, ex, x, 1880 + (k == 2) * 20, s, flip=(x > 540), t=t, seed=k,
                      extra=extra)
        o.append(sv)
    o.append(lit([(540, 1350, 560)], glows=P.glow(540, 1430, 360, "#71906A", 0.25)))
    return "".join(o), cam(t, 3.0, 0.95, 1.05, (540, 1470), (540, 1430))


# ============================================================ 10 forty hands on one handle
@shot(A("Forty hands"), A("And we opened it"), trans="zoom")
def s10_hands(t):
    o = [BG(L._handle_plate()), L.handle_hands(t, 16, 0.0)]
    o.append(lit([(560, 900, 720)], op=(0.45, 0.28), glows=P.glow(600, 880, 420, "#EDB65C", 0.12)))
    return "".join(o), cam(t, 2.5, 1.12, 1.25, (560, 940), (580, 900))


# ============================================================ 11 and we opened it
@shot(A("And we opened it"), A("Pip was inside"))
def s11_opened(t):
    o = [BG(L._handle_plate()), L.handle_hands(9, 16, min(1, t / 0.6))]
    flare = max(0, t - 0.9)
    o.append(lit([(560, 900, 720 + 900 * flare)], op=(0.45, 0.28),
                  glows=P.glow(300, 900, 300 + 700 * flare, "#F7EFDC", min(0.6, 0.5 * flare))))
    return "".join(o), cam(t, 2.9, 1.25, 1.12, (580, 900), (540, 960))


# ============================================================ 12 Pip asleep on the floor of an empty room
@shot(A("Pip was inside"), A("Just a room"))
def s12_pip(t):
    o = [BG(L.bare_room())]
    o.append(place(C.person(K.pip_rig(), {"arm_f": 40, "fore_f": 30, "leg_f": 20}, "sleep"), 560, 1560, 0.6,
                   rot=-84, sy=0.6 * breathe(t, 0, 0.03)))
    o.append(g(K.teddy(), 700, 1600, 30, 0.8))
    o.append(lit([(560, 1560, 520)], op=(0.42, 0.26), glows=P.glow(540, 1600, 520, "#F7EFDC", 0.16)))
    return "".join(o), cam(t, 4.3, 1.2, 1.6, (560, 1350), (580, 1500))


# ============================================================ 13 just a room. Nothing more.
@shot(A("Just a room"), A("Behind us"))
def s13_just_room(t):
    o = [BG(L.bare_room())]
    pose = {"arm_f": -60, "fore_f": -70, "arm_b": -40, "fore_b": -60, "head": 12}
    sv = person("june", pose, "calm", 470, 1640, 1.0, t=t)
    o.append(sv)
    o.append(place(C.person(K.pip_rig(), {"arm_f": 40, "fore_f": 30}, "sleep"), 610, 1560, 0.78, rot=-62))
    o.append(lit([(540, 1450, 520)], op=(0.42, 0.26), glows=P.glow(540, 1500, 500, "#F7EFDC", 0.14)))
    return "".join(o), cam(t, 2.8, 1.1, 1.18, (540, 1400), (540, 1380))


# ============================================================ 14 the house began to scream: EVERYTHING AT ONCE
@shot(A("Behind us"), A("Every door slammed"), trans="zoom")
def s14_scream(t):
    o = [BG(D.rect(-900, -900, 1980, 2900, "#120C08"))]
    k = int(t * 5) % len(L.ARTEFACTS)          # a new artefact every 0.2 s, spinning past
    for j in range(3):
        a = L.ARTEFACTS[(k + j * 3) % len(L.ARTEFACTS)]
        u = (t * 5) % 1.0
        x = 540 + (j - 1) * 330 + (u - 0.5) * 120 * (1 if j % 2 else -1)
        y = 820 + (j - 1) * 220
        o.append(g(L.artefact(a), x, y, (j - 1) * 14 + u * 10 * (1 if j else -1), 0.62 + 0.22 * (j == 1)))
    o.append(L.wall_split(min(1, t / 2.6), 160, -100, 2200, seed=140, light="#C98A2E"))
    o.append(lit([(540, 960, 760)], op=(0.42, 0.24)))
    z, cx, cy = cam(t, 3.3, 1.0, 1.15, (540, 960), (540, 960))
    return "".join(o), (z * (1 + 0.02 * np.sin(t * 40)), cx, cy)


# ============================================================ 15 every door slammed
@shot(A("Every door slammed"), A("Every wall split"))
def s15_slam(t):
    o = [BG(SS.corridor(t))]
    for k, x in enumerate((180, 540, 900)):
        p = min(1, max(0, (t - k * 0.35) / 0.18))
        o.append(g(L.slam_door(p, k), x, 1560, 0, 0.55))
        o.append(L.debris(t, k * 0.35 + 0.18, x, 1080, 6, seed=150 + k, fall=500))
    sh = sum(shake(t, k * 0.35 + 0.18, 1.0) for k in range(3))
    o.append(lit([(540, 1200, 620)], glows=P.glow(540, 1200, 500, "#71906A", 0.16)))
    z, cx, cy = cam(t, 1.8, 1.0, 1.04, (540, 1200), (540, 1200))
    return "".join(o), (z, cx + sh * 10, cy + sh * 6)


# ============================================================ 16 every wall split open
@shot(A("Every wall split"), A("Somewhere far away"))
def s16_split(t):
    o = [BG(S2.hall(t, night=True, door=False))]
    o.append(L.wall_split(min(1, t / 1.4), 300, 280, 1300, seed=160))
    o.append(L.wall_split(min(1, max(0, t - 0.4) / 1.4), 820, 300, 1200, seed=161, light="#C98A2E"))
    o.append(L.debris(t, 0.2, 300, 400, 14, seed=162))
    o.append(L.debris(t, 0.6, 820, 400, 14, seed=163))
    # the artefacts are sucked out through the cracks
    for k, a in enumerate(("rules", "crayon", "letter")):
        u = min(1, max(0, (t - 0.3 - k * 0.4) / 1.2))
        if 0 < u < 1:
            o.append(g(L.artefact(a), 540 + (k - 1) * 200 - u * 200, 1300 - u * 900, u * 200, 0.3 * (1 - u * 0.5)))
    sh = shake(t, 0.2, 1.0, 6) + shake(t, 0.6, 1.0, 6)
    o.append(lit([(300, 900, 360), (820, 900, 360), (540, 1500, 420)], glows=P.glow(300, 900, 300, "#71906A", 0.2)))
    z, cx, cy = cam(t, 2.2, 1.0, 1.08, (540, 1000), (540, 980))
    return "".join(o), (z, cx + sh * 8, cy)


# ============================================================ 17 a man in an apron, weeping
@shot(A("Somewhere far away"), A("We ran out"))
def s17_silas_weeps(t):
    o = [BG(SS.workshop(t))]
    pose = {"arm_f": -130, "fore_f": -110, "arm_b": -120, "fore_b": -100, "head": 14}
    sv, hip = stand("silas", pose, "weep", 540, 1840, 0.95, t=t, sq=(1.0, 1 - 0.02 * abs(np.sin(t * 5))))
    o.append(D.cast_shadow(C.person(X.silas_rig(), pose, "weep"), 760, 1300, -1.5, 1.4, 0.3, op=0.4, fid="s17sh"))
    o.append(sv)
    o.append(L.debris(t, 1.2, 540, 300, 10, seed=170))
    lx, ly = L12.lamp_flame(t * 3, 300, -60)
    o.append(g(L12.hanging_lamp(t * 3), 300, -60))
    o.append(lit([(lx, ly, 520), (540, 1100, 380)], glows=P.glow(lx, ly, 380, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 4.5, 1.0, 1.18, (540, 1200), (560, 1045))


# ============================================================ 18 we ran out across the fields in our nightclothes
@shot(A("We ran out"), A("as the farmhouse"))
def s18_run(t):
    o = [BG(L.night_field(t, 820, 1140, 0.45))]
    for k, (who, x, s, extra) in enumerate((("dad", 120, 0.5, ""), ("mom", 300, 0.46, K.shawl()), ("june", 470, 0.54, ""))):
        sv, _ = stand(who, walk(t * 10 + k, 30, {"arm_f": -40}), "scared", x + t * 140, 1760 + k * 30, s, flip=False,
                      t=t, seed=k, extra=extra)
        o.append(sv)
    pip = place(C.person(K.pip_rig(), {"arm_f": -60, "arm_b": -40}, "sleep"), 150 + t * 140, 1560, 0.28, rot=-75)
    o.append(pip)
    o.append(S2.foreground_grass(-400, 1500, 2000, 18))
    o.append(lit([(820, 900, 600), (380 + t * 140, 1450, 520)], op=(0.46, 0.28),
                  glows=P.glow(820, 900, 600, "#C98A2E", 0.14)))
    return "".join(o), cam(t, 2.7, 1.0, 1.04, (540, 1380), (600, 1380))


# ============================================================ 19 the farmhouse at the end of Crowe Lane burned to the ground
@shot(A("as the farmhouse"), A("In the morning"))
def s19_burns(t):
    burn = min(1, 0.5 + t / 3)
    o = [BG(L.night_field(t, 540, 1350, 1.05, burn))]
    o.append(g(S2.foreground_fence(-300, 1500, 2050, 19), 0, 0))
    if t > 3.0:   # the roof gives way
        o.append(L.debris(t, 3.0, 540, 600, 16, seed=190))
    o.append(lit([(540, 900, 820)], op=(0.44, 0.26), glows=P.glow(540, 900, 700, "#C98A2E", 0.2)))
    return "".join(o), cam(t, 4.5, 1.0, 0.92, (540, 1000), (540, 1060))


# ============================================================ 20 in the morning, Dad drove us away
@shot(A("In the morning"), A("Mom in front"))
def s20_morning(t):
    o = [BG(L.morning_road(t))]
    x = 540 + 40 * t
    s = 1.15 - 0.15 * t
    o.append(g(S2.moving_car(), x, 1500 - 60 * t, 0, -s, s))
    o.append(L.smoke(t * 2, x + 260 * s, 1480 - 60 * t, 4, seed=200, op=0.25, spread=0.3))
    return "".join(o), cam(t, 2.7, 1.0, 1.05, (540, 1150), (560, 1120))


def cabin(t, point=None):
    """inside the car: Dad driving, Mom in front, seat backs; point = (x, y) for June's pointing hand"""
    o = [BG(L.car_cabin(t, bump=0.5))]
    o.append(g(L.steering_wheel(), 330, 1060, 6 * np.sin(t * 1.3), 1.0))
    add_face(330, 1060, 130)
    add_face(780, 1080, 120)
    o.append(g(L.dad_back_head(), 330, 1180 + 3 * np.sin(t * 17), 0, 1.0))
    o.append(g(L.mom_back_head(), 780, 1200 + 3 * np.sin(t * 17 + 1), 0, 1.0))
    o.append(g(L.seat_back(560, 0), 330, 1330))
    o.append(g(L.seat_back(560, 1), 790, 1330))
    if point:
        px, py = point
        o.append(g(C.tube((px - 520, py + 900), (px - 20, py), 90, 70, PAPER, 2100) + g(K.pointing_hand(), px - 30, py, -60, 1.4)))
    return o


# ============================================================ 21 Mom in front. Pip asleep beside me.
@shot(A("Mom in front"), A("I counted us"))
def s21_cabin(t):
    o = cabin(t)
    return "".join(o), cam(t, 3.5, 1.0, 1.06, (560, 1000), (560, 980))


def back_seat(t, pose, expr, pip_lean=1.0):
    o = [BG(L.morning_road(t * 3, horizon=900, road=False))]
    o.append(D.rect(-900, -900, 1980, 500, "#3A3028"))
    o.append(D.rect(-900, 1500, 1980, 2900, "#2B2F2A"))
    o.append(D.rect(-900, 500, -40, 1500, "#2B2F2A") + D.rect(1120, 500, 1980, 1500, "#2B2F2A"))
    o.append(shape([(-200, 1100), (1300, 1100), (1300, 2000), (-200, 2000)], "#4A3628", seed=210, w=5, shade=0.12,
                   hi=0.08, hi_col="#6B5040", smooth=False))
    sv = person("june", pose, expr, 380, 1500, 0.95, t=t)
    o.append(sv)
    o.append(place(C.person(K.pip_rig(), {"arm_f": 20, "fore_f": 30}, "sleep"), 760, 1600, 0.8, rot=-18 * pip_lean,
                   sy=0.8 * breathe(t, 1, 0.025)))
    o.append(g(K.teddy(), 820, 1560, 10, 0.9))
    return o


# ============================================================ 22 I counted us. One. Two.
@shot(A("I counted us"), A("Three."))
def s22_count12(t):
    t1, t2 = A("One.", 2) - A("I counted us"), A("Two.") - A("I counted us")
    p = (330, 1000) if t < t2 else (780, 1020)
    o = cabin(t, p if t > t1 - 0.1 else None)
    if t > t1:
        o.append(P.text("1", 330, 820, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    if t > t2:
        o.append(P.text("2", 780, 840, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    return "".join(o), cam(t, 3.6, 1.0, 1.04, (560, 1050), (560, 1040))


# ============================================================ 23 Three. Four.
@shot(A("Three."), A("Then I looked"))
def s23_count34(t):
    t4 = A("Four.") - A("Three.")
    if t < t4:
        pose = {"arm_f": -80, "fore_f": -10, "head": 8}
    else:
        pose = {"arm_f": -40, "fore_f": -120, "head": -4}
    o = back_seat(t, pose, "calm" if t < t4 else "curious")
    o.append(P.text("3", 760, 1050, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    if t > t4:
        o.append(P.text("4", 380, 820, 90, "#F7EFDC", family="Liberation Serif", weight=700))
    return "".join(o), cam(t, 2.4, 1.0, 1.05, (560, 1150), (540, 1120))


def mirror_inner(t, fifth=0.0):
    """what the rear-view mirror shows: the back seat - June's eyes, Pip asleep... and someone else"""
    add_face(478, 368, 50)          # world positions with the mirror at (540, 330)
    add_face(660, 393, 36)
    if fifth > 0:
        add_face(580, 360, 45)
    o = [D.rect(-200, -80, 200, 80, "#C9D2C0"), D.rect(-200, -80, 200, -30, "#DCCFAE")]
    o.append(g(K.june_head("scared" if fifth > 0 else "curious"), -70, 84, 0, 0.42))
    o.append(g(K.pip_head("sleep"), 120, 96, -18, 0.3))
    if fifth > 0:
        o.insert(2, f'<g opacity="{min(1, fifth):.2f}">' + g(X.silas_head("stern"), 40, 70, 0, 0.36) + "</g>")
    return "".join(o)


# ============================================================ 24 then I looked in the mirror
@shot(A("Then I looked"), A("and counted five"))
def s24_mirror(t):
    o = cabin(t)
    o.append(g(L.rear_mirror(mirror_inner(t), 0.3), 540, 330, 0, 1.0))
    return "".join(o), cam(t, 1.7, 1.6, 2.0, (550, 520), (540, 400))


# ============================================================ 25 ...and counted five (SCARE)
@shot(A("and counted five"), A("I'm an old"), trans="zoom")
def s25_five(t):
    o = [BG(L.car_cabin(t))]
    o.append(g(L.rear_mirror(mirror_inner(t, 1.0), 0.6), 540, 330, 0, 1.0))
    o.append(FX(P.darkness([(540, 330, 260)], op=(0.4, 0.24))))
    z, cx, cy = cam(t, 3.3, 2.7, 3.1, (580, 345), (600, 335))
    return "".join(o), (z, cx, cy)


# ============================================================ 26 I'm an old woman now
@shot(A("I'm an old"), A("in a house"))
def s26_old(t):
    o = [BG(L.old_bedroom(t))]
    o.append(g(S2.bed_detailed(4), 640, 1800, 0, 1.15))
    o.append(g(P.pillow(1), 320, 1610, 0, 1.1))
    sv = person("old_june", {"arm_f": -40, "fore_f": -40, "head": -6}, "calm", 430, 1540, 0.85, t=t)
    o.append(sv)
    o.append(g(S2.quilt_detailed(4), 640, 1800, 0, 1.15))
    o.append(g(S2.nightstand(), 980, 1840, 0, 0.95))
    o.append(g(P.candle(t, 8), 990, 1560, 0, 0.6))
    o.append(lit([candle_light(t, 990, 1470, 640)]))
    return "".join(o), cam(t, 3.3, 1.35, 1.45, (520, 1300), (480, 1280))


# ============================================================ 27 a long life, in a house with no stairs
@shot(A("in a house"), A("Last night"))
def s27_cottage(t):
    o = [BG(L.cottage_night(t))]
    o.append(S2.foreground_grass(-400, 1500, 2050, 27))
    o.append(lit([(790, 1230, 300), (860, 300, 280)], op=(0.42, 0.26), glows=P.glow(790, 1230, 200, "#EDB65C", 0.15)))
    return "".join(o), cam(t, 3.2, 1.0, 1.08, (540, 1150), (600, 1170))


def old_wall(t, p, blows=()):
    o = [BG(L.old_bedroom(t))]
    o.append(g(L.wall_door(p, t), 620, 1450, 0, 1.0))
    for k, b in enumerate(blows):
        if t > b:
            s = pop(t, b, 14, 24)
            o.append(g(P.bulge(60, True, 2700 + k), 520 + k * 90, 900 + (k % 2) * 180, 0, 0.6 + 0.4 * s))
            o.append(P.dust_fall(t, b, 520 + k * 90, 940 + (k % 2) * 180, 8, 2710 + k))
    return o


# ============================================================ 28 Last night...
@shot(A("Last night"), A("I heard hammering"))
def s28_last_night(t):
    o = old_wall(t, 0.0)
    o.append(g(S2.bed_detailed(4), 640, 1900, 0, 1.15))
    sv = person("old_june", {"arm_f": -20, "fore_f": -10}, "afraid", 430, 1600, 1.0, t=t)
    o.append(sv)
    o.append(g(S2.quilt_detailed(4), 640, 1900, 0, 1.15))
    o.append(g(P.candle(t, 8), 990, 1700, 0, 0.6))
    o.append(lit([candle_light(t, 990, 1610, 620)]))
    return "".join(o), cam(t, 1.6, 1.3, 1.36, (520, 1320), (500, 1300))


# ============================================================ 29 ...I heard hammering.
@shot(A("I heard hammering"), A("I heard hammering") + 2.6)
def s29_hammering(t):
    o = old_wall(t, 0.0, blows=(0.25, 0.75, 1.25, 1.75, 2.25))
    o.append(g(P.candle(t, 8), 990, 1700, 0, 0.6))
    o.append(lit([candle_light(t, 990, 1610, 640), (620, 1000, 320)]))
    z, cx, cy = cam(t, 2.6, 1.15, 1.25, (600, 1050), (600, 1000))
    sh = sum(shake(t, b, 0.6) for b in (0.25, 0.75, 1.25, 1.75, 2.25))
    return "".join(o), (z, cx + sh * 6, cy)


# ============================================================ 30 the cliffhanger: a new door in her wall
@shot(A("I heard hammering") + 2.6, epi.T_TITLE)
def s30_new_door(t):
    p = min(1, 0.15 + t / 2.4)
    o = old_wall(t, p)
    o.append(g(S2.bed_detailed(4), 640, 2000, 0, 1.15))
    sv = person("old_june", {"arm_f": -60, "fore_f": -60, "head": 8}, "afraid", 330, 1740, 1.05, t=t)
    o.append(sv)
    o.append(g(S2.quilt_detailed(4), 640, 2000, 0, 1.15))
    o.append(g(P.candle(t, 8), 990, 1800, 0, 0.6))
    o.append(lit([candle_light(t, 990, 1710, 600), (750, 1080, 200 + 60 * p)],
                  glows=P.glow(750, 1080, 120, "#EDB65C", 0.2 * p)))
    return "".join(o), cam(t, 2.6, 1.0, 1.08, (560, 1305), (600, 1235))


# ============================================================ end card: THE END?
@shot(epi.T_TITLE, epi.DUR)
def end_card_final(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, "THE END?", epi.cfg.END_QUESTION), \
        cam(t, epi.cfg.TITLE_HOLD, 1.0, 1.05, (540, 1200), (540, 1180))
