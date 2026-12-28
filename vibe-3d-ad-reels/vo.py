"""Voiceovers for the three Vibe 3D Animator reels (ElevenLabs, with word timings). usage: python3 vo.py 1 [2 3]   Costs about half a credit per character."""
import base64, json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); VOICE, MODEL = "TX3LPaxmHKxFdv7VOQHJ", "eleven_v4_turbo"
S = {
    1: "This plugin turns Claude into a 3D studio. Here's what you can ask for. Little characters, with big personalities. Miniature worlds, from morning to night. Action shots, where every hit has weight. Short stories, told in a few seconds. Everyday buttons, turned into toys. And big moments, for when you want the whole screen. Using it is simple. Describe your scene, ask for changes, and get your video, with sound. No Blender. No keyframes. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    2: "This is a plain 3D scene. And this is the same scene, directed. Same street. Same rickshaw. Same camera. Light that sets the mood. Movement with real weight. A camera with a plan. And sound that matches the action. Vibe 3D Animator teaches Claude to do all of it. First the world, then the light, then the weather. You just describe the shot. Most AI 3D is shapes, spinning for no reason. This looks like somebody directed it. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    3: "You don't need Blender for this. You need one sentence. A rickshaw racing through the rain. Done. Two toy robots in a fight. Done. A giant whale under a tiny boat. Done. A penguin meets a polar bear. Done. Vibe 3D Animator is a plugin for Claude. Say what you want in plain words, and it plans the camera, builds the light, and adds the sound. Want it slower? Warmer? Just ask. No AI video credits. One chat. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
}
for n in map(int, sys.argv[1:]):
    r = subprocess.run(["curl", "-sS", "-m", "120", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128", "-H", "Content-Type: application/json", "-H", "xi-api-key: proxy-injected",
        "-d", json.dumps({"text": S[n], "model_id": MODEL, "voice_settings": {"stability": .45, "similarity_boost": .8, "speed": 1.06}})], capture_output=True, text=True).stdout
    d = json.loads(r)
    if "audio_base64" not in d: print(n, str(d)[:400]); continue
    open(f"{D}/vo/{n}.mp3", "wb").write(base64.b64decode(d["audio_base64"])); a = d["alignment"]; W, w, t0 = [], "", None
    for c, s, e in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
        if c.isspace():
            if w: W.append([w, round(t0, 3), round(t1, 3)])
            w = ""
        else:
            if not w: t0 = s
            w += c; t1 = e
    if w: W.append([w, round(t0, 3), round(t1, 3)])
    json.dump(W, open(f"{D}/vo/{n}.json", "w")); print(n, len(S[n]), "chars", W[-1][2], "s |", " ".join(f"{x[0]}@{x[1]:.1f}" for x in W))
