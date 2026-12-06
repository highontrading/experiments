"""SET: the Kumbhar Ghat at night, wide - the road zigzags up the mountainside in hairpins, fog fills the valley, rain.
Bus 4417 (red, cream band, lit windows) climbs it: bus_side(u) puts the bus at road parameter u (0 = bottom, 1 = top).
Also bus_front(x, y, s): the bus seen head-on (headlights, route board GHATMALI, number 4417) for the road set.
"""
import numpy as np
from kit import fill, outline, rng
from ink import ink, f1, catmull
from set_cab import text
from palette import INK, BONE, ACCENT, STONE, ROAD, FOLIAGE, STEEL, BUSRED, GLASS, dark, light

KEYP = (880, 260)    # a weak moon behind cloud (key)

# road centre-line (design px), bottom -> top, and its width at each point
ROAD_PTS = [(1180, 1700), (700, 1640), (230, 1560), (150, 1500), (260, 1440), (700, 1330), (930, 1250), (960, 1200),
            (860, 1160), (480, 1060), (250, 990), (240, 950), (330, 920), (600, 860), (720, 820)]
ROAD_W = [150, 140, 120, 115, 105, 90, 80, 76, 72, 60, 52, 50, 48, 40, 34]


def _curve():
    C = catmull(ROAD_PTS, closed=False, step=4.0)
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
    wid = np.interp(np.linspace(0, len(ROAD_W) - 1, len(C)), np.arange(len(ROAD_W)), ROAD_W)
    return C, d / d[-1], wid


C_, U_, W_ = _curve()


def road_at(u):
    i = int(np.clip(np.searchsorted(U_, u), 1, len(C_) - 1))
    p = C_[i]
    tng = C_[i] - C_[i - 1]
    return p, np.arctan2(tng[1], tng[0]), W_[i]


def bg(st):
    o = [fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], "#0C161C", smooth=False)]
    # clouds lit from behind by the moon
    r = rng(1500)
    for k in range(7):
        y = 120 + k * 70
        x = r.uniform(-200, 600)
        o.append(fill([(x, y), (x + 300, y - 40), (x + 700, y - 10), (x + 900, y + 30), (x + 400, y + 60)], "#18262E",
                      wob=6, seed=1501 + k, op=0.8))
    o.append(f'<ellipse cx="{KEYP[0]}" cy="{KEYP[1]}" rx="60" ry="60" fill="#5A6A6E" fill-opacity="0.5"/>')
    # far mountain ridges
    o.append(fill([(0, 640), (200, 520), (380, 580), (560, 470), (760, 560), (900, 500), (1080, 560), (1080, 1920), (0, 1920)],
                  "#14222A", wob=4, seed=1510))
    # the near mountainside the road climbs (darker, with a lighter wet sheen on the slopes)
    o.append(fill([(0, 760), (300, 700), (640, 760), (1080, 700), (1080, 1920), (0, 1920)], "#1A2822", wob=5, seed=1511))
    for k in range(16):
        y = 780 + k * 70
        o.append(ink([(r.uniform(-50, 300), y), (r.uniform(400, 700), y + r.uniform(-30, 30)), (r.uniform(800, 1130), y + 10)],
                     w=r.uniform(6, 14), seed=1520 + k, color="#24342C", opacity=0.7, taper=(0.3, 0.3)))
    # scrub and trees on the slope (dark tufts)
    for k in range(70):
        x, y = r.uniform(0, 1080), r.uniform(780, 1900)
        s = 0.4 + (y - 780) / 1100
        o.append(fill([(x - 20 * s, y), (x - 10 * s, y - 34 * s), (x + 4 * s, y - 50 * s), (x + 18 * s, y - 28 * s),
                       (x + 22 * s, y)], "#101C16", wob=2, seed=1600 + k))
    # the road: dark band with a pale wet edge and barrier posts on the valley side
    C, U, Wd = C_, U_, W_
    N = np.stack([-np.gradient(C[:, 1]), np.gradient(C[:, 0])], 1)
    N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    left = C + N * Wd[:, None] / 2
    right = C - N * Wd[:, None] / 2
    o.append(f'<path d="M{" L".join(f"{f1(x)},{f1(y)}" for x, y in np.r_[left, right[::-1]])}Z" fill="{ROAD}"/>')
    o.append(ink([tuple(p) for p in left[::6]], w=3, seed=1700, color="#8A9690", opacity=0.6, taper=(0.02, 0.02)))
    o.append(ink([tuple(p) for p in right[::6]], w=3, seed=1701, color="#4A5650", opacity=0.6, taper=(0.02, 0.02)))
    for k in range(0, len(C), 28):    # barrier posts (white dots) on the outer edge
        p = right[k]
        s = Wd[k] / 150
        o.append(fill([(p[0] - 4 * s, p[1] - 14 * s), (p[0] + 4 * s, p[1] - 14 * s), (p[0] + 4 * s, p[1]), (p[0] - 4 * s, p[1])],
                      STONE, smooth=False, op=0.85))
    # fog in the valley (bottom right) and wisps across the road
    o.append(fill([(500, 1900), (700, 1500), (1080, 1350), (1080, 1920)], "#3E5258", wob=8, seed=1720, op=0.55))
    o.append(fill([(-100, 1150), (300, 1100), (700, 1140), (1100, 1080), (1100, 1180), (600, 1220), (-100, 1240)], "#5A6E72",
                  wob=8, seed=1721, op=0.25 + 0.25 * st.get("fog", 0.7)))
    if st.get("milestone_mark"):   # a tiny red-topped stone + the gap, top hairpin
        p, a, w = road_at(st["milestone_mark"])
        o.append(fill([(p[0] - 5, p[1]), (p[0] - 5, p[1] - 14), (p[0] + 5, p[1] - 14), (p[0] + 5, p[1])], STONE, smooth=False))
        o.append(fill([(p[0] - 5, p[1] - 10), (p[0] - 5, p[1] - 14), (p[0] + 5, p[1] - 14), (p[0] + 5, p[1] - 10)], ACCENT,
                      smooth=False))
    return "".join(o)


def front(st):
    """foreground: wet rocks and grass silhouettes across the bottom"""
    o = [fill([(0, 1760), (200, 1720), (420, 1790), (700, 1740), (1080, 1800), (1080, 1920), (0, 1920)], "#0A120E", wob=4,
              seed=1800)]
    r = rng(1801)
    for k in range(40):
        x = r.uniform(0, 1080)
        y = r.uniform(1750, 1800)
        o.append(ink([(x, y + 40), (x + r.uniform(-30, 30), y - r.uniform(30, 90))], w=r.uniform(3, 7), seed=1810 + k,
                     color="#0A120E", taper=(0.02, 0.95)))
    return "".join(o)


# ----------------------------------------------------------------------------------------- the bus
def bus_side(x, y, s, ang=0.0, facing=1, windows=True, lit=True, seed=0):
    """bus 4417 in side view (3/4: the front face shows on the leading end). (x, y) = ground under the middle.
    Returns (body_svg, glow_svg): the glow is the lit windows + headlights (emissive)."""
    L, Hh = 520 * s, 170 * s
    f = facing
    tf = f'transform="translate({f1(x)} {f1(y)}) rotate({np.degrees(ang):.1f}) scale({f} 1)"'
    o = [f'<g {tf}>']
    body = [(-L / 2, -24 * s), (-L / 2, -Hh + 10 * s), (-L / 2 + 10 * s, -Hh), (L / 2 - 30 * s, -Hh), (L / 2, -Hh + 30 * s),
            (L / 2 + 6 * s, -40 * s), (L / 2, -24 * s)]
    o.append(fill(body, BUSRED, smooth=False))
    o.append(fill([(-L / 2, -Hh * 0.42), (L / 2 + 4 * s, -Hh * 0.42), (L / 2 + 4 * s, -Hh * 0.32), (-L / 2, -Hh * 0.32)], BONE,
                  smooth=False))     # cream band
    o.append(fill([(-L / 2 + 10 * s, -Hh), (L / 2 - 30 * s, -Hh), (L / 2 - 26 * s, -Hh + 10 * s), (-L / 2 + 6 * s, -Hh + 10 * s)],
                  dark(BUSRED), smooth=False))
    # roof carrier with a tied bundle
    o.append(fill([(-L / 2 + 60 * s, -Hh - 14 * s), (-L / 2 + 200 * s, -Hh - 18 * s), (-L / 2 + 210 * s, -Hh), (-L / 2 + 50 * s, -Hh)],
                  "#2A2420", smooth=False))
    gl = []
    for k in range(8):
        wx = -L / 2 + 20 * s + k * 56 * s
        win = [(wx, -Hh + 22 * s), (wx + 46 * s, -Hh + 22 * s), (wx + 46 * s, -Hh * 0.48), (wx, -Hh * 0.48)]
        o.append(fill(win, "#1A1410", smooth=False))
        if windows:
            gl.append(fill(win, "#F2C878" if lit else "#6A5A40", smooth=False, op=0.95))
    door = [(L / 2 - 70 * s, -Hh + 22 * s), (L / 2 - 30 * s, -Hh + 22 * s), (L / 2 - 30 * s, -30 * s), (L / 2 - 70 * s, -30 * s)]
    o.append(fill(door, "#1A1410", smooth=False))
    # front face (wedge), windscreen
    o.append(fill([(L / 2 - 26 * s, -Hh + 12 * s), (L / 2 + 2 * s, -Hh + 34 * s), (L / 2 + 6 * s, -Hh * 0.5), (L / 2 - 22 * s, -Hh * 0.5)],
                  "#22343A", smooth=False))
    # wheels
    for wx in (-L / 2 + 90 * s, L / 2 - 110 * s):
        o.append(f'<circle cx="{f1(wx)}" cy="{f1(-24 * s)}" r="{f1(30 * s)}" fill="#141210"/>')
        o.append(f'<circle cx="{f1(wx)}" cy="{f1(-24 * s)}" r="{f1(12 * s)}" fill="{STEEL}"/>')
    o.append(text(-40 * s, -Hh * 0.35 + 9 * s, "4417", 22 * s, INK, "DejaVu Sans"))
    o.append(outline(body, w=max(1.5, 4 * s), seed=1900 + seed, smooth=False))
    o.append('</g>')
    g = [f'<g {tf}>'] + gl
    # headlights + tail light
    g.append(f'<ellipse cx="{f1(L / 2 + 2 * s)}" cy="{f1(-46 * s)}" rx="{f1(8 * s)}" ry="{f1(8 * s)}" fill="#FFF6DA"/>')
    g.append(f'<path d="M{f1(L / 2 + 4 * s)},{f1(-52 * s)} L{f1(L / 2 + 330 * s)},{f1(-110 * s)} L{f1(L / 2 + 330 * s)},{f1(30 * s)} '
             f'L{f1(L / 2 + 4 * s)},{f1(-40 * s)}Z" fill="#E8E0C0" fill-opacity="0.22"/>')
    g.append(f'<rect x="{f1(-L / 2 - 2 * s)}" y="{f1(-56 * s)}" width="{f1(7 * s)}" height="{f1(14 * s)}" fill="#E0301E"/>')
    g.append('</g>')
    return "".join(o), "".join(g)


def bus_front(x, y, s, lit=True, seed=0, board="GHATMALI"):
    """bus 4417 head-on: (x, y) = ground centre. Returns (body_svg, glow_svg)."""
    Wb, Hb = 300 * s, 420 * s
    o, g = [], []
    body = [(x - Wb / 2, y - 30 * s), (x - Wb / 2 - 6 * s, y - Hb + 30 * s), (x - Wb / 2 + 16 * s, y - Hb),
            (x + Wb / 2 - 16 * s, y - Hb), (x + Wb / 2 + 6 * s, y - Hb + 30 * s), (x + Wb / 2, y - 30 * s)]
    o.append(f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(Wb * 0.62)}" ry="{f1(18 * s)}" fill="#000" fill-opacity="0.55"/>')
    o.append(fill(body, BUSRED, smooth=False))
    o.append(fill([(x - Wb / 2 - 3 * s, y - Hb * 0.36), (x + Wb / 2 + 3 * s, y - Hb * 0.36), (x + Wb / 2 + 2 * s, y - Hb * 0.27),
                   (x - Wb / 2 - 2 * s, y - Hb * 0.27)], BONE, smooth=False))
    ws = [(x - Wb / 2 + 14 * s, y - Hb + 70 * s), (x + Wb / 2 - 14 * s, y - Hb + 70 * s), (x + Wb / 2 - 10 * s, y - Hb * 0.44),
          (x - Wb / 2 + 10 * s, y - Hb * 0.44)]
    o.append(fill(ws, "#1E2C30", smooth=False))
    o.append(ink([(x, y - Hb + 70 * s), (x, y - Hb * 0.44)], w=5 * s, seed=1950, color=INK))
    # route board
    o.append(fill([(x - 90 * s, y - Hb + 18 * s), (x + 90 * s, y - Hb + 18 * s), (x + 90 * s, y - Hb + 56 * s),
                   (x - 90 * s, y - Hb + 56 * s)], "#141010", smooth=False))
    g.append(text(x, y - Hb + 47 * s, board, 26 * s, "#F2C060", "DejaVu Sans"))
    if lit:
        g.append(fill(ws, "#C89A58", smooth=False, op=0.45))
    # grille, bumper, number plate
    o.append(fill([(x - 70 * s, y - Hb * 0.22), (x + 70 * s, y - Hb * 0.22), (x + 70 * s, y - 70 * s), (x - 70 * s, y - 70 * s)],
                  "#1A1614", smooth=False))
    for k in range(5):
        yy = y - Hb * 0.22 + k * 14 * s
        o.append(ink([(x - 64 * s, yy), (x + 64 * s, yy)], w=3 * s, seed=1960 + k, color=STEEL, taper=(0.01, 0.01)))
    o.append(fill([(x - Wb / 2 - 8 * s, y - 64 * s), (x + Wb / 2 + 8 * s, y - 64 * s), (x + Wb / 2 + 8 * s, y - 38 * s),
                   (x - Wb / 2 - 8 * s, y - 38 * s)], STEEL, smooth=False))
    o.append(fill([(x - 40 * s, y - 62 * s), (x + 40 * s, y - 62 * s), (x + 40 * s, y - 40 * s), (x - 40 * s, y - 40 * s)], BONE,
                  smooth=False))
    o.append(text(x, y - 45 * s, "MH 4417", 17 * s, INK, "DejaVu Sans"))
    for sx in (-1, 1):
        hx = x + sx * (Wb / 2 - 40 * s)
        o.append(f'<circle cx="{f1(hx)}" cy="{f1(y - 100 * s)}" r="{f1(26 * s)}" fill="#2A2420"/>')
        if lit:
            g.append(f'<circle cx="{f1(hx)}" cy="{f1(y - 100 * s)}" r="{f1(21 * s)}" fill="#FFF8E0"/>')
    o.append(fill([(x - Wb / 2, y - 30 * s), (x - Wb / 2, y), (x - Wb / 2 + 50 * s, y), (x - Wb / 2 + 50 * s, y - 30 * s)],
                  "#141210", smooth=False))
    o.append(fill([(x + Wb / 2, y - 30 * s), (x + Wb / 2, y), (x + Wb / 2 - 50 * s, y), (x + Wb / 2 - 50 * s, y - 30 * s)],
                  "#141210", smooth=False))
    o.append(outline(body, w=max(1.5, 4 * s), seed=1970 + seed, smooth=False))
    return "".join(o), "".join(g)


def bus_on_road(u, s0=0.5, lit=True):
    """(body, glow) of the bus at road parameter u on the ghat; scale shrinks with distance up the slope"""
    p, ang, w = road_at(u)
    s = s0 * w / 150
    dx, dy = np.cos(ang), np.sin(ang)
    facing = 1 if dx >= 0 else -1
    tilt = np.arctan2(dy * facing, abs(dx) + 1e-6) * facing
    tilt = float(np.clip(tilt, -0.25, 0.25))
    return bus_side(p[0], p[1] + w * 0.15, s, ang=tilt, facing=facing, lit=lit)
