"""Generate edit.json for the rooftop reel in the reference 'dynamic word reels' style.

Run:  python3 -I gen_plan.py <engine_scripts_dir> <workspace> <job>
"""
import json
import os
import sys

ENG, WS, JOB = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, ENG)
from vibe_engine import core  # noqa: E402
from vibe_engine.text import Ctx  # noqa: E402

core.CUR["ws"] = WS
ctx = Ctx(1080, 1920, {}, [], 10.0)

W, H = 1080, 1920
CX = 540
HERO_FONT = "interdisplay-extrabold"
LEAD_FONT = "interdisplay-light"
SERIF_FONT = "instrument-serif-italic"
UI_FONT = "inter-medium"
BLUE = "#5FB4F4"
BLUE2 = "#79C6EC"
WHITE = "#F3F3F1"
CREAM = "#F2E9D8"
FSP_HERO = -5  # tight tracking (px at 1080)


def tw(text, font, size, fsp=0):
    return ctx.text_w(text, font, size) + fsp * max(0, len(text) - 1)


def metrics(font, size):
    f = ctx.font(font)
    px = ctx.size_px(font, size)
    den = f.get("den", 1000)
    return {"px": px, "cap": f.get("cap", 0.72 * den) * px / den, "asc": f.get("asc", 0.9 * den) * px / den,
            "den": den}


def c(hexs):
    h = hexs.lstrip("#")
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&"


# ----------------------------------------------------------------------------- whip text
ENTER = 0.16   # s, right -> centre, blurred -> sharp
EXIT = 0.22    # s, centre -> left, sharp -> blurred
GHOSTS = 3


def whip_lines(text, font, size, color, x, y, an, t_in, t_out, layer, fsp=0, enter=True, exit_mode="left",
               shadow=True, flicker=None, shadow_alpha="&H9A&"):
    """Return ass layers (relative times) for one text element that whips in from the right and out to the left.
    x,y = anchor point for \\an{an}."""
    L = []
    base = f"\\an{an}\\fsp{fsp}\\bord0\\shad0"
    dur_hold_a = t_in + (ENTER if enter else 0)
    dur_hold_b = t_out - (EXIT if exit_mode else 0)

    def line(s, e, tags, col=color, lay=layer, alpha=None):
        a = f"\\alpha{alpha}" if alpha else ""
        L.append({"start": round(s, 3), "end": round(e, 3), "layer": lay, "font": font, "size": size, "color": col,
                  "text": "{" + base + a + tags + "}" + text})

    # soft dark glow for legibility on bright sky
    def shadow_line(s, e, tags):
        if shadow:
            L.append({"start": round(s, 3), "end": round(e, 3), "layer": layer - 1, "font": font, "size": size,
                      "color": "#06121F", "text": "{" + base + "\\alpha" + shadow_alpha + "\\blur14" + tags + "}" + text})

    if enter:
        m1, m2 = round(ENTER * 1000 * 0.5), round(ENTER * 1000)
        # two-step ease-out: far -> near (fast), near -> rest (slow)
        s0, s1 = t_in, t_in + ENTER * 0.5
        line(s0, s1, f"\\move({x + 300},{y},{x + 40},{y})\\fscx122\\blur16\\alpha&H60&\\t(\\blur8\\fscx108\\alpha&H20&)")
        line(s1, t_in + ENTER, f"\\move({x + 40},{y},{x},{y})\\fscx108\\blur8\\alpha&H20&\\t(\\blur0\\fscx100\\alpha&H00&)")
        for k in range(1, GHOSTS + 1):
            off = 70 * k
            a0 = 0x90 + 0x14 * k
            line(s0, s1, f"\\move({x + 300 + off},{y},{x + 40 + off // 2},{y})\\fscx125\\blur18\\alpha&H{a0:02X}&",
                 lay=layer - 2)
            line(s1, t_in + ENTER, f"\\move({x + 40 + off // 2},{y},{x},{y})\\fscx110\\blur10\\alpha&H{a0:02X}&\\t(\\alpha&HFF&)",
                 lay=layer - 2)
        shadow_line(s1, t_in + ENTER, f"\\move({x + 40},{y},{x},{y})")
    # hold
    if flicker:
        cuts = sorted([dur_hold_a, dur_hold_b] + [t for f0, f1 in flicker for t in (f0, f1)])
        pts = [dur_hold_a]
        for f0, f1 in flicker:
            pts += [f0, f1]
        pts.append(dur_hold_b)
        dim = set(range(1, len(pts) - 1, 2))
        for i in range(len(pts) - 1):
            if pts[i + 1] <= pts[i]:
                continue
            line(pts[i], pts[i + 1], f"\\pos({x},{y})", alpha="&HA8&" if i in dim else None)
        shadow_line(dur_hold_a, dur_hold_b, f"\\pos({x},{y})")
        _ = cuts
    else:
        line(dur_hold_a, dur_hold_b, f"\\pos({x},{y})")
        shadow_line(dur_hold_a, dur_hold_b, f"\\pos({x},{y})")
    if exit_mode == "left":
        h1 = dur_hold_b + EXIT * 0.45
        line(dur_hold_b, h1, f"\\move({x},{y},{x - 70},{y})\\t(\\blur6\\fscx106)")
        line(h1, t_out, f"\\move({x - 70},{y},{x - 380},{y})\\fscx106\\blur6\\t(\\blur20\\fscx125\\alpha&HFF&)")
        for k in range(1, GHOSTS + 1):
            off = 70 * k
            a0 = 0x90 + 0x14 * k
            line(h1, t_out, f"\\move({x - 70 + off // 3},{y},{x - 380 + off},{y})\\fscx125\\blur18\\alpha&H{a0:02X}&"
                            f"\\t(\\alpha&HFF&)", lay=layer - 2)
        shadow_line(dur_hold_b, h1, f"\\move({x},{y},{x - 70},{y})\\t(\\alpha&HFF&)")
    elif exit_mode == "soft":  # blur + slight grow (feeds the zoom-through)
        line(dur_hold_b, t_out, f"\\pos({x},{y})\\t(\\blur18\\fscx112\\fscy112\\alpha&HFF&)")
    return L


def hero_group(at, until, hero, lead_left="", lead_right="", lead_center="", size=None, y=452, enter=True,
               exit_mode="left", flicker=None):
    """Big blue word + tiny white lead-in words sitting on its top line."""
    n = len(hero)
    size = size or (300 if n <= 3 else 270 if n <= 5 else 240 if n <= 6 else 215)
    m = metrics(HERO_FONT, size)
    w = tw(hero, HERO_FONT, size, FSP_HERO)
    # hero drawn with \an5 at (CX, y): visual top of ascenders ~ y - asc/2-ish; use cap height for alignment
    top = y - m["cap"] * 0.62
    layers = whip_lines(hero, HERO_FONT, size, BLUE, CX, y, 5, 0, until - at, 10, FSP_HERO, enter, exit_mode,
                        flicker=[(f0 - at, f1 - at) for f0, f1 in (flicker or [])] or None)
    lsize = 66
    ly = round(top - 8)
    left_x, right_x = round(CX - w / 2 + 6), round(CX + w / 2 - 6)
    if lead_left:
        layers += whip_lines(lead_left, LEAD_FONT, lsize, WHITE, left_x, ly, 1, 0, until - at, 13, 0, enter, exit_mode)
    if lead_right:
        layers += whip_lines(lead_right, LEAD_FONT, lsize, WHITE, right_x, ly, 3, 0, until - at, 13, 0, enter, exit_mode)
    if lead_center:
        layers += whip_lines(lead_center, LEAD_FONT, lsize, WHITE, CX, ly, 2, 0, until - at, 13, 0, enter, exit_mode)
    box = [round((CX - w / 2) / W, 3), round((ly - 70) / H, 3), round((CX + w / 2) / W, 3), round((y + m["cap"] * 0.42) / H, 3)]
    return {"type": "ass", "at": round(at, 3), "dur": round(until - at, 3), "behind": True, "layers": layers, "box": box,
            "_note": f"hero '{hero}'"}


def front_text(at, until, text, font, size, color, y, enter=True, exit_mode="left", lead=None, lead_font=SERIF_FONT,
               lead_size=110, lead_color=CREAM, x=CX, strong=False):
    """Supporting line at chest/waist height, in front of the body (optionally with a serif word above)."""
    layers = whip_lines(text, font, size, color, x, y, 5, 0, until - at, 30, FSP_HERO if font == HERO_FONT else 0,
                        enter, exit_mode, shadow_alpha="&H50&" if strong else "&H9A&")
    if lead:
        m = metrics(font, size)
        layers += whip_lines(lead, lead_font, lead_size, lead_color, CX - 10, round(y - m["cap"] * 0.62 - 4), 2, 0,
                             until - at, 33, 0, enter, exit_mode)
    return {"type": "ass", "at": round(at, 3), "dur": round(until - at, 3), "layers": layers}


# ----------------------------------------------------------------------------- glass topic bar
BAR_W, BAR_H, BAR_Y = 900, 124, 1548
BX0 = CX - BAR_W // 2


def rr(w, h, r, x=0, y=0):
    """Rounded-rect ASS path at x,y (top-left)."""
    k = 0.5523 * r
    x0, y0, x1, y1 = x, y, x + w, y + h
    return (f"m {x0 + r} {y0} l {x1 - r} {y0} b {x1 - r + k} {y0} {x1} {y0 + r - k} {x1} {y0 + r} "
            f"l {x1} {y1 - r} b {x1} {y1 - r + k} {x1 - r + k} {y1} {x1 - r} {y1} "
            f"l {x0 + r} {y1} b {x0 + r - k} {y1} {x0} {y1 - r + k} {x0} {y1 - r} "
            f"l {x0} {y0 + r} b {x0} {y0 + r - k} {x0 + r - k} {y0} {x0 + r} {y0}")


def bar_shell(at, until):
    y0 = BAR_Y - BAR_H // 2
    fade = "\\fad(260,200)"
    rise = f"\\move(0,24,0,0,0,260)"
    return {"type": "ass", "at": at, "dur": round(until - at, 3), "layers": [
        {"start": 0, "end": until - at, "layer": 40, "shape": True,
         "text": "{\\an7" + rise + fade + "\\bord0\\shad0\\1c&H1A140F&\\1a&H48&\\blur1\\p1}" + rr(BAR_W, BAR_H, 30, BX0, y0)},
        {"start": 0, "end": until - at, "layer": 41, "shape": True,
         "text": "{\\an7" + rise + fade + "\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&\\3a&HD8&\\p1}" + rr(BAR_W, BAR_H, 30, BX0, y0)},
        {"start": 0, "end": until - at, "layer": 42, "shape": True,
         "text": "{\\an7" + rise + fade + "\\bord0\\shad0\\1c&H5E4B3B&\\1a&H10&\\p1}" + rr(84, 84, 20, BX0 + 22, BAR_Y - 42)},
    ], "box": [BX0 / W, (y0 - 10) / H, (BX0 + BAR_W) / W, (y0 + BAR_H + 10) / H]}


ICONS = {  # outline/fill icon paths drawn in an 84x84 tile, origin at tile top-left
    "sparkle": ("fill", "m 42 16 b 45 33 51 39 68 42 b 51 45 45 51 42 68 b 39 51 33 45 16 42 b 33 39 39 33 42 16"),
    "grid": ("line", "m 24 24 l 38 24 38 38 24 38 m 46 24 l 60 24 60 38 46 38 m 24 46 l 38 46 38 60 24 60 "
                     "m 46 46 l 60 46 60 60 46 60"),
    "person": ("line", "m 42 22 b 49 22 53 27 53 33 b 53 39 49 44 42 44 b 35 44 31 39 31 33 b 31 27 35 22 42 22 "
                       "m 24 64 b 26 54 33 49 42 49 b 51 49 58 54 60 64"),
    "play": ("fill", "m 33 24 l 62 42 33 60"),
    "check": ("line", "m 42 18 b 55 18 66 29 66 42 b 66 55 55 66 42 66 b 29 66 18 55 18 42 b 18 29 29 18 42 18 "
                      "m 31 42 l 39 50 54 34"),
}


def topic(at, until, icon, label, chip=None, chip_at=None, enter_fade=True):
    kind, path = ICONS[icon]
    ix, iy = BX0 + 22, BAR_Y - 42
    dur = until - at
    fin = "\\blur6\\alpha&HFF&\\t(0,120,\\blur0\\alpha&H00&)" if enter_fade else ""
    fout = f"\\t({int(dur * 1000) - 90},{int(dur * 1000)},\\blur6\\alpha&HFF&)"
    if kind == "fill":
        itag = "\\bord0\\1c&HFFFFFF&"
    else:
        itag = "\\bord2.6\\1a&HFF&\\3c&HFFFFFF&"
    layers = [
        {"start": 0, "end": dur, "layer": 44, "shape": True,
         "text": "{\\an7\\pos(" + f"{ix},{iy}" + ")\\shad0" + itag + fin + fout + "\\p1}" + path},
        {"start": 0, "end": dur, "layer": 44, "font": UI_FONT, "size": 40, "color": "#F4F4F2",
         "text": "{\\an4\\pos(" + f"{BX0 + 128},{BAR_Y}" + ")\\bord0\\shad0" + fin + fout + "}" + label},
    ]
    if chip:
        cs = (chip_at or at + 0.7) - at
        cw = max(110, round(tw(chip, UI_FONT, 30)) + 64)
        cxr = BX0 + BAR_W - 22 - cw
        cfin = f"\\alpha&HFF&\\t({int(cs * 1000)},{int(cs * 1000) + 160},\\alpha&H00&)"
        layers += [
            {"start": 0, "end": dur, "layer": 44, "shape": True,
             "text": "{\\an7\\pos(0,0)\\bord1.5\\shad0\\1c&H40352B&\\1a&H30&\\3c&HFFFFFF&\\3a&HD0&" + cfin + fout + "\\p1}"
                     + rr(cw, 54, 16, cxr, BAR_Y - 27)},
            {"start": 0, "end": dur, "layer": 45, "font": UI_FONT, "size": 30, "color": "#C9D6E2",
             "text": "{\\an5\\pos(" + f"{cxr + cw // 2},{BAR_Y}" + ")\\bord0\\shad0" + cfin + fout + "}" + chip},
        ]
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": layers}


# ----------------------------------------------------------------------------- glass counter card
def counter_card(at, until, count_at, count_dur, to=100, suffix="%", y=1100, n_ticks=44):
    cw, ch = 780, 150
    x0, y0 = CX - cw // 2, y - ch // 2
    dur = until - at
    fade = "\\fad(180,0)"
    exit_ms = int(dur * 1000)
    out = f"\\t({exit_ms - 200},{exit_ms},\\alpha&HFF&\\blur10)"
    layers = [
        {"start": 0, "end": dur, "layer": 34, "shape": True,
         "text": "{\\an7\\bord0\\shad0\\1c&H1A140F&\\1a&H50&" + fade + out + "\\p1}" + rr(cw, ch, 30, x0, y0)},
        {"start": 0, "end": dur, "layer": 35, "shape": True,
         "text": "{\\an7\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&\\3a&HD4&" + fade + out + "\\p1}" + rr(cw, ch, 30, x0, y0)},
    ]
    # ticks area
    tx0, tx1 = x0 + 250, x0 + cw - 36
    gap = (tx1 - tx0) / n_ticks
    tk_w = max(4, gap * 0.48)
    t0 = count_at - at

    def ease(p):
        return 1 - (1 - p) ** 3

    def inv_ease(v):  # time fraction at which eased progress reaches v
        return 1 - (1 - v) ** (1 / 3)

    for i in range(n_ticks):
        lit_t = t0 + inv_ease((i + 1) / n_ticks) * count_dur
        ms = int(lit_t * 1000)
        xx = round(tx0 + i * gap)
        layers.append({"start": 0, "end": dur, "layer": 36, "shape": True,
                       "text": "{\\an7\\bord0\\shad0\\1c" + c(BLUE) + "\\1a&HC8&" + fade +
                               f"\\t({ms},{ms + 60},\\1a&H00&)" + out + "\\p1}" +
                               rr(tk_w, 62, 2, xx, y - 40)})
    # baseline under ticks
    layers.append({"start": 0, "end": dur, "layer": 36, "shape": True,
                   "text": "{\\an7\\bord0\\shad0\\1c" + c(BLUE) + "\\1a&H40&" + fade + out + "\\p1}" +
                           rr(tx1 - tx0, 3, 1, tx0, y + 34)})
    # counting number, one line per frame
    fps = 30
    nfr = int(count_dur * fps)
    vals = [0] + [round(ease((k + 1) / nfr) * to) for k in range(nfr)]
    times = [0.0] + [t0 + (k + 1) / fps for k in range(nfr)]
    times[0] = 0.0
    for k, v in enumerate(vals):
        s = times[k] if k else 0.0
        e = times[k + 1] if k + 1 < len(times) else dur
        if k == 0:
            e = t0 + 1 / fps
        tag = "\\an4\\pos(" + f"{x0 + 44},{y}" + ")\\bord0\\shad0"
        if k == 0:
            tag += fade
        if k == len(vals) - 1:
            tag += f"\\t({int((exit_ms - 200) - s * 1000)},{int(exit_ms - s * 1000)},\\alpha&HFF&\\blur10)"
        layers.append({"start": round(s, 3), "end": round(e, 3), "layer": 37, "font": "interdisplay-regular",
                       "size": 78, "color": "#F2F4F6", "text": "{" + tag + "}" + f"{v}{suffix}"})
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": layers,
            "box": [x0 / W, y0 / H, (x0 + cw) / W, (y0 + ch) / H]}


def sky_grad(at, until, fade_in=True):
    """Graduated darkening of the sky — drawn BEHIND the person so her face is untouched."""
    return {"type": "ass", "at": at, "dur": round(until - at, 3), "behind": True, "layers": [
        {"start": 0, "end": until - at, "layer": 2, "shape": True,
         "text": "{\\an7\\pos(0,0)\\bord0\\shad0\\1c&H2A1608&" + ("\\alpha&HFF&\\t(0,320,\\alpha&H6A&)" if fade_in else "\\alpha&H6A&") + "\\blur150\\p1}m -300 -400 l 1380 -400 1380 760 -300 760"},
    ]}


# ----------------------------------------------------------------------------- timeline (output seconds)
END = 9.97
CUTS = [2.533, 3.7, 4.767, 5.867, 8.167, 9.033]
ev = []

ev.append(sky_grad(0, 5.60, fade_in=True))
ev.append(sky_grad(6.16, END, fade_in=True))

# heroes — exits straddle the jump cuts so the cut hides inside the motion blur
ev.append(hero_group(0.0, 1.36, "editing", lead_left="claude"))
ev.append(hero_group(1.38, 2.60, "lie", lead_center="the biggest"))
ev.append(hero_group(2.62, 3.76, "basics", lead_left="it only does"))
ev.append(hero_group(3.78, 4.82, "think", lead_left="that's what you"))
ev.append(front_text(4.42, 4.82, "right?", SERIF_FONT, 130, CREAM, 690, x=800))
ev.append(hero_group(4.86, 5.60, "this", lead_left="then explain", exit_mode="soft"))
ev.append(hero_group(6.16, 8.20, "entire", lead_left="claude edited this", y=440))
ev.append(counter_card(6.14, 8.12, 6.30, 0.85))
ev.append(front_text(7.52, 8.20, "video", HERO_FONT, 170, "#2F86E6", 1330, strong=True))
ev.append(hero_group(8.24, 9.07, "me", lead_left="not", size=340, y=432, flicker=[(8.64, 8.68), (8.72, 8.76)]))
ev.append(hero_group(9.12, END, "claude", size=250, y=436, exit_mode=None))

# glass topic bar
ev.append(bar_shell(0.27, 5.72))
ev.append(topic(0.27, 2.62, "sparkle", "claude editing", chip="biggest lie?", chip_at=1.75, enter_fade=False))
ev.append(topic(2.62, 3.78, "grid", "only basics?"))
ev.append(topic(3.78, 4.86, "person", "what you think"))
ev.append(topic(4.86, 5.72, "play", "explain this"))
ev.append(bar_shell(6.16, END))
ev.append(topic(6.16, 8.26, "check", "edited by claude", chip="100%", chip_at=7.2, enter_fade=False))
ev.append(topic(8.26, END, "sparkle", "not me · claude", chip="✓ done", chip_at=9.35))

# camera
ev.append({"type": "zoom", "style": "pull", "at": 0.0, "dur": 0.2, "amount": 1.16})
seg_bounds = [0.0] + CUTS + [END]
for i in range(len(seg_bounds) - 1):
    a, b = seg_bounds[i], seg_bounds[i + 1]
    if i == 3:  # segment that ends in the zoom-through
        continue
    ev.append({"type": "zoom", "style": "through", "at": round(a + 0.01, 3), "dur": round(b - a - 0.02, 3),
               "amount": 1.06})
# zoom-through transition into the reveal
ev.append({"type": "zoom", "style": "through", "at": 5.60, "dur": 0.26, "amount": 1.9})
ev.append({"type": "blur", "at": 5.80, "dur": 0.17, "amount": 14})
ev.append({"type": "shake", "at": 5.88, "dur": 0.24, "amount": 10})
ev.append({"type": "zoom", "style": "pull", "at": 5.87, "dur": 0.22, "amount": 1.14})
# final punch on "claude"
ev.append({"type": "zoom", "style": "punch", "at": 9.12, "dur": 0.85, "amount": 1.08})

# sound design: whoosh on every word entrance, hits on the transition, ticks during the count
for t in (0.0, 1.38, 2.62, 3.78, 6.16, 8.24, 9.12):
    ev.append({"type": "sfx", "name": "whoosh-fast", "at": t, "volume": 0.32})
ev.append({"type": "sfx", "name": "swish", "at": 4.42, "volume": 0.22})
ev.append({"type": "sfx", "name": "swish", "at": 7.52, "volume": 0.25})
ev.append({"type": "sfx", "name": "reverse-whoosh", "at": 5.42, "volume": 0.38})
ev.append({"type": "sfx", "name": "transition-hit", "at": 5.86, "volume": 0.45})
for k in range(6):
    ev.append({"type": "sfx", "name": "tick", "at": round(6.32 + k * 0.13, 3), "volume": 0.18})
ev.append({"type": "sfx", "name": "tap", "at": 7.2, "volume": 0.3})
ev.append({"type": "sfx", "name": "impact", "at": 9.12, "volume": 0.3})

plan = {
    "format": "9:16",
    "reframe": {"mode": "crop", "x": 0.5, "y": 0.5},
    "look": {"filter": "eq=contrast=1.10:brightness=-0.04:saturation=0.80:gamma=0.94,"
                       "colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=-0.03:bm=0.04:rh=-0.03:bh=0.03"},
    "cuts": {"remove_pauses": False, "trim_ends": True, "start": 0.97,
             "drop": [[3.5, 3.97], [5.13, 5.47], [6.53, 7.17], [8.27, 9.63], [11.93, 12.37], [13.23, 14.07]]},
    "captions": {"enabled": False},
    "audio": {"denoise": False, "loudness": -14},
    "auto_sfx": True,
    "events": [{k: v for k, v in e.items() if not k.startswith("_")} for e in ev],
    "output": {"name": "rooftop-claude-edit"},
}
out = os.path.join(WS, ".vibe", "jobs", JOB, "edit.json")
json.dump(plan, open(out, "w"), indent=1)
print("wrote", out, "events:", len(plan["events"]))
