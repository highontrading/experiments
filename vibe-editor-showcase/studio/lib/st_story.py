"""Builds the story (timeline data) a style page renders from.

  studio/build/<style>/story.json

Reads the style's style.json:
  job          "man" | "woman"
  camera       zoom keys [[when, scale], ...]; when = seconds or a moment expression like "CUTS", "CUTS+0.3", "w33-0.1"
               (wN = start of word N). Smooth between keys; two keys 0.03 s apart = an instant punch-in.
  focus        [x, y] the zoom centres on (screen px of the 1080x1920 frame), default [540, 760]
  cuts         "soft" (defocus blend across each cut, face-aligned) | "hard" (straight cut: dress it yourself)
  tail         seconds held on the last frame after his/her last word (end card time), default 1.6

Story fields the page gets (window.S): job, fps, D (speech length), T (total), N (frames), frames, heads,
words [{i, text, t, e}], M (named moments), cuts (cut times), wave (voice level, 60 per second),
src (frame folder), cut (cut-out folder), cutset (frame ids that have a cut-out).

usage: python3 studio/lib/st_story.py <style_id>
"""
import json
import math
import os
import re
import sys

import numpy as np
import soundfile as sf

WS = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import importlib.util as _ilu  # noqa: E402
_spec = _ilu.spec_from_file_location("v2story", os.path.join(WS, "v2", "story.py"))
V2 = _ilu.module_from_spec(_spec)
_spec.loader.exec_module(V2)
SEGMENTS, FPS = V2.SEGMENTS, V2.FPS
sys.path.remove(os.path.join(WS, "v2"))  # v2/story.py put it first; keep v2's modules out of the way

STUDIO = os.path.join(WS, "studio")

# named moments per job (word indices into .vibe/jobs/<job>/words.json); "e:" = end of that word
MOMENTS = {
    "man": {"OKAY": 0, "WALK": 4, "DUBAI": 6, "MARINA": 7, "SHOOT": 8, "PHONE": 12, "NOED": 13, "EDITOR": 14,
            "NOTL": 15, "TIMELINE": 16, "GIVE": 17, "RAW": 22, "CLIP": 23, "CLAUDE": 25, "TELL": 28, "WANT": 32,
            "CUTS": 33, "CAPS": 34, "ZOOMS": 35, "MUSIC": 36, "COLOR": 37, "ALL": 39, "CHAT": 44, "CALLED": 50,
            "VE": 51, "PLUGIN": 54, "CL2": 56, "SO": 57, "RAWW": 61, "VERSION": 62, "WATCH": 63, "TURNS": 66,
            "LAST": "e:67"},
    "woman": {"HI": 0, "EVENING": 5, "WALK": 6, "SOCIETY": 9, "FILMING": 12, "PHONE": 16, "TOTALLY": 17,
              "RAW": 18, "NOEDITS": 19, "HAND": 25, "CLAUDE": 28, "DESCRIBE": 31, "EDIT": 33, "WANT": 35,
              "CAPS": 36, "BROLL": 37, "ZOOMS": 38, "MUSIC": 39, "COLOR": 40, "TYPE": 43, "CALLED": 51, "VE": 52,
              "PLUGIN": 54, "CL2": 56, "BEFORE": 60, "STICK": 61, "AFTER": 65, "LAST": "e:65"},
}


def load_words(job, tm):
    raw = json.load(open(os.path.join(WS, ".vibe/jobs", job, "words.json")))
    out = []
    for i, w in enumerate(raw):
        try:
            t, e = tm.out(w["start"]), tm.out(w["end"])
        except ValueError:
            continue  # cut retake
        out.append({"i": i, "text": w["text"].strip(), "t": round(t, 3), "e": round(e, 3)})
    return out


def moment_times(job, words):
    by = {w["i"]: w for w in words}
    M = {}
    for k, v in MOMENTS[job].items():
        if isinstance(v, str) and v.startswith("e:"):
            M[k] = by[int(v[2:])]["e"]
        else:
            M[k] = by[v]["t"]
    return M


def resolve(expr, M, words):
    if isinstance(expr, (int, float)):
        return float(expr)
    m = re.fullmatch(r"\s*([A-Za-z_][A-Za-z0-9_]*)\s*([+-]\s*[0-9.]+)?\s*", expr)
    if not m:
        raise ValueError(f"bad time expression {expr!r}")
    key, off = m.group(1), float((m.group(2) or "0").replace(" ", ""))
    if key in M:
        base = M[key]
    elif re.fullmatch(r"w\d+", key):
        base = next(w["t"] for w in words if w["i"] == int(key[1:]))
    else:
        raise KeyError(f"unknown moment {key!r}; known: {sorted(M)}")
    return base + off


def hard_frames(job, tm, tr, cam, focus):
    """straight cuts: no blend across segment boundaries."""
    N = int(round(tm.total * FPS))
    st = V2.smooth_track(tr)
    out, heads = [], []
    for f in range(N):
        t = f / FPS
        k = max(i for i, o in enumerate(tm.offs) if o <= t + 1e-9)
        src_t = tm.segs[k][0] + (t - tm.offs[k])
        idx = max(1, min(len(tr), int(round(src_t * FPS)) + 1))
        S, TX, TY = V2.compose(cam(t), focus, (1.0, 0.0, 0.0))
        out.append([[idx, 1.0, round(S, 5), round(TX, 2), round(TY, 2), 0.0]])
        h = st[idx - 1]
        heads.append([round(S * h["cx"] + TX, 1), round(S * h["top"] + TY, 1), round(S * h["hw"], 1), round(S * h["chin"] + TY, 1)])
    return out, heads


def build(style_id):
    sdir = os.path.join(STUDIO, "styles", style_id)
    cfg = json.load(open(os.path.join(sdir, "style.json")))
    job = cfg["job"]
    out = os.path.join(STUDIO, "build", style_id)
    os.makedirs(out, exist_ok=True)
    tm = V2.TM(SEGMENTS[job])
    words = load_words(job, tm)
    M = moment_times(job, words)
    D = round(tm.total, 3)
    tail = float(cfg.get("tail", 1.6))
    T = round(D + tail, 3)
    M["D"], M["T"] = D, T
    keys = [(resolve(a, M, words), float(s)) for a, s in cfg.get("camera", [[0, 1.0]])]
    keys.sort()
    cam = V2.camera_curve(keys)
    focus = tuple(cfg.get("focus", [540, 760]))
    tr = json.load(open(os.path.join(WS, "v2build", job, "track.json")))
    if cfg.get("cuts", "soft") == "hard":
        frames, heads = hard_frames(job, tm, tr, cam, focus)
    else:
        frames, heads = V2.frames(job, tm, tr, cam, focus)
    N = int(round(T * FPS))
    while len(frames) < N:
        frames.append(frames[-1])
        heads.append(heads[-1])
    v, sr = sf.read(os.path.join(WS, "v2build", job, "voice.wav"), dtype="float32", always_2d=True)
    v = v.mean(1)
    hop = sr // 60
    rms = np.array([np.sqrt((v[i:i + hop] ** 2).mean()) for i in range(0, len(v) - hop, hop)])
    rms = np.clip(rms / (np.percentile(rms, 98) + 1e-9), 0, 1) ** 0.7
    cutdir = os.path.join(STUDIO, "cache", job, "cut")
    cutset = sorted(int(f[:5]) for f in os.listdir(cutdir)) if os.path.isdir(cutdir) else []
    story = {"style": style_id, "job": job, "fps": FPS, "D": D, "T": T, "N": N, "frames": frames, "heads": heads,
             "words": words, "M": {k: round(v, 3) for k, v in M.items()}, "cuts": [round(o, 3) for o in tm.offs[1:]],
             "wave": [round(float(x), 3) for x in rms],
             "src": os.path.relpath(os.path.join(WS, "v2build", job, "src"), sdir),
             "cut": os.path.relpath(cutdir, sdir), "cutset": cutset, "cfg": cfg.get("page", {})}
    json.dump(story, open(os.path.join(out, "story.json"), "w"))
    print(f"{style_id}: {job} D={D} T={T} N={N} words={len(words)} cut-outs={len(cutset)}")
    return story


if __name__ == "__main__":
    build(sys.argv[1])
