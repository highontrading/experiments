#!/usr/bin/env python3
"""Turn plan/shots.txt into timed shot lists: plan/ep01.json ... plan/ep13.json.

A shot starts on words of the recorded narration, so its time comes from the recording.
    python3 plan.py <folder of the 2D series, for its narration timings>
"""
import json
import os
import re
import runpy
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
EPISODES = os.path.join(sys.argv[1], "episodes")
plain = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def find(words, phrase, start):
    want = [plain(w) for w in phrase.split() if plain(w)]
    have = [plain(w["w"]) for w in words]
    for i in range(start, len(have) - len(want) + 1):
        if have[i:i + len(want)] == want:
            return i
    raise SystemExit(f"not in the narration: {phrase}")


def episode(number, lines):
    folder = os.path.join(EPISODES, f"ep{number:02d}")
    info = runpy.run_path(os.path.join(folder, "episode.py"))
    words = json.load(open(os.path.join(folder, "audio", "words.json")))
    held = {}                                                 # silences added after a phrase
    for phrase, extra in info.get("GAPS", []):
        i = find(words, phrase, 0)
        held[i + len(phrase.split()) - 1] = extra
    at, late = [], info["VO_OFFSET"]
    for i, w in enumerate(words):
        at.append(round(w["s"] + late, 2))
        late += held.get(i, 0)
    voice_end = words[-1]["e"] + late
    length = voice_end + info["END_HOLD"] + info["TITLE_HOLD"]
    shots, k = [], 0
    for line in lines:
        phrase, place, camera, picture, light = [p.strip() for p in line.split("|")]
        if phrase == "*":
            start, i = 0.0, 0
        else:
            i = find(words, phrase, k)
            start, k = max(0, at[i] - .15), i + 1
        shots.append(dict(start=round(start, 2), first=i, set=place, camera=camera, picture=picture, light=light))
    for a, b in zip(shots, shots[1:] + [None]):
        a["end"] = b["start"] if b else round(voice_end + info["END_HOLD"], 2)
        a["says"] = " ".join(w["w"] for w in words[a.pop("first"):(b["first"] if b else len(words))])
    return dict(number=number, title=info["TITLE"], length=round(length, 1), next=info["END_NEXT"], question=info["END_QUESTION"], shots=shots)


if __name__ == "__main__":
    blocks = re.split(r"^## (\d+)\n", open(os.path.join(HERE, "plan", "shots.txt")).read(), flags=re.M)[1:]
    total = 0
    for n, body in zip(blocks[::2], blocks[1::2]):
        e = episode(int(n), [l for l in body.splitlines() if l.strip()])
        json.dump(e, open(os.path.join(HERE, "plan", f"ep{int(n):02d}.json"), "w"), indent=1, ensure_ascii=False)
        spans = [s["end"] - s["start"] for s in e["shots"]]
        total += e["length"]
        print(f'{n:>2} {e["title"]:<22} {e["length"]:5.1f} s  {len(spans)} shots, {min(spans):.1f} to {max(spans):.1f} s')
    print(f"total {total:.0f} s")
