"""SETS: Kishan's one-room home in Sonwadi (night, kerosene lamp) and Shinde Saheb's depot office (morning).

HOME (1080x1920): lime-washed blue-green wall, peeling; on the left the wooden door to the lane (doorstep, the
threshold where the wet army-boot footprints come in, ep3); centre-low the wooden table with the kerosene lamp (KEY,
warm, low) where Pinu does homework / draws (c1 sits at the table, behind it); on the right the cot with a cotton
quilt (Pinu sleeps there: st cot='pinu' bakes nothing, a c-slot figure lies under the 'quilt' front layer); on the
wall a framed photograph of Kishan's late wife with a sandalwood garland (respectful), a 1996 calendar, a nail with
Kishan's conductor bag, a steel trunk under the cot.
st: footprints (wet boot prints from the door to the cot), door_open, dawn (blue light from the door), drawing
(Pinu's bus drawing on the table), fees (the fee slip on the table), lamp (True)

DEPOT (office): Shinde's desk with ledgers, a phone, a tea glass; the drawer (red logbook); a big barred window onto
the bus yard (bus 4417 parked, morning light: KEY from the window, upper left); a steel almirah; wall calendar, a
ceiling fan; a framed 'ROUTE 13' route chart. c1 = Shinde behind the desk, c2 = a visitor (Kishan/Tukaram) at the
right, standing.
"""
import numpy as np
from shapely.geometry import Polygon
from kit import fill, outline, clip, crack, rng, woodgrain, damask, dots as _dots, ticks as _ticks
from ink import ink, f1
from body import rod
from set_cab import text
from palette import (INK, BONE, COOL, WARM, ACCENT, WOOD, STEEL, TIN, SAREE_R, KHAKI, WHITE, GOLD, BUSRED, STONE,
                     dark, light)

LAMP = (470, 1120)        # kerosene lamp flame (home key)
WIN_D = (60, 360, 520, 980)   # depot window
DEPOT_KEY = (250, 520)


def dots(region, *a, **k):
    return _dots(Polygon(region), *a, **k)


def ticks(region, *a, **k):
    return _ticks(Polygon(region), *a, **k)


WALL = "#6E8C86"
WALL_D = "#4E6A66"


def _wall(x0, y0, x1, y1, seed, col=WALL):
    o = [fill([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col, smooth=False)]
    r = rng(seed)
    for k in range(9):     # peeling lime-wash patches showing the brown plaster
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        s = r.uniform(20, 70)
        o.append(fill([(x, y), (x + s, y - s * 0.3), (x + s * 1.3, y + s * 0.4), (x + s * 0.4, y + s * 0.7)], "#8A7A62",
                      wob=3, seed=seed + k, op=0.55))
    o.append(ticks([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 160, seed + 50, dark(col), ang=1.4, ln=(6, 14), w=2, op=0.35))
    # damp stain rising from the floor
    o.append(fill([(x0, y1), (x0, y1 - 160), (x0 + 300, y1 - 120), (x1 * 0.7, y1 - 190), (x1, y1 - 130), (x1, y1)], "#3E524E",
                  wob=5, seed=seed + 60, op=0.45))
    return "".join(o)


# ===================================================================================== HOME
def home_bg(st):
    o = [_wall(0, 0, 1080, 1500, 2000)]
    # ceiling beam + tin roof edge
    o.append(fill([(0, 0), (1080, 0), (1080, 110), (0, 140)], "#3A2C22", smooth=False))
    o.append(woodgrain(0, 60, 1080, 130, 2001, "#241A12", op=0.6))
    # floor: cow-dung-plastered / cement, cool grey-brown
    o.append(fill([(0, 1500), (1080, 1500), (1080, 1920), (0, 1920)], "#5A4E42", smooth=False))
    o.append(ink([(0, 1500), (1080, 1500)], w=5, seed=2002, color=INK, taper=(0.01, 0.01)))
    # the door (left): heavy wooden door, ajar or shut, the doorstep
    dx0, dx1, dy0, dy1 = 0, 250, 420, 1560
    o.append(fill([(dx0, dy0), (dx1, dy0), (dx1, dy1), (dx0, dy1)], "#2A1E16", smooth=False))
    if st.get("door_open") or st.get("dawn"):
        out = "#6A8CA0" if st.get("dawn") else "#1A2630"
        o.append(fill([(dx0, dy0 + 10), (dx1 - 70, dy0 + 10), (dx1 - 70, dy1), (dx0, dy1)], out, smooth=False))
        o.append(fill([(dx1 - 70, dy0), (dx1 + 40, dy0 + 40), (dx1 + 40, dy1 + 30), (dx1 - 70, dy1)], WOOD, smooth=False))
        o.append(woodgrain(dx1 - 66, dy0 + 40, dx1 + 36, dy1, 2003, dark(WOOD), horizontal=False))
    else:
        o.append(fill([(dx0 + 10, dy0 + 10), (dx1 - 10, dy0 + 10), (dx1 - 10, dy1), (dx0 + 10, dy1)], WOOD, smooth=False))
        o.append(woodgrain(dx0 + 14, dy0 + 14, dx1 - 14, dy1, 2004, dark(WOOD), horizontal=False))
        o.append(f'<circle cx="{dx1 - 40}" cy="{(dy0 + dy1) / 2}" r="10" fill="{STEEL}"/>')
    o.append(outline([(dx0, dy0), (dx1, dy0), (dx1, dy1), (dx0, dy1)], w=5, seed=2005, smooth=False))
    o.append(fill([(0, dy1), (dx1 + 60, dy1), (dx1 + 80, dy1 + 40), (0, dy1 + 40)], STONE, smooth=False))   # the doorstep
    # the wife's photograph with a sandalwood garland (centre-left, above the table)
    px, py = 420, 520
    o.append(fill([(px - 90, py - 120), (px + 90, py - 120), (px + 90, py + 110), (px - 90, py + 110)], "#3A2416", smooth=False))
    o.append(fill([(px - 72, py - 102), (px + 72, py - 102), (px + 72, py + 92), (px - 72, py + 92)], "#B8A888", smooth=False))
    o.append(fill([(px - 40, py + 92), (px - 46, py + 20), (px - 26, py - 10), (px + 26, py - 10), (px + 46, py + 20),
                   (px + 40, py + 92)], "#4A4A44", smooth=True))                 # her shoulders (sepia print)
    o.append(f'<ellipse cx="{px}" cy="{py - 44}" rx="30" ry="38" fill="#7A6A56"/>')
    o.append(fill([(px - 34, py - 60), (px, py - 92), (px + 34, py - 60), (px + 30, py - 30), (px - 30, py - 30)], "#2E2A26"))
    o.append(f'<circle cx="{px}" cy="{py - 58}" r="4" fill="{ACCENT}"/>')
    o.append(outline([(px - 90, py - 120), (px + 90, py - 120), (px + 90, py + 110), (px - 90, py + 110)], w=4, seed=2006,
                     smooth=False))
    g = [(px - 96 + k * 12, py - 112 + 150 * np.sin(np.pi * k / 16) ** 0.8) for k in range(17)]
    for k, (gx, gy) in enumerate(g):
        o.append(f'<circle cx="{f1(gx)}" cy="{f1(gy)}" r="9" fill="#C8A070"/><circle cx="{f1(gx - 2)}" cy="{f1(gy - 2)}" r="3" fill="#E8C898"/>')
    # 1996 calendar
    o.append(fill([(640, 300), (800, 300), (800, 520), (640, 520)], "#E6DCC4", smooth=False))
    o.append(fill([(640, 300), (800, 300), (800, 380), (640, 380)], "#B84A3A", smooth=False))
    o.append(text(720, 352, "1996", 34, "#F2E6D0", "DejaVu Sans"))
    for k in range(5):
        for j in range(6):
            o.append(f'<rect x="{652 + j * 24}" y="{396 + k * 24}" width="16" height="12" fill="#8A7A62" fill-opacity="0.5"/>')
    o.append(outline([(640, 300), (800, 300), (800, 520), (640, 520)], w=3, seed=2007, smooth=False))
    # nail with the conductor's leather bag hanging
    o.append(fill([(880, 520), (980, 520), (990, 660), (870, 660)], "#5A3420", seed=2008))
    o.append(ink([(884, 520), (930, 430), (976, 520)], w=6, seed=2009, color="#3A2014"))
    o.append(outline([(880, 520), (980, 520), (990, 660), (870, 660)], w=3, seed=2010))
    # the cot (right): wooden frame, rope weave, quilt; the steel trunk under it
    o.append(fill([(640, 1240), (1080, 1210), (1080, 1300), (640, 1330)], WOOD, smooth=False))
    o.append(fill([(660, 1300), (690, 1300), (690, 1560), (660, 1560)], dark(WOOD), smooth=False))
    o.append(fill([(1040, 1280), (1070, 1280), (1070, 1540), (1040, 1540)], dark(WOOD), smooth=False))
    o.append(fill([(720, 1380), (1030, 1370), (1030, 1540), (720, 1550)], TIN, smooth=False))
    o.append(fill([(720, 1380), (1030, 1370), (1030, 1400), (720, 1410)], light(TIN), smooth=False))
    o.append(outline([(720, 1380), (1030, 1370), (1030, 1540), (720, 1550)], w=3, seed=2011, smooth=False))
    o.append(fill([(660, 1160), (1080, 1130), (1080, 1230), (660, 1250)], "#A8B4BC", smooth=True, wob=2))   # pillow+sheet
    # wet footprints from the door to the cot
    if st.get("footprints"):
        for k in range(9):
            t = k / 8
            x = 200 + 560 * t + (14 if k % 2 else -14)
            y = 1600 + 90 * np.sin(t * 3) - 120 * t
            o.append(boot_print(x, y, 0.8 + 0.2 * (1 - t), -0.25 + 0.4 * t, 2100 + k))
    # floor: a mat, Pinu's school bag
    o.append(fill([(200, 1700), (640, 1680), (680, 1860), (160, 1880)], "#8A6A3A", smooth=False, op=0.8))
    for k in range(9):
        o.append(ink([(200 + k * 50, 1700), (170 + k * 56, 1880)], w=2, seed=2200 + k, color="#5A4422", opacity=0.6))
    return "".join(o)


def boot_print(x, y, s, ang, seed):
    """a wet army-boot print: ribbed sole + heel, water sheen"""
    c, sn = np.cos(ang), np.sin(ang)
    R = lambda pts: [(x + (a * c - b * sn) * s, y + (a * sn + b * c) * s) for a, b in pts]
    sole = R([(-18, -40), (18, -40), (22, -6), (14, 6), (-14, 6), (-22, -6)])
    heel = R([(-15, 14), (15, 14), (15, 38), (-15, 38)])
    o = [fill(sole, "#38464A", seed=seed, op=0.8), fill(heel, "#38464A", seed=seed + 1, op=0.8)]
    for k in range(5):
        a, b = R([(-16, -34 + k * 8), (16, -34 + k * 8)])
        o.append(ink([a, b], w=2.2 * s, seed=seed + 5 + k, color="#1E2628", opacity=0.6, taper=(0.1, 0.1)))
    a, b = R([(-10, -30), (-12, 0)])
    o.append(ink([a, b], w=3 * s, seed=seed + 20, color="#A8C0C4", opacity=0.6, taper=(0.3, 0.3)))
    return "".join(o)


def home_table(st):
    """front layer: the wooden table across the bottom-centre, the lamp, books, the drawing / fee slip"""
    o = []
    top = [(200, 1180), (760, 1170), (800, 1250), (160, 1262)]
    o.append(fill(top, WOOD, smooth=False))
    o.append(woodgrain(170, 1176, 790, 1258, 2300, dark(WOOD), op=0.5))
    o.append(fill([(160, 1262), (800, 1250), (800, 1290), (160, 1302)], dark(WOOD), smooth=False))
    for lx in (190, 760):
        o.append(fill([(lx, 1290), (lx + 30, 1290), (lx + 28, 1620), (lx + 4, 1620)], dark(WOOD), smooth=False))
    o.append(outline(top + [(800, 1290), (160, 1302)], w=4, seed=2301, smooth=False))
    # school books + slate
    o.append(fill([(230, 1200), (360, 1194), (366, 1232), (226, 1238)], "#3A5A7A", smooth=False))
    o.append(fill([(240, 1186), (350, 1182), (354, 1200), (236, 1204)], "#C8B890", smooth=False))
    if st.get("drawing"):
        o.append(fill([(560, 1196), (740, 1190), (748, 1244), (552, 1250)], "#EDE4CC", smooth=False))
        o.append(fill([(590, 1208), (700, 1205), (702, 1230), (588, 1233)], BUSRED, smooth=False))
        o.append(f'<circle cx="610" cy="1236" r="7" fill="{INK}"/><circle cx="684" cy="1234" r="7" fill="{INK}"/>')
    if st.get("fees"):
        o.append(fill([(560, 1200), (720, 1196), (724, 1240), (556, 1244)], "#E6DCC4", smooth=False))
        o.append(text(640, 1226, "FEES DUE", 16, ACCENT, "DejaVu Sans"))
    # the kerosene lamp (hurricane lantern): tin base, glass chimney, wire guard
    lx, ly = LAMP
    o.append(fill([(lx - 46, 1200), (lx + 46, 1200), (lx + 40, 1160), (lx - 40, 1160)], TIN, smooth=False))
    o.append(fill([(lx - 30, 1160), (lx + 30, 1160), (lx + 36, 1090), (lx + 24, 1040), (lx - 24, 1040), (lx - 36, 1090)],
                  "#C8B888", smooth=True, op=0.55))
    o.append(fill([(lx - 22, 1040), (lx + 22, 1040), (lx + 18, 1020), (lx - 18, 1020)], TIN, smooth=False))
    o.append(ink([(lx - 34, 1160), (lx - 40, 1090), (lx - 22, 1030)], w=3, seed=2310, color=INK))
    o.append(ink([(lx + 34, 1160), (lx + 40, 1090), (lx + 22, 1030)], w=3, seed=2311, color=INK))
    o.append(ink([(lx - 20, 1020), (lx, 980), (lx + 20, 1020)], w=3, seed=2312, color=INK))
    o.append(outline([(lx - 46, 1200), (lx + 46, 1200), (lx + 40, 1160), (lx - 40, 1160)], w=3, seed=2313, smooth=False))
    return "".join(o)


def home_flame(st):
    lx, ly = LAMP
    return (f'<ellipse cx="{lx}" cy="{ly}" rx="9" ry="20" fill="#fff"/>'
            f'<ellipse cx="{lx}" cy="{ly + 14}" rx="16" ry="8" fill="#fff"/>')


def quilt(st):
    """the quilt over a sleeping figure on the cot (front layer)"""
    q = [(700, 1190), (820, 1150), (980, 1150), (1080, 1170), (1080, 1270), (690, 1290)]
    o = [fill(q, "#8E4A3A", wob=3, seed=2400)]
    r = rng(2401)
    for k in range(6):
        y = 1170 + k * 18
        o.append(ink([(700, y + 10), (1080, y - 6)], w=2, seed=2402 + k, color="#E8C8A0", opacity=0.45,
                     taper=(0.05, 0.05)))
    o.append(outline(q, w=4, seed=2410))
    return "".join(o)


# ===================================================================================== DEPOT
def depot_bg(st):
    o = [_wall(0, 0, 1080, 1460, 2500, col="#7E8A70")]
    o.append(fill([(0, 1460), (1080, 1460), (1080, 1920), (0, 1920)], "#5E5648", smooth=False))
    # window onto the bus yard: morning
    x0, y0, x1, y1 = WIN_D
    o.append(fill([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], "#C8D4C8", smooth=False))
    o.append(fill([(x0, 700), (x1, 690), (x1, y1), (x0, y1)], "#8E8E7E", smooth=False))   # yard ground
    o.append(fill([(x0, 560), (x1, 540), (x1, 700), (x0, 720)], "#A8B4A4", smooth=False))   # far wall / trees
    # bus 4417 parked in the yard (side view, front at right)
    bx, by = 290, 820
    o.append(fill([(bx - 220, by), (bx - 220, by - 170), (bx + 200, by - 170), (bx + 230, by - 130), (bx + 230, by)], BUSRED,
                  smooth=False))
    o.append(fill([(bx - 220, by - 76), (bx + 230, by - 76), (bx + 230, by - 58), (bx - 220, by - 58)], BONE, smooth=False))
    for k in range(7):
        wx = bx - 210 + k * 58
        o.append(fill([(wx, by - 156), (wx + 46, by - 156), (wx + 46, by - 92), (wx, by - 92)], "#2A3438", smooth=False))
    o.append(text(bx - 20, by - 62, "4417", 18, INK, "DejaVu Sans"))
    o.append(f'<circle cx="{bx - 130}" cy="{by}" r="26" fill="#141210"/><circle cx="{bx + 140}" cy="{by}" r="26" fill="#141210"/>')
    # window bars + frame
    for k in range(1, 6):
        x = x0 + (x1 - x0) * k / 6
        o.append(rod((x, y0), (x, y1), 7, 7, STEEL, 2510 + k))
    o.append(fill([(x0 - 24, y0 - 24), (x1 + 24, y0 - 24), (x1 + 24, y0), (x0 - 24, y0)], "#3A4A3A", smooth=False))
    o.append(fill([(x0 - 24, y1), (x1 + 24, y1), (x1 + 34, y1 + 30), (x0 - 34, y1 + 30)], "#4A5A4A", smooth=False))
    o.append(outline([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], w=5, seed=2520, smooth=False))
    # route chart on the wall
    o.append(fill([(620, 300), (960, 300), (960, 600), (620, 600)], "#E6DCC4", smooth=False))
    o.append(text(790, 340, "ROUTE 13", 30, INK, "DejaVu Sans"))
    pts = [(650, 560), (700, 500), (760, 520), (800, 450), (860, 470), (930, 380)]
    o.append(ink(pts, w=4, seed=2521, color=ACCENT))
    for k, (x, y) in enumerate(pts):
        o.append(f'<circle cx="{x}" cy="{y}" r="6" fill="{INK}"/>')
    o.append(text(650, 590, "SONWADI", 14, INK, "DejaVu Sans", anchor="start"))
    o.append(text(930, 370, "GHATMALI", 14, INK, "DejaVu Sans"))
    o.append(outline([(620, 300), (960, 300), (960, 600), (620, 600)], w=3, seed=2522, smooth=False))
    # steel almirah (right)
    o.append(fill([(860, 700), (1080, 700), (1080, 1460), (860, 1460)], "#7A8070", smooth=False))
    o.append(ink([(970, 710), (970, 1450)], w=3, seed=2530, color=INK))
    o.append(outline([(860, 700), (1080, 700), (1080, 1460), (860, 1460)], w=4, seed=2531, smooth=False))
    # ceiling fan blade shadows at the top
    o.append(fill([(380, 0), (700, 0), (560, 60)], "#3A3A30", smooth=False, op=0.6))
    return "".join(o)


def depot_desk(st):
    """front: the desk across the bottom; ledgers, phone, tea glass, the drawer (open + red logbook if st open)"""
    o = []
    top = [(80, 1240), (1000, 1220), (1060, 1320), (30, 1344)]
    o.append(fill(top, "#5A3A22", smooth=False))
    o.append(woodgrain(40, 1230, 1050, 1340, 2600, "#3A2414", op=0.5))
    o.append(fill([(30, 1344), (1060, 1320), (1060, 1920), (30, 1920)], "#4A2E1A", smooth=False))
    o.append(outline(top, w=4, seed=2601, smooth=False))
    # drawer
    dx0, dy0 = 560, 1420
    if st.get("drawer_open"):
        o.append(fill([(dx0 - 20, dy0 - 10), (dx0 + 360, dy0 - 20), (dx0 + 400, dy0 + 120), (dx0 - 40, dy0 + 140)], "#2A1A10",
                      smooth=False))
        o.append(fill([(dx0 + 60, dy0 + 10), (dx0 + 300, dy0 + 4), (dx0 + 310, dy0 + 90), (dx0 + 50, dy0 + 96)], "#8E2222",
                      smooth=False))                                    # the red logbook
        o.append(fill([(dx0 + 66, dy0 + 14), (dx0 + 90, dy0 + 13), (dx0 + 84, dy0 + 92), (dx0 + 58, dy0 + 93)], "#5A1414",
                      smooth=False))
    o.append(fill([(dx0, dy0), (dx0 + 340, dy0 - 8), (dx0 + 340, dy0 + 130), (dx0, dy0 + 138)], "#5A3A22", smooth=False))
    o.append(fill([(dx0 + 150, dy0 + 60), (dx0 + 190, dy0 + 58), (dx0 + 190, dy0 + 72), (dx0 + 150, dy0 + 74)], GOLD,
                  smooth=False))                                       # keyhole plate
    o.append(outline([(dx0, dy0), (dx0 + 340, dy0 - 8), (dx0 + 340, dy0 + 130), (dx0, dy0 + 138)], w=3, seed=2602, smooth=False))
    # ledgers stack, black phone, tea glass, rubber stamp
    o.append(fill([(120, 1200), (380, 1194), (386, 1250), (116, 1256)], "#3A4A6A", smooth=False))
    o.append(fill([(130, 1170), (370, 1166), (374, 1200), (126, 1204)], "#6A3A2A", smooth=False))
    o.append(fill([(700, 1190), (840, 1186), (850, 1244), (690, 1248)], "#141414", smooth=True))
    o.append(fill([(706, 1170), (836, 1166), (842, 1190), (700, 1194)], "#262626", smooth=True))
    o.append(fill([(900, 1150), (950, 1150), (946, 1236), (904, 1236)], "#C8A878", smooth=False, op=0.8))   # tea glass
    o.append(fill([(904, 1180), (946, 1180), (946, 1236), (904, 1236)], "#9A6A3A", smooth=False, op=0.9))
    return "".join(o)
