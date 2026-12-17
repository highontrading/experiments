"""Generate the score with ElevenLabs Music from a section plan -> build/music/score.mp3/.wav + beats.json.
The sections follow the film: tense intro, dark 2007, build, drop at "Today", lift, peak, resolve."""
import json, os, subprocess, urllib.request
SECS = [
 ("intro", 7300, ["soft felt piano", "deep heartbeat pulse", "tense, intimate, sparse", "rising tension"], ["drums"]),
 ("dark", 8700, ["dark low strings drone", "sparse piano notes", "ticking clock texture", "sombre"], ["drums", "bright"]),
 ("build", 5000, ["building tension", "accelerating pulse", "swelling strings", "riser into a drop"], []),
 ("drop", 14000, ["uplifting cinematic groove", "driving percussion", "claps", "warm strings", "hopeful piano melody", "100 bpm"], []),
 ("lift", 13000, ["bigger, inspiring", "full drums", "soaring strings", "joyful"], []),
 ("peak", 4400, ["emotional peak", "big hopeful swell", "anthemic"], []),
 ("outro", 7600, ["resolving", "warm piano and strings", "ends on a sustained resolved chord"], ["abrupt ending"]),
]
plan = {"positive_global_styles": ["inspiring cinematic charity documentary score", "piano, strings, modern percussion", "instrumental", "emotional and hopeful"],
        "negative_global_styles": ["vocals", "lyrics", "singing", "EDM", "comedic"],
        "sections": [{"section_name": n, "positive_local_styles": p, "negative_local_styles": q, "duration_ms": d, "lines": []} for n, d, p, q in SECS]}
os.makedirs("build/music", exist_ok=True)
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128",
    data=json.dumps({"composition_plan": plan, "model_id": "music_v1"}).encode(),
    headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "dummy"), "Content-Type": "application/json"})
with urllib.request.urlopen(req, timeout=300) as r: open("build/music/score.mp3", "wb").write(r.read())
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "build/music/score.mp3", "-ar", "48000", "-ac", "2", "build/music/score.wav"], check=True)
import librosa
y, sr = librosa.load("build/music/score.wav", sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units="time")
json.dump({"tempo": float(tempo[0] if hasattr(tempo, "__len__") else tempo), "beats": [round(float(b), 3) for b in beats]}, open("build/music/beats.json", "w"))
print("score ok, beats:", len(beats))
