"""v5 edit plan: v4 (natural colour, head-tracked ink words) plus a premium minimal UI kit:
status timecode pill, "basics" chips, an editing timeline with a sweeping playhead, the progress card
and the end pill, all in one dark-glass language. Gentle ASMR sound.

Run:  python3 -I gen_plan_v5.py <engine_scripts_dir> <workspace> <job> <headtop.json>
"""
import json
import math
import os
import sys

ENG, WS, JOB, HEADTOP = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
sys.path.insert(0, ENG)
from vibe_engine import core  # noqa: E402
from vibe_engine.text import Ctx  # noqa: E402

core.CUR["ws"] = WS
ctx = Ctx(1080, 1920, {}, [], 15.0)

W, H, CX = 1080, 1920, 540
HERO_FONT = "interdisplay-extrabold"
LEAD_FONT = "interdisplay-light"
SERIF_FONT = "instrument-serif-italic"
UI_FONT = "inter-medium"
BLUE = "#5FB4F4"
WHITE = "#F3F3F1"
CREAM = "#F2E9D8"
TICK = "#F2F4F6"
SHADOW = "#06121F"
INK = "#101318"
HAZE = "#FFFFFF"
FSP_HERO = -5
PIECES = 8          # contiguous piecewise segments per move -> smooth, flicker-free


def tw(text, font, size, fsp=0):
    return ctx.text_w(text, font, size) + fsp * max(0, len(text) - 1)


def cap(font, size):
    f = ctx.font(font)
    px = ctx.size_px(font, size)
    den = f.get("den", 1000)
    return f.get("cap", 0.72 * den) * px / den


def c(hexs):
    h = hexs.lstrip("#")
    return f"&H{h[4:6]}{h[2:4]}{h[0:2]}&"


# ----------------------------------------------------------------------------- easing
def expo_out(p):
    return 1.0 if p >= 1 else (1 - 2 ** (-10 * p)) / (1 - 2 ** -10)


def sine_in_out(p):
    return -(math.cos(math.pi * p) - 1) / 2


def quart_out(p):
    return 1 - (1 - p) ** 4


# ----------------------------------------------------------------------------- generic animated element
def anim(L, start, dur, keys_fn, base_tags, lay, font=None, size=None, color="#FFFFFF", text="", shape=False,
         pieces=PIECES):
    """keys_fn(p) -> dict(x, y, blur, sc, a) ; emits PIECES contiguous lines with \\move + \\t between keyframes."""
    ks = [keys_fn(k / pieces) for k in range(pieces + 1)]
    for k in range(pieces):
        a, b = ks[k], ks[k + 1]
        s0 = start + dur * k / pieces
        s1 = start + dur * (k + 1) / pieces
        ms = max(1, int(round((s1 - s0) * 1000)))
        tags = (f"{base_tags}\\move({a['x']:.1f},{a['y']:.1f},{b['x']:.1f},{b['y']:.1f})"
                f"\\blur{a['blur']:.2f}\\fscx{a['sc']:.2f}\\fscy{a['sc']:.2f}\\alpha&H{int(a['a']):02X}&"
                f"\\t(0,{ms},\\blur{b['blur']:.2f}\\fscx{b['sc']:.2f}\\fscy{b['sc']:.2f}\\alpha&H{int(b['a']):02X}&)")
        ent = {"start": round(s0, 4), "end": round(s1, 4), "layer": lay, "text": "{" + tags + "}" + text}
        if shape:
            ent["shape"] = True
        else:
            ent.update({"font": font, "size": size, "color": color})
        L.append(ent)


def static(L, s0, s1, x, y, base_tags, lay, font=None, size=None, color="#FFFFFF", text="", shape=False, alpha=0,
           blur=0):
    if s1 <= s0:
        return
    tags = f"{base_tags}\\pos({x:.1f},{y:.1f})\\blur{blur}" + ("" if alpha is None else f"\\alpha&H{alpha:02X}&")
    ent = {"start": round(s0, 4), "end": round(s1, 4), "layer": lay, "text": "{" + tags + "}" + text}
    if shape:
        ent["shape"] = True
    else:
        ent.update({"font": font, "size": size, "color": color})
    L.append(ent)


# ----------------------------------------------------------------------------- soft focus-rise text
IN_DUR, IN_STAG = 0.95, 0.040     # per letter
OUT_DUR, OUT_STAG = 0.70, 0.026
RISE_IN, RISE_OUT = 36, 28


def focus_text(L, text, font, size, color, x_left, y, t_in, t_out, layer, fsp=0, per_letter=True, enter=True,
               exit_=True, rise_in=RISE_IN, rise_out=RISE_OUT, shadow_alpha=0x9A, delay=0.0, shadow_color=SHADOW, shadow_blur=14):
    """Each glyph rises from below out of soft focus (expo-out), holds, then drifts up and dissolves (sine)."""
    units = []
    if per_letter:
        for i, ch in enumerate(text):
            if ch == " ":
                continue
            units.append((ch, x_left + tw(text[:i], font, size, fsp) + (fsp if i else 0), i))
    else:
        units.append((text, x_left, 0))
    n = max(1, len(units))
    base = f"\\an4\\fsp{fsp}\\bord0\\shad0"
    for j, (ch, ux, idx) in enumerate(units):
        a_in = t_in + delay + j * IN_STAG
        h_a = a_in + IN_DUR
        b_out = t_out - OUT_DUR - (n - 1 - j) * 0 - (n - 1) * OUT_STAG + j * OUT_STAG
        if not exit_:
            b_out = t_out
        # --- glyph
        if enter:
            def kin(p, ux=ux):
                e = expo_out(p)
                return {"x": ux, "y": y + rise_in * (1 - e), "blur": 14 * (1 - e) ** 1.5, "sc": 100 - 6 * (1 - e),
                        "a": 255 * (1 - min(1, p * 1.6)) ** 1.3}
            anim(L, a_in, IN_DUR, kin, base, layer, font, size, color, ch)
        static(L, h_a if enter else t_in, b_out, ux, y, base, layer, font, size, color, ch)
        if exit_:
            def kout(p, ux=ux):
                e = sine_in_out(p)
                return {"x": ux, "y": y - rise_out * e, "blur": 16 * e, "sc": 100 + 3 * e, "a": 255 * min(1, e * 1.15)}
            anim(L, b_out, OUT_DUR, kout, base, layer, font, size, color, ch)
        # --- soft dark glow underneath (legibility on bright sky)
        sbase = base + f"\\blur{shadow_blur}"
        if enter:
            def skin(p, ux=ux):
                e = expo_out(p)
                return {"x": ux, "y": y + rise_in * (1 - e), "blur": shadow_blur + 14 * (1 - e), "sc": 100 - 6 * (1 - e),
                        "a": shadow_alpha + (255 - shadow_alpha) * (1 - min(1, p * 1.4))}
            anim(L, a_in, IN_DUR, skin, base, layer - 1, font, size, shadow_color, ch)
        static(L, h_a if enter else t_in, b_out, ux, y, sbase, layer - 1, font, size, shadow_color, ch, alpha=shadow_alpha)
        if exit_:
            def skout(p, ux=ux):
                e = sine_in_out(p)
                return {"x": ux, "y": y - rise_out * e, "blur": shadow_blur + 14 * e, "sc": 100 + 3 * e,
                        "a": shadow_alpha + (255 - shadow_alpha) * min(1, e * 1.3)}
            anim(L, b_out, OUT_DUR, skout, base, layer - 1, font, size, shadow_color, ch)


HT = json.load(open(HEADTOP))  # [[t, head_top_px_in_output], ...] measured with the same cut-out model
END = 15.0
ZOOM_END = 1.03
OVER_K = 0.25      # fraction of the font size that tucks behind the head
HERO_MAXW = 900


def head_top(a, b):
    tops = sorted(top for t, top in HT if a <= t <= b)
    z = 1 + (ZOOM_END - 1) * min(1.0, (a + b) / 2 / END)  # slow push scales about the frame centre
    return 960 + (tops[len(tops) // 2] - 960) * z         # typical (median) head height in the window


def hero_size(word, cap_px=290):
    w100 = tw(word, HERO_FONT, 100, FSP_HERO * 100 / 240)
    return int(min(cap_px, 100 * HERO_MAXW / w100))


def hero_group(at, until, hero, lead_left="", lead_center="", size=None, exit_=True):
    size = size or hero_size(hero)
    fsp = round(FSP_HERO * size / 240, 1)
    w = tw(hero, HERO_FONT, size, fsp)
    x0 = CX - w / 2
    f = ctx.font(HERO_FONT)
    base_off = size * (f["asc"] / f["den"] - 0.5)      # \an4 anchor -> baseline
    baseline = head_top(at, until) + OVER_K * size
    y = baseline - base_off
    top = baseline - cap(HERO_FONT, size)
    L = []
    rel_out = until - at
    focus_text(L, hero, HERO_FONT, size, INK, x0, y, 0, rel_out, 10, fsp, exit_=exit_,
               shadow_color=HAZE, shadow_alpha=0xB4, shadow_blur=26)
    ly = top - 58
    lead = lead_left or lead_center
    if lead:
        lw = tw(lead, LEAD_FONT, 64)
        lx = x0 + 8 if lead_left else CX - lw / 2
        focus_text(L, lead, LEAD_FONT, 64, INK, lx, ly, 0, rel_out, 13, 0, per_letter=False, exit_=exit_,
                   rise_in=18, rise_out=14, delay=0.16, shadow_color=HAZE, shadow_alpha=0xA0, shadow_blur=18)
    box = [round(x0 / W, 3), round((ly - 40) / H, 3), round((x0 + w) / W, 3), round(baseline / H, 3)]
    return {"type": "ass", "at": round(at, 3), "dur": round(until - at, 3), "behind": True, "layers": L, "box": box}


def front_text(at, until, text, font, size, color, cx, y, shadow_alpha=0x9A):
    L = []
    w = tw(text, font, size, FSP_HERO if font == HERO_FONT else 0)
    focus_text(L, text, font, size, color, cx - w / 2, y, 0, until - at, 30, FSP_HERO if font == HERO_FONT else 0,
               rise_in=30, rise_out=24, shadow_alpha=shadow_alpha)
    return {"type": "ass", "at": round(at, 3), "dur": round(until - at, 3), "layers": L}


# ----------------------------------------------------------------------------- shapes
def rr(w, h, r, x=0, y=0):
    k = 0.5523 * r
    x0, y0, x1, y1 = x, y, x + w, y + h
    return (f"m {x0 + r} {y0} l {x1 - r} {y0} b {x1 - r + k} {y0} {x1} {y0 + r - k} {x1} {y0 + r} "
            f"l {x1} {y1 - r} b {x1} {y1 - r + k} {x1 - r + k} {y1} {x1 - r} {y1} "
            f"l {x0 + r} {y1} b {x0 + r - k} {y1} {x0} {y1 - r + k} {x0} {y1 - r} "
            f"l {x0} {y0 + r} b {x0} {y0 + r - k} {x0 + r - k} {y0} {x0 + r} {y0}")


def shape_rise(L, t0, t1, path_fn, w, h, cx, cy, tags_fill, lay, rise=30, in_dur=0.8, out_dur=0.55, exit_=True):
    """A shape (drawn around its own centre) that floats up out of blur, holds, then dissolves."""
    path = path_fn
    base = "\\an7" + tags_fill

    def kin(p):
        e = expo_out(p)
        return {"x": cx, "y": cy + rise * (1 - e), "blur": 12 * (1 - e), "sc": 100 - 4 * (1 - e),
                "a": 255 * (1 - min(1, p * 1.5)) ** 1.2}
    anim(L, t0, in_dur, kin, base + "\\org(0,0)", lay, text="{\\p1}" + path, shape=True)
    hold_end = t1 - (out_dur if exit_ else 0)
    static(L, t0 + in_dur, hold_end, cx, cy, base, lay, text="{\\p1}" + path, shape=True)
    if exit_:
        def kout(p):
            e = sine_in_out(p)
            return {"x": cx, "y": cy - rise * 0.5 * e, "blur": 12 * e, "sc": 100, "a": 255 * e}
        anim(L, hold_end, out_dur, kout, base, lay, text="{\\p1}" + path, shape=True)


# NB: shapes are drawn with \an7 at the \pos/\move point, so paths are built relative to (0,0) = their top-left.
BAR_W, BAR_H, BAR_Y = 900, 124, 1548
BX0 = CX - BAR_W // 2


def fix_shape_text(L):
    # the ass handler expects the drawing after the override block; merge "{tags}{\p1}path" -> "{tags\p1}path"
    for ent in L:
        if ent.get("shape"):
            ent["text"] = ent["text"].replace("}{\\p1}", "\\p1}")
    return L


def bar_shell(at, until):
    L = []
    y0 = BAR_Y - BAR_H // 2
    shape_rise(L, 0, until - at, rr(BAR_W, BAR_H, 30), BAR_W, BAR_H, BX0, y0,
               "\\bord0\\shad0\\1c&H1A140F&", 40, rise=34, exit_=False)
    # translucent fill needs its own alpha floor: apply by replacing the alpha animation for the fill layer
    for ent in L:
        ent["text"] = ent["text"].replace("\\alpha&H", "\\1a&H")
        ent["text"] = _alpha_floor(ent["text"], "1a", 0x48)
    L2 = []
    shape_rise(L2, 0, until - at, rr(BAR_W, BAR_H, 30), BAR_W, BAR_H, BX0, y0,
               "\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&", 41, rise=34, exit_=False)
    for ent in L2:
        ent["text"] = ent["text"].replace("\\alpha&H", "\\3a&H")
        ent["text"] = _alpha_floor(ent["text"], "3a", 0xD8)
    L3 = []
    shape_rise(L3, 0.08, until - at, rr(84, 84, 20), 84, 84, BX0 + 22, BAR_Y - 42,
               "\\bord0\\shad0\\1c&H5E4B3B&", 42, rise=34, exit_=False)
    for ent in L3:
        ent["text"] = _alpha_floor(ent["text"], "alpha", 0x10)
    return {"type": "ass", "at": at, "dur": round(until - at, 3), "layers": fix_shape_text(L + L2 + L3),
            "box": [BX0 / W, (y0 - 10) / H, (BX0 + BAR_W) / W, (y0 + BAR_H + 10) / H]}


def _alpha_floor(txt, tag, floor):
    import re

    def f(m):
        v = int(m.group(2), 16)
        return f"\\{tag}&H{max(v, floor):02X}&"
    return re.sub(r"\\(" + tag + r")&H([0-9A-Fa-f]{2})&", f, txt)


ICONS = {
    "sparkle": ("fill", "m 42 16 b 45 33 51 39 68 42 b 51 45 45 51 42 68 b 39 51 33 45 16 42 b 33 39 39 33 42 16"),
    "grid": ("line", "m 24 24 l 38 24 38 38 24 38 m 46 24 l 60 24 60 38 46 38 m 24 46 l 38 46 38 60 24 60 "
                     "m 46 46 l 60 46 60 60 46 60"),
    "person": ("line", "m 42 22 b 49 22 53 27 53 33 b 53 39 49 44 42 44 b 35 44 31 39 31 33 b 31 27 35 22 42 22 "
                       "m 24 64 b 26 54 33 49 42 49 b 51 49 58 54 60 64"),
    "play": ("fill", "m 33 24 l 62 42 33 60"),
    "check": ("line", "m 42 18 b 55 18 66 29 66 42 b 66 55 55 66 42 66 b 29 66 18 55 18 42 b 18 29 29 18 42 18 "
                      "m 31 42 l 39 50 54 34"),
}
T_IN, T_OUT = 0.55, 0.40


def topic(at, until, icon, label, chip=None, chip_at=None, first=False):
    """Icon + label crossfade with a soft vertical drift; optional status chip floats in."""
    kind, path = ICONS[icon]
    dur = until - at
    L = []
    ix, iy = BX0 + 22, BAR_Y - 42
    itag = "\\bord0\\shad0\\1c&HFFFFFF&" if kind == "fill" else "\\bord2.6\\shad0\\1a&HFF&\\3c&HFFFFFF&"
    atag = "alpha" if kind == "fill" else "3a"
    t0 = 0.25 if first else 0.0

    def k_in(p, x, y):
        e = expo_out(p)
        return {"x": x, "y": y + 14 * (1 - e), "blur": 6 * (1 - e), "sc": 100, "a": 255 * (1 - min(1, p * 1.4))}

    def k_out(p, x, y):
        e = sine_in_out(p)
        return {"x": x, "y": y - 12 * e, "blur": 6 * e, "sc": 100, "a": 255 * e}

    def element(x, y, lay, shape, font=None, size=None, color=None, text="", tags="\\an7"):
        start_in = t0
        hold_end = dur - T_OUT
        Lx = []
        anim(Lx, start_in, T_IN, lambda p: k_in(p, x, y), tags, lay, font, size, color, text, shape)
        static(Lx, start_in + T_IN, hold_end, x, y, tags, lay, font, size, color, text, shape)
        anim(Lx, hold_end, T_OUT, lambda p: k_out(p, x, y), tags, lay, font, size, color, text, shape)
        if shape and atag != "alpha":
            for ent in Lx:
                ent["text"] = ent["text"].replace("\\alpha&H", "\\3a&H")
        return Lx

    L += element(ix, iy, 44, True, text="{\\p1}" + path, tags="\\an7" + itag)
    L += element(BX0 + 128, BAR_Y, 44, False, UI_FONT, 40, "#F4F4F2", label, tags="\\an4\\bord0\\shad0")
    if chip:
        cs = (chip_at or at + 0.7) - at
        cw = max(110, round(tw(chip, UI_FONT, 30)) + 64)
        cxr = BX0 + BAR_W - 22 - cw
        Lc = []
        for lay, base_t, atag, floor in ((44, "\\an7\\bord0\\shad0\\1c&H40352B&", "1a", 0x30),
                                         (44, "\\an7\\bord1.5\\shad0\\1a&HFF&\\3c&HFFFFFF&", "3a", 0xC0)):
            Lx = []
            anim(Lx, cs, T_IN, lambda p: {"x": cxr, "y": BAR_Y - 27 + 10 * (1 - expo_out(p)),
                                          "blur": 6 * (1 - expo_out(p)), "sc": 100, "a": 255 * (1 - min(1, p * 1.4))},
                 base_t, lay, text="{\\p1}" + rr(cw, 54, 16), shape=True)
            static(Lx, cs + T_IN, dur - T_OUT, cxr, BAR_Y - 27, base_t, lay, text="{\\p1}" + rr(cw, 54, 16), shape=True)
            anim(Lx, dur - T_OUT, T_OUT, lambda p: {"x": cxr, "y": BAR_Y - 27 - 10 * sine_in_out(p),
                                                     "blur": 6 * sine_in_out(p), "sc": 100, "a": 255 * sine_in_out(p)},
                 base_t, lay, text="{\\p1}" + rr(cw, 54, 16), shape=True)
            for ent in Lx:
                ent["text"] = _alpha_floor(ent["text"].replace("\\alpha&H", f"\\{atag}&H"), atag, floor)
            Lc += Lx
        L += Lc
        Lt = []
        anim(Lt, cs + 0.06, T_IN, lambda p: {"x": cxr + cw / 2, "y": BAR_Y + 10 * (1 - expo_out(p)),
                                              "blur": 5 * (1 - expo_out(p)), "sc": 100,
                                              "a": 255 * (1 - min(1, p * 1.4))},
             "\\an5\\bord0\\shad0", 45, UI_FONT, 30, "#C9D6E2", chip)
        static(Lt, cs + 0.06 + T_IN, dur - T_OUT, cxr + cw / 2, BAR_Y, "\\an5\\bord0\\shad0", 45, UI_FONT, 30,
               "#C9D6E2", chip)
        anim(Lt, dur - T_OUT, T_OUT, lambda p: {"x": cxr + cw / 2, "y": BAR_Y - 10 * sine_in_out(p),
                                                 "blur": 5 * sine_in_out(p), "sc": 100, "a": 255 * sine_in_out(p)},
             "\\an5\\bord0\\shad0", 45, UI_FONT, 30, "#C9D6E2", chip)
        L += Lt
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L)}


def counter_card(at, until, count_at, count_dur, to=100, suffix="%", y=1100, n_ticks=44):
    cw, ch = 780, 150
    x0, y0 = CX - cw // 2, y - ch // 2
    dur = until - at
    L = []
    IN, OUT, RISE = 0.85, 0.55, 40

    def card_k(p, entering):
        if entering:
            e = expo_out(p)
            return {"dy": RISE * (1 - e), "blur": 12 * (1 - e), "a": 1 - min(1, p * 1.4)}
        e = sine_in_out(p)
        return {"dy": -RISE * 0.5 * e, "blur": 12 * e, "a": e}

    def layer_set(lay, x, yy, base, text="", shape=True, font=None, size=None, color=None, floor=0, atag="alpha",
                  t_from=0.0):
        Lx = []
        anim(Lx, t_from, IN, lambda p: (lambda k: {"x": x, "y": yy + k["dy"], "blur": k["blur"], "sc": 100,
                                                    "a": 255 * k["a"]})(card_k(p, True)),
             base, lay, font, size, color, text, shape)
        static(Lx, t_from + IN, dur - OUT, x, yy, base, lay, font, size, color, text, shape)
        anim(Lx, dur - OUT, OUT, lambda p: (lambda k: {"x": x, "y": yy + k["dy"], "blur": k["blur"], "sc": 100,
                                                        "a": 255 * k["a"]})(card_k(p, False)),
             base, lay, font, size, color, text, shape)
        for ent in Lx:
            t = ent["text"]
            if atag != "alpha":
                t = t.replace("\\alpha&H", f"\\{atag}&H")
            if floor:
                t = _alpha_floor(t, atag, floor)
            ent["text"] = t
        return Lx

    L += layer_set(34, x0, y0, "\\an7\\bord0\\shad0\\1c&H1A140F&", "{\\p1}" + rr(cw, ch, 30), floor=0x50, atag="1a")
    L += layer_set(35, x0, y0, "\\an7\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&", "{\\p1}" + rr(cw, ch, 30), floor=0xD4,
                   atag="3a")
    # ticks: dim base row that rides with the card, then each tick glows on softly as the count passes it
    tx0, tx1 = x0 + 250, x0 + cw - 36
    gap = (tx1 - tx0) / n_ticks
    tk_w = max(4, gap * 0.48)
    t0 = count_at - at

    def inv(v):  # time fraction where quart_out reaches v
        return 1 - (1 - v) ** 0.25

    for i in range(n_ticks):
        xx = tx0 + i * gap
        lit = t0 + inv((i + 1) / n_ticks) * count_dur
        Lt = layer_set(36, xx, y - 40, "\\an7\\bord0\\shad0\\1c" + c(TICK), "{\\p1}" + rr(tk_w, 62, 2), floor=0xC8,
                       atag="1a")
        # glow-on overlay
        ms_on = 220
        Lg = []
        static(Lg, lit, dur - OUT, xx, y - 40, "\\an7\\bord0\\shad0\\1c" + c(TICK) + f"\\1a&HFF&\\t(0,{ms_on},\\1a&H00&)",
               37, text="{\\p1}" + rr(tk_w, 62, 2), shape=True, alpha=None)
        anim(Lg, dur - OUT, OUT, lambda p, xx=xx: {"x": xx, "y": y - 40 - RISE * 0.5 * sine_in_out(p),
                                                     "blur": 12 * sine_in_out(p), "sc": 100,
                                                     "a": 255 * sine_in_out(p)},
             "\\an7\\bord0\\shad0\\1c" + c(TICK), 37, text="{\\p1}" + rr(tk_w, 62, 2), shape=True)
        for ent in Lg:
            ent["text"] = ent["text"].replace("\\alpha&H00&\\t(0", "\\t(0") if False else ent["text"]
        L += Lt + Lg
    L += layer_set(36, tx0, y + 34, "\\an7\\bord0\\shad0\\1c" + c(TICK), "{\\p1}" + rr(tx1 - tx0, 3, 1), floor=0x40,
                   atag="1a")
    # number: counts with quart-out; the first value rides in with the card
    fps = 30
    nfr = int(round(count_dur * fps))
    vals = [round(quart_out((k + 1) / nfr) * to) for k in range(nfr)]
    nbase = "\\an4\\bord0\\shad0"
    first = layer_set(38, x0 + 44, y, nbase, "0" + suffix, shape=False, font="interdisplay-regular", size=78,
                      color="#F2F4F6")
    first = [e for e in first if e["start"] < t0 - 1e-6]
    for e in first:
        e["end"] = min(e["end"], round(t0, 4))
    L += first
    prev = t0
    for k, v in enumerate(vals):
        s1 = t0 + (k + 1) / fps if k < len(vals) - 1 else dur - OUT
        static(L, prev, s1, x0 + 44, y, nbase, 38, "interdisplay-regular", 78, "#F2F4F6", f"{v}{suffix}")
        prev = s1
    anim(L, dur - OUT, OUT, lambda p: {"x": x0 + 44, "y": y - RISE * 0.5 * sine_in_out(p), "blur": 12 * sine_in_out(p),
                                        "sc": 100, "a": 255 * sine_in_out(p)},
         nbase, 38, "interdisplay-regular", 78, "#F2F4F6", f"{to}{suffix}")
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L),
            "box": [x0 / W, y0 / H, (x0 + cw) / W, (y0 + ch) / H]}


def end_pill(at, until, label="edited by claude", y=1560):
    """Small frosted pill that floats up at the very end."""
    pw, ph = tw(label, UI_FONT, 40) + 130, 92
    x0, y0 = CX - pw / 2, y - ph / 2
    L, dur, IN, RISE = [], until - at, 0.9, 28

    def k(p, ox=0.0, oy=0.0):
        e = expo_out(p)
        return {"x": x0 + ox, "y": y0 + oy + RISE * (1 - e), "blur": 12 * (1 - e), "sc": 100,
                "a": 255 * (1 - min(1, p * 1.4))}

    pill = "{\\p1}" + rr(pw, ph, ph / 2)
    for lay, base, tag, floor in ((40, "\\an7\\bord0\\shad0\\1c&H0E0B09&", "1a", 0x58),
                                  (41, "\\an7\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&", "3a", 0xC8)):
        Lx = []
        anim(Lx, 0, IN, k, base, lay, text=pill, shape=True)
        static(Lx, IN, dur, x0, y0, base, lay, text=pill, shape=True)
        for e in Lx:
            e["text"] = _alpha_floor(e["text"].replace("\\alpha&H", f"\\{tag}&H"), tag, floor)
        L += Lx
    # line check-mark: animate the outline alpha only so the fill stays empty
    ck = "{\\p1}m 0 14 l 10 24 l 30 2 l 10 24"
    cbase = "\\an7\\bord3\\shad0\\1a&HFF&\\3c&HFFFFFF&"
    Lc = []
    anim(Lc, 0.12, IN, lambda p: k(p, 44, ph / 2 - 13), cbase, 42, text=ck, shape=True)
    static(Lc, 0.12 + IN, dur, x0 + 44, y0 + ph / 2 - 13, cbase, 42, text=ck, shape=True)
    for e in Lc:
        e["text"] = e["text"].replace("\\alpha&H", "\\3a&H")
    L += Lc
    focus_text(L, label, UI_FONT, 40, "#F4F4F2", x0 + 96, y, 0, dur, 44, 0, per_letter=False, exit_=False,
               rise_in=28, delay=0.18, shadow_alpha=0xFF)
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L)}


# ----------------------------------------------------------------------------- premium minimal UI kit
# One design language for every UI element: dark frosted glass + hairline border + white type,
# floating up out of soft focus (expo-out) and dissolving upward (sine). Lives in two quiet zones:
# a small top-left status pill and a lower "glass zone" that hands over from one element to the next.
ZONE_Y = 1460
UI_WHITE = "#F4F4F2"
GLASS_FILL = "\\an7\\bord0\\shad0\\1c&H0E0B09&"
GLASS_LINE = "\\an7\\bord2\\shad0\\1a&HFF&\\3c&HFFFFFF&"


def float_kf(x, y, rise, entering, blur=12):
    def f(p):
        if entering:
            e = expo_out(p)
            return {"x": x, "y": y + rise * (1 - e), "blur": blur * (1 - e), "sc": 100,
                    "a": 255 * (1 - min(1, p * 1.4))}
        e = sine_in_out(p)
        return {"x": x, "y": y - rise * 0.5 * e, "blur": blur * e, "sc": 100, "a": 255 * e}
    return f


def float_shape(L, t0, t1, x, y, base, lay, path, tag="alpha", floor=0, rise=28, IN=0.9, OUT=0.7, exit_=True):
    Lx = []
    txt = "{\\p1}" + path
    anim(Lx, t0, IN, float_kf(x, y, rise, True), base, lay, text=txt, shape=True)
    hold_end = t1 - (OUT if exit_ else 0)
    static(Lx, t0 + IN, hold_end, x, y, base, lay, text=txt, shape=True)
    if exit_:
        anim(Lx, hold_end, OUT, float_kf(x, y, rise, False), base, lay, text=txt, shape=True)
    for e in Lx:
        t = e["text"]
        if tag != "alpha":
            t = t.replace("\\alpha&H", f"\\{tag}&H")
        if floor:
            t = _alpha_floor(t, tag, floor)
        e["text"] = t
    L += Lx


def glass(L, t0, t1, x0, y0, w, h, r, lay, rise=28, IN=0.9, OUT=0.7, exit_=True, fill=0x58, line=0xC8):
    float_shape(L, t0, t1, x0, y0, GLASS_FILL, lay, rr(w, h, r), "1a", fill, rise, IN, OUT, exit_)
    float_shape(L, t0, t1, x0, y0, GLASS_LINE, lay + 1, rr(w, h, r), "3a", line, rise, IN, OUT, exit_)


def ui_text(L, t0, t1, text, x_left, y, lay, size=34, color=UI_WHITE, font=UI_FONT, exit_=True, rise=24):
    """Whole-word soft focus rise, no shadow (sits on glass)."""
    Lx = []
    focus_text(Lx, text, font, size, color, x_left, y, 0, t1 - t0, lay, 0, per_letter=False, exit_=exit_,
               rise_in=rise, rise_out=rise * 0.6, shadow_alpha=0xFF)
    for e in Lx:
        e["start"] = round(e["start"] + t0, 4)
        e["end"] = round(e["end"] + t0, 4)
    L += [e for e in Lx if e["color"] != SHADOW]


def circle(r):
    k = 0.5523 * r
    return (f"m 0 {-r} b {k} {-r} {r} {-k} {r} 0 b {r} {k} {k} {r} 0 {r} "
            f"b {-k} {r} {-r} {k} {-r} 0 b {-r} {-k} {-k} {-r} 0 {-r}")


# --- 1. status pill (top-left): breathing dot + running timecode with fixed-width digit slots
def timecode_pill(at, until, x0=56, y=172):
    L, dur = [], until - at
    size = 30
    dw = max(tw(d, UI_FONT, size) for d in "0123456789") + 1
    cw = tw(":", UI_FONT, size) + 6
    fmt = "00:00:00:00"
    slots, x = [], 0.0
    for ch in fmt:
        w_ = cw if ch == ":" else dw
        slots.append(x + w_ / 2)
        x += w_
    text_w = x
    ph = 58
    pw = 30 + 22 + text_w + 26
    glass(L, 0, dur, x0, y - ph / 2, pw, ph, ph / 2, 50, exit_=False, fill=0x50)
    # breathing dot
    dot = "\\an7\\bord0\\shad0\\1c&HF2F4F4&"
    float_shape(L, 0.1, dur, x0 + 30, y, dot, 52, circle(7), exit_=False)
    t = 1.0
    while t < dur:
        e1 = min(dur, t + 1.6)
        ms = int((e1 - t) * 1000)
        L.append({"start": round(t, 4), "end": round(e1, 4), "layer": 53, "shape": True,
                  "text": "{" + dot + f"\\pos({x0 + 30},{y})\\blur3\\alpha&HFF&"
                          f"\\t(0,{ms // 2},0.8,\\alpha&H60&\\fscx260\\fscy260)\\t({ms // 2},{ms},1.6,\\alpha&HFF&\\fscx320\\fscy320)\\p1}}"
                          + circle(7)})
        t = e1
    # digits: one line per slot per change; the first 12 frames fade in
    tx = x0 + 52
    fps = 30
    f0, f1 = int(math.ceil((at + 0.45) * fps)), int(round(until * fps))
    fade_frames = 14
    frames = []
    for f in range(f0, f1):
        T = f / fps
        a = int(round(255 * (1 - sine_in_out(min(1.0, (f - f0 + 1) / fade_frames)))))
        frames.append((T, f"00:00:{int(T):02d}:{f % fps:02d}", a))
    for i in range(len(fmt)):
        run_s, run_k = None, None
        for T, s_, a in frames + [(f1 / fps, None, None)]:
            key = (s_[i], a) if s_ else None
            if key != run_k:
                if run_k is not None:
                    L.append({"start": round(run_s - at, 4), "end": round(T - at, 4), "layer": 54, "font": UI_FONT,
                              "size": size, "color": UI_WHITE,
                              "text": "{" + f"\\an5\\bord0\\shad0\\pos({tx + slots[i]:.1f},{y})\\alpha&H{run_k[1]:02X}&"
                                      + "}" + run_k[0]})
                run_s, run_k = T, key
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L)}


# --- 2. "basics" chips: three small glass pills stacked on the left, staggered
def basics_chips(at, until, items=("cut", "trim", "captions"), x0=56, y_top=1030, gap=86):
    L, dur = [], until - at
    for i, label in enumerate(items):
        ph = 64
        pw = tw(label, UI_FONT, 32) + 70
        y = y_top + i * gap
        t0 = i * 0.13
        t1 = dur - (len(items) - 1 - i) * 0.07
        glass(L, t0, t1, x0, y - ph / 2, pw, ph, ph / 2, 30 + i * 4, rise=22, IN=0.8, OUT=0.55)
        float_shape(L, t0 + 0.08, t1, x0 + 30, y, "\\an7\\bord0\\shad0\\1c&HF2F4F4&", 32 + i * 4, circle(5),
                    rise=22, IN=0.8, OUT=0.55, floor=0x30)
        ui_text(L, t0 + 0.1, t1, label, x0 + 48, y, 33 + i * 4, size=32, rise=18)
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L)}


# --- 3. editing timeline: glass panel, three tracks of clips, playhead sweeps and lights each clip
def timeline_panel(at, until, y=ZONE_Y, sweep=(0.95, 1.9)):
    L, dur = [], until - at
    pw, ph = 860, 190
    x0, y0 = CX - pw / 2, y - ph / 2
    glass(L, 0, dur, x0, y0, pw, ph, 30, 20)
    ix0, iw = x0 + 36, pw - 72
    tracks = [  # (y offset, height, base alpha floor, lit floor, clips)
        (50, 30, 0xA8, 0x10, [(0.00, 0.21), (0.225, 0.17), (0.41, 0.31), (0.735, 0.265)]),
        (94, 22, 0xB8, 0x40, [(0.05, 0.15), (0.28, 0.22), (0.60, 0.18), (0.83, 0.12)]),
        (132, 14, 0xC8, 0x60, [(0.00, 0.47), (0.49, 0.51)]),
    ]
    s0, sdur = sweep

    def ph_x(p):
        return ix0 + iw * sine_in_out(p)

    k = 0
    for ti, (oy, h, floor, lit, clips) in enumerate(tracks):
        for (cs, cl) in clips:
            cx0, cwid = ix0 + iw * cs, iw * cl - 6
            t0 = 0.25 + k * 0.035
            k += 1
            base = "\\an7\\bord0\\shad0\\1c&HF2F4F4&"
            float_shape(L, t0, dur - 0.04 * (10 - k), cx0, y0 + oy, base, 22, rr(cwid, h, min(8, h / 2)),
                        "1a", floor, rise=16, IN=0.8, OUT=0.6)
            # light-up when the playhead reaches the clip start (inverse of the sine sweep)
            frac = max(0.0, min(1.0, cs))
            p_hit = math.acos(1 - 2 * frac) / math.pi
            hit = s0 + sdur * p_hit
            Lg = []
            end_hold = dur - 0.04 * (10 - k) - 0.6
            static(Lg, hit, end_hold, cx0, y0 + oy, base + f"\\1a&HFF&\\t(0,260,\\1a&H{lit:02X}&)", 23,
                   text="{\\p1}" + rr(cwid, h, min(8, h / 2)), shape=True, alpha=None)
            anim(Lg, end_hold, 0.6, float_kf(cx0, y0 + oy, 16, False), base, 23,
                 text="{\\p1}" + rr(cwid, h, min(8, h / 2)), shape=True)
            for e in Lg[1:]:
                e["text"] = _alpha_floor(e["text"].replace("\\alpha&H", "\\1a&H"), "1a", lit)
            L += Lg
    # playhead: hairline + knob, rides in with the panel, sweeps with sine ease, leaves with the panel
    head = "m -1.5 0 l 1.5 0 l 1.5 150 l -1.5 150"
    knob = circle(9)
    pbase = "\\an7\\bord0\\shad0\\1c&HFFFFFF&"
    for path, dy, lay in ((head, 24, 26), (knob, 22, 27)):
        Lp = []
        anim(Lp, 0.35, 0.6, float_kf(ix0, y0 + dy, 16, True), pbase, lay, text="{\\p1}" + path, shape=True)
        static(Lp, 0.95, s0, ix0, y0 + dy, pbase, lay, text="{\\p1}" + path, shape=True)
        anim(Lp, s0, sdur, lambda p, dy=dy: {"x": ph_x(p), "y": y0 + dy, "blur": 0, "sc": 100, "a": 0},
             pbase, lay, text="{\\p1}" + path, shape=True, pieces=24)
        static(Lp, s0 + sdur, dur - 0.7, ix0 + iw, y0 + dy, pbase, lay, text="{\\p1}" + path, shape=True)
        anim(Lp, dur - 0.7, 0.7, float_kf(ix0 + iw, y0 + dy, 16, False), pbase, lay, text="{\\p1}" + path,
             shape=True)
        L += Lp
    return {"type": "ass", "at": round(at, 3), "dur": round(dur, 3), "layers": fix_shape_text(L)}


# ----------------------------------------------------------------------------- timeline (original, uncut: 15.0 s)
ev = []

# overlapping hand-offs: the next word starts forming while the previous one dissolves
G = [  # (in, out, hero, kwargs)
    (0.15, 2.48, "editing", dict(lead_left="claude")),
    (2.22, 4.12, "lie", dict(lead_center="the biggest")),
    (3.86, 5.62, "basics", dict(lead_left="it only does")),
    (5.36, 7.30, "think", dict(lead_left="that's what you")),
    (7.04, 9.62, "this", dict(lead_left="then explain")),
    (9.36, 12.52, "entire", dict(lead_left="claude edited this")),
    (12.26, 14.20, "me", dict(lead_left="not")),
    (13.94, END, "claude", dict(exit_=False)),
]
for a, b, word, kw in G:
    ev.append(hero_group(a, b, word, **kw))
ev.append(front_text(6.08, 7.30, "right?", SERIF_FONT, 120, CREAM, 830, 700, shadow_alpha=0x70))
# premium minimal UI: top-left status pill + one lower glass zone that hands over element to element
ev.append(timecode_pill(0.45, END))
ev.append(basics_chips(4.12, 5.98))
ev.append(timeline_panel(7.05, 9.78))
ev.append(counter_card(9.60, 12.46, 10.50, 1.40, y=ZONE_Y))
ev.append(end_pill(14.25, END, y=ZONE_Y))

# camera: one slow continuous push, no cuts, no punches
ev.append({"type": "zoom", "style": "slow", "at": 0.0, "dur": 15.6, "amount": ZOOM_END})

# gentle ASMR sound: airy swishes alternate so no two hand-offs sound identical
for i, (a, b, word, kw) in enumerate(G):
    ev.append({"type": "sfx", "name": "asmr-swish" if i % 2 == 0 else "asmr-swish-soft", "at": round(a + 0.04, 3),
               "volume": 0.55 if i % 2 == 0 else 0.6})
ev.append({"type": "sfx", "name": "asmr-swish-soft", "at": 6.10, "volume": 0.4})
ev.append({"type": "sfx", "name": "asmr-pop", "at": 0.50, "volume": 0.3})
for i in range(3):
    ev.append({"type": "sfx", "name": "asmr-tap", "at": round(4.16 + i * 0.13, 3), "volume": 0.32})
ev.append({"type": "sfx", "name": "asmr-pop", "at": 7.12, "volume": 0.35})
ev.append({"type": "sfx", "name": "asmr-swell", "at": 7.90, "volume": 0.3})
ev.append({"type": "sfx", "name": "asmr-pop", "at": 9.66, "volume": 0.4})
ev.append({"type": "sfx", "name": "asmr-roll", "at": 10.50, "volume": 0.65})
ev.append({"type": "sfx", "name": "asmr-thump", "at": 14.00, "volume": 0.4})
ev.append({"type": "sfx", "name": "asmr-tap", "at": 14.36, "volume": 0.45})

plan = {
    "format": "9:16",
    "reframe": {"mode": "crop", "x": 0.5, "y": 0.5},
    "look": "none",
    "cuts": {"remove_pauses": False, "trim_ends": False},
    "captions": {"enabled": False},
    "audio": {"denoise": False, "loudness": -14},
    "auto_sfx": False,
    "events": ev,
    "output": {"name": "rooftop-claude-edit-v5"},
}
out = os.path.join(WS, ".vibe", "jobs", JOB, "edit.json")
json.dump(plan, open(out, "w"), indent=0)
print("wrote", out, "events:", len(ev), "ass lines:", sum(len(e.get("layers", [])) for e in ev))
