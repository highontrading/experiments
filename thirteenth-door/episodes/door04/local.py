"""Door 4 - The Rules: episode-specific sets, props and the storytelling device (the typed rules)."""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g, f1
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import chars as C
import cast as K

PENCIL = "#4A3628"
IRON = "#6B5040"
IRON_DK = "#2E2018"
YELLOW = "#C9BD9C"

# ------------------------------------------------------------------ THE RULES (typed list)
RULES = [   # canonical text: thirteen-door/RULES.md
    ("1.", "Count the doors every morning."),
    ("2.", "Never open a new door alone."),
    ("3.", "If the hammering stops before dawn,", "hide."),
    ("4.", "If it calls you by name, do not answer."),
    ("5.", "Keep a lamp lit in every room."),
    ("6.", "Do not nail the doors shut.", "It only makes him angry."),
    ("7.", "Never sleep with your back to a wall."),
    ("8.", "If you hear a child laughing in the walls,", "do not laugh back."),
    ("9.", "Do not go down to the cellar after dark."),
    ("10.", "Count your family at supper."),
    ("11.", "If the count is wrong, leave the table."),
    ("12.", "Never speak to the Carpenter."),
]
SHEET_W, SHEET_H = 940, 1260         # sheet origin = top-left corner
FS = 29                               # typewriter font size
LH = 64                               # line height
X_NUM, X_TXT = 70, 140
Y0 = 250


def rule_lines():
    """[(rule_index, x, y, text)] for every typed line on the sheet"""
    out, y = [], Y0
    for i, r in enumerate(RULES):
        out.append((i, X_NUM, y, r[0] + " " * (4 - len(r[0])) + r[1]))
        for extra in r[2:]:
            y += LH * 0.78
            out.append((i, X_NUM, y, "    " + extra))
        y += LH
    return out, y


def _typed(txt, x, y, n, seed, cursor=False):
    """typewriter text, one glyph at a time: uneven ink, a slightly jumping baseline, a fresh last strike"""
    rng = np.random.default_rng(seed)
    o = []
    cw = FS * 0.6
    for k, ch in enumerate(txt[:n]):
        jy = rng.uniform(-1.4, 1.4)
        op = rng.uniform(0.62, 0.95)
        if ch == " ":
            continue
        if cursor and k == n - 1:
            op = 1.0
        c = {"<": "&lt;", "&": "&amp;", ">": "&gt;"}.get(ch, ch)
        o.append(f'<text x="{f1(x + k * cw)}" y="{f1(y + jy)}" font-family="Liberation Mono" font-size="{FS}" '
                 f'fill="{INK}" fill-opacity="{op:.2f}">{c}</text>')
    return "".join(o)


@lru_cache(None)
def sheet_paper():
    """the yellowed sheet with a torn bottom edge, folds, foxing, tea stains and pin holes. Origin = top-left."""
    rng = np.random.default_rng(404)
    tear = [(SHEET_W + 4, SHEET_H - 150)]
    for k in range(1, 22):              # the torn edge runs up and to the left across rule 13
        x = SHEET_W - k * SHEET_W / 21
        y = SHEET_H - 150 + k * 9 + rng.uniform(-14, 14) + (24 if k % 3 == 0 else 0)
        tear.append((x, y))
    outline = [(0, 8), (SHEET_W * 0.5, 0), (SHEET_W, 6)] + tear + [(-4, SHEET_H - 20)]
    o = [shape(outline, PAPER, seed=4400, w=4, shade=0.04, hi=0.02, smooth=False, wobble=0.6)]
    o.append(D.poly(outline, OCHRE, 0.22))                             # age yellowing
    o.append(D.poly([(0, 8), (SHEET_W * 0.5, 0), (SHEET_W, 6), (SHEET_W, 120), (0, 140)], OCHRE, 0.08))
    # the torn fibres: pale paper core showing along the tear
    o.append(ink([(x, y + 3) for x, y in tear], w=5, seed=4401, color=tone(PAPER)[2], wobble=1.6))
    # fold creases (the list was folded small): two across, one down
    for k, (a, b) in enumerate((((0, 420), (SHEET_W, 412)), ((0, 840), (SHEET_W, 846)), ((SHEET_W / 2, 0), (SHEET_W / 2 + 6, 1160))) ):
        o.append(D.thin([a, b], 3.2, tone(PAPER)[1], 4410 + k, op=0.9))
        o.append(D.thin([(a[0] + 3, a[1] + 3), (b[0] + 3, b[1] + 3)], 1.6, tone(PAPER)[2], 4415 + k, op=0.8))
    # tea / water stains with tide marks
    for k, (x, y, r) in enumerate(((760, 230, 90), (180, 980, 120), (640, 700, 60))):
        o.append(shape(ellipse_pts(x, y, r, r * 0.8, n=16, lump=0.2, seed=4420 + k), OCHRE, seed=4420 + k, w=0,
                       outline=False, shade=0, hi=0).replace(f'fill="{OCHRE}"', f'fill="{OCHRE}" fill-opacity="0.16"', 1))
        o.append(ink(ellipse_pts(x, y, r, r * 0.8, n=16, lump=0.2, seed=4420 + k) + [ellipse_pts(x, y, r, r * 0.8, n=16, lump=0.2, seed=4420 + k)[0]],
                     w=2.4, seed=4425 + k, color=tone(OCHRE)[1], opacity=0.5))
    # foxing
    for k in range(70):
        x, y = rng.uniform(20, SHEET_W - 20), rng.uniform(20, SHEET_H - 220)
        o.append(f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(rng.uniform(1.2, 4.5))}" fill="{tone(OCHRE)[1]}" '
                 f'fill-opacity="{rng.uniform(0.2, 0.5):.2f}"/>')
    # pin holes + rust where it was nailed inside the wall
    for x, y in ((40, 36), (SHEET_W - 44, 40)):
        o.append(shape(ellipse_pts(x, y, 16, 14, n=9, lump=0.3, seed=x), BRICK, seed=4440 + x, w=0, outline=False,
                       shade=0.3, hi=0).replace(f'fill="{BRICK}"', f'fill="{BRICK}" fill-opacity="0.45"', 1))
        o.append(dot(x, y, 4, INK))
    # typed heading
    o.append(_typed("THE RULES OF THIS HOUSE", 210, 140, 99, 4450))
    o.append(D.thin([(206, 158), (630, 160)], 2.2, INK, 4451, op=0.7))
    return "".join(o)


def rules_sheet(progress=None, pencil=0.0, highlight=None):
    """the typed list. progress: {rule_index: 0..1 typed}, None = everything typed.
    pencil: 0..1 how much of '13. Whatever you do, never-' is written. highlight: rule index under a finger."""
    lines, yend = rule_lines()
    o = [sheet_paper()]
    for li, (i, x, y, txt) in enumerate(lines):
        p = 1.0 if progress is None else progress.get(i, 0.0)
        if p <= 0:
            continue
        # multi-line rules type their lines one after another
        same = [l for l in lines if l[0] == i]
        k = same.index((i, x, y, txt))
        tot = sum(len(l[3]) for l in same)
        before = sum(len(l[3]) for l in same[:k])
        n = int(np.clip(p * tot - before, 0, len(txt)))
        if highlight == i:
            o.append(D.poly([(x - 14, y - 34), (x + len(txt) * FS * 0.6 + 10, y - 32), (x + len(txt) * FS * 0.6 + 12, y + 14),
                             (x - 12, y + 12)], OCHRE, 0.28))
        o.append(_typed(txt, x, y, n, 4500 + li * 37, cursor=p < 1))
    if pencil > 0:
        o.append(pencil_13(pencil, yend + 26))
    return "".join(o)


def pencil_13(p, y):
    """'13. Whatever you do, never-' in shaking pencil, cut off by the tear"""
    txt = "13. Whatever you do, never-"
    n = int(np.ceil(p * len(txt)))
    rng = np.random.default_rng(1313)
    o, x = [], 60
    for k, ch in enumerate(txt):
        dy, rot, sz = rng.uniform(-5, 5), rng.uniform(-9, 9), rng.uniform(44, 52)
        if k < n and ch != " ":
            o.append(P.text(ch.replace("&", "&amp;"), x, y + dy + k * 0.9, sz, PENCIL, family="Caveat", weight=600,
                            anchor="start", rot=rot - 3).replace("/>", "").replace(">" + ch, f' fill-opacity="0.82">' + ch, 1))
        x += sz * (0.24 if ch in " .,'-" else 0.44)
    return "".join(o)


@lru_cache(None)
def folded_note(open_=0):
    """the list folded small (open_=0) or half-opened (1). Origin = centre."""
    if open_ == 0:
        pts = [(-80, -54), (80, -58), (84, 56), (-84, 52)]
    else:
        pts = [(-150, -110), (150, -116), (156, 104), (-154, 98)]
    o = [shape(pts, PAPER, seed=4600 + open_, w=3.5, shade=0.16, hi=0.06, smooth=False)]
    o.append(D.poly(pts, OCHRE, 0.26))
    o.append(D.thin([(pts[0][0] + 4, 0), (pts[1][0] - 4, -2)], 2.4, tone(PAPER)[1], 4605))
    o.append(D.thin([(0, pts[0][1] + 4), (2, pts[2][1] - 4)], 2.4, tone(PAPER)[1], 4606))
    rng = np.random.default_rng(4607)
    for k in range(14):
        x, y = rng.uniform(pts[0][0] + 10, pts[1][0] - 10), rng.uniform(pts[0][1] + 10, pts[2][1] - 10)
        o.append(dot(x, y, rng.uniform(1.2, 3), tone(OCHRE)[1]))
    if open_:   # typed lines show through
        for k in range(5):
            y = -80 + k * 34
            o.append(D.thin([(-120, y), (-120 + 200 + 40 * np.sin(k * 3), y + 1)], 3.4, INK, 4610 + k, op=0.45))
    return "".join(o)


@lru_cache(None)
def wall_flap(note=True):
    """close-up insert: pantry wallpaper hanging loose, lath and plaster behind, the folded list tucked in.
    Origin = centre of the hole."""
    o = [shape([(-260, -300), (260, -310), (270, 300), (-270, 310)], "#6B5040", seed=4700, w=5, shade=0.2, hi=0.08)]
    for k in range(7):          # laths
        y = -270 + k * 86
        o.append(shape([(-250, y), (250, y - 4), (252, y + 50), (-248, y + 54)], D.WOOD2, seed=4710 + k, w=3,
                       shade=0.25, hi=0.15, hi_col=D.WOOD_HI, smooth=False))
        o.append(D.thin([(-200 + k * 30, y + 26), (-60 + k * 30, y + 24)], 1.6, D.GRAIN, 4720 + k))
        o.append(dot(-230, y + 26, 5, IRON_DK) + dot(230, y + 24, 5, IRON_DK))
    # plaster keys squeezing between the laths
    rng = np.random.default_rng(4730)
    for k in range(16):
        x, y = rng.uniform(-240, 240), -230 + rng.integers(0, 6) * 86 + 4
        o.append(shape(ellipse_pts(x, y + 46, rng.uniform(14, 26), 10, n=8, lump=0.3, seed=k), D.WALL, seed=4740 + k,
                       w=2, shade=0.3, hi=0.1))
    o.append(D.cobweb(-260, -300, 160, "tl", 4750))
    # pause-to-find clue: scratched into a lath, initials and thirteen tally marks
    o.append(P.text("C.W.", -170, -170, 30, tone(PAPER)[1], family="Caveat", rot=-4))
    for k in range(13):
        x = -110 + k * 13 + (6 if k >= 10 else 0)
        o.append(D.thin([(x, -194), (x + 2, -166)], 2, tone(PAPER)[1], 4760 + k, op=0.85))
    for k in range(2):
        o.append(D.thin([(-114 + k * 65, -170), (-62 + k * 65, -190)], 2, tone(PAPER)[1], 4780 + k, op=0.85))
    if note:
        o.append(g(folded_note(0), 30, 40, -8, 1.0))
    return "".join(o)


HOLE = [(-250, -290), (-120, -300), (-60, -276), (60, -296), (180, -282), (250, -300), (262, -120), (244, 40),
        (262, 290), (100, 302), (-40, 288), (-180, 304), (-262, 300), (-248, 120), (-264, -60)]


def pantry_insert(t, lift, note=True):
    """the full insert: wallpaper wall, a ragged hole, the loose flap hanging down, the note tucked inside.
    lift 0..1 = the flap is peeled down from over the hole"""
    from shapely.geometry import Polygon
    from ink import poly_d
    o = [D.wallpaper(-900, -900, 900, 900, seed=12), D.age_wall(-900, -900, 900, 900, seed=13)]
    clip = f'<clipPath id="hole4"><path d="{poly_d(Polygon(HOLE))}"/></clipPath>'
    o.append(clip + f'<g clip-path="url(#hole4)">{wall_flap(note)}</g>')
    o.append(ink(HOLE + [HOLE[0]], w=6, seed=4790))
    for k, (x, y) in enumerate(HOLE[::2]):         # crumbs of plaster at the torn edge
        o.append(shape(ellipse_pts(x, y, 14, 9, n=7, lump=0.3, seed=k), D.WALL, seed=4791 + k, w=2, shade=0.3, hi=0.1))
    # the flap: hinged along the top edge of the hole when closed; peels down and hangs below the hole when open
    top = -300 + lift * 600
    h = 600 * (1 - 2 * lift) if lift < 0.5 else 260 * (lift - 0.5) * 2
    if lift < 0.5:
        flap = [(-262, top), (262, top - 6), (262, top + h), (-262, top + h)]
        o.append(shape(flap, D.WALL, seed=4800, w=4.5, shade=0.12, hi=0.05, smooth=False))
        for k in range(3):
            o.append(g(D.damask_tile(6000), -160 + k * 160, top + h * 0.5, 0, 0.8, 0.8 * (1 - 2 * lift)))
    else:   # the back of the paper, pale and stained with old paste, curling at the bottom
        flap = [(-262, 300), (262, 294), (250, 300 + h * 0.8), (160, 300 + h * 1.1), (60, 300 + h * 0.85), (-60, 300 + h * 1.15),
                (-180, 300 + h * 0.9), (-256, 300 + h)]
        o.append(shape(flap, PAPER, seed=4802, w=4.5, shade=0.18, hi=0.06, tex="dots", tex_n=30, smooth=False))
        o.append(D.poly(flap, OCHRE, 0.2))
        o.append(ink([(-262, 300), (262, 294)], w=7, seed=4803))
    o.append(D.dust_motes(t, -300, -320, 300, 320, 22, 4802, tone(PAPER)[2]))
    return "".join(o)


# ------------------------------------------------------------------ table top (the sheet lies on it)
@lru_cache(None)
def table_top():
    """kitchen table boards seen from above: grain, knots, knife scars, a candle-wax drip. 2400x2800 around (540,960)."""
    o = []
    rng = np.random.default_rng(4900)
    for k in range(9):
        x0 = -700 + k * 280
        col = (D.WOOD2, D.WOOD, D.WOOD2)[k % 3]
        o.append(shape([(x0, -500), (x0 + 276, -500), (x0 + 276, 2500), (x0, 2500)], col, seed=4900 + k, w=4, shade=0.06,
                       hi=0.03, hi_col=D.WOOD_HI, smooth=False))
        for j in range(16):
            x = x0 + rng.uniform(20, 256)
            y = rng.uniform(-480, 2400)
            o.append(D.thin([(x, y), (x + rng.uniform(-6, 6), y + rng.uniform(80, 220))], 2, D.GRAIN, 4910 + k * 20 + j,
                            op=0.8))
        for j in range(3):
            kx, ky = x0 + rng.uniform(60, 220), rng.uniform(-300, 2300)
            o.append(shape(ellipse_pts(kx, ky, 14, 26, n=10), D.WOOD_DK, seed=4960 + k * 3 + j, w=2.4, shade=0.3, hi=0))
        o.append(dot(x0 + 30, 200, 6, IRON_DK) + dot(x0 + 30, 1700, 6, IRON_DK))
    for k in range(6):    # knife scars
        x, y = rng.uniform(-300, 1400), rng.uniform(0, 2000)
        o.append(D.thin([(x, y), (x + 90, y + 30)], 2.4, D.WOOD_HI, 4990 + k))
    o.append(shape(ellipse_pts(1060, 520, 46, 30, n=10, lump=0.2, seed=3), PAPER, seed=4999, w=2.4, shade=0.2, hi=0.2))
    return "".join(o)


# ------------------------------------------------------------------ the photograph (recap)
@lru_cache(None)
def old_photo():
    """an 1890s cabinet card: a stiff family, and a girl with June's face. Origin = centre. 520x700."""
    o = [shape([(-260, -350), (260, -350), (260, 350), (-260, 350)], UMBER, seed=5100, w=5, shade=0.12, hi=0.06,
               smooth=False)]
    o.append(shape([(-230, -320), (230, -320), (230, 250), (-230, 250)], tone(PAPER)[1], seed=5101, w=3, shade=0.1,
                   hi=0.05, smooth=False))
    # studio backdrop: a painted column and a drape
    o.append(shape([(130, -320), (190, -320), (186, 250), (134, 250)], tone(PAPER)[0], seed=5102, w=2, shade=0.25, hi=0.1,
                   smooth=False))
    o.append(shape([(-230, -320), (-120, -320), (-160, 40), (-230, 120)], tone(INK)[0], seed=5103, w=2.4, shade=0.2, hi=0.1))
    # mother and father stand behind her, stiff, in black; long exposure has washed their faces away
    for k, (x, top, col) in enumerate(((-100, -150, INK), (100, -130, tone(INK)[1]))):
        body = [(x - 110, 250), (x - 104, top + 120), (x - 80, top + 70), (x - 30, top + 52), (x + 30, top + 52),
                (x + 80, top + 70), (x + 104, top + 120), (x + 110, 250)]
        o.append(shape(body, col, seed=5110 + k, w=3, shade=0.12, hi=0.08, hi_col=tone(INK)[2], smooth=False))
        o.append(shape([(x - 20, top + 54), (x + 20, top + 54), (x + 14, top + 90), (x - 14, top + 90)], tone(PAPER)[1],
                       seed=5112 + k, w=2, shade=0.2, hi=0, smooth=False))          # high collar
        o.append(shape(ellipse_pts(x, top, 42, 52, n=12), tone(SKIN)[1], seed=5114 + k, w=3, shade=0.2, hi=0.1))
        if k == 0:
            o.append(shape([(x - 40, top - 26), (x + 40, top - 26), (x + 30, top - 56), (x - 30, top - 56)], INK,
                           seed=5116, w=2.4, shade=0.2, hi=0.1))                    # father's hair
            o.append(shape([(x - 34, top + 12), (x + 34, top + 12), (x + 20, top + 52), (x - 20, top + 52)], tone(INK)[0],
                           seed=5117, w=2.4, shade=0.2, hi=0.05))                   # beard
        else:
            o.append(shape(ellipse_pts(x, top - 58, 30, 22, n=10), tone(INK)[0], seed=5118, w=2.4, shade=0.2, hi=0.1))
        # the blur: faces smeared pale, eyes only dark smudges
        for j in range(3):
            o.append(shape(ellipse_pts(x + 10 + j * 8, top + 4 - j * 3, 40, 46, n=12, lump=0.1, seed=j), tone(PAPER)[1],
                           seed=5120 + k * 3 + j, w=0, outline=False, shade=0, hi=0)
                     .replace(f'fill="{tone(PAPER)[1]}"', f'fill="{tone(PAPER)[1]}" fill-opacity="0.35"', 1))
        o.append(dot(x - 14, top - 4, 5, tone(INK)[1]) + dot(x + 16, top - 4, 5, tone(INK)[1]))
        # a hand on the girl's shoulder
        o.append(g(C.mitten(5130 + k), x * 0.55, 40, 180 + (30 if k == 0 else -30), 0.5))
    # the girl, front and centre, perfectly sharp: June's own face
    o.append(g(C.person(K.june_rig(), {"arm_f": 8, "arm_b": -8}, "calm"), 0, 196, 0, 0.46))
    # studio imprint on the mount
    o.append(P.text("CROWE &amp; SON  .  1890", 0, 300, 26, OCHRE, family="Liberation Serif", weight=700, spacing=3))
    o.append(D.poly([(-230, -320), (230, -320), (230, 250), (-230, 250)], OCHRE, 0.12))
    # silvering at the edges + a crease across a corner
    o.append(D.thin([(150, -320), (230, -230)], 3, tone(PAPER)[2], 5140, op=0.8))
    return "".join(o)


# ------------------------------------------------------------------ the nailed door + creeping nails
def nail(out, seed=0, bent=0.0):
    """a square-headed cut nail. out 0..1 = how far it has backed out of the wood (origin = where it enters)"""
    L = 70 * out
    o = []
    if L > 1:
        a = np.radians(28 + bent)
        ex, ey = np.sin(a) * L, np.cos(a) * L * 0.55
        o.append(shape([(-5, 0), (5, 0), (5 + ex, -ey), (-5 + ex, -ey)], IRON, seed=5200 + seed, w=2.4, shade=0.3,
                       hi=0.25, hi_col=tone(INK)[2], smooth=False))
        hx, hy = ex, -ey
    else:
        hx, hy = 0, 0
    o.append(shape(ellipse_pts(hx, hy, 13, 11, n=8, lump=0.1, seed=seed), IRON_DK, seed=5210 + seed, w=2.6, shade=0.3,
                   hi=0.3, hi_col=IRON))
    o.append(shape(ellipse_pts(0, 2, 10, 6, n=8, seed=seed), D.WOOD_DK, seed=5220 + seed, w=0, outline=False, shade=0,
                   hi=0) if L > 1 else "")
    return "".join(o)


PLANKS = [((-260, -560), (260, -420)), ((-260, -260), (260, -360))]
NAILS = [(-220, -546), (-180, -536), (200, -438), (230, -430), (-220, -270), (-190, -276), (205, -344), (235, -350)]


def boarded_door(t, out=0.0, pull=None, door=True):
    """the new door with two planks nailed across it. out: 0..1 nails backing out (pull = per-nail list).
    door=False draws only the planks and nails (to lay over a set's own door, e.g. door four in the cellar)"""
    o = [P.door_frame(), P.the_door(stain=False)] if door else []
    for k, (a, b) in enumerate(PLANKS):
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = np.hypot(dx, dy)
        nx, ny = -dy / L * 38, dx / L * 38
        pts = [(a[0] - nx, a[1] - ny), (b[0] - nx, b[1] - ny), (b[0] + nx, b[1] + ny), (a[0] + nx, a[1] + ny)]
        o.append(shape(pts, "#5A4230", seed=5300 + k, w=4, shade=0.18, hi=0.12, hi_col="#7A5A40", smooth=False,
                       tex="ticks", tex_n=10))
        for j in range(3):
            o.append(D.thin([(a[0] + dx * (0.15 + j * 0.3), a[1] + dy * (0.15 + j * 0.3) - 12 + j * 10),
                             (a[0] + dx * (0.35 + j * 0.3), a[1] + dy * (0.35 + j * 0.3) - 10 + j * 10)], 2, D.GRAIN,
                            5310 + k * 3 + j))
    for k, (x, y) in enumerate(NAILS):
        v = out if pull is None else pull[k]
        o.append(g(nail(v, k, bent=8 * np.sin(k * 2.1)), x, y))
        if v > 0.05:   # splinters + wood dust
            rng = np.random.default_rng(5400 + k)
            for j in range(4):
                o.append(dot(x + rng.uniform(-14, 14), y + 10 + rng.uniform(0, 30) * v, rng.uniform(1.5, 3.4),
                             "#7A5A40"))
    return "".join(o)


@lru_cache(None)
def hammer():
    """claw hammer, head at the origin, handle pointing down (+y)"""
    o = [shape([(-10, 0), (10, 0), (12, 230), (-12, 230)], D.WOOD_HI, seed=5500, w=3, shade=0.25, hi=0.15, smooth=False,
               tex="ticks", tex_n=4),
         shape([(-60, -24), (40, -24), (52, -16), (52, 18), (40, 24), (-30, 20), (-56, 34), (-70, 20), (-48, 4)], IRON,
               seed=5501, w=3.5, shade=0.3, hi=0.25, hi_col=tone(INK)[2])]
    return "".join(o)
