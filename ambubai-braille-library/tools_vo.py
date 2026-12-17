"""Record each voiceover line with ElevenLabs -> build/vo/<id>.mp3 (+ .wav 48k mono).
python3 tools_vo.py [ids...]   (no ids = every line that is missing)"""
import json, sys, os, subprocess, urllib.request
S = json.load(open("script/vo_lines.json"))
lines = S["lines"]
os.makedirs("build/vo", exist_ok=True)
want = sys.argv[1:]
for i, L in enumerate(lines):
    out = f"build/vo/{L['id']}.mp3"
    if want and L["id"] not in want: continue
    if not want and os.path.exists(out): continue
    body = {
        "text": L["text"], "model_id": S["model"],
        "previous_text": lines[i-1]["text"] if i else None,
        "next_text": lines[i+1]["text"] if i+1 < len(lines) else None,
        "voice_settings": {**{"stability": 0.55, "similarity_boost": 0.8, "style": 0.15, "speed": 0.92}, **S.get("settings", {}),
                           "use_speaker_boost": True, **({"speed": L["speed"]} if "speed" in L else {})},
    }
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{S['voice']}?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": "dummy", "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r: open(out, "wb").write(r.read())
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", out, "-ar", "48000", "-ac", "1", out[:-4] + ".wav"], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out]))
    print(L["id"], f"{d:.2f}s", L["text"])
