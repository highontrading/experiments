"""SET: the aisle of bus 4417 looking back from the front (one-point perspective), and the seat-by-the-window close-up.

AISLE: rows of rexine seats on both sides converge to the rear window; tungsten bulbs along the ceiling (warm), rain
on the side windows (cool spill), the bell rope along the ceiling, the ribbed floor with a wet trail.
Key: the second ceiling bulb (in a small dome), above the aisle. Accent: the red EXIT sign over the rear door.

SEAT: one double seat by a rain-streaked window, the row in front as a dark foreground rail at the bottom. A passenger
sits here (any cast figure). Key: the bulb above the aisle (top right). Cool: the window (left).
"""
import numpy as np
from shapely.geometry import Polygon
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, dash_row, crack, smooth_pts, rng, damask
from ink import ink, f1, pts_d
from body import rod
from set_cab import text, rivets, rust
from palette import (INK, BONE, COOL, WARM, ACCENT, PANEL, SEAT, STEEL, RUBBER, WOOD, TIN, GOLD, tone, dark, light)

# ---- true one-point perspective. World metres: X across (+ right), Y up from the floor, Z away from the camera.
FOC = 860.0
EYE = 1.25                   # camera height (a standing conductor at the front, looking back)
VP = (540, 800)
ROWS = 9
Z0, PITCH = 1.35, 0.78       # first seat row backrest distance, seat pitch
HALF_W = 1.22                # half the bus width
ROOF = 2.15
AISLE = 0.32                 # half aisle width
Z_BACK = Z0 + PITCH * ROWS + 0.4
BULB_W = (0.0, ROOF - 0.05, Z0 + PITCH * 0.6)
EXIT_W = (0.0, 1.95, Z_BACK)


def Pw(X, Y, Z):
    return (VP[0] + FOC * X / Z, VP[1] - FOC * (Y - EYE) / Z)


BULB = tuple(int(v) for v in Pw(*BULB_W))
EXIT = tuple(int(v) for v in Pw(*EXIT_W))


def _row_z(k):
    return Z0 + PITCH * k


def quad(X0, X1, Y0, Y1, Z0_, Z1_=None, axis="z"):
    """axis z: a face at constant Z (X0..X1, Y0..Y1). axis x: constant X=X0 from Z0_ to Z1_ (Y0..Y1).
    axis y: constant Y=Y0, X0..X1, Z0_..Z1_"""
    if axis == "z":
        return [Pw(X0, Y0, Z0_), Pw(X1, Y0, Z0_), Pw(X1, Y1, Z0_), Pw(X0, Y1, Z0_)]
    if axis == "x":
        return [Pw(X0, Y0, Z0_), Pw(X0, Y0, Z1_), Pw(X0, Y1, Z1_), Pw(X0, Y1, Z0_)]
    return [Pw(X0, Y0, Z0_), Pw(X1, Y0, Z0_), Pw(X1, Y0, Z1_), Pw(X0, Y0, Z1_)]


def seat_block(side, k, st, seed):
    """the double seat of row k (side -1 left, +1 right), seen from the front: backrest face, cushion, aisle-side
    frame, grab rail along the top"""
    z = _row_z(k)
    zc = z - 0.46
    xa, xb = (-HALF_W + 0.06, -AISLE) if side < 0 else (AISLE, HALF_W - 0.06)
    xi = xb if side < 0 else xa           # the aisle-side edge
    sc = FOC / z
    o = []
    # leg / frame under the cushion
    o.append(fill(quad(xa, xb, 0.0, 0.42, zc + 0.05), "#141A1A", smooth=False))
    leg = [Pw(xi, 0.0, zc + 0.08), Pw(xi, 0.0, zc + 0.14), Pw(xi, 0.42, zc + 0.14), Pw(xi, 0.42, zc + 0.08)]
    o.append(fill(leg, STEEL, smooth=False))
    # backrest (slightly reclined: top further back)
    bk = [Pw(xa, 0.48, z - 0.04), Pw(xb, 0.48, z - 0.04), Pw(xb, 1.12, z + 0.06), Pw(xa, 1.12, z + 0.06)]
    o.append(fill(bk, SEAT, smooth=False))
    top = [Pw(xa, 1.04, z + 0.05), Pw(xb, 1.04, z + 0.05), Pw(xb, 1.12, z + 0.06), Pw(xa, 1.12, z + 0.06)]
    o.append(fill(top, light(SEAT), smooth=False))
    for j in range(1, 6):
        X = xa + (xb - xa) * j / 6
        o.append(ink([Pw(X, 0.55, z - 0.03), Pw(X, 1.02, z + 0.05)], w=max(0.8, 2.2 * sc / 600), seed=seed + j,
                     color=dark(SEAT), opacity=0.75, taper=(0.1, 0.1)))
    o.append(outline(bk, w=max(1.0, 3.0 * sc / 600), seed=seed + 10, smooth=False))
    # cushion: top face + front face
    o.append(fill(quad(xa, xb, 0.46, 0.46, zc, z - 0.04, axis="y"), light(SEAT), smooth=False))
    o.append(fill(quad(xa, xb, 0.34, 0.46, zc), "#173232", smooth=False))
    o.append(outline(quad(xa, xb, 0.34, 0.46, zc), w=max(1.0, 2.6 * sc / 600), seed=seed + 11, smooth=False))
    # aisle-side panel of the seat (we see it in perspective)
    sp = [Pw(xi, 0.34, zc), Pw(xi, 0.46, zc), Pw(xi, 1.12, z + 0.06), Pw(xi, 0.48, z - 0.04)]
    o.append(fill(sp, dark(SEAT), smooth=False))
    # steel grab rail on top of the backrest, with the aisle-side handle post
    o.append(rod(Pw(xa, 1.16, z + 0.06), Pw(xb, 1.16, z + 0.06), 0.035 * sc, 0.035 * sc, STEEL, seed + 9))
    o.append(rod(Pw(xi, 1.16, z + 0.06), Pw(xi, 1.0, z + 0.06), 0.03 * sc, 0.03 * sc, STEEL, seed + 12))
    if k % 3 == 1:
        c = Pw(xa + (xb - xa) * 0.62, 0.8, z)
        o.append(crack(c[0], c[1], 0.12 * sc, seed + 13, ang=1.0, w=max(1, 2 * sc / 600), col="#0E2020"))
    if st.get("seat_numbers"):
        c = Pw((xa + xb) / 2, 1.08, z + 0.06)
        o.append(text(c[0], c[1] + 0.02 * sc, str(k * 2 + (1 if side < 0 else 2)), max(8, 0.05 * sc), "#E8DCC0",
                      "DejaVu Sans"))
    return "".join(o)


def seat_pos(side, k, slot=0.5):
    """screen position (head centre) and figure scale for a passenger seated in row k; slot 0 window .. 1 aisle"""
    z = _row_z(k) - 0.16
    xa, xb = (-HALF_W + 0.25, -AISLE - 0.2) if side < 0 else (HALF_W - 0.25, AISLE + 0.2)
    X = xa + (xb - xa) * slot
    hx, hy = Pw(X, 1.30, z)
    return (hx, hy), FOC / z * 0.00118 * 0.95


def stand_pos(X, Z, head_y=1.62):
    """a standing figure in the aisle at depth Z: (head screen pos, scale)"""
    hx, hy = Pw(X, head_y, Z)
    return (hx, hy), FOC / Z * 0.00118


def _shell(st):
    o = []
    zf, zb = 0.9, Z_BACK
    # walls, ceiling, floor
    o.append(fill([Pw(-HALF_W, ROOF, zf), Pw(HALF_W, ROOF, zf), Pw(HALF_W, ROOF, zb), Pw(-HALF_W, ROOF, zb)],
                  dark(PANEL), smooth=False))
    for sd in (-1, 1):
        o.append(fill([Pw(sd * HALF_W, 0, zf), Pw(sd * HALF_W, 0, zb), Pw(sd * HALF_W, ROOF, zb), Pw(sd * HALF_W, ROOF, zf)],
                      PANEL, smooth=False))
        # lower wall panel (darker, rivets line)
        o.append(fill([Pw(sd * HALF_W, 0, zf), Pw(sd * HALF_W, 0, zb), Pw(sd * HALF_W, 0.95, zb), Pw(sd * HALF_W, 0.95, zf)],
                      dark(PANEL), smooth=False))
    o.append(fill([Pw(-HALF_W, 0, zf), Pw(HALF_W, 0, zf), Pw(HALF_W, 0, zb), Pw(-HALF_W, 0, zb)], "#34342E", smooth=False))
    # back wall with the rear window and the emergency door
    o.append(fill(quad(-HALF_W, HALF_W, 0, ROOF, zb), light(PANEL), smooth=False))
    o.append(fill(quad(-0.9, 0.9, 1.05, 1.8, zb - 0.01), "#2A3C42", smooth=False))
    o.append(fill(quad(-0.9, 0.9, 1.05, 1.35, zb - 0.01), "#3A5054", smooth=False))
    o.append(outline(quad(-0.9, 0.9, 1.05, 1.8, zb - 0.01), w=2.2, seed=81, smooth=False))
    ex = EXIT
    o.append(fill([(ex[0] - 34, ex[1] - 11), (ex[0] + 34, ex[1] - 11), (ex[0] + 34, ex[1] + 11), (ex[0] - 34, ex[1] + 11)],
                  ACCENT, smooth=False))
    o.append(text(ex[0], ex[1] + 6, "EXIT", 15, "#F2D8C8", "DejaVu Sans"))
    # ceiling ribs
    for k in range(int((zb - zf) / 0.5) + 1):
        z = zf + k * 0.5
        o.append(ink([Pw(-HALF_W, ROOF, z), Pw(0, ROOF + 0.06, z), Pw(HALF_W, ROOF, z)], w=max(1, 2600 / z / 600 * 3),
                     seed=10 + k, color=dark(dark(PANEL)), opacity=0.6, taper=(0.02, 0.02)))
    # luggage racks: two steel rods each side
    for sd in (-1, 1):
        for yy, xx in ((1.86, 0.98), (1.86, 0.78)):
            o.append(rod(Pw(sd * xx, yy, zf), Pw(sd * xx, yy, zb), 0.025 * FOC / zf, 0.025 * FOC / zb, STEEL, 20 + sd))
    # side windows with rain and the night outside, pillars between
    r = rng(20)
    for sd in (-1, 1):
        for k in range(ROWS + 1):
            za, zb_ = _row_z(k) - 0.62, _row_z(k) + 0.06
            win = [Pw(sd * HALF_W, 1.08, za), Pw(sd * HALF_W, 1.08, zb_), Pw(sd * HALF_W, 1.78, zb_), Pw(sd * HALF_W, 1.78, za)]
            o.append(fill(win, "#16242C", smooth=False))
            o.append(fill([Pw(sd * HALF_W, 1.08, za), Pw(sd * HALF_W, 1.08, zb_), Pw(sd * HALF_W, 1.3, zb_),
                           Pw(sd * HALF_W, 1.3, za)], "#1F3238", smooth=False))
            for j in range(4):
                z = za + (zb_ - za) * r.uniform(0.1, 0.9)
                y = r.uniform(1.2, 1.7)
                p0 = Pw(sd * HALF_W, y, z)
                o.append(ink([p0, (p0[0], p0[1] + 0.09 * FOC / z)], w=max(0.8, 1.6 * FOC / z / 600), seed=30 + k * 10 + j,
                             color="#9AB0B4", opacity=0.45, taper=(0.3, 0.2)))
            o.append(outline(win, w=max(1.0, 2.6 * FOC / za / 600), seed=60 + k + sd, smooth=False))
    # floor: ribbed rubber runner down the aisle
    o.append(fill([Pw(-AISLE, 0, zf), Pw(AISLE, 0, zf), Pw(AISLE, 0, zb), Pw(-AISLE, 0, zb)], RUBBER, smooth=False))
    for k in range(40):
        z = zf + k * 0.22
        if z > zb:
            break
        o.append(ink([Pw(-AISLE, 0, z), Pw(AISLE, 0, z)], w=max(0.8, 2.4 * FOC / z / 600), seed=90 + k, color="#100C0A",
                     opacity=0.7, taper=(0.01, 0.01)))
    if st.get("puddles"):
        for k in range(int(st.get("puddles", 8))):
            z = 1.0 + k * 0.62
            if z > zb - 0.8:
                break
            X = -0.1 if k % 2 else 0.1
            c = Pw(X, 0, z)
            rx, ry = 0.12 * FOC / z, 0.04 * FOC / z
            o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(rx)}" ry="{f1(ry)}" fill="#6A8288" fill-opacity="0.7"/>')
            o.append(f'<ellipse cx="{f1(c[0] - rx * 0.2)}" cy="{f1(c[1] - ry * 0.2)}" rx="{f1(rx * 0.35)}" ry="{f1(ry * 0.3)}" '
                     f'fill="#C8D8D8" fill-opacity="0.7"/>')
    # ceiling bulbs (little domes) down the aisle, the bell rope along the left of the ceiling
    for k in range(5):
        c = Pw(0, ROOF - 0.03, Z0 + PITCH * 0.6 + k * 1.7)
        z = Z0 + PITCH * 0.6 + k * 1.7
        o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(0.09 * FOC / z)}" ry="{f1(0.035 * FOC / z)}" fill="{STEEL}"/>')
    o.append(ink([Pw(-0.62, 2.02, zf), Pw(-0.62, 2.0, 3.0), Pw(-0.62, 2.02, zb)], w=3, seed=150, color="#B8A880",
                 taper=(0.01, 0.4)))
    return "".join(o)


def _seated(st, k):
    """passengers baked into the static plate, row k: st['seated'] = [(name, side, row, slot, ex), ...]"""
    from cast import figure
    o = []
    for (name, side, row, slot, ex) in st.get("seated", []):
        if row != k:
            continue
        (hx, hy), s = seat_pos(side, row, slot)
        L = np.subtract(BULB, (hx, hy)).astype(float)
        L = L / (np.linalg.norm(L) + 1e-9)
        f = figure(name, ex, hx, hy, s, -1 if hx > 540 else 1, L)
        o.append(f["far"] + f["char"] + f["hands"])
    return "".join(o)


def bg(st=None):
    """everything behind the passenger row st['row'] (default 3): shell + rows >= row (+ baked passengers there)"""
    st = st or {}
    k_from = st.get("row", 3)
    o = [_shell(st)]
    for k in range(ROWS - 1, k_from - 1, -1):
        for side in (-1, 1):
            o.append(seat_block(side, k, st, 200 + k * 20 + (side + 1) * 5))
        if k > k_from:
            o.append(_seated(st, k))
    return "".join(o)


def front_rows(k_from, st=None):
    """rows nearer than the passenger row: drawn over the dynamic passengers (with their baked passengers)"""
    st = st or {}
    o = []
    for k in range(k_from - 1, -1, -1):
        o.append(_seated(st, k + 1) if k + 1 == k_from else "")
        for side in (-1, 1):
            o.append(seat_block(side, k, st, 200 + k * 20 + (side + 1) * 5))
        o.append(_seated(st, k))
    return "".join(o)


def bulb_cores(st=None):
    o = []
    for k in range(5):
        z = Z0 + PITCH * 0.6 + k * 1.7
        c = Pw(0, ROOF - 0.04, z)
        o.append(f'<ellipse cx="{f1(c[0])}" cy="{f1(c[1])}" rx="{f1(0.06 * FOC / z)}" ry="{f1(0.022 * FOC / z)}" fill="#fff"/>')
    return "".join(o)


def glass_mask(st=None):
    o = []
    for sd in (-1, 1):
        for k in range(ROWS + 1):
            za, zb_ = _row_z(k) - 0.62, _row_z(k) + 0.06
            o.append(fill([Pw(sd * HALF_W, 1.08, za), Pw(sd * HALF_W, 1.08, zb_), Pw(sd * HALF_W, 1.78, zb_),
                           Pw(sd * HALF_W, 1.78, za)], "#fff", smooth=False))
    o.append(fill(quad(-0.9, 0.9, 1.05, 1.8, Z_BACK - 0.01), "#fff", smooth=False))
    return "".join(o)


# =========================================================================== seat-by-the-window close-up
SEAT_BULB = (980, 120)
SEAT_WIN = (0, 260, 430, 1160)


def seat_bg(st=None):
    st = st or {}
    o = []
    o.append(fill([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], PANEL, smooth=False))
    o.append(clip([(0, 0), (1080, 0), (1080, 1920), (0, 1920)], damask(0, 0, 1080, 1920, 120, 400, dark(PANEL), "#355258",
                                                                         op=0.25), smooth=False))
    x0, y0, x1, y1 = SEAT_WIN
    # the window: night, fog, the valley, rain drops with highlights on the glass
    o.append(fill([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], "#1A2A32", smooth=False))
    o.append(fill([(x0, 640), (x1, 600), (x1, y1), (x0, y1)], "#24383E", smooth=False))
    o.append(fill([(x0, 820), (x1, 790), (x1, y1), (x0, y1)], "#2E444A", smooth=False))
    if st.get("outside") == "milestone":
        mx, my = 250, 900
        o.append(fill([(mx - 30, my), (mx - 30, my - 50), (mx - 20, my - 64), (mx + 20, my - 64), (mx + 30, my - 50),
                       (mx + 30, my)], "#B8B0A0", seed=401))
        o.append(fill([(mx - 30, my - 46), (mx - 20, my - 64), (mx + 20, my - 64), (mx + 30, my - 46)], ACCENT, seed=402))
    r = rng(410)
    for k in range(40):
        x, y = r.uniform(x0 + 10, x1 - 10), r.uniform(y0 + 20, y1 - 20)
        L = r.uniform(20, 90)
        o.append(ink([(x, y), (x + r.uniform(-4, 4), y + L * 0.5), (x + r.uniform(-6, 6), y + L)], w=2.4, seed=411 + k,
                     color="#A8BCC0", opacity=0.5, taper=(0.4, 0.2)))
        o.append(f'<circle cx="{f1(x)}" cy="{f1(y + L)}" r="{f1(r.uniform(2.5, 5))}" fill="#9AB0B4" fill-opacity="0.7"/>'
                 f'<circle cx="{f1(x - 1)}" cy="{f1(y + L - 1.5)}" r="1.4" fill="#F0F4F0"/>')
    o.append(fill([(x0, y0 - 20), (x1 + 20, y0), (x1 + 20, y0 + 20), (x0, y0)], RUBBER, smooth=False))
    o.append(fill([(x1, y0), (x1 + 24, y0), (x1 + 24, y1), (x1, y1)], RUBBER, smooth=False))
    o.append(outline([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], w=4, seed=420, smooth=False))
    o.append(rivets(470, 300, 470, 1100, 9, 421))
    o.append(rust(Polygon([(440, 1100), (1080, 1100), (1080, 1250), (440, 1250)]), 40, 422))
    # the seat: backrest behind the passenger, cushion
    back = [(120, 820), (1000, 780), (1040, 1700), (100, 1760)]
    o.append(fill(back, SEAT, smooth=True, wob=2))
    o.append(fill([(120, 820), (1000, 780), (1004, 850), (122, 890)], light(SEAT), smooth=False))
    for j in range(1, 5):
        x = 120 + 880 * j / 5
        o.append(ink([(x, 860), (x + 10, 1680)], w=3, seed=430 + j, color=dark(SEAT), opacity=0.8, taper=(0.05, 0.05)))
    o.append(rod((100, 800), (1040, 760), 16, 16, STEEL, 440))
    o.append(outline(back, w=4, seed=441))
    # ticket stub stuck in the seat seam (a clue that can be paused on)
    if st.get("stub"):
        o.append(fill([(860, 1500), (930, 1490), (934, 1530), (864, 1540)], "#C8A0A0", smooth=False))
        o.append(text(898, 1522, st["stub"], 12, INK, "DejaVu Sans", rot=-6))
    return "".join(o)


def seat_front(st=None):
    """the back of the seat in front: a dark rexine slab + steel rail across the bottom of the frame"""
    o = [fill([(0, 1560), (1080, 1520), (1080, 1920), (0, 1920)], dark(SEAT), smooth=False)]
    o.append(fill([(0, 1560), (1080, 1520), (1080, 1580), (0, 1616)], SEAT, smooth=False))
    o.append(rod((0, 1540), (1080, 1500), 22, 22, STEEL, 450, hi="#E4E0D0"))
    o.append(dash_row((0, 1680), (1080, 1640), 451, "#0E2020", dash=(8, 12), gap=(5, 9), w=1.6))
    o.append(text(860, 1760, "4417", 30, "#0E2020", "DejaVu Sans", rot=-2))
    return "".join(o)


def seat_glass(st=None):
    x0, y0, x1, y1 = SEAT_WIN
    return fill([(x0, y0), (x1, y0 + 20), (x1, y1), (x0, y1)], "#fff", smooth=False)


def seat_spill(st=None):
    return fill([(0, 260), (430, 280), (900, 1500), (0, 1700)], "#fff", smooth=False)
