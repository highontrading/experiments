"""Door 7 - episode-specific sets, props and the storytelling device (the wax-cylinder recording).
Everything is drawn with the engine's ink()/shape()/detail helpers and the locked palette."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2

TYPE = "Liberation Mono"
WAX = "#8A5A30"          # brown wax
WAX_DK = "#5A3A14"
WAX_HI = "#C99A56"
BRASS = OCHRE


# =========================================================================== the attic
@lru_cache(None)
def attic_static():
    """under the roof: two slopes of rafters meeting at a ridge, a round moonlit gable window, plank floor,
    trunks, a dust sheet over a chair, a dress form, a rocking horse, cobwebs. Floor line at y=1500."""
    o = [D.rect(-900, -600, 1980, 2400, "#2A2218")]
    # gable end wall (vertical boards) under the two roof slopes
    PX, PY, EY = 540, 330, 1000              # ridge peak, eaves height on the gable
    gable = [(60, 1500), (60, EY), (PX, PY), (1020, EY), (1020, 1500)]
    o.append(shape(gable, "#4A3526", seed=7700, w=5, shade=0.08, hi=0.05, smooth=False))
    for k in range(12):
        x = 100 + k * 80
        o.append(D.thin([(x, 1500), (x, PY + abs(x - PX) * 1.4 + 10)], 2.6, "#24180F", 7701 + k))
        if k % 3 == 1:
            o.append(dot(x + 30, 1300 - k * 9, 3, "#14100C") + dot(x + 30, 1000 + k * 11, 3, "#14100C"))
    # round window with moonlight and crossbars
    WX, WY, WR = 540, 760, 150
    o.append(shape(ellipse_pts(WX, WY, WR, WR, n=28), "#1F2C27", seed=7720, w=8, shade=0, hi=0))
    o.append(shape(ellipse_pts(WX + 50, WY - 50, 38, 38, n=14), PAPER, seed=7721, w=3, shade=0.12, hi=0.1))
    rng = np.random.default_rng(7722)
    for k in range(10):
        a, r = rng.uniform(0, 2 * np.pi), rng.uniform(20, WR - 20)
        o.append(dot(WX + np.cos(a) * r, WY + np.sin(a) * r, rng.uniform(1, 2.2), PAPER))
    o.append(ink([(WX - 140, WY + 70), (WX - 60, WY + 20), (WX + 20, WY + 30), (WX + 140, WY - 50)], w=7, seed=7723,
                 color="#0E0B08", taper=(0, 0.9)))
    o.append(D.thin([(WX - 150, WY), (WX + 150, WY)], 8, "#3B2A1E", 7724) + D.thin([(WX, WY - 150), (WX, WY + 150)], 8, "#3B2A1E", 7725))
    ring = ellipse_pts(WX, WY, WR + 10, WR + 10, n=28)
    o.append(ink(ring + [ring[0], ring[1]], w=20, seed=7726, color="#3B2A1E", taper=(0.01, 0.01)))
    # the two roof slopes (underside planks), then the big rafters coming at us
    sl = 1.4
    for side in (-1, 1):
        ex = PX + side * 480
        slope = [(PX, PY), (ex, EY), (ex, 1500), (PX + side * 1700, 1500), (PX + side * 1700, -700), (PX, -700)]
        o.append(shape(slope, "#3B2A1E", seed=7730 + side, w=5, shade=0.1, hi=0.05, smooth=False))
        for k in range(1, 14):                  # plank seams parallel to the eave
            d = k * 90
            o.append(D.thin([(PX + side * 0, PY - d * 1.25), (ex + side * d * 1.4, EY - d * 0.2)], 2, "#24180F",
                            7740 + k + (side > 0) * 20))
        for k in range(4):                      # rafters
            off = 140 + k * 260
            x0, y0 = PX + side * off * 0.35, PY - off
            x1, y1 = x0 + side * 1300, y0 + 1300 * sl
            o.append(shape([(x0 - 30, y0), (x0 + 30, y0), (x1 + 30 * side, y1), (x1 - 40 * side, y1 + 40)], "#4A3526",
                           seed=7760 + k + (side > 0) * 9, w=5, shade=0.25, hi=0.12, hi_col="#6A4E38", tex="ticks",
                           tex_n=8, smooth=False))
    o.append(shape([(-900, 470), (1980, 470), (1980, 520), (-900, 520)], "#4A3526", seed=7780, w=5, shade=0.25,
                   hi=0.12, hi_col="#6A4E38", tex="ticks", tex_n=12, smooth=False))     # collar beam
    o.append(D.floor(1500, 2100, 540, seed=77))
    o.append(D.cobweb(PX, 520, 260, "tl", 7790))
    o.append(D.cobweb(PX, 520, 240, "tr", 7791))
    o.append(D.cobweb(60, EY, 200, "tl", 7792))
    # junk: trunks, a dust-sheeted chair, a dress form, a rocking horse, a stack of hat boxes
    o.append(g(trunk(0), -40, 1600, 0, 1.0))
    o.append(g(trunk(1), 1130, 1560, 0, 0.85))
    o.append(g(trunk(2), 1180, 1440, 0, 0.7))
    o.append(g(sheeted_chair(), 160, 1480, 0, 0.8))
    o.append(g(dress_form(), 940, 1480, 0, 0.85))
    o.append(g(rocking_horse(), -260, 1530, 0, 0.7))
    return "".join(o)


@lru_cache(None)
def trunk(seed=0):
    cols = ("#5A4230", "#3F2D20", "#6B4A2E")
    o = [shape([(-170, 0), (-170, -180), (170, -180), (170, 0)], cols[seed % 3], seed=7800 + seed, w=5, shade=0.2, hi=0.1,
               tex="ticks", tex_n=10, smooth=False),
         shape([(-176, -180), (-160, -250), (160, -250), (176, -180)], cols[(seed + 1) % 3], seed=7801 + seed, w=5,
               shade=0.2, hi=0.12, smooth=False)]
    for x in (-110, 110):
        o.append(shape([(x - 14, -250), (x + 14, -250), (x + 14, 0), (x - 14, 0)], "#2A2018", seed=7802 + seed + x, w=3,
                       shade=0.2, hi=0.1, smooth=False))
        for y in (-220, -120, -30):
            o.append(dot(x, y, 4, OCHRE))
    o.append(shape([(-22, -200), (22, -200), (22, -160), (-22, -160)], OCHRE, seed=7805 + seed, w=3, shade=0.25, hi=0.25,
                   smooth=False))
    return "".join(o)


@lru_cache(None)
def sheeted_chair():
    pts = [(-120, 0), (-130, -200), (-90, -420), (0, -460), (90, -420), (110, -230), (160, -200), (150, 0), (80, 10),
           (0, -10), (-60, 8)]
    o = [shape(pts, "#C9BD9C", seed=7820, w=5, shade=0.2, hi=0.1, tex="ticks", tex_n=8)]
    for k in range(4):
        x = -80 + k * 55
        o.append(D.thin([(x, -380 + k * 30), (x + 6, -150), (x - 4, 0)], 2, "#8A7E60", 7821 + k))
    return "".join(o)


@lru_cache(None)
def dress_form():
    o = [D.thin([(0, 0), (0, -260)], 8, "#2A2018", 7830), D.thin([(-80, 0), (80, 0)], 8, "#2A2018", 7831)]
    o.append(shape([(-80, -260), (-100, -380), (-70, -520), (-30, -560), (30, -560), (70, -520), (100, -380), (80, -260)],
                   BRICK, seed=7832, w=5, shade=0.2, hi=0.1, tex="ticks", tex_n=8))
    o.append(shape([(-14, -560), (14, -560), (12, -600), (-12, -600)], "#2A2018", seed=7833, w=3, shade=0, hi=0,
                   smooth=False))
    for k in range(5):
        o.append(dot(0, -520 + k * 50, 4, OCHRE))
    return "".join(o)


@lru_cache(None)
def rocking_horse():
    o = [ink([(-200, 0), (0, 30), (200, 0)], w=12, seed=7840, color="#3B2A1E", taper=(0.05, 0.05))]
    for x in (-120, 120):
        o.append(D.thin([(x * 0.9, 14), (x * 0.6, -120)], 10, "#3B2A1E", 7841 + x))
    o.append(shape([(-140, -120), (120, -130), (140, -200), (-130, -200)], "#C9BD9C", seed=7843, w=4, shade=0.2, hi=0.1))
    o.append(shape([(100, -190), (180, -300), (230, -290), (200, -220), (140, -170)], "#C9BD9C", seed=7844, w=4,
                   shade=0.2, hi=0.1))
    o.append(shape([(150, -290), (110, -230), (130, -200), (170, -260)], BRICK, seed=7845, w=3, shade=0.2, hi=0.1))
    o.append(dot(196, -272, 5, INK))
    return "".join(o)


def attic(t):
    o = [attic_static()]
    # moonbeam from the round window, with dust turning in it
    o.append(D.poly([(420, 780), (660, 740), (980, 2100), (200, 2100)], "#C9D2C0", 0.12))
    o.append(D.dust_motes(t, 260, 780, 900, 1900, 40, 70, "#F7EFDC"))
    return "".join(o)


# =========================================================================== the phonograph
def phonograph(t, crank=0.0, spin=0.0, horn=True, lid=True):
    """an Edison-style cylinder phonograph: oak case, crank on the right side, brass horn flaring up-left.
    Origin = floor centre under the case. crank = handle angle (deg), spin = cylinder phase."""
    o = []
    o.append(shape([(-210, 0), (-220, -200), (220, -200), (210, 0)], "#6B4A2E", seed=7900, w=5, shade=0.18, hi=0.12,
                   hi_col="#8A5A40", tex="ticks", tex_n=10, smooth=False))
    o.append(shape([(-230, -200), (230, -200), (236, -230), (-236, -230)], "#4A3526", seed=7901, w=4, shade=0.25,
                   hi=0.15, smooth=False))
    o.append(shape([(-180, -180), (180, -180), (180, -40), (-180, -40)], "#5A4230", seed=7902, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(P.text("EDISON", 0, -96, 34, OCHRE, family="Liberation Serif", weight=700, spacing=5))
    # mechanism on top: bed plate, mandrel with the wax cylinder, feed screw, reproducer
    o.append(shape([(-200, -230), (200, -230), (190, -260), (-190, -260)], "#2A2018", seed=7903, w=3, shade=0.2, hi=0.2,
                   hi_col="#5A4F3C", smooth=False))
    o.append(g(wax_cylinder(spin, 300, 110, seed=1), 0, -330))
    o.append(D.thin([(-200, -400), (200, -400)], 6, "#8C8167", 7904))           # feed screw rod
    # reproducer (the round sound box) riding on the cylinder, and the horn
    o.append(shape(ellipse_pts(60, -420, 44, 30, n=14), BRASS, seed=7905, w=3.5, shade=0.25, hi=0.3, hi_col="#EDB65C"))
    if horn:
        o.append(D.thin([(60, -440), (40, -520), (-40, -600)], 14, "#946222", 7906))
        bell = [(-40, -580), (-120, -660), (-300, -820), (-420, -900), (-380, -1000), (-250, -980), (-120, -760), (-20, -620)]
        o.append(shape(bell, BRASS, seed=7907, w=5, shade=0.22, hi=0.18, hi_col="#EDB65C", tex="dots", tex_n=10))
        mouth = ellipse_pts(-400, -950, 40, 92, n=18, rot=0.55)
        o.append(shape(mouth, "#14100C", seed=7908, w=4, shade=0, hi=0))
        for k in range(5):                                                       # petal seams
            u = 0.2 + k * 0.16
            o.append(D.thin([(-40 - 340 * u, -600 - 330 * u), (-50 - 360 * u * 1.02, -610 - 360 * u)], 1.6, "#946222", 7910 + k))
    # crank on the right side
    a = np.radians(crank)
    hx, hy = 236 + np.cos(a) * 70, -110 + np.sin(a) * 70
    o.append(shape(ellipse_pts(236, -110, 18, 18, n=8), "#8C8167", seed=7920, w=3, shade=0.2, hi=0.2))
    o.append(ink([(236, -110), (hx, hy)], w=10, seed=7921, color="#5A4F3C"))
    o.append(shape(ellipse_pts(hx + 16, hy, 16, 10, n=8), "#3B2A1E", seed=7922, w=3, shade=0.2, hi=0.2))
    return "".join(o)


def wax_cylinder(spin, L=300, R=110, seed=0):
    """a brown wax cylinder lying on its side, centred on the origin, axis horizontal. Grooves are the fine vertical
    rings; the highlight band and the scuffs rotate with spin (0..1)."""
    o = [shape([(-L / 2, -R / 2), (L / 2, -R / 2), (L / 2, R / 2), (-L / 2, R / 2)], WAX, seed=7930 + seed, w=4,
               shade=0.0, hi=0.0, smooth=False)]
    # rounded shading bands (hard two-tone): dark bottom, light top
    o.append(D.rect(-L / 2, R * 0.18, L / 2, R / 2, WAX_DK))
    o.append(D.rect(-L / 2, -R / 2, L / 2, -R * 0.3, WAX_HI))
    for k in range(int(L / 7)):
        x = -L / 2 + 4 + k * 7
        o.append(D.thin([(x, -R / 2 + 2), (x + 1, R / 2 - 2)], 1.0, "#3A2A1A", 7940 + k, op=0.45))
    # scuffs that travel round as it spins
    rng = np.random.default_rng(7950 + seed)
    for k in range(6):
        ph = (rng.uniform() + spin) % 1
        y = -R / 2 + ph * R
        x = rng.uniform(-L / 2 + 20, L / 2 - 30)
        if abs(y) < R / 2 - 6:
            o.append(D.thin([(x, y), (x + rng.uniform(20, 50), y + 2)], 2, "#F3CF7E" if y < 0 else "#3A2A1A", 7960 + k,
                            op=0.7))
    for sx in (-1, 1):
        o.append(shape(ellipse_pts(sx * L / 2, 0, 16, R / 2, n=14), WAX_DK, seed=7970 + sx + seed, w=3, shade=0.2,
                       hi=0.1))
    return "".join(o)


@lru_cache(None)
def cylinder_box(open_=True):
    """a crate of blank cylinders: round cardboard tubes standing in rows, two lids off. Origin = floor centre."""
    o = [shape([(-260, 0), (-260, -200), (260, -200), (260, 0)], "#8A5A40", seed=8000, w=5, shade=0.2, hi=0.12,
               tex="ticks", tex_n=10, smooth=False)]
    o.append(P.text("BLANKS", 0, -90, 46, "#2A2018", family="Liberation Serif", weight=700, spacing=6))
    o.append(P.text("Edison Gold Moulded", 0, -40, 22, "#2A2018", family="Liberation Serif", spacing=2))
    for r in range(2):
        for k in range(5):
            x = -200 + k * 100 + r * 50
            y = -200 - r * 30
            lid = not (r == 0 and k in (1, 3))
            o.append(shape([(x - 40, y), (x - 40, y - 90), (x + 40, y - 90), (x + 40, y)], "#C9BD9C", seed=8010 + r * 9 + k,
                           w=3.5, shade=0.25, hi=0.1, smooth=False))
            top = ellipse_pts(x, y - 90, 40, 14, n=12)
            o.append(shape(top, "#DCCFAE" if lid else "#14100C", seed=8030 + r * 9 + k, w=3, shade=0.1, hi=0.1))
            if not lid:
                o.append(shape(ellipse_pts(x, y - 92, 26, 8, n=10), WAX, seed=8040 + k, w=2, shade=0.2, hi=0.2))
    return "".join(o)


# =========================================================================== THE RECORDING (storytelling device)
def groove_trace(T, amp_fn, x0, x1, y, seed=0, scale=60.0, col="#F3CF7E", w=3.4):
    """the sound itself: the groove being read under the needle, drawn as an inked line whose wobble is the
    signal. The line scrolls right to left past the needle at x1; amp_fn(time) gives loudness 0..1."""
    n = 110
    xs = np.linspace(x0, x1, n)
    pts = []
    rng = np.random.default_rng(seed)
    for k, x in enumerate(xs):
        dt = (x1 - x) / 900.0                      # time offset of this point of the groove
        tt = T - dt
        a = amp_fn(tt)
        hiss = 0.12 * np.sin(tt * 310 + k * 2.1)
        v = a * (np.sin(tt * 90) * 0.6 + np.sin(tt * 143 + 1) * 0.4) + hiss
        pts.append((x, y + v * scale))
    return ink(pts, w=w, seed=seed, color=col, taper=(0.02, 0.06), wobble=0.2, smooth=True)


def device(T, amp_fn, spin, skip=0.0, crack=False, label="", seed=0):
    """close-up: the turning cylinder filling the frame, the reproducer's stylus riding the groove, and the
    groove's wobble (the voice) drawn travelling under it. World coords centred on (540, 960)."""
    o = [D.rect(-900, -400, 1980, 2400, "#14100C")]
    o.append(g(wax_cylinder(spin, 1500, 760, seed=2), 540, 980))
    # mandrel shaft ends
    for sx in (-1, 1):
        o.append(shape([(540 + sx * 760, 960), (540 + sx * 900, 950), (540 + sx * 900, 1010), (540 + sx * 760, 1000)],
                       "#8C8167", seed=8100 + sx, w=4, shade=0.2, hi=0.2, smooth=False))
    if crack:
        o.append(D.crack(400, 640, 260, 8110) + D.crack(430, 650, 160, 8111))
    # the travelling groove read-out (lit groove line) + the needle
    jump = 60 * skip
    o.append(groove_trace(T, amp_fn, -300, 600, 980 + jump, seed=8120 + seed))
    o.append(groove_trace(T - 0.45, lambda q: 0.15, -300, 1400, 1100, seed=8121, scale=20, col="#C99A56", w=2.2))
    o.append(groove_trace(T + 0.45, lambda q: 0.15, -300, 1400, 860, seed=8122, scale=20, col="#C99A56", w=2.2))
    a = amp_fn(T)
    wob = a * 26 * np.sin(T * 61) + 4 * np.sin(T * 217)
    # reproducer arm coming down from the top-right, stylus at (600, 980)
    tip = (600, 980 + wob + jump)
    o.append(shape([(tip[0] - 8, tip[1] - 6), (tip[0] + 8, tip[1] - 6), (tip[0] + 60, tip[1] - 260), (tip[0] + 30, tip[1] - 270)],
                   "#8C8167", seed=8130, w=3.5, shade=0.25, hi=0.25, smooth=False))
    o.append(shape(ellipse_pts(tip[0] + 90, tip[1] - 360, 190, 130, n=20), BRASS, seed=8131, w=6, shade=0.22, hi=0.22,
                   hi_col="#EDB65C", tex="dots", tex_n=12))
    o.append(shape(ellipse_pts(tip[0] + 90, tip[1] - 360, 120, 80, n=18), "#946222", seed=8132, w=4, shade=0.2, hi=0.15))
    o.append(shape(ellipse_pts(tip[0] + 90, tip[1] - 360, 50, 34, n=14), "#5A3A14", seed=8133, w=3, shade=0.2, hi=0.1))
    o.append(dot(tip[0], tip[1], 7, "#F7EFDC"))
    # wax shavings curling up off the stylus
    for k in range(4):
        u = (T * 1.7 + k * 0.25) % 1
        o.append(ink([(tip[0] - 20 - 160 * u, tip[1] - 6 - 80 * u * u), (tip[0] - 40 - 170 * u, tip[1] - 20 - 90 * u * u)],
                     w=3, seed=8140 + k, color=WAX_HI, opacity=0.8 * (1 - u)))
    if label:
        o.append(P.text(label, 540, 1520, 48, "#C99A56", family="Liberation Serif", weight=700, spacing=6))
    return "".join(o)


# =========================================================================== rule four
@lru_cache(None)
def rules_scrap():
    """a torn, typed scrap of The Rules pinned to the wallpaper (Door 4's list). Origin = centre."""
    o = [shape([(-330, -260), (320, -250), (330, 230), (200, 262), (60, 236), (-80, 270), (-200, 240), (-336, 258)], PAPER,
               seed=8200, w=4, shade=0.06, hi=0.04, tex="dots", tex_n=30, smooth=False)]
    lines = [("1. Count the doors every morning.", -280, -170), ("2. Never open a new door alone.", -280, -100),
             ("3. If the hammering stops before", -280, -30), ("   dawn, hide.", -280, 20),
             ("4. If it calls your name,", -280, 110), ("   DO NOT ANSWER.", -280, 170)]
    rng = np.random.default_rng(8201)
    for txt, x, y in lines:
        for k, ch in enumerate(txt):
            if ch == " ":
                continue
            o.append(f'<text x="{f1(x + k * 16.8 + rng.uniform(-0.6, 0.6))}" y="{f1(y + rng.uniform(-1, 1))}" '
                     f'font-family="{TYPE}" font-size="28" font-weight="700" fill="#1E1510" '
                     f'fill-opacity="{rng.uniform(0.7, 1):.2f}">{ch}</text>')
    o.append(ink([(-300, 186), (60, 190)], w=5, seed=8202, color=BRICK, opacity=0.8))     # underlined in red pencil
    o.append(shape(ellipse_pts(0, -240, 16, 16, n=8), BRICK, seed=8203, w=3, shade=0.3, hi=0.3))   # pin
    return "".join(o)


# =========================================================================== the endless corridor (fallback)
def corridor(t, vx=540, vy=1000, F=700.0, n_doors=12):
    """one-point perspective corridor of identical handleless doors on both walls, going on forever into the dark.
    Units: half-width 1, eye 1 above the floor, ceiling 1.4 above the eye; depth d along the corridor."""
    def P_(side, d, h):
        return (vx + side * F / d, vy - F * h / d)
    near, far = 0.45, 60.0
    o = [D.rect(-900, -400, 1980, 2400, "#14110D")]
    for side in (-1, 1):
        o.append(D.poly([P_(side, near, 1.4), P_(side, far, 1.4), P_(side, far, -1), P_(side, near, -1)], "#8A7E60"))
        o.append(D.poly([P_(side, near, 0.0), P_(side, far, 0.0), P_(side, far, -1), P_(side, near, -1)], "#4A3526"))  # wainscot
        o.append(ink([P_(side, near, 0.0), P_(side, far, 0.0)], w=4, seed=8280 + side, color="#24180F", taper=(0, 1)))
    o.append(D.poly([P_(-1, near, -1), P_(-1, far, -1), P_(1, far, -1), P_(1, near, -1)], "#3B2A1E"))
    o.append(D.poly([P_(-1, near, 1.4), P_(-1, far, 1.4), P_(1, far, 1.4), P_(1, near, 1.4)], "#2A2018"))
    for k in range(-6, 7):                  # floorboards
        u = k / 6
        o.append(ink([(vx + u * F / near, vy + F / near), (vx + u * F / far, vy + F / far)], w=2, seed=8300 + k,
                     color="#1B120B", taper=(0, 1)))
    o.append(D.poly([(vx - 0.35 * F / near, vy + F / near), (vx - 0.35 * F / far, vy + F / far),
                     (vx + 0.35 * F / far, vy + F / far), (vx + 0.35 * F / near, vy + F / near)], BRICK, 0.6))  # runner
    rng = np.random.default_rng(8290)
    for k in range(420):                    # damask sprigs on the wallpaper, shrinking with distance
        side = 1 if k % 2 else -1
        d = near + rng.uniform(0, 1) ** 2 * 18
        h = rng.uniform(0.05, 1.35)
        x, y = P_(side, d, h)
        r = 16 / d
        if r > 0.7:
            o.append(shape(ellipse_pts(x - r, y, r * 1.4, r * 0.6, n=7, rot=0.6), "#4F6B4A", seed=k, w=0, outline=False,
                           shade=0, hi=0) +
                     shape(ellipse_pts(x + r, y, r * 1.4, r * 0.6, n=7, rot=-0.6), "#4F6B4A", seed=k + 1, w=0,
                           outline=False, shade=0, hi=0) + dot(x, y + 1.6 * r, r * 0.6, "#7E2A20"))
    for i in range(n_doors):
        d0 = 0.9 + i * 1.7
        d1 = d0 + 0.75
        for side in (-1, 1):
            fr = [P_(side, d0 - 0.08, -1), P_(side, d0 - 0.08, 0.55), P_(side, d1 + 0.08, 0.55), P_(side, d1 + 0.08, -1)]
            o.append(shape(fr, "#5A4230", seed=8360 + i * 2 + (side > 0), w=max(1.2, 6 / d0), shade=0.15, hi=0.1,
                           smooth=False))
            dr = [P_(side, d0, -1), P_(side, d0, 0.45), P_(side, d1, 0.45), P_(side, d1, -1)]
            o.append(shape(dr, "#3B2A1E", seed=8310 + i * 2 + (side > 0), w=max(1.2, 5 / d0), shade=0.12, hi=0.08,
                           hi_col="#5A4230", smooth=False))
            kx, ky = P_(side, d0 + 0.6, -0.35)
            o.append(dot(kx, ky, max(1.5, 12 / d0), OCHRE))
            if i % 2 == 0:                  # sconces between the doors
                sx, sy = P_(side, d1 + 0.85, 0.25)
                o.append(shape(ellipse_pts(sx, sy, 14 / d1, 26 / d1, n=8), OCHRE, seed=8400 + i + (side > 0), w=1.5,
                               shade=0.2, hi=0.2))
    return "".join(o)


# =========================================================================== the old photograph
def sepia(svg, fid="sep"):
    flt = (f'<filter id="{fid}"><feColorMatrix type="matrix" values="0.36 0.62 0.16 0 0.02  0.32 0.56 0.14 0 0.01  '
           f'0.24 0.44 0.11 0 0  0 0 0 1 0"/></filter>')
    return f'{flt}<g filter="url(#{fid})">{svg}</g>'


@lru_cache(None)
def old_photo(girl=True):
    """a cabinet photograph of the farmhouse, 1904. In the attic window: a small girl with a red ribbon.
    Origin = centre of the card (720 x 900)."""
    o = [shape([(-360, -450), (360, -444), (364, 450), (-356, 456)], "#DCCFAE", seed=8400, w=4, shade=0.05, hi=0.04,
               tex="dots", tex_n=40, smooth=False)]
    pic = D.rect(-900, 0, 1980, 2000, "#8C8167") + g(S2.farmhouse_detailed(), 540, 1500, 0, 1.2)
    pic += D.rect(-900, 1500, 1980, 2400, "#6E654E")
    clip = '<clipPath id="phc"><rect x="-300" y="-380" width="600" height="640"/></clipPath>'
    o.append(clip + f'<g clip-path="url(#phc)">' + sepia(g(pic, -540 * 0.55, -1560 * 0.55 + 200, 0, 0.55), "phs") + "</g>")
    if girl:
        # the attic window sits at (0, -655)*1.2*0.55 relative to the house origin
        wx, wy = 0, (-655 * 1.2 + 1500) * 0.55 - 1560 * 0.55 + 200
        o.append(shape(ellipse_pts(wx, wy - 4, 10, 12, n=10), "#EDD1B1", seed=8401, w=1.2, shade=0.2, hi=0))
        o.append(shape([(wx - 12, wy + 8), (wx + 12, wy + 8), (wx + 14, wy + 26), (wx - 14, wy + 26)], "#F7EFDC", seed=8402,
                       w=1, shade=0.1, hi=0, smooth=False))
        o.append(shape(ellipse_pts(wx + 9, wy - 12, 6, 4, n=8), BRICK, seed=8403, w=1, shade=0, hi=0))   # red ribbon
        o.append(dot(wx - 3, wy - 5, 1.4, INK) + dot(wx + 3, wy - 5, 1.4, INK))
    o.append(ink([(-300, -380), (300, -380), (300, 260), (-300, 260), (-300, -380)], w=3, seed=8404, color="#5A4A2A",
                 taper=(0.02, 0.02)))
    o.append(P.text("Crowe Lane  -  1904", 0, 340, 42, "#4A3628", family="Caveat"))
    o.append(P.text("E.", 250, 410, 40, "#7E2A20", family="Caveat", rot=-6))
    # foxing and a bent corner
    rng = np.random.default_rng(8405)
    for k in range(14):
        o.append(dot(rng.uniform(-340, 340), rng.uniform(-430, 430), rng.uniform(2, 6), "#BFAF8E"))
    o.append(D.poly([(-360, 456), (-300, 456), (-356, 390)], "#8A7E60"))
    return "".join(o)
