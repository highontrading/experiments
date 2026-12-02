"""Generate narration for episodes with ElevenLabs (same voice + settings for the whole series)."""
import json, os, sys, base64, urllib.request
from concurrent.futures import ThreadPoolExecutor

import os
VOICE = os.environ.get("KATHPUTLI_VOICE", "")   # chosen once for the series (see README); adult Chhoti
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 0.95}


def gen(ep):
    d = f"episodes/{ep}"
    if os.path.exists(f"{d}/audio/vo.mp3"):
        return ep, "cached"
    text = open(f"{d}/script.txt").read().strip()
    body = {"text": text, "model_id": os.environ.get("KATHPUTLI_MODEL", "eleven_v4"), "voice_settings": SETTINGS}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=600))
    except urllib.error.HTTPError as e:
        return ep, f"ERROR {e.code} {e.read()[:200]}"
    open(f"{d}/audio/vo.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    a = r["alignment"]
    words, cur, s = [], "", None
    for c, b, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c.isspace():
            if cur:
                words.append({"w": cur, "s": round(s, 3), "e": round(pe, 3)})
                cur = ""
            continue
        if not cur:
            s = b
        cur += c
        pe = e
    if cur:
        words.append({"w": cur, "s": round(s, 3), "e": round(pe, 3)})
    json.dump(words, open(f"{d}/audio/words.json", "w"), indent=0)
    if os.path.exists(f"{d}/audio/PLACEHOLDER"):
        os.remove(f"{d}/audio/PLACEHOLDER")
    return ep, f"ok {len(words)} words, {words[-1]['e']:.1f}s"


if __name__ == "__main__":
    eps = sys.argv[1:] or ["show01"]
    assert VOICE, "set KATHPUTLI_VOICE to the series narrator voice id"
    with ThreadPoolExecutor(3) as ex:
        for ep, st in ex.map(gen, eps):
            print(ep, st, flush=True)
