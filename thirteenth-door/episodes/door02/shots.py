"""THE THIRTEENTH DOOR - Door 2 ("The Blueprints"). Storytelling device: Dad's blueprints.
Every shot is a function of local time returning (svg, camera). Anchored to the narration with epi.at()."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L
import sets_shared as SS
import cast_extra as X
X.register()

A = epi.at
E = epi.end
NIGHT = (0.5, 0.32)


def kitchen(t):
    return SS.kitchen(t)


def table_fg(sheet=0.0):
    """the shared kitchen table redrawn in front of the people sitting behind it, plus the spread blueprint"""
    o = [g(SS.kitchen_table(), 440, 1730, 0, 1.28)]
    if sheet > 0:
        o.append(L.sheet_on_table(sheet, 440, 1300))
    return "".join(o)


def june_candle(t, x, feet, s, expr, extra_pose=None, walk_amp=0, flip=False):
    """June holding a candle up in her front hand. returns (svg list, candle flame xy)"""
    hip = feet - (104 + 32) * s
    cand = (x + (-1 if flip else 1) * 120 * s, hip - 120 * s)
    pose = hold("june", x, hip, s, {"f": cand}, flip=flip)
    pose.update({"arm_b": 10, "head": -4})
    if walk_amp:
        pose.update(walk(t * 6, walk_amp))
    pose.update(extra_pose or {})
    svg, _ = stand("june", pose, expr, x, feet, s, flip=flip, t=t)
    o = [svg, g(P.candle(t, 2), cand[0], cand[1] + 20 * s, 0, 0.55 * s / 0.95), hand_over(pose, "f", *cand, s, flip=flip)]
    return o, (cand[0], cand[1] - 70 * s), pose


def held(pose, side, wx, wy, s, prop, flip=False, off=0.0):
    """draw a prop gripped in a hand, turned with the forearm"""
    a = pose["arm_" + side] + pose["fore_" + side] + off
    return g(prop, wx, wy, -a if flip else a, -s if flip else s, s)


# ============================================================ 01 recap: Door 1's last image
@shot(0.0, A("onto a bedroom"), fx="replay")
def s01_recap(t):
    o = [BG(S2.hall(t + 10, night=True))]
    ang = ease(min(1, (t + 0.6) / 1.4)) * 70
    sx = np.cos(np.radians(ang))
    o.append(shape([(362, 1450), (362, 672), (718, 672), (718, 1450)], L.GREEN_LIGHT, seed=7700, w=0, outline=False,
                   shade=0, hi=0, smooth=False))
    o.append(g(g(P.the_door(), 180, 0), 360, 1450, 0, sx, 1.0))
    r = ease(min(1, t / 1.6))
    o.append(g(L.j_block(), lerp(560, 330, r), lerp(1470, 1900, r), r * 540, 0.8))
    svg, _ = stand("june", {"arm_f": -40, "fore_f": -40, "arm_b": 10, "head": -6}, "awe", 170, 1960, 1.1, t=t)
    o.append(svg)
    o.append(FX(P.darkness([(540, 1150, 520), (230, 1500, 320)], op=NIGHT) + P.glow(540, 1100, 360, L.GREEN_LIGHT, 0.25)))
    o.append(previously(t))
    return "".join(o), cam(t, 2.8, 1.0, 1.1, (440, 1300), (480, 1250), drift=0.5)


# ============================================================ 02 the room behind the door
@shot(A("onto a bedroom"), A("dusty and cold"))
def s02_threshold(t):
    o = [BG(L.nursery(t))]
    o.append(L.jambs())
    o.append(FX(P.darkness([(520, 780, 300), (560, 1500, 520)], op=(0.46, 0.3)) +
                P.glow(520, 800, 340, L.GREEN_LIGHT, 0.22)))
    return "".join(o), cam(t, 3.3, 0.86, 1.0, (560, 1180), (560, 1160))


# ============================================================ 03 June steps in: dusty, cold, perfectly kept
@shot(A("dusty and cold"), A("A rocking horse"))
def s03_enter(t):
    o = [BG(L.nursery(t))]
    x = lerp(980, 700, ease(min(1, t / 2.6)))
    s = 0.95
    june = C.person(K.june_rig(), {"arm_f": -60, "fore_f": -60, "head": -4}, "scared")
    o.append(D.cast_shadow(june, x - 220, 1460, -1.5, 1.45, 0.25, op=0.42, fid="jsh3"))
    parts, flame, _ = june_candle(t, x, 2000, s, "scared" if t < 2.0 else "curious", walk_amp=12 if t < 2.6 else 0,
                                  flip=True)
    o += parts
    breath = max(0, np.sin(t * 2.2))      # cold: her breath fogs
    o.append(shape(ellipse_pts(x - 120, 1180 - 30 * breath, 30 + 40 * breath, 18 + 20 * breath, n=10), PAPER,
                   seed=25000, w=0, outline=False, shade=0, hi=0).replace(f'fill="{PAPER}"',
                                                                         f'fill="{PAPER}" fill-opacity="{0.25 * breath:.2f}"'))
    o.append(FX(P.darkness([candle_light(t, *flame, 460), (520, 780, 240)], op=NIGHT) +
                P.glow(520, 800, 300, L.GREEN_LIGHT, 0.2)))
    return "".join(o), cam(t, 4.0, 1.0, 1.08, (600, 1330), (620, 1320))


# ============================================================ 04 a rocking horse (rocking by itself)
@shot(A("A rocking horse"), A("A tin soldier"))
def s04_horse(t):
    o = [BG(L.nursery(t, horse=False))]
    o.append(g(L.rocking_horse(9.0 * np.sin(t * 2.4)), 420, 1700, 0, 1.15))
    o.append(FX(P.darkness([(620, 1400, 520)], op=NIGHT) + P.glow(500, 1300, 300, L.GREEN_LIGHT, 0.15)))
    return "".join(o), cam(t, 1.5, 1.7, 1.85, (520, 1420), (540, 1400), drift=0.5)


# ============================================================ 05 a tin soldier
@shot(A("A tin soldier"), A("A little bed"))
def s05_soldier(t):
    o = [BG(L.nursery(t))]
    o.append(g(L.tin_soldier(9), 560, 1880, 0, 1.0))
    o.append(g(L.tin_soldier(11), 820, 1890, 92, 0.9))
    o.append(D.cobweb(380, 1900, 120, "bl", 25100, op=0.5))
    fx = lerp(900, 700, t / 1.6)
    o.append(FX(P.darkness([candle_light(t, fx, 1650, 420)], op=NIGHT)))
    return "".join(o), cam(t, 1.6, 2.2, 2.35, (600, 1720), (580, 1700), drift=0.4)


# ============================================================ 06 a little bed, made with care
@shot(A("A little bed"), A("for someone who"))
def s06_bed(t):
    o = [BG(L.nursery(t, horse=False))]
    o.append(D.dust_motes(t, 0, 1100, 600, 1700, 20, 31, col=PAPER))
    o.append(FX(P.darkness([(260, 1420, 380 + 10 * np.sin(t * 20))], op=NIGHT) + P.glow(260, 1360, 260, OCHRE, 0.1)))
    return "".join(o), cam(t, 2.8, 1.75, 1.95, (250, 1400), (270, 1380), drift=0.5)


# ============================================================ 07 ...for someone who never came back
@shot(A("for someone who"), A("And a wardrobe"))
def s07_never(t):
    o = [BG(L.nursery(t + 3))]
    parts, flame, _ = june_candle(t, 560, 1960, 1.6, "sad" if False else "scared")
    o += parts
    o.append(FX(P.darkness([candle_light(t, *flame, 520)], op=NIGHT) + P.glow(flame[0], flame[1] + 100, 220, OCHRE, 0.12)))
    return "".join(o), cam(t, 2.6, 1.25, 1.35, (560, 1180), (560, 1140), drift=0.4)


# ============================================================ 08 and a wardrobe, standing open
@shot(A("And a wardrobe"), A("In the dust"))
def s08_wardrobe(t):
    o = [BG(L.nursery(t))]
    o.append(FX(P.darkness([(820, 1180, 460), (560, 1700, 300)], op=NIGHT) + P.glow(880, 1200, 300, L.GREEN_LIGHT, 0.12)))
    return "".join(o), cam(t, 2.8, 1.35, 1.6, (840, 1180), (870, 1160), drift=0.4)


# ============================================================ 09 in the dust, small bare footprints
@shot(A("In the dust"), A("led into it"))
def s09_prints(t):
    o = [BG(L.nursery(t))]
    fx, fy = lerp(560, 760, ease(min(1, t / 2.6))), lerp(2060, 1860, ease(min(1, t / 2.6)))
    o.append(FX(P.darkness([candle_light(t, fx, fy, 380)], op=NIGHT)))
    return "".join(o), cam(t, 2.8, 2.0, 2.0, (640, 2000), (760, 1840), drift=0.3)


# ============================================================ 10 led into it (slow push, silence)
@shot(A("led into it"), A("None came out"))
def s10_into(t):
    o = [BG(L.nursery(t, swing=False))]
    o.append(FX(P.darkness([(840, 1500, 360)], op=(0.55, 0.38))))
    return "".join(o), cam(t, 1.5, 1.5, 1.9, (840, 1560), (880, 1260), drift=0.2)


# ============================================================ 11 none came out (SCARE)
@shot(A("None came out"), A("Dad didn't believe"), trans="zoom")
def s11_scare(t):
    o = [BG(L.nursery(t, swing=False))]
    o.append(g(L.wardrobe_fingers(min(1, t / 0.12)), 880, 1580, 0, 0.66))
    o.append(FX(P.darkness([(880, 1180, 330)], op=(0.6, 0.4)) + P.glow(880, 1180, 220, L.GREEN_LIGHT, 0.12)))
    z, cx, cy = cam(t, 3.0, 2.4, 2.8, (820, 1220), (800, 1240), drift=0.2)
    return "".join(o), (z * (1 + 0.04 * np.exp(-t * 5)), cx, cy)


# ============================================================ 12 Dad didn't believe in ghosts
@shot(A("Dad didn't believe"), A("He believed in"))
def s12_dad(t):
    o = [BG(S2.hall(t, night=False))]
    o.append(g(P.the_door(), 540, 1450))
    svg, _ = stand("dad", {"arm_f": -30, "fore_f": 100, "arm_b": 30, "fore_b": -100, "head": -4 + 3 * np.sin(t * 2)},
                   "stern", 760, 1780, 0.95, t=t, flip=True)
    o.append(svg)
    return "".join(o), cam(t, 2.2, 1.15, 1.25, (660, 1100), (680, 1060))


# ============================================================ 13 he believed in measurements (device: a blank sheet, the tape)
@shot(A("He believed in"), A("The next morning"))
def s13_measure(t):
    o = [BG(L.device_bg(t))]
    o.append(g(L.bp_sheet(), 520, 980, -2))
    ext = 700 * ease(min(1, t / 1.6))
    o.append(g(L.tape_measure(int(ext / 12) * 12), 120, 520, 4, 1.2))
    o.append(g(L.pencil(), 780, 1380, -28, 1.3))
    return "".join(o), cam(t, 2.2, 1.0, 1.1, (520, 980), (520, 900))


# ============================================================ 14 he walked the whole house
@shot(A("The next morning"), A("with his tape"))
def s14_walk(t):
    o = [BG(S2.hall(t + 2, night=False))]
    o.append(g(P.the_door(), 540, 1450))
    x = lerp(1050, 760, ease(min(1, t / 2.2)))
    s = 0.85
    feet = 1760
    hip = feet - (190 + 32) * s
    case = (x - 110 * s, hip - 150 * s)
    pose = hold("dad", x, hip, s, {"f": case}, flip=True)
    pose.update(walk(t * 5, 12 if t < 2.2 else 0))
    pose.update({"arm_b": 20, "fore_b": -30})
    svg, _ = stand("dad", pose, "stern", x, feet, s, flip=True, t=t)
    o.append(svg)
    o.append(g(L.tape_measure(0), case[0], case[1], 0, 0.45))
    o.append(hand_over(pose, "f", *case, s, flip=True))
    tip = (260, 1200)
    o.append(L.tape_strip(case, tip))   # the tape is hooked on the door frame
    svg, _ = stand("june", {"arm_f": -20, "arm_b": 10, "head": 4}, "curious", 120, 1800, 0.7, t=t)
    o.append(svg)
    return "".join(o), cam(t, 2.4, 0.95, 1.02, (560, 1260), (600, 1240))


# ============================================================ 15 with his tape and his pencil
@shot(A("with his tape"), A("it all."))
def s15_tape(t):
    o = [BG(S2.hall(t + 4, night=False))]
    o.append(g(P.the_door(), 540, 1450))
    s, x, feet = 1.5, 900, 2250
    hip = feet - (190 + 32) * s
    mark = (720, 1230 + 30 * np.sin(t * 9) * (t > 0.6))
    pose = hold("dad", x, hip, s, {"f": mark}, flip=True)
    pose.update({"arm_b": 20, "fore_b": -40, "head": 6})
    svg, _ = stand("dad", pose, "stern", x, feet, s, flip=True, t=t)
    o.append(svg)
    o.append(held(pose, "f", *mark, s, L.pencil(110), flip=True, off=90))
    o.append(hand_over(pose, "f", *mark, s, flip=True))
    for k in range(int(min(5, t / 0.4))):   # tick marks on the door frame
        o.append(D.thin([(728, 1080 + k * 40), (760, 1080 + k * 40)], 3, INK, 25200 + k))
    return "".join(o), cam(t, 2.2, 1.35, 1.45, (740, 1220), (760, 1190))


# ============================================================ 16 and drew it all. every wall.
@shot(A("it all."), A("Every window"))
def s16_walls(t):
    o = [BG(L.device_bg(t))]
    p = ease(min(1, t / 2.0)) * 0.42
    o.append(g(L.bp_sheet() + L.bp_plan(p, 0, 0), 520, 980, -2))
    tip = L.plan_tip(p)
    o.append(g(g(L.pencil(), tip[0], tip[1], -35, 1.3), 520, 980, -2))
    return "".join(o), cam(t, 2.2, 1.05, 1.15, (520, 900), (500, 860))


# ============================================================ 17 every window. every room.
@shot(A("Every window"), A("At breakfast"))
def s17_watch(t):
    """June watches from the nursery doorway as Dad measures the hall window by window"""
    o = [BG(S2.hall(t + 6, night=False))]
    o.append(g(P.the_door(), 540, 1450))
    s, x, feet = 0.8, 900, 1720
    hip = feet - (190 + 32) * s
    a, b = (760, lerp(1020, 1180, ease(min(1, t / 2.0)))), (760, 860)
    pose = hold("dad", x, hip, s, {"f": a, "b": b}, flip=True)
    pose.update({"head": 8})
    svg, _ = stand("dad", pose, "stern", x, feet, s, t=t, flip=True)
    o.append(svg)
    o.append(L.tape_strip(b, a))
    o.append(g(L.tape_measure(0), *b, 0, 0.4))
    o.append(hand_over(pose, "f", *a, s, flip=True) + hand_over(pose, "b", *b, s, flip=True, seed=1))
    # June in the foreground, half behind the door jamb, watching
    o.append(L.jambs().split("</path>")[0] if False else "")
    svg, _ = stand("june", {"arm_f": -70, "fore_f": -40, "arm_b": 10, "head": 6}, "curious", 180, 1960, 1.35, t=t)
    o.append(svg)
    o.append(shape([(-300, -200), (60, -200), (40, 2600), (-300, 2600)], "#1A120C", seed=20800, w=6, shade=0.1, hi=0.06,
                   smooth=False))
    return "".join(o), cam(t, 2.7, 1.0, 1.06, (520, 1140), (540, 1120))


@shot(A("At breakfast"), A("He spread"))
def s18_breakfast(t):
    o = [BG(kitchen(t))]
    svg, _ = stand("mom", {"arm_f": -40, "fore_f": -60, "head": 4}, "worried", 160, 1700, 0.8, t=t, seed=1,
                   extra=K.shawl())
    o.append(svg)
    svg, _ = stand("dad", {"arm_f": -20, "fore_f": -70, "arm_b": 10, "head": -10}, "worried", 440, 1690, 0.82, t=t,
                   seed=2)
    o.append(svg)
    svg, _ = stand("pip", {"arm_f": -50, "fore_f": -60}, "calm", 690, 1660, 0.75, t=t, seed=3,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    o.append(table_fg())
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.7, 1.0, 1.08, (440, 1120), (440, 1100))


@shot(A("He spread"), A("and tapped"))
def s19_spread(t):
    o = [BG(kitchen(t + 2))]
    s, x, feet = 0.95, 440, 1760
    hip = feet - (190 + 32) * s
    u = ease(min(1, t / 1.4))
    lh, rh = (440 - 250 * u - 30, 1290), (440 + 250 * u + 30, 1290)
    pose = hold("dad", x, hip, s, {"f": rh, "b": lh})
    pose.update({"head": 10})
    svg, _ = stand("dad", pose, "worried", x, feet, s, t=t)
    o.append(svg)
    o.append(table_fg(max(0.15, u)))
    o.append(hand_over(pose, "f", *rh, s) + hand_over(pose, "b", *lh, s, seed=1))
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.3, 1.05, 1.12, (440, 1100), (440, 1080))


def tap_hand(t, x, y, taps=()):
    lift = sum(np.exp(-max(0, t - k) * 10) * (t > k) for k in taps)
    return g(K.pointing_hand(), x - 168, y - 26 * (1 - lift) - 20 * lift + 26, -12, 1.3)


@shot(A("and tapped"), A("Here's our wall"))
def s20_tap(t):
    o = [BG(L.device_bg(t + 1))]
    o.append(g(L.bp_sheet() + L.bp_plan(1, 1, 1), 520, 980, -2))
    hx, hy = 520 - 210, 980 + 30
    o.append(L.dad_arm(tap_hand(t, hx, hy, (0.5, 0.9, 1.3)), hx, hy))
    return "".join(o), cam(t, 2.2, 1.2, 1.4, (400, 1000), (360, 1010))


# ============================================================ 21 "here's our wall," he said
@shot(A("Here's our wall"), A("And here's the"))
def s21_wall(t):
    """Dad at the table, very quiet, his finger on the plan"""
    o = [BG(kitchen(t + 3))]
    s, x, feet = 1.45, 470, 2060
    hip = feet - (190 + 32) * s
    tip = (300 + 30 * np.sin(t * 1.5), 1330)
    pose = hold("dad", x, hip, s, {"f": tip})
    pose.update({"arm_b": 10, "fore_b": -20, "head": 8})
    svg, _ = stand("dad", pose, "worried", x, feet, s, t=t)
    o.append(svg)
    o.append(table_fg(1.0))
    o.append(hand_over(pose, "f", *tip, s))
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.1, 1.35, 1.45, (450, 1050), (460, 1030), drift=0.4)


@shot(A("And here's the"), A("There was no"))
def s22_field(t):
    o = [BG(L.device_bg(t + 3))]
    fp = ease(min(1, t / 1.8))
    o.append(g(L.bp_sheet() + L.bp_plan(1, 1, 1) + L.bp_field(fp), 520, 980, -2))
    hx = lerp(520 + 160, 520 + 330, ease(min(1, t / 1.2)))
    o.append(L.dad_arm(tap_hand(t, hx, 990, (1.4,)), hx, 990))
    return "".join(o), cam(t, 2.6, 1.3, 1.2, (680, 980), (700, 960))


# ============================================================ 23 there was no space for that bedroom
@shot(A("There was no"), A("Not an inch"))
def s23_nospace(t):
    o = [BG(L.device_bg(t + 4))]
    p = ease(min(1, t / 1.6))
    o.append(g(L.bp_sheet() + L.bp_plan(1, 1, 1) + L.bp_field(1) + L.bp_ghost_room(p, max(0, (t - 1.6) / 0.5)), 520, 980,
               -2))
    tip = L.ghost_tip(p)
    o.append(g(g(L.pencil(), tip[0], tip[1], -35, 1.3), 520, 980, -2))
    return "".join(o), cam(t, 2.3, 1.15, 1.3, (660, 980), (700, 960))


# ============================================================ 24 not an inch.
@shot(A("Not an inch"), A("By every rule"))
def s24_inch(t):
    o = [BG(kitchen(t + 4))]
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -90, "arm_b": -40, "fore_b": -80, "head": -14 * ease(min(1, t / 0.8))},
                   "hiding" if t > 0.6 else "worried", 200, 1700, 0.9, t=t, seed=1, extra=K.shawl(), flip=True)
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -40, "fore_f": -30, "head": -4}, "scared", 620, 1640, 0.95, t=t, seed=4)
    o.append(svg)
    o.append(table_fg(1.0))
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 2.6, 1.2, 1.3, (420, 1060), (420, 1040))


@shot(A("By every rule"), A("the room behind"))
def s25_rule(t):
    """Dad draws it again, side-on this time, June at his elbow"""
    o = [BG(kitchen(t + 5))]
    s, x, feet = 0.95, 360, 1760
    hip = feet - (190 + 32) * s
    tip = (500 + 60 * np.sin(t * 3), 1300 + 8 * np.sin(t * 7))
    pose = hold("dad", x, hip, s, {"f": tip})
    pose.update({"arm_b": 10, "fore_b": -30, "head": 10})
    svg, _ = stand("dad", pose, "stern", x, feet, s, t=t)
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -60, "fore_f": -50, "head": 10}, "curious", 700, 1700, 0.8, t=t, seed=4,
                   flip=True)
    o.append(svg)
    o.append(table_fg(1.0))
    o.append(g(L.pencil(110), *tip, -60, 0.9))
    o.append(hand_over(pose, "f", *tip, s))
    o.append(FX(SS.kitchen_fx(t)))
    return "".join(o), cam(t, 3.4, 1.12, 1.2, (480, 1100), (490, 1080))


@shot(A("the room behind"), A("twelve feet"))
def s26_hanging(t):
    o = [BG(L.device_bg(t + 8))]
    rp = ease(min(1, t / 2.2))
    o.append(g(L.bp_sheet(title="EAST ELEVATION", sheet="2", seed=1) + L.bp_elevation(1, rp, 0), 540, 960, 1.5))
    return "".join(o), cam(t, 3.3, 1.08, 1.3, (560, 900), (660, 760))


# ============================================================ 27 twelve feet above the wheat
@shot(A("twelve feet"), A("I went outside"))
def s27_twelve(t):
    o = [BG(L.device_bg(t + 11))]
    dp = ease(min(1, t / 1.5))
    o.append(g(L.bp_sheet(title="EAST ELEVATION", sheet="2", seed=1) + L.bp_elevation(1, 1, dp), 540, 960, 1.5))
    return "".join(o), cam(t, 2.5, 1.3, 1.55, (680, 880), (700, 1000), drift=0.5)


# ============================================================ 28 I went outside and looked up at the wall
@shot(A("I went outside"), A("Just clapboards"))
def s28_outside(t):
    o = [BG(L.side_wall(t))]
    x = lerp(300, 560, ease(min(1, t / 1.6)))
    look = ease(min(1, max(0, t - 1.4) / 0.6))
    svg, _ = stand("june", walk(t * 6, 12 * (t < 1.6), {"arm_f": -10, "arm_b": 8, "head": -18 * look}),
                   "curious" if look < 0.5 else "awe", x, 1730, 0.6, t=t)
    o.append(svg)
    o.append(L.wheat_fg(t, 2080))
    return "".join(o), cam(t, 2.8, 0.92, 0.98, (640, 1200), (640, 1120))


# ============================================================ 29 just clapboards. just sky.
@shot(A("Just clapboards"), A("That night"))
def s29_clap(t):
    o = [BG(L.side_wall(t + 3))]
    p = ease(min(1, t / 3.0))
    return "".join(o), (lerp(1.5, 1.2, p), 700, lerp(1100, 360, p))


# ============================================================ 30 that night, Dad nailed the door shut
@shot(A("That night"), A("At three in"))
def s30_nail(t):
    o = [BG(S2.hall(t, night=True))]
    o.append(g(P.the_door(), 540, 1450))
    o.append(g(L.nailed_planks(2), 540, 1450))
    blows = [0.5 + k * 0.45 for k in range(6)]
    ph = (t - 0.5) % 0.45 / 0.45 if t > 0.5 else 0.0
    up = 1 - abs(np.sin(ph * np.pi)) if t > 0.5 else 0.6
    s, x, feet = 1.0, 880, 1860
    hip = feet - (190 + 32) * s
    nail = (660, 1296)
    o.append(g(L.plank(440, 2), 540, 1300, -8))
    grip = (nail[0] + 150 + 10 * up, nail[1] - 10 - 120 * up)
    hold_b = (nail[0] + 14, nail[1] + 26)
    pose = hold("dad", x, hip, s, {"f": grip, "b": hold_b}, flip=True)
    pose.update({"head": -8})
    dad = C.person(K.dad_rig(), pose, "stern")
    o.append(D.cast_shadow(dad, 520, 1180, -2.0, 1.8, 0.3, op=0.5, fid="dsh"))
    svg, _ = stand("dad", pose, "stern", x, feet, s, flip=True, t=t)
    o.append(svg)
    o.append(g(L.hammer(), grip[0], grip[1], -90 + 70 * up, 0.6))
    o.append(hand_over(pose, "f", *grip, s, flip=True) + hand_over(pose, "b", *hold_b, s, flip=True, seed=1))
    o.append(g(P.candle(t, 7), 1000, 1880, 0, 0.7))
    shake = sum(np.exp(-max(0, t - b) * 18) * (t > b) for b in blows)
    for k, b in enumerate(blows):
        o.append(P.dust_fall(t, b, 700, 700, 6, 25300 + k))
    o.append(FX(P.darkness([candle_light(t, 1000, 1740, 640), (640, 1100, 360)], op=NIGHT)))
    z, cx, cy = cam(t, 3.2, 0.95, 1.05, (700, 1290), (720, 1260))
    return "".join(o), (z * (1 + 0.006 * shake), cx, cy)


# ============================================================ 31 at three in the morning
@shot(A("At three in"), A("the hammering started"))
def s31_clock(t):
    o = [BG(S2.bedroom(t))]
    o.append(g(S2.nightstand(), 700, 1820, 0, 1.0))
    mn = -6 + 6 * min(1, pop(t, 0.3, 14, 22))
    o.append(g(P.clock_face() + P.clock_hands(90, mn), 700, 1400, 0, 0.42))
    o.append(g(P.candle(t, 5, lit=False), 840, 1540, 0, 0.6))
    o.append(FX(P.darkness([(700, 1400, 260), (800, 640, 240)], op=NIGHT)))
    return "".join(o), cam(t, 1.4, 1.7, 1.85, (700, 1430), (700, 1410), drift=0.3)


# ============================================================ 32 the hammering started again
@shot(A("the hammering started"), A("And when the"))
def s32_hammer(t):
    o = [BG(S2.bedroom(t))]
    hits = [0.15 + k * 0.42 for k in range(7)]
    spots = [(260, 760), (480, 680), (360, 920), (600, 860), (200, 1000), (520, 1010), (420, 800)]
    for k, (h, (x, y)) in enumerate(zip(hits, spots)):
        if t > h:
            o.append(g(P.bulge(70, True, 25400 + k), x, y, 0, 0.6 + 0.4 * pop(t, h, 14, 24)))
            o.append(P.dust_fall(t, h, x, y + 40, 8, 25500 + k))
    o.append(g(S2.bed_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(P.pillow(0), 230, 1650, 0, 1.1))
    shake = sum(np.exp(-max(0, t - h) * 16) * (t > h) for h in hits)
    o.append(place(C.person(K.june_rig(), {"arm_f": -40, "fore_f": -40, "arm_b": -30, "fore_b": -40,
                                           "head": -6 + 2 * shake}, "shock"), 440, 1700, 1.1))
    add_face(462, 1374, 132)
    o.append(g(S2.quilt_detailed(0), 520, 1880, 0, 1.1))
    o.append(g(S2.nightstand(), 960, 1820, 0, 0.95))
    o.append(g(P.candle(t, 2), 930, 1550, 0, 0.75))
    o.append(FX(P.darkness([candle_light(t, 930, 1400, 600), (800, 640, 280)], op=NIGHT)))
    z, cx, cy = cam(t, 3.0, 1.0, 1.08, (520, 1400), (500, 1380))
    return "".join(o), (z * (1 + 0.012 * shake), cx, cy)


# ============================================================ 33 and when the sun came up...
@shot(A("And when the"), A("there were two"))
def s33_sunrise(t):
    """dawn on the boarded door: the planks hold"""
    o = [BG(L.hall_two(t))]
    return "".join(o), cam(t, 2.0, 1.25, 1.3, (540, 1100), (600, 1100), drift=0.3)


def family_two(t):
    o = []
    svg, _ = stand("mom", {"arm_f": -60, "fore_f": -100, "arm_b": -60, "fore_b": -100}, "scared", 330, 1860, 0.85, t=t,
                   seed=1, extra=K.shawl())
    o.append(svg)
    svg, _ = stand("dad", {"arm_f": -10, "arm_b": 10, "head": 4}, "shock", 560, 1880, 0.95, t=t, seed=2)
    o.append(svg)
    svg, _ = stand("pip", {"arm_f": -50, "fore_f": -60}, "scared", 760, 1900, 0.8, t=t, seed=3,
                   extra=g(K.teddy(), 60, -60, 0, 0.9))
    o.append(svg)
    svg, _ = stand("june", {"arm_f": -30, "fore_f": -20, "arm_b": 10, "head": 6}, "shock", 980, 1980, 1.0, t=t, seed=4)
    o.append(svg)
    return o


@shot(A("there were two"), E("two doors.") + 0.6)
def s34_two(t):
    """both doors at once: the boarded one, and beside the clock a new one, pristine, no handle, a keyhole"""
    o = [BG(L.hall_two(t + 2))]
    o += family_two(t)
    return "".join(o), cam(t, 2.6, 0.66, 0.7, (930, 1240), (940, 1230), drift=0.3)


@shot(E("two doors.") + 0.6, epi.T_TITLE)
def s35_cliff(t):
    """the slow push from the family to the new door, held"""
    o = [BG(L.hall_two(t + 5))]
    o += family_two(t + 2.6)
    p = ease(min(1, t / 2.4))
    return "".join(o), (lerp(0.7, 1.0, p), lerp(940, 1330, p) + 3 * np.sin(t), lerp(1230, 1080, p))


@shot(epi.T_TITLE, epi.DUR)
def end_card02(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, 4.0, 1.0, 1.06, (540, 1200), (540, 1180), drift=0.2)
