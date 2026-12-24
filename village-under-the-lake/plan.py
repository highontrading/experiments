#!/usr/bin/env python3
"""Turn plan/shots.txt into timed shot lists: plan/01.json ... plan/10.json.

A shot starts on words of the recorded narration, so its time comes from the recording.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD, HOLD, CARD = 0.8, 1.2, 2.6          # seconds before the voice, after it, and for the end card
PARTS = [
    ("The First Light", "Would you pick it up?"), ("Wrong Number", "Who do you think \u201cher\u201d is?"),
    ("Forty Feet Down", "Would you have looked into the second window?"), ("The List", "Would you stay, or run?"),
    ("One Anklet", "Who is Meeru?"), ("Number Six", "When did you guess?"), ("Ten Locked Doors", "Go back to Part 2. What did we show you?"),
    ("Inside the Wall", "Was Baba right to stay silent?"), ("Nine Lamps", "Did the nine people push him?"),
    ("The Tenth Lamp", "Would you have opened the door for him?")]
plain = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def find(words, phrase, start):
    want, have = [plain(w) for w in phrase.split() if plain(w)], [plain(w["w"]) for w in words]
    for i in range(start, len(have) - len(want) + 1):
        if have[i:i + len(want)] == want:
            return i
    raise SystemExit(f"not in the narration after word {start}: {phrase}")


def part(number, lines):
    words = json.load(open(os.path.join(HERE, "audio", f"{number:02d}", "words.json")))
    shots, k, voice_end = [], 0, LEAD + words[-1]["e"]
    for line in lines:
        phrase, place, camera, picture, light = [p.strip() for p in line.split("|")]
        i = 0 if phrase == "*" else find(words, phrase, k)
        k = i + 1
        shots.append(dict(start=0.0 if phrase == "*" else round(LEAD + words[i]["s"] - .15, 2), first=i, set=place, camera=camera, picture=picture, light=light))
    for a, b in zip(shots, shots[1:] + [None]):
        a["end"] = b["start"] if b else round(voice_end + HOLD, 2)
        a["says"] = " ".join(w["w"] for w in words[a.pop("first"):(b["first"] if b else len(words))])
    title, question = PARTS[number - 1]
    return dict(number=number, title=title, question=question, length=round(voice_end + HOLD + CARD, 1), shots=shots)


if __name__ == "__main__":
    blocks = re.split(r"^## (\d+)\n", open(os.path.join(HERE, "plan", "shots.txt")).read(), flags=re.M)[1:]
    total, sets = 0, {}
    for n, body in zip(blocks[::2], blocks[1::2]):
        e = part(int(n), [l for l in body.splitlines() if l.strip()])
        json.dump(e, open(os.path.join(HERE, "plan", f"{int(n):02d}.json"), "w"), indent=1, ensure_ascii=False)
        spans = [s["end"] - s["start"] for s in e["shots"]]
        total += e["length"]
        for s in e["shots"]:
            sets[s["set"]] = sets.get(s["set"], 0) + s["end"] - s["start"]
        print(f'{n:>2} {e["title"]:<18} {e["length"]:5.1f} s  {len(spans)} shots, {min(spans):.1f} to {max(spans):.1f} s')
    print(f"total {total:.0f} s;", ", ".join(f"{k} {v:.0f} s" for k, v in sorted(sets.items(), key=lambda x: -x[1])))
