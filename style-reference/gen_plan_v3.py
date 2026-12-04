"""v3 edit plan: 'soft focus-rise' motion language, uncut timeline, ASMR sound design.

Run:  python3 -I gen_plan_v3.py <engine_scripts_dir> <workspace> <job>
"""
import json
import math
import os
import sys

ENG, WS, JOB = sys.argv[1], sys.argv[2], sys.argv[3]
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
SHADOW = "#06121F"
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
def anim(L, start, dur, keys_fn, base_tags, lay, font=None, size=None, color="#FFFFFF", text="", shape=False):
    """keys_fn(p) -> dict(x, y, blur, sc, a) ; emits PIECES contiguous lines with \\move + \\t between keyframes."""
    ks = [keys_fn(k / PIECES) for k in range(PIECES + 1)]
    for k in range(PIECES):
        a, b = ks[k], ks[k + 1]
        s0 = start + dur * k / PIECES
        s1 = start + dur * (k + 1) / PIECES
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
IN_DUR, IN_STAG = 0.80, 0.045     # per letter
OUT_DUR, OUT_STAG = 0.60, 0.030
RISE_IN, RISE_OUT = 46, 34


def focus_text(L, text, font, size, color, x_left, y, t_in, t_out, layer, fsp=0, per_letter=True, enter=True,
               exit_=True, rise_in=RISE_IN, rise_out=RISE_OUT, shadow_alpha=0x9A, delay=0.0):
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
        sbase = base + "\\blur14"
        if enter:
            def skin(p, ux=ux):
                e = expo_out(p)
                return {"x": ux, "y": y + rise_in * (1 - e), "blur": 14 + 14 * (1 - e), "sc": 100 - 6 * (1 - e),
                        "a": shadow_alpha + (255 - shadow_alpha) * (1 - min(1, p * 1.4))}
            anim(L, a_in, IN_DUR, skin, base, layer - 1, font, size, SHADOW, ch)
        static(L, h_a if enter else t_in, b_out, ux, y, sbase, layer - 1, font, size, SHADOW, ch, alpha=shadow_alpha)
        if exit_:
            def skout(p, ux=ux):
                e = sine_in_out(p)
                return {"x": ux, "y": y - rise_out * e, "blur": 14 + 14 * e, "sc": 100 + 3 * e,
                        "a": shadow_alpha + (255 - shadow_alpha) * min(1, e * 1.3)}
            anim(L, b_out, OUT_DUR, skout, base, layer - 1, font, size, SHADOW, ch)


def hero_group(at, until, hero, lead_left="", lead_center="", size=None, y=452, exit_=True):
    n = len(hero)
    size = size or (300 if n <= 3 else 270 if n <= 5 else 240 if n <= 6 else 215)
    w = tw(hero, HERO_FONT, size, FSP_HERO)
    x0 = CX - w / 2
    L = []
    rel_out = until - at
    focus_text(L, hero, HERO_FONT, size, BLUE, x0, y, 0, rel_out, 10, FSP_HERO, exit_=exit_)
    ly = y - cap(HERO_FONT, size) * 0.62 - 44
    if lead_left:
        focus_text(L, lead_left, LEAD_FONT, 66, WHITE, x0 + 6, ly, 0, rel_out, 13, 0, per_letter=False,
                   exit_=exit_, rise_in=22, rise_out=18, delay=0.14)
    if lead_center:
        lw = tw(lead_center, LEAD_FONT, 66)
        focus_text(L, lead_center, LEAD_FONT, 66, WHITE, CX - lw / 2, ly, 0, rel_out, 13, 0, per_letter=False,
                   exit_=exit_, rise_in=22, rise_out=18, delay=0.14)
    c_ = cap(HERO_FONT, size)
    box = [round(x0 / W, 3), round((ly - 40) / H, 3), round((x0 + w) / W, 3), round((y + c_ * 0.42) / H, 3)]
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
        Lt = layer_set(36, xx, y - 40, "\\an7\\bord0\\shad0\\1c" + c(BLUE), "{\\p1}" + rr(tk_w, 62, 2), floor=0xC8,
                       atag="1a")
        # glow-on overlay
        ms_on = 220
        Lg = []
        static(Lg, lit, dur - OUT, xx, y - 40, "\\an7\\bord0\\shad0\\1c" + c(BLUE) + f"\\1a&HFF&\\t(0,{ms_on},\\1a&H00&)",
               37, text="{\\p1}" + rr(tk_w, 62, 2), shape=True, alpha=None)
        anim(Lg, dur - OUT, OUT, lambda p, xx=xx: {"x": xx, "y": y - 40 - RISE * 0.5 * sine_in_out(p),
                                                     "blur": 12 * sine_in_out(p), "sc": 100,
                                                     "a": 255 * sine_in_out(p)},
             "\\an7\\bord0\\shad0\\1c" + c(BLUE), 37, text="{\\p1}" + rr(tk_w, 62, 2), shape=True)
        for ent in Lg:
            ent["text"] = ent["text"].replace("\\alpha&H00&\\t(0", "\\t(0") if False else ent["text"]
        L += Lt + Lg
    L += layer_set(36, tx0, y + 34, "\\an7\\bord0\\shad0\\1c" + c(BLUE), "{\\p1}" + rr(tx1 - tx0, 3, 1), floor=0x40,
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


def sky_grad(at, until):
    return {"type": "ass", "at": at, "dur": round(until - at, 3), "behind": True, "layers": [
        {"start": 0, "end": until - at, "layer": 2, "shape": True,
         "text": "{\\an7\\pos(0,0)\\bord0\\shad0\\1c&H2A1608&\\alpha&HFF&\\t(0,900,\\alpha&H6A&)\\blur150\\p1}"
                 "m -300 -400 l 1380 -400 1380 760 -300 760"}]}


# ----------------------------------------------------------------------------- timeline (original, uncut: 15.0 s)
END = 15.0
ev = [sky_grad(0, END)]

# overlapping hand-offs: the next word starts forming while the previous one dissolves
G = [  # (in, out, hero, kwargs)
    (0.15, 2.48, "editing", dict(lead_left="claude")),
    (2.22, 4.12, "lie", dict(lead_center="the biggest")),
    (3.86, 5.62, "basics", dict(lead_left="it only does")),
    (5.36, 7.30, "think", dict(lead_left="that's what you")),
    (7.04, 9.62, "this", dict(lead_left="then explain")),
    (9.36, 12.52, "entire", dict(lead_left="claude edited this", y=440)),
    (12.26, 14.20, "me", dict(lead_left="not", size=340, y=432)),
    (13.94, END, "claude", dict(size=250, y=436, exit_=False)),
]
for a, b, word, kw in G:
    ev.append(hero_group(a, b, word, **kw))
ev.append(front_text(6.08, 7.30, "right?", SERIF_FONT, 130, CREAM, 800, 690))
ev.append(counter_card(9.60, 12.46, 10.50, 1.40))
ev.append(front_text(11.20, 12.52, "video", HERO_FONT, 170, "#2F86E6", CX, 1330, shadow_alpha=0x50))

# glass topic bar: one continuous bar, labels crossfade inside it
ev.append(bar_shell(0.40, END))
TOP = [(0.40, 3.96, "sparkle", "claude editing", "biggest lie?", 2.75),
       (3.96, 5.46, "grid", "only basics?", None, None),
       (5.46, 7.14, "person", "what you think", None, None),
       (7.14, 9.46, "play", "explain this", None, None),
       (9.46, 12.36, "check", "edited by claude", "100%", 11.92),
       (12.36, END, "sparkle", "not me · claude", "✓ done", 14.40)]
for i, (a, b, ic, lab, chip, chip_at) in enumerate(TOP):
    # each label fades out over the first part of the next one's fade-in (soft crossfade)
    ev.append(topic(a, min(END, b + (0.25 if i < len(TOP) - 1 else 0)), ic, lab, chip, chip_at, first=(i == 0)))

# camera: soft opening drift-back, then one slow continuous push
ev.append({"type": "zoom", "style": "pull", "at": 0.0, "dur": 1.6, "amount": 1.08})
ev.append({"type": "zoom", "style": "slow", "at": 1.6, "dur": 14.0, "amount": 1.05})

# ASMR sound design (close-mic, soft, textured)
for a, b, word, kw in G:
    ev.append({"type": "sfx", "name": "asmr-swish", "at": round(a + 0.02, 3), "volume": 0.75})
ev.append({"type": "sfx", "name": "asmr-swish-soft", "at": 6.10, "volume": 0.55})
ev.append({"type": "sfx", "name": "asmr-swish-soft", "at": 11.22, "volume": 0.55})
ev.append({"type": "sfx", "name": "asmr-pop", "at": 0.45, "volume": 0.55})
for a, b, ic, lab, chip, chip_at in TOP[1:]:
    ev.append({"type": "sfx", "name": "asmr-tap", "at": round(a + 0.05, 3), "volume": 0.55})
for a, b, ic, lab, chip, chip_at in TOP:
    if chip_at:
        ev.append({"type": "sfx", "name": "asmr-pop", "at": round(chip_at + 0.02, 3), "volume": 0.45})
ev.append({"type": "sfx", "name": "asmr-pop", "at": 9.64, "volume": 0.6})
ev.append({"type": "sfx", "name": "asmr-roll", "at": 10.50, "volume": 0.85})
ev.append({"type": "sfx", "name": "asmr-swell", "at": 8.10, "volume": 0.6})
ev.append({"type": "sfx", "name": "asmr-thump", "at": 14.10, "volume": 0.6})

plan = {
    "format": "9:16",
    "reframe": {"mode": "crop", "x": 0.5, "y": 0.5},
    "look": {"filter": "eq=contrast=1.10:brightness=-0.04:saturation=0.80:gamma=0.94,"
                       "colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=-0.03:bm=0.04:rh=-0.03:bh=0.03"},
    "cuts": {"remove_pauses": False, "trim_ends": False},
    "captions": {"enabled": False},
    "audio": {"denoise": False, "loudness": -14},
    "auto_sfx": False,
    "events": ev,
    "output": {"name": "rooftop-claude-edit-v3"},
}
out = os.path.join(WS, ".vibe", "jobs", JOB, "edit.json")
json.dump(plan, open(out, "w"), indent=0)
print("wrote", out, "events:", len(ev), "ass lines:", sum(len(e.get("layers", [])) for e in ev))
