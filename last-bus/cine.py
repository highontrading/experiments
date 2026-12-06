"""Shared cinematography for every episode's shots.py: poses, stock positions per set, camera presets, special actors.

    from shotlib import *
    from cine import *

Poses (local coords, facing-left convention; the figure() code mirrors them for facing=+1):
    POSE["cord"]  Kishan's far hand up on the bell cord + punch in the near hand      (cab, his pulling-the-bell pose)
    POSE["punch"] punch in the near hand, a ticket in the far hand (punching a ticket)
    POSE["coin"]  near hand cupped forward, palm up, holding a coin                    (looking at the coin)
    POSE["rest"]  both arms down, relaxed       POSE["wheel"] Tukaram's two hands on the wheel
    POSE["tap"]   near hand raised, pointing up (Tukaram taps the painted rule)        POSE["wave"] near arm up waving
    POSE["point"] near arm pointing forward     POSE["tea"] both hands cupped in front (tea glass)
    POSE["baby"]  far arm cradles (use with extra=baby)    POSE["grip"] near hand gripping a pole/rail high
    POSE["reach"] near arm reaching out (to a child / a hand)   POSE["fold"] arms in front, hands together (grief, waiting)
Stock positions (head centre, scale, facing) per set: CAB_K, CAB_T, AISLE_* via aisle_seat()/aisle_stand(), ROAD_FIG,
HOME_PINU, HOME_K, DEPOT_SHINDE, DEPOT_VISITOR.
Cameras: CAM[...] presets (zoom, cx, cy); push(a, amount) and drift(a, dx, dy) make gentle moves from a preset.
"""
import numpy as np
from shotlib import actor, move, hold, glide, R, T
from body import punch_prop, coin_prop, ticket_prop
import set_aisle as AIS
import set_ghat as GH
from ink import f1
from kit import fill, outline

POSE = {
    "cord": {"arm_f": dict(t=(-250, -400), bend=-1, hand="grip", view="palm", ang=-80),
             "arm_n": dict(t=(-40, 820), bend=1, hand="pinch", prop=punch_prop(), ang=-20)},
    "punch": {"arm_n": dict(t=(-170, 640), bend=1, hand="pinch", prop=punch_prop(), ang=-30),
              "arm_f": dict(t=(-300, 600), bend=-1, hand="pinch", prop=ticket_prop(), ang=-10)},
    "coin": {"arm_n": dict(t=(-200, 560), bend=1, hand="cup", view="palm", prop=coin_prop(), ang=-10),
             "arm_f": dict(t=(-160, 880), bend=-1, hand="relax")},
    "rest": {"arm_n": dict(t=(180, 900), bend=1, hand="relax"), "arm_f": dict(t=(-170, 880), bend=-1, hand="relax")},
    "wheel": {"arm_n": dict(t=(-128, 400), bend=1, hand="grip", view="back", ang=-80),
              "arm_f": dict(t=(-150, 600), bend=-1, hand="grip", view="back", ang=-70)},
    "tap": {"arm_n": dict(t=(-160, -430), bend=1, hand="point", ang=-100),
            "arm_f": dict(t=(-150, 600), bend=-1, hand="grip", view="back", ang=-70)},
    "wave": {"arm_n": dict(t=(120, -520), bend=1, hand="open", view="palm", ang=-95),
             "arm_f": dict(t=(-120, 620), bend=-1, hand="cup", view="palm")},
    "point": {"arm_n": dict(t=(-520, 240), bend=1, hand="point", ang=-5), "arm_f": dict(t=(-170, 880), bend=-1, hand="relax")},
    "tea": {"arm_n": dict(t=(-140, 560), bend=1, hand="cup", view="palm", ang=-20),
            "arm_f": dict(t=(-200, 570), bend=-1, hand="cup", view="back", ang=-10)},
    "baby": {"arm_f": dict(t=(-110, 600), bend=-1, hand="cup", view="palm", ang=-20),
             "arm_n": dict(t=(-60, 640), bend=1, hand="relax", ang=-30)},
    "grip": {"arm_n": dict(t=(-60, -380), bend=1, hand="grip", view="palm", ang=-90),
             "arm_f": dict(t=(-170, 880), bend=-1, hand="relax")},
    "reach": {"arm_n": dict(t=(-560, 420), bend=1, hand="open", view="palm", ang=0),
              "arm_f": dict(t=(-170, 880), bend=-1, hand="relax")},
    "fold": {"arm_n": dict(t=(-60, 660), bend=1, hand="relax", ang=-30),
             "arm_f": dict(t=(-110, 640), bend=-1, hand="relax", ang=-20)},
    "draw": {"arm_n": dict(t=(-60, 640), bend=1, hand="pinch"), "arm_f": dict(t=(-300, 620), bend=-1, hand="relax")},
}

# -------------------------------------------------------------------------------- stock positions
CAB_K = dict(pos=(486, 790), s=0.80, facing=+1)          # Kishan standing behind the driver, facing the windscreen
CAB_T = dict(pos=(850, 1110), s=0.72, facing=+1)         # Tukaram at the wheel
ROAD_FIG = dict(pos=(560, 1000), s=0.62, facing=+1)      # a figure beside the milestone (waist-up, frame low)
HOME_PINU = dict(pos=(470, 860), s=0.62, facing=-1)      # Pinu at the table
HOME_K = dict(pos=(820, 640), s=0.64, facing=+1)         # Kishan standing by the cot
DEPOT_SHINDE = dict(pos=(500, 820), s=0.66, facing=-1)   # Shinde behind his desk
DEPOT_VISITOR = dict(pos=(900, 760), s=0.70, facing=+1)  # Kishan / Tukaram standing at the right


def at(stock, name, slot, ex="neutral", pose="rest", **kw):
    """actor at a stock position: at(CAB_K, 'kishan', 'c1', 'uneasy', 'cord')"""
    p = POSE[pose] if isinstance(pose, str) else pose
    return actor(name, slot, kw.pop("pos", stock["pos"]), kw.pop("s", stock["s"]), kw.pop("facing", stock["facing"]),
                 ex=ex, pose=p, **kw)


def aisle_seat(name, slot, side, row, place=0.5, ex="blank", pose="fold", **kw):
    """a passenger seated in the aisle set (row >= the shot's st['row']; put c2/c3 there, they sit behind nearer rows)"""
    (x, y), s = AIS.seat_pos(side, row, place)
    p = POSE[pose] if isinstance(pose, str) else pose
    return actor(name, slot, (x, y), s, -1 if x > 540 else +1, ex=ex, pose=p, **kw)


def aisle_stand(name, slot, X, Z, ex="neutral", pose="rest", facing=-1, **kw):
    """a figure standing in the aisle at depth Z metres (1.5 near .. 8 far); use slot c1 (drawn over the seats)"""
    (x, y), s = AIS.stand_pos(X, Z)
    p = POSE[pose] if isinstance(pose, str) else pose
    return actor(name, slot, (x, y), s, facing, ex=ex, pose=p, **kw)


def aisle_walk(name, slot, Z0, Z1, t0, t1, X=0.0, ex="neutral", pose="rest", facing=-1):
    """walking down the aisle toward camera from depth Z0 to Z1 between times t0 and t1 (glide; scale follows)"""
    class Walker(actor):
        def at_time(self, t, start, spec):
            from shotlib import when, ease
            a, b = when(t0, start), when(t1, start)
            u = ease((t - a) / max(b - a, 1e-6))
            Z = Z0 + (Z1 - Z0) * u
            (x, y), s = AIS.stand_pos(X, Z)
            y += 6 * s * np.sin(t * 2 * np.pi * 1.6)      # the step bob
            self.pos, self.s = (x, y), s
            return actor.at_time(self, t, start, spec)
    (x, y), s = AIS.stand_pos(X, Z0)
    p = POSE[pose] if isinstance(pose, str) else pose
    return Walker(name, slot, (x, y), s, facing, ex=ex, pose=p, breathe=0)


def baby(t, anchors):
    """extra=baby: a swaddled baby in the crook of the far arm (a pale cloth bundle, a tiny face)"""
    a = anchors.get("arm_f")
    if a is None:
        return ""
    x, y = a["wrist"]
    s = np.linalg.norm(np.subtract(anchors["eyes"], anchors["face"])) / 90.0
    s = max(s, 0.2)
    pts = [(x - 90 * s, y - 40 * s), (x - 20 * s, y - 90 * s), (x + 70 * s, y - 60 * s), (x + 80 * s, y + 10 * s),
           (x - 10 * s, y + 40 * s), (x - 100 * s, y + 10 * s)]
    o = [fill(pts, "#C8C0A8", seed=5050), fill(pts[:3] + [(x + 10 * s, y - 20 * s)], "#E2DCC8", seed=5051, op=0.8)]
    o.append(f'<ellipse cx="{f1(x - 30 * s)}" cy="{f1(y - 44 * s)}" rx="{f1(26 * s)}" ry="{f1(22 * s)}" fill="#9A8A74"/>')
    o.append(f'<path d="M{f1(x - 40 * s)},{f1(y - 36 * s)} q{f1(10 * s)},{f1(8 * s)} {f1(20 * s)},0" fill="none" '
             f'stroke="#2A1A12" stroke-width="{f1(3 * s)}"/>')
    o.append(outline(pts, w=3 * s, seed=5052))
    return "".join(o)


class BusOnGhat:
    """the bus climbing the ghat road (set 'ghat'): u from u0 to u1 over the shot. lit=False: dark windows."""
    slot = "fx"
    pos = (540, 960)

    def __init__(self, u0=0.1, u1=0.25, scale=0.6, lit=True):
        self.u0, self.u1, self.scale, self.lit = u0, u1, scale, lit

    def at_time(self, t, start, spec):
        self._dur = getattr(self, "_dur", 3.0)
        u = self.u0 + (self.u1 - self.u0) * min(max((t - start) / 4.0, 0), 1.5) / 1.5
        b, g = GH.bus_on_road(u, self.scale, lit=self.lit)
        return {"fx": b, "glow": g}


class BusFront:
    """the bus head-on (road set): grows from s0 to s1 (approaching) over seconds `dur` from the shot start."""
    slot = "c2"
    pos = (540, 1000)

    def __init__(self, x=540, y=1150, s0=0.4, s1=1.4, dur=3.0, lit=True, board="GHATMALI", y1=None):
        self.x, self.y, self.s0, self.s1, self.dur, self.lit, self.board = x, y, s0, s1, dur, lit, board
        self.y1 = y if y1 is None else y1

    def at_time(self, t, start, spec):
        from shotlib import ease
        u = ease(min(max((t - start) / self.dur, 0), 1))
        s = self.s0 + (self.s1 - self.s0) * u
        y = self.y + (self.y1 - self.y) * u
        b, g = GH.bus_front(self.x, y, s, lit=self.lit, board=self.board)
        return {"c2": b, "glow": g}


class Prop:
    """any SVG function of (t, lt) in a dyn slot (default 'fx'), e.g. clock hands, a falling ticket"""

    def __init__(self, fn, slot="fx"):
        self.fn, self.slot, self.pos = fn, slot, (540, 960)

    def at_time(self, t, start, spec):
        return {self.slot: self.fn(t, t - start)}


class Hand:
    """a big hand coming in from the bottom of an insert (palm up holding the coin, or pinching a ticket)."""

    def __init__(self, who="kishan", wrist=(700, 1500), ang=-110, pose="cup", view="palm", s=3.2, prop=None, slot="c1h",
                 skin=None, wet=False):
        self.who, self.wrist, self.ang, self.pose_, self.view, self.s, self.prop = who, wrist, ang, pose, view, s, prop
        self.slot, self.pos, self.skin, self.wet = slot, wrist, skin, wet

    def at_time(self, t, start, spec):
        import body as B
        from cast import CAST
        from shotlib import key
        import sets as SETS
        skin = self.skin or CAST[self.who]["skin"]
        wr = key(self.wrist, t, start)
        L = SETS.L_for(spec, wr)
        a = np.radians(key(self.ang, t, start))
        # the forearm comes in from the frame edge
        arm_end = (wr[0] - np.cos(a) * 900, wr[1] - np.sin(a) * 900)
        from kit import line
        from palette import KHAKI
        fore = B.rod(arm_end, wr, 70 * self.s / 3.2, 58 * self.s / 3.2, skin, 5090) if hasattr(B, "rod") else ""
        hsvg, tips, P = B.hand(wr, a, key(self.pose_, t, start), self.s, skin, L, side=1, view=self.view, seed=5100,
                               prop=self.prop)
        return {self.slot: fore + hsvg}


# -------------------------------------------------------------------------------- cameras
CAM = {
    "wide": (1.0, 540, 960),
    # cab
    "cab_wide": (1.0, 540, 960), "cab_two": (1.12, 640, 900), "cab_k": (1.75, 470, 820), "cab_k_tight": (2.2, 470, 800),
    "cab_t": (1.8, 830, 1060), "cab_t_tight": (2.3, 820, 1040), "cab_rule": (2.1, 860, 330),
    "cab_window": (1.7, 870, 720), "cab_clock": (2.6, 940, 1120), "cab_mirror": (2.6, 520, 200),
    "cab_hands": (1.9, 560, 1300),
    # aisle
    "aisle_wide": (1.0, 540, 960), "aisle_mid": (1.4, 540, 900), "aisle_back": (2.0, 540, 820),
    # road
    "road_wide": (1.0, 540, 960), "road_stone": (1.9, 700, 1150), "road_gap": (1.6, 760, 1050), "road_fig": (1.5, 580, 1000),
    # ghat
    "ghat_wide": (1.0, 540, 960), "ghat_top": (1.6, 620, 1000),
    # home / depot
    "home_wide": (1.0, 540, 960), "home_table": (1.5, 480, 1000), "home_pinu": (1.9, 460, 860), "home_door": (1.6, 260, 1200),
    "home_k": (1.8, 800, 680), "home_cot": (1.7, 850, 1150),
    "depot_wide": (1.0, 540, 960), "depot_shinde": (1.8, 500, 860), "depot_visitor": (1.8, 880, 800),
    "depot_drawer": (2.0, 740, 1460), "depot_window": (1.8, 290, 700),
    # inserts
    "ins": (1.0, 540, 960), "ins_close": (1.5, 540, 900), "ins_tight": (2.1, 540, 900),
}


def push(name, amt=0.12, dx=0.0, dy=0.0):
    """slow push-in from a preset"""
    z, x, y = CAM[name] if isinstance(name, str) else name
    return move((z, x, y), (z * (1 + amt), x + dx, y + dy))


def pull(name, amt=0.12):
    z, x, y = CAM[name] if isinstance(name, str) else name
    return move((z * (1 + amt), x, y), (z, x, y))


def drift(name, dx=30, dy=0, dz=0.03):
    z, x, y = CAM[name] if isinstance(name, str) else name
    return move((z, x, y), (z * (1 + dz), x + dx, y + dy))


def still(name):
    return hold(CAM[name] if isinstance(name, str) else name)
