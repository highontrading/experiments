"""Build VIBE FX engine plans for every Editing FX v2 style.
   python3 build.py            -> writes /home/user/vfx-ws/plans/<id>.json, prints a uniqueness/overlap report
   python3 build.py --check    -> also runs the engine's `check` on every plan
"""
import importlib, json, os, re, subprocess, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ENGINE_DIR = "/root/.claude/plugins/synced/74f9fb4e-54c6-46fc-b018-a3707af7e8e4_cc95731b-4d6e-4461-a267-c1f8fc836df4/vibe-fx/skills/edit/scripts"
sys.path.insert(0, ENGINE_DIR)
from vibe_engine.core import build_segments, norm_word  # noqa: E402
import dsl  # noqa: E402

WS = "/home/user/vfx-ws"
PLANS = os.path.join(WS, "plans")
CLIPS = ["terrace", "walk", "lounge", "studio"]
FXIDX = {f["id"]: f for f in json.load(open(os.path.join(HERE, "fx.json")))}


def load():
    for c in CLIPS:
        p = os.path.join(HERE, f"styles_{c}.py")
        if os.path.exists(p):
            importlib.import_module(f"styles_{c}")
    return dsl.STYLES


_words, _dur = {}, {}


def clip_words(clip):
    if clip not in _words:
        W = json.load(open(f"{WS}/.vibe/jobs/{clip}/words.json"))
        _words[clip] = W["words"] if isinstance(W, dict) else W
        _dur[clip] = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                           f"{WS}/inbox/{clip}.mp4"], capture_output=True, text=True).stdout)
    return _words[clip], _dur[clip]


def timeline(clip, cuts):
    words, dur = clip_words(clip)
    segs = build_segments(words, dur, cuts)

    def to_out(t):
        o = 0.0
        for a, b in segs:
            if t < a:
                return o
            if t <= b:
                return o + t - a
            o += b - a
        return o
    return to_out, sum(b - a for a, b in segs)


def resolve(clip, cuts, at):
    to_out, total = timeline(clip, cuts)
    if isinstance(at, (int, float)):
        return float(at) if at >= 0 else total + at
    phrase, n = (at.split("#") + ["1"])[:2]
    toks = [norm_word(x) for x in phrase.split()]
    words = clip_words(clip)[0]
    seq = [norm_word(w["text"]) for w in words]
    toks = [t for t in toks if t]
    # same rule as the engine's find_phrase: each word matches if one is a prefix of the other
    hits = [i for i in range(len(seq) - len(toks) + 1)
            if all(seq[i + k] and (seq[i + k].startswith(toks[k]) or toks[k].startswith(seq[i + k])) for k in range(len(toks)))]
    if len(hits) < int(n):
        raise ValueError(f"phrase not found: {at!r}")
    return to_out(words[hits[int(n) - 1]]["start"])


def build(write=True):
    styles = load()
    os.makedirs(PLANS, exist_ok=True)
    notes, ids = [], Counter(s["id"] for s in styles)
    for d in [k for k, v in ids.items() if v > 1]:
        notes.append(f"DUPLICATE id {d}")
    for s in styles:
        p = dsl.plan(s)
        cuts = p["cuts"]
        _, total = timeline(s["clip"], cuts)
        s["dur_out"] = round(total, 2)
        evs = []
        for e in p["events"]:
            try:
                e["_t"] = resolve(s["clip"], cuts, e["at"])
            except ValueError as err:
                notes.append(f"{s['id']}: {err}")
                e["_t"] = None
            if e["type"] == "fx" and e["effect"] not in FXIDX:
                notes.append(f"{s['id']}: unknown fx {e['effect']}")
            evs.append(e)
        fxs = sorted([e for e in evs if e["type"] == "fx" and e["_t"] is not None], key=lambda e: e["_t"])
        for i, e in enumerate(fxs):
            lim = (fxs[i + 1]["_t"] - 0.06) if i + 1 < len(fxs) else total - 0.05
            room = lim - e["_t"]
            if room < 0.7:
                notes.append(f"{s['id']}: fx {e['effect']} has only {room:.2f}s, dropped")
                e["_drop"] = True
            elif e["dur"] > room:
                e["dur"] = round(room, 2)
        for e in evs:
            if e["type"] != "fx" and e["_t"] is not None:
                for f in fxs:
                    if not f.get("_drop") and f["_t"] - 0.05 <= e["_t"] < f["_t"] + f["dur"]:
                        notes.append(f"{s['id']}: {e['type']} at {e['_t']:.2f} sits inside fx {f['effect']} (hidden)")
        p["events"] = [{k: v for k, v in e.items() if not k.startswith("_")} for e in evs if not e.get("_drop")]
        s["plan"] = p
        if write:
            path = os.path.join(PLANS, s["id"] + ".json")
            new = json.dumps(p, indent=1, ensure_ascii=False)
            if not os.path.exists(path) or open(path).read() != new:
                open(path, "w").write(new)
                out = os.path.join(WS, "output", s["id"] + ".mp4")
                if os.path.exists(out):      # plan changed after render -> re-render
                    os.remove(out)
            open(os.path.join(PLANS, s["id"] + ".clip"), "w").write(s["clip"])
    return styles, notes


def report(styles, notes):
    use = Counter(e["effect"] for s in styles for e in s["plan"]["events"] if e["type"] == "fx")
    sets = Counter(tuple(sorted(e["effect"] for e in s["plan"]["events"] if e["type"] == "fx")) for s in styles)
    combo = Counter((s["look"], s["captions"].get("style"), s["music"]) for s in styles if s["clip"] != "studio")
    print(f"{len(styles)} styles · per clip {Counter(s['clip'] for s in styles)} · fx used {len(use)} distinct / {sum(use.values())} uses")
    print("fx used 3+ times:", {k: v for k, v in use.items() if v >= 3})
    print("identical fx sets:", [k for k, v in sets.items() if v > 1])
    print("identical look+caption+music:", [k for k, v in combo.items() if v > 1])
    for n in notes:
        print("NOTE", n)
    for w in demo_text(styles):
        print("DEMO", w)


IGNORED = json.load(open(os.path.join(HERE, "hardcoded.json")))
DEMO = re.compile(r"vibe|velvet|rouge|maison|blush|noir|nocturne|atelier|studio session|lisbon|milano|paris", re.I)


def demo_text(styles):
    """fx whose visible text would be the library's demo copy: a default param left in place, or a param the
    effect ignores (hardcoded.json, found by scanning the effect sources)."""
    out = []
    for s in styles:
        for e in s["plan"]["events"]:
            if e["type"] != "fx":
                continue
            try:
                d = json.loads(FXIDX[e["effect"]].get("params") or "{}")
            except ValueError:
                d = {}
            given = e.get("params") or {}
            ign = IGNORED.get(e["effect"], [])
            for k, v in d.items():
                if not isinstance(v, str):
                    continue
                if k in ign and k in given:
                    out.append(f"{s['id']}: {e['effect']}.{k} is ignored by the effect (shows {v!r})")
                elif k not in given and DEMO.search(v):
                    out.append(f"{s['id']}: {e['effect']}.{k} left as demo text {v!r}")
    return out


def check_all(styles):
    E = os.path.join(ENGINE_DIR, "vibe.py")

    def one(s):
        r = subprocess.run(["python3", E, "check", s["clip"], "--edit", os.path.join(PLANS, s["id"] + ".json")],
                           capture_output=True, text=True, cwd=WS)
        out = (r.stdout + r.stderr).strip().splitlines()
        bad = [l for l in out if l.startswith(("⚠", "❌")) or "unknown" in l.lower()]
        return s["id"], bad
    with ThreadPoolExecutor(4) as ex:
        for sid, bad in ex.map(one, styles):
            for b in bad:
                print("CHECK", sid, b[:220])


if __name__ == "__main__":
    st, nt = build()
    report(st, nt)
    if "--check" in sys.argv:
        check_all([s for s in st if len(sys.argv) < 3 or s["clip"] in sys.argv[2:]])
