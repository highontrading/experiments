"""THE THIRTEENTH DOOR - Door 6: The Sheriff's Report.  Storytelling device: the sheriff's typed report."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L

try:                                    # shared cast + sets (director)
    import cast_extra as X
    X.register()
except Exception:                       # pragma: no cover - before the shared cast lands
    X = None
try:
    import sets_shared as SS
    _KITCHEN = getattr(SS, "kitchen", None)
except Exception:
    SS, _KITCHEN = None, None

A = epi.at
E = epi.end
DOOR_X, DOOR_Y = 540, 1450            # door six, in the upstairs hall (sets2.hall)
WHIS = "#71906A"


def pell(pose, expr, x, feet, s, flip=False, t=0, seed=0, sq=(1.0, 1.0), extra=""):
    """Sheriff Pell (cast_extra). Stand-in until the shared cast is merged."""
    if "pell" in RIGS:
        return stand("pell", pose, expr, x, feet, s, flip, t, seed, sq, extra)
    m = {"neutral": "smug", "doubtful": "worried", "stern": "stern"}[expr]
    return stand("dad", pose, m, x, feet, s * 1.05, flip, t, seed, sq, extra)


def pell_person(pose, expr, x, hip, s, flip=False, t=0, seed=0):
    if "pell" in RIGS:
        return person("pell", pose, expr, x, hip, s, flip, t, seed)
    m = {"neutral": "smug", "doubtful": "worried", "stern": "stern"}[expr]
    return person("dad", pose, m, x, hip, s * 1.05, flip, t, seed)


def kitchen(t):
    if _KITCHEN is not None:
        return _KITCHEN(t)
    o = [D.cornice(300), D.wallpaper(-900, 300, 1980, 1110, seed=21), D.wainscot(1110, 340), D.floor(1450, 2100, 540, seed=22)]
    o.append(g(D.curtained_window(300, 440, night=False, seed=3), 860, 900))
    o.append(D.cobweb(-20, 300, 200, "tl", 23))
    return "".join(o)


def table(x, y, s=1.0):
    """kitchen table (oilcloth over plank top). Origin = front-top edge centre."""
    o = [shape([(-520, 0), (520, 0), (540, 40), (-540, 40)], "#4A3526", seed=6010, w=4.5, shade=0.2, hi=0.1, smooth=False),
         shape([(-470, -180), (470, -180), (520, 0), (-520, 0)], "#6B4A2E", seed=6011, w=4.5, shade=0.08, hi=0.06,
               tex="ticks", tex_n=12, smooth=False)]
    for x0 in (-470, 450):
        o.append(shape([(x0, 40), (x0 + 30, 40), (x0 + 26, 420), (x0 + 4, 420)], "#3B2A1E", seed=6012 + x0, w=4,
                       shade=0.2, hi=0.1, smooth=False))
    return g("".join(o), x, y, 0, s)


def night_hall(t, door=True):
    return S2.hall(t, night=True)


def light_open_door(x, y, s, p, t):
    """door six standing open: the dark doorway with mould-green light inside, the door swung back."""
    o = [shape([(-180 * s, 0), (-180 * s, -780 * s), (180 * s, -780 * s), (180 * s, 0)], "#0E0B08", seed=6020, w=4,
               shade=0, hi=0, smooth=False)]
    o = g("".join(o), x, y)
    o += P.glow(x, y - 380 * s, 150 * s * (0.9 + 0.1 * p), WHIS, 0.35 + 0.05 * np.sin(t * 5))
    o += g(P.the_door(), x - 180 * s, y, 0, -0.32 * s * p - 0.0001, s)        # swung open towards us, hinge left
    return o


# ======================================================================== 01 recap: Pip's drawing (sepia)
@shot(0.0, A("behind Mom"), fx="replay")
def s01_recap_drawing(t):
    o = [BG(D.rect(-900, -400, 1980, 2400, "#4A3526") + D.floor(1150, 2100, 540, seed=60))]
    o.append(g(L.crayon_drawing(), 540, 880, -3, 1.15))
    o.append(g(P.candle(t, 1), 930, 1700, 0, 0.8))
    o.append(previously(t))
    o.append(FX(P.darkness([candle_light(t, 930, 1500, 620), (640, 760, 420)], op=(0.42, 0.26))))
    return "".join(o), cam(t, 3.5, 1.0, 1.35, (540, 960), (640, 760))


# ======================================================================== 02 Mom, and the shadow behind her
@shot(A("behind Mom"), A("It was Dad"))
def s02_mom_shadow(t):
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0))
    e = "worried" if t < A("took") - A("behind Mom") else "scared"
    pose = {"arm_f": -40, "fore_f": -80, "head": -4 + 3 * np.sin(t * 0.8)}
    mom = C.person(K.mom_rig(), pose, e)
    # her shadow on the wallpaper, and a second, taller one standing right behind it
    grow = ease(min(1, t / 3.0))
    tall = C.person(K.dad_rig(), {"arm_f": 10, "arm_b": -10}, "stern")
    o.append(D.cast_shadow(tall, 260 + 30 * grow, 1250, 1.55 + 0.25 * grow, 1.75 + 0.3 * grow, -0.18, op=0.42 * grow, fid="tallsh"))
    o.append(D.cast_shadow(mom, 300, 1260, 1.45, 1.55, -0.18, op=0.5, fid="momsh"))
    sv, hip = stand("mom", pose, e, 360, 1800, 0.78, t=t, extra=K.shawl())
    o.append(sv)
    o.append(g(P.candle(t, 2), 760, 1830, 0, 0.8))
    pp, _ = stand("pip", {"arm_f": -40, "fore_f": -70, "head": 8}, "secret", 880, 2000, 0.6, flip=True, t=t, seed=2,
                  extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(pp)
    o.append(FX(P.darkness([candle_light(t, 760, 1660, 640)], op=(0.52, 0.34)) + P.glow(760, 1660, 330, "#EDB65C", 0.12)))
    return "".join(o), cam(t, 3.6, 1.1, 1.25, (480, 1200), (420, 1160))


# ======================================================================== 03 It was Dad
@shot(A("It was Dad"), A("Dad went into"))
def s03_dad_lantern(t):
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0))
    x, feet, s = 640, 2050, 1.15
    hip = feet - (190 + 32) * s
    lx, ly = 860, 1350 + 4 * np.sin(t * 3)
    pose = hold("dad", x, hip, s, {"f": (lx, ly)}, flip=True)
    pose.update({"arm_b": 20, "fore_b": 70, "head": -6})
    sq = antic(t, 0.35, 0.05)
    o.append(person("dad", pose, "stern", x, hip, s, flip=True, t=t, sq=sq))
    o.append(g(L.hammer(), 440, 1420, -160, 1.0))
    o.append(g(L.lantern(t, swing=6 * np.sin(t * 3)), lx, ly, 0, 1.0))
    o.append(hand_over(pose, "f", lx, ly + 6, s, flip=True, seed=1))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 170, 560)], op=(0.52, 0.34)) + P.glow(lx, ly + 170, 300, "#EDB65C", 0.15)))
    return "".join(o), cam(t, 1.6, 0.92, 0.98, (600, 1150), (620, 1120))


# ======================================================================== 04 into door six
@shot(A("Dad went into"), A("with a lantern"))
def s04_into_door(t):
    o = [BG(night_hall(t))]
    p = ease(min(1, t / 0.8))
    o.append(light_open_door(DOOR_X, DOOR_Y, 1.0, p, t))
    # the family, small, at the left; Dad walking to the doorway
    o.append(stand("mom", {"arm_f": -60, "fore_f": -90}, "scared", 140, 1760, 0.62, t=t, extra=K.shawl())[0])
    o.append(stand("june", {"arm_f": -30}, "scared", 280, 1780, 0.56, t=t, seed=1)[0])
    x = 860 - 220 * ease(min(1, t / 1.4))
    feet = 1700
    s = 0.74
    hip = feet - (190 + 32) * s
    pose = walk(t * 7, 16, {"arm_f": -20, "fore_f": -40, "head": -4})
    o.append(person("dad", pose, "stern", x, hip, s, flip=True, t=t))
    lx, ly = x - 120 * s, hip - 60 * s
    o.append(g(L.lantern(t, swing=8 * np.sin(t * 7)), lx, ly, 0, 0.62))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 150, 520), (DOOR_X, 1100, 240)], op=(0.5, 0.32)) +
                P.glow(lx, ly + 150, 260, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 1.4, 0.92, 0.98, (520, 1240), (560, 1220))


# ======================================================================== 05 a lantern and a hammer of his own
@shot(A("with a lantern"), A("He said"))
def s05_lantern_hammer(t):
    """insert: Dad's fist closing on his own hammer, the lantern flame beside it"""
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0))
    sq = pop(t, A("and a hammer") - A("with a lantern"), 12, 16)
    lx, ly = 330 + 6 * np.sin(t * 2.5), 820
    o.append(g(L.lantern(t, swing=4 * np.sin(t * 2.5)), lx, ly, 0, 1.25))
    o.append(C.tube((lx - 40, 200), (lx, ly - 45), 64, 52, PAPER, 6510))
    o.append(g(C.mitten(6511), lx, ly - 45, 0, 1.5))
    hx, hy = 740, 1160 - 50 * sq
    o.append(g(L.hammer(), hx, hy, 8 - 6 * sq, 1.6))
    o.append(C.tube((1150, 1350), (hx + 60, hy + 10), 70, 58, PAPER, 6512))
    o.append(g(C.mitten(6513), hx + 60, hy + 10, 90, 1.7))
    o.append(FX(P.darkness([candle_light(t, lx, ly + 300, 760)], op=(0.5, 0.32)) + P.glow(lx, ly + 300, 420, "#EDB65C", 0.18)))
    return "".join(o), cam(t, 2.4, 1.0, 1.1, (540, 1000), (560, 980))


# ======================================================================== 06 he would end this
@shot(A("He said"), A("He told us"))
def s06_end_this(t):
    o = [BG(night_hall(t))]
    o.append(light_open_door(DOOR_X, DOOR_Y, 1.0, 1.0, t))
    x, feet, s = 600, 1520, 0.8
    hip = feet - (190 + 32) * s
    pose = {"arm_f": 30, "fore_f": -20, "arm_b": -150, "fore_b": -20, "head": 6 - 6 * ease(min(1, t / 1.2))}
    o.append(person("dad", pose, "stern" if t < 1.3 else "worried", x, hip, s, t=t))
    o.append(g(L.lantern(t), x + 120 * s, hip + 40 * s, 0, 0.62))
    o.append(g(L.hammer(), x - 110 * s, hip - 290 * s, 0, 0.7))
    # June watching from the near side (back of her head, foreground)
    o.append(stand("june", {"arm_f": -40, "fore_f": -60}, "scared", 180, 2520, 1.5, t=t, seed=3)[0])
    o.append(FX(P.darkness([candle_light(t, x + 120 * s, hip + 180 * s, 460), (DOOR_X, 1050, 260)], op=(0.52, 0.34)) +
                P.glow(DOOR_X, 1080, 260, WHIS, 0.16)))
    return "".join(o), cam(t, 2.4, 1.15, 1.28, (520, 1100), (560, 1040))


# ======================================================================== 07 count to a hundred
@shot(A("He told us"), A("At sixty"))
def s07_count(t):
    """insert: June keeping count in chalk tallies on the wainscot; the lamplight line under door six beside it"""
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0))
    o.append(L.light_line(DOOR_X, DOOR_Y, 340, 0.9 + 0.1 * np.sin(t * 9)))
    n = int(4 + t * 7)
    x0, y0 = 230, 1200
    for k in range(n):
        grp, j = divmod(k, 5)
        gx = x0 + grp * 62
        if j < 4:
            o.append(ink([(gx + j * 11, y0), (gx + j * 11 + 2, y0 + 70)], w=4.5, seed=6600 + k, color=PAPER, opacity=0.9))
        else:
            o.append(ink([(gx - 6, y0 + 56), (gx + 44, y0 + 12)], w=4.5, seed=6600 + k, color=PAPER, opacity=0.9))
    grp, j = divmod(n, 5)
    hx, hy = x0 + grp * 62 + j * 11, y0 + 70 - 30 * abs(np.sin(t * 22))
    o.append(C.tube((-200, 1700), (hx - 80, hy + 40), 62, 50, PAPER, 6620))
    o.append(g(K.pointing_hand(), hx - 80, hy + 40, -40, 1.1))
    o.append(g(shape([(-6, -40), (6, -40), (6, 10), (-6, 10)], PAPER, seed=6621, w=2, shade=0.2, hi=0, smooth=False),
               hx, hy, -30))
    o.append(FX(P.darkness([(DOOR_X, 1480, 300), (300, 1300, 330)], op=(0.5, 0.32)) + P.glow(DOOR_X, 1480, 240, "#EDB65C", 0.16)))
    return "".join(o), cam(t, 2.4, 1.8, 1.9, (420, 1290), (450, 1300))


# ======================================================================== 08 at sixty, the light went out
@shot(A("At sixty"), A("At a hundred"))
def s08_light_out(t):
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0))
    t_out = A("went out") - A("At sixty")
    if t < t_out - 0.9:
        a = 1.0
    elif t < t_out:
        u = (t - (t_out - 0.9)) / 0.9
        a = max(0.0, 1 - u) * (0.6 + 0.4 * (int(t * 15) % 3 != 0))
    else:
        a = 0.0
    o.append(L.light_line(DOOR_X, DOOR_Y, 340, a))
    # June's bare feet and nightgown hem in the near foreground
    o.append(stand("june", {"arm_f": -20}, "scared", 860, 2700, 1.6, flip=True, t=t, seed=6)[0])
    lights = [(DOOR_X, 1500, 300 * a)] if a > 0.05 else []
    o.append(FX(P.darkness(lights + [(200, 1900, 260), (540, 900, 300)], op=(0.5, 0.32)) + (P.glow(DOOR_X, 1500, 240, "#EDB65C", 0.2 * a) if a > 0.05 else "")))
    return "".join(o), cam(t, 4.0, 1.35, 1.6, (560, 1380), (540, 1420))


# ======================================================================== 09 at a hundred, the door was gone
@shot(A("At a hundred"), A("Just wallpaper"))
def s09_door_gone(t):
    p = ease(np.clip((t - 0.7) / 1.7, 0, 1))
    o = [BG(night_hall(t))]
    o.append(g(P.the_door(), DOOR_X, DOOR_Y, 0, 1.0).replace("<g", f'<g opacity="{1 - p:.3f}"', 1))
    o.append(L.wall_patch(300, 590, 780, 1450, p, cid="vp9"))
    for x, who, e, s, fl in ((150, "mom", "scared", 0.7, False), (330, "pip", "shock", 0.52, False),
                             (900, "june", "shock", 0.76, True)):
        o.append(stand(who, {"arm_f": -60, "fore_f": -90}, e if p > 0.3 else "worried" if who == "mom" else "scared",
                       x, 1820, s, flip=fl, t=t, seed=7, extra=K.shawl() if who == "mom" else "")[0])
    o.append(g(P.candle(t, 4), 1010, 1840, 0, 0.7))
    o.append(P.dust_fall(t, 0.8, 540, 640, 12, 6090))
    o.append(FX(P.darkness([candle_light(t, 1010, 1700, 640)], op=(0.5, 0.32))))
    return "".join(o), cam(t, 2.8, 0.92, 1.0, (540, 1290), (540, 1270))


# ======================================================================== 10 just wallpaper (June's hand on it)
@shot(A("Just wallpaper"), A("as if it had"))
def s10_wallpaper_hand(t):
    """insert: June's palm flat on the wallpaper where the door was - smooth, old, nothing there"""
    o = [BG(night_hall(t) + L.wall_patch(300, 590, 780, 1450, 1.0, cid="vp10"))]
    hx, hy = 470 + 60 * ease(min(1, t / 2.5)), 1000 + 10 * np.sin(t * 2)
    o.append(C.tube((-100, 1500), (hx - 20, hy + 80), 60, 48, PAPER, 6630))
    o.append(g(C.mitten(6631, open_=True), hx, hy + 60, 150, 1.6))
    o.append(D.dust_motes(t, 300, 700, 800, 1300, 14, 61, "#EDB65C"))
    o.append(FX(P.darkness([candle_light(t, 200, 1300, 640)], op=(0.5, 0.32)) + P.glow(200, 1300, 360, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 2.9, 1.7, 1.85, (520, 1020), (560, 1000))


# ======================================================================== 11 as if it had always been there
@shot(A("as if it had"), A("Sheriff Pell drove"))
def s11_always(t):
    o = [BG(night_hall(t) + L.wall_patch(300, 590, 780, 1450, 1.0, cid="vp11"))]
    # HIDDEN CLUE: for three frames a hand pushes the wallpaper out from inside, where the door was
    if 1.20 <= t < 1.30:
        o.append(g(P.bulge(70, False, 6100), 560, 960, 0, 1.0))
        for k in range(4):
            o.append(g(P.bulge(22, False, 6101 + k), 500 + k * 34, 880 - abs(k - 1.5) * 10, 0, 1.0))
    o.append(g(P.candle(t, 6), 840, 1700, 0, 0.7))
    o.append(FX(P.darkness([candle_light(t, 840, 1560, 600)], op=(0.52, 0.34))))
    return "".join(o), cam(t, 2.4, 0.95, 1.2, (540, 1150), (550, 1000))


# ======================================================================== 12 Sheriff Pell drove out next morning
@shot(A("Sheriff Pell drove"), A("and typed"))
def s12_car(t):
    o = [BG(S2.dusk(t + 4))]
    x = -200 + 640 * ease_out(min(1, t / 1.8))
    o.append(L.dust_cloud(t, x - 260, 1650, 3))
    o.append(g(L.sheriff_car(), x, 1660 + 2 * np.sin(t * 30) * (t < 1.8), 0, 0.92))
    o.append(g(P.crow(t, 1), 760 - t * 90, 420 + 10 * np.sin(t * 2), 0, 0.9))
    o.append(g(P.crow(t + 0.3, 2), 860 - t * 70, 480, 0, 0.7))
    o.append(S2.foreground_fence(-300, 1400, 2080, 9700))
    o.append(S2.foreground_grass(-300, 1400, 2140, 9800))
    o.append(FX(P.darkness([(740, 980, 300), (540, 1500, 700)], op=(0.24, 0.14))))
    return "".join(o), cam(t, 2.1, 1.05, 1.1, (520, 1300), (560, 1340))


# ======================================================================== 13 typed his report at our kitchen table
@shot(A("and typed"), A("Walter Hollis"))
def s13_typing(t):
    o = [BG(kitchen(t))]
    sv, hip = pell({"arm_f": -70, "fore_f": -40 + 18 * np.sin(t * 16), "arm_b": -60, "fore_b": -40 - 18 * np.sin(t * 16 + 1)},
                   "neutral", 700, 1760, 0.74, t=t)
    o.append(sv)
    o.append(table(600, 1560, 1.0))
    o.append(g(L.type_sheet(L.REPORT_LINES, 4 + int(t * 9), size=18, w=300, h=260), 520, 1430, -4, 0.62))
    o.append(g(L.typewriter_carriage(), 520, 1440, 0, 0.46))
    o.append(g(L.typewriter_body(), 520, 1550, 0, 0.5))
    o.append(stand("mom", {"arm_f": -60, "fore_f": -100, "arm_b": -50, "fore_b": -90}, "worried", 160, 1880, 0.74, t=t,
                   extra=K.shawl())[0])
    o.append(FX(P.darkness([(860, 900, 520), (540, 1350, 520)], op=(0.3, 0.18))))
    return "".join(o), cam(t, 2.3, 0.95, 1.05, (540, 1250), (540, 1220))


# ======================================================================== 14-15 THE REPORT (device)
def report_frame(t, n, stamp=0.0, follow=True):
    o = [BG(D.rect(-900, -400, 1980, 2400, "#6B4A2E") +
            "".join(D.thin([(-900, y), (1980, y + 6)], 2, "#3B2A1E", 6200 + k) for k, y in enumerate(range(-300, 2400, 120))))]
    o.append(g(L.report_paper(), 540, 900, -1.5, 1.2))
    o.append(g(L.typed(L.REPORT_LINES, n, 30, seed=6), 540, 900, -1.5, 1.2))
    o.append(g(L.stamp_missing(stamp), 640, 1230, -1.5, 1.2))
    # the platen roller across the bottom of the sheet + the type-bar striking
    o.append(g(L.typewriter_carriage(), 540, 1640, 0, 1.6))
    o.append(FX(P.darkness([(560, 900, 760)], op=(0.3, 0.16))))
    return "".join(o)


def _typed_pos(n):
    """world position of the typing point for n characters"""
    left = n
    for (txt, x, y) in L.REPORT_LINES:
        if left <= len(txt):
            return 540 + (x + left * 18) * 1.2, 900 + y * 1.2
        left -= len(txt)
    txt, x, y = L.REPORT_LINES[-1]
    return 540 + (x + len(txt) * 18) * 1.2, 900 + y * 1.2


def _chars(T):
    """characters typed by final-timeline time T, synced to the narration"""
    marks = [(A("Walter Hollis") - 0.1, 0), (E("Hollis."), L.chars_until(0)), (A("Thirty-eight"), L.chars_until(0)),
             (E("Thirty-eight."), L.chars_until(1)), (A("Missing."), L.chars_until(1)), (E("Missing."), L.chars_until(2)),
             (A("No sign") - 0.1, L.chars_until(2)), (E("a struggle.") - 0.2, L.chars_until(3))]
    if T <= marks[0][0]:
        return 0
    for (a, na), (b, nb) in zip(marks[:-1], marks[1:]):
        if T < b:
            return int(na + (nb - na) * (T - a) / max(1e-3, b - a))
    return L.REPORT_TOTAL


@shot(A("Walter Hollis"), A("No sign"), trans="zoom")
def s14_report_typing(t):
    T = A("Walter Hollis") + t
    n = _chars(T)
    x, y = _typed_pos(n)
    z = 1.32
    return report_frame(t, n), (z, lerp(420, x, 0.25) + 4 * np.sin(t), y + 300)


@shot(A("No sign"), A("Then he walked"))
def s15_report_stamp(t):
    T = A("No sign") + t
    n = _chars(T)
    ts = E("a struggle.") - A("No sign") + 0.05
    st = 0.0 if t < ts else min(1.0, (t - ts) / 0.12)
    shake = 8 * np.exp(-(t - ts) * 12) * np.sin((t - ts) * 70) if t > ts else 0
    z, cx, cy = cam(t, 2.0, 1.25, 1.05, (520, 820), (540, 940))
    return report_frame(t, n, st), (z, cx + shake, cy + shake)


# ======================================================================== 16 he walked the house with Mom, counting
@shot(A("Then he walked"), A("Five he said"))
def s16_walk_count(t):
    o = [BG(L.doors_hall(t))]
    x = -360 + 260 * t
    sv, _ = pell(walk(t * 6, 14, {"arm_f": -80, "fore_f": -40}), "neutral", x, 1830, 0.74, t=t)
    o.append(stand("mom", walk(t * 6 + 1.5, 12, {"arm_f": -50, "fore_f": -90}), "stern", x - 260, 1850, 0.72, t=t,
                   extra=K.shawl())[0])
    o.append(sv)
    return "".join(o), cam(t, 3.9, 0.8, 0.8, (-80, 1260), (720, 1260), drift=0.5)


# ======================================================================== 17 "Five," he said
@shot(A("Five he said"), A("Five doors you"))
def s17_five(t):
    """over the sheriff's shoulder: his big arm pointing down the hall at door five"""
    o = [BG(L.doors_hall(t))]
    x = L.DOOR_XS[4] - 640
    pose = {"arm_f": -110 + 8 * pop(t, 0.1), "fore_f": -10, "head": 10}
    sv, _ = pell(pose, "neutral", x, 2280, 1.45, flip=False, t=t)
    o.append(sv)
    return "".join(o), cam(t, 1.8, 0.95, 1.0, (L.DOOR_XS[4] - 120, 1150), (L.DOOR_XS[4] - 100, 1140))


# ======================================================================== 18 "Five doors you say weren't here before."
@shot(A("Five doors you"), A("Six Mom said"))
def s18_five_doors(t):
    o = [BG(L.doors_hall(t))]
    x = 1380
    o.append(pell({"arm_f": -20, "fore_f": -110, "arm_b": 20, "fore_b": 70, "head": 10 * np.sin(t * 1.5)}, "doubtful",
                  x, 1840, 0.74, flip=True, t=t)[0])
    o.append(stand("mom", {"arm_f": -50, "fore_f": -100, "arm_b": -40, "fore_b": -80}, "stern", 1900, 1850, 0.72,
                   flip=True, t=t, extra=K.shawl())[0])
    return "".join(o), cam(t, 3.0, 0.72, 0.78, (900, 1250), (1300, 1250), drift=0.6)


# ======================================================================== 19 "Six," Mom said
@shot(A("Six Mom said"), A("There are six"))
def s19_six(t):
    """close-up: Mom, quiet and certain"""
    o = [BG(L.doors_hall(t))]
    o.append(person("mom", {"head": 4 - 3 * ease(min(1, t / 1.2))}, "stern", 2020, 1760, 1.6, flip=True, t=t,
                    extra=K.shawl()))
    return "".join(o), cam(t, 1.8, 1.15, 1.22, (2010, 1300), (2010, 1290))


# ======================================================================== 20 "There are six." (she points at bare wallpaper)
@shot(A("There are six"), A("He looked at her"))
def s20_there_are_six(t):
    """the bare wallpaper beside door five; Mom's hand points at nothing. Only we see the faint outline."""
    o = [BG(L.doors_hall(t))]
    a = 0.45 + 0.1 * np.sin(t * 3)
    o.append(g(P.door_frame(), L.SIX_X, 1450, 0, 0.92).replace("<path", f'<path fill-opacity="{a:.2f}"'))
    o.append(P.glow(L.SIX_X, 1100, 260, WHIS, 0.2 + 0.05 * np.sin(t * 3)))
    hx = L.SIX_X + 300 - 120 * ease(min(1, t / 0.6))
    o.append(C.tube((L.SIX_X + 900, 1300), (hx + 40, 1060), 64, 52, "#4F6B4A", 6640))
    o.append(g(K.pointing_hand(), hx + 40, 1060, 180, -1.3, 1.3))
    return "".join(o), cam(t, 2.2, 1.05, 1.15, (L.SIX_X + 120, 1080), (L.SIX_X + 80, 1060))


# ======================================================================== 21-22 the look
@shot(A("He looked at her"), A("look at someone"))
def s21_pell_look(t):
    o = [BG(L.doors_hall(t))]
    o.append(pell_person({"arm_f": 20, "fore_f": 100, "arm_b": -20, "fore_b": -100, "head": 6 + 2 * np.sin(t)}, "doubtful",
                         1560, 1780, 1.45, flip=True, t=t))
    return "".join(o), cam(t, 1.6, 1.05, 1.12, (1560, 1330), (1550, 1320))


@shot(A("look at someone"), A("He couldn't see"))
def s22_mom_hurt(t):
    """medium: Mom looks down; June slips her hand into Mom's"""
    o = [BG(L.doors_hall(t))]
    o.append(stand("mom", {"arm_f": -20, "fore_f": -30, "arm_b": -60, "fore_b": -110, "head": -6}, "sad", 1960, 1880,
                   0.9, flip=True, t=t, extra=K.shawl())[0])
    o.append(stand("june", {"arm_b": 30, "fore_b": -30, "head": -8}, "scared", 1700, 1770, 0.66, t=t, seed=8)[0])
    return "".join(o), cam(t, 2.2, 0.95, 1.02, (1860, 1150), (1870, 1130))


# ======================================================================== 23 he couldn't see the new ones. Only we could.
@shot(A("He couldn't see"), A("That night"))
def s23_only_we(t):
    o = [BG(L.doors_hall(t))]
    # the sheriff leaves down the hall, oblivious; the doors glow for the children only
    x = 600 - 200 * t
    o.append(pell(walk(t * 6, 14), "neutral", x, 1780, 0.62, flip=True, t=t)[0])
    on = ease(np.clip((t - (A("Only we could") - A("He couldn't see"))) / 0.6, 0, 1))
    glows = "".join(P.glow(dx, 1060, 230, WHIS, 0.16 * on) for dx in L.DOOR_XS[1:] + (L.SIX_X,))
    o.append(stand("june", {"arm_f": -40, "fore_f": -80}, "brave", 1500, 1920, 0.84, flip=True, t=t, seed=9)[0])
    o.append(stand("pip", {"arm_f": -40, "fore_f": -70}, "secret", 1700, 1930, 0.64, flip=True, t=t, seed=10,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))[0])
    return "".join(o) + FX(glows), cam(t, 3.9, 0.75, 0.82, (1300, 1320), (1100, 1320))


# ======================================================================== 24 that night
@shot(A("That night"), A("to the wallpaper"))
def s24_night_walk(t):
    o = [BG(night_hall(t) + L.wall_patch(300, 590, 780, 1450, 1.0, cid="vp24"))]
    x = 980 - 220 * ease(min(1, t / 1.8))
    feet, s = 1820, 0.82
    hip = feet - (104 + 32) * s
    cx_, cy_ = x - 90, hip - 40
    pose = hold("june", x, hip, s, {"f": (cx_, cy_)}, flip=True)
    pose.update(walk(t * 6, 10, {}))
    pose.update(hold("june", x, hip, s, {"f": (cx_, cy_)}, flip=True))
    jn = C.person(K.june_rig(), pose, "scared")
    o.append(D.cast_shadow(jn, x - 120, 1300, -1.7, 1.6, 0.25, op=0.45, fid="jsh24"))
    o.append(person("june", pose, "scared", x, hip, s, flip=True, t=t))
    o.append(g(P.candle(t, 8), cx_, cy_ + 20, 0, 0.5))
    o.append(FX(P.darkness([candle_light(t, cx_, cy_ - 60, 520)], op=(0.55, 0.36)) + P.glow(cx_, cy_ - 60, 260, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 1.9, 0.98, 1.05, (700, 1250), (640, 1230))


# ======================================================================== 25 ear to the wallpaper where door six had been
@shot(A("to the wallpaper"), A("And from somewhere"))
def s25_ear(t):
    o = [BG(night_hall(t) + L.wall_patch(300, 590, 780, 1450, 1.0, cid="vp25"))]
    x, hip, s = 560, 1500, 1.35
    lean = 14 * ease(min(1, t / 0.8))
    pose = hold("june", x, hip, s, {"f": (790, 1180), "b": (330, 1200)})
    pose["head"] = lean
    expr = "curious" if t < 1.2 else "sleep"
    jn = C.person(K.june_rig(), pose, expr)
    o.append(D.cast_shadow(jn, x + 140, hip - 60, 1.9, 1.75, -0.12, op=0.45, fid="jsh25"))
    o.append(person("june", pose, expr, x, hip, s, t=t))
    o.append(hand_over(pose, "f", 790, 1180, s, seed=4))
    o.append(hand_over(pose, "b", 330, 1200, s, seed=5))
    o.append(g(P.candle(t, 9), 300, 1960, 0, 0.9))
    o.append(FX(P.darkness([candle_light(t, 300, 1780, 760)], op=(0.52, 0.34)) + P.glow(300, 1780, 360, "#EDB65C", 0.14)))
    return "".join(o), cam(t, 2.5, 1.12, 1.25, (560, 1100), (580, 1020))


# ======================================================================== 26 from somewhere deep inside the wall...
@shot(A("And from somewhere"), A("Dad was calling"))
def s26_inside_wall(t):
    o = [BG(L.wall_section(t))]
    # far below, down between the studs: a lantern glow, moving
    gx, gy = 560 + 30 * np.sin(t * 1.3), 1500
    o.append(g(L.lantern(t, swing=5 * np.sin(t * 2)), gx, gy - 60, 0, 0.22))
    o.append(FX(P.darkness([(gx, gy, 260 + 10 * np.sin(t * 9)), (540, 700, 380)], op=(0.5, 0.34)) +
                P.glow(gx, gy, 220, "#EDB65C", 0.24)))
    return "".join(o), cam(t, 3.1, 1.0, 1.45, (540, 900), (560, 1350))


# ======================================================================== 27 SCARE: Dad was calling my name
@shot(A("Dad was calling"), A("Dad was calling") + 2.9, trans="zoom")
def s27_scare_face(t):
    o = [BG(night_hall(t) + L.wall_patch(300, 590, 780, 1450, 1.0, cid="vp27"))]
    x, hip, s = 560, 1640, 2.3
    pose = {"arm_f": -20, "arm_b": 20, "head": 10 - 4 * ease(min(1, t / 0.5))}
    o.append(person("june", pose, "shock", x, hip, s, t=t, sq=antic(t, 0.05, 0.06)))
    # whispers: faint mould-green breath marks seeping out of the wallpaper
    for k in range(5):
        u = (t * 0.6 + k * 0.2) % 1
        o.append(ink([(240 - 40 * u, 900 + k * 70), (300 + 60 * u, 880 + k * 70 - 20 * u), (360 + 120 * u, 900 + k * 70)],
                     w=5, seed=6300 + k, color=WHIS, opacity=0.5 * (1 - u)))
    o.append(FX(P.darkness([(620, 1200, 620)], op=(0.5, 0.32)) + P.glow(600, 1300, 380, "#EDB65C", 0.12)))
    return "".join(o), cam(t, 2.9, 1.25, 1.36, (580, 1000), (580, 960))


# ======================================================================== 28 cliffhanger: both sides of the wall
@shot(A("Dad was calling") + 2.9, epi.T_TITLE)
def s28_both_sides(t):
    o = [BG(L.wall_section(t))]
    wx = 520
    o.append(D.wallpaper(wx, -400, 2200, 1300, seed=3) + D.wainscot(1300, 340, wx, 2200) +
             D.rect(wx, 1640, 2200, 2400, "#3B2A1E"))                                  # the room side
    o.append("".join(D.thin([(wx, y), (2200, y + 30)], 2.4, "#24180F", 6400 + k) for k, y in enumerate(range(1700, 2400, 70))))
    # the room: wallpaper edge-on fades into dark, June with her ear to it
    x, hip, s = wx + 116 * 1.25 + 4, 1560, 1.25
    pose = {"arm_f": -30, "arm_b": -160, "fore_b": -10, "head": -2}
    o.append(person("june", pose, "scared", x + 10, hip, s, t=t))
    o.append(g(L.wall_slice(), wx, -200))
    o.append(g(P.candle(t, 10), 900, 2000, 0, 0.9))
    o.append(P.glow(wx - 330, 1250, 420, "#EDB65C", 0.35 + 0.04 * np.sin(t * 7)))    # his lantern, behind him
    # inside the wall: Dad, a silhouette with his lantern, mouth to the plaster
    d = C.person(K.dad_rig(), {"arm_f": -150, "fore_f": -20, "arm_b": -30, "fore_b": -60, "head": 6}, "worried")
    o.append(D.cast_shadow(d, wx - 230, 1500, -1.25, 1.25, 0.0, op=0.95, fid="dsil"))
    o.append(g(L.lantern(t, swing=3 * np.sin(t * 2)), wx - 470, 1180, 0, 0.5))
    o.append(FX(P.darkness([candle_light(t, 900, 1840, 560), (wx - 300, 1200, 420)], op=(0.55, 0.38)) +
                P.glow(wx - 470, 1300, 200, "#EDB65C", 0.2) + P.glow(900, 1840, 300, "#EDB65C", 0.1)))
    return "".join(o), cam(t, 3.1, 0.95, 1.05, (540, 1150), (520, 1120))


# ======================================================================== end card
@shot(epi.T_TITLE, epi.DUR)
def end_card_door6(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.TITLE_HOLD, 1.0, 1.04, (540, 1100), (540, 1080), drift=0.3)
