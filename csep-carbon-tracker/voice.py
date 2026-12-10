"""ElevenLabs audio: narration (latest TTS model, with timestamps), music bed, SFX.
   python3 voice.py            all three -> build/vo.mp3, build/vo_align.json, build/music.mp3, build/sfx/*.mp3
   python3 voice.py vo         narration only
Needs ElevenLabs credits (about 300 for the VO; music and SFX cost more)."""
import json, os, sys, base64, urllib.request
API = "https://api.elevenlabs.io/v1"
KEY = os.environ.get("ELEVENLABS_API_KEY", "dummy")  # the session proxy injects the real key
VOICE = os.environ.get("VOICE_ID", "6qL48o1LBmtR94hIYAQh")  # Monika Sogam: deep, captivating Indian English
os.makedirs("build/sfx", exist_ok=True)

def call(path, body, raw=False):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        r = urllib.request.urlopen(req, timeout=300)
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{path}: {e.code} {e.read()[:300].decode(errors='ignore')}")
    return r.read() if raw else json.load(r)

def latest_tts():
    req = urllib.request.Request(API + "/models", headers={"xi-api-key": KEY})
    ms = [m["model_id"] for m in json.load(urllib.request.urlopen(req)) if m.get("can_do_text_to_speech")]
    for pref in ("eleven_v4", "eleven_v3"):
        if pref in ms: return pref
    return ms[0]

def vo():
    model = latest_tts(); text = open("vo.txt").read().strip()
    r = call(f"/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
             {"text": text, "model_id": model, "voice_settings": {"stability": 0.5, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True, "speed": float(os.environ.get("VO_SPEED", "1.1"))}})
    open("build/vo.mp3", "wb").write(base64.b64decode(r["audio_base64"]))
    json.dump(r["alignment"], open("build/vo_align.json", "w"))
    print("VO", model, "->", r["alignment"]["character_end_times_seconds"][-1], "s")

def music():
    a = call("/music", {"prompt": "Modern documentary explainer score, curious and hopeful. Light pulsing synth arpeggio, "
             "soft felt piano, warm sub bass, crisp minimal percussion, builds gently at 26 s and 42 s, "
             "resolves calmly at 54 s then a soft single-note tail. Instrumental only, no vocals. 92 BPM.",
             "music_length_ms": 60000, "force_instrumental": True}, raw=True)
    open("build/music.mp3", "wb").write(a); print("music ok")

SFX = {
    "whoosh": ("fast airy whoosh transition, clean, modern motion graphics", 0.8),
    "paper": ("paper photo print slapped down on a table, short", 0.6),
    "pop": ("soft UI pop, rounded, satisfying", 0.5),
    "tick": ("quick mechanical counter ticking, digits rolling down", 1.2),
    "stamp": ("heavy rubber stamp hit on paper, punchy", 0.5),
    "type": ("light keyboard typing, eight keystrokes", 1.4),
    "chime": ("subtle warm logo chime, elegant, short tail", 2.5),
}
def sfx():
    for k, (prompt, d) in SFX.items():
        a = call("/sound-generation", {"text": prompt, "duration_seconds": d, "prompt_influence": 0.6}, raw=True)
        open(f"build/sfx/{k}.mp3", "wb").write(a); print("sfx", k)

if __name__ == "__main__":
    what = sys.argv[1:] or ["vo", "music", "sfx"]
    for w in what: globals()[w]()
