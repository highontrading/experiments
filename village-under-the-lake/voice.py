#!/usr/bin/env python3
"""Record the narration: Riya Rao tells the story, Shagun speaks the lines in {braces} (Meera's mother).

    python3 voice.py 01 02 ...      # writes audio/<part>/vo.mp3 + words.json

Riya's part is one take per episode, so her voice never changes in the middle. It is cut in the
pauses where the mother speaks. On the telephone the mother sounds far away; in part 10 she is in the room.
Raw takes are kept in audio/<part>/raw and never paid for twice.
"""
import base64
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
RATE = 44100
MODEL = "eleven_v4"
MEERA = ("0aGWkcvcmtYvH1LzsPBJ", {"stability": .5, "similarity_boost": .8, "style": .3, "use_speaker_boost": True, "speed": .92})
MOTHER = ("Zy5aDzNuthsu8tVZstqf", {"stability": .45, "similarity_boost": .8, "style": .35, "use_speaker_boost": True, "speed": .86})
# In these takes the name came out as "Rani" (queen), so it is spelt the way it sounds.
SPELT = {"01": {"Rane": "Raanay"}, "08": {"Rane": "Raanay"}}
PHONE = "highpass=f=330,lowpass=f=3100,highpass=f=330,lowpass=f=3300,acompressor=threshold=-22dB:ratio=5:makeup=1.8,aecho=.8:.5:70|140:.22|.12"
ROOM = "highpass=f=90,aecho=.85:.6:45|95|170:.20|.13|.08"


def say(part, tag, text, voice, settings):
    """One take from ElevenLabs, with the time of every character."""
    base = os.path.join(HERE, "audio", part, "raw", tag)
    if not (os.path.exists(base + ".json") and json.load(open(base + ".json"))["text"] == text):
        request = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
            data=json.dumps({"text": text, "model_id": MODEL, "voice_settings": settings}).encode(),
            headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
        try:
            reply = json.load(urllib.request.urlopen(request, timeout=600))
        except urllib.error.HTTPError as e:
            sys.exit(f"{part} {tag}: HTTP {e.code} {e.read()[:400]}")
        os.makedirs(os.path.dirname(base), exist_ok=True)
        open(base + ".mp3", "wb").write(base64.b64decode(reply["audio_base64"]))
        json.dump({"text": text, "alignment": reply["alignment"]}, open(base + ".json", "w"))
    return base + ".mp3", json.load(open(base + ".json"))["alignment"]


def samples(path, effect=None):
    command = ["ffmpeg", "-v", "error", "-i", path, *(["-af", effect + ",apad=pad_dur=0.4"] if effect else []), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(command, capture_output=True, check=True).stdout, np.float32).copy()


def level(x):
    loud = np.abs(x) > .02
    return np.sqrt((x[loud] ** 2).mean()) if loud.any() else 1


def words(alignment, who):
    out, word, start, end = [], "", 0, 0
    for c, s, e in [*zip(alignment["characters"], alignment["character_start_times_seconds"], alignment["character_end_times_seconds"]), (" ", 0, 0)]:
        if c.isspace():
            if word:
                out.append({"w": word, "s": start, "e": end, "who": who})
            word = ""
            continue
        if not word:
            start = s
        word, end = word + c, e
    return out


def fade(x, n=int(.012 * RATE)):
    n = min(n, len(x) // 2)
    x[:n] *= np.linspace(0, 1, n)
    x[len(x) - n:] *= np.linspace(1, 0, n)
    return x


def record(part):
    pieces = [p.strip() for p in re.split(r"(\{.*?\})", open(os.path.join(HERE, "scripts", part + ".txt")).read().strip())]
    pieces = [p for p in pieces if p]
    told = [p for p in pieces if p[0] != "{"]
    text = "\n\n".join(told)
    for name, sound in SPELT.get(part, {}).items():
        text = text.replace(name, sound)
    take, alignment = say(part, "meera", text, *MEERA)
    voice, spoken = samples(take), words(alignment, "meera")
    for w in spoken:
        for name, sound in SPELT.get(part, {}).items():
            w["w"] = w["w"].replace(sound, name)
    counts, cuts, seen = [len(t.split()) for t in told], [0.0], 0
    for n in counts[:-1]:                                     # cut in the pause between two pieces
        seen += n
        cuts.append((spoken[seen - 1]["e"] + spoken[seen]["s"]) / 2)
    cuts.append(len(voice) / RATE)
    out, timed, at, k, lines, first = [], [], 0.0, 0, 0, 0
    for p in pieces:
        if p[0] == "{":
            lines += 1
            take, alignment = say(part, f"mother{lines}", p[1:-1], *MOTHER)
            x = samples(take, ROOM if part == "10" else PHONE)
            x *= level(voice) / level(x) * (.95 if part == "10" else .85)
            new, start, lead = words(alignment, "mother"), 0, .30
        else:
            x = fade(voice[int(cuts[k] * RATE):int(cuts[k + 1] * RATE)].copy())
            new, start, lead = spoken[first:first + counts[k]], cuts[k], 0
            first, k = first + counts[k], k + 1
        out += [np.zeros(int(lead * RATE), np.float32), x]
        at += int(lead * RATE) / RATE
        timed += [{**w, "s": round(w["s"] - start + at, 3), "e": round(w["e"] - start + at, 3)} for w in new]
        at += len(x) / RATE
    folder = os.path.join(HERE, "audio", part)
    mixed = np.concatenate(out)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", "alimiter=limit=.95", "-b:a", "192k", os.path.join(folder, "vo.mp3")],
                   input=mixed.astype(np.float32).tobytes(), check=True)
    json.dump(timed, open(os.path.join(folder, "words.json"), "w"), indent=0)
    print(f"{part}: {len(mixed) / RATE:.1f} s, {len(timed)} words", flush=True)


if __name__ == "__main__":
    for part in sys.argv[1:] or [f"{i:02d}" for i in range(1, 11)]:
        record(part)
