"""Background plate: exchange-room wall, rainy window onto the flooded town, clock, notice, radiator.
Design space is 1080 x 1920 (rendered at 2x)."""
import numpy as np
from shapely.geometry import box, Polygon
from kit import (fill, gfill, outline, line, fine, clip, ticks, dots, dash_row, crack, woodgrain, damask, poly,
                 smooth_pts, rng, uid)
from ink import ink, pts_d, f1
from palette import (BONE, INK, COOL, WARM, ACCENT, WALL, WOOD, GLASS, BRASS, UMBER, tone, dark, light)

W, H = 1080, 1920
WIN = (700, 40, 1100, 770)       # window outer frame (runs off the right edge)
GLASS_R = (738, 78, 1100, 728)   # glass opening
SILL_Y = 770


def wall():
    out = [f'<rect x="-40" y="-40" width="{W + 80}" height="{H + 80}" fill="{WALL}"/>']
    # damask wallpaper, low contrast, two tones of the wall colour
    pat = damask(-20, 0, W + 20, 1320, 118, 11, "#37525B", "#47656C", op=0.9)
    out.append(clip([(-40, -40), (W + 40, -40), (W + 40, 1310), (-40, 1310)], pat, smooth=False))
    # wallpaper seams (fine vertical lines) and one lifting strip near the window
    for i, x in enumerate((120, 395, 668)):
        out.append(fine([(x, -10), (x + 1.5, 420), (x - 1, 900), (x + 1, 1300)], w=1.6, seed=300 + i, op=0.45))
    # water stain blooming down from the window corner
    r = rng(5)
    for k in range(3):
        cx, cy, s = 650 - k * 26, 880 + k * 70, 120 - k * 25
        pts = [(cx + np.cos(t) * s * (0.8 + 0.4 * r.uniform()), cy + np.sin(t) * s * 1.6 * (0.8 + 0.4 * r.uniform()))
               for t in np.linspace(0, 2 * np.pi, 11, endpoint=False)]
        out.append(fill(pts, "#2A3E45", seed=40 + k, op=0.22))
        out.append(fine(smooth_pts(pts)[::3], w=1.4, seed=50 + k, op=0.35))
    # old settlement cracks in the plaster, running out from the window corner and above the board
    out.append(crack(700, 790, 150, 63, ang=2.2, w=2.2, col=INK, op=0.7))
    out.append(crack(330, 420, 110, 64, ang=1.0, w=1.9, col=INK, op=0.6))
    # picture rail + wainscot
    out.append(f'<rect x="-20" y="1296" width="{W + 40}" height="26" fill="{WOOD}"/>')
    out.append(f'<rect x="-20" y="1296" width="{W + 40}" height="6" fill="{light(WOOD)}"/>')
    out.append(f'<rect x="-20" y="1316" width="{W + 40}" height="6" fill="{dark(WOOD)}"/>')
    out.append(line([(-20, 1296), (W + 20, 1297)], w=3.2, seed=70, wobble=0.4))
    out.append(line([(-20, 1322), (W + 20, 1321)], w=3.6, seed=71, wobble=0.4))
    out.append(f'<rect x="-20" y="1322" width="{W + 40}" height="300" fill="#5A3820"/>')
    for i, x in enumerate(range(-40, W + 60, 210)):
        out.append(fill([(x + 18, 1350), (x + 188, 1350), (x + 188, 1600), (x + 18, 1600)], "#4E301A", smooth=False))
        out.append(line([(x + 18, 1350), (x + 188, 1351)], w=2.6, seed=80 + i, wobble=0.3))
        out.append(line([(x + 18, 1350), (x + 19, 1600)], w=2.6, seed=90 + i, wobble=0.3))
        out.append(woodgrain(x + 26, 1358, x + 180, 1592, 100 + i, "#3A2212", horizontal=False, rows=7, knots=0))
    return "".join(out)


def outside():
    """the view through the glass: rain, wires, the pole, the town, the flood"""
    x0, y0, x1, y1 = GLASS_R
    o = []
    # sky: three flat bands, darkest at top (hard edges, cel style)
    o.append(f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="#16242C"/>')
    o.append(fill([(x0, 380), (x1, 340), (x1, y1), (x0, y1)], "#1C2E37", smooth=False))
    o.append(fill([(x0, 520), (x1, 500), (x1, y1), (x0, y1)], "#24363D", smooth=False))
    # low warm glow from the town below the clouds
    o.append(fill([(x0, 560), (x1, 545), (x1, 610), (x0, 620)], "#3D3A33", smooth=False, op=0.85))
    # clouds: lumpy ink-edged masses
    r = rng(12)
    for k, (cx, cy, s) in enumerate([(800, 150, 120), (980, 210, 150), (880, 300, 110), (1060, 110, 90)]):
        pts = [(cx + np.cos(t) * s * (1.3 + 0.25 * r.uniform()), cy + np.sin(t) * s * (0.45 + 0.12 * r.uniform()))
               for t in np.linspace(0, 2 * np.pi, 12, endpoint=False)]
        o.append(fill(pts, "#22343E", seed=120 + k))
        o.append(fill([(p[0], p[1] - 8) for p in pts[6:11]] + [(cx, cy - 10)], "#2B414B", seed=130 + k))
    # far town: rooftops, a water tower, a grain elevator; a few lit windows
    roof = [(x0, 600), (760, 600), (760, 575), (790, 552), (822, 575), (822, 590), (870, 590), (870, 548), (905, 548),
            (905, 520), (952, 520), (952, 585), (990, 585), (1010, 560), (1032, 585), (x1, 585), (x1, y1), (x0, y1)]
    o.append(fill(roof, "#111C22", smooth=False))
    # grain elevator (tall block with a head house)
    o.append(fill([(870, 548), (905, 548), (905, 470), (928, 470), (928, 520), (952, 520), (952, 585), (870, 585)],
                  "#0F191F", smooth=False))
    # water tower on legs
    tw = []
    tw.append(fill([(1012, 470), (1062, 470), (1066, 500), (1008, 500)], "#0F191F", smooth=False))
    tw.append(fill([(1004, 470), (1037, 448), (1070, 470)], "#0F191F", smooth=False))
    for lx in (1014, 1030, 1046, 1060):
        tw.append(line([(lx, 500), (lx + (lx - 1037) * 0.25, 585)], w=2.4, seed=lx, col="#0F191F", wobble=0.2))
    tw.append(line([(1012, 540), (1062, 540)], w=1.8, seed=141, col="#0F191F"))
    o.append("".join(tw))
    for k, (wx, wy) in enumerate([(780, 585), (842, 600), (918, 530), (965, 600), (1040, 600)]):
        o.append(f'<rect x="{wx}" y="{wy}" width="7" height="9" fill="{WARM}" fill-opacity="{0.55 + 0.1 * k % 0.4}"/>')
    # the flood: a wide river right up to the houses, broken by glints
    o.append(fill([(x0, 620), (x1, 612), (x1, y1), (x0, y1)], "#16252D", smooth=False))
    for k in range(12):
        yy = 632 + k * 8 + r.uniform(-2, 2)
        xa = x0 + r.uniform(0, 220)
        o.append(line([(xa, yy), (xa + r.uniform(30, 110), yy + r.uniform(-1, 1))], w=2.0, seed=150 + k,
                      col="#6F7F78", op=0.55, wobble=0.2))
    # a drowned fence and a half-sunk lamppost with its lamp still burning
    for k in range(6):
        fx = 760 + k * 26
        o.append(line([(fx, 640), (fx + 1, 668)], w=3.0, seed=160 + k, col="#0B1418"))
    o.append(line([(744, 648), (900, 652)], w=2.4, seed=167, col="#0B1418"))
    o.append(line([(990, 690), (992, 560)], w=4.0, seed=168, col="#0B1418"))
    o.append(fill([(980, 560), (1004, 560), (1000, 545), (984, 545)], "#0B1418", smooth=False))
    o.append(f'<circle cx="992" cy="566" r="5" fill="{light(WARM)}"/>')
    o.append(line([(992, 600), (992, 700)], w=5, seed=169, col=WARM, op=0.35, wobble=1.5))  # its reflection
    # telephone pole close outside, with crossarms, insulators and sagging wires running to this building
    pole = [(1020, y0 - 10), (1046, y0 - 10), (1052, y1), (1014, y1)]
    o.append(fill(pole, "#0E171C", smooth=False))
    o.append(line([(1022, y0), (1016, y1)], w=3.0, seed=171, col="#25343A", wobble=0.4))
    for k, ay in enumerate((150, 210)):
        o.append(fill([(940, ay), (1100, ay - 4), (1100, ay + 10), (940, ay + 14)], "#0E171C", smooth=False))
        for ix in (952, 978, 1004, 1072):
            o.append(fill([(ix - 4, ay), (ix + 4, ay), (ix + 3, ay - 12), (ix - 3, ay - 12)], "#33474F", smooth=False))
            # every wire sags left, toward the exchange
            sag = 70 + (ix % 5) * 6 + k * 20
            o.append(line([(ix, ay - 12), ((ix + x0) / 2 - 40, ay + sag), (x0 - 10, ay + 20 + k * 30)], w=2.0,
                          seed=180 + ix + k, col="#0B1418", wobble=0.3, taper=(0.02, 0.02)))
    # falling rain outside: thin pale streaks, slanted
    for k in range(140):
        rx, ry = r.uniform(x0, x1), r.uniform(y0, y1)
        Ls = r.uniform(18, 46)
        o.append(line([(rx, ry), (rx - Ls * 0.22, ry + Ls)], w=1.3, seed=200 + k, col="#A9B6B0",
                      op=round(r.uniform(0.18, 0.4), 2), wobble=0.1, taper=(0.4, 0.4)))
    # the hidden clue: a pale handprint on the OUTSIDE of the lower-left pane, fingers a little too long
    hp = []
    hx, hy = 805, 600
    palm = [(hx - 30, hy + 10), (hx + 30, hy + 8), (hx + 36, hy + 58), (hx + 8, hy + 82), (hx - 26, hy + 70), (hx - 38, hy + 36)]
    hp.append(fill(palm, BONE, seed=231, op=0.16))
    for k, (fx, ln, a) in enumerate([(-26, 78, -1.75), (-9, 96, -1.63), (8, 100, -1.52), (24, 86, -1.40), (36, 48, -0.75)]):
        bx, by = hx + fx, hy + (12 if k < 4 else 40)
        ex, ey = bx + np.cos(a) * ln, by + np.sin(a) * ln
        hp.append(line([(bx, by), ((bx + ex) / 2, (by + ey) / 2), (ex, ey)], w=15, seed=240 + k, col=BONE, op=0.15,
                       taper=(0.05, 0.25), wobble=0.4))
    o.append("".join(hp))
    # drops and rivulets ON the glass (in front of everything outside)
    for k in range(26):
        sx = r.uniform(x0 + 6, x1 - 6)
        sy = r.uniform(y0 + 10, y1 - 140)
        pts = [(sx, sy)]
        for j in range(8):
            sx += r.uniform(-4, 4)
            sy += r.uniform(10, 22)
            pts.append((sx, sy))
        o.append(line(pts, w=r.uniform(2.6, 4.2), seed=260 + k, col="#8FA39F", op=0.38, taper=(0.1, 0.05), wobble=0.5))
        o.append(f'<ellipse cx="{f1(sx)}" cy="{f1(sy + 4)}" rx="3.8" ry="4.8" fill="#C9D3CB" fill-opacity="0.45"/>')
    for k in range(120):
        dx_, dy_ = r.uniform(x0, x1), r.uniform(y0, y1)
        rr = r.uniform(1.6, 4.2)
        o.append(f'<circle cx="{f1(dx_)}" cy="{f1(dy_)}" r="{f1(rr)}" fill="#0B151A" fill-opacity="0.35"/>')
        o.append(f'<circle cx="{f1(dx_ - rr * 0.3)}" cy="{f1(dy_ - rr * 0.35)}" r="{f1(rr * 0.42)}" fill="#D9E1D6"'
                 f' fill-opacity="0.55"/>')
    return clip([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "".join(o), smooth=False)


def window():
    x0, y0, x1, y1 = WIN
    gx0, gy0, gx1, gy1 = GLASS_R
    out = []
    frame_c = "#2A3A40"
    # deep reveal (the wall's thickness) on the left side of the opening, lit by the room
    out.append(fill([(x0 - 26, y0 - 26), (x0, y0), (x0, y1), (x0 - 26, y1 + 22)], "#4F666B", smooth=False))
    out.append(fill([(x0, y0), (x1 + 20, y0), (x1 + 20, y1), (x0, y1)], frame_c, smooth=False))
    out.append(outside())
    # mullions and muntins of the sash
    bars = [(892, gy0, 906, gy1), (gx0, 300, gx1, 314), (gx0, 500, gx1, 522)]
    for k, (a, b, c, d) in enumerate(bars):
        out.append(fill([(a, b), (c, b), (c, d), (a, d)], frame_c, smooth=False))
        out.append(fill([(a, b), (a + 4, b), (a + 4, d), (a, d)] if c - a < 30 else [(a, b), (c, b), (c, b + 4), (a, b + 4)],
                        "#40545A", smooth=False))
    # chipped paint on the frame: flecks of bare wood
    r = rng(301)
    for k in range(40):
        if k % 3:
            cx, cy = r.uniform(x0, x1), (r.uniform(y0, gy0) if r.uniform() < 0.5 else r.uniform(gy1, y1))
        else:
            cx, cy = (r.uniform(x0, gx0) if r.uniform() < 0.5 else r.uniform(892, 906)), r.uniform(y0, y1)
        s = r.uniform(2, 6)
        out.append(fill([(cx - s, cy), (cx, cy - s * 0.5), (cx + s * 0.8, cy + 0.3 * s), (cx, cy + s * 0.6)], "#6A4A2E",
                        smooth=False))
    # ink: frame edges and bars
    out.append(line([(x0, y0), (x0 + 1, y1)], w=4.2, seed=310))
    out.append(line([(x0, y0), (x1 + 20, y0 + 1)], w=4.0, seed=311))
    out.append(line([(gx0, gy0), (gx0, gy1)], w=3.4, seed=312))
    out.append(line([(gx0, gy0), (gx1 + 10, gy0)], w=3.2, seed=313))
    out.append(line([(gx0, gy1), (gx1 + 10, gy1)], w=3.6, seed=314))
    for k, (a, b, c, d) in enumerate(bars):
        if c - a < 30:
            out.append(line([(a, b), (a, d)], w=2.6, seed=320 + k))
            out.append(line([(c, b), (c, d)], w=3.0, seed=330 + k))
        else:
            out.append(line([(a, b), (c, b)], w=2.6, seed=340 + k))
            out.append(line([(a, d), (c, d)], w=3.0, seed=350 + k))
    # sash lock (brass) on the meeting rail
    out.append(fill([(870, 492), (930, 492), (934, 504), (866, 504)], BRASS, smooth=False))
    out.append(f'<circle cx="902" cy="489" r="9" fill="{BRASS}"/>')
    out.append(f'<circle cx="899" cy="486" r="3" fill="{light(BRASS)}"/>')
    out.append(line([(866, 504), (934, 504)], w=2.4, seed=360))
    # sill
    out.append(fill([(x0 - 40, SILL_Y - 4), (x1 + 20, SILL_Y - 4), (x1 + 20, SILL_Y + 26), (x0 - 46, SILL_Y + 26)], WOOD,
                    smooth=False))
    out.append(fill([(x0 - 40, SILL_Y - 4), (x1 + 20, SILL_Y - 4), (x1 + 20, SILL_Y + 3), (x0 - 40, SILL_Y + 3)],
                    light(WOOD), smooth=False))
    out.append(fill([(x0 - 46, SILL_Y + 18), (x1 + 20, SILL_Y + 18), (x1 + 20, SILL_Y + 26), (x0 - 46, SILL_Y + 26)],
                    dark(WOOD), smooth=False))
    out.append(woodgrain(x0 - 30, SILL_Y, x1, SILL_Y + 16, 370, dark(WOOD), rows=2, knots=1, op=0.7))
    out.append(line([(x0 - 40, SILL_Y - 4), (x1 + 20, SILL_Y - 5)], w=3.6, seed=371))
    out.append(line([(x0 - 46, SILL_Y + 26), (x1 + 20, SILL_Y + 27)], w=4.0, seed=372))
    # a tin can on the sill with a dead geranium (stalks and curled leaves)
    cx = 1010
    out.append(fill([(cx - 26, SILL_Y - 62), (cx + 26, SILL_Y - 62), (cx + 24, SILL_Y - 4), (cx - 24, SILL_Y - 4)],
                    "#6E7A74", smooth=False))
    out.append(fill([(cx + 8, SILL_Y - 62), (cx + 26, SILL_Y - 62), (cx + 24, SILL_Y - 4), (cx + 6, SILL_Y - 4)],
                    "#4B5651", smooth=False))
    for k in range(4):
        out.append(dash_row((cx - 24, SILL_Y - 52 + k * 13), (cx + 24, SILL_Y - 52 + k * 13), 380 + k, "#4B5651",
                            dash=(4, 8), gap=(3, 5), w=1.4))
    out.append(outline([(cx - 26, SILL_Y - 62), (cx + 26, SILL_Y - 62), (cx + 24, SILL_Y - 4), (cx - 24, SILL_Y - 4)],
                       w=3.2, seed=385, smooth=False))
    for k, (ex, ey) in enumerate([(-40, -150), (-5, -175), (30, -140), (52, -112)]):
        stalk = [(cx + k * 6 - 8, SILL_Y - 62), (cx + ex * 0.4, SILL_Y - 62 + ey * 0.55), (cx + ex, SILL_Y - 62 + ey * 0.8 + 30)]
        out.append(line(stalk, w=3.0, seed=390 + k, col="#3E3A22"))
        lx, ly = stalk[-1]
        out.append(fill([(lx, ly), (lx + 16, ly + 4), (lx + 18, ly + 18), (lx + 4, ly + 22), (lx - 6, ly + 10)], "#5A5230",
                        seed=395 + k))
        out.append(outline([(lx, ly), (lx + 16, ly + 4), (lx + 18, ly + 18), (lx + 4, ly + 22), (lx - 6, ly + 10)], w=2.2,
                           seed=400 + k))
    return "".join(out)


def radiator():
    """cast-iron radiator under the window: columns, top caps, a valve; rust ticks"""
    out = []
    x0, x1, y0, y1 = 760, 1100, 1010, 1296
    body = "#3F4A48"
    out.append(fill([(x0 - 6, y1), (x1, y1), (x1, y1 + 8), (x0 - 6, y1 + 8)], "#1A1F1E", smooth=False))
    for k, x in enumerate(np.arange(x0, x1, 34)):
        col = [(x + 3, y0 + 14), (x + 29, y0 + 14), (x + 31, y0 + 30), (x + 29, y1 - 26), (x + 31, y1 - 8),
               (x + 3, y1 - 8), (x + 1, y1 - 26), (x + 3, y0 + 30)]
        out.append(fill(col, body, smooth=False))
        out.append(fill([(x + 21, y0 + 16), (x + 29, y0 + 16), (x + 29, y1 - 10), (x + 21, y1 - 10)], "#2B3332",
                        smooth=False))
        out.append(fill([(x + 5, y0 + 18), (x + 9, y0 + 18), (x + 9, y1 - 14), (x + 5, y1 - 14)], "#5E6B67", smooth=False))
        # cast bead decoration: short dash rows
        for j in range(6):
            yy = y0 + 50 + j * 36
            out.append(dash_row((x + 10, yy), (x + 22, yy), 500 + k * 10 + j, "#26302E", dash=(3, 5), gap=(2, 4), w=1.6))
        out.append(outline(col, w=2.6, seed=520 + k, smooth=False, breaks=1))
        # rust ticks running down from the top
        out.append(fine([(x + 14, y0 + 30), (x + 15, y0 + 52)], w=2.2, seed=540 + k, op=0.7))
    # top and bottom pipes
    out.append(fill([(x0 - 8, y0 + 6), (x1, y0 + 6), (x1, y0 + 20), (x0 - 8, y0 + 20)], "#4E5A57", smooth=False))
    out.append(line([(x0 - 8, y0 + 6), (x1, y0 + 6)], w=3.0, seed=560))
    out.append(line([(x0 - 8, y0 + 20), (x1, y0 + 21)], w=2.6, seed=561))
    # the valve wheel at the left end
    out.append(line([(x0 - 8, y1 - 30), (x0 - 40, y1 - 30)], w=12, seed=562, col="#4E5A57", taper=(0.01, 0.01)))
    out.append(f'<circle cx="{x0 - 44}" cy="{y1 - 30}" r="16" fill="{BRASS}"/>')
    out.append(f'<circle cx="{x0 - 44}" cy="{y1 - 30}" r="7" fill="{dark(BRASS)}"/>')
    out.append(f'<circle cx="{x0 - 48}" cy="{y1 - 35}" r="3" fill="{light(BRASS)}"/>')
    return "".join(out)


def clock():
    """electric wall clock at 3:13"""
    cx, cy, R = 470, 205, 86
    out = []
    # hard cast shadow up and to the right (lamp is low left)
    out.append(f'<circle cx="{cx + 22}" cy="{cy - 26}" r="{R + 6}" fill="#1E2E35" fill-opacity="0.75"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 6}" fill="{WOOD}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R - 6}" fill="{BONE}"/>')
    # inner shade crescent on the face (top-right, away from the lamp)
    out.append(f'<path d="M{cx - R + 6},{cy} A{R - 6},{R - 6} 0 0 1 {cx + R - 6},{cy} '
               f'A{R - 6},{R - 18} 0 0 0 {cx - R + 6},{cy}Z" fill="{dark(BONE)}" transform="rotate(30 {cx} {cy})"/>')
    for k in range(60):
        a = np.radians(k * 6)
        r0 = R - 16 if k % 5 == 0 else R - 11
        p0 = (cx + np.sin(a) * r0, cy - np.cos(a) * r0)
        p1 = (cx + np.sin(a) * (R - 8), cy - np.cos(a) * (R - 8))
        out.append(line([p0, p1], w=3.0 if k % 5 == 0 else 1.6, seed=600 + k, smooth=False, taper=(0.2, 0.2),
                        wobble=0.1))
    for n in (12, 3, 6, 9):
        a = np.radians(n * 30)
        out.append(f'<text x="{f1(cx + np.sin(a) * (R - 32))}" y="{f1(cy - np.cos(a) * (R - 32) + 8)}" '
                   f'font-family="DejaVu Serif" font-weight="bold" font-size="22" fill="{INK}" text-anchor="middle">{n}</text>')
    # hands: 3:13
    mh = np.radians(13 * 6)
    hh = np.radians(3 * 30 + 13 * 0.5)
    out.append(line([(cx - np.sin(hh) * 10, cy + np.cos(hh) * 10), (cx + np.sin(hh) * 44, cy - np.cos(hh) * 44)], w=7,
                    seed=670, taper=(0.05, 0.6)))
    out.append(line([(cx - np.sin(mh) * 14, cy + np.cos(mh) * 14), (cx + np.sin(mh) * 66, cy - np.cos(mh) * 66)], w=5,
                    seed=671, taper=(0.05, 0.7)))
    out.append(line([(cx, cy + 20), (cx, cy - 70)], w=1.4, seed=672, col=ACCENT, taper=(0.1, 0.2)))
    out.append(f'<circle cx="{cx}" cy="{cy}" r="5" fill="{INK}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="{R + 6}" fill="none"/>')
    rim = [(cx + np.cos(t) * (R + 6), cy + np.sin(t) * (R + 6)) for t in np.linspace(0, 2 * np.pi, 24, endpoint=False)]
    out.append(outline(rim, w=4.4, seed=673, breaks=2))
    rim2 = [(cx + np.cos(t) * (R - 6), cy + np.sin(t) * (R - 6)) for t in np.linspace(0, 2 * np.pi, 24, endpoint=False)]
    out.append(outline(rim2, w=2.6, seed=674, breaks=2))
    # glass glint
    out.append(line([(cx - 48, cy - 40), (cx - 30, cy - 58)], w=5, seed=675, col="#FFFFFF", op=0.5))
    # cord hanging down to an outlet
    out.append(line([(cx + 4, cy + R + 4), (cx + 10, cy + R + 90), (cx - 4, cy + R + 200), (cx + 2, 520)], w=3.4,
                    seed=676, col=UMBER))
    return "".join(out)


def notice():
    """typed rules sheet pinned to the wall, one corner curling"""
    x0, y0, x1, y1 = 150, 40, 360, 300
    out = []
    out.append(fill([(x0 + 22, y0 - 30), (x1 + 26, y0 - 26), (x1 + 20, y1 - 30), (x0 + 30, y1 - 24)], "#1E2E35", smooth=False,
                    op=0.7))
    sheet = [(x0, y0), (x1, y0 + 4), (x1 - 4, y1 - 36), (x1 - 40, y1), (x0 + 4, y1 + 2)]
    out.append(fill(sheet, BONE, smooth=False))
    out.append(fill([(x1 - 4, y1 - 36), (x1 - 40, y1), (x1 - 30, y1 - 30)], dark(BONE), smooth=False))
    out.append(fill([(x0 + 120, y0 + 2), (x1, y0 + 4), (x1 - 4, y1 - 36), (x1 - 40, y1), (x0 + 150, y1)], "#D6C8A8",
                    smooth=False, op=0.6))
    out.append(f'<text x="{x0 + 105}" y="{y0 + 34}" font-family="DejaVu Serif" font-weight="bold" font-size="17" '
               f'fill="{INK}" text-anchor="middle" transform="rotate(0.8 {x0} {y0})">NIGHT OPERATORS</text>')
    rules = ["1. Answer every lamp.", "2. Log every call.", "3. Do not answer", "    Line 13.", "4. If Line 13 lights,",
             "    do not ans"]
    for k, t in enumerate(rules):
        out.append(f'<text x="{x0 + 14}" y="{y0 + 66 + k * 27}" font-family="DejaVu Sans Mono" font-size="15" '
                   f'fill="{INK}" fill-opacity="0.85" transform="rotate(0.8 {x0} {y0})">{t}</text>')
    # the last rule was scratched out in pencil, hard
    out.append(line([(x0 + 18, y0 + 196), (x0 + 150, y0 + 190), (x0 + 30, y0 + 202), (x0 + 160, y0 + 198)], w=2.6,
                    seed=701, col="#4A4A44", op=0.8, smooth=False))
    out.append(outline(sheet, w=3.0, seed=702, smooth=False, breaks=2))
    out.append(line([(x1 - 4, y1 - 36), (x1 - 30, y1 - 30), (x1 - 40, y1)], w=2.2, seed=703, smooth=False))
    # pin with a red head
    out.append(f'<circle cx="{x0 + 104}" cy="{y0 + 10}" r="7" fill="{ACCENT}"/>')
    out.append(f'<circle cx="{x0 + 102}" cy="{y0 + 8}" r="2.4" fill="{light(ACCENT)}"/>')
    return "".join(out)


def background():
    return wall() + notice() + clock() + window() + radiator()


def glass_mask():
    x0, y0, x1, y1 = GLASS_R
    return f'<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{y1 - y0}" fill="#fff"/>'
