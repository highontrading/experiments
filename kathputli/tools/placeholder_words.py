"""Write an ESTIMATED audio/words.json from script.txt so shots and stills can be built before the real
ElevenLabs narration exists. gen_vo.py overwrites it with real timestamps (and removes PLACEHOLDER)."""
import json, re, sys, os
d = sys.argv[1]
words, t = [], 0.0
for w in open(f"{d}/script.txt").read().split():
    n = len(re.sub(r"[^A-Za-z0-9]", "", w))
    dur = 0.10 + 0.047 * n
    words.append({"w": w, "s": round(t, 3), "e": round(t + dur, 3)})
    t += dur + 0.03
    if w.endswith("..."): t += 0.45
    elif w.endswith((".", "!", "?")): t += 0.32
    elif w.endswith(","): t += 0.15
os.makedirs(f"{d}/audio", exist_ok=True)
json.dump(words, open(f"{d}/audio/words.json", "w"), indent=0)
open(f"{d}/audio/PLACEHOLDER", "w").write("words.json is estimated; run gen_vo.py\n")
print(len(words), "words, est.", round(t, 1), "s")
