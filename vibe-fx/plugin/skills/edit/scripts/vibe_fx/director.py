"""VIBE FX director: reads the shot, chooses the template, finds the effect that carries a spoken idea, and refuses
edits that look like slop (two effects saying the same thing, effects stacked back to back, effects that don't fit
the shot).

    shot(video, cache_dir)            -> {"framing": full|half|close, "camera": locked|moving, "light": bool, ...}
    templates()                       -> [{id, pack, name, effects: [ids]}]   (the library's reels, as recipes)
    rank_templates(shot, colour)      -> templates best first, with why
    pick(meaning, ...)                -> effects that say `meaning`, best first, that fit the shot
    review(fx_events, shot, dur, ...) -> [(level, message)]   level: "error" | "warn"

Every effect carries (from tools/fxmeta.py, merged into catalog.json by tools/build.py):
    meanings  ideas it expresses, first = primary      fit     "any" | "full" (needs a head-to-toe shot)
    camera    "any" | "locked" (rebuilds the empty room) role    "hero" (transforms the picture) | "accent"
"""
import json
import os
import subprocess

from . import bridge

MEANINGS = {
    "hook": "opening hook / intro", "number": "a number, stat or result", "money": "money, price, sale",
    "time": "time passing, deadline, routine", "list": "a list, steps, tips", "compare": "before/after, versus, a choice",
    "reveal": "a reveal or surprise", "emphasis": "one key word or claim", "quote": "a quote, term or aside",
    "question": "a question or poll", "idea": "an idea, insight, realisation", "growth": "growth, progress, success",
    "struggle": "failure, problem, stress", "comeback": "resilience, comeback, healing",
    "feeling": "emotion, mood, calm, love, humour", "memory": "memory, story, nostalgia",
    "tech": "app, phone, AI, online, social", "creative": "art, design, music, making",
    "focus": "look at this, attention, detail", "energy": "hype, speed, impact",
    "transition": "topic or scene change", "ending": "ending, call to action, sign-off",
    "identity": "introducing a person, brand or product",
}

ANCHOR_MIN = 0.45   # smallest scale the person anchoring may use (see bridge.anchor)

# pacing (seconds): what keeps an edit premium instead of busy
MIN_GAP = 2.0          # clean footage between two effect windows
SAME_MEANING_GAP = 8.0  # the same idea shown twice needs this much air (or it reads as a repeat)
SECONDS_PER_FX = 3.5    # at most one effect per this many seconds on average
HERO_GAP = 4.0          # two full-picture (hero) effects need this much space


# --------------------------------------------------------------------------- shot

def _frames(video, n=6, w=270, rf=None):
    import cv2
    import numpy as np
    from vibe_engine.core import ffmpeg
    ff = ffmpeg()
    try:
        dur = float(subprocess.run([ff.replace("ffmpeg", "ffprobe") if ff.endswith("ffmpeg") else "ffprobe", "-v", "error",
                                    "-show_entries", "format=duration", "-of", "csv=p=0", video],
                                   capture_output=True, text=True).stdout.strip() or 0)
    except Exception:
        dur = 0
    out = []
    for i in range(n):
        t = dur * (i + 0.5) / n if dur else 0
        # straight to a 9:16 crop, the way the edit will frame it
        x = 0.5
        if rf:
            from vibe_engine.fx_video import track_x
            x = track_x(rf, at=t) if rf.get("mode") == "track" else float(rf.get("x", 0.5))
        h = w * 16 // 9
        vf = (f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=area,"
              f"crop={w}:{h}:(iw-{w})*{x:.4f}:(ih-{h})*0.5")
        r = subprocess.run([ff, "-v", "error", "-ss", f"{t:.2f}", "-i", video, "-frames:v", "1", "-vf", vf,
                            "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
        if len(r.stdout) == w * (w * 16 // 9) * 3:
            out.append(np.frombuffer(r.stdout, np.uint8).reshape(w * 16 // 9, w, 3))
        if not dur:
            break
    if not out:
        raise RuntimeError(f"could not read frames from {video}")
    _ = cv2
    return out


FACE_URL = "https://huggingface.co/opencv/face_detection_yunet/resolve/main/face_detection_yunet_2023mar.onnx"


def _face_model():
    """YuNet face detector (OpenCV Zoo, MIT), ~230 KB, downloaded once next to the cut-out model."""
    import urllib.request
    from vibe_engine.core import user_cache
    p = os.path.join(user_cache(), "yunet.onnx")
    if os.path.exists(p) and os.path.getsize(p) > 100_000:
        return p
    tmp = p + ".part"
    try:
        with urllib.request.urlopen(FACE_URL, timeout=60) as r, open(tmp, "wb") as f:
            f.write(r.read())
        if os.path.getsize(tmp) < 100_000:
            raise IOError("download incomplete")
        os.replace(tmp, p)
        return p
    except Exception:
        try:
            os.remove(tmp)
        except OSError:
            pass
        return None


def _face_heights(frames):
    """Face box height / frame height per frame (None where no face)."""
    import cv2
    mp = _face_model()
    if not mp:
        return []
    h, w = frames[0].shape[:2]
    det = cv2.FaceDetectorYN.create(mp, "", (w, h), 0.6, 0.3, 5000)
    out = []
    for f in frames:
        _, faces = det.detect(cv2.cvtColor(f, cv2.COLOR_RGB2BGR))
        out.append(float(max(faces[:, 3])) / h if faces is not None and len(faces) else None)
    return out


def face_boxes(frames_bgr):
    """[(x, y, w, h) or None] per BGR frame: the largest face."""
    import cv2
    mp = _face_model()
    if not mp or not frames_bgr:
        return [None] * len(frames_bgr)
    out, det, size = [], None, None
    for f in frames_bgr:
        h, w = f.shape[:2]
        if (w, h) != size:
            det, size = cv2.FaceDetectorYN.create(mp, "", (w, h), 0.6, 0.3, 5000), (w, h)
        _, faces = det.detect(f)
        if faces is None or not len(faces):
            out.append(None)
            continue
        x, y, fw, fh = max(faces, key=lambda r: r[2] * r[3])[:4]
        out.append((int(x), int(y), int(fw), int(fh)))
    return out


def covers_face(src_paths, fx_paths):
    """Share of sampled frames where the rendered effect paints over the speaker's face (compared with the plain
    footage frame). Accent graphics should never do that."""
    import cv2
    import numpy as np
    pairs = [(cv2.imread(a), cv2.imread(b)) for a, b in zip(src_paths, fx_paths)]
    pairs = [(a, b) for a, b in pairs if a is not None and b is not None]
    if not pairs:
        return 0.0
    boxes = face_boxes([a for a, _ in pairs])
    hit = n = 0
    for (a, b), bx in zip(pairs, boxes):
        if not bx or bx[3] < 0.06 * a.shape[0]:    # no speaker, or only a tiny face in a picture/screen
            continue
        if b.shape != a.shape:
            b = cv2.resize(b, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_AREA)
        x, y, w, h = bx
        x0, y0 = max(0, x), max(0, y)
        ra = cv2.cvtColor(a[y0:y + h, x0:x + w], cv2.COLOR_BGR2GRAY).astype(np.int16)
        rb = cv2.cvtColor(b[y0:y + h, x0:x + w], cv2.COLOR_BGR2GRAY).astype(np.int16)
        if ra.size == 0:
            continue
        n += 1
        # a pixel counts as covered when it changed a lot; the face is covered when a third of it is
        if (np.abs(ra - rb) > 40).mean() > 0.33:
            hit += 1
    return hit / n if n else 0.0


# face height as a share of the 9:16 frame: a head-to-toe shot (standing or seated) stays under ~0.17
FULL_MAX, HALF_MAX = 0.17, 0.30


def shot(video, cache_dir=None):
    """Framing, camera and light of a video, from a few frames and the person matte. Cached per file."""
    st = os.stat(video)
    key = f"{os.path.abspath(video)}|{st.st_size}|{int(st.st_mtime)}|2"
    p = os.path.join(cache_dir, "shot.json") if cache_dir else None
    if p and os.path.exists(p):
        try:
            d = json.load(open(p, encoding="utf-8"))
            if d.get("key") == key:
                return d["shot"]
        except Exception:
            pass
    import numpy as np
    from . import framing as _fr
    try:
        fr = _fr.analyse(video, cache_dir)
    except Exception:
        fr = {"kind": "talking", "reframe": None, "say": ""}
    frames = _frames(video, w=360, rf=fr.get("reframe"))
    sess, iname = bridge._modnet()
    heads, people, bgs, masks = [], 0, [], []
    for rgb in frames:
        _, al = bridge._mask(sess, iname, rgb, None, 256)
        masks.append(al)
        row = bridge._track_row(al)
        if row:
            people += 1
            hx, top, hw, chin = row["head"]
            x0, y0, x1, y1 = row["body"]
            heads.append({"head_h": (chin - top) / 1920.0, "top": top / 1920.0, "bottom": y1 / 1920.0,
                          "width": (x1 - x0) / 1080.0})
        bgs.append(rgb.astype(np.int16))
    person = people >= max(1, len(frames) // 2) and fr["kind"] != "product"
    framing = "none"
    faces = [f for f in _face_heights(frames) if f]
    if person:
        if faces:
            fh = float(np.median(faces))
            framing = "full" if fh < FULL_MAX else "half" if fh < HALF_MAX else "close"
        else:   # no face found (turned away, covered): can't tell, so don't hold any effect back
            framing = "full"
    # camera: how much the background (outside every matte) changes between the sampled frames
    moving = 0.0
    if len(bgs) > 1:
        bgmask = np.ones(masks[0].shape, bool)
        for m in masks:
            bgmask &= m < 0.1
        if bgmask.mean() > 0.15:
            diffs = [float(np.abs(bgs[i + 1] - bgs[i]).mean(-1)[bgmask].mean()) for i in range(len(bgs) - 1)]
            moving = float(np.median(diffs))
    luma = float(np.mean([f.mean() for f in frames]))
    out = {"person": person, "framing": framing, "camera": "moving" if moving > 9 else "locked",
           "camera_score": round(moving, 1), "light": luma > 140,
           "face_h": round(float(np.median(faces)), 3) if faces else None,
           "kind": fr["kind"], "reframe": fr.get("reframe"), "kind_say": fr.get("say", "")}
    out["fits"] = {"full": framing == "full", "locked": out["camera"] == "locked"}
    out["say"] = describe(out)
    if p:
        os.makedirs(cache_dir, exist_ok=True)
        json.dump({"key": key, "shot": out}, open(p, "w", encoding="utf-8"), indent=1)
    return out


def describe(s):
    if s.get("kind") == "product" or not s["person"]:
        return s.get("kind_say") or "no person in shot: effects that cut out or follow a person are left out"
    if s.get("kind") == "podcast":
        return s["kind_say"]
    f = {"full": "full body in frame (every effect fits)",
         "half": "half body / waist up: effects re-anchor to the person; a few drawn for wide shots are left out",
         "close": "close-up: effects drawn for wide shots are left out"}[s["framing"]]
    c = "" if s["camera"] == "locked" else "; the camera moves, so effects that rebuild the empty room are left out"
    return f + c


def fits(m, s):
    """(ok, why) — does effect meta `m` fit shot `s`?"""
    if not s:
        return True, ""
    needs = set(m.get("needs") or [])
    if not s.get("person") and needs & {"cut", "head", "plate"}:
        return False, "needs a person in shot"
    if not s.get("person") and m.get("fit") == "full":
        return False, "drawn around a person, and nobody is in shot"
    if m.get("fit") == "full" and s.get("framing") not in ("full", None):
        # effects drawn around the library's model are re-anchored onto the creator (bridge.anchor) as long as the
        # creator is not more than ~2.2x closer than the model was
        ref = bridge.pack_face(m.get("pack"))
        fh = s.get("face_h")
        if not (ref and fh and ref[2] / (fh * 1920.0) >= ANCHOR_MIN):
            return False, f"drawn around a wider shot than this one ({s.get('framing')}): the person is too close"
    if m.get("camera") == "locked" and s.get("camera") == "moving":
        return False, "needs a still camera (it rebuilds the empty room)"
    return True, ""


# --------------------------------------------------------------------------- templates

def templates():
    root = bridge.web_root()
    p = os.path.join(root, "templates.json") if root else ""
    if not p or not os.path.exists(p):
        return []
    return json.load(open(p, encoding="utf-8"))


def template(tid):
    for t in templates():
        if t["id"] == tid or t.get("name", "").lower() == str(tid).lower():
            return t
    return None


def rank_templates(s, colour, cat):
    """colour: palette.match() result. Best first: the pack made for footage like this, then how many of the
    template's effects fit the shot."""
    prank = {k: i for i, (k, _) in enumerate(colour["packs"])} if colour else {}
    out = []
    for t in templates():
        eff = [cat[e] for e in t["effects"] if e in cat]
        ok = sum(1 for m in eff if fits(m, s)[0])
        score = -3.0 * prank.get(t["pack"], 3) + 1.0 * ok
        out.append(dict(t, fit=ok, total=len(eff), score=score))
    out.sort(key=lambda x: -x["score"])
    return out


# --------------------------------------------------------------------------- picking

def pick(meaning, cat, s=None, packs=(), tpl=None, exclude=(), recent_cats=(), n=6):
    """Effects that carry `meaning`, best first: the template's own effects, then its pack, then the other packs
    given (colour order). Never an effect that doesn't fit the shot or is already in the edit."""
    tset = set((tpl or {}).get("effects") or [])
    pack_rank = {p: i for i, p in enumerate(packs)}
    rows = []
    for eid, m in cat.items():
        if eid in exclude:
            continue
        ms = m.get("meanings") or []
        if meaning not in ms:
            continue
        ok, _ = fits(m, s)
        if not ok:
            continue
        if packs and m.get("pack") not in pack_rank and eid not in tset:
            continue
        score = (0 if eid in tset else 10) + pack_rank.get(m.get("pack"), 5) * 2 + ms.index(meaning) * 1.5
        if m.get("cat") in recent_cats:
            score += 2          # vary the kind of graphic
        if m.get("status") == "beta":
            score += 3
        rows.append((score, eid, m))
    rows.sort(key=lambda r: (r[0], r[1]))
    return [(eid, m, eid in tset) for _, eid, m in rows[:n]]


# --------------------------------------------------------------------------- review

def review(items, cat, s, duration, words=True, cuts=()):
    """items: [{"effect", "a", "b", "meaning"?, "at"}] in output seconds (sorted or not).
    Returns [(level, message)]. Errors must be fixed; warnings are taste notes."""
    out = []
    items = sorted(items, key=lambda x: x["a"])
    seen = {}
    for i, it in enumerate(items):
        eid, a, b = it["effect"], it["a"], it["b"]
        m = cat.get(eid) or {}
        tag = f"{m.get('name', eid)} at {a:.1f}s"
        ok, why = fits(m, s)
        if not ok:
            out.append(("error", f"{tag} doesn't fit this video: {why}. Use `fx-pick` for one that does."))
        for c in cuts or ():
            if a + 0.1 < c < b - 0.1:
                out.append(("warn", f"{tag} runs across a camera switch to the other speaker at {c:.1f}s: move it "
                                    f"so it starts after the switch, or shorten it."))
        if eid in seen:
            out.append(("error", f"{tag} is used twice (also at {seen[eid]:.1f}s): never repeat an effect."))
        seen.setdefault(eid, a)
        meaning = it.get("meaning") or (m.get("meanings") or [""])[0]
        if it.get("meaning") and it["meaning"] not in (m.get("meanings") or []):
            out.append(("warn", f"{tag} is labelled '{it['meaning']}' but the effect is made for "
                                f"{', '.join(m.get('meanings') or []) or 'other ideas'}: check it really says that."))
        if words and not isinstance(it.get("at"), str) and not eid.startswith("vx_"):
            out.append(("warn", f"{tag} is placed by seconds, not on the spoken phrase it illustrates."))
        for prev in items[:i]:
            pm = cat.get(prev["effect"]) or {}
            gap = a - prev["b"]
            if gap < MIN_GAP:
                out.append(("error", f"{tag} comes {max(gap, 0):.1f}s after {pm.get('name', prev['effect'])}: "
                                     f"leave at least {MIN_GAP:.0f}s of clean footage between effects."))
            pmean = prev.get("meaning") or (pm.get("meanings") or [""])[0]
            if meaning and pmean == meaning and a - prev["a"] < SAME_MEANING_GAP:
                out.append(("error", f"{tag} and {pm.get('name', prev['effect'])} both say '{meaning}' "
                                     f"{a - prev['a']:.1f}s apart: that is the same idea twice. Keep the stronger one."))
            if m.get("role") == "hero" and pm.get("role") == "hero" and 0 <= a - prev["b"] < HERO_GAP:
                out.append(("warn", f"{tag} and {pm.get('name', prev['effect'])} are both full-picture effects "
                                    f"close together: let the footage breathe."))
        if i and (cat.get(items[i - 1]["effect"]) or {}).get("cat") == m.get("cat") and a - items[i - 1]["b"] < 4:
            out.append(("warn", f"{tag}: two {m.get('cat')} effects in a row, vary the kind of graphic."))
    if items and duration:
        cap = max(1, int(duration / SECONDS_PER_FX))
        if len(items) > cap:
            out.append(("error", f"{len(items)} effects in {duration:.0f}s is too busy (at most {cap}): keep only the "
                                 f"moments the script really needs."))
    return out


# --------------------------------------------------------------------------- draft ("AI decides")
# What a spoken line is about, from the words themselves. Used to draft an edit; the editor (Claude) then reads the
# draft against the script and keeps, swaps or drops each beat.
import re as _re

SPOKEN = {
    "number": r"\b(\d[\d,.]*\s*(%|k|x|m)?|percent|half|double|triple|twice|ten|hundred|thousand|million|billion|"
              r"two|three|four|five|six|seven|eight|nine|times)\b",
    "money": r"(\$|₹|€|£)|\b(money|price|cost|paid|pay|earn\w*|revenue|sales?|profit|rupees|dollars|budget|cheap|expensive)\b",
    "time": r"\b(seconds?|minutes?|hours?|days?|weeks?|months?|years?|morning|tonight|deadline|routine|every day|daily|"
            r"yesterday|tomorrow)\b",
    "list": r"\b(first(ly)?|second(ly)?|third(ly)?|step|steps|tips?|reasons?|ways|number one|rules?|mistakes? (i|you))\b",
    "compare": r"\b(vs|versus|instead|compared|than|before|after|difference|same (video|thing)|either|or not)\b",
    "reveal": r"\b(secret|nobody (tells|talks)|truth|here'?s the thing|turns out|actually|the real|hidden|reveal\w*)\b",
    "question": r"\?|^(why|what|how|do you|did you|have you|would you|is it|are you)\b",
    "struggle": r"\b(fail\w*|mistake\w*|problem|killing|kills|wrong|struggl\w*|stuck|hard|broke|losing|lost|worst|bad)\b",
    "growth": r"\b(grow\w*|views|followers|better|results?|success\w*|win\w*|scale|more|boost\w*|level up)\b",
    "tech": r"\b(app|phone|ai|reels?|instagram|tiktok|youtube|post\w*|algorithm|online|website|software|chatgpt|claude)\b",
    "idea": r"\b(idea|realis\w*|realiz\w*|insight|the key|the trick|think|mindset|strategy|plan)\b",
    "ending": r"\b(follow|comment|save this|share|link in|dm me|subscribe|that'?s it|see you)\b",
    "emphasis": r"\b(never|always|everyone|nobody|only|must|biggest|best|stop)\b",
}
_SPOKEN = {k: _re.compile(v, _re.I) for k, v in SPOKEN.items()}
# how strongly a meaning deserves a visual when it shows up (a number on screen helps more than a generic claim)
WEIGHT = {"number": 3.0, "money": 3.0, "compare": 2.6, "list": 2.4, "question": 2.2, "reveal": 2.4, "time": 1.6,
          "struggle": 1.8, "growth": 1.8, "tech": 1.4, "idea": 1.6, "ending": 2.0, "emphasis": 1.0, "hook": 3.0}


def lines_from_words(words, gap=0.35):
    """Spoken lines in output time: [{"text", "a", "b", "first_words"}] split at sentence ends and pauses."""
    out, cur = [], []
    for w in words:
        if cur and (w["start"] - cur[-1]["end"] > gap):
            out.append(cur)
            cur = []
        cur.append(w)
        if _re.search(r"[.!?]$", w["text"].strip()):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{"text": " ".join(x["text"].strip() for x in c), "a": c[0]["start"], "b": c[-1]["end"],
             "at": " ".join(x["text"].strip().strip(".,!?") for x in c[:3])} for c in out if c]


def line_meanings(text, first=False, last=False):
    ms = [(WEIGHT[k], k) for k, rx in _SPOKEN.items() if rx.search(text)]
    if first:
        ms.append((WEIGHT["hook"], "hook"))
    if last and not any(k == "ending" for _, k in ms):
        ms.append((1.2, "ending"))
    return [k for _, k in sorted(ms, reverse=True)]


def draft(lines, cat, s, tpl=None, packs=(), duration=None, cuts=(), fx_dur=1.6, max_fx=None, fixed=()):
    """Choose the few lines that most need a visual and an effect for each. Returns
    [{"type": "fx", "effect", "at", "dur", "meaning", "why"}], already passing review() without errors."""
    if not lines:
        return []
    duration = duration or lines[-1]["b"]
    fixed = list(fixed)           # effects already placed (hook title, end card): drafted ones must work around them
    budget = (max_fx or max(1, min(6, int(duration / SECONDS_PER_FX)))) - len(fixed)
    taken = {f.get("meaning") for f in fixed}
    cand = []
    for i, ln in enumerate(lines):
        ms = [x for x in line_meanings(ln["text"], i == 0, i == len(lines) - 1) if x not in taken]
        if not ms:
            continue
        score = WEIGHT.get(ms[0], 1.0) + 0.25 * (len(ms) - 1) + (0.8 if i == 0 else 0)
        cand.append((score, i, ms))
    cand.sort(key=lambda c: (-c[0], c[1]))
    chosen, used, cats = [], set(), []
    for score, i, ms in cand:
        if len(chosen) >= budget:
            break
        ln = lines[i]
        for meaning in ms:
            for eid, m, in_t in pick(meaning, cat, s, packs, tpl, used, recent_cats=cats[-2:], n=8):
                a = ln["a"]
                # podcast: start after a camera switch that falls inside the window
                for c in cuts or ():
                    if a < c < a + fx_dur:
                        a = c + 0.05
                item = {"effect": eid, "a": a, "b": a + fx_dur, "at": ln["at"], "meaning": meaning}
                errs = [x for x in review(sorted(fixed + chosen + [item], key=lambda x: x["a"]), cat, s, duration, cuts=cuts)
                        if (x[0] == "error" and "too busy" not in x[1])
                        or "full-picture" in x[1] or "in a row" in x[1]]
                if errs:
                    continue
                item["why"] = f"\"{ln['text'][:60]}\" → {meaning} → {m['name']}" + (" (template)" if in_t else "")
                chosen.append(item)
                used.add(eid)
                cats.append(m.get("cat"))
                break
            else:
                continue
            break
    chosen.sort(key=lambda x: x["a"])
    return [{"type": "fx", "effect": c["effect"], "at": c["at"], "dur": fx_dur, "meaning": c["meaning"],
             "why": c["why"]} for c in chosen]
