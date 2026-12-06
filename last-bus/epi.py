"""Generic episode timeline (ENGINE - do not edit per episode).

Loads the episode named by the EPISODE_DIR env var (e.g. episodes/door02) and exposes:
  F(raw)            raw narration time -> final timeline time (dread beats inserted)
  at(phrase, n=1)   final time when the n-th occurrence of `phrase` starts being spoken
  end(phrase, n=1)  final time when it finishes
  DUR, T_TITLE, BADGE, STUTTERS, FLASHES, captions(), words()

An episode folder contains: episode.py (config), shots.py, script.txt, audio/words.json, audio/vo.mp3.
episode.py must define:
  NUMBER (int), SLUG, TITLE, BADGE ("DOOR 4/13"),
  GAPS   = [("phrase that ends a line", seconds), ...]   silent beats inserted AFTER that phrase
  CHUNKS = "caption | chunks | separated by bars"       must cover every word of the script, 1-3 words each
  RED    = "the one chunk shown in red"
  SCARES = ["phrase", ...]   a 2-frame stutter + red flash lands on the start of each phrase
  END_HOLD (s after last word before the end card), TITLE_HOLD (end card length)
"""
import os, json, re, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__))
EP_DIR = os.path.join(HERE, os.environ.get("EPISODE_DIR", "episodes/ep01"))
FPS = 30


def _load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


cfg = _load("episode_cfg", os.path.join(EP_DIR, "episode.py"))
NUMBER = cfg.NUMBER
BADGE = getattr(cfg, "BADGE", f"NIGHT {cfg.NUMBER}/13")
VO_OFFSET = getattr(cfg, "VO_OFFSET", 1.6)     # the three knocks come first
END_HOLD = getattr(cfg, "END_HOLD", 4.0)
TITLE_HOLD = getattr(cfg, "TITLE_HOLD", 4.2)
VO_FILE = os.path.join(EP_DIR, "audio/vo.mp3")


def _norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


RAW = json.load(open(os.path.join(EP_DIR, "audio/words.json")))
_NW = [_norm(w["w"]) for w in RAW]


def _find(phrase, n=1):
    toks = [_norm(t) for t in phrase.split() if _norm(t)]
    hits = 0
    for i in range(len(_NW) - len(toks) + 1):
        if _NW[i:i + len(toks)] == toks:
            hits += 1
            if hits == n:
                return i, i + len(toks) - 1
    raise KeyError(f"phrase not in narration: {phrase!r} (occurrence {n})")


def _gap_points():
    pts = []
    for phrase, secs in getattr(cfg, "GAPS", []):
        _, j = _find(phrase)
        nxt = RAW[j + 1]["s"] if j + 1 < len(RAW) else RAW[j]["e"] + 0.3
        pts.append(((RAW[j]["e"] + nxt) / 2, secs))
    return sorted(pts)


GAP_PTS = _gap_points()
VO_END_RAW = RAW[-1]["e"]


def F(t):
    return VO_OFFSET + t + sum(g for p, g in GAP_PTS if t >= p)


def at(phrase, n=1):
    i, _ = _find(phrase, n)
    return F(RAW[i]["s"])


def end(phrase, n=1):
    _, j = _find(phrase, n)
    return F(RAW[j]["e"])


T_TITLE = round(F(VO_END_RAW) + END_HOLD, 3)
DUR = round(T_TITLE + TITLE_HOLD, 2)
SCARE_TIMES = [at(p) for p in getattr(cfg, "SCARES", [])]
STUTTERS = [(t - 0.02, 0.4) for t in SCARE_TIMES]
FLASHES = [(t, 0.07) for t in SCARE_TIMES]


def words():
    return [dict(w=w["w"], s=F(w["s"]), e=F(w["e"])) for w in RAW]


FUNC = {"the", "a", "an", "in", "on", "at", "for", "with", "and", "so", "he", "to", "of", "my", "i", "it", "her",
        "his", "our", "was", "into", "from", "by", "as", "but", "or", "is", "be", "that", "this", "every", "no"}


YEARS = [("NINETEEN SEVENTY-NINE", "1979"), ("NINETEEN NINETY-SIX", "1996"), ("FORTY-FOUR SEVENTEEN", "4417"),
         ("ELEVEN-FORTY", "11:40"), ("ELEVEN FORTY-SEVEN", "11:47"), ("ELEVEN FIFTY-TWO", "11:52"),
         ("ELEVEN FIFTY-THREE", "11:53"), ("ELEVEN FIFTY-EIGHT", "11:58"), ("TWELVE-OH-FOUR", "12:04"),
         ("TWELVE-OH-SEVEN", "12:07"), ("TWELVE-TEN", "12:10"), ("TWELVE-ELEVEN", "12:11"), ("TWELVE-TWELVE", "12:12"),
         ("TWELVE-THIRTEEN", "12:13"), ("TWELVE THIRTEEN", "12:13")]


def red_span():
    red = getattr(cfg, "RED", "")
    if not red:
        return set()
    i, j = _find(red, getattr(cfg, "RED_N", 1))
    return set(range(i, j + 1))


def auto_chunks():
    """1-3 word caption chunks (lists of word indices): break at punctuation, never end a chunk on a
    little word, and keep the episode's RED phrase as its own chunk."""
    red = red_span()
    chunks, cur = [], []
    for k, w in enumerate(RAW):
        if red and k == min(red) and cur:
            chunks.append(cur)
            cur = []
        cur.append(k)
        if red and k in red:
            if k == max(red):
                chunks.append(cur)
                cur = []
            continue
        punct = bool(re.search(r"[.,!?;:\u2026\"]+$", w["w"]))
        if punct or (red and k + 1 == min(red)):
            chunks.append(cur)
            cur = []
        elif len(cur) == 3:
            nxt_ends = k + 1 < len(RAW) and re.search(r"[.,!?;:\u2026\"]+$", RAW[k + 1]["w"])
            if _norm(RAW[cur[-1]]["w"]) in FUNC and nxt_ends:
                chunks.append(cur[:1])          # "Dad | called it luck." instead of "Dad called | it luck."
                cur = cur[1:]
            elif _norm(RAW[cur[-1]]["w"]) in FUNC:
                last = cur.pop()
                chunks.append(cur)
                cur = [last]
            else:
                chunks.append(cur)
                cur = []
    if cur:
        chunks.append(cur)
    out = []
    for c in chunks:   # red chunks may exceed 3 words only if the phrase itself does
        while len(c) > 3 and not (red and set(c) <= red):
            out.append(c[:3])
            c = c[3:]
        out.append(c)
    return out


def _manual_chunks():
    parts = [p.split() for p in cfg.CHUNKS.split("|") if p.strip()]
    if sum(map(len, parts)) != len(RAW):
        raise ValueError(f"CHUNKS has {sum(map(len, parts))} words, narration has {len(RAW)}")
    out, i = [], 0
    for p in parts:
        out.append(list(range(i, i + len(p))))
        i += len(p)
    return out


def captions():
    ws = words()
    chunks = _manual_chunks() if getattr(cfg, "CHUNKS", None) else auto_chunks()
    red = red_span()
    caps = []
    for k, idx in enumerate(chunks):
        raw = " ".join(ws[i]["w"] for i in idx)
        text = raw.upper().replace("...", "\u2026")
        text = re.sub(r'["\u201c\u201d]', "", text)
        for a, b in YEARS + list(getattr(cfg, "CAPTION_REPLACE", [])):
            text = text.replace(a, b)
        text = re.sub(r"[,.:;]+$", "", text).strip()
        start = ws[idx[0]]["s"] - 0.04
        stop = ws[idx[-1]]["e"] + 0.45
        if k + 1 < len(chunks):
            stop = min(stop, ws[chunks[k + 1][0]]["s"] - 0.04)
        caps.append(dict(text=text, s=start, e=stop, red=bool(red) and bool(set(idx) & red)))
    # stretches where the words are already on screen (painted rules, a letter): no burned-in caption
    hide = [(at(a), at(b)) for a, b in getattr(cfg, "HIDE_CAPTIONS", [])]
    return [c for c in caps if not any(h0 - 0.05 <= c["s"] < h1 - 0.05 for h0, h1 in hide)]


if __name__ == "__main__":
    print(f"{cfg.TITLE}: DUR {DUR}s, end card at {T_TITLE}s, scares at {[round(t, 2) for t in SCARE_TIMES]}")
    for c in captions():
        print(f'{c["s"]:6.2f}-{c["e"]:6.2f} {"*" if c["red"] else " "} {c["text"]}')
