"""Voices of the ten reels (ElevenLabs, with word timings): python3 reels/vo.py duck ship"""
import base64, json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); VOICE, MODEL = "TX3LPaxmHKxFdv7VOQHJ", "eleven_v4_turbo"; CTA = " Comment Vibe 3D, and I'll send it to your DMs."
S = {
    "duck": "Nobody got wet making this video. There's no crane, no crew, and no giant duck. It's all 3D. With Vibe 3D Animator, you describe a scene, and Claude builds it. The drop, the splash, the light.",
    "bust": "This statue isn't really here. So it can do this. And this. No studio. No camera. No renting a ballroom. You describe the shot to Claude, and Vibe 3D Animator helps it build every part.",
    "tvs": "What would you make, if you didn't need a 3D artist? A storm at sea. A chase in the rain. A tiny market. A toy fight. Just tell Claude what you see. Vibe 3D Animator helps it make the video.",
    "camera": "One product. Four places. A studio. A beach. A neon set. A snowy forest. And nobody packed a bag. In 3D, you just ask for a new place, and the light changes with it. That's Vibe 3D Animator, for Claude.",
    "ship": "Someone flooded the ballroom. Then a ship sailed in. You can't film this. But you can describe it. Vibe 3D Animator is a plugin that helps Claude build 3D videos, from your words. So, what would you put in this room?",
    "clocks": "It's three A M, and you're still moving keyframes. One more tweak. One more render. One more night. Or, just tell Claude what you want, and let Vibe 3D Animator do the heavy lifting. Then, go to sleep.",
    "lamps": "One lamp. Nice. Now, a thousand. Imagine placing every one of them by hand. The flame. The glow. The reflection. With Vibe 3D Animator, you just ask Claude for more.",
    "boombox": "Turn your sound on. Every jump you see lands on the beat. And that's not luck. In code, picture and sound share one clock. Tell Claude the mood, and Vibe 3D Animator helps it build the scene to match.",
    "chess": "Most posts make the same move. Same template. Same trend. So, make one nobody saw coming. Any place. Any size. Just describe it to Claude. That's Vibe 3D Animator. Your move.",
    "laptop": "Here's how it works. You open Claude. You type one sentence. And then, it grows. The set. The camera. The light. The sound. Want more flowers? Just say so. That's Vibe 3D Animator.",
}
def make(n):
    r = subprocess.run(["curl", "-sS", "-m", "120", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128", "-H", "Content-Type: application/json", "-H", "xi-api-key: proxy-injected", "-d", json.dumps({"text": S[n] + CTA, "model_id": MODEL, "voice_settings": {"stability": .42, "similarity_boost": .8, "speed": 1.04}})], capture_output=True, text=True).stdout
    d = json.loads(r)
    if "audio_base64" not in d: return print(n, str(d)[:400])
    open(f"{D}/vo/{n}.mp3", "wb").write(base64.b64decode(d["audio_base64"])); a = d["alignment"]; W, w = [], ""
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c.isspace():
            if w: W.append([w, round(t0, 3), round(t1, 3)])
            w = ""
        else:
            if not w: t0 = s
            w += c; t1 = e
    if w: W.append([w, round(t0, 3), round(t1, 3)])
    json.dump(W, open(f"{D}/vo/{n}.json", "w")); print(n, W[-1][2], "s |", " ".join(f"{x[0]}@{x[1]:.1f}" for x in W))
if __name__ == "__main__":
    import concurrent.futures as cf
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(make, sys.argv[1:] or S))
