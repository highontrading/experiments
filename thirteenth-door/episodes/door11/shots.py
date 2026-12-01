"""THE THIRTEENTH DOOR - Door 11: "The Corridor".
Device: A MONTAGE THROUGH THE DOORS. Every room arrives through its own numbered door: the brass plate,
the door swinging in, the room framed in the doorway, then we are inside.
Hidden clue: in room six, among Dad's tally marks, the count stops at exactly thirteen bundles circled in red."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shotkit import *
import local as L
import importlib.util as _iu

at, end = epi.at, epi.end

import cast_extra as X
X.register()
import sets_shared as SS


_spec = _iu.spec_from_file_location("door10_local", os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                                  "..", "door10", "local.py"))
L10 = _iu.module_from_spec(_spec)
_spec.loader.exec_module(L10)

A = dict(
    s02=at("I didn't think."), s03=at("I ran through"), d1=at("Door one."), s05=at("its rocking horse"),
    d2=at("Door two."), s07=at("of stopped clocks."), d3=at("Door three."), s09=at("cold black water"),
    s10=at("Behind every door,"), s11=at("lined with more"), s12=at("stretching away"), s13=at("And in the rooms"),
    s14=at("People in clothes"), s15=at("setting tables"), d6=at("In room six,"), s17=at("sitting very still,"),
    d8=at("In room eight,"), s19=at("the hand of"), s20=at("They had the"), s21=at("My grandmother."),
    s22=at("But I couldn't"), d12=at("Then I reached"), s24=at("Sawdust hanging"), s25=at("A tall, thin man"),
    s26=at("finishing a door."), s27=at("Carved into"), scare=at("was my name."), title=epi.T_TITLE)
A["s29"] = A["scare"] + 2.5


# ------------------------------------------------------------------ shared sets
def corridor(t):
    return SS.corridor(t)


def workshop(t, name="JUNE"):
    return SS.workshop(t, name=name)


def kitchen(t):
    return SS.kitchen(t, night=True)


def KD(t, pools, op=(0.5, 0.32)):
    return P.darkness(SS.kitchen_lights(t, True) + list(pools), op=op)


def sawdust(t, n=60, seed=0):
    return D.dust_motes(t, -300, 0, 1400, 1800, n, 14100 + seed, col="#C99A56")


# ------------------------------------------------------------------ the montage door shot
def door_shot(t, dur, n, room, open_t=0.35, z1=2.2, light=(540, 1100, 380), base=1500, focus=(540, 1300), rs=0.62,
              style="front"):
    """THE DEVICE: corridor wall, number plate, the door swings in, the camera pushes through the frame.
    focus = the point of the room that sits in the middle of the doorway; rs = room scale.
    style: 'front' (straight on), 'knob' (starts close on June's hand turning the knob),
    'shoulder' (over June's shoulder: her profile big in the foreground)."""
    room = g(g(room, -focus[0], -focus[1]), 540, base - 330, 0, rs)
    FACES[:] = [(540 + rs * (x - focus[0]), base - 330 + rs * (y - focus[1]), rs * r) for x, y, r in FACES]
    o = [BG(L.corridor_wall(540, base, 1.0, n))]
    o.append(L.doorway(t, n, room, open_t, 0.6, 540, base, 1.0))
    p = ease(min(1, max(0, (t - open_t - 0.2) / max(0.3, dur - open_t - 0.2))))
    pools = [light, (540, base - 400, 300 + 200 * p)]
    z = lerp(1.0, z1, p * p)
    cx, cy = 540 + 4 * np.sin(t), lerp(1150, base - 390, p)
    if style == "knob":
        q = 1 - (1 - min(1.0, max(0.0, (t - open_t) / 0.6))) ** 3
        sw = np.cos(q * np.pi * 0.46)
        kx, ky = 360 + 360 * sw - 40 * sw, base - 390
        if sw > 0.3:
            turn = -25 * min(1, t / max(open_t, 0.1))
            o.append(g(C.tube((-150, 60), (-10, 10), 44, 36, PAPER, 14300) + g(C.mitten(14310), -6, -4, -100 + turn, 1.5),
                       kx, ky, 0, 1.0))
        zk = lerp(2.6, 1.0, ease(min(1, t / (open_t + 0.6))))
        z = zk if t < open_t + 0.6 else z
        cx = lerp(kx, cx, ease(min(1, t / (open_t + 0.6))))
        cy = lerp(ky, cy, ease(min(1, t / (open_t + 0.6))))
        pools.append((kx, ky, 160))
    elif style == "shoulder":
        hx, hy, hs = 150 - 700 * p, 1520, 1.35
        o.append(g(K.june_profile("peer"), hx, hy, 4, hs))
        add_face(hx + 30 * hs, hy - 130 * hs, 120 * hs)
        pools.append((hx + 60, hy - 170, 260))
        z = lerp(1.0, min(z1, 1.5), p * p)
        cx = lerp(440, 520, p)
        cy = lerp(1200, base - 420, p)
    o.append(FX(P.darkness(pools, op=(0.55, 0.36))))
    return "".join(o), (z, cx, cy)


# ============================================================ S01 recap: dragged into the dark (sepia)
@shot(0.0, A["s02"], fx="replay")
def s01_recap_dragged(t):
    pull = ease(min(1, t / 2.0))
    o = [BG(L10.pantry_door_inside_static())]
    dy = -480 * pull
    hand = g(L10.long_hand(1.0), 220, 200, 80, 1.25)
    o.append(f'<clipPath id="rgap"><rect x="-2000" y="{f1(-6 - dy)}" width="5000" height="3000"/></clipPath>')
    o.append(g(C.tube((900, 520), (320, 150), 120, 96, OCHRE, 13800) + f'<g clip-path="url(#rgap)">{hand}</g>', 0, dy))
    o.append(person("pip", {"arm_f": -170, "fore_f": -20, "arm_b": -160, "fore_b": -10, "head": 10}, "shock",
                    720, 780 + dy, 1.9, t=t, rot=-35))
    o.append(previously(t))
    o.append(FX(P.darkness([(260, 20, 360), (650, 200 + dy, 300)], op=(0.62, 0.44))))
    return "".join(o), cam(t, A["s02"], 1.1, 1.0, (420, 150), (300, 60))


# ============================================================ S02 I didn't think. I broke every rule.
@shot(A["s02"], A["s03"])
def s02_break_rules(t):
    dur = A["s03"] - A["s02"]
    o = [BG(kitchen(t))]
    k = 0.9
    sx, sy = antic(t, k)
    rip = min(1, max(0, (t - k) / 0.3))
    pose = {"arm_f": -100 + 40 * rip, "fore_f": -40, "arm_b": -100 + 60 * rip, "fore_b": -30, "head": -4}
    svg, hip = stand("june", pose, "brave", 540, 1820, 1.25, t=t, sq=(sx, sy))
    o.append(svg)
    # the rules sheet torn in two halves, falling
    for side in (-1, 1):
        fall = max(0, t - k) ** 2 * 500
        o.append(g(L10.rules_sheet(), 540 + side * (60 + 300 * rip), 900 + fall, side * 25 * rip, 0.3 * (1 if rip < 1 else 0.98)))
    o.append(g(L10.oil_lamp(t, 0, 1), 140, 1800, 0, 1.1))
    o.append(FX(KD(t, [candle_light(t, 140, 1600, 420), (540, 1000, 420)], op=(0.5, 0.32))))
    return "".join(o), cam(t, dur, 1.0, 1.1, (540, 1150), (540, 1100))


# ============================================================ S03 I ran through the house and opened every door
@shot(A["s03"], A["d1"])
def s03_run(t):
    dur = A["d1"] - A["s03"]
    o = [BG(S2.hall(t, night=True))]
    x = lerp(-150, 1200, t / dur)
    pose = walk(t * 16, 34, {"arm_f": -30, "arm_b": 30, "head": 6})
    svg, hip = stand("june", pose, "brave", x, 1900, 1.0, t=t)
    o.append(svg)
    o.append(FX(P.darkness([(x + 120, 1350, 420), (540, 900, 280)], op=(0.55, 0.36)) + P.glow(540, 900, 260, "#71906A", 0.16)))
    return "".join(o), cam(t, dur, 1.0, 1.05, (440, 1200), (640, 1200))


# ============================================================ door one: the nursery
def nursery_room(t):
    return L.nursery(t) + g(L.rocking_horse(t), 470, 1700, 0, 0.9)


@shot(A["d1"], A["s05"])
def s04_door_one(t):
    return door_shot(t, A["s05"] - A["d1"], 1, nursery_room(t), focus=(520, 1450), style="knob")


@shot(A["s05"], A["d2"])
def s05_rocking_horse(t):
    dur = A["d2"] - A["s05"]
    o = [BG(L.nursery(t))]
    o.append(g(L.rocking_horse(t, 1.2), 470, 1700, 0, 1.0))
    o.append(FX(P.darkness([(240, 900, 360), (470, 1450, 460)], op=(0.52, 0.34)) + P.glow(220, 800, 260, "#C9D2C0", 0.12)))
    return "".join(o), cam(t, dur, 1.0, 1.15, (520, 1150), (480, 1250))


# ============================================================ door two: the parlor of stopped clocks
@shot(A["d2"], A["s07"])
def s06_door_two(t):
    return door_shot(t, A["s07"] - A["d2"], 2, L.parlor(t), focus=(560, 700), style="shoulder")


@shot(A["s07"], A["d3"])
def s07_parlor(t):
    dur = A["d3"] - A["s07"]
    o = [BG(L.parlor(t))]
    svg, _ = stand("june", {"arm_f": -40, "fore_f": -50, "head": -10}, "awe", 820, 1860, 0.7, t=t, flip=True)
    o.append(svg)
    o.append(FX(P.darkness([(500, 650, 560), (820, 1500, 300)], op=(0.5, 0.32))))
    return "".join(o), cam(t, dur, 1.15, 1.0, (520, 760), (540, 960))


# ============================================================ door three: the drowned kitchen
def drowned(t, level=1560, wade=None):
    return kitchen(t)


@shot(A["d3"], A["s09"])
def s08_door_three(t):
    room = kitchen(t) + L.black_water(t, 1480) + L.floating_things(t, 1480)
    return door_shot(t, A["s09"] - A["d3"], 3, room, light=(540, 1100, 360), focus=(540, 1150))


@shot(A["s09"], A["s10"])
def s09_water(t):
    dur = A["s10"] - A["s09"]
    o = [BG(kitchen(t))]
    feet, s = 1900, 1.0
    level = feet - 70 * s
    svg, _ = stand("june", {"arm_f": -70, "fore_f": -30, "arm_b": -60, "fore_b": -30, "head": -6}, "scared", 540,
                   feet, s, t=t, seed=2)
    o.append(svg)
    o.append(L.black_water(t, level, wade=(540, 0)))
    o.append(L.drips(t, level, (220, 760, 980)))
    o.append(L.floating_things(t, level))
    o.append(FX(KD(t, [(540, 1450, 520), (540, level + 80, 420)], op=(0.5, 0.32)) + P.glow(540, level, 420, "#71906A", 0.12)))
    return "".join(o), cam(t, dur, 1.0, 1.08, (540, 1560), (540, 1600))


# ============================================================ the corridor
@shot(A["s10"], A["s11"])
def s10_corridor(t):
    dur = A["s11"] - A["s10"]
    o = [BG(corridor(t))]
    x, feet_y, sc = SS.corridor_place(300 - 200 * t / dur, 0)
    svg, _ = stand("june", walk(t * 6, 12, {"arm_f": -20, "arm_b": 10, "head": -8}), "awe", x, feet_y, sc, t=t)
    o.append(svg)
    o.append(FX(SS.corridor_fx(t)))
    return "".join(o), cam(t, dur, 0.95, 1.05, (540, 1150), (540, 1120))


@shot(A["s11"], A["s12"])
def s11_doors(t):
    dur = A["s12"] - A["s11"]
    o = [BG(corridor(t))]
    o.append(FX(SS.corridor_fx(t)))
    return "".join(o), cam(t, dur, 1.2, 1.35, (300, 1050), (360, 1030))


@shot(A["s12"], A["s13"])
def s12_forever(t):
    dur = A["s13"] - A["s12"]
    o = [BG(corridor(t))]
    o.append(FX(SS.corridor_fx(t)))
    return "".join(o), cam(t, dur, 1.3, 2.6, (540, 1050), (540, 1012))


# ============================================================ the families
def family(t, x0=0, op=0.55, fid="fam"):
    """the Whitlocks (1882): mother laying plates, father seated - lost souls. Returns FX-layer svg (after darkness)."""
    pm = {"arm_f": -60 - 20 * np.sin(t * 1.4), "fore_f": -50, "arm_b": -40, "fore_b": -40, "head": 8}
    svg, _ = stand("whitlock_mother", pm, "ghost", 330 + x0, 1640, 0.85, t=t, seed=3)
    plate = g(shape(ellipse_pts(0, 0, 60, 14, n=12), "#EDE3CC", seed=14200, w=2.4, shade=0.2, hi=0.2),
              470 + x0, 1200 - 10 * np.sin(t * 1.4))
    o = X.ghost(svg + plate, op, fid=fid + "m")
    svg = person("whitlock_father", {"leg_f": -84, "leg_b": -80, "arm_f": -70, "fore_f": -40, "head": 2}, "haunted",
                 820 + x0, 1470, 0.85, flip=True, t=t, seed=4)
    o += X.ghost(g(L.chair(), 860 + x0, 1640, 0, -0.9, 0.9) + svg, op, fid=fid + "f")
    return o


@shot(A["s13"], A["s14"])
def s13_families(t):
    dur = A["s14"] - A["s13"]
    o = [BG(L.dining_static())]
    o.append(FX(P.darkness([(180, 700, 300), (900, 700, 300), (540, 1300, 520)], op=(0.52, 0.34)) +
                P.glow(540, 1200, 480, "#71906A", 0.12) + family(t)))
    return "".join(o), cam(t, dur, 0.92, 1.02, (540, 1150), (540, 1120))


@shot(A["s14"], A["s15"])
def s14_old_clothes(t):
    dur = A["s15"] - A["s14"]
    o = [BG(L.dining_static())]
    o.append(FX(P.darkness([(300, 1000, 420), (820, 1050, 380)], op=(0.52, 0.34)) + P.glow(540, 1100, 420, "#71906A", 0.12)
                + family(t, -40, op=0.6)))
    return "".join(o), cam(t, dur, 1.25, 1.35, (560, 1060), (520, 1040))


@shot(A["s15"], A["d6"])
def s15_suppers(t):
    dur = A["d6"] - A["s15"]
    o = [BG(L.dining_static())]
    o.append(FX(P.darkness([(540, 1290, 380)], op=(0.55, 0.36)) + P.glow(540, 1280, 360, "#71906A", 0.14) +
                family(t, 0, op=0.5)))
    return "".join(o), cam(t, dur, 1.4, 1.65, (440, 1250), (560, 1250))


# ============================================================ room six: Dad, counting
def dad_room(t):
    o = [L.tally_wall()]
    o.append(g(L.chair(), 540, 1700, 0, 1.0))
    mouth = "worried" if int(t * 3) % 2 else "stern"
    o.append(person("dad", {"leg_f": -84, "leg_b": -80, "arm_f": -40, "fore_f": -90, "arm_b": -30, "fore_b": -80},
                    mouth, 560, 1440, 0.95, t=t))
    return "".join(o)


@shot(A["d6"], A["s17"])
def s16_door_six(t):
    """reverse angle: from inside room six, the door opens and June stands in it; Dad does not turn round"""
    dur = A["s17"] - A["d6"]
    o = [BG(L.tally_wall())]
    x0, x1, y0, base = 140, 470, 760, 1500
    o.append(shape([(x0, base), (x0, y0), (x1, y0), (x1, base)], "#0E0B08", seed=14400, w=4, shade=0, hi=0, smooth=False))
    o.append(P.glow((x0 + x1) / 2, 1100, 200, "#71906A", 0.3))
    q = 1 - (1 - min(1.0, max(0.0, (t - 0.3) / 0.6))) ** 3
    if q > 0.05:
        svg, _ = stand("june", {"arm_f": -70, "fore_f": -40, "head": 4}, "scared", (x0 + x1) / 2, base - 10, 0.72, t=t)
        o.append(svg)
    sw = np.cos(q * np.pi * 0.46)
    o.append(g(L.door_leaf(6), x1, base, 0, -0.92 * max(sw, 0.06), 0.97))
    for k, pts in enumerate(([(x0 - 40, base), (x0 - 40, y0 - 40), (x0, y0 - 40), (x0, base)],
                             [(x1, base), (x1, y0 - 40), (x1 + 40, y0 - 40), (x1 + 40, base)],
                             [(x0 - 60, y0 - 40), (x1 + 60, y0 - 40), (x1 + 60, y0 - 80), (x0 - 60, y0 - 80)])):
        o.append(shape(pts, "#5A4230", seed=14410 + k, w=4, shade=0.22, hi=0.12, hi_col="#7A5A40", smooth=False))
    o.append(g(L.chair(), 780, 1820, 0, -1.25, 1.25))
    o.append(person("dad", {"leg_f": -84, "leg_b": -80, "arm_f": -40, "fore_f": -90, "arm_b": -30, "fore_b": -80},
                    "worried" if int(t * 3) % 2 else "stern", 760, 1500, 1.2, flip=True, t=t))
    o.append(FX(P.darkness([((x0 + x1) / 2, 1150, 280), (760, 1100, 380)], op=(0.55, 0.36))))
    return "".join(o), cam(t, dur, 1.0, 1.1, (480, 1150), (440, 1120))


@shot(A["s17"], A["d8"])
def s17_dad(t):
    dur = A["d8"] - A["s17"]
    o = [BG(L.tally_wall())]
    o.append(g(L.chair(), 540, 1700, 0, 1.0))
    mouth = "worried" if int(t * 3) % 2 else "stern"
    o.append(person("dad", {"leg_f": -84, "leg_b": -80, "arm_f": -40, "fore_f": -90 + 6 * np.sin(t * 6), "arm_b": -30,
                            "fore_b": -80}, mouth, 560, 1440, 0.95, t=t, seed=5))
    o.append(FX(P.darkness([(560, 1000, 480)], op=(0.5, 0.32)) + P.glow(560, 900, 300, "#71906A", 0.12)))
    return "".join(o), cam(t, dur, 1.0, 1.25, (560, 1100), (560, 960))


# ============================================================ room eight: Mom and Clara
def clara_ghost(t, op=0.58, fid="clara"):
    svg, _ = stand("clara", {"arm_f": -30, "fore_f": -20, "head": 6}, "ghost", 700, 1760, 0.9, flip=True, t=t, seed=7)
    return X.ghost(svg, op, fid=fid)


def mom_clara(t, op=0.58, ghost_in=True):
    svg, _ = stand("mom", {"arm_f": -30, "fore_f": -20, "head": -4}, "sad", 400, 1760, 0.9, t=t, seed=8, extra=K.shawl())
    return (clara_ghost(t, op) if ghost_in else "") + svg


def room_eight(t):
    return L.parlor_static() + mom_clara(t)


@shot(A["d8"], A["s19"])
def s18_door_eight(t):
    return door_shot(t, A["s19"] - A["d8"], 8, L.nursery_static() + mom_clara(t), z1=1.9, focus=(550, 1350), style="knob")


@shot(A["s19"], A["s20"])
def s19_mom_clara(t):
    dur = A["s20"] - A["s19"]
    o = [BG(L.nursery_static())]
    o.append(mom_clara(t, ghost_in=False))
    o.append(FX(P.darkness([(550, 1150, 520)], op=(0.5, 0.32)) + P.glow(700, 1100, 320, "#71906A", 0.14) + clara_ghost(t)))
    return "".join(o), cam(t, dur, 1.0, 1.1, (550, 1200), (550, 1160))


@shot(A["s20"], A["s21"])
def s20_same_eyes(t):
    dur = A["s21"] - A["s20"]
    o = [BG(L.nursery_static())]
    o.append(mom_clara(t, ghost_in=False))
    o.append(FX(P.darkness([(550, 1000, 440)], op=(0.5, 0.32)) + clara_ghost(t, 0.7)))
    return "".join(o), cam(t, dur, 2.0, 2.3, (550, 1200), (550, 1190))


@shot(A["s21"], A["s22"])
def s21_grandmother(t):
    dur = A["s22"] - A["s21"]
    o = [BG(L.nursery_static())]
    svg, _ = stand("clara", {"arm_f": -30, "fore_f": -20, "head": 6}, "ghost", 560, 2900, 2.2, flip=True, t=t, seed=7)
    o.append(FX(P.darkness([(560, 1000, 520)], op=(0.5, 0.32)) + P.glow(560, 900, 380, "#71906A", 0.14) +
                X.ghost(svg, 0.6 + 0.05 * np.sin(t * 3), fid="gran")))
    return "".join(o), cam(t, dur, 1.0, 1.06, (560, 1680), (560, 1660))


# ============================================================ but I couldn't find Pip
@shot(A["s22"], A["d12"])
def s22_no_pip(t):
    dur = A["d12"] - A["s22"]
    o = [BG(corridor(t))]
    x, feet_y, sc = SS.corridor_place(-150, 60)
    svg, _ = stand("june", {"arm_f": -60, "fore_f": -80, "arm_b": -50, "fore_b": -70, "head": 10}, "scared", x,
                   feet_y, sc, t=t)
    o.append(svg)
    o.append(FX(SS.corridor_fx(t)))
    return "".join(o), cam(t, dur, 1.0, 0.85, (560, 1250), (540, 1150))


# ============================================================ door twelve: the workshop
def workshop_room(t, name="JUNE", lift=0.0, silas=True):
    o = [workshop(t, name)]
    if silas:
        o.append(g(X.silas_back(lift), 470, 1720, 0, 0.88))
    o.append(sawdust(t, 50))
    return "".join(o)


def WFX(t, extra=()):
    return SS.workshop_fx(t) if not extra else P.darkness(SS.workshop_lights(t) + list(extra), op=(0.56, 0.36))


@shot(A["d12"], A["s24"])
def s23_door_twelve(t):
    return door_shot(t, A["s24"] - A["d12"], 12, workshop_room(t), z1=1.8, light=(540, 1100, 420), focus=(540, 1200))


@shot(A["s24"], A["s25"])
def s24_sawdust(t):
    dur = A["s25"] - A["s24"]
    o = [BG(workshop(t, None))]
    o.append(sawdust(t, 120, 1))
    o.append(FX(WFX(t)))
    return "".join(o), cam(t, dur, 1.2, 1.3, (540, 760), (540, 720))


@shot(A["s25"], A["s26"])
def s25_silas_back(t):
    dur = A["s26"] - A["s25"]
    o = [BG(workshop(t, None))]
    o.append(g(X.silas_back(max(0, np.sin(t * 4))), 470, 1720, 0, 0.88))
    o.append(sawdust(t, 60, 2))
    o.append(FX(WFX(t)))
    return "".join(o), cam(t, dur, 0.85, 0.95, (540, 1150), (520, 1100))


@shot(A["s26"], A["s27"])
def s26_finishing(t):
    dur = A["s27"] - A["s26"]
    o = [BG(workshop(t, None))]
    o.append(g(X.silas_back(max(0, np.sin(t * 6))), 470, 1720, 0, 0.88))
    o.append(sawdust(t, 60, 3))
    o.append(FX(WFX(t)))
    return "".join(o), cam(t, dur, 1.35, 1.5, (600, 1200), (620, 1180))


@shot(A["s27"], A["scare"])
def s27_carved(t):
    """creep along the flat door on the bench toward its top rail; the letters stay just out of frame"""
    dur = A["scare"] - A["s27"]
    o = [BG(workshop(t, "JUNE"))]
    o.append(sawdust(t, 50, 4))
    o.append(FX(WFX(t, [(680, 1290, 300)]) + P.glow(640, 1280, 220, "#EDB65C", 0.12)))
    return "".join(o), cam(t, dur, 2.6, 3.0, (760, 1300), (590, 1280), drift=0.4)


@shot(A["scare"], A["s29"], trans="zoom")
def s28_june(t):
    dur = A["s29"] - A["scare"]
    o = [BG(workshop(t, "JUNE"))]
    o.append(sawdust(t, 50, 5))
    o.append(FX(WFX(t)))
    return "".join(o), cam(t, dur, 4.6, 4.2, (432, 1262), (432, 1268), drift=0.2)


@shot(A["s29"], A["title"])
def s29_hold(t):
    """the cliffhanger: Silas at the bench, JUNE carved in the door before him, June small in the doorway behind us"""
    dur = A["title"] - A["s29"]
    o = [BG(workshop(t, "JUNE"))]
    o.append(g(X.silas_back(0.0), 700, 1720, 0, 0.88))
    o.append(sawdust(t, 50, 6))
    o.append(FX(WFX(t)))
    return "".join(o), cam(t, dur, 1.25, 1.4, (520, 1200), (500, 1230))


@shot(A["title"], epi.DUR)
def end_card11(t):
    return end_card(t, epi.NUMBER, epi.cfg.TITLE, epi.cfg.END_NEXT, epi.cfg.END_QUESTION), \
        cam(t, epi.DUR - A["title"], 1.0, 1.04, (540, 1000), (540, 980))
