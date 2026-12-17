"""ElevenLabs sound effects -> build/sfx/<name>.mp3   python3 tools_sfx.py [names...]"""
import json, sys, os, urllib.request
FX = {
  "fingers": ("Close-up foley of fingertips slowly brushing across thick embossed braille paper, soft dry paper texture, quiet room, intimate", 4.0),
  "page":    ("A single page of thick heavy braille paper being turned slowly, crisp soft paper flutter, close microphone, quiet room", 2.0),
  "yard":    ("Distant schoolyard ambience in India, girls laughing and chatting softly far away, birds, warm afternoon, gentle and peaceful", 6.0),
  "book":    ("A thick hardcover book being gently closed and placed on a wooden shelf, soft warm thud, quiet library room", 2.0),
}
want = sys.argv[1:] or list(FX)
for k in want:
    p, d = FX[k]
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128",
        data=json.dumps({"text": p, "duration_seconds": d, "prompt_influence": 0.5}).encode(),
        headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r: open(f"build/sfx/{k}.mp3", "wb").write(r.read())
    os.system(f"ffmpeg -loglevel error -y -i build/sfx/{k}.mp3 -ar 48000 -ac 2 build/sfx/{k}.wav")
    print("ok", k)
