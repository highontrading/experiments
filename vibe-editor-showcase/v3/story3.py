"""v3 (woman): "The video does what she says."

Act 1  RAW          a plain phone recording: camera UI, raw transcript log, edit counter at 0
Act 2  CLAUDE SEES  a scan reveals what Claude perceives: her outline, face lock, perspective, scene tags,
                    a live log and a word timeline with her real waveform; she dictates the prompt
Act 3  IT OBEYS     every edit she names happens on that word: captions on, b-roll, zoom, music, colour
Act 4  STEP OUT     on "Vibe Editor" the frame closes into a card and she steps out of it
Act 5  REWIND       on "before" the edit rewinds to raw; on "after" it snaps back, finished

usage: python3 v3/story3.py
"""
import json
import os
import sys

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "v2"))
import story as V2  # noqa: E402
from prep import SEGMENTS, FPS  # noqa: E402

JOB = "woman"
OUT = os.path.join(WS, "v3build")


def main():
    os.makedirs(OUT, exist_ok=True)
    words = json.load(open(os.path.join(WS, ".vibe/jobs", JOB, "words.json")))
    tr = json.load(open(os.path.join(WS, "v2build", JOB, "track.json")))
    tm = V2.TM(SEGMENTS[JOB])
    T = tm.total
    w = lambda i: round(tm.out(words[i]["start"]), 3)  # noqa: E731
    we = lambda i: round(tm.out(words[i]["end"]), 3)  # noqa: E731

    # ---------------------------------------------------------------- key moments
    A2 = w(21) - 0.02           # "and I'm about to hand it to Claude" -> Claude starts seeing
    SEND = we(35)               # prompt sent
    CAP, BROLL, ZOOM, MUSIC, COLOR = w(36), w(37), w(38), w(39), w(40)
    TYPE0, TYPE1 = w(41), we(44)
    VE = w(52)                  # "Vibe Editor"
    POP0, POP1 = VE - 0.3, we(56) + 0.02
    RW0, RW1 = we(56) + 0.12, w(57) - 0.04      # rewind in the silence before "This is the before"
    AFTER = w(65)

    cam = V2.camera_curve([(0, 1.0), (A2, 1.0), (SEND, 1.035), (ZOOM - 0.1, 1.035), (ZOOM + 0.32, 1.27),
                           (MUSIC - 0.05, 1.27), (MUSIC + 0.55, 1.04), (POP0, 1.04), (RW1, 1.0),
                           (AFTER, 1.0), (AFTER + 0.35, 1.06), (T, 1.08)])
    frames, heads = V2.frames(JOB, tm, tr, cam, (560, 700))

    # rewind: play the last ~2.8 s backwards, fast, then snap to real time
    f0, f1 = int(round(RW0 * FPS)), int(round(RW1 * FPS))
    base = frames[f0][-1]
    for f in range(f0, f1):
        p = (f - f0) / max(1, f1 - f0)
        q = p * p * (3 - 2 * p)
        idx = int(round(base[0] - q * 2.8 * FPS))
        frames[f] = [[idx, 1.0, base[2], base[3], base[4], round(3.0 + 5 * (1 - abs(2 * p - 1)), 2)]]
        heads[f] = heads[f0]

    # ---------------------------------------------------------------- captions
    def chunk(a, b, mode, glass=()):
        return {"mode": mode, "words": [{"i": i, "text": words[i]["text"].replace("...", "").rstrip(",."),
                                          "t": round(tm.out(words[i]["start"]), 3), "e": round(tm.out(words[i]["end"]), 3),
                                          "glass": i in glass} for i in range(a, b + 1)]}
    caps = [chunk(0, 0, "raw"), chunk(1, 4, "raw"), chunk(5, 6, "raw"), chunk(7, 9, "raw"), chunk(10, 12, "raw"),
            chunk(13, 16, "raw"), chunk(17, 18, "raw"), chunk(19, 20, "raw"),
            chunk(36, 36, "glass", {36}), chunk(37, 38, "glass", {37}), chunk(39, 40, "glass", {40}),
            chunk(41, 44, "glass", {43}),
            chunk(57, 60, "raw"), chunk(61, 62, "raw"), chunk(63, 64, "raw"), chunk(65, 65, "glass", {65})]
    for k, c in enumerate(caps):
        c["t0"] = round(c["words"][0]["t"] - 0.08, 3)
        nxt = caps[k + 1]["words"][0]["t"] - 0.08 if k + 1 < len(caps) else T
        c["t1"] = round(min(nxt, c["words"][-1]["e"] + 0.7), 3)
    raw_sessions = [[0.0, A2 + 0.25], [RW1 - 0.02, AFTER - 0.02]]
    # words shown in Claude's word timeline (act 2)
    tl_words = [{"text": words[i]["text"].rstrip(",."), "t": w(i), "e": we(i)} for i in range(17, 36)]

    # ---------------------------------------------------------------- elements
    els = [
        {"type": "camui", "spans": [[-1, A2 + 0.2], [RW1 - 0.02, AFTER]], "tc": [[0.0, 0.0], [RW1, 22.0]]},
        {"type": "counter", "t0": w(19) - 0.1, "t1": T - 0.75,
         "steps": [[w(19) - 0.1, 0], [CAP, 6], [BROLL, 14], [ZOOM, 19], [MUSIC, 23], [COLOR, 31], [TYPE1, 47],
                   [RW0 + 0.05, 0], [AFTER, 47]], "pulse": [w(20), CAP, BROLL, ZOOM, MUSIC, COLOR, TYPE1, AFTER]},
        {"type": "hud", "t0": A2, "t1": SEND + 0.36, "scan": 0.95,
         "log": [[A2 + 0.30, "clip loaded · 30.0 s · 4K"], [A2 + 0.95, "subject found · face locked"],
                 [w(25), "66 words transcribed"], [w(28) + 0.05, "3 long pauses · 1 retake"],
                 [w(30), "mood: calm · golden hour"], [w(31) - 0.35, "waiting for direction…"]],
         "tags": [{"text": "TOWERS ×11", "x": 92, "y": 600, "dx": 230, "dy": 700, "at": A2 + 0.55},
                  {"text": "SKY · GOLDEN HOUR", "x": 380, "y": 470, "dx": 545, "dy": 560, "at": A2 + 0.7},
                  {"text": "TREES", "x": 860, "y": 760, "dx": 940, "dy": 850, "at": A2 + 0.85},
                  {"text": "ROAD · 1-PT PERSPECTIVE", "x": 640, "y": 1200, "dx": 760, "dy": 1150, "at": A2 + 1.0}],
         "vp": [540, 880], "claude_at": w(28)},
        {"type": "timeline", "t0": A2 + 0.2, "t1": SEND + 0.36, "words": tl_words},
        {"type": "dictate", "t0": w(31) - 0.3, "t1": SEND + 0.36, "send_at": SEND,
         "words": [{"text": words[i]["text"].rstrip(",."), "t": w(i)} for i in range(31, 36)]},
        {"type": "stack", "t1": TYPE1 + 0.25,
         "items": [{"text": "Captions", "at": CAP}, {"text": "B-roll", "at": BROLL}, {"text": "Zoom", "at": ZOOM},
                   {"text": "Music", "at": MUSIC}, {"text": "Color", "at": COLOR}]},
        {"type": "broll", "t0": BROLL - 0.06, "t1": ZOOM + 0.05,
         "cards": [{"img": "../v3build/broll1.jpg", "x": 765, "y": 300, "r": -9},
                   {"img": "../v3build/broll2.jpg", "x": 800, "y": 360, "r": 4},
                   {"img": "../v3build/broll3.jpg", "x": 770, "y": 430, "r": 11}]},
        {"type": "zoombox", "t0": ZOOM - 0.12, "t1": ZOOM + 0.6},
        {"type": "music", "t0": MUSIC - 0.04, "t1": RW0 + 0.3, "stop": RW0, "title": "golden hour groove"},
        {"type": "grade", "on": [[COLOR - 0.02, 0.7, 1], [AFTER - 0.04, 0.32, 1]], "off": [[RW0 + 0.05, 0.5, -1]]},
        {"type": "typebar", "t0": TYPE0 - 0.12, "t1": TYPE1 + 0.3, "y": 1100, "text": "make it unforgettable",
         "type_at": TYPE0, "send_at": TYPE1 - 0.05},
        {"type": "popout", "t0": POP0, "t1": POP1, "close": 0.6, "open": 0.42,
         "rect": [96, 400, 984, 1240], "title": "Vibe Editor", "title_at": VE - 0.02, "sub": "a plugin for Claude",
         "sub_at": w(53) - 0.05},
        {"type": "rewind", "t0": RW0, "t1": RW1},
        {"type": "endsweep", "t0": T - 0.72, "t1": T + 0.1},
    ]
    story = {"job": JOB, "fps": FPS, "W": 1080, "H": 1920, "T": round(T, 4), "N": len(frames),
             "frames": frames, "heads": heads, "captions": caps, "raw_sessions": raw_sessions, "elements": els,
             "cuts": [round(o, 3) for o in tm.offs[1:]], "src": f"../v2build/{JOB}/src",
             "moments": {"A2": A2, "SEND": SEND, "CAP": CAP, "BROLL": BROLL, "ZOOM": ZOOM, "MUSIC": MUSIC,
                         "COLOR": COLOR, "TYPE0": TYPE0, "TYPE1": TYPE1, "VE": VE, "POP0": POP0, "POP1": POP1,
                         "RW0": RW0, "RW1": RW1, "AFTER": AFTER}}
    sp = os.path.join(OUT, "story.json")
    if os.path.exists(sp):  # keep the assets3.py results (contours, waveform) across re-runs
        old = json.load(open(sp))
        for k in ("contours", "wave"):
            if k in old:
                story[k] = old[k]
    json.dump(story, open(sp, "w"))
    print(json.dumps(story["moments"]))
    print(f"{len(frames)} frames, T={T:.2f}")


if __name__ == "__main__":
    main()
