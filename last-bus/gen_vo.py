"""ElevenLabs narration for THE LAST BUS (one voice + settings for the whole series).
   python3 gen_vo.py ep01 ep02 ...   -> episodes/epNN/audio/vo.mp3 + words.json (word timings)"""
import json, os, sys, base64, urllib.request
from concurrent.futures import ThreadPoolExecutor

VOICE = os.environ.get("LASTBUS_VOICE", "MaLeGj8yeAGK8yQXRAzr")   # Srivatsa - Story Time Suspense Narrator (Indian English)
MODEL = os.environ.get("LASTBUS_MODEL", "eleven_v4")
SETTINGS = {"stability": 0.5, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True, "speed": 0.92}


def words_from(a):
    words, cur, s, pe = [], "", None, 0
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
    return words


def gen(ep):
    d = f"episodes/{ep}"
    if os.path.exists(f"{d}/audio/vo.mp3") and "--force" not in sys.argv:
        return ep, "cached"
    text = open(f"{d}/script.txt").read().strip()
    body = {"text": text, "model_id": MODEL, "voice_settings": SETTINGS}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=600))
    except urllib.error.HTTPError as e:
        return ep, f"ERROR {e.code} {e.read()[:300]}"
    os.makedirs(f"{d}/audio", exist_ok=True)
    open(f"{d}/audio/vo.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    words = words_from(r["alignment"])
    json.dump(words, open(f"{d}/audio/words.json", "w"), indent=0)
    return ep, f"ok {len(words)} words, {words[-1]['e']:.1f}s"


if __name__ == "__main__":
    eps = [a for a in sys.argv[1:] if not a.startswith("--")]
    with ThreadPoolExecutor(3) as ex:
        for ep, st in ex.map(gen, eps):
            print(ep, st, flush=True)
