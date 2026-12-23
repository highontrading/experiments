"""Effect passes rendered for the reels, timed to the voiceover. usage: python3 promo/tiles.py -> promo/build/tiles/<name>/00001.jpg + tiles.json"""
import json, os, shutil, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(D); os.chdir(ROOT); sys.path.insert(0, D)
from timing import w, at
O = "FF5A1F"; B = "promo/build"; os.makedirs(f"{B}/tiles", exist_ok=True); dk = {"theme": "dark", "accent": O}
def it(e, t0, t1, /, **p): return {"effect": e, "t0": round(t0, 3), "t1": round(t1, 3), "params": {**dk, **p}}
T = {}      # name: look, first footage second, reel time of frame 1, length, items (tile time = reel time - start)
num, wall, draw, cut2 = w(2, "Put"), w(2, "Light", 0), w(2, "Draw"), w(2, "Or"); wall = [x for x in (w(2, "Light", 0), w(2, "Light", 1)) if x > num][0]
T["a"] = ({"clip": "cobalt"}, 0, 0, draw + .5, [it("marquee-behind", 2.4, num + .1, a="VIBE FX", b="SAME CLIP"), it("giant-digits", num, wall + .05, value="87", unit="effects"), it("dot-matrix", wall, draw + .6, word="VIBE")])
T["b"] = ({"clip": "cobalt"}, 2.0, draw - .5, cut2 - draw + 1.2, [it("curve-behind", .45, cut2 - draw + 1.3, to=318, accent="FFFFFF")])
T["c"] = ({"clip": "cobalt"}, 6.0, cut2 - .5, 4.2, [it("sticker-cut", w(2, "cut") - cut2 + .45, 4.4, c1=O, c2="FF7440", word="Cover.")])
put, d1, add, d2, c3, d3, tu, d4, vb = w(3, "Put"), w(3, "Done"), w(3, "Add"), w(3, "Done", 1), w(3, "Cut"), w(3, "Done", 2), w(3, "Turn"), w(3, "Done", 3), w(3, "Vibe")
s = put - 1.4; T["d"] = ({"clip": "crimson"}, 0, s, c3 - s + .5, [it("flip-clock", d1 - .1 - s, add + 1.0 - s, value="09:41", label="good morning", accent="FFC9A8"), it("curve-behind", d2 - .1 - s, c3 + .6 - s, to=212)])
s = c3 - .5; T["e"] = ({"clip": "crimson", "wall": "#2A1870", "mix": .94, "flip": True}, 2.5, s, vb - s + .4, [it("sticker-cut", d3 - .1 - s, tu + .9 - s, c1=O, c2="FF7440", word="Me."), it("karaoke", d4 - .1 - s, vb + .5 - s, lines=["Say it once.", "Watch it", "move."])])
wh = w(1, "whole"); T["f"] = ({"clip": "navy", "wall": "#4A2FA0", "mix": .94}, 2.0, wh - 1.75, 3.3, [it("tile-mosaic", .1, 3.7, colors=[O, "FFFFFF", "0D0E11", "FFC2A3", "FF8A55"], word="Boom.", band="0D0E11", enter="diag", exit="up")])
json.dump({k: {"start": round(v[2], 3), "n": round(v[3] * 30), "look": v[0], "s": v[1]} for k, v in T.items()}, open(f"{B}/tiles.json", "w"))
if __name__ == "__main__":
    for G in (["a", "d"], ["b", "c", "e"], ["f"]) if len(sys.argv) < 2 else [sys.argv[1].split(",")]:
        show = {"T": max(T[k][3] for k in G), "frame": {"gap": 0, "margin": -540 if G == ["f"] else -180}, "tiles": [{"look": T[k][0], "s": T[k][1], "items": T[k][4]} for k in G]}
        while len(show["tiles"]) < 4: show["tiles"].append({"look": {"clip": "cobalt"}, "items": []})
        js = f"{B}/tiles_{G[0]}.json"; json.dump(show, open(js, "w")); r = subprocess.run(["node", "tools/grid.js", js, f"{B}/x{G[0]}.mp4", "--raw", f"{B}/raw{G[0]}"] , capture_output=True, text=True); print(r.stdout[-300:], r.stderr[-300:], flush=True)
        for i, k in enumerate(G): shutil.rmtree(f"{B}/tiles/{k}", ignore_errors=True); shutil.move(f"{B}/raw{G[0]}/t{i}", f"{B}/tiles/{k}")
        shutil.rmtree(f"{B}/raw{G[0]}", ignore_errors=True)
    print("TILES DONE", flush=True)
