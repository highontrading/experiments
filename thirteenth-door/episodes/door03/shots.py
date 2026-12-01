"""THE THIRTEENTH DOOR - Door 3 ("The Newspapers"). Storytelling device: newspaper clippings.
Every shot is a function of local time returning (svg, camera). Anchored to the narration with epi.at()."""
import os
import importlib.util
from shotkit import *

_here = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("door03_local", os.path.join(_here, "local.py"))
L = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L)
L2 = L.L2
import cast_extra as X
import sets_shared as SS
X.register()
AVERY = "avery"


def photo(t, faces=("calm", "calm", "calm"), backlit=False):
    """the shared Whitlock photograph; held to the window, light comes through the card"""
    o = SS.photo_1882(t, 1.0, faces)
    for k, (x, y) in enumerate(((41, 79), (-61, 79))):     # the ribbons, hand-tinted red on the sepia print
        o += g(shape([(-14, -5), (10, -8), (19, 12), (0, 8), (-16, 15)], BRICK, seed=31000 + k, w=1.8, shade=0.2,
                     hi=0.2), x, y, 0, 1.0)
    if backlit:
        o += D.rect(-350, -500, 350, 500, "#F7EFDC", 0.14)
    return o

A = epi.at
E = epi.end
NIGHT = (0.5, 0.32)


def avery_expr(e):
    return {"kind": "calm", "stern": "whisper", "worried": "pale"}.get(e, e)


def clip_on_table(t, kind, x=540, y=960, rot=-3, s=1.3, slide=0.35, frm=(1.0, 0.2)):
    """a clipping slid onto the reading table from off-frame"""
    p = ease(min(1, t / slide)) if slide > 0 else 1
    cx = lerp(x + frm[0] * 900, x, p)
    cy = lerp(y + frm[1] * 900, y, p)
    return g(L.clipping(kind), cx, cy, rot + (1 - p) * 12, s)


# ============================================================ 01 recap: two doors
@shot(0.0, A("Mom wouldn't look"), fx="replay")
def s01_recap(t):
    o = [BG(L2.hall_two(t))]
    svg, _ = stand("june", {"arm_f": -30, "fore_f": -20, "arm_b": 10, "head": -6}, "shock", 1140, 1980, 1.05, t=t,
                   flip=True)
    o.append(svg)
    o.append(previously(t))
    return "".join(o), cam(t, 2.6, 0.72, 0.78, (960, 1220), (960, 1200), drift=0.4)


# ============================================================ 02 Mom wouldn't look at either of them
@shot(A("Mom wouldn't look"), A("So I rode"))
def s02_mom(t):
    o = [BG(L2.hall_two(t + 3))]
    turn = ease(min(1, t / 0.8))
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -110, "arm_b": -60, "fore_b": -100, "head": -10 * turn},
                   "hiding" if turn > 0.5 else "worried", 960, 1940, 1.2, t=t, flip=True, extra=K.shawl())
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -20, "arm_b": 10, "head": 6}, "curious", 1380, 2000, 0.85, t=t, seed=3, flip=True)
    o.append(svg)
    return "".join(o), cam(t, 3.0, 0.92, 1.0, (960, 1320), (980, 1300))


# ============================================================ 03 so I rode my bicycle into town
def rider(t, bx, by, bs, ph, expr="brave"):
    o = [g(L.bicycle(ph), bx, by, 0, bs)]
    s = 0.62
    hip = by - 240 * bs
    pose = {"arm_f": -78, "fore_f": -20, "arm_b": -70, "fore_b": -20, "head": 6,
            "leg_f": -55 + 25 * np.sin(ph), "leg_b": -55 - 25 * np.sin(ph)}
    o.append(person("june", pose, expr, bx + 90 * bs, hip, s, t=t))
    return "".join(o)


@shot(A("So I rode"), A("to the library"))
def s03_ride(t):
    ph = t * 9
    o = [BG(L.road(t, t * 520))]
    o.append(rider(t, 330, 1700, 0.9, ph))
    for k in range(4):   # dust kicked up behind the wheel
        u = (t * 2 + k * 0.25) % 1
        o.append(dot(300 - 200 * u, 1690 - 40 * u, 12 * (1 - u), "#BFAF8E"))
    return "".join(o), cam(t, 2.4, 1.0, 1.05, (520, 1300), (560, 1290))


# ============================================================ 04 to the library
@shot(A("to the library"), A("Avery for"))
def s04_street(t):
    o = [BG(L.street(t))]
    x = lerp(-200, 520, ease(min(1, t / 1.6)))
    o.append(rider(t, x, 1600, 0.62, t * 8 * (t < 1.6), "curious"))
    return "".join(o), cam(t, 1.8, 0.78, 0.84, (560, 1000), (620, 980))


# ============================================================ 05 and asked Miss Avery for every newspaper...
def avery_at_desk(t, expr, x=640, feet=1760, s=0.95, pose=None, flip=True):
    p = {"arm_f": -40, "fore_f": -60, "arm_b": -30, "fore_b": -50}
    p.update(pose or {})
    svg, _ = stand(AVERY, p, avery_expr(expr), x, feet, s, t=t, seed=5, flip=flip)
    return svg


@shot(A("Avery for"), A("that had ever"))
def s05_ask(t):
    o = [BG(L.library(t))]
    o.append(avery_at_desk(t, "kind", 640, 1700, 0.85))
    o.append(g(L.desk(), 560, 1720, 0, 0.9))
    svg, _ = stand("june", {"arm_f": -70, "fore_f": -50, "arm_b": 10, "head": 4}, "curious", 250, 1960, 0.95, t=t)
    o.append(svg)
    return "".join(o), cam(t, 2.5, 0.92, 1.0, (520, 1230), (520, 1215))


# ============================================================ 06 ...that had ever mentioned Crowe Lane
@shot(A("that had ever"), A("She went pale"))
def s06_crowe(t):
    o = [BG(L.library(t + 2))]
    o.append(avery_at_desk(t, "kind" if t < 1.2 else "stern", 620, 1880, 1.3))
    o.append(g(L.desk(), 560, 1900, 0, 1.25))
    return "".join(o), cam(t, 1.9, 1.3, 1.45, (600, 1080), (610, 1050), drift=0.5)


# ============================================================ 07 she went pale
@shot(A("She went pale"), A("Then she brought"))
def s07_pale(t):
    o = [BG(L.library(t + 4))]
    o.append(avery_at_desk(t, "pale", 600, 2120, 1.75, pose={"head": -6 * ease(min(1, t / 0.6))}))
    o.append(FX(P.darkness([(600, 1000, 520)], op=(0.3, 0.18))))
    z, cx, cy = cam(t, 1.6, 1.7, 1.9, (600, 1185), (600, 1165), drift=0.3)
    return "".join(o), (z, cx, cy)


# ============================================================ 08 then she brought me a box
@shot(A("Then she brought"), A("Eighteen eighty-two"))
def s08_box(t):
    o = [BG(L.library(t + 6))]
    u = ease(min(1, t / 1.4))
    s, x, feet = 0.95, lerp(900, 640, u), 1760
    hip = feet - (150 + 32) * s
    bx, by = x - 230, lerp(hip - 20, 1395, u)
    pose = hold(AVERY, x, hip, s, {"f": (bx + 40, by - 90), "b": (bx + 140, by - 70)}, flip=True)
    svg, _ = stand(AVERY, pose, avery_expr("pale"), x, feet, s, t=t, seed=5, flip=True)
    o.append(svg)
    o.append(g(L.desk(), 560, 1720, 0, 0.9))
    o.append(g(L.box_of_clippings(), bx, by, 0, 0.6))
    o.append(hand_over(pose, "f", bx + 40, by - 90, s, flip=True) + hand_over(pose, "b", bx + 140, by - 70, s,
                                                                                flip=True, seed=1))
    if t > 1.4:
        o.append(P.dust_fall(t, 1.4, bx, by - 120, 14, 30000))
    svg, _ = stand("june", {"arm_f": -40, "fore_f": -30, "head": 4}, "curious", 230, 1960, 0.95, t=t)
    o.append(svg)
    return "".join(o), cam(t, 2.5, 0.98, 1.05, (520, 1260), (520, 1250))


# ============================================================ 09 1882 (the box opens; the first clipping)
@shot(A("Eighteen eighty-two"), A("The Whitlock family"))
def s09_open(t):
    o = [BG(L.device_bg(t))]
    o.append(g(L.box_of_clippings(), 540, 1500, 0, 1.6))
    lift = ease(min(1, max(0, t - 0.6) / 1.0))
    o.append(g(L.clipping("1882a"), 560, lerp(1300, 760, lift), lerp(6, -3, lift), lerp(0.7, 1.1, lift)))
    return "".join(o), cam(t, 1.9, 1.0, 1.05, (540, 1100), (540, 1000))


# ============================================================ 10 the Whitlock family moves into the farmhouse
@shot(A("The Whitlock family"), A("Neighbors report"))
def s10_1882a(t):
    o = [BG(L.device_bg(t + 1))]
    o.append(g(L.clipping("1882a"), 540, 900, -3, 1.3))
    return "".join(o), cam(t, 3.0, 1.0, 1.35, (540, 820), (540, 900), drift=0.4)


# ============================================================ 11 neighbors report hammering... thirteen nights
@shot(A("Neighbors report"), A("Then the mother"))
def s11_1882b(t):
    o = [BG(L.device_bg(t + 2))]
    o.append(g(L.clipping("1882a"), 380, 1100, -8, 1.0))
    o.append(clip_on_table(t, "1882b", 600, 820, 3, 1.35))
    z, cx, cy = cam(t, 4.6, 1.05, 1.5, (600, 860), (460, 640), drift=0.4)
    return "".join(o), (z, cx, cy)


# ============================================================ 12 then the mother is gone
@shot(A("Then the mother"), A("The father"))
def s12_1882c(t):
    o = [BG(L.device_bg(t + 3))]
    o.append(clip_on_table(t, "1882c", 540, 920, -2, 1.45, frm=(-1.0, 0.1)))
    return "".join(o), cam(t, 2.1, 1.1, 1.3, (540, 900), (540, 940), drift=0.3)


# ============================================================ 13 the father and daughter... walking the road
@shot(A("The father"), A("and never speak"))
def s13_1882d(t):
    o = [BG(L.device_bg(t + 4))]
    o.append(g(L.clipping("1882c"), 300, 600, -10, 1.0))
    o.append(clip_on_table(t, "1882d", 580, 940, 2, 1.4))
    return "".join(o), cam(t, 3.6, 1.05, 1.45, (580, 900), (580, 1000), drift=0.3)


# ============================================================ 14 ...and never speak of it again
@shot(A("and never speak"), A("Nineteen-oh-four"))
def s14_june_reads(t):
    o = [BG(L.library(t + 8))]
    lamp = (780, 1360)
    svg, _ = stand("june", {"arm_f": -60, "fore_f": -80, "arm_b": -50, "fore_b": -80, "head": 10}, "scared", 500, 1900,
                   1.15, t=t)
    o.append(svg)
    o.append(L.table_front(540, 1640))
    o.append(g(L.bankers_lamp(), *lamp, 0, 1.1))
    o.append(FX(P.darkness([(lamp[0] - 100, lamp[1] - 100, 560), (520, 700, 300)], op=(0.42, 0.26)) +
                P.glow(lamp[0], lamp[1] - 160, 280, OCHRE, 0.12)))
    return "".join(o), cam(t, 3.1, 1.08, 1.18, (560, 1195), (560, 1165))


# ============================================================ 15 1904. another family.
@shot(A("Nineteen-oh-four"), A("Thirteen nights of"))
def s15_1904(t):
    o = [BG(L.device_bg(t + 5))]
    o.append(g(L.clipping("1882d"), 300, 1250, 8, 0.9))
    o.append(clip_on_table(t, "1904", 560, 900, -3, 1.3))
    return "".join(o), cam(t, 3.1, 1.0, 1.15, (560, 900), (560, 860), drift=0.4)


# ============================================================ 16 thirteen nights of hammering. another mother, gone.
@shot(A("Thirteen nights of"), A("Nineteen nineteen"))
def s16_1904b(t):
    o = [BG(L.device_bg(t + 7))]
    o.append(g(L.clipping("1904"), 560, 900, -3, 1.3))
    z, cx, cy = cam(t, 4.5, 1.25, 1.6, (560, 760), (560, 1060), drift=0.3)
    return "".join(o), (z, cx, cy)


# ============================================================ 17 1919. a widow and her son. thirteen nights.
@shot(A("Nineteen nineteen"), A("A widow"))
def s17a_1919(t):
    o = [BG(L.device_bg(t + 8))]
    o.append(g(L.clipping("1904"), 560, 900, -3, 1.3))
    o.append(clip_on_table(t, "1919", 600, 960, 2, 1.35, frm=(0.2, 1.0)))
    return "".join(o), cam(t, 1.8, 1.0, 1.05, (580, 940), (600, 940), drift=0.3)


@shot(A("A widow"), A("Every family"))
def s17_1919(t):
    o = [BG(L.device_bg(t + 9))]
    o.append(g(L.clipping("1904"), 330, 700, -12, 0.95))
    o.append(g(L.clipping("1919"), 600, 960, 2, 1.35))
    z, cx, cy = cam(t, 3.5, 1.05, 1.5, (600, 960), (600, 1020), drift=0.3)
    return "".join(o), (z, cx, cy)


# ============================================================ 18 every family. every time.
@shot(A("Every family"), A("Thirteen.", 1) if False else A("Every time"))
def s18_spread(t):
    o = [BG(L.device_bg(t + 11))]
    for k, (kind, x, y, r) in enumerate((("1882a", 250, 560, -8), ("1882b", 820, 520, 6), ("1882c", 260, 1260, 5),
                                         ("1882d", 820, 1240, -4), ("1904", 540, 900, -2), ("1919", 560, 1500, 3))):
        o.append(g(L.clipping(kind), x, y, r, 0.72))
    return "".join(o), cam(t, 1.4, 0.92, 0.86, (540, 960), (540, 960), drift=0.3)


# ============================================================ 19 ...every time. thirteen.
@shot(A("Every time"), A("At the bottom"))
def s19_thirteen(t):
    o = [BG(L.library(t + 10, beams=False))]
    lamp = (780, 1330)
    svg, _ = stand("june", {"arm_f": -60, "fore_f": -80, "arm_b": -50, "fore_b": -80, "head": 4}, "shock", 520, 1900,
                   1.45, t=t)
    o.append(svg)
    o.append(L.table_front(540, 1780, clips=True))
    o.append(g(L.bankers_lamp(), *lamp, 0, 1.2))
    o.append(FX(P.darkness([(560, 1250, 520)], op=(0.55, 0.36)) + P.glow(560, 1300, 300, OCHRE, 0.12)))
    return "".join(o), cam(t, 4.1, 1.2, 1.35, (540, 1290), (540, 1260), drift=0.3)


# ============================================================ 20 at the bottom of the box was a photograph
@shot(A("At the bottom"), A("The Whitlocks"))
def s20_find(t):
    o = [BG(L.device_bg(t + 12))]
    o.append(g(L.box_of_clippings(), 540, 1500, 0, 1.6))
    lift = ease(min(1, max(0, t - 0.8) / 1.6))
    o.append(g(photo(t), 540, lerp(1350, 900, lift), lerp(-8, 2, lift), lerp(0.5, 1.1, lift)))
    return "".join(o), cam(t, 3.0, 1.0, 1.05, (540, 1120), (540, 960))


# ============================================================ 21 the Whitlocks, on our porch, in 1882
@shot(A("The Whitlocks"), A("A father"))
def s21_photo(t):
    o = [BG(L.device_bg(t + 13))]
    o.append(g(photo(t), 540, 900, 2, 1.2))
    return "".join(o), cam(t, 4.0, 0.95, 1.05, (540, 900), (540, 880))


# ============================================================ 22 a father. a mother.
PH = (540, 900, 2, 1.25)     # where the photograph lies on the table


@shot(A("A father"), A("And a girl"))
def s22_parents(t):
    o = [BG(L.device_bg(t + 14))]
    o.append(g(photo(t), *PH))
    f, m = L.photo_pt("father", *PH), L.photo_pt("mother", *PH)
    p = ease(min(1, t / 1.8))
    return "".join(o), (2.4, lerp(f[0], m[0], p), lerp(f[1], m[1], p) + 60)


@shot(A("And a girl"), A("in a white"))
def s23_girl(t):
    o = [BG(L.device_bg(t + 15))]
    o.append(g(photo(t), *PH))
    m, c = L.photo_pt("mother", *PH), L.photo_pt("clara", *PH)
    p = ease(min(1, t / 1.4))
    return "".join(o), (lerp(2.4, 2.8, p), lerp(m[0], c[0], p), lerp(m[1] + 60, c[1] + 40, p))


@shot(A("in a white"), A("and a red"))
def s24_braids(t):
    o = [BG(L.device_bg(t + 16))]
    o.append(g(photo(t), *PH))
    c, b = L.photo_pt("clara", *PH), L.photo_pt("braids", *PH)
    p = ease(min(1, t / 2.9))
    return "".join(o), (lerp(2.8, 3.2, p), lerp(c[0], b[0], p), lerp(c[1] + 160, b[1] - 40, p))


@shot(A("and a red"), A("I held"), trans="zoom")
def s25_ribbon(t):
    o = [BG(L.device_bg(t + 17))]
    o.append(g(photo(t), *PH))
    rx, ry = L.ribbon_world(*PH)
    return "".join(o), (lerp(4.6, 5.0, ease(min(1, t / 1.7))), rx, ry - 60)


@shot(A("I held"), A("She had my"))
def s26_window(t):
    o = [BG(L.library(t + 20))]
    up = ease(min(1, t / 0.9))
    s, x, feet = 1.2, 560, 2160
    hip = feet - (104 + 32) * s
    ph = (x + 20, lerp(hip - 80, hip - 430, up))
    pose = hold("june", x, hip, s, {"f": (ph[0] + 90, ph[1] + 40), "b": (ph[0] - 90, ph[1] + 40)})
    pose.update({"head": -12 * up})
    june = C.person(K.june_rig(), pose, "curious")
    svg, _ = stand("june", pose, "curious", x, feet, s, t=t)
    o.append(svg)
    o.append(g(g(L.photo_back(), 0, 0), ph[0], ph[1], 0, 0.38))
    o.append(hand_over(pose, "f", ph[0] + 90, ph[1] + 40, s) + hand_over(pose, "b", ph[0] - 90, ph[1] + 40, s, seed=1))
    return "".join(o), cam(t, 2.1, 1.0, 1.06, (540, 1560), (540, 1530))


# ============================================================ 27 she had my freckles. my crooked smile.
@shot(A("She had my"), A("She had my face"))
def s27_freckles(t):
    o = [BG(L.window_light())]
    o.append(g(photo(t, backlit=True), 540, 900, 0, 1.2))
    fx, fy = L.girl_face_world(540, 900, 0, 1.2)
    add_face(fx, fy, 95)
    p = ease(min(1, t / 3.8))
    return "".join(o), (lerp(3.2, 4.4, p), fx + 10, fy + lerp(-10, 30, p))


# ============================================================ 28 SHE HAD MY FACE.
def pairing(t, faces, june_expr, dark=0.0):
    """a mirror: the photo girl's face in the top half (photo held up to the window light), June's own face in the
    bottom of frame, the same size, the caption band between them"""
    ps = 2.6
    fx, fy = L.girl_face_world(0, 0, 0, ps)
    o = [BG(L.window_light())]
    o.append(g(photo(t, faces, backlit=True), 540 - fx, 700 - fy, 0, ps))
    add_face(540, 700, 77 * ps)
    pose = {"arm_f": -8, "fore_f": -20, "arm_b": 8, "fore_b": 20, "head": -3}
    o.append(person("june", pose, june_expr, 540, 1720 + 296 * 1.15, 1.15, t=t))
    if dark:
        o.append(FX(P.darkness([(540, 1200, 900)], op=(0.3 * dark, 0.18 * dark))))
    return o


@shot(A("She had my face"), A("She had my face") + 2.8, trans="zoom")
def s28_face(t):
    wrong = 1.5 <= t < 1.5 + 2 / 30      # one subliminal two-frame flash of the wrong copy
    o = pairing(t, ("haunted", "ghost", "scared") if wrong else ("calm", "calm", "calm"), "shock")
    z, cx, cy = cam(t, 2.8, 1.0, 1.02, (540, 960), (540, 960), drift=0.2)
    return "".join(o), (z * (1 + 0.03 * np.exp(-t * 6)), cx, cy)


# ============================================================ 29 the cliffhanger hold: the two faces
@shot(A("She had my face") + 2.8, epi.T_TITLE)
def s29_hold(t):
    look = ease(min(1, max(0, t - 1.2) / 0.3))
    o = pairing(t, ("calm", "calm", "curious" if look > 0.5 else "calm"), "scared", 1.0)
    return "".join(o), cam(t, 2.8, 1.02, 1.04, (540, 960), (540, 955), drift=0.15)


# ============================================================ end card
@shot(epi.T_TITLE, epi.DUR)
def end_card03(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, 4.0, 1.0, 1.06, (540, 1200), (540, 1180), drift=0.2)
