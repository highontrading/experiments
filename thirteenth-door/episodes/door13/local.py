"""Door 13 ("The Thirteenth Door") - episode-specific drawings.

handle_hands(t, press)   close-up: forty hands (living and ghost) closing on one brass handle
flames(t, ...)           animated tongues of fire; embers(), smoke()
burning_house(t, burn)   the farmhouse at the end of Crowe Lane on fire
night_field(t, fire)     the fields at night, lit orange from the fire behind
wall_split(p, ...)       a wall tearing open; debris(t, t0, ...) falling plaster
slam_door(p)             a door swinging shut (p = 0 open .. 1 shut), seen square-on
tally_wall(n)            room six: Dad's tally marks scratched all over the panelling
bare_room(t)             the empty room behind door thirteen
morning_road(t)          dawn over the fields, the dirt road, smoke on the horizon
car_cabin(t)             inside the car from the back seat; rear_mirror(inner) the mirror with a reflection
cottage_night(t)         old June's one-storey house at night
old_bedroom(t)           old June's bedroom; wall_door(p) a door pushing out of her wallpaper
artefact(kind, t)        the series' storytelling devices, for the EVERYTHING AT ONCE flashes
"""
import os
import sys
import importlib.util
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import chars as C
import detail as D
import props as P
import sets2 as S2

_spec = importlib.util.spec_from_file_location("door12_local", os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                                                            "..", "door12", "local.py"))
L12 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(L12)

FIRE = ("#7E2A20", "#C98A2E", "#EDB65C", "#FFE7A8")


# =========================================================================== forty hands on one handle
@lru_cache(None)
def _handle_plate():
    o = [D.rect(-900, -900, 1980, 2900, "#24180F")]
    for k in range(14):   # big wood grain of door thirteen, seen very close
        x = -100 + k * 95
        o.append(ink([(x, -400), (x + 30, 600), (x - 10, 1600), (x + 20, 2600)], w=3, seed=9300 + k, color="#120C08"))
    o.append(shape([(640, 520), (900, 516), (910, 1240), (630, 1244)], OCHRE, seed=9310, w=6, shade=0.22, hi=0.2,
                   hi_col="#EDB65C", smooth=False))
    o.append(g(shape(P.keyhole_shape(2.2), "#0A0604", seed=9311, w=4, shade=0, hi=0, smooth=False), 770, 1080))
    for y in (570, 1190):
        o.append(shape(ellipse_pts(770, y, 16, 16, n=10), "#946222", seed=9312 + y, w=3, shade=0.3, hi=0.3))
    o.append(P.text("13", 300, 380, 200, "#0A0604", family="Liberation Serif", weight=700))
    return "".join(o)


def handle_lever(turn=0.0):
    """a heavy brass lever handle, pivot at origin, pointing left; turn = degrees pressed down"""
    o = [shape(ellipse_pts(0, 0, 100, 100, n=16), OCHRE, seed=9320, w=6, shade=0.25, hi=0.3, hi_col="#FFE7A8")]
    o.append(shape([(-40, -50), (-820, -64), (-880, -20), (-860, 50), (-40, 50)], OCHRE, seed=9321, w=7, shade=0.3,
                   hi=0.22, hi_col="#FFE7A8", smooth=False))
    o.append(shape(ellipse_pts(0, 0, 34, 34, n=10), "#946222", seed=9322, w=3, shade=0.2, hi=0.3))
    return g("".join(o), 0, 0, -turn)


# (where the arm comes in from, sleeve colour, ghost?) - living hands first so they sit on top
HANDS = [
    ((-200, 1500), PAPER, False), ((-200, 300), "#E8DCC0", False), ((200, 1700), BRICK, False),
    ((1300, 1500), "#DCCFAE", False), ((500, -200), "#8C8167", True), ((1300, 200), "#BFAF8E", True),
    ((-200, 900), "#BFAF8E", True), ((900, 1800), "#C9BD9C", True), ((100, -200), "#B9AD8E", True),
    ((1300, 1150), "#D6C9A6", True), ((-200, 1150), "#B5A886", True), ((700, -200), "#CFC2A0", True),
    ((-100, -100), "#B3A486", True), ((1300, 500), "#DED2B2", True), ((400, 1800), "#BFAF8E", True),
    ((-200, 600), "#C9BD9C", True),
]


def handle_hands(t, n=16, press=0.0, px=820, py=880):
    """forty hands on one handle (we see sixteen up close; the rest crowd behind as ghost hands).
    n = how many hands have arrived; press = 0..1 the handle going down."""
    o = [_handle_plate()]
    turn = 22 * press
    ang = np.radians(-turn)
    grips = [(px + np.cos(ang) * -d, py + np.sin(ang) * -d) for d in np.linspace(180, 800, 8)]
    arms, hands = [], []
    for k, ((ax, ay), col, ghost) in enumerate(HANDS[:n]):
        gx, gy = grips[(k * 3) % 8]
        above = (ay < gy)
        gy += -58 if above else 58
        arrive = ease_(min(1.0, max(0.0, (t - k * 0.08) / 0.4)))
        hx, hy = ax + (gx - ax) * (0.55 + 0.45 * arrive), ay + (gy - ay) * (0.55 + 0.45 * arrive)
        dx, dy = hx - ax, hy - ay
        rot = np.degrees(np.arctan2(dy, dx)) - 90
        fill = "#EDD1B1" if ghost else SKIN
        arm = C.tube((ax, ay), (hx - dx * 0.06, hy - dy * 0.06), 110, 84, col, 9400 + k, bend=6)
        cuff = g(shape([(-46, -20), (46, -20), (42, 16), (-42, 16)], col, seed=9430 + k, w=3, shade=0.2, hi=0.1),
                 hx - dx * 0.1, hy - dy * 0.1, rot)
        hand = g(C.mitten(9450 + k, fill=fill), hx, hy, rot, 3.0)
        op = 0.55 if ghost else 1.0
        arms.append(f'<g opacity="{op}">{arm}{cuff}</g>')
        hands.append(f'<g opacity="{min(1, op + 0.15)}">{hand}</g>')
    o += arms[::-1]
    o.append(g(handle_lever(turn), px, py))
    o += hands[::-1]
    return "".join(o)


def ease_(p):
    return p * p * (3 - 2 * p)


# =========================================================================== fire
def flame(t, h, w, seed):
    """one tongue of fire, base at origin, licking upward"""
    rng = np.random.default_rng(seed)
    ph = rng.uniform(0, 6)
    sway = 0.25 * np.sin(t * 7 + ph) + 0.12 * np.sin(t * 13 + ph * 2)
    hh = h * (1 + 0.18 * np.sin(t * 11 + ph) + 0.1 * np.sin(t * 23 + ph))
    o = []
    for k, (col, sc) in enumerate(zip(FIRE, (1.0, 0.78, 0.55, 0.32))):
        tip = (sway * w * 2.2 * sc, -hh * sc)
        pts = [(-w * sc, 0), (-w * 0.9 * sc + sway * w * 0.5, -hh * 0.35 * sc), (tip[0] * 0.6 - w * 0.2 * sc, -hh * 0.7 * sc),
               tip, (tip[0] * 0.6 + w * 0.3 * sc, -hh * 0.62 * sc), (w * 0.9 * sc + sway * w * 0.4, -hh * 0.3 * sc), (w * sc, 0)]
        o.append(shape(pts, col, seed=seed * 7 + k, w=3 if k == 0 else 0, outline=(k == 0), shade=0, hi=0))
    return "".join(o)


def flames(t, x0, x1, y, h=220, n=7, seed=0, scale=1.0):
    """a row of flames along y between x0 and x1"""
    o = []
    for k in range(n):
        x = x0 + (x1 - x0) * (k + 0.5) / n
        hk = h * (0.6 + 0.4 * abs(np.sin(k * 2.7 + seed)))
        o.append(g(flame(t, hk, h * 0.28, seed * 31 + k), x, y, 0, scale))
    return "".join(o)


def embers(t, x, y, w=600, h=900, n=30, seed=0):
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        sp = rng.uniform(80, 200)
        ph = rng.uniform(0, 1)
        u = (t * sp / h + ph) % 1.0
        ex = x + rng.uniform(-w / 2, w / 2) + 40 * np.sin(t * 2 + k)
        ey = y - u * h
        o.append(dot(ex, ey, rng.uniform(2, 4.5) * (1 - u * 0.6), ("#FFE7A8", "#EDB65C", "#C98A2E")[k % 3]))
    return "".join(o)


def smoke(t, x, y, n=6, seed=0, op=0.5, spread=1.0):
    o = []
    for k in range(n):
        u = ((t * 0.12 + k / n) % 1.0)
        r = (90 + 260 * u) * spread
        sx = x + (120 * u + 40 * np.sin(t * 0.7 + k)) * spread
        sy = y - 900 * u * spread
        o.append(shape(ellipse_pts(sx, sy, r, r * 0.7, n=14, lump=0.25, seed=seed + k), "#1E1A16", seed=seed + k, w=0,
                       outline=False, shade=0, hi=0).replace('fill="#1E1A16"',
                                                             f'fill="#1E1A16" fill-opacity="{op * (1 - u):.2f}"', 1))
    return "".join(o)


def burning_house(t, burn=1.0):
    """S2.farmhouse_detailed with fire in every window and through the roof. Origin = ground centre (as the house)."""
    o = [S2.farmhouse_detailed()]
    o.append(D.poly([(-320, 0), (-312, -540), (316, -556), (326, 0)], "#2A1D14", 0.35 * burn))      # scorching
    for k, (x, y) in enumerate(((-190, -410), (190, -420), (-190, -170), (190, -180), (0, -655))):
        o.append(D.poly([(x - 56, y - 74), (x + 56, y - 76), (x + 56, y + 74), (x - 56, y + 76)],
                        "#EDB65C" if k % 2 else "#C98A2E", 0.95))
        o.append(flames(t, x - 60, x + 60, y - 70, 120 * burn, 3, seed=40 + k))
    if burn > 0.3:
        o.append(flames(t, -340, 340, -560, 380 * burn, 9, seed=7))      # through the roof
        o.append(flames(t, -360, 360, -230, 160 * burn, 8, seed=8))      # along the porch roof
    o.append(flames(t, -300, 300, 0, 140 * burn, 7, seed=9))
    return "".join(o)


@lru_cache(None)
def _field_static():
    o = [D.rect(-900, -900, 1980, 2900, "#1F2C27")]
    o.append(D.poly([(-900, 300), (1980, 200), (1980, 1150), (-900, 1150)], "#5A1E12", 0.55))      # sky lit by fire
    o.append(D.poly([(-900, 700), (1980, 640), (1980, 1150), (-900, 1150)], "#A8473A", 0.35))
    rng = np.random.default_rng(13)
    for k in range(30):
        o.append(dot(rng.uniform(-900, 1980), rng.uniform(-800, 300), rng.uniform(1, 2.4), PAPER))
    o.append(D.poly([(-900, 1150), (1980, 1120), (1980, 2900), (-900, 2900)], "#2A2214"))
    o.append(D.poly([(-900, 1250), (1980, 1230), (1980, 2900), (-900, 2900)], "#1A1410"))
    for k in range(60):   # stubble rows catching the orange light
        x = rng.uniform(-900, 1980)
        y = rng.uniform(1180, 2400)
        hh = 10 + (y - 1150) * 0.05
        o.append(ink([(x, y), (x + 3, y - hh)], w=2 + (y - 1150) / 400, seed=9500 + k, color="#946222"))
    o.append(g(S2.windmill_broken(), -120, 1160, 0, 0.6))
    return "".join(o)


def night_field(t, house_x=540, house_y=1150, house_s=0.55, burn=1.0):
    o = [_field_static()]
    o.append(smoke(t, house_x, house_y - 520 * house_s, 7, seed=60, op=0.6, spread=house_s * 1.6))
    o.append(g(burning_house(t, burn), house_x, house_y, 0, house_s))
    o.append(embers(t, house_x, house_y - 300 * house_s, 900 * house_s, 1400 * house_s, 34, seed=61))
    return "".join(o)


# =========================================================================== the house screams
def wall_split(p, x, y, L=900, seed=0, light="#71906A"):
    """a crack tearing open from (x, y) downward. p = 0..1 opening. Light pours from inside the wall."""
    rng = np.random.default_rng(seed)
    pts = [(x, y)]
    a = np.pi / 2
    for k in range(int(L / 40)):
        a += rng.uniform(-0.45, 0.45)
        a = np.clip(a, 0.9, 2.2)
        pts.append((pts[-1][0] + np.cos(a) * 40, pts[-1][1] + np.sin(a) * 40))
    n = max(2, int(len(pts) * min(1, p * 1.4)))
    pts = pts[:n]
    wd = 6 + 46 * p
    left = [(px - wd * (0.3 + 0.7 * np.sin(np.pi * i / max(1, n - 1))), py) for i, (px, py) in enumerate(pts)]
    right = [(px + wd * (0.3 + 0.7 * np.sin(np.pi * i / max(1, n - 1))) * 0.8, py) for i, (px, py) in enumerate(pts)]
    poly = left + right[::-1]
    o = [D.poly(poly, "#0A0604")]
    inner = [(px - wd * 0.25, py) for px, py in pts] + [(px + wd * 0.2, py) for px, py in pts[::-1]]
    o.append(D.poly(inner, light, 0.85))
    o.append(ink(left, w=3, seed=seed + 1, color="#2A1D14") + ink(right, w=3, seed=seed + 2, color="#2A1D14"))
    for k in range(0, n, 3):   # little side cracks
        px, py = pts[k]
        s = 1 if k % 2 else -1
        o.append(D.thin([(px, py), (px + s * 40, py + 18), (px + s * 70, py + 10)], 2, "#2A1D14", seed + 10 + k))
    return "".join(o)


def debris(t, t0, x, y, n=12, seed=0, fall=1400):
    """plaster and splinters falling from (x, y) from time t0"""
    if t < t0:
        return ""
    rng = np.random.default_rng(seed)
    o = []
    for k in range(n):
        dt = t - t0 - rng.uniform(0, 0.5)
        if dt <= 0:
            continue
        px = x + rng.uniform(-260, 260) + rng.uniform(-60, 60) * dt
        py = y + 0.5 * 2200 * dt * dt
        if py > y + fall:
            continue
        sz = rng.uniform(10, 34)
        rot = rng.uniform(0, 360) + dt * 300
        col = ("#C4B691", "#A99B76", "#4A3526", "#DED2B2")[k % 4]
        o.append(g(shape([(-sz, -sz * 0.5), (sz * 0.8, -sz * 0.7), (sz, sz * 0.4), (-sz * 0.6, sz * 0.6)], col,
                         seed=seed + k, w=2, shade=0.2, hi=0.1, smooth=False), px, py, rot))
    return "".join(o)


def slam_door(p, seed=0):
    """a door in its frame swinging shut toward us (p=0 wide open, p=1 shut). Origin = bottom centre of the frame."""
    o = [g(P.door_frame(), 0, 0)]
    o.append(D.poly([(-180, 0), (-180, -790), (180, -790), (180, 0)], "#0A0604"))          # dark beyond
    ang = (1 - p) * 80
    sx = np.cos(np.radians(ang))
    o.append(g(g(P.the_door(stain=(seed % 2 == 0)), 180, 0), -180, 0, 0, sx, 1.0))
    if p > 0.96:
        o.append(D.poly([(-240, -860), (240, -860), (240, -880), (-240, -880)], "#C9BD9C", 0.6))
    return "".join(o)


# =========================================================================== rooms behind the doors
@lru_cache(None)
def small_room(seed=0, paper=True):
    """a cramped room behind one of the doors (walls, panelling, floor). Frame 1080 wide, floor at 1450."""
    o = [D.cornice(240)]
    o.append(D.wallpaper(-900, 240, 1980, 1100, seed=seed + 20) if paper else
             D.rect(-900, 240, 1980, 1100, "#A99B76") + D.age_wall(-900, 240, 1980, 1100, seed + 20))
    o.append(D.cobweb(-20, 240, 200, "tl", seed + 5))
    o.append(D.cobweb(1100, 240, 170, "tr", seed + 6))
    o.append(D.wainscot(1100, 350, seed=seed))
    o.append(D.floor(1450, 2300, 540, seed=seed + 3))
    return "".join(o)


@lru_cache(None)
def tally_wall(n=60):
    """room six: tally marks in white chalk scratched across the wainscot and wallpaper. World coords."""
    o = []
    rng = np.random.default_rng(66)
    k = 0
    for row in range(9):
        y = 380 + row * 120
        x = -80 + (row % 2) * 30
        while x < 1150 and k < n:
            for j in range(4):
                o.append(D.thin([(x + j * 16, y), (x + j * 16 + rng.uniform(-3, 3), y + 70)], 3, "#F7EFDC", 9600 + k * 5 + j))
            o.append(D.thin([(x - 8, y + 50), (x + 62, y + 20)], 3, "#F7EFDC", 9600 + k * 5 + 4))
            x += 100
            k += 1
    return "".join(o)


@lru_cache(None)
def bare_room():
    """behind door thirteen: just a room. Bare boards, bare plaster, one square of pale light."""
    o = [D.rect(-900, -900, 1980, 1300, "#B9AD8E")]
    o.append(D.age_wall(-900, 0, 1980, 1300, 131))
    o.append(D.floor(1300, 2600, 540, seed=13))
    o.append(D.poly([(240, 1360), (840, 1360), (1040, 1900), (40, 1900)], "#F7EFDC", 0.2))      # the light from the door
    return "".join(o)


# =========================================================================== morning, the car
@lru_cache(None)
def _morning_static(horizon=1150):
    o = [D.rect(-900, -900, 1980, horizon, "#C9D2C0")]
    o.append(D.poly([(-900, horizon - 380), (1980, horizon - 420), (1980, horizon), (-900, horizon)], "#DCCFAE"))
    o.append(D.poly([(-900, horizon - 170), (1980, horizon - 200), (1980, horizon), (-900, horizon)], "#EDD1B1"))
    o.append(shape(ellipse_pts(1500, horizon - 60, 90, 90, n=16), "#FFE7A8", seed=9700, w=3, shade=0, hi=0))
    o.append(D.poly([(-900, horizon), (1980, horizon - 20), (1980, 2900), (-900, 2900)], "#8C7F60"))
    o.append(D.poly([(-900, horizon + 80), (1980, horizon + 50), (1980, 2900), (-900, 2900)], "#6E654E"))
    rng = np.random.default_rng(97)
    for k in range(80):
        x, y = rng.uniform(-900, 1980), rng.uniform(horizon + 20, 2400)
        hh = 8 + (y - horizon) * 0.06
        o.append(ink([(x, y), (x + 2, y - hh)], w=1.6 + (y - horizon) / 500, seed=9710 + k, color="#5A4F3C"))
    for k in range(9):   # fence posts along the road
        x = -400 + k * 260
        o.append(shape([(x - 8, horizon + 30), (x - 6, horizon - 60), (x + 6, horizon - 64), (x + 8, horizon + 30)],
                       "#3A3020", seed=9790 + k, w=2.4, shade=0.1, hi=0.1, smooth=False))
    o.append(ink([(-900, horizon - 30), (1980, horizon - 46)], w=2, seed=9799, color="#3A3020"))
    return "".join(o)


def morning_road(t, horizon=1150, road=True):
    o = [_morning_static(horizon)]
    if road:
        o.append(D.poly([(420, horizon), (580, horizon), (1100, 2900), (-100, 2900)], "#8C7F66"))
        o.append(D.poly([(470, horizon), (530, horizon), (700, 2900), (300, 2900)], "#A99B76", 0.6))
        for k in range(8):
            y = horizon + 60 + k * 200
            o.append(D.thin([(500 - (y - horizon) * 0.2, y), (510 - (y - horizon) * 0.2, y + 40)], 2, "#8C7F60", 9800 + k))
    # the last of the smoke, far away where the house was
    o.append(smoke(t, 120, horizon - 10, 5, seed=98, op=0.35, spread=0.6))
    for k in range(3):
        a = t * 0.6 + k * 2
        o.append(g(P.crow(t, k), 200 + np.cos(a) * 140, horizon - 500 + np.sin(a) * 40, 0, 0.5))
    return "".join(o)


@lru_cache(None)
def _cabin_static():
    """inside the car from the back seat: windscreen, dash, wheel, the backs of the front seats. World coords."""
    o = []
    frame = [(-900, -900), (1980, -900), (1980, 2900), (-900, 2900)]
    win = [(70, 360), (1010, 360), (1060, 900), (20, 900)]
    path = "M" + " ".join(f"{x},{y}" for x, y in frame) + "Z M" + " ".join(f"{x},{y}" for x, y in win) + "Z"
    o.append(f'<path d="{path}" fill="#2B2F2A" fill-rule="evenodd"/>')                    # roof lining and pillars
    o.append(D.poly([(-900, -900), (1980, -900), (1980, 300), (-900, 300)], "#3A3028"))    # headliner
    for k in range(9):
        o.append(D.thin([(-900, 120 + k * 22), (1980, 110 + k * 22)], 1.2, "#2A2418", 9850 + k))
    o.append(ink(win + [win[0]], w=8, seed=9860, color="#14110D"))
    o.append(shape([(-100, 900), (1180, 900), (1260, 1100), (-180, 1100)], "#3B2A1E", seed=9861, w=5, shade=0.2,
                   hi=0.15, hi_col=D.WOOD_HI, smooth=False))                               # dashboard
    for k, x in enumerate((420, 560, 700)):
        o.append(shape(ellipse_pts(x, 990, 40, 40, n=12), "#C9BD9C", seed=9862 + k, w=3, shade=0.2, hi=0.2))
        o.append(D.thin([(x, 990), (x + 20, 965)], 2.4, BRICK, 9866 + k))
    return "".join(o)


def car_cabin(t, bump=0.0):
    """the windscreen shows the morning road sliding away. bump shakes the cabin."""
    o = []
    clip = '<clipPath id="wscreen"><path d="M70,360 L1010,360 L1060,900 L20,900Z"/></clipPath>'
    road = morning_road(t, horizon=660)
    posts = "".join(D.thin([(x, 640), (x, 700)], 5, "#3A3020", 9840 + k)
                    for k, x in enumerate(((t * 260 + k * 300) % 1500 - 200 for k in range(5))))
    o.append(clip + f'<g clip-path="url(#wscreen)">{road}{posts}</g>')
    o.append(g(_cabin_static(), 0, bump * np.sin(t * 31) * 4))
    return "".join(o)


def steering_wheel():
    o = [shape(ellipse_pts(0, 0, 190, 150, n=20), "#14110D", seed=9870, w=5, shade=0.1, hi=0.1)]
    o.append(shape(ellipse_pts(0, 0, 160, 120, n=20), "#3A3028", seed=9871, w=3, shade=0.1, hi=0.0))
    o.append(D.thin([(-160, 0), (160, 0)], 10, "#14110D", 9872) + D.thin([(0, 0), (0, 120)], 10, "#14110D", 9873))
    o.append(shape(ellipse_pts(0, 0, 34, 30, n=10), OCHRE, seed=9874, w=3, shade=0.2, hi=0.3))
    return "".join(o)


def rear_mirror(inner="", glint=0.0, cid="rmirror"):
    """the rear-view mirror (origin = its centre, 360x130). `inner` is drawn in mirror space (0,0 = centre)."""
    o = [D.thin([(0, -65), (0, -200)], 14, "#14110D", 9880)]
    o.append(shape([(-200, -78), (200, -78), (206, 78), (-206, 78)], "#14110D", seed=9881, w=4, shade=0.1, hi=0.1))
    clip = f'<clipPath id="{cid}"><path d="M-182,-62 L182,-62 L186,62 L-186,62Z"/></clipPath>'
    o.append(clip + f'<g clip-path="url(#{cid})">' + D.rect(-200, -80, 200, 80, "#9FB0A0") + inner +
             D.poly([(-182, -62), (-60, -62), (-140, 62), (-186, 62)], "#F7EFDC", 0.12 + 0.3 * glint) + "</g>")
    return "".join(o)


# =========================================================================== old June's house
@lru_cache(None)
def cottage():
    """a one-storey clapboard cottage, no stairs, one lit window. Origin = ground centre."""
    o = [shape([(-420, 0), (-416, -330), (420, -336), (424, 0)], "#B3A687", seed=9900, w=6, shade=0.16, hi=0.06,
               shade_col="#867B60", smooth=False)]
    for k in range(8):
        y = -30 - k * 40
        o.append(D.thin([(-418, y), (422, y - 4)], 2, "#6E654E", 9901 + k))
    o.append(shape([(-470, -310), (0, -540), (470, -316)], "#2A2018", seed=9910, w=6, shade=0.1, hi=0.05, smooth=False))
    for k in range(5):
        v = (k + 1) / 6
        o.append(D.thin([(-470 + 470 * v, -310 - 230 * v), (470 - 470 * v, -316 - 224 * v)], 1.6, "#4A3B2C", 9911 + k))
    for k, (x, lit) in enumerate(((-250, False), (250, True))):
        o.append(shape([(x - 70, -260), (x + 70, -260), (x + 70, -110), (x - 70, -110)], "#EDB65C" if lit else "#16130F",
                       seed=9920 + k, w=4, shade=0.15, hi=0.3 if lit else 0, hi_col="#FFE7A8", smooth=False))
        o.append(D.thin([(x, -260), (x, -110)], 4, "#2A2018", 9922 + k) + D.thin([(x - 70, -185), (x + 70, -185)], 4,
                                                                                    "#2A2018", 9924 + k))
    o.append(shape([(-45, 0), (-45, -220), (45, -222), (45, 0)], "#3D4A3A", seed=9930, w=4, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(dot(28, -110, 5, OCHRE))
    o.append(shape([(-80, 0), (80, 0), (86, 14), (-86, 14)], "#6E654E", seed=9931, w=2.4, shade=0.2, hi=0.1,
                   smooth=False))   # one flat stone step: no stairs
    o.append(shape([(260, -340), (260, -470), (320, -470), (320, -350)], BRICK, seed=9932, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    return "".join(o)


def cottage_night(t, horizon=1380):
    o = [D.rect(-900, -900, 1980, horizon, "#1F2C27")]
    o.append(D.poly([(-900, horizon - 300), (1980, horizon - 360), (1980, horizon), (-900, horizon)], "#2B3A30"))
    rng = np.random.default_rng(31)
    for k in range(50):
        o.append(dot(rng.uniform(-900, 1980), rng.uniform(-800, horizon - 400), rng.uniform(1, 2.6), PAPER))
    o.append(shape(ellipse_pts(860, 300, 70, 70, n=16), PAPER, seed=9940, w=3, shade=0.12, hi=0.1))
    o.append(D.poly([(-900, horizon), (1980, horizon - 10), (1980, 2900), (-900, 2900)], "#2A2214"))
    o.append(g(cottage(), 540, horizon + 20, 0, 1.0))
    o.append(g(S2._dead_tree(), 60, horizon + 40, 0, 0.9))
    for k in range(3):   # mist
        x = ((k * 800 + t * 30) % 2600) - 900
        o.append(shape(ellipse_pts(x, horizon + 60 + k * 50, 420, 34, n=14, lump=0.2, seed=k), PAPER, seed=9950 + k, w=0,
                       outline=False, shade=0, hi=0).replace(f'fill="{PAPER}"', f'fill="{PAPER}" fill-opacity="0.1"', 1))
    return "".join(o)


@lru_cache(None)
def old_bedroom_static():
    o = [D.cornice(220), D.wallpaper(-900, 220, 1980, 1150, seed=41)]
    o.append(D.wainscot(1150, 300, seed=4))
    o.append(D.floor(1450, 2400, 540, seed=44))
    o.append(g(D.frame_cluster(), 860, 520, 0, 0.6))
    o.append(g(D.curtained_window(260, 400, night=True, seed=3), 170, 900, 0, 0.9))
    return "".join(o)


def old_bedroom(t):
    return old_bedroom_static()


def wall_door(p, t=0.0, seed=0):
    """a door forming under the wallpaper: the outline pushes out, nail heads pop through, a keyhole glints.
    p = 0..1. Origin = bottom centre (360 x 780)."""
    if p <= 0:
        return ""
    o = []
    W, H = 360, 780
    sh = min(1, p * 1.6)
    o.append(D.poly([(-W / 2, 0), (-W / 2, -H), (W / 2, -H), (W / 2, 0)], "#A99B76", 0.45 * sh))
    b = 14 * sh   # the wallpaper bulges: lit bevel top/left, hard shadow bottom/right
    o.append(D.poly([(-W / 2, 0), (-W / 2, -H), (W / 2, -H), (W / 2 - b, -H + b), (-W / 2 + b, -H + b), (-W / 2 + b, 0)],
                    "#DED2B2", 0.8 * sh))
    o.append(D.poly([(W / 2, -H), (W / 2, 0), (-W / 2 + b, 0), (-W / 2 + b, -b), (W / 2 - b, -b), (W / 2 - b, -H + b)],
                    "#867B60", 0.9 * sh))
    for k, (a, c) in enumerate((((-W / 2, 0), (-W / 2, -H)), ((-W / 2, -H), (W / 2, -H)), ((W / 2, -H), (W / 2, 0)))):
        o.append(D.thin([a, c], 3 + 4 * sh, "#2A1D14", 9960 + seed + k))
    if p > 0.4:
        rng = np.random.default_rng(99)
        for k in range(int((p - 0.4) * 30)):
            side = k % 3
            if side == 0:
                x, y = -W / 2, -H + rng.uniform(0, H)
            elif side == 1:
                x, y = W / 2, -H + rng.uniform(0, H)
            else:
                x, y = rng.uniform(-W / 2, W / 2), -H
            o.append(dot(x, y, 4, "#8C8167") + dot(x - 1, y - 1, 1.5, "#F7EFDC"))
            o.append(D.crack(x, y, 50, 9970 + k))
    if p > 0.7:
        o.append(g(shape(P.keyhole_shape(0.8), "#0A0604", seed=9990, w=2, shade=0, hi=0, smooth=False), 130, -378))
        o.append(P.glow(130, -380, 40, "#EDB65C", 0.3 * (p - 0.7) / 0.3))
    return "".join(o)


# =========================================================================== EVERYTHING AT ONCE: the devices
def _card(w, h, col, seed):
    return shape([(-w / 2, -h / 2), (w / 2, -h / 2 - 6), (w / 2 + 4, h / 2), (-w / 2 - 2, h / 2 + 4)], col, seed=seed, w=5,
                 shade=0.06, hi=0.03, smooth=False)


@lru_cache(None)
def artefact(kind):
    """one of the twelve episodes' storytelling devices, ~700 x 900, origin = centre"""
    o = []
    T = P.text
    if kind == "diary":
        o.append(g(P.diary_spread((("Every night at", -250, -250, 46, -2, "#2E2018"), ("three a.m.", -250, -180, 46, -2, "#2E2018"),
                                    ("one more door", -250, -60, 52, -3, BRICK)),
                                   (("Do NOT", 250, -250, 56, 2, BRICK), ("open it.", 250, -170, 50, 1, "#2E2018"),
                                    ("- J.", 300, -40, 44, 0, "#2E2018"))), 0, 0, -4, 0.72))
    elif kind == "blueprint":
        o.append(_card(720, 900, "#3D4A3A", 9001))
        for k in range(16):
            o.append(D.thin([(-340 + k * 45, -440), (-340 + k * 45, 440)], 0.8, "#6E8A6A", 9010 + k, op=0.6))
        for k in range(20):
            o.append(D.thin([(-350, -430 + k * 45), (350, -430 + k * 45)], 0.8, "#6E8A6A", 9030 + k, op=0.6))
        for k in range(13):
            r, c = divmod(k, 3)
            x, y = -250 + c * 170, -330 + r * 150
            o.append(ink([(x - 70, y - 60), (x + 70, y - 60), (x + 70, y + 60), (x - 70, y + 60), (x - 70, y - 60)], w=3,
                         seed=9050 + k, color="#E8DCC0", taper=(0.05, 0.05)))
            o.append(T(str(k + 1), x, y + 14, 36, "#C0392B" if k == 12 else "#E8DCC0", family="Liberation Serif", weight=700))
        o.append(T("HOLLIS - FLOOR PLAN", 0, 400, 34, "#E8DCC0", family="Liberation Serif", weight=700, spacing=3))
    elif kind == "clipping":
        o.append(_card(640, 880, "#D6C9A6", 9101))
        o.append(T("CROWE LANE", 0, -340, 64, "#1E1510", family="Liberation Serif", weight=700))
        o.append(T("FAMILY VANISHES", 0, -270, 54, "#1E1510", family="Liberation Serif", weight=700))
        o.append(shape([(-240, -220), (240, -220), (240, 60), (-240, 60)], "#8C7F66", seed=9102, w=3, shade=0.1, hi=0,
                       smooth=False))
        for k, x in enumerate((-150, -50, 50, 150)):
            o.append(shape(ellipse_pts(x, -100, 26, 30, n=9), "#BFAF8E", seed=9103 + k, w=1.6, shade=0.2, hi=0))
            o.append(D.poly([(x - 40, 60), (x - 30, -60), (x + 30, -60), (x + 40, 60)], "#3A3028"))
        for k in range(9):
            o.append(D.thin([(-240, 110 + k * 32), (240 - (k % 3) * 40, 110 + k * 32)], 4, "#8C7F60", 9110 + k))
    elif kind == "rules":
        o.append(g(L12.rules_sheet(False), 0, 0, 0, 1.1))
    elif kind == "crayon":
        o.append(_card(720, 880, "#E8DCC0", 9201))
        o.append(ink([(-200, 300), (-200, -100), (0, -100), (0, 300)], w=12, seed=9202, color="#4A3628"))
        o.append(dot(-40, 100, 10, OCHRE))
        for k, (x, col, h) in enumerate(((-280, BRICK, 220), (100, TEAL, 160), (200, OCHRE, 120))):
            o.append(ink([(x, 340 - h + 50), (x, 340)], w=9, seed=9210 + k, color=col))
            o.append(shape(ellipse_pts(x, 340 - h, 34, 38, n=9), "#E8DCC0", seed=9220 + k, w=6, shade=0, hi=0))
        o.append(ink([(260, -300), (250, 300)], w=16, seed=9230, color="#1E1510"))     # the tall man
        o.append(shape(ellipse_pts(260, -330, 50, 60, n=9), "#1E1510", seed=9231, w=6, shade=0, hi=0))
        o.append(dot(244, -336, 7, BRICK) + dot(276, -336, 7, BRICK))
        o.append(T("the nice man", -60, -330, 60, BRICK, rot=-6))
    elif kind == "report":
        o.append(_card(660, 880, "#DCCFAE", 9301))
        o.append(T("COUNTY SHERIFF", 0, -350, 40, "#1E1510", family="Liberation Mono", weight=700))
        o.append(T("INCIDENT REPORT", 0, -300, 34, "#1E1510", family="Liberation Mono", weight=700))
        lines = ["Missing: W. Hollis", "Doors counted: 5", "Family insists: 6", "", "No further action."]
        for k, ln in enumerate(lines):
            o.append(T(ln, -280, -200 + k * 64, 32, "#2E2018", family="Liberation Mono", weight=700, anchor="start"))
        o.append(shape(ellipse_pts(180, 300, 90, 90, n=16), "#A8473A", seed=9302, w=0, outline=False, shade=0, hi=0)
                 .replace('fill="#A8473A"', 'fill="#A8473A" fill-opacity="0.6"', 1))
        o.append(T("CLOSED", 180, 312, 40, BRICK, family="Liberation Serif", weight=700, rot=-14))
    elif kind == "cylinder":
        o.append(shape([(-140, -320), (140, -320), (140, 320), (-140, 320)], "#6B4A2E", seed=9401, w=5, shade=0.25,
                       hi=0.2, hi_col="#8A7058", smooth=False))
        for k in range(26):
            o.append(D.thin([(-140, -300 + k * 24), (140, -296 + k * 24)], 1.4, "#3A281B", 9402 + k))
        o.append(shape(ellipse_pts(0, -320, 140, 40, n=18), "#8A7058", seed=9440, w=4, shade=0.2, hi=0.2))
        o.append(shape(ellipse_pts(0, -320, 60, 18, n=12), "#3A281B", seed=9441, w=2, shade=0, hi=0))
        o.append(T("HOLLIS 1931", 0, 400, 44, "#E8DCC0", family="Liberation Serif", weight=700, spacing=3))
    elif kind == "letter":
        o.append(_card(680, 900, "#E8DCC0", 9501))
        lines = [("My darling June,", -60), ("I grew up in that house.", 20), ("I should have told you.", 100),
                 ("I'm opening Door 8", 200), ("tonight.", 270), ("- Mother", 380)]
        for k, (ln, y) in enumerate(lines):
            o.append(T(ln, -280 if k < 5 else 120, y - 200, 50, BRICK if k == 3 else "#2E2018", anchor="start", rot=-1))
    elif kind == "woodcut":
        o.append(_card(700, 880, "#E8DCC0", 9601))
        o.append(shape([(-300, -400), (300, -400), (300, 400), (-300, 400)], "#1E1510", seed=9602, w=4, shade=0, hi=0,
                       smooth=False))
        o.append(shape([(-200, 300), (-200, -40), (0, -220), (200, -40), (200, 300)], "#E8DCC0", seed=9603, w=0,
                       outline=False, shade=0, hi=0, smooth=False))
        for k in range(12):
            o.append(ink([(-200 + k * 34, 300), (-200 + k * 34, -30 - (k < 6) * k * 30 - (k >= 6) * (11 - k) * 30)],
                         w=6, seed=9610 + k, color="#1E1510"))
        o.append(T("MDCCCLXXI", 0, 370, 44, "#E8DCC0", family="Liberation Serif", weight=700, spacing=6))
        o.append(shape([(-60, 300), (-50, 80), (50, 80), (60, 300)], "#1E1510", seed=9630, w=0, outline=False, shade=0,
                       hi=0))
        o.append(shape(ellipse_pts(0, 40, 40, 46, n=10), "#1E1510", seed=9631, w=0, outline=False, shade=0, hi=0))
    elif kind == "clock":
        o.append(g(P.clock_face() + P.clock_hands(90, 0), 0, 0, 0, 1.3))
    return "".join(o)


ARTEFACTS = ["diary", "blueprint", "clipping", "rules", "crayon", "report", "cylinder", "letter", "woodcut", "clock"]


# =========================================================================== the backs of the front seats
@lru_cache(None)
def dad_back_head():
    """Dad seen from the back seat: bald crown, a horseshoe of hair, ears, glasses arms, collar. Origin = nape."""
    o = [shape([(-120, 60), (-90, -10), (90, -10), (120, 60), (130, 200), (-130, 200)], "#E8DCC0", seed=9701, w=4,
               shade=0.15, hi=0.06)]
    for sx in (-1, 1):
        o.append(shape([(sx * 50 - 10, -10), (sx * 50 + 10, -10), (sx * 46 + 10, 200), (sx * 46 - 10, 200)], UMBER,
                       seed=9702 + sx, w=3, shade=0.2, hi=0.1, smooth=False))
        o.append(shape(ellipse_pts(sx * 92, -120, 18, 30, n=10), SKIN, seed=9705 + sx, w=3.5, shade=0.2, hi=0.05))
        o.append(D.thin([(sx * 80, -136), (sx * 60, -134)], 3, "#946222", 9708 + sx))
    o.append(shape([(-86, -60), (-96, -170), (-60, -240), (0, -256), (60, -240), (96, -170), (86, -60), (40, -10), (-40, -10)],
                   SKIN, seed=9710, w=5, shade=0.14, hi=0.08, tex="dots", tex_n=8))
    o.append(shape([(-90, -150), (-86, -70), (-40, -18), (40, -18), (86, -70), (90, -150), (60, -110), (0, -96), (-60, -110)],
                   UMBER, seed=9711, w=4, shade=0.2, hi=0.1, tex="ticks", tex_n=8))
    return "".join(o)


@lru_cache(None)
def mom_back_head():
    """Mom seen from the back seat: bun with a grey streak, the blood-red shawl. Origin = nape."""
    o = [shape([(-150, 40), (-60, -10), (60, -10), (150, 40), (170, 220), (-170, 220)], BRICK, seed=9720, w=4.5,
               shade=0.18, hi=0.08, tex="ticks", tex_n=10)]
    for k in range(5):
        o.append(D.thin([(-130 + k * 60, 60), (-120 + k * 62, 200)], 2, tone(BRICK)[1], 9721 + k))
    o.append(shape([(-84, -40), (-92, -150), (-56, -220), (0, -236), (56, -220), (92, -150), (84, -40), (30, 0), (-30, 0)],
                   UMBER, seed=9730, w=5, shade=0.16, hi=0.1, tex="ticks", tex_n=10))
    o.append(shape(ellipse_pts(0, -150, 62, 54, n=14), UMBER, seed=9731, w=4.5, shade=0.2, hi=0.12))   # the bun
    o.append(ink([(-40, -190), (-10, -150), (30, -110)], w=7, seed=9732, color="#BFAF8E"))             # grey streak
    o.append(ink([(-60, -60), (-20, -220)], w=2, seed=9733, color="#2E2018"))
    return "".join(o)


@lru_cache(None)
def seat_back(w=520, seed=0):
    """the leather back of a front bench seat, seen from behind. Origin = top centre."""
    o = [shape([(-w / 2, 40), (-w / 2 + 30, 0), (w / 2 - 30, 0), (w / 2, 40), (w / 2 + 10, 700), (-w / 2 - 10, 700)],
               "#4A3628", seed=9740 + seed, w=5, shade=0.15, hi=0.1, hi_col="#6B5040")]
    for k in range(4):
        x = -w / 2 + 60 + k * (w - 120) / 3
        o.append(D.thin([(x, 30), (x + 4, 680)], 2.4, "#2E2018", 9745 + seed + k))
    for k in range(6):
        o.append(dot(-w / 2 + 40 + k * (w - 80) / 5, 60, 4, "#946222"))
    return "".join(o)
