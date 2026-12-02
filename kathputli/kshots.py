"""KATHPUTLI - shared shot pieces (ENGINE). Characters placed in the deep sets, close-ups with bodies, the
series' documents (pattern sheets, the 1912 newspaper, the rules, the report, the letter, the journal) and the
small rigs every show reuses. Everything here draws in world coords on the fixed geography of ksets2."""
from shotkit import *
import shotkit as SK
import ksets as KS
import ksets2 as K
import kcast as KCm
from functools import lru_cache

STR = tone(PAPER)[1]
SILVER = "#D8D8E0"


def chhoti_lamp(t, x, feet, s, expr, flip=False, walk_amp=0, extra=None, who="chhoti", r=320, gain=1.2, seed=0):
    """a child carrying a clay lamp in the front hand. registers the flame as a light. returns (svg, flame xy)"""
    hip = feet - (RIGS[who][1] + SK.BOOT) * s
    lx = x + (-1 if flip else 1) * 130 * s
    ly = hip - 150 * s
    pose = hold(who, x, hip, s, {"f": (lx, ly)}, flip=flip)
    pose.update({"arm_b": 8, "head": -3})
    if walk_amp:
        pose.update(walk(t * 6, walk_amp))
    pose.update(extra or {})
    svg, _ = stand(who, pose, expr, x, feet, s, flip=flip, t=t, seed=seed)
    o = svg + KS.diya(t, lx - 10 * s, ly + 8 * s, 0.9 * s, seed=7) + hand_over(pose, "f", lx, ly, s, flip=flip)
    fx, fy = lx + 24 * s * (-1 if flip else 1), ly - 30 * s
    light(fx, fy, r * K.flick(t, seed), gain)
    return o, (fx, fy)


def show_puppet(t, kind="ganga", x=60, walk_x=None, droop=0.0, slack=0.0, s=0.4, seed=1):
    """a puppet performing on the stage (booth-local coords; stage floor at y=-300)"""
    sway = KC.puppet_sway(t, 1, 5)
    if walk_x is not None:
        x = walk_x
        sway += 6 * np.sin(t * 6)
    return KC.puppet(kind, x, -300 - 448 * s, s, sway=sway, arm_l=-10 + 12 * np.sin(t * 3), arm_r=10 - 12 * np.sin(t * 3),
                     droop=droop, slack=slack, seed=seed, string_top=-1100)


def bust(who, expr, x, head_y, s, t=0, pose=None, flip=False, seed=0, sq=(1.0, 1.0)):
    """a character framed close: the whole body is drawn, placed so the head centre lands at head_y"""
    rig = RIGS[who][0]()
    hip = head_y + s * (0.98 * rig.meta["H"] + 110)
    feet = hip + (RIGS[who][1] + SK.BOOT) * s
    svg, _ = stand(who, dict(pose or {}), expr, x, feet, s, flip=flip, t=t, seed=seed, sq=sq)
    return svg


def lamp_in_hands(t, who, expr, x, feet, s, pose_extra=None, flip=False, seed=0, r=600, gain=1.4):
    """someone holding a diya up at chest height with both hands (close lamp-lit shots)"""
    hip = feet - (RIGS[who][1] + SK.BOOT) * s
    d = -1 if flip else 1
    lx, ly = x + d * 70 * s, hip - 120 * s
    pose = hold(who, x, hip, s, {"f": (lx + d * 40 * s, ly), "b": (lx - d * 40 * s, ly + 6 * s)}, flip=flip)
    pose.update({"head": -4})
    pose.update(pose_extra or {})
    svg, _ = stand(who, pose, expr, x, feet, s, flip=flip, t=t, seed=seed)
    svg += KS.diya(t, lx - 6 * s, ly - 6 * s, 1.35 * s, seed=7)
    svg += hand_over(pose, "f", lx + d * 40 * s, ly, s, flip=flip) + \
        hand_over(pose, "b", lx - d * 40 * s, ly + 6 * s, s, flip=flip, seed=1)
    light(lx + d * 40 * s, ly - 60 * s, r * K.flick(t, seed), gain)
    return svg, (lx, ly - 60 * s)


def ring_bells(t, amp=30, rings=True, bs=0.58):
    """the booth's roof bells swinging hard on the clearing, chalky ring marks pulsing out (no wind)"""
    o = []
    for k in range(7):
        x = K.BX + (-240 + k * 80) * K.BOOTH_S
        y = K.BOOTH_Y - K.BOOTH_S * 740
        o.append(KS.bell(t * 1.6, x, y, bs, seed=k, amp=amp))
        if rings:
            for j in range(2):
                ph = (t * 1.3 + k * 0.37 + j * 0.5) % 1.0
                r = (14 + 46 * ph) * bs / 0.58
                arc = [(x + r * np.cos(a), y + 70 * bs + r * np.sin(a)) for a in np.linspace(-0.6, 0.6, 7)]
                arc2 = [(x - r * np.cos(a), y + 70 * bs + r * np.sin(a)) for a in np.linspace(-0.6, 0.6, 7)]
                o.append(g(ink(arc, w=3.0, seed=8850 + k * 3 + j, color=PAPER) +
                           ink(arc2, w=3.0, seed=8870 + k * 3 + j, color=PAPER), 0, 0, 0, 1.0,
                           extra=f' opacity="{0.8 * (1 - ph):.2f}"'))
    for k in range(14):        # dust motes hanging perfectly still: there is no wind
        dx, dy = (k * 137) % 520 - 260, (k * 89) % 240 - 120
        o.append(dot(K.BX + dx, K.BOOTH_Y - 490 + dy, 3, KS.SAND_HI))
    return "".join(o)


def dark_bg(col="#1D1410"):
    return f'<rect x="-1400" y="-900" width="3900" height="4100" fill="{col}"/>'


def big_puppet_head(kind, x, y, s, rot=0.0, seed=6100):
    add_face(x, y - 60 * s, 110 * s)
    return g(KC.puppet_head(kind, seed), x, y, rot, s)


def title_card(t, x=540, y=640):
    a = min(1, t / 0.6)
    title = (P.text("KATHPUTLI", 4, 5, 120, "#00000088", family="Liberation Serif", weight=700, spacing=14) +
             P.text("KATHPUTLI", 0, 0, 120, "#3A1A0E", family="Liberation Serif", weight=700, spacing=14) +
             ink([(-330, 34), (330, 30)], w=5, seed=8801, color=BRICK) +
             P.text("THE FEAR STORIES", 0, 90, 34, "#5A2A16", family="Liberation Serif", weight=700, spacing=10))
    return g(title, x, y, 0, 1.0, extra=f' opacity="{a:.2f}"')


# ================================================================== the table where documents are read
def table_set(t, lamp_xy=(980, 620), cloth=False):
    """a dark wooden table top filling the frame, a diya at the corner (look="paper" or "lamp")"""
    o = [K.PL(K.D.rect(-1400, -900, 2500, 3200, "#3A2A1E") +
              "".join(ink([(-1400, -900 + k * 180 + 30 * np.sin(k)), (2500, -880 + k * 180)], w=3, seed=9800 + k,
                          color="#2A1E16") for k in range(24)) +
              K.D.stipple([(-1400, -900), (2500, -900), (2500, 3200), (-1400, 3200)], 260, 9830, "#231912", 2.4, 0.5),
              0.9, 0.0, 0.0)]
    if lamp_xy:
        o.append(K.PL(KS.diya(t, lamp_xy[0], lamp_xy[1], 1.6, seed=5), 1.0))
        light(lamp_xy[0] + 30, lamp_xy[1] - 50, 900 * K.flick(t), 1.3)
    return "".join(o)


def paper(w, h, seed, col="#E6D8B8", torn=True, stains=3):
    """an old sheet, origin at its centre"""
    rng = np.random.default_rng(seed)
    if torn:
        top = [(-w / 2 + k * w / 12, -h / 2 + rng.uniform(-6, 6)) for k in range(13)]
        bot = [(w / 2 - k * w / 12, h / 2 + rng.uniform(-6, 6)) for k in range(13)]
        pts = top + bot
    else:
        pts = [(-w / 2, -h / 2), (w / 2, -h / 2), (w / 2, h / 2), (-w / 2, h / 2)]
    o = [shape(pts, col, seed=seed, w=3, shade=0.08, hi=0.04, smooth=False)]
    for k in range(stains):
        x, y = rng.uniform(-w / 3, w / 3), rng.uniform(-h / 3, h / 3)
        o.append(KS.op(shape(ellipse_pts(x, y, rng.uniform(30, 80), rng.uniform(20, 60), n=12), "#B89A68", seed=seed + 10 + k,
                             w=0, outline=False, shade=0, hi=0), "#B89A68", 0.35))
    return "".join(o)


def hand_text(lines, x, y, size=46, col="#2A1E16", lh=1.25, t=99.0, speed=24.0, family="Caveat", anchor="start", rot=0):
    """handwriting revealed letter by letter"""
    shown = int(t * speed)
    n = 0
    o = []
    for k, txt in enumerate(lines):
        vis = txt[:max(0, shown - n)]
        n += len(txt)
        if vis:
            o.append(P.text(vis, x, y + k * size * lh, size, col, family=family, weight=600, anchor=anchor, rot=rot))
    return "".join(o)


def pattern_sheet(name, kind="ganga", seed=0, face_only=False):
    """a carver's paper pattern: outline of a puppet, measurement ticks, a name and 1912 in the corner"""
    o = [paper(620, 860, 9900 + seed, "#E2D2AE")]
    pup = KC.puppet(kind, 0, -150, 0.62, sway=0, arm_l=-12, arm_r=12, seed=seed, show_strings=False)
    o.append(g(pup, 0, 0, 0, 1.0, extra=' opacity="0.78"'))
    for k in range(9):      # measurement ticks down the side
        y = -360 + k * 80
        o.append(ink([(-280, y), (-250, y)], w=2, seed=9950 + seed * 10 + k, color="#5A3A20"))
    o.append(ink([(-265, -370), (-265, 300)], w=1.6, seed=9970 + seed, color="#5A3A20"))
    o.append(P.text(name, 0, 380, 52, "#4A2A18", family="Caveat", weight=700))
    o.append(P.text("1912", 250, -380, 34, "#7A4A28", family="Caveat", weight=700, anchor="end"))
    return "".join(o)


def newspaper(seed=0, photo=True, names=False, girl_glow=0.0):
    """THE DESERT MAIL, 1912: masthead, headline, columns, a photo of the crowd at the fire"""
    o = [paper(860, 1240, 9500 + seed, "#D9CBA6", stains=5)]
    o.append(P.text("THE DESERT MAIL", 0, -520, 72, "#1E1612", family="Liberation Serif", weight=700, spacing=4))
    o.append(ink([(-400, -496), (400, -498)], w=3, seed=9501, color="#1E1612") +
             ink([(-400, -470), (400, -472)], w=1.4, seed=9502, color="#1E1612"))
    o.append(P.text("JODHPUR STATE  -  MARCH 1912  -  ONE ANNA", 0, -440, 22, "#3A2A20", family="Liberation Serif",
                    weight=700, spacing=2))
    o.append(P.text("PUPPETEER BURNED", 0, -370, 54, "#1E1612", family="Liberation Serif", weight=700))
    o.append(P.text("FOR STOLEN GRAIN", 0, -316, 40, "#1E1612", family="Liberation Serif", weight=700))
    rng = np.random.default_rng(seed + 3)
    for c in range(3):           # columns of grey type
        x0 = -390 + c * 270
        for k in range(16 if photo else 30):
            ln = rng.uniform(180, 240)
            o.append(ink([(x0, -270 + k * 22), (x0 + ln, -270 + k * 22)], w=3.4, seed=9510 + c * 40 + k, color="#6A5E50",
                         taper=(0, 0), wobble=0.3))
    if names:
        for k, nm in enumerate(("Ganga's grandfather", "the potter's father", "the headman", "the zamindar's son")):
            o.append(P.text(nm, -380, -260 + k * 40, 26, "#3A2A20", family="Liberation Serif", weight=700, anchor="start"))
    if photo:
        o.append(K.D.rect(-390, 110, 390, 560, "#3A342C") + K.D.rect(-380, 120, 380, 550, "#B0A48A"))
        # the photograph: the burned booth behind, the crowd standing, a small girl in front pointing
        o.append(shape([(-60, 330), (90, 330), (110, 200), (-70, 200)], "#2A2420", seed=9560, w=2, shade=0, hi=0))
        for k in range(11):
            x = -340 + k * 64
            o.append(shape(ellipse_pts(x, 360, 22, 26, n=8), "#6A5E4E", seed=9570 + k, w=1.5, shade=0, hi=0) +
                     shape([(x - 24, 380), (x + 24, 380), (x + 30, 470), (x - 30, 470)], "#6A5E4E", seed=9590 + k, w=1.5,
                           shade=0, hi=0))
        gx, gy = 60, 440
        o.append(shape(ellipse_pts(gx, gy, 16, 18, n=8), "#2A221C", seed=9620, w=1.5, shade=0, hi=0) +
                 shape([(gx - 18, gy + 16), (gx + 18, gy + 16), (gx + 22, gy + 90), (gx - 22, gy + 90)], "#2A221C",
                       seed=9621, w=1.5, shade=0, hi=0) +
                 ink([(gx + 14, gy + 26), (gx + 70, gy - 30)], w=6, seed=9622, color="#2A221C"))
        if girl_glow > 0:
            o.append(KS.op(shape(ellipse_pts(gx + 6, gy - 2, 3.5, 3.5, n=8), "#F4F4F8", seed=9623, w=0, outline=False,
                                 shade=0, hi=0), "#F4F4F8", round(girl_glow, 2)))
        for k in range(30):     # grain of an old halftone
            x, y = rng.uniform(-380, 380), rng.uniform(120, 550)
            o.append(dot(x, y, 2, "#2A2420"))
        o.append(P.text("Villagers at the burned booth, Dhoolgarh.", 0, 600, 24, "#3A2A20", family="Liberation Serif",
                        weight=700))
    return "".join(o)


def photo_girl(glow=1.0):
    """the newspaper photo very close: the girl pointing, a glint at her nose (ring).
    Pale print, adults faded behind, the girl dark and sharp in front so she reads on a phone."""
    o = [K.D.rect(-700, -900, 700, 1200, "#C2B69A")]
    rng = np.random.default_rng(77)
    for k in range(400):
        o.append(dot(rng.uniform(-700, 700), rng.uniform(-900, 1200), rng.uniform(1.5, 4), "#9A8E76"))
    for k in range(5):     # adults behind, cut off by the frame, faded like an old print
        x = -560 + k * 280
        o.append(shape([(x - 110, -900), (x + 110, -900), (x + 130, 300), (x - 130, 300)], "#8E8270", seed=9640 + k, w=3,
                       shade=0, hi=0))
    # the girl (a child, holding still for the camera, her arm stretched toward the booth)
    o.append(shape([(-130, 230), (130, 230), (180, 1200), (-180, 1200)], "#3A3028", seed=9651, w=3, shade=0.1, hi=0.05))
    o.append(ink([(110, 300), (520, -60), (620, -130)], w=60, seed=9652, color="#3A3028"))
    o.append(dot(632, -140, 30, "#3A3028"))      # hand at the end of the arm
    o.append(shape(ellipse_pts(-120, 20, 50, 100, n=10), "#2A221C", seed=9653, w=2, shade=0, hi=0))     # plait
    o.append(shape(ellipse_pts(0, 100, 120, 140, n=14), "#7E6E58", seed=9650, w=4, shade=0.12, hi=0.08))   # face
    o.append(shape(ellipse_pts(0, -6, 116, 46, n=12), "#2A221C", seed=9655, w=2, shade=0, hi=0))         # hair line
    o.append(dot(-40, 70, 11, "#16110C") + dot(40, 70, 11, "#16110C"))
    o.append(ink([(-20, 180), (20, 182)], w=4, seed=9656, color="#2A221C"))                               # mouth
    # the nose ring: dark under-stroke so the silver reads on the pale face, then the glint
    o.append(ink([(20, 120), (34, 140), (22, 156), (8, 144)], w=9, seed=9657, color="#2A221C"))
    o.append(KS.op(ink([(20, 120), (34, 140), (22, 156), (8, 144)], w=5, seed=9654, color=SILVER), SILVER,
                   round(0.55 + 0.45 * glow, 2)))
    o.append(KS.op(dot(22, 156, 9, "#FFFFFF"), "#FFFFFF", round(glow, 2)))
    return "".join(o)


RULES = [("SIT BEFORE", "THE LAMP IS LIT"), ("NEVER CLAP", "FOR THE DEATH"), ("NEVER STAND", "BEHIND THE BOOTH")]
RULE_Y = [560, 800, 1040]          # centre of each rule block (numeral + two lines)
HAND_Y = 1300


def rules_curtain(n_shown=4, t=99.0, focus=None):
    """the back of the curtain: old rules in flaking paint (the last in a child's hand).
    Each rule is set on two short lines so a close-up never runs off the frame; `focus` (0-2) lifts the rule
    being read and dims the others."""
    o = [K.D.rect(-700, -900, 1800, 2900, "#7A2018")]
    for k in range(30):
        x = -700 + k * 90
        o.append(ink([(x, -900), (x + 10, 2900)], w=8, seed=9700 + k, color="#5E1610"))
    bands = []
    for k, (l1, l2) in enumerate(RULES[:n_shown]):
        cy = RULE_Y[k]
        op = 0.95 if focus is None or focus == k else 0.32
        col = "#F0DEB0" if focus == k else "#E8D6A8"
        o.append(f'<g opacity="{op}">')
        o.append(P.text("\u2014  " + "I" * (k + 1) + "  \u2014", 540, cy - 62, 30, col, family="Liberation Serif",
                        weight=700, spacing=6))
        o.append(P.text(l1, 540, cy + 4, 56, col, family="Liberation Serif", weight=700, spacing=5))
        o.append(P.text(l2, 540, cy + 70, 56, col, family="Liberation Serif", weight=700, spacing=5))
        o.append('</g>')
        bands.append((cy - 100, cy + 90))
    if n_shown > 3:
        o.append(hand_text(["the show ends when", "the daughter comes home"], 540, HAND_Y, 66, "#F2E4C0", t=t, speed=22,
                           anchor="middle"))
        bands.append((HAND_Y - 70, HAND_Y + 110))
    rng = np.random.default_rng(97)
    for k in range(160):         # flaking paint: chips on the cloth, never through a letter
        x, y = rng.uniform(60, 1020), rng.uniform(380, 1560)
        r = rng.uniform(3, 9)
        if any(a - r <= y <= b + r for a, b in bands):
            continue
        o.append(dot(x, y, r, "#93302A" if k % 3 else "#5E1610"))
    return "".join(o)


def police_stamp(cx, cy, r=92, rot=-14, col="#3A4C8A"):
    """an inked rubber seal: double ring, station name around the rim, star and P.S. in the middle, patchy ink"""
    o = []
    for rr, w in ((r, 7), (r - 13, 3), (r * 0.52, 3)):
        o.append(f'<circle cx="0" cy="0" r="{rr:.1f}" fill="none" stroke="{col}" stroke-width="{w}"/>')
    rim = "POLICE STATION * PHALODI * "
    for k, ch in enumerate(rim):
        a = -90 + k * 360 / len(rim)
        x, y = (r - 26) * np.cos(np.radians(a)), (r - 26) * np.sin(np.radians(a))
        o.append(f'<text x="{x:.1f}" y="{y:.1f}" font-family="Liberation Sans" font-weight="700" font-size="17" '
                 f'fill="{col}" text-anchor="middle" dominant-baseline="central" '
                 f'transform="rotate({a + 90:.1f} {x:.1f} {y:.1f})">{ch}</text>')
    star = []
    for k in range(10):
        a = np.radians(-90 + k * 36)
        rr = 22 if k % 2 == 0 else 9
        star.append(f"{rr * np.cos(a):.1f},{rr * np.sin(a) - 10:.1f}")
    o.append(f'<polygon points="{" ".join(star)}" fill="{col}"/>')
    o.append(f'<text x="0" y="28" font-family="Liberation Sans" font-weight="700" font-size="20" fill="{col}" '
             f'text-anchor="middle">P.S.</text>')
    # patchy ink: paper-coloured flecks knock out bits of the impression
    rng = np.random.default_rng(9302)
    for _ in range(46):
        a, d = rng.uniform(0, 2 * np.pi), r * np.sqrt(rng.uniform(0, 1.05))
        o.append(f'<circle cx="{d * np.cos(a):.1f}" cy="{d * np.sin(a):.1f}" r="{rng.uniform(1.5, 5):.1f}" '
                 f'fill="#E4DCC4" opacity="{rng.uniform(0.5, 0.9):.2f}"/>')
    return f'<g transform="translate({cx} {cy}) rotate({rot})" opacity="0.86">{"".join(o)}</g>'


def report(t=99.0, extra=0.0):
    """the Thanedar's typed report on a police form; a handwritten line appears under it"""
    o = [paper(860, 1180, 9300, "#E4DCC4", torn=False, stains=2)]
    o.append(P.text("POLICE STATION, PHALODI", 0, -500, 34, "#1E1612", family="Liberation Mono", weight=700))
    o.append(P.text("FIRST INFORMATION REPORT", 0, -450, 30, "#1E1612", family="Liberation Mono", weight=700))
    o.append(ink([(-380, -425), (380, -427)], w=2, seed=9301, color="#1E1612"))
    lines = ["Village: Dhoolgarh.      Date: 1952", "Missing: Ganga, the potter, Vikram,",
             "  and two more.", "Accused: travelling puppeteer,", "  name unknown. Locked in cell.",
             "Key kept on my person.", "Morning: cell found locked.", "Inside: one wooden puppet."]
    for k, ln in enumerate(lines):
        o.append(P.text(ln, -380, -360 + k * 56, 30, "#2A2420", family="Liberation Mono", weight=400, anchor="start"))
    o.append(P.text("Signed: Thanedar, P.S. Phalodi", -380, 160, 28, "#2A2420", family="Liberation Mono", weight=400,
                    anchor="start"))
    o.append(police_stamp(250, 215, 92, -14))
    if extra > 0:
        o.append(hand_text(["She is not one of the twelve.", "She is the thirteenth."], -380, 360, 52, "#7A1810",
                           t=extra, speed=16))
    return "".join(o)


def letter(lines, t=99.0, speed=26.0, seed=0):
    o = [paper(860, 1200, 9200 + seed, "#E8DCC0", stains=4)]
    for k in range(18):
        o.append(ink([(-380, -480 + k * 60), (380, -480 + k * 60)], w=1.2, seed=9210 + k, color="#B8A88A"))
    o.append(hand_text(lines, -370, -490, 50, "#2A2A4A", 1.2, t, speed))
    return "".join(o)


def journal(left, right, sketch=None, seed=0, t=99.0, speed=30.0, dark=False):
    """an open carver's journal: two pages, a sketch, handwriting"""
    col = "#D8C8A0" if not dark else "#B8A07A"
    o = [shape([(-880, -560), (0, -520), (880, -560), (880, 600), (0, 640), (-880, 600)], "#4A2A18", seed=9100, w=5,
               shade=0.2, hi=0.1, smooth=False)]
    o.append(shape([(-850, -530), (-10, -496), (-10, 600), (-850, 570)], col, seed=9101, w=3, shade=0.1, hi=0.05,
                   smooth=False))
    o.append(shape([(10, -496), (850, -530), (850, 570), (10, 600)], col, seed=9102, w=3, shade=0.1, hi=0.05,
                   smooth=False))
    o.append(ink([(0, -500), (0, 620)], w=6, seed=9103, color="#6A4A2E"))
    o.append(hand_text(left, -800, -420, 46, "#2A1E16", 1.3, t, speed))
    o.append(hand_text(right, 70, -420, 46, "#5A1810" if dark else "#2A1E16", 1.3, max(0, t - 0.6), speed))
    if sketch:
        o.append(sketch)
    return "".join(o)


# ================================================================== flashback: the 1912 fire
def fire_booth(t, burn=1.0, x=540, y=1700, s=1.3, man=True):
    """the booth burning, a man inside it, flames climbing (sepia flashback)"""
    o = [g(KS.booth_static(0.0, "well"), x, y, 0, s)]
    o.append(KS.op(K.D.rect(x - 320 * s, y - 760 * s, x + 320 * s, y, "#1A0E08"), "#1A0E08", round(0.5 * burn, 2)))
    rng = np.random.default_rng(3)
    for k in range(int(14 * burn) + 1):
        fx = x + rng.uniform(-280, 280) * s
        fy = y - rng.uniform(0, 700) * s
        o.append(KS.flame(t + k * 0.37, fx, fy, rng.uniform(2.5, 5.0) * s * burn, 40 + k))
    light(x, y - 400 * s, 900 * K.flick(t) * (0.4 + 0.6 * burn), 1.6)
    return "".join(o)


# ================================================================== Munna's charcoal wall
def _ch(pts, w=7, seed=0, col="#1A1210"):
    return ink(pts, w=w, seed=seed, color=col, taper=(0.15, 0.3), wobble=2.0)


def drawing_giant(seed=0, s=1.0, fresh=False):
    """a giant in the sky holding strings; under him the booth; the puppeteer hanging from strings too"""
    c = "#0E0A08" if fresh else "#2A201A"
    o = [_ch([(-160, -620), (0, -760), (160, -620)], 10, seed, c), _ch([(-110, -680), (-80, -700)], 6, seed + 1, c),
         _ch([(80, -700), (110, -680)], 6, seed + 2, c)]
    o.append(_ch([(-160, -620), (-230, -480), (-200, -400)], 9, seed + 3, c) + _ch([(160, -620), (230, -480), (200, -400)],
                                                                               9, seed + 4, c))
    o.append(_ch([(-260, -400), (260, -400)], 12, seed + 5, c))   # the control bar
    for k in range(7):
        x = -240 + k * 80
        o.append(_ch([(x, -400), (x + 4, -60)], 3, seed + 6 + k, c))
    # the booth
    o.append(_ch([(-200, 260), (-200, -40), (200, -40), (200, 260)], 8, seed + 20, c) +
             _ch([(-240, -40), (0, -140), (240, -40)], 8, seed + 21, c))
    # the puppeteer hanging from strings above the booth
    o.append(_ch([(320, -260), (320, -60)], 7, seed + 22, c) + _ch([(290, -300), (320, -330), (350, -300), (320, -260)], 6,
                                                                   seed + 23, c))
    o.append(_ch([(320, -230), (270, -150)], 5, seed + 24, c) + _ch([(320, -230), (370, -150)], 5, seed + 25, c))
    for x in (270, 320, 370):
        o.append(_ch([(x, -150 if x != 320 else -330), (x, -400)], 2.5, seed + 26 + x, c))
    return g("".join(o), 0, 0, 0, s)


def drawing_show(k, seed=0, fresh=False):
    """one drawing per show: the booth with a falling puppet and a name-ish mark"""
    c = "#0E0A08" if fresh else "#2A201A"
    o = [_ch([(-120, 160), (-120, -60), (120, -60), (120, 160)], 6, seed, c),
         _ch([(-150, -60), (0, -130), (150, -60)], 6, seed + 1, c)]
    o.append(_ch([(-40, 40), (0, 0), (40, 40)], 5, seed + 2, c) + _ch([(0, 0), (0, -40)], 3, seed + 3, c))
    o.append(_ch([(-30 + k * 5, 120), (40, 140)], 5, seed + 4, c))
    o.append(P.text("I" * (k + 1) if k < 4 else "IIII" + "I" * (k - 4), 0, 220, 40, c, family="Caveat", weight=700))
    return "".join(o)


def drawing_dadi(seed=0):
    """the newest one: on the stage, a puppet in a white shawl with a nose ring (charcoal + a smear of chalk)"""
    c = "#0E0A08"
    o = [_ch([(-260, 360), (-260, -80), (260, -80), (260, 360)], 9, seed, c), _ch([(-300, -80), (0, -200), (300, -80)], 9,
                                                                                seed + 1, c)]
    o.append(shape([(-90, 300), (90, 300), (70, 60), (0, -20), (-70, 60)], "#E8E0D0", seed=seed + 2, w=5, shade=0, hi=0,
                   line_color=c))
    o.append(shape(ellipse_pts(0, 40, 46, 56, n=12), "#C8A878", seed=seed + 3, w=5, shade=0, hi=0, line_color=c))
    o.append(dot(-16, 30, 5, c) + dot(16, 30, 5, c))
    o.append(ink([(18, 56), (30, 70), (20, 82), (10, 72)], w=3, seed=seed + 4, color="#E8E8F0", taper=(0, 0)))
    for x in (-60, 0, 60):
        o.append(_ch([(x, -10 if x == 0 else 150), (x, -600)], 2.5, seed + 5 + x, c))
    return "".join(o)


@lru_cache(None)
def mural_static(n_shows=4, fresh_dadi=False):
    o = [K.D.rect(-1400, -900, 2500, 3200, "#9A8060")]
    o.append(K.D.stipple([(-1400, -900), (2500, -900), (2500, 3200), (-1400, 3200)], 700, 9600, "#6E5A44", 2.8, 0.5))
    for k in range(int(3900 / 50)):
        x = -1400 + k * 50
        o.append(ink([(x, 2300), (x + 25, 2272), (x + 50, 2300)], w=3, seed=9610 + k, color=DP.LIME))
    o.append(g(drawing_giant(9700, 1.0), 540, 900, 0, 1.0))
    for k in range(n_shows):
        x, y = (-500, -200, 1300, 1600, -400, 1450)[k % 6], (1500, 400, 1500, 300, 2000, 2000)[k % 6]
        o.append(g(drawing_show(k, 9800 + k * 30), x, y, (k % 3 - 1) * 5, 1.0))
    if fresh_dadi:
        o.append(g(drawing_dadi(9900), 540, 1900, 0, 1.0))
    return "".join(o)


def hands(t, marks=1.0):
    """Chhoti's two hands, palms up, close; thin red lines rise around the fingers"""
    o = []
    for k, sx in enumerate((-1, 1)):
        cx = 540 + sx * 230
        o.append(shape(ellipse_pts(cx, 1300, 170, 200, n=18), SKIN, seed=9100 + k, w=5, shade=0.2, hi=0.08))
        for j in range(4):
            fx = cx + sx * (-110 + j * 72)
            o.append(shape([(fx - 30, 1180), (fx + 30, 1180), (fx + 26, 860 + abs(j - 1.5) * 50),
                            (fx - 26, 860 + abs(j - 1.5) * 50)], SKIN, seed=9110 + k * 5 + j, w=4.5, shade=0.18, hi=0.06))
            for r in range(3):
                y = 1120 - r * 90 + abs(j - 1.5) * 20
                if marks * 3 > r:
                    o.append(ink([(fx - 28, y), (fx, y - 10), (fx + 28, y)], w=4, seed=9130 + k * 20 + j * 3 + r,
                                 color="#B0201A", taper=(0, 0), opacity=0.9))
        o.append(shape(ellipse_pts(cx + sx * 200, 1350, 60, 110, n=12, rot=sx * 0.6), SKIN, seed=9190 + k, w=4.5,
                       shade=0.18, hi=0.06))
    return "".join(o)
