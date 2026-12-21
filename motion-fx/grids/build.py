"""The ten 2x2 videos as short cue sheets -> grids/01.json ... 10.json (tools/grid.js renders them).

Every tile: five in-scene beats and one full-frame beat, back to back over 25 s. The footage restarts under the full-frame beat.
P = two beats, full-frame, three beats.   Q = three beats, full-frame, two beats.
"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
L, K = "light", "dark"
# full-frame window, restart time of the footage, per pattern
PAT = {"P1": (2, 9.0, 13.0, 12.2), "P2": (2, 9.8, 13.8, 12.7), "Q1": (3, 11.4, 15.4, 12.4), "Q2": (3, 12.1, 16.0, 12.9)}


def look(clip, wall=None, flip=0, zoom=1.0, mix=.94):
    d = {"clip": clip}
    if wall: d["wall"] = "#" + wall; d["mix"] = mix
    if flip: d["flip"] = True
    if zoom != 1: d["zoom"] = zoom
    return d


V = {}
exec(open(os.path.join(D, "sheets.py")).read())

for n, v in V.items():
    beat = 60 / v["bpm"]; q = lambda t: round(round(t / beat) * beat, 3); tiles = []
    for (lk, th, acc, pat, beats, full) in v["tiles"]:
        k, f0, f1, cut = PAT[pat]; f0, f1 = q(f0), q(f1); assert f0 + .58 <= cut <= f1 - .5, (n, pat, f0, f1, cut)
        a = [q(.3 + (f0 - .3) * i / k) if i else .3 for i in range(k)] + [f0]
        m = 5 - k; b0 = f1 - .32; b = [b0] + [q(f1 + (25.2 - f1) * i / m) for i in range(1, m)] + [25.5]
        it = []
        for i in range(5):
            t0, t1 = (a[i], a[i + 1] + (.05 if i < k - 1 else 1.0)) if i < k else (b[i - k], b[i - k + 1] + .05)
            e, p = beats[i]; it.append({"effect": e, "t0": round(t0, 3), "t1": round(t1, 3), "params": {"theme": th, **({"accent": acc} if acc else {}), **p}})
            if i == k - 1: it[-1]["covered"] = True
            if i == 4: it[-1]["covered"] = True
        it.append({"effect": full[0], "t0": f0, "t1": f1, "params": full[1]}); tiles.append({"look": lk, "s": v.get("s", 0), "cut": cut, "s2": 0, "items": it})
    ids = [i["effect"] for t in tiles for i in t["items"]]; dup = {i for i in ids if ids.count(i) > 1}
    if dup: print(n, "repeats", dup)
    json.dump({"T": 25, "music": v["music"], "frame": v["frame"], "tiles": tiles}, open(os.path.join(D, n + ".json"), "w"), indent=1)
if __name__ == "__main__":
    from collections import Counter
    c = Counter(b[0] for v in V.values() for t in v["tiles"] for b in t[4] + [t[5]]); print(len(V), "videos,", len(c), "different pieces"); print(sorted(c.items(), key=lambda x: -x[1]))
