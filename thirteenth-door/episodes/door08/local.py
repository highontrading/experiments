"""Door 8 ("The Letter") - episode-specific sets, props and the storytelling device: MOM'S LETTER.

The letter is ONE page in world coordinates. Every word of it is laid out once (Caveat handwriting) and
appears on the page at the moment the narrator reads it, so whenever we cut back to the letter, everything
read so far is already written there and the new line writes itself on."""
import os
import re
import numpy as np
from functools import lru_cache
from PIL import ImageFont
from shapely.geometry import Polygon, Point
from ink import ink, shape, ellipse_pts, dot, g, f1, poly_d
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2
import epi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
CAVEAT = os.path.join(ROOT, "fonts/Caveat-600.ttf")
HAND = "#2A1D14"          # iron-gall ink, browned with age
HAND_FADE = "#4A3628"
FOX = "#B9A984"           # foxing / age spots
CREASE = "#BFAF8E"
SAW = ("#DCCFAE", "#CFC2A0", "#B9AD8E", "#E8DCC0", "#F7EFDC")   # fresh sawdust tones


# =========================================================================== the letter (device)
PAGE = (150, 170, 930, 1990)          # x0, y0, x1, y1 of the sheet in world coords
L_MARGIN, R_MARGIN = 215, 875
LINE_H = 64
FONT_PX = 50
BREAK_AFTER = {"June.", "came.", "house.", "mother.", "ten.", "back.", "nine.", "alone...", "us.", "return.",
               "owed.", "home.", "me.", "eight,"}   # Mom starts a new line after these


def _clean(w):
    w = w.replace('"', "").replace("“", "").replace("”", "")
    return w.replace("nineteen-oh-four", "1904")


@lru_cache(None)
def letter_layout():
    """[(text, x, y, s, e, rot)] for every word of the letter, with narration times (final timeline)."""
    ws = epi.words()
    i0, _ = epi._find("My darling June")
    _, i1 = epi._find("Look after Pip.")
    font = ImageFont.truetype(CAVEAT, FONT_PX)
    space = font.getlength(" ")
    out = []
    x, y = L_MARGIN + 30, PAGE[1] + 170          # salutation is indented a little
    line = 0
    rng = np.random.default_rng(808)
    for i in range(i0, i1 + 1):
        txt = _clean(ws[i]["w"])
        wpx = font.getlength(txt)
        if x + wpx > R_MARGIN and x > L_MARGIN + 1:
            line += 1
            x, y = L_MARGIN + rng.uniform(-6, 6), y + LINE_H
        rot = -1.2 + 0.25 * np.sin(line * 1.7) + rng.uniform(-0.4, 0.4)
        out.append((txt, x, y + rng.uniform(-2, 2) + (x - L_MARGIN) * -0.012, ws[i]["s"], ws[i]["e"], rot, wpx))
        x += wpx + space
        if ws[i]["w"].replace('"', "") in BREAK_AFTER:
            line += 1
            x, y = L_MARGIN + rng.uniform(-4, 8), y + LINE_H + (18 if txt in ("June.", "came.") else 6)
    return out


def letter_y(phrase, n=1):
    """world y of the line where `phrase` is written (for framing the camera)"""
    i, _ = epi._find(phrase, n)
    i0, _ = epi._find("My darling June")
    return letter_layout()[i - i0][2]


@lru_cache(None)
def letter_sheet():
    """the paper itself: deckled, folded in thirds, foxed, a candle-wax drip, a faint watermark"""
    x0, y0, x1, y1 = PAGE
    rng = np.random.default_rng(81)
    edge = []
    for k in range(13):
        edge.append((x0 + (x1 - x0) * k / 12, y0 + rng.uniform(-4, 4)))
    for k in range(1, 21):
        edge.append((x1 + rng.uniform(-4, 4), y0 + (y1 - y0) * k / 20))
    for k in range(1, 13):
        edge.append((x1 - (x1 - x0) * k / 12, y1 + rng.uniform(-4, 4)))
    for k in range(1, 20):
        edge.append((x0 + rng.uniform(-4, 4), y1 - (y1 - y0) * k / 20))
    o = [D.poly([(x + 22, y + 26) for x, y in edge], "#000000", 0.35)]       # shadow on the table
    o.append(shape(edge, PAPER, seed=8100, w=4.5, shade=0.02, hi=0.012, hi_col="#F7EFDC", smooth=False, wobble=0.6))
    # folded in thirds: two creases, each a shadow line and a lit line
    for k in (1, 2):
        y = y0 + (y1 - y0) * k / 3
        o.append(D.poly([(x0, y - 3), (x1, y - 7), (x1, y + 40), (x0, y + 44)], CREASE, 0.25))
        o.append(D.thin([(x0 + 4, y), (x1 - 4, y - 4)], 2.2, CREASE, 8110 + k))
        o.append(D.thin([(x0 + 4, y + 4), (x1 - 4, y)], 1.6, "#F7EFDC", 8120 + k))
    o.append(D.thin([(x0 + (x1 - x0) * 0.5, y0 + 8), (x0 + (x1 - x0) * 0.5 + 2, y1 - 8)], 1.4, CREASE, 8125, op=0.6))
    # foxing: clusters of rust dots near the edges
    for k in range(70):
        side = rng.integers(4)
        if side == 0:
            x, y = rng.uniform(x0, x1), rng.uniform(y0, y0 + 120)
        elif side == 1:
            x, y = rng.uniform(x1 - 110, x1), rng.uniform(y0, y1)
        elif side == 2:
            x, y = rng.uniform(x0, x1), rng.uniform(y1 - 130, y1)
        else:
            x, y = rng.uniform(x0, x0 + 90), rng.uniform(y0, y1)
        o.append(dot(x, y, rng.uniform(1.2, 4.2), FOX))
    for k in range(3):   # age tide-marks
        cx, cy = rng.uniform(x0 + 100, x1 - 100), rng.uniform(y0 + 200, y1 - 200)
        pts = ellipse_pts(cx, cy, rng.uniform(40, 90), rng.uniform(30, 70), n=12, lump=0.25, seed=8130 + k)
        o.append(D.poly(pts, FOX, 0.12) + D.thin(pts + [pts[0]], 1.4, FOX, 8140 + k, op=0.5))
    # a dog-eared corner, bottom right
    o.append(D.poly([(x1, y1 - 90), (x1 - 80, y1), (x1, y1)], "#3B2A1E"))
    o.append(shape([(x1, y1 - 90), (x1 - 80, y1), (x1 - 70, y1 - 74)], "#DCCFAE", seed=8150, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    # faint watermark: a door
    wm = [(470, 1230), (470, 1010), (610, 1010), (610, 1230)]
    o.append(D.thin(wm + [wm[0]], 2.4, "#DCCFAE", 8160, op=0.9))
    o.append(dot(590, 1120, 5, "#DCCFAE"))
    # the date, top right, and a small drawn border rule
    o.append(P.text("Nov. 1931", x1 - 60, y0 + 150, 40, HAND_FADE, anchor="end", rot=-2))
    return "".join(o)


def letter_words(T, upto=None):
    """the handwriting, revealed word by word as it is read (T = final-timeline seconds)"""
    o = []
    clip = ""
    for k, (txt, x, y, s, e, rot, wpx) in enumerate(letter_layout()):
        if T < s - 0.02:
            break
        col = BRICK if txt in ("alone...",) else HAND
        tx = P.text(txt.replace("&", "&amp;"), x, y, FONT_PX, col, anchor="start", rot=rot)
        if T < e:     # the word being written: reveal it left to right with the pen
            p = (T - s) / max(0.05, e - s)
            cid = f"wr{k}"
            clip = (f'<clipPath id="{cid}"><rect x="{f1(x - 4)}" y="{f1(y - 70)}" width="{f1(4 + wpx * p)}" '
                    f'height="110"/></clipPath>')
            o.append(clip + f'<g clip-path="url(#{cid})">{tx}</g>')
            # wet ink: a nib-sized dot at the writing point
            o.append(dot(x + wpx * p, y - 6 + 8 * np.sin(p * 20), 3.2, HAND))
        else:
            o.append(tx)
    # the tear that fell on "only me"
    try:
        i, _ = epi._find("only me.")
        i0, _ = epi._find("My darling June")
        _, x, y, s, e, _, wpx = letter_layout()[i - i0]
        if T > e + 0.4:
            a = min(1, (T - e - 0.4) / 0.5)
            pts = ellipse_pts(x + 50, y - 16, 70 * a + 1, 50 * a + 1, n=14, lump=0.15, seed=8170)
            o.append(D.poly(pts, FOX, 0.3) + D.thin(pts + [pts[0]], 3, FOX, 8171, op=0.9 * a))
    except KeyError:
        pass
    return "".join(o)


def signature(T):
    """'- Mom' writes on after the last line"""
    _, x, y, s, e, _, _ = letter_layout()[-1]
    if T < e + 0.15:
        return ""
    p = min(1, (T - e - 0.15) / 0.6)
    tx = P.text("All my love,  Mom", R_MARGIN - 10, y + LINE_H + 40, 54, HAND, anchor="end", rot=-3)
    w = 380 * p
    return (f'<clipPath id="sig"><rect x="{f1(R_MARGIN - 400)}" y="{f1(y + 20)}" width="{f1(w + 20)}" height="120"/>'
            f'</clipPath><g clip-path="url(#sig)">{tx}</g>')


@lru_cache(None)
def tabletop(x0=-700, y0=-700, x1=1800, y1=2700, seed=0):
    """old pine boards seen from above: two tones, grain, knots, nail heads, gaps, a ring stain"""
    rng = np.random.default_rng(seed + 860)
    o = [D.rect(x0, y0, x1, y1, D.WOOD)]
    bw = 170
    for k, x in enumerate(range(x0, x1, bw)):
        col = (D.WOOD, D.WOOD2, "#33251A", "#3F2D20")[k % 4]
        o.append(D.rect(x, y0, x + bw, y1, col))
        for j in range(5):
            gx = x + 20 + j * 30 + rng.uniform(-6, 6)
            pts = [(gx + 8 * np.sin(yy * 0.004 + j + k), yy) for yy in range(y0, y1 + 1, 300)]
            o.append(D.thin(pts, 1.3, D.GRAIN, seed + k * 10 + j, op=0.55))
        for j in range(2):
            ky = rng.uniform(y0, y1)
            kx = x + rng.uniform(40, bw - 40)
            o.append(shape(ellipse_pts(kx, ky, 12, 26, n=10), D.WOOD_DK, seed=seed + 300 + k * 3 + j, w=1.6, shade=0.2,
                           hi=0))
            o.append(D.thin([(kx - 18, ky - 60), (kx - 22, ky), (kx - 16, ky + 60)], 1.2, D.GRAIN, seed + 400 + k + j,
                            op=0.6))
        o.append(D.rect(x - 3, y0, x + 3, y1, "#14100C"))
        for yy in (y0 + 300, y1 - 400):
            o.append(dot(x + 16, yy, 4, "#14100C") + dot(x + 15, yy - 1, 1.4, "#6A4E38"))
            o.append(dot(x + bw - 16, yy + 6, 4, "#14100C"))
    for k in range(3):   # scratches
        sx, sy = rng.uniform(x0, x1), rng.uniform(y0, y1)
        o.append(D.thin([(sx, sy), (sx + rng.uniform(60, 160), sy + rng.uniform(-20, 20))], 1.6, "#8A7058", seed + 500 + k,
                        op=0.6))
    return "".join(o)


@lru_cache(None)
def envelope(name="June", seal=True):
    """Mom's envelope: bone paper, a pointed flap, a dried-blood wax seal broken open. Origin = centre."""
    o = [D.poly([(-250, -150), (262, -144), (258, 166), (-246, 160)], "#000000", 0.3)]
    o.append(shape([(-260, -160), (250, -154), (246, 150), (-256, 156)], "#DCCFAE", seed=8200, w=4, shade=0.06, hi=0.03,
                   smooth=False))
    o.append(shape([(-256, -156), (0, 40), (246, -150)], "#CFC2A0", seed=8201, w=3, shade=0.12, hi=0.05, smooth=False))
    o.append(D.thin([(-256, 156), (-40, -10)], 1.6, CREASE, 8202) + D.thin([(246, 150), (40, -10)], 1.6, CREASE, 8203))
    o.append(P.text(name, 20, 110, 70, HAND, rot=-4))
    if seal:
        o.append(shape(ellipse_pts(0, 34, 34, 30, n=12, lump=0.12, seed=3), BRICK, seed=8204, w=3, shade=0.25, hi=0.2))
        o.append(D.thin([(-14, 30), (16, 40)], 2, tone(BRICK)[1], 8205))
        o.append(P.text("E", 0, 48, 34, tone(BRICK)[1], family="Liberation Serif", weight=700))
    return "".join(o)


@lru_cache(None)
def hairpin():
    return D.thin([(0, 0), (90, -8), (96, 0), (2, 10)], 3, "#2E2018", 8210)


def letter_scene(T, t, cand=(1010, 300), lights=True, extra=""):
    """the letter lying on the nightstand by candlelight, as everything so far is written on it"""
    o = [S_BG(tabletop())]
    o.append(g(envelope(), 1040, 2050, -14))
    o.append(g(hairpin(), 60, 2140, 24))
    o.append(g(P.candle(t, 8), cand[0], cand[1], 0, 1.1))
    # wax drips pooled on the wood under the candle
    for k, (dx, dy, r) in enumerate(((-90, 20, 16), (-60, 40, 10), (80, 30, 12))):
        o.append(shape(ellipse_pts(cand[0] + dx, cand[1] + dy, r, r * 0.6, n=8), PAPER, seed=8220 + k, w=2, shade=0.3,
                       hi=0.2))
    o.append(letter_sheet())
    o.append(letter_words(T))
    o.append(signature(T))
    o.append(extra)
    return "".join(o)


def S_BG(svg):
    return "<!--BG-->" + svg + "<!--/BG-->"


# =========================================================================== JUNE in fresh sawdust
_STROKES = {   # block capitals drawn with a fingertip, letter cell 0..100 x 0..140
    "J": [[(72, 0), (72, 104), (62, 132), (36, 140), (10, 120), (6, 98)], [(36, 2), (100, 0)]],
    "U": [[(8, 0), (6, 96), (22, 132), (52, 140), (80, 128), (94, 96), (94, 0)]],
    "N": [[(8, 140), (6, 0), (92, 140), (94, 0)]],
    "E": [[(92, 2), (10, 0), (8, 70), (8, 140), (94, 138)], [(8, 70), (76, 70)]],
}


@lru_cache(None)
def sawdust_name(word="JUNE", cell=300, seed=0):
    """the name written in a drift of fresh sawdust on the table (seen from above). Origin = centre."""
    rng = np.random.default_rng(seed + 8300)
    o = []
    n = len(word)
    x_start = -(n * cell) / 2
    sc = cell / 135
    # a loose spill of dust around the letters first
    for k in range(700):
        x, y = rng.normal(0, n * cell * 0.33), rng.normal(0, cell * 0.55)
        o.append(dot(x, y, rng.uniform(0.8, 2.8), SAW[k % 3]))
    for li, ch in enumerate(word):
        ox = x_start + li * cell + cell * 0.14
        for si, stroke in enumerate(_STROKES[ch]):
            P_ = np.array([(ox + px * sc, -70 * sc + py * sc) for px, py in stroke])
            # resample along the stroke
            pts = [P_[0]]
            for a, b in zip(P_[:-1], P_[1:]):
                m = max(2, int(np.linalg.norm(b - a) / 6))
                for j in range(1, m + 1):
                    pts.append(a + (b - a) * j / m)
            pts = np.array(pts)
            # the drift: a ridge of heaped dust either side of the furrow the finger left
            for k, (px, py) in enumerate(pts):
                for side in (-1, 1):
                    for j in range(3):
                        if k + 1 < len(pts):
                            dx, dy = pts[k + 1] - pts[k]
                        else:
                            dx, dy = pts[k] - pts[k - 1]
                        L = np.hypot(dx, dy) + 1e-6
                        nx, ny = -dy / L, dx / L
                        off = side * rng.uniform(9, 19) * sc
                        o.append(dot(px + nx * off + rng.normal(0, 3), py + ny * off + rng.normal(0, 3),
                                     rng.uniform(1.6, 3.8) * sc, SAW[(k + j + side) % 4]))
                # bright fresh dust right on the crest
                o.append(dot(px + rng.normal(0, 4), py + rng.normal(0, 4), rng.uniform(1.5, 3.4) * sc, SAW[4]))
            # the furrow itself: bare wood showing through, with a dark trough edge
            o.append(ink([tuple(p) for p in P_], w=11 * sc, seed=8310 + li * 5 + si, color="#33251A", taper=(0.05, 0.05),
                         wobble=0.6))
            o.append(ink([tuple(p + (3, 4)) for p in P_], w=4 * sc, seed=8320 + li * 5 + si, color="#14100C",
                         taper=(0.1, 0.1), wobble=0.6, opacity=0.6))
    # curled shavings
    for k in range(9):
        x, y = rng.uniform(-n * cell * 0.6, n * cell * 0.6), rng.choice([-1, 1]) * rng.uniform(cell * 0.55, cell * 0.9)
        o.append(g(shaving(k), x, y, rng.uniform(0, 360), rng.uniform(0.6, 1.1)))
    return "".join(o)


@lru_cache(None)
def shaving(seed=0):
    rng = np.random.default_rng(seed + 8400)
    a = np.linspace(0, 4.6, 24)
    r = 34 * (1 - a / 7)
    pts = [(np.cos(t) * rr, np.sin(t) * rr * 0.55) for t, rr in zip(a, r)]
    return (ink(pts, w=14, seed=8401 + seed, color="#CFC2A0", taper=(0.1, 0.4), wobble=0.3) +
            ink(pts[::2], w=3, seed=8402 + seed, color="#8A7058", taper=(0.2, 0.5), wobble=0.3))


@lru_cache(None)
def carpenter_pencil():
    """a flat carpenter's pencil, knife-sharpened, 'S. CROWE' scratched in the side (the hidden clue)"""
    o = [shape([(-150, -14), (110, -14), (150, 0), (110, 14), (-150, 14)], BRICK, seed=8450, w=3, shade=0.25, hi=0.15,
               smooth=False),
         shape([(110, -14), (150, 0), (110, 14)], "#C98E62", seed=8451, w=2.4, shade=0.2, hi=0.1, smooth=False),
         shape([(138, -4), (156, 0), (138, 4)], INK, seed=8452, w=1.4, shade=0, hi=0, smooth=False),
         P.text("S. CROWE", -30, 8, 18, "#C98E62", family="Liberation Serif", weight=700, spacing=2)]
    return "".join(o)


# =========================================================================== 1931: the farm offer
@lru_cache(None)
def offer_letter():
    """a typed land-agent letter: the Crowe farm offered for almost nothing. Origin = centre."""
    o = [D.poly([(-330, -440), (350, -430), (346, 470), (-326, 462)], "#000000", 0.3)]
    o.append(shape([(-350, -460), (330, -452), (326, 450), (-346, 444)], PAPER, seed=8500, w=4, shade=0.03, hi=0.02,
                   smooth=False))
    rng = np.random.default_rng(85)
    for k in range(30):
        o.append(dot(rng.uniform(-340, 320), rng.uniform(-450, 440), rng.uniform(1, 3), FOX))
    typ = dict(family="Liberation Mono", weight=700, anchor="start")
    o.append(P.text("HARLAN &amp; PELL", 0, -380, 40, INK, family="Liberation Serif", weight=700, spacing=4))
    o.append(P.text("LAND AGENTS - CROWE COUNTY", 0, -340, 22, HAND_FADE, family="Liberation Serif", weight=700,
                    spacing=3))
    o.append(D.thin([(-280, -320), (280, -322)], 2.4, INK, 8501))
    lines = [("Sept. 9, 1931", -280, -270), ("Dear Mr. Hollis,", -280, -200),
             ("The Crowe property at the", -280, -140), ("end of Crowe Lane: house,", -280, -100),
             ("barn and forty acres,", -280, -60), ("is yours for", -280, 10)]
    for txt, x, y in lines:
        o.append(P.text(txt, x, y, 30, INK, **typ))
    o.append(P.text("$100", 0, 120, 110, BRICK, family="Liberation Mono", weight=700))
    o.append(D.thin([(-120, 140), (120, 136)], 4, BRICK, 8502))
    o.append(P.text("(the owners are anxious", -280, 220, 26, HAND_FADE, **typ))
    o.append(P.text(" to sell. no questions.)", -280, 256, 26, HAND_FADE, **typ))
    o.append(P.text("W. Harlan", 120, 360, 50, HAND, rot=-4))
    # Dad's pencil sums in the margin
    o.append(P.text("a STEAL!", 200, -10, 40, "#2E2018", rot=-12))
    o.append(D.thin([(150, 20), (280, 14)], 2.4, "#2E2018", 8503))
    return "".join(o)


# =========================================================================== the hall: door eight
@lru_cache(None)
def hall8_static(gone=False, night=False):
    """upstairs hall with the new doors: door 7 cut off at the left, DOOR EIGHT centre, chalk numbers.
    gone=True: smooth wallpaper where door eight was, only the chalk 8 left floating on it."""
    o = [D.cornice(300), D.wallpaper(-900, 300, 1980, 1110, seed=13)]
    o.append(D.peel(990, 340, 0.9, 81, flip=True))
    o.append(D.cobweb(-20, 300, 200, "tl", 82))
    o.append(D.wainscot(1110, 340, seed=5))
    o.append(D.floor(1450, 2100, 540, seed=14))
    o.append(D.runner_rug(-300, 1380, 1600, 90))
    o.append(g(P.portrait(), 935, 520, -3, 0.62))                # the stern portrait again
    o.append(g(D.sconce(lit=False), 860, 860, 0, 1.0))
    # door seven at far left, half off frame, with its chalk number
    o.append(g(P.door_frame(), -60, 1450, 0, 1.0))
    o.append(g(P.the_door(stain=False), -60, 1450))
    o.append(P.text("7", -60, 580, 70, "#E8DCC0", rot=-6))
    if not gone:
        o.append(g(P.door_frame(), 540, 1450))
        o.append(P.text("8", 540, 580, 78, "#E8DCC0", rot=4))
        for x in (352, 728):   # the wallpaper runs behind the frame (series clue)
            for y in range(680, 1100, 110):
                o.append(g(D.damask_tile(6000), x, y, 0, 0.22))
    else:
        o.append(P.text("8", 540, 580, 78, "#E8DCC0", rot=4))
        # a faint ghost of the frame: cleaner paper where the moulding was
        o.append(D.poly([(312, 610), (768, 610), (768, 1450), (312, 1450)], "#CFC2A0", 0.18))
        for k in range(5):
            o.append(dot(330 + k * 100, 1000 + (k % 2) * 40, 2.5, "#3A2A1A"))     # nail holes
    return "".join(o)


def door_opening(t_open, glow=True):
    """door eight swinging inward on its left hinge (0 closed .. 1 open) with mould-green dark behind"""
    o = []
    if t_open > 0.01:
        o.append(D.poly([(360, 670), (720, 670), (720, 1450), (360, 1450)], "#0D0907"))
        if glow:
            o.append(P.glow(540, 1100, 260, "#4F6B4A", 0.35 * t_open))
            # the endless corridor glimpsed: receding door frames
            for k in range(4):
                s = 0.6 ** (k + 1)
                o.append(g(D.thin([(-180, 0), (-180, -780), (180, -780), (180, 0)], 4, "#34492F", 8600 + k), 540,
                           1100 + 350 * s, 0, s))
    sx = 1 - 0.82 * t_open
    o.append(g(g(P.the_door(stain=False), 180, 0), 360, 1450, 0, sx, 1.0))
    return "".join(o)


# =========================================================================== Mom & Dad's room, morning
@lru_cache(None)
def parents_room_static():
    o = [D.cornice(260), D.wallpaper(-900, 260, 1980, 1080, seed=18)]
    o.append(D.cobweb(-20, 260, 170, "tl", 83))
    o.append(D.wainscot(1080, 320, seed=8))
    o.append(D.floor(1400, 2100, 600, seed=19))
    o.append(g(D.curtained_window(320, 470, night=False, seed=3), 820, 900, 0, 1.0))
    o.append(g(D.frame_cluster(), 250, 620, 0, 0.5))
    # a wardrobe with one door ajar, Mom's dresses inside
    o.append(shape([(-260, 1400), (-260, 520), (40, 500), (40, 1400)], D.WOOD2, seed=8700, w=4.5, shade=0.15, hi=0.08,
                   hi_col=D.WOOD_HI, smooth=False, tex="ticks", tex_n=10))
    o.append(D.poly([(-110, 560), (30, 552), (30, 1360), (-110, 1360)], "#14100C"))
    for k, c in enumerate((TEAL, BRICK, "#8C7F66")):
        o.append(shape([(-96 + k * 40, 600), (-70 + k * 40, 600), (-60 + k * 40, 1100), (-110 + k * 40, 1100)], c,
                       seed=8710 + k, w=2.6, shade=0.2, hi=0.1))
    o.append(g(shape([(0, 0), (-110, -40), (-110, 860), (0, 820)], D.WOOD, seed=8720, w=4, shade=0.2, hi=0.1,
                     smooth=False), 30, 560))
    return "".join(o)


def parents_room(t):
    o = [parents_room_static()]
    for x, w in ((600, 110), (760, 90)):       # morning light through the window, with dust
        o.append(D.poly([(x, 450), (x + w, 450), (x + w - 520, 2100), (x - 520, 2100)], "#F7EFDC", 0.14))
    o.append(D.dust_motes(t, 100, 500, 1000, 1900, 36, 81))
    return "".join(o)


@lru_cache(None)
def moms_side():
    """Mom's side of the bed: made, cold, a dent in the pillow; her nightstand with a burnt-out candle,
    her reading glasses and the empty spot where the shawl hung. Origin = floor under the bed centre."""
    o = [g(S2.bed_detailed(4), 0, 0)]
    o.append(g(P.pillow(5), -240, -240, 0, 1.0))
    o.append(D.thin([(-300, -246), (-240, -232), (-180, -246)], 3, CREASE, 8730))       # the dent
    o.append(g(S2.quilt_detailed(4, (TEAL, "#C9BD9C", OCHRE, BRICK)), 0, 0))
    return "".join(o)


@lru_cache(None)
def burnt_stub():
    """a candle burnt right down: a stub in a puddle of wax, a cold curl of smoke-black wick. Origin = base."""
    o = [shape([(-56, 0), (-40, -24), (40, -24), (56, 0)], OCHRE, seed=8740, w=4, shade=0.25, hi=0.25, hi_col="#EDB65C"),
         shape(ellipse_pts(0, -26, 44, 12, n=10, lump=0.2, seed=2), PAPER, seed=8741, w=3, shade=0.2, hi=0.1),
         shape([(-16, -26), (-16, -50), (16, -52), (16, -26)], PAPER, seed=8742, w=3, shade=0.2, hi=0.1),
         ink([(0, -52), (4, -64), (-2, -72)], w=3, seed=8743)]
    return "".join(o)


# =========================================================================== 1904: the doors come
def doors_corridor(t, n_doors, lit_last=0.0):
    """the old hall in 1904, doors appearing along it one after another (n_doors may be fractional:
    the newest one is still pushing out of the wallpaper). Origin-free: a full set."""
    o = [S2.hall_static(night=True, door=False)]
    slots = [(-240, 0.42), (-60, 0.42), (120, 0.42), (300, 0.42), (480, 0.42), (660, 0.42), (840, 0.42), (1020, 0.42),
             (1200, 0.42), (-150, 0.62), (190, 0.62), (870, 0.62), (540, 0.86)]
    for k in range(min(13, int(np.ceil(n_doors)))):
        x, s = slots[k]
        grow = min(1.0, n_doors - k)
        y = 1060 if s < 0.6 else (1250 if s < 0.8 else 1450)
        o.append(g(P.the_door(stain=(k == 12)), x, y, 0, s, s * (0.3 + 0.7 * grow)))
        o.append(P.text(str(k + 1), x, y - 780 * s - 18, 44 * s / 0.42 * 0.8, "#E8DCC0", rot=(k * 37) % 9 - 4))
    return "".join(o)
