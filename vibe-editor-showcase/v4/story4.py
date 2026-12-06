"""v4 (man): "DEPARTURES": the whole edit is a split-flap airport board.

Act 1  BOARD     the reel opens as a full-screen departures board that flips away into the video; flight rows
                 flap in above his head (MARINA WALK on time, EDITOR / TIMELINE cancelled)
Act 2  BOARDING  a boarding pass prints out of the board: PHN -> CLD, passenger RAW_CLIP.MOV, stamped BOARDED,
                 then torn off at the perforation
Act 3  EDITS     every edit he names flaps in as a flight (BOARDING), the camera punches in on "zooms",
                 the music drops on "music", the colour grade flips in tile by tile on "color grade";
                 on "all of it" every flight flips to DONE
Act 4  THE WALL  on "Vibe Editor" Dubai flips away behind him into a giant black flap wall that spells VIBE EDITOR
Act 5  RAW/FINAL the frame flips back to raw on "raw version", then to the finished grade on "watch",
                 and the reel closes into a full-screen NOW BOARDING board

Every cut in the reel is a flap wave: the frame breaks into 264 flaps that flip to the next shot.
Captions are split-flap tiles that flutter through letters before landing.

usage: python3 v4/story4.py
"""
import json
import math
import os
import random
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "v2"))
import story as V2  # noqa: E402
from prep import SEGMENTS, FPS  # noqa: E402

JOB = "man"
OUT = os.path.join(WS, "v4build")
COLS, ROWS = 12, 22
TW, TH = 1080 / COLS, 1920 / ROWS
CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
TAIL = 1.0  # seconds of end board after the last word
rng = random.Random(7)


def rch():
    return rng.choice(CHARS)


# ----------------------------------------------------------------------------- split-flap boards
class Board:
    """A grid of flap tiles. Each tile keeps a list of flip events: (t, seq of chars, seq of colours, fd).
    '' is an empty slot (no tile shown)."""

    def __init__(self, bid, x, y, cols, rows, tw, th, gap, font, rgap=None, parent=None, kind="tile"):
        self.d = {"id": bid, "x": x, "y": y, "cols": cols, "rows": rows, "tw": tw, "th": th, "gap": gap,
                  "rgap": gap if rgap is None else rgap, "font": font, "parent": parent, "kind": kind}
        self.ev = {}
        self.cur = {}
        self.busy = {}

    def flip(self, t, r, c, ch, col="w", steps=None, fd=0.055, lvl=1.0):
        key = (r, c)
        old = self.cur.get(key, ("", "w"))
        if old == (ch, col):
            return
        t = max(t, self.busy.get(key, -9))
        n = steps if steps is not None else (rng.randint(2, 5) if ch else 1)
        seq = [rch() for _ in range(n - 1)] + [ch]
        cols_ = ["w"] * (n - 1) + [col]
        if not ch:
            seq, cols_ = [rch(), ""], ["w", "w"]
        self.ev.setdefault(key, []).append([round(t, 3), seq, cols_, fd])
        self.cur[key] = (ch, col)
        self.busy[key] = t + len(seq) * fd
        CLACKS.extend([[round(t + k * fd, 4), self.pan(c), lvl] for k in range(len(seq))])

    def pan(self, c):
        x = self.d["x"] + (c + 0.5) * (self.d["tw"] + self.d["gap"])
        return round((x - 540) / 700, 3)

    def row(self, t, r, text, colors="", stagger=0.028, steps=None, lvl=1.0):
        """text exactly cols long (padded); colors: one char per tile (default white)."""
        text = text.ljust(self.d["cols"])[: self.d["cols"]]
        colors = colors.ljust(self.d["cols"], "w")
        for c, ch in enumerate(text):
            self.flip(t + c * stagger, r, c, "" if ch == " " else ch, colors[c], steps, lvl=lvl)

    def clear(self, t, stagger=0.012):
        for (r, c), (ch, _) in sorted(self.cur.items()):
            if ch:
                self.flip(t + c * stagger + r * 0.02, r, c, "")

    def out(self):
        d = dict(self.d)
        d["tiles"] = [[r, c, ev] for (r, c), ev in sorted(self.ev.items())]
        return d


CLACKS = []  # [t, pan, level] every single flap, for the sound design


def status(dest, st, width=22):
    return dest + " " * (width - len(dest) - len(st)) + st


def colorize(text, spans):
    """spans: list of (substring, colour)"""
    cols = ["w"] * len(text)
    for sub, col in spans:
        i = text.find(sub)
        if i >= 0:
            for k in range(i, i + len(sub)):
                cols[k] = col
    return "".join(cols)


# ----------------------------------------------------------------------------- full-frame flap waves
def wave_delays(pattern, spread, jitter=0.06, center=(540, 760)):
    d = []
    for r in range(ROWS):
        for c in range(COLS):
            x, y = (c + 0.5) * TW, (r + 0.5) * TH
            if pattern == "diag":
                v = (x / 1080 + y / 1920) / 2
            elif pattern == "diag_r":
                v = ((1080 - x) / 1080 + y / 1920) / 2
            elif pattern == "cols":
                v = x / 1080
            elif pattern == "up":
                v = 1 - y / 1920
            elif pattern == "down":
                v = y / 1920
            elif pattern == "radial":
                v = math.hypot(x - center[0], (y - center[1]) * 0.75) / 1250
            elif pattern == "inward":
                v = 1 - math.hypot(x - center[0], (y - center[1]) * 0.75) / 1250
            v = min(1.0, max(0.0, v))
            d.append(round(v * spread + rng.random() * jitter, 3))
    return d


def board_cells(rows):
    """rows: {row: (text12, colours12)} -> per-tile chars/colours for a full-frame board face"""
    ch, co = [], []
    for r in range(ROWS):
        text, cols = rows.get(r, ("", ""))
        text = text.center(COLS) if len(text) < COLS else text[:COLS]
        cols = (cols or "w" * COLS).center(COLS, "w") if cols else "w" * COLS
        for c in range(COLS):
            ch.append(text[c] if text[c] != " " else "")
            co.append(cols[c] if c < len(cols) else "w")
    return {"ch": ch, "co": co}


def main():
    os.makedirs(OUT, exist_ok=True)
    words = json.load(open(os.path.join(WS, ".vibe/jobs", JOB, "words.json")))
    tr = json.load(open(os.path.join(WS, "v2build", JOB, "track.json")))
    tm = V2.TM(SEGMENTS[JOB])
    T = tm.total + TAIL

    def w(i):
        return round(tm.out(words[i]["start"]), 3)

    def we(i):
        return round(tm.out(words[i]["end"]), 3)

    C1, C2, C3 = [round(o, 3) for o in tm.offs[1:]]
    M = {"MARINA": w(6), "PHONE": w(8), "NOED": w(13), "NOTL": w(15), "GIVE": w(17), "RAW": w(22), "CLAUDE": w(25),
         "TELL": w(28), "CUTS": w(33), "CAPS": w(34), "ZOOMS": w(35), "MUSIC": w(36), "COLOR": w(37), "ALL": w(39),
         "VE": w(51), "PLUGIN": w(52), "RAWV": w(57), "WATCH": w(63), "LAST": we(67), "C1": C1, "C2": C2, "C3": C3,
         "T": round(T, 3)}

    # ------------------------------------------------------------------ camera + frames (hard cuts, waves hide them)
    cam = V2.camera_curve([(0, 1.0), (C1 - 0.01, 1.06), (C1 + 0.01, 1.0), (C2 - 0.01, 1.05), (C2 + 0.01, 1.0),
                           (M["ZOOMS"] - 0.05, 1.0), (M["ZOOMS"] + 0.22, 1.16), (M["MUSIC"] + 0.3, 1.16),
                           (M["COLOR"] + 0.1, 1.04), (C3 - 0.01, 1.07), (C3 + 0.01, 1.0), (M["WATCH"], 1.0),
                           (M["WATCH"] + 0.45, 1.09), (T, 1.11)])
    st = V2.smooth_track(tr)
    N = int(round(T * FPS))
    frames, heads = [], []
    for f in range(N):
        t = min(f / FPS, tm.total - 1 / FPS)
        k = max(i for i, o in enumerate(tm.offs) if o <= t + 1e-9)
        src = tm.segs[k][0] + (t - tm.offs[k])
        idx = max(1, min(len(tr), int(round(src * FPS)) + 1))
        S, TX, TY = V2.compose(cam(f / FPS), (540, 760), (1.0, 0.0, 0.0))
        frames.append([idx, round(S, 5), round(TX, 2), round(TY, 2)])
        h = st[idx - 1]
        heads.append([round(S * h["cx"] + TX, 1), round(S * h["top"] + TY, 1), round(S * h["hw"], 1),
                      round(S * h["chin"] + TY, 1)])

    def fr(t):
        return min(N - 1, max(0, int(round(t * FPS))))

    # ------------------------------------------------------------------ flap waves over the whole frame
    open_board = board_cells({2: ("DEPARTURES", "y" * 10), 4: ("17:42 MARINA", "yyyyywwwwwww"),
                              5: ("17:43 CLAUDE", "yyyyywwwwwww"), 6: ("17:44 VIBE", "yyyyywwww"),
                              9: ("DXB", ""), 14: ("RAW CLIP", ""), 15: ("NO EDITOR", "rrwwwwwww"),
                              17: ("GATE 01", "")})
    end_board = board_cells({3: ("NOW BOARDING", "y" * 12), 6: ("VIBE", ""), 7: ("EDITOR", "y" * 6),
                             10: ("A PLUGIN FOR", ""), 11: ("CLAUDE", "y" * 6), 15: ("GATE ✦ VE001", "wwwwwywwwwww"),
                             18: ("EDITED BY", ""), 19: ("CHATTING", "")})
    face_x, face_y = heads[fr(M["VE"])][0], heads[fr(M["VE"])][1] + 120
    waves = [
        {"t0": 0.10, "A": {"k": "board", "b": "open"}, "B": {"k": "live", "g": 0}, "pat": "diag", "spread": 0.85, "mid": 2, "fd": 0.06},
        {"t0": C1 - 0.04, "A": {"k": "freeze", "f": fr(C1) - 1}, "B": {"k": "live", "g": 0}, "pat": "diag_r", "spread": 0.5, "mid": 1, "fd": 0.065},
        {"t0": C2 - 0.04, "A": {"k": "freeze", "f": fr(C2) - 1}, "B": {"k": "live", "g": 0}, "pat": "cols", "spread": 0.48, "mid": 1, "fd": 0.065},
        {"t0": M["COLOR"] - 0.02, "A": {"k": "live", "g": 0}, "B": {"k": "live", "g": 1}, "pat": "up", "spread": 0.6, "mid": 1, "fd": 0.06},
        {"t0": C3 - 0.04, "A": {"k": "freeze", "f": fr(C3) - 1, "g": 1}, "B": {"k": "live", "g": 1}, "pat": "radial", "spread": 0.45, "mid": 1, "fd": 0.065},
        {"t0": M["VE"] + 0.04, "A": {"k": "live", "g": 1}, "B": {"k": "wall"}, "pat": "radial", "spread": 0.6, "mid": 2, "fd": 0.06,
         "center": [face_x, face_y]},
        {"t0": M["RAWV"] - 0.42, "A": {"k": "wall"}, "B": {"k": "live", "g": 0}, "pat": "inward", "spread": 0.45, "mid": 1, "fd": 0.06,
         "center": [540, 760]},
        {"t0": M["WATCH"] - 0.02, "A": {"k": "live", "g": 0}, "B": {"k": "live", "g": 1}, "pat": "diag", "spread": 0.55, "mid": 1, "fd": 0.06},
        {"t0": M["LAST"] + 0.02, "A": {"k": "live", "g": 1}, "B": {"k": "board", "b": "end"}, "pat": "down", "spread": 0.75, "mid": 3, "fd": 0.06},
    ]
    for wv in waves:
        wv["d"] = wave_delays(wv["pat"], wv["spread"], center=tuple(wv.get("center", (540, 760))))
        wv["mids"] = [[rch() for _ in range(wv["mid"])] for _ in range(COLS * ROWS)]
        for i, d in enumerate(wv["d"]):
            c = i % COLS
            for k in range(wv["mid"] + 1):
                CLACKS.append([round(wv["t0"] + d + k * wv["fd"], 4), round(((c + 0.5) * TW - 540) / 700, 3), 0.42])

    # ------------------------------------------------------------------ header + flight rows (above his head)
    X0, RW = 56, 22
    head = Board("head", X0, 118, RW, 1, 40, 56, 4, 38)
    head.row(0.75, 0, "DEPARTURES       17:42", "w" * 17 + "y" * 5)
    head.row(M["GIVE"] - 0.1, 0, "NOW BOARDING     17:42", "y" * 12 + "w" * 5 + "y" * 5)
    head.row(C2 + 0.1, 0, "EDITING          17:43", "w" * 17 + "y" * 5)
    head.clear(M["VE"] - 0.1)
    head.row(M["RAWV"] - 0.3, 0, "RAW VERSION      17:43", "r" * 3 + "w" * 14 + "y" * 5)
    head.row(M["WATCH"] + 0.05, 0, "FINAL CUT        17:44", "y" * 9 + "w" * 8 + "y" * 5)
    head.clear(M["LAST"] - 0.05)

    fl = Board("flights", X0, 236, RW, 5, 40, 56, 4, 38, rgap=8)
    fl.row(M["MARINA"] - 0.05, 0, status("MARINA WALK", "ON TIME"), "w" * 15 + "y" * 7)
    fl.row(M["PHONE"] - 0.05, 1, status("PHONE CAMERA", "RAW"), "w" * 19 + "y" * 3)
    fl.row(M["NOED"] - 0.05, 2, status("EDITOR", "CANCELLED"), "w" * 13 + "r" * 9)
    fl.row(M["NOTL"] - 0.05, 3, status("TIMELINE", "CANCELLED"), "w" * 13 + "r" * 9)
    fl.clear(C1 - 0.35)
    items = [("CUTS", "CUTS"), ("CAPTIONS", "CAPS"), ("ZOOMS", "ZOOMS"), ("MUSIC", "MUSIC"), ("COLOR GRADE", "COLOR")]
    for r, (name, key) in enumerate(items):
        fl.row(M[key] - 0.06, r, status(name, "BOARDING"), "w" * 14 + "y" * 8)
    for r, (name, _) in enumerate(items):
        fl.row(M["ALL"] + r * 0.07, r, status(name, "DONE ✓"), "w" * 16 + "g" * 6, stagger=0.012)
    fl.clear(C3 - 0.3)

    # ------------------------------------------------------------------ boarding pass code board (inside the pass)
    code = Board("code", 432, 92, 3, 1, 78, 104, 6, 76, parent="pass", kind="paper")
    code.row(M["CLAUDE"] - 0.04, 0, "CLD", "www", stagger=0.07, steps=7, lvl=1.2)

    # ------------------------------------------------------------------ the wall title
    title = Board("title", 70, 182, 6, 2, 150, 176, 8, 150, rgap=14, kind="big")
    title.row(M["VE"] + 0.18, 0, " VIBE ", "w" * 6, stagger=0.07, steps=8, lvl=2.2)
    title.row(M["VE"] + 0.42, 1, "EDITOR", "y" * 6, stagger=0.07, steps=8, lvl=2.2)
    title.clear(M["RAWV"] - 0.55)

    # ------------------------------------------------------------------ split-flap captions
    caps = Board("caps", 53, 1290, 14, 2, 64, 88, 6, 66, rgap=8)
    chunks = [((0, 1), {}), ((2, 5), {}), ((6, 7), {6: "y", 7: "y"}), ((8, 12), {12: "y"}), ((13, 14), {13: "r"}),
              ((15, 16), {15: "r"}), ((17, 21), {}), ((22, 25), {22: "y", 23: "y", 25: "y"}), ((26, 32), {32: "y"}),
              ((39, 44), {44: "y"}), ((49, 50), {}), ((52, 56), {54: "y", 56: "y"}), ((57, 62), {61: "r"}),
              ((63, 67), {66: "y", 67: "y"})]
    clean = lambda s: "".join(ch for ch in s.upper().replace("...", "") if ch.isalnum() or ch == "'")  # noqa: E731
    cap_t = []
    for k, ((a, b), colmap) in enumerate(chunks):
        ws = [(i, clean(words[i]["text"])) for i in range(a, b + 1)]
        ws = [x for x in ws if x[1]]
        # lay out into <= 2 rows of 14
        rows, curr = [[]], 0
        for i, tx in ws:
            ln = sum(len(x[1]) for x in rows[-1]) + len(rows[-1]) + len(tx)
            if rows[-1] and ln > 14:
                rows.append([])
            rows[-1].append((i, tx))
        assert len(rows) <= 2, ws
        base_r = 0 if len(rows) == 2 else 1  # a single row sits on the lower line
        t0 = w(ws[0][0]) - 0.1
        caps.clear(t0 - 0.02, stagger=0.006)
        for rr, row in enumerate(rows):
            line = " ".join(x[1] for x in row)
            c0 = (14 - len(line)) // 2
            c = c0
            for i, tx in row:
                ti = w(i)
                for j, ch in enumerate(tx):
                    caps.flip(ti - 0.07 + j * 0.022, base_r + rr, c + j, ch, colmap.get(i, "w"),
                              steps=rng.randint(2, 4), fd=0.045, lvl=0.8)
                c += len(tx) + 1
        nxt = w(chunks[k + 1][0][0]) - 0.12 if k + 1 < len(chunks) else M["LAST"] + 0.1
        end = min(nxt, we(ws[-1][0]) + 0.9)
        cap_t.append([t0, end])
        if k + 1 == len(chunks) or end < nxt - 0.05:
            caps.clear(end)

    # ------------------------------------------------------------------ elements
    els = [
        {"type": "pass", "t0": M["GIVE"] - 0.02, "print": 0.85, "raw_at": M["RAW"], "claude_at": M["CLAUDE"],
         "stamp_at": M["TELL"], "tear_at": C2 - 0.36, "t1": C2 + 0.05},
        {"type": "zoom", "t0": M["ZOOMS"] - 0.05, "t1": M["MUSIC"] + 0.3},
        {"type": "music", "t0": M["MUSIC"] - 0.04, "t1": M["LAST"] + 0.05, "mute0": M["RAWV"] - 0.1, "mute1": M["WATCH"]},
    ]
    story = {"job": JOB, "fps": FPS, "T": round(T, 3), "N": N, "frames": frames, "heads": heads, "src": f"../v2build/{JOB}/src",
             "grid": {"cols": COLS, "rows": ROWS}, "waves": waves, "faces": {"open": open_board, "end": end_board},
             "boards": [b.out() for b in (head, fl, code, title, caps)], "elements": els, "moments": M,
             "cut_window": [M["VE"] + 0.04, M["RAWV"] - 0.42 + 0.7]}
    CLACKS.sort()
    story["clacks"] = CLACKS
    sp = os.path.join(OUT, "story.json")
    if os.path.exists(sp):
        old = json.load(open(sp))
        if "cutouts" in old:
            story["cutouts"] = old["cutouts"]
    json.dump(story, open(sp, "w"))
    print(json.dumps(M))
    print(f"{N} frames, T={T:.2f}, clacks={len(CLACKS)}")


if __name__ == "__main__":
    main()
