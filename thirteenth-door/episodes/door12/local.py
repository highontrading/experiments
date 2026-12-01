"""Door 12 ("The Bargain") - episode-specific drawings.

carved_door(n)      the door with JUNE being carved into it (n letters cut; fractional = mid-cut)
hanging_lamp(t)     an oil lamp swinging on a chain; lamp_flame(t, x, y) gives its flame position
bench_fg(t)         foreground workbench edge with chisels, mallet, plane and curls of shavings
family_tintype()    Silas's lost family in a small tarnished frame (the grief behind the bargain)
rules_sheet(...)    the typed Rules, torn at 13; rules_scrap(reveal) the missing strip
door13(knock, glow) door thirteen: carved 13, brass handle, mould-green light under it
pip_bed_empty()     Pip's bed with the quilt thrown back and the teddy face-down on the floor
memory_frame(...)   the tintype-style vignette border for the sepia ghost glimpses
"""
import numpy as np
from functools import lru_cache
from ink import ink, shape, ellipse_pts, dot, g
from palette import INK, PAPER, OCHRE, BRICK, TEAL, SKIN, UMBER, tone
import detail as D
import props as P
import sets2 as S2
import cast as K

WOOD, WOOD_HI, WOOD_DK, GRAIN = D.WOOD, D.WOOD_HI, D.WOOD_DK, D.GRAIN


# ------------------------------------------------------------------ the door with June's name
def carved_letters(word, n, x, y, size, seed=0):
    """gouged capitals: dark cut, pale wood edge on the lower right, chips around the newest letter"""
    o = []
    full = int(np.floor(n))
    part = n - full
    step = size * 0.78
    x0 = x - step * (len(word) - 1) / 2
    for k, ch in enumerate(word):
        if k > full or (k == full and part < 0.05):
            break
        op = 1.0 if k < full else min(1.0, 0.25 + part)
        cx = x0 + k * step
        o.append(f'<g opacity="{op:.2f}">' +
                 P.text(ch, cx + 3, y + 3, size, "#6A4E38", family="Liberation Serif", weight=700) +
                 P.text(ch, cx, y, size, "#0E0B08", family="Liberation Serif", weight=700) + "</g>")
        if k == min(full, len(word) - 1):
            rng = np.random.default_rng(seed + k)
            for j in range(9):   # fresh chips and pale splinters
                a = rng.uniform(0, 2 * np.pi)
                r = rng.uniform(size * 0.3, size * 0.7)
                px, py = cx + np.cos(a) * r, y - size * 0.35 + np.sin(a) * r * 0.8
                o.append(shape(ellipse_pts(px, py, 5, 2.5, n=6, rot=a), "#C99A56", seed=seed + 40 + j, w=1.2, shade=0.2,
                               hi=0))
    return "".join(o)


def carved_door(n=4.0, word="JUNE"):
    """Door 12: the handleless door from Door 1, a name being cut into its upper panels. Origin = bottom centre."""
    o = [P.the_door(stain=False)]
    o.append(shape([(-150, -600), (150, -604), (150, -520), (-150, -516)], "#33241A", seed=7601, w=3, shade=0.2, hi=0.1,
                   smooth=False))
    o.append(carved_letters(word, n, 0, -530, 82, seed=7610))
    # pencil guide line and a ruler mark, like a carpenter would leave
    o.append(D.thin([(-140, -526), (140, -530)], 1.0, "#8F7A60", 7620, op=0.6))
    for k in range(6):
        o.append(D.thin([(-140 + k * 56, -520), (-140 + k * 56, -512)], 1.0, "#8F7A60", 7621 + k, op=0.6))
    return "".join(o)


# ------------------------------------------------------------------ the swinging oil lamp
def lamp_angle(t):
    return 7 * np.sin(t * 1.6) + 2 * np.sin(t * 3.1)


def lamp_flame(t, x, y, L=380):
    a = np.radians(lamp_angle(t))
    return x - np.sin(a) * (L + 130), y + np.cos(a) * (L + 130)


def hanging_lamp(t, L=380):
    """chain from the hook (origin) down to a brass lamp with a glass chimney. Swings slowly."""
    o = []
    for k in range(int(L / 24)):
        y = k * 24
        o.append(shape(ellipse_pts(0, y + 12, 5 if k % 2 else 3, 12, n=8), "#946222", seed=7700 + k, w=1.6, shade=0.2,
                       hi=0.2))
    o.append(shape([(-90, L + 10), (90, L + 10), (60, L + 40), (-60, L + 40)], "#5A4230", seed=7720, w=3, shade=0.25,
                   hi=0.2))   # smoke shade
    fl = 1 + 0.1 * np.sin(t * 21) + 0.06 * np.sin(t * 33)
    o.append(shape([(-26, L + 60), (26, L + 60), (34, L + 170), (-34, L + 170)], "#F7EFDC", seed=7721, w=3, shade=0.12,
                   hi=0.3, hi_col="#FFFFFF"))
    o.append(g(shape([(0, -40), (13, -12), (8, 6), (-8, 6), (-13, -12)], "#FFE7A8", seed=7722, w=0, outline=False,
                     shade=0, hi=0), 0, L + 140, 0, 1, fl))
    o.append(shape(ellipse_pts(0, L + 210, 58, 44, n=12), OCHRE, seed=7723, w=3.5, shade=0.25, hi=0.3, hi_col="#EDB65C"))
    o.append(shape([(-40, L + 170), (40, L + 170), (30, L + 182), (-30, L + 182)], "#946222", seed=7724, w=2.4,
                   shade=0.2, hi=0.1, smooth=False))
    o.append(dot(0, L + 254, 6, "#946222"))
    return g("".join(o), 0, 0, lamp_angle(t))


# ------------------------------------------------------------------ foreground bench
@lru_cache(None)
def bench_fg_static():
    """the near edge of Silas's workbench, seen low and close. Origin = left of the top edge."""
    o = [shape([(-200, 0), (1300, -10), (1300, 420), (-200, 420)], WOOD, seed=7800, w=6, shade=0.12, hi=0.08,
               hi_col=WOOD_HI, tex="ticks", tex_n=18, smooth=False)]
    o.append(shape([(-200, -40), (1300, -50), (1300, 4), (-200, 14)], "#4A3526", seed=7801, w=5, shade=0.25, hi=0.25,
                   hi_col=WOOD_HI, smooth=False))
    for k in range(9):
        o.append(D.thin([(-180 + k * 170, -30), (-60 + k * 170, -36)], 1.4, GRAIN, 7802 + k))
    # a mallet, a row of chisels, a block plane, shavings
    o.append(g(shape([(-60, -30), (60, -30), (64, 30), (-64, 30)], "#6B4A2E", seed=7820, w=4, shade=0.25, hi=0.2) +
               shape([(-12, 30), (12, 30), (10, 230), (-10, 230)], "#8F6E52", seed=7821, w=3.5, shade=0.2, hi=0.2),
               170, -90, -78))
    for k in range(4):
        x = 420 + k * 70
        o.append(g(shape([(-12, 0), (12, 0), (10, 110), (-10, 110)], "#6B4A2E", seed=7830 + k, w=3, shade=0.25, hi=0.2) +
                   shape([(-8, 110), (8, 110), (6 - k, 230 - k * 14), (-6 + k, 230 - k * 14)], "#8C8167", seed=7840 + k,
                         w=2.6, shade=0.3, hi=0.3, hi_col="#C9D2C0", smooth=False), x, -150, 84 + k * 3))
    o.append(shape([(820, -40), (1030, -44), (1010, -118), (850, -116)], "#5A4230", seed=7850, w=4, shade=0.25, hi=0.2,
                   hi_col=WOOD_HI))
    o.append(shape(ellipse_pts(930, -130, 40, 22, n=10), "#6B4A2E", seed=7851, w=3, shade=0.2, hi=0.2))
    rng = np.random.default_rng(78)
    for k in range(14):
        x = rng.uniform(-150, 1250)
        y = rng.uniform(-60, -40)
        r = rng.uniform(16, 34)
        pts = [(x + np.cos(a) * r * (1 - a / 9), y - r + np.sin(a) * r * (1 - a / 9)) for a in np.linspace(0, 6, 12)]
        o.append(ink(pts, w=4.5, seed=7860 + k, color="#C99A56", taper=(0.2, 0.6)))
    return "".join(o)


def bench_fg(t):
    return bench_fg_static()


@lru_cache(None)
def family_tintype():
    """a woman and a little girl, faded, in a tarnished brass frame. Origin = centre."""
    o = [shape([(-90, -120), (90, -122), (92, 120), (-92, 118)], "#946222", seed=7900, w=4, shade=0.25, hi=0.25,
               hi_col="#EDB65C", smooth=False),
         shape([(-70, -100), (70, -100), (70, 100), (-70, 100)], "#8C7F66", seed=7901, w=2.4, shade=0.1, hi=0, smooth=False)]
    o.append(shape(ellipse_pts(-26, -36, 20, 24, n=10), "#B9A984", seed=7902, w=1.8, shade=0.2, hi=0))   # mother
    o.append(shape([(-56, 100), (-48, -8), (-4, -8), (4, 100)], "#3A3028", seed=7903, w=1.8, shade=0.1, hi=0))
    o.append(shape([(-38, -60), (-14, -62), (-6, -40), (-46, -40)], "#3A3028", seed=7904, w=1.4, shade=0, hi=0))
    o.append(shape(ellipse_pts(30, 10, 14, 17, n=9), "#B9A984", seed=7905, w=1.6, shade=0.2, hi=0))         # girl
    o.append(shape([(12, 100), (16, 30), (44, 30), (48, 100)], "#BFAF8E", seed=7906, w=1.6, shade=0.1, hi=0))
    o.append(D.thin([(18, 0), (12, 34)], 4, "#3A3028", 7907) + D.thin([(42, 0), (48, 34)], 4, "#3A3028", 7908))
    o.append(D.poly([(-70, -100), (70, -100), (70, -40), (-70, -70)], "#F7EFDC", 0.12))
    for k in range(5):   # silvering spots
        o.append(dot(-50 + k * 25, 70 - (k % 2) * 120, 4, "#BFAF8E"))
    return "".join(o)


# ------------------------------------------------------------------ the Rules, torn
RULES = ["1. Count the doors every morning.",
         "2. Never open a new door alone.",
         "3. If the hammering stops before dawn, hide.",
         "4. If it calls you by name, do not answer.",
         "5. Keep a lamp lit in every room.",
         "6. Do not nail the doors shut. It only makes him angry.",
         "7. Never sleep with your back to a wall.",
         "8. If you hear a child laughing in the walls, do not laugh back.",
         "9. Do not go down to the cellar after dark.",
         "10. Count your family at supper.",
         "11. If the count is wrong, leave the table.",
         "12. Never speak to the Carpenter.",
         "13. Whatever you do, never ..."]   # canonical text: thirteenth-door/RULES.md


def _wrap(line, n=40):
    """wrap a typed rule onto two lines, the second indented under the text"""
    if len(line) <= n:
        return [line]
    cut = line.rfind(" ", 0, n)
    num = line.split(" ")[0]
    return [line[:cut], " " * (len(num) + 1) + line[cut + 1:]]


TYPED = [ln for r in RULES for ln in _wrap(r)]
LH = 44                      # typed line height
TOP = -440                   # first rule's baseline
TEAR_Y = TOP + LH * (len(TYPED) - 1) + 34


@lru_cache(None)
def rules_sheet(highlight=False):
    """typed sheet, yellowed, torn off right after rule 13's 'never ...'. Origin = centre of the sheet."""
    ty = TEAR_Y
    tear = [(-320, ty), (-270, ty - 16), (-220, ty + 10), (-170, ty - 12), (-120, ty + 14), (-70, ty - 14), (-20, ty + 8),
            (30, ty - 18), (80, ty + 12), (130, ty - 12), (180, ty + 10), (230, ty - 16), (320, ty + 6)]
    o = [shape([(-320, -540), (320, -544)] + tear[::-1], "#DCCFAE", seed=8000, w=4, shade=0.06, hi=0.03, smooth=False)]
    o.append(D.poly([(-320, -540), (-200, -540), (-320, -420)], "#BFAF8E", 0.6))                     # foxed corner
    for k, (x, y, r) in enumerate(((180, -300, 60), (-150, 120, 80), (60, 220, 50))):                # tea stains
        pts = ellipse_pts(x, y, r, r * 0.8, n=12, lump=0.25, seed=k)
        o.append(D.poly(pts, "#A99B76", 0.25) + D.thin(pts + [pts[0]], 1.2, "#8C7F60", 8010 + k, op=0.5))
    o.append(P.text("THE RULES OF THIS HOUSE", 0, -496, 30, "#7E2A20", family="Liberation Mono", weight=700))
    for k, line in enumerate(TYPED):
        o.append(f'<text x="-296" y="{TOP + k * LH}" font-family="Liberation Mono" font-weight="700" font-size="24" '
                 f'fill="#2E2018" xml:space="preserve">{line}</text>')
    if highlight:
        y = TOP + LH * (len(TYPED) - 1) + 8
        o.append(D.thin([(-296, y), (150, y - 3)], 4, BRICK, 8020, op=0.85))
    for k in range(8):   # typewriter ink specks
        o.append(dot(-260 + k * 70, -520 + (k % 3) * 300, 1.8, "#2E2018"))
    return "".join(o)


def rules_scrap(reveal=1.0):
    """the missing half of rule 13, in shaky pencil: '... open the last door alone.' Torn on top to match the
    sheet. Origin = its centre."""
    tear = [(-320, -26), (-270, -42), (-220, -16), (-170, -38), (-120, -12), (-70, -40), (-20, -18), (30, -44),
            (80, -14), (130, -38), (180, -16), (230, -42), (320, -20)]
    o = [shape(tear + [(320, 70), (-320, 72)], "#DCCFAE", seed=8040, w=4, shade=0.08, hi=0.03, smooth=False)]
    txt = "... open the last door alone."
    n = int(len(txt) * min(1, max(0, reveal)))
    if n:
        o.append(P.text(txt[:n], -280, 40, 52, "#5A4F3C", family="Caveat", weight=600, anchor="start", rot=-2))
    return "".join(o)


# ------------------------------------------------------------------ door thirteen
@lru_cache(None)
def door13_static(handle=True):
    W, H = 380, 800
    o = [shape([(-W / 2, 0), (-W / 2, -H), (W / 2, -H), (W / 2, 0)], "#2A1D14", seed=8100, w=6, shade=0.1, hi=0.05,
               shade_col="#1A120C", hi_col=WOOD_HI, smooth=False)]
    for k, (x0, y0, x1, y1) in enumerate(((-150, -760, -20, -440), (20, -760, 150, -440), (-150, -390, -20, -50),
                                          (20, -390, 150, -50))):
        o.append(shape([(x0, y1), (x0, y0), (x1, y0), (x1, y1)], "#24180F", seed=8101 + k, w=4, shade=0.18, hi=0.12,
                       shade_col="#120C08", hi_col="#4A3526", smooth=False))
    rng = np.random.default_rng(81)
    for k in range(18):
        x, y = rng.uniform(-170, 170), rng.uniform(-780, -20)
        o.append(ink([(x, y), (x + rng.uniform(-4, 4), y + rng.uniform(30, 70))], w=2.2, seed=8110 + k, color="#0E0B08"))
    # 13 carved deep on the top rail
    o.append(P.text("13", 4, -590, 120, "#8F6E52", family="Liberation Serif", weight=700))
    o.append(P.text("13", 0, -596, 120, "#0A0604", family="Liberation Serif", weight=700))
    # fresh nail heads all round the frame edge: it was just built
    for k in range(12):
        y = -770 + k * 66
        o.append(dot(-176, y, 3.5, "#8C8167") + dot(176, y + 20, 3.5, "#8C8167"))
    if handle:
        o.append(shape([(126, -440), (164, -440), (168, -330), (122, -330)], OCHRE, seed=8130, w=3.5, shade=0.25,
                       hi=0.25, hi_col="#EDB65C"))
        o.append(shape(ellipse_pts(145, -400, 26, 24, n=12), OCHRE, seed=8131, w=3.5, shade=0.3, hi=0.3,
                       hi_col="#FFE7A8"))
        o.append(g(shape(P.keyhole_shape(0.7), "#0A0604", seed=8132, w=1.6, shade=0, hi=0, smooth=False), 145, -350))
    # a long dried-blood handprint smear
    o.append(shape([(-100, -300), (-60, -330), (-40, -220), (-70, -160), (-110, -200)], BRICK, seed=8140, w=0,
                   outline=False, shade=0.2, hi=0))
    return "".join(o)


def door13(t=0.0, knock=0.0, glow=0.6, handle=True):
    """knock = 0..1 shudder strength. glow = light under the door (mould green). Origin = bottom centre."""
    sh = knock * np.sin(t * 70) * 6
    o = [g(P.door_frame(), 0, 0, 0, 1.06, 1.0)]
    if glow > 0:   # sickly light leaking from the gap underneath
        o.append(D.poly([(-180, -4), (180, -4), (330, 110), (-330, 110)], "#71906A", 0.32 * glow))
        o.append(D.poly([(-180, -6), (180, -6), (186, 4), (-186, 4)], "#9CC4B5", 0.9 * glow))
    o.append(g(door13_static(handle), sh, 0, sh * 0.15))
    if knock > 0.05:  # dust shaken from the lintel
        rng = np.random.default_rng(int(t * 15))
        for k in range(10):
            o.append(dot(rng.uniform(-200, 200), -820 + rng.uniform(0, 260) * knock, 2.4, "#C9BD9C"))
    return "".join(o)


# ------------------------------------------------------------------ Pip's empty bed
@lru_cache(None)
def pip_bed_empty():
    """small bed, head left, quilt thrown back in a heap, dent in the pillow. Origin = floor centre."""
    o = [S2.bed_detailed(1)]
    o.append(g(P.pillow(2), -180, -100, 0, 1.0))
    o.append(D.poly([(-230, -190), (-130, -196), (-150, -170), (-210, -168)], "#BFAF8E", 0.8))      # the dent
    heap = [(60, -160), (120, -250), (220, -270), (330, -230), (340, -112), (40, -112)]
    o.append(shape(heap, TEAL, seed=8200, w=5, shade=0.22, hi=0.08, tex="ticks", tex_n=8))
    for k in range(5):
        x = 90 + k * 50
        o.append(shape([(x, -200 + (k % 2) * 30), (x + 44, -206 + (k % 2) * 30), (x + 40, -160), (x - 2, -156)],
                       (OCHRE, BRICK, "#C9BD9C", TEAL, BRICK)[k], seed=8210 + k, w=1.6, shade=0.2, hi=0.08, smooth=False))
    o.append(D.poly([(-300, -160), (40, -160), (40, -112), (-310, -112)], "#C9BD9C"))                  # bare sheet
    o.append(D.thin([(-280, -140), (20, -146)], 1.4, "#BFAF8E", 8220))
    return "".join(o)


@lru_cache(None)
def teddy_fallen():
    """the one-eyed teddy, face-down on the floorboards. Origin = centre."""
    return g(K.teddy(), 0, 0, 100, 1.0)


# ------------------------------------------------------------------ ghost-glimpse frame
def memory_frame(year, t=0.0):
    """a tintype vignette border with the year scratched in the corner; drawn on top of a sepia glimpse."""
    o = []
    hole = ellipse_pts(540, 900, 470, 700, n=26, lump=0.03, seed=8300)
    outer = [(-900, -900), (1980, -900), (1980, 2900), (-900, 2900)]
    path = "M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in outer) + "Z M" + " ".join(f"{x:.1f},{y:.1f}" for x, y in hole) + "Z"
    o.append(f'<path d="{path}" fill="#2A1F18" fill-rule="evenodd" fill-opacity="0.9"/>')
    o.append(ink(hole + [hole[0]], w=7, seed=8301, color="#946222"))
    o.append(P.text(year, 820, 1640, 84, "#E8DCC0", family="Liberation Serif", weight=700, rot=-6))
    o.append(ink([(700, 1660), (950, 1640)], w=3, seed=8302, color=BRICK))
    return "".join(o)
