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


# ----------------------------------------------------------------------------- whip text (v2: smooth, eased, no ghosts)
ENTER = 0.34   # s, right -> centre: ease-out cubic, blur + stretch follow speed
EXIT = 0.36    # s, centre -> left: ease-in cubic
PIECES = 6     # piecewise-linear segments per move (contiguous, so no flicker)


def _keys(dur, x, dx, mode):
    """Keyframes (t, x, blur, fscx, alpha) for an eased move."""
    ks = []
    for k in range(PIECES + 1):
        p = k / PIECES
        if mode == "in":
            e = 1 - (1 - p) ** 3
            v = 3 * (1 - p) ** 2 / 3          # normalised speed 1 -> 0
            ks.append((p * dur, x + dx * (1 - e), 1 + 15 * v, 100 + 20 * v, int(0xC0 * (1 - p) ** 2)))
        else:
            e = p ** 3
            v = p ** 2
            a = 0 if p < 0.45 else int(0xFF * ((p - 0.45) / 0.55) ** 1.4)
            ks.append((p * dur, x + dx * e, 15 * v, 100 + 20 * v, min(255, a)))
    return ks


def whip_lines(text, font, size, color, x, y, an, t_in, t_out, layer, fsp=0, enter=True, exit_mode="left",
               shadow=True, flicker=None, shadow_alpha="&H9A&"):
    L = []
    base = f"\\an{an}\\fsp{fsp}\\bord0\\shad0"
    sh_a = int(shadow_alpha[2:4], 16)

    def emit(s, e, tags, col, lay, a_off=0):
        L.append({"start": round(s, 4), "end": round(e, 4), "layer": lay, "font": font, "size": size, "color": col,
                  "text": "{" + base + tags + "}" + text})

    def track(t0, keys, col, lay, extra="", a_floor=0):
        for (ta, xa, ba, sa, aa), (tb, xb, bb, sb, ab) in zip(keys, keys[1:]):
            ms = max(1, int(round((tb - ta) * 1000)))
            aa2, ab2 = max(aa, a_floor), max(ab, a_floor)
            emit(t0 + ta, t0 + tb,
                 f"\\move({xa:.0f},{y},{xb:.0f},{y})\\blur{ba:.1f}\\fscx{sa:.1f}\\alpha&H{aa2:02X}&{extra}"
                 f"\\t(0,{ms},\\blur{bb:.1f}\\fscx{sb:.1f}\\alpha&H{ab2:02X}&)", col, lay)

    hold_a = t_in + (ENTER if enter else 0)
    hold_b = t_out - (EXIT if exit_mode else 0)
    sh_extra = "\\blur14"
    if enter:
        kin = _keys(ENTER, x, 300, "in")
        track(t_in, kin, color, layer)
        if shadow:
            track(t_in, [(t, xx, b + 14, s, a) for t, xx, b, s, a in kin], "#06121F", layer - 1, a_floor=sh_a)
    if hold_b > hold_a:
        emit(hold_a, hold_b, f"\\pos({x},{y})", color, layer)
        if shadow:
            emit(hold_a, hold_b, f"\\pos({x},{y})\\alpha{shadow_alpha}{sh_extra}", "#06121F", layer - 1)
    if exit_mode == "left":
        kout = _keys(EXIT, x, -340, "out")
        track(hold_b, kout, color, layer)
        if shadow:
            track(hold_b, [(t, xx, b + 14, s, a) for t, xx, b, s, a in kout], "#06121F", layer - 1, a_floor=sh_a)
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
    fin = "\\blur6\\alpha&HFF&\\t(0,220,\\blur0\\alpha&H00&)" if enter_fade else ""
    fout = f"\\t({int(dur * 1000) - 160},{int(dur * 1000)},\\blur6\\alpha&HFF&)"
    if kind == "fill":
        itag = "\\bord0\\1c&HFFFFFF&"
    else:
        itag = "\\bord2.6\\1a&HFF&\\3c&HFFFFFF&"
    ifin, ifout = fin, fout
    if kind == "line":  # fade only the outline; the fill must stay transparent
        ifin, ifout = fin.replace("\\alpha", "\\3a"), fout.replace("\\alpha", "\\3a")
    layers = [
        {"start": 0, "end": dur, "layer": 44, "shape": True,
         "text": "{\\an7\\pos(" + f"{ix},{iy}" + ")\\shad0" + itag + ifin + ifout + "\\p1}" + path},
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


# ----------------------------------------------------------------------------- timeline (original, uncut: 15.0 s)
END = 15.0
ev = []
ev.append(sky_grad(0, END, fade_in=True))

# hero words follow her natural speech; each holds through the pause after it
ev.append(hero_group(0.20, 2.30, "editing", lead_left="claude"))
ev.append(hero_group(2.32, 3.92, "lie", lead_center="the biggest"))
ev.append(hero_group(4.00, 5.42, "basics", lead_left="it only does"))
ev.append(hero_group(5.50, 7.08, "think", lead_left="that's what you"))
ev.append(front_text(6.16, 7.08, "right?", SERIF_FONT, 130, CREAM, 690, x=800))
ev.append(hero_group(7.20, 9.50, "this", lead_left="then explain"))
ev.append(hero_group(9.62, 12.32, "entire", lead_left="claude edited this", y=440))
ev.append(counter_card(9.90, 12.26, 10.08, 1.30))
ev.append(front_text(11.28, 12.32, "video", HERO_FONT, 170, "#2F86E6", 1330, strong=True))
ev.append(hero_group(12.42, 13.98, "me", lead_left="not", size=340, y=432))
ev.append(hero_group(14.06, END, "claude", size=250, y=436, exit_mode=None))

# glass topic bar (one continuous bar, labels swap inside it)
ev.append(bar_shell(0.45, END))
ev.append(topic(0.45, 4.00, "sparkle", "claude editing", chip="biggest lie?", chip_at=2.75, enter_fade=False))
ev.append(topic(4.00, 5.50, "grid", "only basics?"))
ev.append(topic(5.50, 7.20, "person", "what you think"))
ev.append(topic(7.20, 9.62, "play", "explain this"))
ev.append(topic(9.62, 12.42, "check", "edited by claude", chip="100%", chip_at=11.42))
ev.append(topic(12.42, END, "sparkle", "not me \u00b7 claude", chip="\u2713 done", chip_at=14.45))

# camera: gentle opening pull-back, then one slow continuous push (no snaps, no shakes)
ev.append({"type": "zoom", "style": "pull", "at": 0.0, "dur": 0.7, "amount": 1.10})
ev.append({"type": "zoom", "style": "slow", "at": 0.7, "dur": 15.0, "amount": 1.06})

# sound design: custom ElevenLabs sounds, kept subtle
for t in (0.20, 2.32, 4.00, 5.50, 7.20, 9.62, 12.42):
    ev.append({"type": "sfx", "name": "sfx-airwhoosh", "at": t, "volume": 0.30})
ev.append({"type": "sfx", "name": "sfx-airwhoosh", "at": 6.16, "volume": 0.16})
ev.append({"type": "sfx", "name": "sfx-airwhoosh", "at": 11.28, "volume": 0.18})
ev.append({"type": "sfx", "name": "sfx-glasstap", "at": 0.50, "volume": 0.45})
ev.append({"type": "sfx", "name": "sfx-glasstap", "at": 9.92, "volume": 0.45})
ev.append({"type": "sfx", "name": "sfx-glasstap", "at": 11.40, "volume": 0.55})
ev.append({"type": "sfx", "name": "sfx-softriser", "at": 8.15, "volume": 0.32})
ev.append({"type": "sfx", "name": "sfx-lowhit", "at": 9.66, "volume": 0.30})
ev.append({"type": "sfx", "name": "sfx-lowhit", "at": 14.10, "volume": 0.42})

plan = {
    "format": "9:16",
    "reframe": {"mode": "crop", "x": 0.5, "y": 0.5},
    "look": {"filter": "eq=contrast=1.10:brightness=-0.04:saturation=0.80:gamma=0.94,"
                       "colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=-0.03:bm=0.04:rh=-0.03:bh=0.03"},
    "cuts": {"remove_pauses": False, "trim_ends": False},
    "captions": {"enabled": False},
    "audio": {"denoise": False, "loudness": -14},
    "auto_sfx": False,
    "events": [{k: v for k, v in e.items() if not k.startswith("_")} for e in ev],
    "output": {"name": "rooftop-claude-edit-v2"},
}
out = os.path.join(WS, ".vibe", "jobs", JOB, "edit.json")
json.dump(plan, open(out, "w"), indent=1)
print("wrote", out, "events:", len(plan["events"]))
