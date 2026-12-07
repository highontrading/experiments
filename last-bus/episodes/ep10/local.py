"""Night 10 helpers (shared shapes with night 8): the bell that rings by itself, the full bus."""
import numpy as np
from shotlib import R
from cine import POSE
import set_insert as INS


def shaky(pose="wheel", amp=18.0, dur=14.0, rate=12, seed=8, grow=0.0):
    """pose keyframes that jitter both hand targets (drawn on twelves, so it reads as a tremor).
    grow: extra amplitude per second (the shaking gets worse)."""
    rng = np.random.default_rng(seed)
    base = POSE[pose]
    out = []
    for i in range(int(dur * rate)):
        a = amp + grow * i / rate
        p = {}
        for arm, d in base.items():
            d = dict(d)
            tx, ty = d["t"]
            d["t"] = (tx + rng.uniform(-a, a), ty + rng.uniform(-a, a))
            if "ang" in d:
                d["ang"] = d["ang"] + rng.uniform(-a, a) * 0.25
            p[arm] = d
        out.append((R(i / rate), p))
    return out


def jitter(pos, amp=3.0, dur=14.0, rate=12, seed=9):
    """position keyframes: a small whole-body tremor"""
    rng = np.random.default_rng(seed)
    x, y = pos
    return [(R(i / rate), (x + rng.uniform(-amp, amp), y + rng.uniform(-amp, amp))) for i in range(int(dur * rate))]


def swinging_bell(t, lt):
    """the brass bell swinging on its rope with nobody pulling it: two strokes (ting, ting), then settling"""
    a = 0.0
    for t0 in (0.15, 0.75):
        u = lt - t0
        if u > 0:
            a += 16 * np.exp(-u * 2.2) * np.sin(u * 2 * np.pi * 2.2)
    return f'<g transform="rotate({a:.2f} 540 0)">{INS.bell({})}</g>'


FULL = [("sakhu", -1, 2, 0.25, "fear"), ("masterji", 1, 2, 0.7, "fear"), ("soldier", -1, 3, 0.75, "fear"),
        ("bride", 1, 3, 0.3, "fear"), ("groom", 1, 3, 0.8, "fear"), ("drummer", -1, 4, 0.4, "fear"),
        ("photographer", 1, 4, 0.6, "fear"), ("sakhu", -1, 6, 0.5, "fear"), ("masterji", 1, 5, 0.5, "fear"),
        ("soldier", -1, 5, 0.6, "fear"), ("drummer", 1, 6, 0.5, "fear"), ("photographer", -1, 7, 0.5, "fear")]


def tumbler(t, anchors):
    """extra=tumbler: a steel tea tumbler held between both hands (tea pose)"""
    a, b = anchors.get("arm_n"), anchors.get("arm_f")
    if a is None:
        return ""
    x, y = a["wrist"]
    if b is not None:
        x, y = x * 0.75 + b["wrist"][0] * 0.25, y * 0.75 + b["wrist"][1] * 0.25
    s = max(np.linalg.norm(np.subtract(anchors["eyes"], anchors["face"])) / 90.0, 0.2)
    w, h = 46 * s, 90 * s
    top, bot = y - h * 0.7, y + h * 0.3
    return (f'<path d="M{x - w:.1f},{top:.1f} L{x + w:.1f},{top:.1f} L{x + w * 0.8:.1f},{bot:.1f} L{x - w * 0.8:.1f},{bot:.1f}Z" '
            f'fill="#A8AEB0" stroke="#1E1510" stroke-width="{3 * s:.1f}"/>'
            f'<ellipse cx="{x:.1f}" cy="{top:.1f}" rx="{w:.1f}" ry="{w * 0.28:.1f}" fill="#6A4A2A" stroke="#1E1510" stroke-width="{2.5 * s:.1f}"/>'
            f'<path d="M{x - w * 0.6:.1f},{top + 6 * s:.1f} L{x - w * 0.5:.1f},{bot - 6 * s:.1f}" stroke="#E8ECEC" stroke-opacity="0.6" stroke-width="{6 * s:.1f}"/>')


def press_photo(t, lt):
    """screen overlay: the 1979 press photograph look (halftone dot screen, paper edge) over a sepia shot"""
    pat = ('<pattern id="ht10" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
           '<circle cx="5" cy="5" r="2.3" fill="#000" fill-opacity="0.32"/></pattern>')
    return (f'<defs>{pat}</defs><rect x="0" y="0" width="1080" height="1920" fill="url(#ht10)"/>'
            '<rect x="14" y="14" width="1052" height="1892" fill="none" stroke="#1E1510" stroke-width="10"/>'
            '<rect x="0" y="0" width="1080" height="1920" fill="none" stroke="#DCD2B6" stroke-width="28"/>')
