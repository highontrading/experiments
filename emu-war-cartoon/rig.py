"""Jointed cut-out rigs + snappy spring keyframes."""
import numpy as np
from ink import g, f1


# ----------------------------------------------------------------- springs
def spring(x, k=11.0, w=19.0):
    """0 -> 1 with a punchy overshoot; x = seconds since the key."""
    if x <= 0:
        return 0.0
    return float(1 - np.exp(-k * x) * np.cos(w * x))


def ease(p):
    p = min(1, max(0, p))
    return p * p * (3 - 2 * p)


def ease_out(p):
    p = min(1, max(0, p))
    return 1 - (1 - p) ** 3


def lerp(a, b, p):
    return a + (b - a) * p


class Track:
    """Keyframed scalar. Each key snaps to its value with spring overshoot."""

    def __init__(self, keys, mode="spring", k=11.0, w=19.0):
        self.keys = sorted(keys, key=lambda kv: kv[0])
        self.mode, self.k, self.w = mode, k, w

    def __call__(self, t):
        ks = self.keys
        if t <= ks[0][0] or len(ks) == 1:
            return ks[0][1]
        i = max(j for j, (tk, _) in enumerate(ks) if tk <= t)
        tk, v1 = ks[i]
        tp, _ = ks[i - 1] if i > 0 else ks[0]
        v0 = self(tk - 1e-6) if i > 0 else v1
        if self.mode == "spring":
            p = spring(t - tk, self.k, self.w)
        else:  # smooth tween to the next key
            if i + 1 < len(ks):
                return lerp(v1, ks[i + 1][1], ease((t - tk) / (ks[i + 1][0] - tk)))
            return v1
        return lerp(v0, v1, p)


def pose_track(keys, **kw):
    """keys: [(t, {param: value})] -> callable(t) -> dict (params carry forward)."""
    params = {}
    for t, d in keys:
        for p, v in d.items():
            if isinstance(v, str):
                continue
            params.setdefault(p, []).append((t, v))
    tracks = {p: Track(v, **kw) for p, v in params.items()}
    strs = {}
    for t, d in keys:
        for p, v in d.items():
            if isinstance(v, str):
                strs.setdefault(p, []).append((t, v))

    def at(t):
        out = {p: tr(t) for p, tr in tracks.items()}
        for p, lst in strs.items():
            cur = lst[0][1]
            since = 99
            for tk, v in lst:
                if tk <= t:
                    cur = v
                    since = t - tk
            out[p] = cur
            out[p + "_since"] = since
        return out
    return at


# ----------------------------------------------------------------- rigs
class Part:
    def __init__(self, name, draw, children=None):
        """draw: dict variant->svg, or a single svg string.
        children: list of (Part, (ax, ay), behind_bool)."""
        self.name = name
        self.draw = draw if isinstance(draw, dict) else {"_": draw}
        self.children = children or []

    def render(self, pose, variants):
        own = self.draw.get(variants.get(self.name, "_"), self.draw.get("_", next(iter(self.draw.values()))))
        back, front = [], []
        for ch, (ax, ay), behind in self.children:
            a = pose.get(ch.name, 0.0)
            s = pose.get(ch.name + "_s", 1.0)
            sy = pose.get(ch.name + "_sy", s)
            dx = pose.get(ch.name + "_dx", 0.0)
            dy = pose.get(ch.name + "_dy", 0.0)
            svg = ch.render(pose, variants)
            item = g(svg, ax + dx, ay + dy, a, s, sy)
            (back if behind else front).append(item)
        return "".join(back) + own + "".join(front)


def place(svg, x, y, s=1.0, rot=0.0, flip=False, sy=None):
    sy = s if sy is None else sy
    return g(svg, x, y, rot, -s if flip else s, sy)
