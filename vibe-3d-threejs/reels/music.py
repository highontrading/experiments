"""Music of the reels (ElevenLabs Music, instrumental): python3 reels/music.py boombox"""
import json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__))
M = {
    "boombox": (19, "instrumental boom bap hip hop, 100 BPM, punchy kick on every beat, crisp snare, fat funky bass, vinyl scratch, brass stab, energetic from the very first second, no vocals"),
    "duck": (19, "instrumental playful summer pop, 120 BPM, ukulele, claps, whistled hook, bouncy bass, sunny, starts immediately, no vocals"),
    "bust": (19, "instrumental elegant dark electronic with baroque harpsichord and strings, 100 BPM, deep sub bass, luxury fashion film, starts immediately, no vocals"),
    "tvs": (19, "instrumental retro synthwave, 110 BPM, warm analog arpeggio, big gated drums, desert road at sunset, starts immediately, no vocals"),
    "camera": (19, "instrumental sleek minimal tech house, 120 BPM, clicky percussion, plucky bass, product launch film, starts immediately, no vocals"),
    "ship": (19, "instrumental epic orchestral adventure, 90 BPM, rolling low strings, french horns, taiko, wonder and mystery, rises then big theme, no vocals"),
    "clocks": (19, "instrumental quirky pizzicato comedy, 120 BPM, ticking clock percussion, nervous bassoon, then warm soft lullaby piano for the last six seconds, no vocals"),
    "lamps": (19, "instrumental gentle cinematic Indian ambient, santoor and bansuri flute over warm pads, slow swell, emotional and hopeful, no vocals"),
    "chess": (19, "instrumental dramatic hybrid trap, 85 BPM, low brass hits, choir pad, ticking tension, heavy impacts, no vocals"),
    "laptop": (19, "instrumental warm organic electronica, 105 BPM, kalimba, soft plucks, growing layers, light beat, curious and joyful, starts immediately, no vocals"),
}
for n in sys.argv[1:]:
    s, p = M[n]; f = f"{D}/music/{n}.mp3"
    r = subprocess.run(["curl", "-sS", "-m", "240", "-w", "%{http_code}", "-o", f, "-X", "POST", "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", "-H", "Content-Type: application/json", "-H", "xi-api-key: proxy-injected", "-d", json.dumps({"prompt": p, "music_length_ms": s * 1000})], capture_output=True, text=True).stdout
    print(n, r, os.path.getsize(f), open(f, "rb").read(200) if r != "200" else "")
