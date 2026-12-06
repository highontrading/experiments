"""Torsos and clothes (LOCAL units, facing left, see face.py). Each garment returns svg through a Rig."""
import numpy as np
from shapely.geometry import Polygon, Point
from kit import fill, gfill, outline, line, fine, clip, ticks, dots, smooth_pts, rng, dash_row, knit, florals
from ink import ink, f1
from face import _poly, _halfplane
from body import shade_poly, folds
from palette import INK, tone, dark, light, LEATHER, GOLD, WHITE, ACCENT, BONE, KHAKI, NAVY, TIN


SHIRT = [(-60, 250), (-140, 290), (-190, 352), (-198, 520), (-180, 760), (-168, 960), (-176, 1010), (190, 1020),
         (182, 960), (196, 760), (220, 540), (232, 390), (206, 318), (60, 256)]


def shirt(rig, L, col, seed, collar=True, pockets=True, epaulettes=True, placket=True, vest=WHITE, open_neck=True,
          pattern=None):
    out = []
    S = rig.P(SHIRT)
    out.append(shade_poly(S, col, L, off=-rig.w(30), seed=seed, wav=rig.w(16)))
    if pattern:
        out.append(clip(S, pattern(_poly(S))))
    # neck opening: vest / skin in the V
    if open_neck:
        out.append(fill(rig.P([(-34, 278), (14, 290), (-6, 380)]), vest, seed=seed + 1))
        out.append(line(rig.P([(-30, 300), (-6, 312), (12, 300)]), w=rig.w(2.0), seed=seed + 2, op=0.6))
    # folds pulled from the armpits, sagging at the belt
    out.append(folds(rig, [[(-176, 420), (-150, 520), (-140, 640), (-156, 650), (-170, 540), (-190, 440)],
                           [(200, 430), (176, 540), (170, 660), (184, 664), (196, 560), (216, 452)],
                           [(-120, 860), (-40, 900), (20, 960), (6, 970), (-50, 920), (-130, 880)],
                           [(60, 880), (130, 920), (170, 980), (156, 986), (116, 940), (52, 896)]], col, seed + 10, L))
    out.append(line(rig.P([(-150, 600), (-110, 700), (-100, 800)]), w=rig.w(2.2), seed=seed + 30, op=0.6))
    out.append(line(rig.P([(120, 620), (140, 720), (150, 820)]), w=rig.w(2.2), seed=seed + 31, op=0.6))
    if placket:
        out.append(line(rig.P([(-8, 372), (-20, 700), (-30, 1000)]), w=rig.w(14), seed=seed + 3, col=light(col),
                        taper=(0.02, 0.02), op=0.55))
        out.append(line(rig.P([(4, 372), (-8, 700), (-18, 1000)]), w=rig.w(2.4), seed=seed + 4, op=0.85))
        for k, y in enumerate((440, 560, 680, 800, 920)):
            x = -12 - (y - 372) * 0.03
            c = rig.p((x, y))
            out.append(f'<circle cx="{f1(c[0])}" cy="{f1(c[1])}" r="{f1(rig.w(8))}" fill="{light(col)}"/>'
                       f'<circle cx="{f1(c[0] - rig.w(2))}" cy="{f1(c[1] - rig.w(2))}" r="{f1(rig.w(3))}" fill="#F4ECD8"/>')
            out.append(ink(rig.P([(x - 6, y + 5), (x, y + 9), (x + 6, y + 4)]), w=rig.w(2.0), seed=seed + 40 + k, smooth=False))
    if pockets:
        for k, (x0, x1, y0) in enumerate([(50, 160, 440), (-170, -100, 430)]):
            pk = [(x0, y0), (x1, y0 - 4), (x1 + 2, y0 + 120), (x0 + 4, y0 + 124)]
            out.append(fill(rig.P(pk), col, seed=seed + 50 + k))
            out.append(outline(rig.P(pk), w=rig.w(2.6), seed=seed + 52 + k, breaks=2))
            fl = [(x0 - 4, y0 - 6), (x1 + 4, y0 - 10), (x1 + 2, y0 + 30), ((x0 + x1) / 2, y0 + 40), (x0, y0 + 30)]
            out.append(fill(rig.P(fl), light(col), seed=seed + 54 + k))
            out.append(fill(rig.P([(x0, y0 + 26), (x1 + 2, y0 + 24), (x1 + 2, y0 + 30), ((x0 + x1) / 2, y0 + 40),
                                   (x0, y0 + 30)]), dark(col), seed=seed + 56 + k, op=0.8))
            out.append(outline(rig.P(fl), w=rig.w(2.6), seed=seed + 58 + k))
            out.append(dash_row(rig.p((x0 + 6, y0 + 112)), rig.p((x1 - 4, y0 + 108)), seed + 60 + k, dark(col),
                                dash=(rig.w(5), rig.w(8)), gap=(rig.w(4), rig.w(6)), w=rig.w(1.4), op=0.7))
    if epaulettes:
        ep = [(50, 290), (210, 330), (214, 354), (54, 314)]
        out.append(fill(rig.P(ep), light(col), seed=seed + 70))
        out.append(outline(rig.P(ep), w=rig.w(2.4), seed=seed + 71, smooth=False))
        b = rig.p((70, 304))
        out.append(f'<circle cx="{f1(b[0])}" cy="{f1(b[1])}" r="{f1(rig.w(7))}" fill="{GOLD}"/>')
    if collar:
        for k, c in enumerate([[(-64, 252), (-104, 300), (-60, 340), (-30, 292)], [(36, 258), (110, 300), (40, 346), (8, 300)]]):
            out.append(shade_poly(rig.P(c), col, L, off=-rig.w(4), seed=seed + 80 + k))
            out.append(outline(rig.P(c), w=rig.w(2.8), seed=seed + 82 + k))
    out.append(outline(S, w=rig.w(4.4), seed=seed + 90, breaks=3))
    return "".join(out)


def conductor_kit(rig, L, seed, badge="117", bag=True):
    """leather cash-bag strap across the chest, the bag at the near hip, the brass badge, the pen"""
    out = []
    strap = [(-150, 320), (-110, 306), (210, 880), (176, 902)]
    out.append(shade_poly(rig.P(strap), LEATHER, L, off=-rig.w(4), seed=seed))
    for side in (0.2, 0.8):
        a = np.array(strap[0]) * (1 - side) + np.array(strap[1]) * side
        b = np.array(strap[3]) * (1 - side) + np.array(strap[2]) * side
        out.append(dash_row(rig.p(a + (0, 8)), rig.p(b - (0, 8)), seed + 3 + int(side * 10), light(LEATHER),
                            dash=(rig.w(6), rig.w(9)), gap=(rig.w(4), rig.w(7)), w=rig.w(1.4), op=0.8))
    out.append(outline(rig.P(strap), w=rig.w(3.0), seed=seed + 5, smooth=False, breaks=2))
    # brass buckle
    bk = [(-14, 540), (40, 572), (26, 600), (-28, 568)]
    out.append(fill(rig.P(bk), GOLD, seed=seed + 6))
    out.append(fill(rig.P([(-4, 556), (26, 574), (18, 588), (-12, 570)]), dark(LEATHER), seed=seed + 7))
    out.append(outline(rig.P(bk), w=rig.w(2.4), seed=seed + 8, smooth=False))
    if bag:
        bg = [(90, 860), (270, 840), (290, 1080), (110, 1110)]
        out.append(shade_poly(rig.P(bg), LEATHER, L, off=-rig.w(10), seed=seed + 10))
        fl = [(84, 852), (276, 832), (282, 940), (190, 964), (92, 952)]
        out.append(shade_poly(rig.P(fl), light(LEATHER), L, off=-rig.w(10), seed=seed + 11))
        out.append(dash_row(rig.p((100, 940)), rig.p((270, 928)), seed + 12, dark(LEATHER), dash=(rig.w(6), rig.w(9)),
                            gap=(rig.w(4), rig.w(7)), w=rig.w(1.4), op=0.8))
        cl = rig.p((188, 958))
        out.append(f'<rect x="{f1(cl[0] - rig.w(12))}" y="{f1(cl[1] - rig.w(8))}" width="{f1(rig.w(24))}" '
                   f'height="{f1(rig.w(18))}" rx="{f1(rig.w(3))}" fill="{GOLD}"/>')
        out.append(outline(rig.P(bg), w=rig.w(3.4), seed=seed + 13, breaks=2))
        out.append(outline(rig.P(fl), w=rig.w(3.0), seed=seed + 14, breaks=2))
        # wear: scuffs on the leather
        out.append(ticks(_poly(rig.P(bg)).buffer(-rig.w(10)), 18, seed + 15, light(LEATHER), ang=0.2, ln=(rig.w(4), rig.w(9)),
                         w=rig.w(1.4), op=0.6))
    # badge on the near chest
    b = [(70, 380), (150, 372), (154, 412), (74, 420)]
    out.append(fill(rig.P(b), GOLD, seed=seed + 20))
    out.append(fill(rig.P([(70, 380), (150, 372), (151, 384), (71, 392)]), light(GOLD), seed=seed + 21))
    out.append(outline(rig.P(b), w=rig.w(2.2), seed=seed + 22, smooth=False))
    c = rig.p((112, 402))
    out.append(f'<text x="{f1(c[0])}" y="{f1(c[1])}" font-family="DejaVu Sans" font-weight="bold" '
               f'font-size="{f1(rig.w(24))}" fill="{INK}" text-anchor="middle">{badge}</text>')
    # pen clipped in the far pocket
    out.append(fill(rig.P([(-150, 402), (-140, 400), (-138, 470), (-148, 472)]), "#2A3A6A", seed=seed + 30, smooth=False))
    out.append(fill(rig.P([(-151, 400), (-139, 398), (-139, 408), (-151, 410)]), GOLD, seed=seed + 31, smooth=False))
    return "".join(out)


def towel(rig, L, seed):
    """a red-checked cotton gamcha thrown over the near shoulder"""
    out = []
    tw = [(30, 270), (150, 300), (236, 360), (250, 520), (220, 700), (180, 700), (196, 520), (150, 360), (40, 310)]
    P = _poly(rig.P(tw))
    out.append(shade_poly(rig.P(tw), WHITE, L, off=-rig.w(8), seed=seed))
    chk = []
    for k in range(-10, 20):
        chk.append(line(rig.P([(0 + k * 22, 250), (300 + k * 22, 750)]), w=rig.w(5), seed=seed + 10 + k, col=ACCENT, op=0.55,
                        taper=(0.01, 0.01)))
        chk.append(line(rig.P([(0 + k * 22, 750), (300 + k * 22, 250)]), w=rig.w(3), seed=seed + 50 + k, col=ACCENT, op=0.45,
                        taper=(0.01, 0.01)))
    out.append(clip(rig.P(tw), "".join(chk)))
    for k in range(5):
        out.append(line(rig.P([(186 + k * 7, 700), (184 + k * 7, 726)]), w=rig.w(2), seed=seed + 90 + k, col=WHITE))
    out.append(outline(rig.P(tw), w=rig.w(3.2), seed=seed + 99, breaks=2))
    return "".join(out)


def pinafore(rig, L, seed):
    """school uniform: white shirt with a round collar, navy pinafore over it"""
    out = []
    sh = [(-60, 256), (-140, 296), (-176, 360), (-180, 560), (190, 560), (200, 380), (180, 320), (60, 262)]
    out.append(shade_poly(rig.P(sh), WHITE, L, off=-rig.w(30), seed=seed))
    pf = [(-120, 380), (-60, 360), (-60, 420), (60, 420), (70, 370), (150, 380), (170, 560), (210, 900), (-200, 900),
          (-160, 560)]
    out.append(shade_poly(rig.P(pf), NAVY, L, off=-rig.w(30), seed=seed + 1, wav=rig.w(12)))
    out.append(folds(rig, [[(-150, 600), (-110, 700), (-120, 880), (-136, 880), (-130, 720), (-160, 620)],
                           [(40, 600), (70, 720), (60, 880), (44, 880), (52, 720), (26, 610)],
                           [(150, 620), (180, 740), (190, 880), (174, 880), (166, 750), (136, 630)]], NAVY, seed + 10, L))
    for k, c in enumerate([[(-64, 252), (-120, 290), (-80, 330), (-26, 300)], [(30, 258), (100, 290), (60, 334), (6, 300)]]):
        out.append(shade_poly(rig.P(c), WHITE, L, off=-rig.w(4), seed=seed + 20 + k))
        out.append(outline(rig.P(c), w=rig.w(2.6), seed=seed + 22 + k))
    out.append(outline(rig.P(pf), w=rig.w(4.0), seed=seed + 30, breaks=3))
    out.append(outline(rig.P(sh), w=rig.w(3.6), seed=seed + 31, breaks=2))
    return "".join(out)
