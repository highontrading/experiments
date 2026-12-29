"""Voiceover for the white reels (ElevenLabs text-to-speech with per-character timing).  python3 make_vo.py [01 02 03]

Needs an ElevenLabs key in ELEVENLABS_API_KEY (here a proxy adds it). Writes vo/<n>.mp3 and vo/<n>.json (words + times).
"""
import base64
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE, MODEL = "TX3LPaxmHKxFdv7VOQHJ", "eleven_multilingual_v2"   # Liam, a stock voice
SCRIPTS = {
    "01": "Your edit looks good. So why does it feel empty? It's missing sound. Meet Sound FX. Two hundred eighty-three sounds, in twelve packs. Pick one. Drag it onto your cut. And feel it land. Clean. Punchy. Cinematic. Want this pack? Comment Sound FX.",
    "02": "Editors! Still using the same three whooshes? Everyone can hear it. So we made twenty-one whooshes. Twenty-two impacts. Twenty risers. And two hundred twenty more. Search it. Click it. Drop it in. Want all of them? Comment Sound FX.",
    "03": "This is a button. This is a button, with sound. This is a title. This is a title, with sound. This is a logo. And this, is a logo with sound. People don't notice good sound. They just keep watching. Two hundred eighty-three sounds. One pack. Comment Sound FX.",
}
for n in sys.argv[1:] or SCRIPTS:
    body = {"text": SCRIPTS[n], "model_id": MODEL, "seed": 7,
            "voice_settings": {"stability": 0.42, "similarity_boost": 0.8, "style": 0.35, "speed": 1.08, "use_speaker_boost": True}}
    rq = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                                json.dumps(body).encode(), {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "dummy")})
    r = json.load(urllib.request.urlopen(rq, timeout=120))
    open(f"{HERE}/vo/{n}.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    a, words, cur = r["alignment"], [], None
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c.isspace():
            cur = None
        elif cur is None:
            cur = [c, s, e]
            words.append(cur)
        else:
            cur[0] += c
            cur[2] = e
    json.dump(words, open(f"{HERE}/vo/{n}.json", "w"))
    print(n, round(words[-1][2], 2), "s:", " ".join(f"{w}[{s:.2f}-{e:.2f}]" for w, s, e in words))
