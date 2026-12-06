"""v5 (man): "Vibe Editor studio": the reel is a live editing app.

A hater comment on top, then a full editor window: Claude's agent log, the raw SOURCE (black and white,
BEFORE), the PROGRAM monitor (AFTER) playing the edit, and a multi-track timeline that Claude's cursors fill
clip by clip while the playhead runs. It opens with the camera pulling out of the program monitor and ends
by flying back into it.

Inside the program monitor: a 3D text ring around his head, "Marina" in the sky behind him, photo cards,
editor/timeline toggles switching off, the Claude prompt typing, a glass ribbon spiralling around him while
each edit he names lands as a word, a chat card, "Vibe Editor" behind him with a plugin card, then a raw
black-and-white wipe and the colour wipe back on "watch".

usage: python3 v5/story5.py
"""
import json
import os
import sys

import numpy as np
import soundfile as sf

WS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(WS, "v2"))
import story as V2  # noqa: E402
from prep import SEGMENTS, FPS  # noqa: E402

JOB = "man"
OUT = os.path.join(WS, "v5build")
TAIL = 1.5
TL_END = 26.0  # timeline ruler length (s)


def main():
    os.makedirs(OUT, exist_ok=True)
    words = json.load(open(os.path.join(WS, ".vibe/jobs", JOB, "words.json")))
    tr = json.load(open(os.path.join(WS, "v2build", JOB, "track.json")))
    tm = V2.TM(SEGMENTS[JOB])
    D = tm.total
    T = D + TAIL

    def w(i):
        return round(tm.out(words[i]["start"]), 3)

    def we(i):
        return round(tm.out(words[i]["end"]), 3)

    M = {"MARINA": w(6), "PHONE": w(8), "NOED": w(13), "NOTL": w(15), "GIVE": w(17), "RAW": w(22), "CLAUDE": w(25),
         "TELL": w(28), "CUTS": w(33), "CAPS": w(34), "ZOOMS": w(35), "MUSIC": w(36), "COLOR": w(37), "ALL": w(39),
         "CHAT": w(44), "CALLED": w(49), "VE": w(51), "PLUGIN": w(52), "CL2": w(56), "RAWV": w(57), "RAWW": w(61),
         "WATCH": w(63), "LAST": we(67), "D": round(D, 3), "T": round(T, 3), "END": round(D - 0.45, 3)}

    # ---------------------------------------------------------------- inner camera + frames (soft-focus cuts)
    cam = V2.camera_curve([(0, 1.0), (M["GIVE"] - 0.4, 1.05), (M["CUTS"] - 0.4, 1.03), (M["ZOOMS"], 1.03),
                           (M["ZOOMS"] + 0.3, 1.12), (M["MUSIC"] + 0.3, 1.12), (M["COLOR"] + 0.2, 1.04),
                           (M["CALLED"], 1.04), (M["VE"] + 0.4, 1.13), (M["RAWV"] - 0.1, 1.15), (M["RAWV"] + 0.3, 1.03),
                           (M["WATCH"], 1.03), (M["WATCH"] + 0.6, 1.1), (T, 1.12)])
    frames, heads = V2.frames(JOB, tm, tr, cam, (540, 760))
    N = int(round(T * FPS))
    while len(frames) < N:  # the tail holds on his last frame (the end card covers it)
        frames.append(frames[-1])
        heads.append(heads[-1])

    def dom(ly):
        return ly[1] if len(ly) > 1 and ly[1][1] >= 0.5 else ly[0]

    raw = [dom(ly)[0] for ly in frames]

    # ---------------------------------------------------------------- the timeline Claude builds
    clips = []

    def clip(track, label, t0, t1, lead=1.1):
        clips.append({"track": track, "label": label, "t0": round(t0, 3), "t1": round(t1, 3), "at": round(max(0.55, t0 - lead), 3)})

    clip("3d", "RING", 0.1, M["MARINA"] - 0.05, lead=0.0)
    clip("fx", "ARC", 0.1, M["MARINA"] - 0.1, lead=-0.25)
    clip("text", "MARINA", M["MARINA"] - 0.1, M["PHONE"] - 0.05)
    clip("photos", "PHOTO", M["PHONE"], M["NOED"] - 0.2)
    clip("photos", "PHONE", M["PHONE"] + 0.45, M["NOED"] - 0.2)
    clip("ui", "TOGGLE", M["NOED"] - 0.1, M["GIVE"] - 0.4)
    clip("text", "NO EDITOR", M["NOED"], M["NOTL"] - 0.1)
    clip("text", "NO TIMELINE", M["NOTL"], M["GIVE"] - 0.4)
    clip("ui", "CLAUDE PROMPT", M["GIVE"], M["CUTS"] - 0.5)
    clip("photos", "RAW.MP4", M["RAW"], M["CUTS"] - 0.6)
    clip("fx", "RIBBON", M["CUTS"] - 0.1, M["CALLED"] - 0.35)
    for key, label in (("CUTS", "CUTS"), ("CAPS", "CAPTIONS"), ("ZOOMS", "ZOOMS"), ("MUSIC", "MUSIC"), ("COLOR", "COLOR")):
        clip("text", label, M[key] - 0.05, M[key] + 0.62)
    clip("ui", "CHAT", M["ALL"] - 0.05, M["CALLED"] - 0.3)
    clip("3d", "FLY-THROUGH", M["CALLED"] - 0.05, M["VE"])
    clip("3d", "VIBE EDITOR", M["VE"], M["RAWV"] - 0.2)
    clip("ui", "PLUGIN", M["PLUGIN"] - 0.1, M["RAWV"] - 0.2)
    clip("fx", "B&W", M["RAWV"], M["WATCH"])
    clip("text", "RAW", M["RAWW"] - 0.2, M["WATCH"] - 0.1)
    clip("fx", "COLOR WIPE", M["WATCH"], M["LAST"])
    clip("ui", "END CARD", M["END"], D + TAIL)
    clips.sort(key=lambda c: c["at"])
    # keep each track's placements apart so its cursor has time to travel
    last = {}
    for c in clips:
        c["at"] = round(max(c["at"], last.get(c["track"], -9) + 0.55), 3)
        last[c["track"]] = c["at"]
    clips.sort(key=lambda c: c["at"])

    camkeys = [0.0, M["GIVE"] - 0.4, M["ZOOMS"], M["ZOOMS"] + 0.3, M["COLOR"] + 0.2, M["VE"] + 0.4, M["RAWV"] + 0.3,
               M["WATCH"] + 0.6]

    log = [(0.15, "cam", "camera pulls out of frame 1"), (0.6, "3d", "“vibe editor” on a 3D ring"),
           (M["MARINA"] - 0.9, "text", "“Marina” in the sky, behind him"),
           (M["PHONE"] - 0.8, "photos", "marina photos flick in"),
           (M["NOED"] - 0.9, "ui", "toggles: editor, timeline → off"),
           (M["GIVE"] - 0.9, "ui", "Claude prompt types"),
           (M["RAW"] - 0.6, "photos", "raw.mp4 attached"),
           (M["CUTS"] - 1.0, "fx", "glass ribbon around him"),
           (M["CUTS"] - 0.5, "text", "every edit lands on its word"),
           (M["ALL"] - 0.8, "ui", "chat card · “just by chatting”"),
           (M["CALLED"] - 0.8, "cam", "camera flies through the words"),
           (M["VE"] - 0.4, "3d", "“Vibe Editor” behind him"),
           (M["PLUGIN"] - 0.6, "ui", "plugin card drops in"),
           (M["RAWV"] - 0.6, "fx", "raw version → black & white"),
           (M["WATCH"] - 0.6, "fx", "colour wipe · final reveal")]

    v, sr = sf.read(os.path.join(WS, "v2build", JOB, "voice.wav"), dtype="float32", always_2d=True)
    v = v.mean(1)
    hop = sr // 60
    rms = np.array([np.sqrt((v[i:i + hop] ** 2).mean()) for i in range(0, len(v) - hop, hop)])
    rms = np.clip(rms / (np.percentile(rms, 98) + 1e-9), 0, 1) ** 0.7

    els = {
        "ring": {"t0": 0.0, "t1": M["MARINA"] - 0.05, "text": "vibe editor ✦ claude editing ✦ "},
        "marina": {"t0": M["MARINA"] - 0.08, "t1": M["PHONE"] - 0.02, "sub": "dubai", "word": "Marina"},
        "photos": {"t0": M["PHONE"] - 0.02, "t1": M["NOED"] - 0.15, "shutter": [M["PHONE"] + 0.05, M["PHONE"] + 0.5]},
        "toggles": {"t0": M["NOED"] - 0.12, "t1": M["GIVE"] - 0.3, "off": [w(14), w(16)], "labels": ["editor", "timeline"]},
        "prompt": {"t0": M["GIVE"] - 0.08, "t1": M["CUTS"] - 0.35, "attach_at": M["RAW"], "type_at": M["CLAUDE"] + 0.25,
                   "send_at": we(32) + 0.05, "text": "edit my raw clip — cuts, captions, music"},
        "ribbon": {"t0": M["CUTS"] - 0.15, "t1": M["CALLED"] - 0.3},
        "words": {"lead": "just say", "items": [[M["CUTS"], "cuts"], [M["CAPS"], "captions"], [M["ZOOMS"], "zooms"],
                                                [M["MUSIC"], "music"], [M["COLOR"], "color grade"]], "t1": M["ALL"] - 0.05},
        "chat": {"t0": M["ALL"] - 0.05, "t1": M["CALLED"] - 0.25, "user": "make it feel premium ✨",
                 "reply_at": M["CHAT"] - 0.05, "reply": "Done · 5 edits applied"},
        "fly": {"t0": M["CALLED"] - 0.06, "t1": M["VE"] + 0.05, "text": "it's called"},
        "hero": {"t0": M["VE"] - 0.02, "t1": M["RAWV"] - 0.12},
        "plugin": {"t0": M["PLUGIN"] - 0.1, "t1": M["RAWV"] - 0.12, "press": M["CL2"] + 0.1},
        "bw": {"t0": M["RAWV"] - 0.05, "t1": M["WATCH"] - 0.02, "tag_at": M["RAWW"]},
        "end": {"t0": M["END"], "fly": D - 0.15},
    }
    # extra motion graphics layer (all in the black-purple theme)
    def phrase(a, b):
        ws = [(words[i]["text"].strip(), w(i)) for i in range(a, b + 1)]
        return {"t0": ws[0][1], "t1": we(b), "w": ws}
    els["mg"] = {
        "pin": {"t0": w(3) + 0.02, "t1": M["PHONE"] - 0.12, "name": "Dubai Marina", "coords": "25.0805° N · 55.1403° E"},
        "af": {"t0": M["PHONE"] + 0.02, "t1": M["NOED"] - 0.22},
        "sweeps": [round(o, 3) for o in tm.offs[1:]],
        "burst": M["CLAUDE"] + 0.02,
        "pulse": els["prompt"]["send_at"] + 0.02,
        "checks": {"items": els["words"]["items"], "t1": M["ALL"] + 0.02},
        "underline": M["VE"] + 0.22,
        "confetti": els["plugin"]["press"] + 0.04,
        "rawstrip": {"t0": M["RAWV"] + 0.3, "t1": M["WATCH"] - 0.04, "text": "4K · ISO 400 · 1/50 · LOG · NO GRADE"},
        "play": {"t0": M["WATCH"] + 0.04, "morph": w(64) - 0.02, "done": M["END"] - 0.28},
        "hud": {"t0": 0.0, "t1": M["END"] - 0.1},
        "caps": [phrase(0, 1), phrase(2, 5), phrase(8, 12), phrase(13, 14), phrase(15, 16), phrase(57, 62)],
    }
    # windows where something sits behind him (needs his cut-out)
    cut_windows = [[0.0, M["MARINA"] - 0.05 + 0.3], [M["MARINA"] - 0.1, M["PHONE"] + 0.3],
                   [M["CUTS"] - 0.2, M["CALLED"] - 0.2], [M["VE"] - 0.1, M["RAWV"] + 0.1]]
    story = {"job": JOB, "fps": FPS, "T": round(T, 3), "D": round(D, 3), "N": N, "frames": frames, "heads": heads,
             "raw": raw, "src": f"../v2build/{JOB}/src", "clips": clips, "camkeys": [round(x, 3) for x in camkeys],
             "log": log, "wave": [round(float(x), 3) for x in rms], "els": els, "moments": M, "tl_end": TL_END,
             "cut_windows": cut_windows, "cuts": [round(o, 3) for o in tm.offs[1:]]}
    sp = os.path.join(OUT, "story.json")
    if os.path.exists(sp):
        old = json.load(open(sp))
        if "cutouts" in old:
            story["cutouts"] = old["cutouts"]
    json.dump(story, open(sp, "w"))
    print(json.dumps(M))
    print(f"{N} frames, T={T:.2f}, clips={len(clips)}")


if __name__ == "__main__":
    main()
