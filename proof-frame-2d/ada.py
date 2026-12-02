"""ADA, 19, night operator. Three-quarter view facing left (toward the board), lit from below-left
by the desk lamp. Expression: FEAR - eyes wide to discs with pinprick pupils, rolled right toward the
wall behind her; brows up and knitted; mouth open on a held breath, both rows of teeth showing."""
import numpy as np
from shapely.geometry import Point, Polygon
from shapely import affinity
from kit import (fill, gfill, outline, line, fine, clip, ticks, dots, poly, smooth_pts, rng, knit, florals,
                 teeth_row, finger, capsule_chain, ik2, tone_shape, dash_row)
from ink import ink, ink_outline, pts_d, f1
from palette import (BONE, INK, COOL, WARM, ACCENT, SKIN, UMBER, KNIT, LIP, MOUTH, TEETH, TONGUE, BRASS, tone, dark,
                     light)

LD = (-0.55, 0.83)   # light from below-left

SK, SKD, SKL = tone(SKIN)
HAIR, HAIRD, HAIRL = "#3A271B", "#24170F", "#6A4A34"

# ----------------------------------------------------------------- key geometry (design px)
FACE = [(452, 626), (414, 662), (396, 706), (392, 738), (404, 772), (402, 806), (410, 846), (414, 880), (404, 906),
        (400, 936), (394, 960), (404, 988), (440, 1004), (510, 996), (590, 966), (650, 924), (698, 866), (718, 800),
        (724, 720), (700, 650), (640, 600), (560, 584)]
NOSE = [(462, 784), (446, 808), (420, 830), (382, 846), (374, 860), (388, 870), (410, 866), (428, 872), (452, 868),
        (468, 854), (468, 820)]
MOUTH_O = [(406, 904), (424, 896), (450, 897), (474, 905), (478, 918), (468, 934), (444, 942), (420, 940), (406, 926)]
EYE_N = (512, 784)   # near eye centre
EYE_F = (424, 786)   # far eye centre
NECK = [(494, 992), (574, 968), (590, 1006), (600, 1062), (528, 1080), (494, 1040)]


def neck():
    out = [fill(NECK, SK, seed=901)]
    # the side of the neck under the jaw turns away from the lamp: hard shadow with the jaw's edge
    out.append(fill([(540, 984), (574, 968), (590, 1006), (600, 1062), (560, 1074), (548, 1030)], SKD, seed=902))
    # the jaw's own shadow line wrapping round under the ear
    out.append(fill([(574, 968), (650, 924), (640, 960), (596, 990)], SKD, seed=906))
    out.append(fill([(498, 996), (520, 994), (514, 1036), (500, 1036)], SKL, seed=905, op=0.8))
    out.append(fine([(532, 1000), (544, 1054)], w=1.8, seed=903, op=0.55))   # tendon (sternocleidomastoid)
    out.append(fine([(508, 1046), (530, 1052), (552, 1048)], w=1.6, seed=907, op=0.5))   # throat crease
    out.append(outline(NECK, w=3.4, seed=904, breaks=2))
    return "".join(out)


def hair_back():
    """the mass behind the face: crown, back, and the rolled nape"""
    back = [(470, 610), (540, 560), (640, 548), (740, 584), (800, 650), (826, 740), (820, 830), (800, 900), (770, 944),
            (720, 960), (690, 930), (712, 860), (722, 780), (706, 690), (650, 630), (560, 606)]
    out = [fill(back, HAIR, seed=910)]
    # big hard shadow on the back half (away from the lamp)
    out.append(fill([(640, 548), (740, 584), (800, 650), (826, 740), (820, 830), (800, 900), (770, 944), (735, 930),
                     (760, 840), (760, 720), (720, 630)], HAIRD, seed=911))
    # strands follow the sweep back toward the nape roll
    for k in range(16):
        t = k / 15
        a = (520 + 180 * t, 600 + 10 * t)
        b = (700 + 60 * t, 640 + 80 * t)
        c = (760 + 40 * t, 760 + 90 * t)
        out.append(line([a, b, c], w=2.0, seed=920 + k, col=HAIRL if k % 3 else "#4E3626", op=0.7, taper=(0.4, 0.4)))
    for k in range(22):
        t = k / 21
        a = (500 + 200 * t, 590 + 6 * t)
        b = (690 + 70 * t, 650 + 90 * t)
        c = (750 + 50 * t, 790 + 80 * t)
        out.append(line([a, b, c], w=1.3, seed=960 + k, col=HAIRD if k % 2 else HAIRL, op=0.55, taper=(0.5, 0.5)))
    # nape roll: a fat tube tucked under, light catches its lower lip
    roll = [(690, 930), (730, 900), (790, 892), (830, 912), (836, 952), (800, 980), (740, 986), (700, 968)]
    out.append(fill(roll, HAIR, seed=930))
    out.append(fill([(700, 960), (740, 972), (800, 968), (830, 948), (836, 952), (800, 982), (740, 988), (700, 970)], HAIRL,
                    seed=931))
    for k in range(7):
        x = 712 + k * 17
        out.append(line([(x, 905 - k), (x + 10, 940), (x + 4, 978)], w=1.8, seed=935 + k, col=HAIRD, op=0.8))
    out.append(outline(roll, w=3.6, seed=938, breaks=2))
    # barbed outer edge: short tufts sticking out of the outline
    r = rng(940)
    C = smooth_pts(back)
    tufts = []
    for i in range(0, len(C) - 1, 9):
        p, q = C[i], C[min(i + 3, len(C) - 1)]
        d = q - p
        n = np.array([d[1], -d[0]]) / (np.linalg.norm(d) + 1e-9)
        if p[0] < 560 and p[1] > 600:
            continue
        tip = p + n * r.uniform(5, 11) + d * 0.6
        tufts.append(ink([p, tip, q], w=2.4, seed=941 + i, taper=(0.3, 0.6), wobble=0.2, smooth=False))
    out.append("".join(tufts))
    out.append(outline(back, w=4.2, seed=950, breaks=3))
    return "".join(out)


def face():
    out = []
    out.append(fill(FACE, SK, seed=1000))
    P = poly(FACE)
    # --- hard-edged shadow shapes (light from below-left) ---
    # 1) the back half turns away from the lamp: one clean diagonal terminator, bulging at the cheekbone
    term = [(574, 584), (640, 600), (700, 650), (724, 720), (718, 800), (698, 866), (650, 924), (612, 952), (604, 900),
            (614, 850), (596, 800), (604, 740), (590, 680)]
    out.append(fill(term, SKD, seed=1001, wob=0.3))
    # 2) under-lighting: the nose throws a long shadow straight UP between the eyes onto the forehead,
    #    and each brow throws a band of shadow up onto the forehead
    out.append(fill([(466, 812), (470, 784), (478, 756), (490, 730), (504, 734), (494, 766), (484, 806)], SKD, seed=1003,
                    wob=0.2))
    out.append(fill([(476, 728), (500, 704), (540, 694), (572, 704), (568, 714), (534, 710), (500, 720)], SKD, seed=1009,
                    op=0.9))
    out.append(fill([(398, 726), (412, 708), (440, 700), (456, 712), (432, 716)], SKD, seed=1012, op=0.9))
    # 3) the crown of the forehead faces up, away from the light
    out.append(fill([(452, 626), (560, 584), (574, 600), (540, 640), (480, 650), (430, 672), (414, 662)], SKD, seed=1002))
    # 4) lit undersides: brow ridge, cheekbones, the jaw line and chin catch the lamp
    out.append(fill([(396, 748), (430, 752), (462, 758), (430, 761), (400, 758)], SKL, seed=1004, op=0.8))
    out.append(fill([(404, 878), (414, 880), (412, 894), (404, 900)], SKL, seed=1005))
    out.append(fill([(398, 950), (408, 982), (440, 1000), (500, 994), (560, 974), (500, 984), (446, 988), (414, 968)], SKL,
                    seed=1006))
    # cheek flush (fear makes the face blotchy): translucent accent
    out.append('<defs><radialGradient id="blush" cx="0.5" cy="0.5" r="0.5">'
               '<stop offset="0" stop-color="#C4463C" stop-opacity="0.30"/>'
               '<stop offset="0.6" stop-color="#C4463C" stop-opacity="0.14"/>'
               '<stop offset="1" stop-color="#C4463C" stop-opacity="0"/></radialGradient></defs>'
               '<ellipse cx="530" cy="878" rx="62" ry="38" fill="url(#blush)"/>')
    out.append(ticks(Polygon([(492, 860), (560, 852), (578, 884), (548, 902), (500, 896)]), 14, 1013, ACCENT, ang=0.4,
                     ln=(5, 9), w=1.6, op=0.35))
    # --- skin texture: pores, freckles across the nose and near cheek ---
    out.append(dots(P.buffer(-10), 160, 1010, SKD, r=(0.7, 1.3), op=0.5))
    freck = Polygon([(440, 812), (480, 806), (560, 822), (584, 856), (540, 864), (480, 858), (450, 838)])
    out.append(dots(freck, 38, 1011, "#9A5E3E", r=(1.2, 2.4), op=0.85))
    out.append(f'<circle cx="492" cy="938" r="3.6" fill="{UMBER}"/>')          # mole by the mouth
    # --- contour and structure ---
    out.append(outline(FACE, w=4.2, seed=1020, breaks=3))
    out.append(line([(580, 916), (604, 940), (636, 942)], w=2.4, seed=1021, op=0.8))          # jaw plane
    out.append(fine([(484, 874), (482, 896), (478, 912)], w=2.0, seed=1022))                 # naso-labial fold
    out.append(fine([(400, 962), (410, 974)], w=1.8, seed=1023))                             # chin dimple
    out.append(fine([(594, 790), (606, 820), (602, 846)], w=1.8, seed=1024, op=0.5))         # cheekbone edge
    return "".join(out)


def ear():
    e = [(700, 790), (724, 770), (742, 790), (744, 830), (732, 866), (708, 872), (698, 846)]
    out = [fill(e, SK, seed=1030), fill([(724, 770), (742, 790), (744, 830), (732, 866), (718, 840), (726, 800)], SKD, seed=1031)]
    out.append(outline(e, w=3.4, seed=1032))
    out.append(line([(712, 800), (726, 790), (732, 812), (722, 846)], w=2.2, seed=1033))
    return "".join(out)


def eye(cx, cy, s, seed, far=False):
    """fear eye: sclera opened to a disc, tiny iris+pinprick pupil rolled right, hooded heavy upper lash line"""
    out = []
    rx, ry = 30 * s, 23 * s
    pts = [(cx - rx, cy + 2), (cx - rx * 0.6, cy - ry * 0.9), (cx + rx * 0.1, cy - ry * 1.08), (cx + rx * 0.8, cy - ry * 0.75),
           (cx + rx, cy), (cx + rx * 0.7, cy + ry * 0.8), (cx, cy + ry * 1.0), (cx - rx * 0.7, cy + ry * 0.7)]
    if far:   # foreshortened: squeeze toward the nose side
        pts = [(cx + (x - cx) * 0.72, y) for x, y in pts]
    sc = "#EEE3CA"
    out.append(fill(pts, sc, seed=seed))
    # lid shadow on the top of the white (the upper lid faces up, away from the lamp)
    out.append(clip(pts, fill([(cx - 60, cy - 60), (cx + 60, cy - 60), (cx + 60, cy - ry * 0.35), (cx - 60, cy - ry * 0.55)],
                              "#C2B394", smooth=False)))
    # iris pushed to the right edge (she is looking behind her), pinprick pupil
    ix = cx + rx * (0.42 if not far else 0.32)
    iy = cy + 1
    ir = 8.5 * s
    out.append(clip(pts, f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(ir)}" fill="#5A4632"/>'
                         f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(ir * 0.55)}" fill="#3A2A1C"/>'
                         f'<circle cx="{f1(ix)}" cy="{f1(iy)}" r="{f1(2.1 * s)}" fill="{INK}"/>'))
    # one catchlight from the lamp (lower left of the iris)
    out.append(f'<circle cx="{f1(ix - ir * 0.45)}" cy="{f1(iy + ir * 0.35)}" r="{f1(1.9 * s)}" fill="#FFF6E0"/>')
    # red veins: finest marks
    for k in range(3):
        a = cx - rx * 0.85 + k * 3
        out.append(fine([(a, cy + k * 4 - 3), (a + 9, cy + k * 3 - 2), (a + 14, cy + k * 5)], w=1.2, seed=seed + 50 + k, op=0.45))
    # heavy upper lash line: thick tapered stroke, barbed lashes at the outer end
    up = [pts[0], pts[1], pts[2], pts[3], pts[4]]
    out.append(ink(up, w=7.5 * s, seed=seed + 1, taper=(0.12, 0.25), wobble=0.4, swell=0.25))
    r = rng(seed + 2)
    for k in range(5 if not far else 2):
        t = 0.55 + k * 0.09
        i = int(t * (len(up) - 1))
        p = np.array(up[min(i, 3)]) * (1 - (t * 4 % 1)) + np.array(up[min(i + 1, 4)]) * (t * 4 % 1)
        out.append(ink([p, p + (8 * s, -9 * s - k), p + (14 * s + k * 2, -11 * s)], w=2.6, seed=seed + 10 + k,
                       taper=(0.1, 0.7), wobble=0.1, smooth=False))
    # hooded lid crease above, and the lid fold (a second, heavier fold for the hood)
    out.append(line([(cx - rx * 0.8, cy - ry * 1.25), (cx, cy - ry * 1.62), (cx + rx * 0.9, cy - ry * 1.15)], w=3.2 * s,
                    seed=seed + 3, taper=(0.3, 0.3)))
    out.append(fine([(cx - rx * 0.5, cy - ry * 1.85), (cx + rx * 0.3, cy - ry * 2.0), (cx + rx * 0.95, cy - ry * 1.55)],
                    w=2.0, seed=seed + 4))
    # lower lid: thin, broken; bags stacked below
    out.append(line([pts[5], pts[6], pts[7]], w=2.2 * s, seed=seed + 5, taper=(0.3, 0.3)))
    out.append(fine([(cx - rx * 0.6, cy + ry * 1.45), (cx, cy + ry * 1.7), (cx + rx * 0.7, cy + ry * 1.35)], w=2.0,
                    seed=seed + 6))
    if not far:
        out.append(fine([(cx - rx * 0.3, cy + ry * 2.1), (cx + rx * 0.2, cy + ry * 2.25), (cx + rx * 0.6, cy + ry * 2.0)],
                        w=1.6, seed=seed + 7, op=0.45))
    return "".join(out)


def brows():
    """solid barbed shapes; raised and knitted (inner ends pulled up)"""
    out = []
    near = [(474, 742), (488, 722), (520, 716), (556, 730), (564, 742), (530, 734), (496, 738), (480, 750)]
    far = [(400, 744), (414, 728), (436, 720), (452, 736), (440, 736), (414, 746)]
    for k, b in enumerate((near, far)):
        out.append(fill(b, HAIR, seed=1100 + k))
        # barbs: little hairs flicking out along the top
        C = smooth_pts(b)[: len(smooth_pts(b)) // 2]
        for i in range(2, len(C) - 2, 4):
            p = C[i]
            out.append(ink([p, p + (5, -6)], w=1.8, seed=1110 + k * 30 + i, taper=(0.1, 0.8), smooth=False))
    # the worry wrinkles between the brows (follow the skull: arcs)
    out.append(fine([(452, 714), (462, 700), (476, 694)], w=2.2, seed=1120))
    out.append(fine([(448, 726), (460, 716), (470, 712)], w=1.8, seed=1121))
    out.append(fine([(470, 690), (520, 676), (570, 684)], w=1.8, seed=1122, op=0.5))
    return "".join(out)


def nose():
    out = [fill(NOSE, SK, seed=1200)]
    # underside lit (under-lighting), the top of the bridge in shadow
    out.append(fill([(376, 862), (388, 870), (410, 866), (428, 872), (452, 868), (436, 860), (404, 858)], SKL, seed=1201))
    out.append(fill([(462, 784), (468, 820), (468, 854), (456, 840), (452, 808)], SKD, seed=1202))
    # nostril, wing, tip
    out.append(fill([(396, 862), (412, 858), (418, 864), (404, 868)], "#5A2E1E", seed=1203))
    out.append(line([(426, 846), (446, 838), (466, 848), (460, 868)], w=2.8, seed=1204))
    out.append(line([(462, 784), (446, 808), (420, 830), (384, 846)], w=3.6, seed=1205, taper=(0.4, 0.15)))
    out.append(line([(384, 846), (374, 860), (388, 870), (410, 867)], w=3.4, seed=1206, taper=(0.15, 0.4)))
    out.append(f'<circle cx="388" cy="852" r="2.6" fill="#FFE9C8"/>')    # sweat glint on the tip
    return "".join(out)


def mouth():
    """open, held breath: lip rim, dark interior, upper and lower teeth rows, tongue"""
    out = []
    M = MOUTH_O
    out.append(fill(M, MOUTH, seed=1300))
    inner = ""
    inner += teeth_row(408, 474, 903, 7, 13, 1301, curve=3.0, up=False)           # upper row hangs down
    inner += teeth_row(418, 464, 936, 6, 8, 1302, curve=-2.0, up=True)            # lower row
    inner += fill([(422, 942), (434, 928), (454, 926), (466, 938), (444, 946)], TONGUE, seed=1303)
    inner += fill([(430, 938), (444, 931), (458, 934), (444, 940)], light(LIP), seed=1304, op=0.6)
    out.append(clip(M, inner))
    up = [(400, 902), (416, 888), (432, 884), (440, 888), (452, 884), (470, 892), (482, 906), (470, 902), (450, 896),
          (424, 895), (406, 904)]
    lo = [(408, 926), (420, 940), (444, 944), (468, 934), (478, 918), (486, 928), (472, 950), (444, 960), (416, 954), (402, 938)]
    out.append(fill(up, dark(LIP), seed=1310))
    out.append(fill(lo, LIP, seed=1311))
    out.append(fill([(418, 950), (444, 956), (466, 946), (444, 952)], light(LIP), seed=1312))
    out.append(outline(M, w=3.0, seed=1313, breaks=2))
    out.append(line([(398, 904), (416, 886), (440, 886), (454, 882), (484, 906)], w=2.6, seed=1314, taper=(0.3, 0.4)))
    out.append(line([(404, 944), (428, 960), (454, 960), (476, 946)], w=2.2, seed=1315, taper=(0.4, 0.4)))
    out.append(fine([(484, 908), (494, 922)], w=1.8, seed=1316))
    out.append(fine([(400, 938), (394, 950)], w=1.6, seed=1317))
    return "".join(out)


def hair_front():
    """a fat victory roll sweeping up off the forehead and back over the crown; side part; pins"""
    out = []
    roll = [(396, 712), (378, 672), (386, 620), (426, 572), (494, 536), (580, 520), (660, 532), (700, 560), (684, 590),
            (640, 588), (586, 586), (530, 600), (480, 628), (440, 668), (418, 708)]
    out.append(fill(roll, HAIR, seed=1400))
    # tube shading: the top of the roll faces up (dark), the underside facing the lamp catches a light band
    out.append(fill([(386, 620), (426, 572), (494, 536), (580, 520), (660, 532), (700, 560), (650, 548), (580, 540),
                     (500, 556), (440, 596), (402, 646)], HAIRD, seed=1401))
    out.append(fill([(418, 708), (440, 668), (480, 628), (530, 600), (586, 586), (640, 588), (600, 604), (540, 616),
                     (488, 644), (452, 680), (428, 712)], HAIRL, seed=1402))
    # sheen: a broken highlight band riding the middle of the tube
    out.append(line([(404, 680), (420, 630), (470, 588), (540, 566), (620, 562)], w=6, seed=1403, col="#8A6A4E", op=0.7,
                    taper=(0.3, 0.4), wobble=1.2))
    # spiral strands winding around the roll
    for k in range(26):
        t = k / 25
        cx = 392 + 280 * t
        cy = 668 - 130 * t + 40 * t * t
        out.append(line([(cx - 10, cy + 30), (cx - 14, cy - 4), (cx + 2, cy - 30), (cx + 22, cy - 26)], w=1.9,
                        seed=1410 + k, col=HAIRL if k % 2 else "#4E3626", op=0.85, taper=(0.4, 0.4)))
    out.append(outline(roll, w=4.2, seed=1430, breaks=2))
    # the roll's inner edge meets the scalp: a dark crease
    out.append(line([(418, 708), (452, 670), (500, 632), (560, 604), (640, 590)], w=3.2, seed=1432, taper=(0.3, 0.3)))
    # a stray curl that came loose on the long shift
    out.append(line([(398, 708), (384, 732), (392, 752), (408, 748), (402, 734)], w=2.6, seed=1431))
    for k, (x, y) in enumerate([(650, 584), (668, 578)]):
        out.append(line([(x, y), (x + 24, y - 20)], w=2.4, seed=1440 + k, col="#7A746A", taper=(0.1, 0.1)))
    return "".join(out)


def headset():
    """operator headset: steel band over the crown, bakelite receiver on the near ear,
    chest transmitter on a strap with a horn mouthpiece reaching up to her mouth"""
    out = []
    # headband: two thin parallel ink bands (filled, not stroked)
    band = [(560, 552), (640, 540), (720, 570), (760, 640), (754, 720), (738, 776)]
    out.append(line(band, w=9, seed=1500, col="#6B6A62", taper=(0.02, 0.02), wobble=0.3))
    out.append(line([(p[0] - 1.5, p[1] - 2.5) for p in band], w=2.6, seed=1501, col="#A8A596", taper=(0.1, 0.1),
                    wobble=0.3, op=0.8))
    out.append(line([(p[0] + 4, p[1] + 3) for p in band], w=2.4, seed=1502, taper=(0.05, 0.05)))
    out.append(line([(p[0] - 5, p[1] - 3) for p in band], w=2.0, seed=1503, taper=(0.05, 0.05)))
    # receiver: a squat drum seen at 3/4 - side ring then the face
    cx, cy = 742, 820
    side = [(cx - 34, cy - 40), (cx + 18, cy - 48), (cx + 46, cy - 6), (cx + 34, cy + 44), (cx - 10, cy + 52), (cx - 44, cy + 20)]
    out.append(fill(side, "#241A14", seed=1510))
    face_ = [(cx - 44, cy - 34), (cx - 6, cy - 44), (cx + 20, cy - 10), (cx + 10, cy + 36), (cx - 24, cy + 46), (cx - 52, cy + 14)]
    out.append(fill(face_, "#3A2A20", seed=1511))
    out.append(fill([(cx - 52, cy + 14), (cx - 24, cy + 46), (cx + 10, cy + 36), (cx - 20, cy + 30)], "#5C4230", seed=1512))
    for k in range(5):     # sound holes
        a = k * 1.25
        out.append(f'<circle cx="{f1(cx - 16 + np.cos(a) * 12)}" cy="{f1(cy + 2 + np.sin(a) * 14)}" r="2.6" fill="{INK}"/>')
    out.append(f'<circle cx="{cx - 16}" cy="{cy + 2}" r="2.6" fill="{INK}"/>')
    out.append(outline(side, w=3.6, seed=1513, breaks=2))
    out.append(outline(face_, w=3.0, seed=1514, breaks=2))
    out.append(line([(cx - 40, cy - 26), (cx - 10, cy - 36)], w=3.2, seed=1515, col="#8A7A6A", op=0.7))   # rim glint
    # receiver cord down behind the neck
    out.append(line([(cx + 20, cy + 46), (cx + 30, cy + 120), (cx + 6, cy + 200), (cx - 30, cy + 260)], w=5.0,
                    seed=1516, col="#2B1F18", taper=(0.02, 0.02)))
    return "".join(out)


def transmitter():
    """operator's chest set: a plate on a neck strap, a short gooseneck, and a horn mouthpiece
    whose open bell faces up at her mouth"""
    out = []
    out.append(line([(486, 1036), (530, 1070), (600, 1084), (650, 1074)], w=7, seed=1600, col="#2B1F18", taper=(0.02, 0.02)))
    plate = [(452, 1150), (532, 1138), (540, 1200), (462, 1212)]
    out.append(fill(plate, "#241A14", seed=1620))
    out.append(fill([(452, 1150), (532, 1138), (534, 1148), (454, 1160)], "#5C4230", seed=1621))
    out.append(f'<circle cx="497" cy="1178" r="9" fill="{BRASS}"/>')
    out.append(f'<circle cx="494" cy="1175" r="3" fill="{light(BRASS)}"/>')
    out.append(outline(plate, w=3.4, seed=1622, breaks=2))
    arm = [(470, 1152), (462, 1120), (462, 1090)]
    out.append(line(arm, w=9, seed=1601, col="#6B6A62", taper=(0.02, 0.02)))
    out.append(line([(p[0] - 3, p[1]) for p in arm], w=2.4, seed=1602, col="#D8C9A0", taper=(0.2, 0.2), op=0.8))
    for k in range(4):
        p = np.array(arm[0]) * (1 - k / 4) + np.array(arm[2]) * (k / 4)
        out.append(line([p + (-6, 1), p + (6, -1)], w=1.6, seed=1603 + k, smooth=False, taper=(0.2, 0.2)))
    # horn: narrow throat at the bottom, flared bell at the top facing her mouth
    horn = [(456, 1094), (468, 1094), (490, 1050), (496, 1036), (430, 1036), (438, 1050)]
    out.append(fill(horn, "#241A14", seed=1610))
    out.append(fill([(438, 1050), (430, 1036), (446, 1036), (452, 1050), (458, 1094), (456, 1094)], "#6A5040", seed=1611))
    out.append(f'<ellipse cx="463" cy="1036" rx="34" ry="10" fill="{BRASS}"/>')
    out.append(f'<ellipse cx="463" cy="1037" rx="27" ry="6.5" fill="#0E0907"/>')
    out.append(f'<path d="M431,1034 A34,10 0 0 1 497,1034" fill="none"/>')
    out.append(line([(432, 1032), (450, 1026), (476, 1026), (494, 1032)], w=2.6, seed=1613, col=light(BRASS),
                    taper=(0.2, 0.2)))
    out.append(outline(horn, w=3.2, seed=1615, breaks=2))
    out.append(ink([(429, 1036), (440, 1046), (463, 1047), (486, 1046), (497, 1036)], w=2.6, seed=1616, smooth=True,
                   taper=(0.2, 0.2)))
    return "".join(out)


# ----------------------------------------------------------------- body
TORSO = [(470, 1040), (540, 1076), (640, 1062), (720, 1060), (800, 1090), (860, 1150), (890, 1260), (900, 1480),
         (380, 1480), (370, 1300), (392, 1150), (430, 1080)]


def torso():
    out = []
    blouse = [(470, 1040), (540, 1074), (630, 1064), (640, 1100), (590, 1250), (520, 1250), (476, 1160)]
    bl = poly(blouse)
    out.append(fill(blouse, BONE, seed=1700))
    out.append(fill([(560, 1072), (630, 1064), (640, 1100), (590, 1250), (560, 1200)], dark(BONE), seed=1701))
    out.append(clip(blouse, florals(bl, 30, 1702, ACCENT, WARM, "#5C7A5A", scale=0.95)))
    # cardigan: shoulders slope down and away; the far (back) side sits in shadow
    card = [(430, 1084), (474, 1060), (520, 1160), (560, 1260), (600, 1260), (640, 1100), (700, 1076), (780, 1098),
            (846, 1150), (884, 1250), (900, 1480), (380, 1480), (372, 1300), (394, 1150)]
    cp = poly(card)
    out.append(fill(card, KNIT, seed=1710))
    out.append(fill([(640, 1100), (700, 1076), (780, 1098), (846, 1150), (884, 1250), (900, 1480), (730, 1480), (712, 1300),
                     (660, 1190)], dark(KNIT), seed=1711, wob=0.3))
    out.append(clip(card, knit(cp, 1712, dark(KNIT), row=12, col_w=13, op=0.7)))
    # ribbed button band, buttons
    out.append(line([(520, 1160), (560, 1260), (566, 1480)], w=16, seed=1713, col=light(KNIT), taper=(0.02, 0.02), op=0.9))
    for k in range(8):
        y = 1180 + k * 34
        x = 540 + (y - 1160) * 0.25 if y < 1260 else 563
        out.append(line([(x - 7, y), (x + 7, y + 1)], w=1.6, seed=1714 + k, smooth=False))
    for k, y in enumerate((1290, 1370, 1450)):
        out.append(f'<circle cx="566" cy="{y}" r="9" fill="{BONE}"/><circle cx="563" cy="{y - 2}" r="3" fill="#FFF8E8"/>')
        out.append(ink([(557, y + 6), (566, y + 10), (575, y + 5)], w=2.2, seed=1720 + k, smooth=False))
    # shoulder seam and a few big folds pulled toward the raised arm
    out.append(line([(700, 1078), (690, 1140), (700, 1200)], w=2.2, seed=1725, op=0.8))
    out.append(line([(470, 1240), (520, 1300), (540, 1380)], w=2.6, seed=1726))
    out.append(line([(760, 1260), (790, 1340), (800, 1420)], w=2.4, seed=1727, op=0.8))
    out.append(outline(card, w=4.4, seed=1730, breaks=3))
    for k, col in enumerate([[(476, 1048), (524, 1068), (548, 1082), (532, 1112), (496, 1106), (472, 1082)],
                             [(560, 1076), (630, 1064), (650, 1086), (630, 1112), (584, 1106)]]):
        out.append(fill(col, BONE, seed=1740 + k))
        out.append(fill(col[2:4] + [((col[2][0] + col[3][0]) / 2 - 6, (col[2][1] + col[3][1]) / 2 - 8)], light(BONE),
                        seed=1742 + k))
        out.append(outline(col, w=3.0, seed=1744 + k))
    badge = [(712, 1190), (780, 1182), (784, 1214), (716, 1222)]
    out.append(fill(badge, BONE, seed=1750))
    out.append(f'<text x="748" y="1209" font-family="DejaVu Sans" font-weight="bold" font-size="17" fill="{INK}" '
               f'text-anchor="middle" transform="rotate(-6 748 1209)">ADA</text>')
    out.append(outline(badge, w=2.6, seed=1751, smooth=False))
    return "".join(out)


def arm_right_sleeve():
    """her right arm (image left) raised: shoulder -> elbow down-left -> wrist up at the plug (two-bone IK)"""
    sh = np.array([452, 1110])
    wrist = np.array([356, 1018])
    el = ik2(sh, wrist, 230, 236, bend=-1)
    J = [sh, el, wrist]
    R = [62, 52, 40]
    P = capsule_chain(J, R, bump=1.04)
    out = [gfill(P, KNIT)]
    # shade: the underside of the upper arm and the inside of the forearm
    sh_ = affinity.translate(P, 18, -22)
    out.append(gfill(P.difference(sh_), dark(KNIT)))
    out.append(clip(pts_d(np.asarray(P.exterior.coords)), knit(P, 1801, dark(KNIT), row=12, col_w=13, ang=0.6, op=0.7),
                    smooth=False))
    # elbow fold creases (follow the bend)
    for k in range(3):
        out.append(line([el + (-30 + k * 12, -24 + k * 10), el + (-6 + k * 10, -6 + k * 12), el + (14 + k * 6, -14 + k * 8)],
                        w=2.6, seed=1810 + k, taper=(0.4, 0.4)))
    # rolled cuff at the wrist
    cuff = [wrist + (-44, -22), wrist + (26, -48), wrist + (40, -10), wrist + (-26, 16)]
    out.append(fill(cuff, light(KNIT), seed=1820))
    for k in range(5):
        a = np.array(cuff[0]) * (1 - k / 5) + np.array(cuff[3]) * (k / 5)
        b = np.array(cuff[1]) * (1 - k / 5) + np.array(cuff[2]) * (k / 5)
        out.append(line([a, b], w=1.6, seed=1825 + k, col=dark(KNIT), op=0.8, taper=(0.2, 0.2)))
    out.append(outline(cuff, w=3.0, seed=1830))
    out.append(ink_outline(np.asarray(P.exterior.coords)[:-1], w=4.4, seed=1831, breaks=2))
    return "".join(out), el


def head_all():
    return hair_back() + neck() + face() + ear() + brows() + eye(*EYE_F, 0.82, 1150, far=True) + eye(*EYE_N, 1.0, 1160) \
        + nose() + mouth() + hair_front() + headset()


def ada():
    sleeve, el = arm_right_sleeve()
    return torso() + cardigan_folds() + transmitter() + head_all() + sleeve


def cardigan_folds():
    """hard-edged fold shapes and ribbing: pull from the raised arm, sag at the waist, bunch at the far elbow"""
    out = []
    folds = [
        [(460, 1170), (500, 1230), (520, 1320), (506, 1330), (486, 1250), (452, 1196)],
        [(420, 1300), (470, 1340), (500, 1420), (486, 1430), (452, 1360), (410, 1320)],
        [(800, 1120), (836, 1190), (846, 1262), (832, 1264), (818, 1196), (790, 1140)],
        [(780, 1250), (820, 1300), (836, 1400), (822, 1404), (804, 1320), (772, 1270)],
        [(620, 1300), (680, 1330), (700, 1400), (688, 1404), (664, 1346), (612, 1318)],
    ]
    for k, f in enumerate(folds):
        out.append(fill(f, dark(KNIT), seed=1760 + k, op=0.9))
        out.append(line(f[:3], w=2.4, seed=1770 + k, taper=(0.5, 0.2), op=0.85))
    # a lit ridge riding each fold (the lamp catches the top of the cloth)
    for k, (a, b, c) in enumerate([((452, 1180), (492, 1236), (510, 1316)), ((794, 1130), (826, 1194), (836, 1252))]):
        out.append(line([a, b, c], w=4, seed=1780 + k, col=light(KNIT), op=0.7, taper=(0.4, 0.4)))
    return "".join(out)
