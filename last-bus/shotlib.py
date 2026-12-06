"""Authoring API for episode shot lists (episodes/epNN/shots.py).

    from shotlib import *
    SHOTS = [
        shot("open_cab", at="I was told", set="cab", st=dict(clock="11:40"),
             cam=move((1.25, 520, 820), (1.32, 500, 800)),
             cast=[actor("kishan", "c1", (486, 790), 0.80, +1, ex="tired", pose=POSE["kishan_cord"]),
                   actor("tukaram", "c2", (850, 1110), 0.72, +1, ex=[(0, "stern"), ("Don't", "warning")],
                         talk=[("Don't", "said Tukaram")])],
             trans="dip"),
        ...
    ]

Times anywhere (at=, keyframes, talk spans) may be: a float (seconds on the final timeline), a narration phrase
("Her seat was empty."), a (phrase, n) tuple for the n-th occurrence, or (phrase, +offset_seconds) via T(phrase, off).
Keyframe lists [(time, value), ...] hold the value from that time on. Shot-relative times: use R(seconds).
"""
import numpy as np
import epi as TL
from cast import figure
import sets as SETS
import passengers  # registers the 1979 passengers, Shinde, Dattu, Bhosle, young Tukaram

FPS = TL.FPS


class R(float):
    """a time relative to the shot start"""


def T(phrase, off=0.0, n=1):
    return ("__T", phrase, off, n)


def when(x, start=0.0):
    if x is None:
        return start
    if isinstance(x, R):
        return start + float(x)
    if isinstance(x, (int, float)):
        return float(x)
    if isinstance(x, tuple) and x and x[0] == "__T":
        return TL.at(x[1], x[3]) + x[2]
    if isinstance(x, tuple):
        return TL.at(x[0], x[1])
    if isinstance(x, str):
        if x.startswith("end:"):
            return TL.end(x[4:])
        return TL.at(x)
    raise ValueError(x)


class glide(list):
    """keyframes that interpolate (eased) instead of stepping: glide([(t0, (x, y)), (t1, (x, y))])"""


def key(v, t, start=0.0):
    """keyframed value at absolute time t: v is a plain value or a list [(time, value), ...] (step) / glide([...])."""
    if not (isinstance(v, list) and v and all(isinstance(e, tuple) and len(e) == 2 for e in v)):
        return v
    ts = [when(tt, start) for tt, _ in v]
    if isinstance(v, glide):
        if t <= ts[0]:
            return v[0][1]
        for k in range(len(v) - 1):
            if ts[k] <= t < ts[k + 1]:
                u = ease((t - ts[k]) / max(ts[k + 1] - ts[k], 1e-6))
                a, b = np.asarray(v[k][1], float), np.asarray(v[k + 1][1], float)
                r = a + (b - a) * u
                return tuple(r) if r.ndim else float(r)
        return v[-1][1]
    cur = v[0][1]
    for tt, val in zip(ts, (e[1] for e in v)):
        if t >= tt - 1e-6:
            cur = val
    return cur


def ease(u):
    u = min(max(u, 0.0), 1.0)
    return u * u * (3 - 2 * u)


def move(a, b=None, curve="ease"):
    """camera from a=(zoom, cx, cy) to b over the shot (cx, cy in design px, 1080x1920)."""
    b = b or a

    def cam(u):
        e = ease(u) if curve == "ease" else u
        return tuple(a[i] + (b[i] - a[i]) * e for i in range(3))
    return cam


def hold(a):
    return move(a, a)


# --------------------------------------------------------------------------- actors
class actor:
    """one character in a set slot ("c1", "c2", "c3"). ex/pose/head_rot/pos may be keyframe lists.
    talk: [(start, end), ...] spans where the mouth moves (dialogue).  blink: seconds between blinks (0 = never).
    breathe: amplitude (design px at s=1)."""

    def __init__(self, name, slot, pos, s, facing, ex="neutral", pose=None, talk=(), blink=3.3, breathe=3.0,
                 head_rot=0.0, torso_rot=0.0, head_off=(0, 0), show=None, extra=None, wet=None):
        self.name, self.slot, self.pos, self.s, self.facing = name, slot, pos, s, facing
        self.ex, self.pose, self.talk, self.blink, self.breathe = ex, pose, list(talk), blink, breathe
        self.head_rot, self.torso_rot, self.head_off, self.show, self.extra = head_rot, torso_rot, head_off, show, extra

    def at_time(self, t, start, spec):
        if self.show is not None and not key(self.show, t, start):
            return {}
        pos = key(self.pos, t, start)
        x, y = pos
        seed = hash(self.name) % 97
        y += self.breathe * self.s * np.round(np.sin(2 * np.pi * 0.23 * t + seed) * 2) / 2
        L = SETS.L_for(spec, (x, y))
        ex = key(self.ex, t, start)
        e = dict(ex) if isinstance(ex, dict) else __import__("face").expr(ex)
        if self.blink and e.get("open", 1) > 0.2:
            ph = (t + seed * 0.37) % self.blink
            if ph < 0.12:
                e["open"] = 0.05
        for a, b in self.talk:
            ta, tb = when(a, start), (TL.end(b) if isinstance(b, str) else when(b, start))
            if ta <= t <= tb:
                k = int(t * 9 + seed) % 4
                e["mouth"] = ["a", "o", "e", "closed"][k]
                e["amt"] = 0.65
        pose = key(self.pose, t, start)
        if isinstance(pose, str):
            from cine import POSE
            pose = POSE[pose]
        fig = figure(self.name, e, x, y, self.s, self.facing, L, pose=pose,
                     torso_rot=key(self.torso_rot, t, start), head_rot=key(self.head_rot, t, start),
                     head_off=self.head_off)
        out = {self.slot: fig["char"], self.slot + "f": fig["far"], self.slot + "h": fig["hands"]}
        if self.extra:
            out[self.slot + "h"] += self.extra(t, fig["anchors"])
        return out


# --------------------------------------------------------------------------- shots
def shot(name, at=None, set="cab", st=None, cam=None, cast=(), fx=None, trans="cut", flicker=None, story=None,
         grade=None, slot_pos=None, overlay=None):
    """fx(t, lt) -> svg for the free dynamic 'fx' slot (lit like a prop).
    overlay(t, lt) -> svg drawn in SCREEN space after the camera and before the film finish (rain streaks, flashes).
    story(t, lt) -> (dx, dy, gain) for the story-shadow mask. flicker(t) -> key light multiplier.
    grade: None | "sepia" (1979 memory) | "cold"."""
    cast = list(cast)
    if slot_pos is None:
        slot_pos = {}
        for a in cast:
            p = a.pos if not isinstance(a.pos, list) else a.pos[0][1]
            p = (float(p[0]), float(p[1]))
            slot_pos[a.slot] = p
    return dict(name=name, at=at, set=set, st=dict(st or {}), cam=cam or hold((1.0, 540, 960)), cast=cast, fx=fx,
                trans=trans, flicker=flicker, story=story, grade=grade, slot_pos=slot_pos, overlay=overlay)


def resolve(shots):
    """fill start/end: first shot starts at VO_OFFSET (after the opening card), last ends at T_TITLE."""
    for i, s in enumerate(shots):
        s["start"] = TL.VO_OFFSET if i == 0 else when(s["at"])
    for i, s in enumerate(shots):
        s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else TL.T_TITLE
        if s["end"] <= s["start"] + 0.2:
            raise ValueError(f"shot {s['name']} is {s['end'] - s['start']:.2f}s long")
    return shots


def flicker_bulb(t, amt=0.05, seed=3):
    """old bus bulb: small irregular flicker"""
    return 1.0 + amt * (np.sin(t * 13.1 + seed) * 0.5 + np.sin(t * 31.7) * 0.3 + np.sin(t * 5.3) * 0.2)


def rain_overlay(density=1.0, seed=0, angle=0.12, alpha=0.15, region=None):
    """screen-space rain streaks (lighten), redrawn 12x per second"""
    def ov(t, lt):
        rng = np.random.default_rng(seed + int(t * 12))
        n = int(160 * density)
        x0, y0, x1, y1 = region or (0, 0, 1080, 1920)
        parts = []
        for _ in range(n):
            x = rng.uniform(x0, x1)
            y = rng.uniform(y0, y1)
            ln = rng.uniform(40, 110)
            parts.append(f"M{x:.0f},{y:.0f} l{ln * angle:.0f},{ln:.0f}")
        return (f'<path d="{" ".join(parts)}" stroke="#C8D6DC" stroke-opacity="{alpha}" stroke-width="2.2" '
                f'stroke-linecap="round" fill="none"/>')
    return ov
