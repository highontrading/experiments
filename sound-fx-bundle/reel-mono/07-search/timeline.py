"""SEARCH: type what the edit needs, arrow through the results, hear them. Counts come from the real library."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from mono import HIDE, S, reel  # noqa: E402

import json

LIB = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "dist", "SOUND FX", "sounds.json")))["sounds"]


def search(q):   # the same match the Sound Library page uses: name, description, tags, pack
    hay = lambda s: f"{s['name']} {s['desc']} {' '.join(s['tags'])} {s['pack_title']}".lower()  # noqa: E731
    return [s for s in LIB if q in hay(s)]


# (query, typing sound, the five rows shown, the rows played)
QUERIES = [
    ("whoosh", "typing-laptop-typing", ["whoosh-air-whoosh-01", "whoosh-reverse-whoosh-01", "whoosh-spin-whoosh", "whoosh-deep-sub-whoosh-01", "pro-silk-whoosh-pro-01"], [(0, 0, 1.1), (2, 1, 1.3), (3, 0, 1.3)]),
    ("boom", "typing-typing-short", ["impact-cinematic-boom-01", "impact-cinematic-boom-02", "impact-cinematic-boom-03"], [(0, -2, 1.7), (2, -2, 1.7)]),
    ("coin", "typing-typing-short", ["reward-coin-01", "reward-coin-03", "reward-coin-shower", "reward-cash-register", "reward-jackpot"], [(0, -4, 0.8), (2, -3, 1.3), (3, -1, 1.4)]),
    ("glitch", "typing-typing-short", ["glitch-glitch-burst-01", "glitch-data-stutter-02", "glitch-static-burst-01", "glitch-hologram-on", "glitch-power-up"], [(0, -7, 0.7), (1, -7, 0.8), (3, -5, 1.5)]),
    ("magic", "typing-typing-short", ["magic-magic-reveal-01", "magic-wand-swish-01", "magic-sparkle-01", "magic-spell-cast", "magic-bell-tree"], [(1, -3, 1.2), (3, -4, 1.6)]),
    ("notification", "typing-laptop-typing", ["ui-notification-01", "ui-notification-02", "saas-notification-01", "saas-notification-02"], [(0, -3, 0.95), (2, -1, 1.1)]),
]
EVENTS, VIEW, t = [], [], 0.25
for i, (q, typ, rows, plays) in enumerate(QUERIES):
    hits = [s["id"] for s in search(q)]
    assert all(r in hits for r in rows), (q, [r for r in rows if r not in hits])
    tl = 1.3 if typ == "typing-laptop-typing" else 0.95
    v = {"q": q, "count": len(hits), "rows": [[r, next(s["name"] for s in LIB if s["id"] == r), next(s["seconds"] for s in LIB if s["id"] == r)] for r in rows], "t0": t, "type": f"ty{i}", "typeEnd": t + tl}
    EVENTS.append((t, typ, 0, f"ty{i}", S, {"max_len": tl + 0.1, "hide_label": True}))
    t += tl + 0.08
    v["res"] = t
    EVENTS.append((t, "pro-data-cascade", -9, f"cas{i}", S, {"max_len": 0.6, "hide_label": True}))
    t += 0.55
    cur, v["plays"] = 0, []
    for j, (row, gain, ml) in enumerate(plays):
        for s in range(cur, row):
            EVENTS.append((t, "saas-haptic-tick-01", -2, f"d{i}{j}{s}", S, HIDE))
            v["plays"].append([round(t, 3), s + 1, None])
            t += 0.13
        EVENTS.append((t + 0.04, rows[row], gain, f"pl{i}{j}", S, {"max_len": ml}))
        v["plays"].append([round(t, 3), row, f"pl{i}{j}"])
        cur = row
        t += ml + 0.1
    v["end"] = t
    if i < len(QUERIES) - 1:
        EVENTS.append((t, "typing-backspace-burst", -5, f"bk{i}", S, {"max_len": 0.35, "hide_label": True}))
        t += 0.42
    VIEW.append(v)
print("search ends at", round(t, 2))

if __name__ == "__main__":
    reel(__file__, "TYPE IT. HEAR IT", EVENTS, "saas-logo-bloom", bar="name", queries=VIEW)
