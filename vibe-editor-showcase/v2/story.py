"""v2 story: per-frame camera + morph-cut layers, glass captions and glass motion graphics.

Writes v2build/<job>/story.json, read by v2/comp.html (compositor) and v2/sound.py (sound design).

usage: python3 v2/story.py <man|woman>
"""
import json
import math
import os
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "v2"))
from prep import SEGMENTS, FPS, W, H  # noqa: E402

MORPH = 0.50  # seconds of the soft-focus, face-aligned blend at each cut


# ----------------------------------------------------------------------------- time maps
class TM:
    def __init__(self, segs):
        self.segs = segs
        self.offs = []
        o = 0.0
        for a, b in segs:
            self.offs.append(o)
            o += b - a
        self.total = o

    def out(self, t):
        for (a, b), o in zip(self.segs, self.offs):
            if a - 0.35 <= t <= b + 0.35:
                return o + (t - a)
        raise ValueError(f"source time {t} not kept")


def ease(p):
    p = min(1.0, max(0.0, p))
    return p * p * (3 - 2 * p)


def ease5(p):
    p = min(1.0, max(0.0, p))
    return p * p * p * (p * (6 * p - 15) + 10)


def smooth_track(tr, k=9):
    n = len(tr)
    out = []
    for i in range(n):
        lo, hi = max(0, i - k), min(n, i + k + 1)
        out.append({key: sum(tr[j][key] for j in range(lo, hi)) / (hi - lo) for key in ("cx", "top", "hw", "chin")})
    return out


def camera_curve(keys):
    """keys: [(t, scale)], smoothstep between keys."""
    def f(t):
        if t <= keys[0][0]:
            return keys[0][1]
        for (t0, s0), (t1, s1) in zip(keys, keys[1:]):
            if t0 <= t <= t1:
                return s0 + (s1 - s0) * ease5((t - t0) / (t1 - t0))
        return keys[-1][1]
    return f


def compose(cam_s, focus, align):
    """Camera (scale cam_s about focus) applied after alignment (s, tx, ty). Returns (S, TX, TY)."""
    s, tx, ty = align
    fx, fy = focus
    S = cam_s * s
    TX = cam_s * tx + fx * (1 - cam_s)
    TY = cam_s * ty + fy * (1 - cam_s)
    # coverage: image [0,W]x[0,H] -> [TX, TX+S*W] must contain [0,W]
    need = max(1.0, W / (S * W) if S < 1 else 1.0)
    if TX > 0 or TX + S * W < W or TY > 0 or TY + S * H < H:
        # bump scale about the frame centre until covered
        for _ in range(40):
            S2 = S * 1.004
            TX = (TX - W / 2) * (S2 / S) + W / 2
            TY = (TY - H / 2) * (S2 / S) + H / 2
            S = S2
            if TX <= 0 and TX + S * W >= W and TY <= 0 and TY + S * H >= H:
                break
        TX = min(0, max(W - S * W, TX))
        TY = min(0, max(H - S * H, TY))
    return S, TX, TY


def frames(job, tm, tr, cam, focus):
    N = int(round(tm.total * FPS))
    st = smooth_track(tr)
    out = []
    heads = []
    for f in range(N):
        t = f / FPS
        cs = cam(t)
        layers = []
        # which boundary (if any) are we dissolving across
        k_seg = max(i for i, o in enumerate(tm.offs) if o <= t + 1e-9)
        a, b = tm.segs[k_seg]
        src_t = a + (t - tm.offs[k_seg])
        lay = [(src_t, 1.0, (1.0, 0.0, 0.0), 0.0)]
        push = 1.0
        for k in range(1, len(tm.segs)):
            T = tm.offs[k]
            if T - MORPH / 2 <= t < T + MORPH / 2:
                p = (t - (T - MORPH / 2)) / MORPH
                pe = ease(p)
                tA = tm.segs[k - 1][1] + (t - T)
                tB = tm.segs[k][0] + (t - T)
                hA = st[min(len(st) - 1, int(round(tm.segs[k - 1][1] * FPS)))]
                hB = st[min(len(st) - 1, int(round(tm.segs[k][0] * FPS)))]
                r = max(0.9, min(1.1, hA["hw"] / hB["hw"]))
                # B -> A alignment (scale about origin then translate): head of B lands on head of A
                tBx = hA["cx"] - r * hB["cx"]
                tBy = hA["top"] - r * hB["top"]
                # A -> B alignment is the inverse
                rA = 1 / r
                tAx = hB["cx"] - rA * hA["cx"]
                tAy = hB["top"] - rA * hA["top"]
                lerp = lambda u, v, q: u + (v - u) * q  # noqa: E731
                alA = (lerp(1, rA, pe), lerp(0, tAx, pe), lerp(0, tAy, pe))
                alB = (lerp(r, 1, pe), lerp(tBx, 0, pe), lerp(tBy, 0, pe))
                bl = 18.0 * math.sin(math.pi * p) ** 1.5          # defocus peaks at the swap
                push = 1.0 + 0.035 * math.sin(math.pi * p)        # tiny push-in through the blend
                lay = [(tA, 1.0, alA, bl), (tB, ease((p - 0.25) / 0.5), alB, bl)]
        for (ts, alpha, al, bl) in lay:
            idx = max(1, min(len(tr), int(round(ts * FPS)) + 1))
            S, TX, TY = compose(cs * push, focus, al)
            layers.append([idx, round(alpha, 4), round(S, 5), round(TX, 2), round(TY, 2), round(bl, 2)])
        # head on screen (dominant layer)
        dom = layers[-1] if (len(layers) > 1 and layers[-1][1] >= 0.5) else layers[0]
        h = st[dom[0] - 1]
        S, TX, TY = dom[2], dom[3], dom[4]
        heads.append([round(S * h["cx"] + TX, 1), round(S * h["top"] + TY, 1), round(S * h["hw"], 1),
                      round(S * h["chin"] + TY, 1)])
        out.append(layers)
    return out, heads


# ----------------------------------------------------------------------------- captions
def captions(words, tm, glass, chunks_idx):
    """Hand-made phrase chunks (word index ranges). glass: words rendered inside a glass serif pill
    (neighbouring glass words share one pill)."""
    chunks = []
    for a, b in chunks_idx:
        cur = []
        for i in range(a, b + 1):
            w = words[i]
            cur.append({"i": i, "text": w["text"].replace("...", "").rstrip(",."), "t": round(tm.out(w["start"]), 3),
                        "e": round(tm.out(w["end"]), 3), "glass": i in glass})
        chunks.append(cur)
    out = []
    for k, c in enumerate(chunks):
        t0 = c[0]["t"] - 0.08
        nxt = chunks[k + 1][0]["t"] - 0.08 if k + 1 < len(chunks) else tm.total
        t1 = min(nxt, c[-1]["e"] + 0.6)
        out.append({"t0": round(t0, 3), "t1": round(t1, 3), "words": c})
    return out


# ----------------------------------------------------------------------------- jobs
def man_story(words, tm):
    w = lambda i: round(tm.out(words[i]["start"]), 3)  # noqa: E731
    we = lambda i: round(tm.out(words[i]["end"]), 3)  # noqa: E731
    T = tm.total
    els = [
        {"type": "title", "t0": -0.32, "t1": w(8) - 0.25, "kicker": "NOW WALKING", "title": "Dubai Marina",
         "meta": "25.08° N  ·  55.14° E", "glass_at": w(6)},
        {"type": "viewfinder", "t0": w(8) - 0.12, "t1": we(12) + 0.45, "chip": "REC", "tc0": 4.0, "sub": "4K · 30 FPS"},
        {"type": "pills", "t0": w(13) - 0.15, "t1": we(16) + 0.2, "y": 1010,
         "items": [{"text": "editor", "icon": "scissors", "at": w(13) - 0.1, "strike": w(14) + 0.12},
                   {"text": "timeline", "icon": "timeline", "at": w(15) - 0.1, "strike": w(16) + 0.15}]},
        {"type": "prompt", "t0": w(17) - 0.05, "t1": we(32) + 0.35, "y": 945,
         "attach_at": w(22) - 0.05, "name_at": w(25), "type_at": w(26), "send_at": we(32) + 0.0,
         "text": "turn this into a premium reel", "file": "raw_clip.mp4", "meta": "0:30  ·  1080×1920",
         "thumb": int(round(9.0 * FPS)) + 1},
        {"type": "checklist", "t0": w(33) - 0.3, "t1": we(41) + 0.55, "y": 900,
         "rows": [{"text": "Cuts", "meta": "3", "at": w(33)}, {"text": "Captions", "meta": "glass", "at": w(34)},
                  {"text": "Zooms", "meta": "smooth", "at": w(35)}, {"text": "Music", "meta": "ambient", "at": w(36)},
                  {"text": "Color grade", "meta": "natural", "at": w(37)}],
         "all_at": w(39), "head": "Vibe Editor", "status": "applying edits", "done": "All of it."},
        {"type": "hero", "t0": w(51) - 0.12, "t1": we(56) + 0.4, "y": 165, "title": "Vibe Editor",
         "sub_at": w(53) - 0.05, "sub": "a plugin for Claude"},
        {"type": "viewfinder", "t0": w(57) - 0.1, "t1": we(62) + 0.3, "chip": "RAW", "tc0": 27.0, "sub": "NO EDITS",
         "chip_at": w(61)},
        {"type": "endsweep", "t0": T - 0.72, "t1": T + 0.1},
    ]
    glass = {6, 7, 12, 22, 23, 25, 44, 51, 61, 66, 67}
    breaks = [(0, 0), (1, 3), (4, 5), (8, 9), (10, 12), (13, 14), (15, 16), (17, 21), (22, 23), (24, 25),
              (26, 28), (29, 32), (42, 44), (49, 51), (52, 54), (55, 56), (57, 59), (60, 62), (63, 65), (66, 67)]
    hide = [(w(33) - 0.3, we(41) + 0.45), (T - 0.5, T + 1)]
    cam = [(0, 1.035), (w(8), 1.055), (tm.offs[1], 1.05), (w(25), 1.075), (tm.offs[2], 1.05), (we(41), 1.07),
           (w(51) - 0.3, 1.06), (w(51) + 0.45, 1.13), (we(56) - 0.2, 1.12), (w(57) + 0.2, 1.05), (T, 1.10)]
    return els, glass, breaks, set(range(45, 49)), hide, cam, (540, 700)


def woman_story(words, tm):
    w = lambda i: round(tm.out(words[i]["start"]), 3)  # noqa: E731
    we = lambda i: round(tm.out(words[i]["end"]), 3)  # noqa: E731
    T = tm.total
    els = [
        {"type": "title", "t0": -0.32, "t1": w(10) - 0.1, "kicker": "EVENING WALK", "title": "my society",
         "meta": "golden hour  ·  raw take", "glass_at": w(9)},
        {"type": "viewfinder", "t0": w(11) - 0.1, "t1": we(18) + 0.3, "chip": "REC", "tc0": 4.0, "sub": "4K · 30 FPS",
         "raw_at": w(18) - 0.05},
        {"type": "pills", "t0": w(19) - 0.15, "t1": we(20) + 0.6, "y": 1040,
         "items": [{"text": "edits", "icon": "sliders", "at": w(19) - 0.1, "strike": w(20) + 0.18}]},
        {"type": "prompt", "t0": w(21) - 0.05, "t1": we(35) + 0.3, "y": 975,
         "attach_at": w(25) - 0.05, "name_at": w(28), "type_at": w(31) - 0.1, "send_at": we(35) - 0.05,
         "text": "describe the edit I want…", "file": "evening_walk.mp4", "meta": "0:30  ·  1080×1920",
         "thumb": int(round(6.0 * FPS)) + 1},
        {"type": "checklist", "t0": w(36) - 0.3, "t1": we(40) + 0.5, "y": 930,
         "rows": [{"text": "Captions", "meta": "glass", "at": w(36)}, {"text": "B-rolls", "meta": "4", "at": w(37)},
                  {"text": "Zooms", "meta": "smooth", "at": w(38)}, {"text": "Music", "meta": "ambient", "at": w(39)},
                  {"text": "Color", "meta": "natural", "at": w(40)}],
         "all_at": we(40) - 0.1, "head": "Vibe Editor", "status": "applying edits", "done": "Done."},
        {"type": "typebar", "t0": w(41) - 0.12, "t1": we(44) + 0.35, "y": 1060, "text": "make it premium",
         "type_at": w(41), "send_at": we(44) - 0.05},
        {"type": "hero", "t0": w(52) - 0.12, "t1": we(56) + 0.4, "y": 190, "title": "Vibe Editor",
         "sub_at": w(53) - 0.05, "sub": "a plugin for Claude"},
        {"type": "viewfinder", "t0": w(57) - 0.1, "t1": we(60) + 0.35, "chip": "BEFORE", "tc0": 27.0, "sub": "NO EDITS",
         "chip_at": w(60)},
        {"type": "endsweep", "t0": T - 0.72, "t1": T + 0.1},
    ]
    glass = {5, 6, 9, 16, 18, 28, 31, 52, 60, 65}
    breaks = [(0, 0), (1, 4), (5, 6), (10, 12), (13, 16), (17, 18), (19, 20), (21, 22), (23, 28), (29, 31),
              (32, 35), (50, 52), (53, 56), (57, 60), (61, 62), (63, 65)]
    hide = [(w(36) - 0.3, we(40) + 0.4), (w(41) - 0.12, we(44) + 0.3), (T - 0.5, T + 1)]
    cam = [(0, 1.035), (w(11), 1.055), (w(21), 1.05), (w(31), 1.075), (tm.offs[1], 1.05), (we(44), 1.06),
           (w(52) - 0.3, 1.06), (w(52) + 0.45, 1.13), (we(56) - 0.2, 1.12), (w(57) + 0.2, 1.05), (T, 1.10)]
    return els, glass, breaks, set(range(45, 50)), hide, cam, (560, 760)


def main():
    job = sys.argv[1]
    d = os.path.join(WS, "v2build", job)
    words = json.load(open(os.path.join(WS, ".vibe/jobs", job, "words.json")))
    tr = json.load(open(os.path.join(d, "track.json")))
    tm = TM(SEGMENTS[job])
    els, glass, breaks, skip, hide, camk, focus = (man_story if job == "man" else woman_story)(words, tm)
    cam = camera_curve(camk)
    fr, heads = frames(job, tm, tr, cam, focus)
    caps = captions(words, tm, glass, breaks)
    story = {"job": job, "fps": FPS, "W": W, "H": H, "T": round(tm.total, 4), "N": len(fr),
             "frames": fr, "heads": heads, "captions": caps, "hide": hide, "elements": els,
             "cuts": [round(o, 3) for o in tm.offs[1:]], "src": f"../v2build/{job}/src"}
    json.dump(story, open(os.path.join(d, "story.json"), "w"))
    print(f"{job}: {len(fr)} frames, {len(caps)} caption chunks, {len(els)} graphics")
    for c in caps:
        print(f"  {c['t0']:6.2f}-{c['t1']:6.2f}  " + " ".join(("[" + x["text"] + "]") if x["glass"] else x["text"] for x in c["words"]))


if __name__ == "__main__":
    main()
