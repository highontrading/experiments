"""Voiceovers for the Vibe 3D Animator reels (ElevenLabs, with word timings). usage: python3 vo.py 1 [2 3]   Costs about half a credit per character."""
import base64, json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); VOICE, MODEL = "TX3LPaxmHKxFdv7VOQHJ", "eleven_v4_turbo"
S = {
    1: "This plugin turns Claude into a 3D studio. Here's what you can ask for. Little characters, with big personalities. Miniature worlds, from morning to night. Action shots, where every hit has weight. Short stories, told in a few seconds. Everyday buttons, turned into toys. And big moments, for when you want the whole screen. Using it is simple. Describe your scene, ask for changes, and get your video, with sound. No Blender. No keyframes. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    2: "This is a plain 3D scene. And this is the same scene, directed. Same street. Same rickshaw. Same camera. Light that sets the mood. Movement with real weight. A camera with a plan. And sound that matches the action. Vibe 3D Animator teaches Claude to do all of it. First the world, then the light, then the weather. You just describe the shot. Most AI 3D is shapes, spinning for no reason. This looks like somebody directed it. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    3: "You don't need Blender for this. You need one sentence. A rickshaw racing through the rain. Done. Two toy robots in a fight. Done. A giant whale under a tiny boat. Done. A penguin meets a polar bear. Done. Vibe 3D Animator is a plugin for Claude. Say what you want in plain words, and it plans the camera, builds the light, and adds the sound. Want it slower? Warmer? Just ask. No AI video credits. One chat. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    4: "You want a 3D video. You have four ways to get one. Learn 3D software. That takes months. Hire a 3D artist. Great work, but every change is another round. Use an AI video generator. You pay for every clip. Even the bad ones. Or, just describe it to Claude. That's Vibe 3D Animator. You write what you see in your head. It builds the scene in code, with a camera, light, movement, and sound. Want a change? Say it. Same scene, new version. And you pay once, not for every clip. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    5: "This is one sentence. Two toy robots, fighting at sunset. Now watch what happens to it. First, Claude builds the set. Then, it plans the camera. It turns on the light. It gives everything weight, so a kick lands like a kick. And it adds the sound, right on the hit. Don't like something? Say it. Slower. Warmer. Closer. And it draws the scene again. That's Vibe 3D Animator, a plugin for Claude. A sentence goes in. A film comes out. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    6: "Six questions to ask before you buy this. What is it? A plugin that lets Claude make 3D videos. Do I need 3D skills? No. You describe the shot, in plain words. What can I make? Characters, tiny worlds, action shots, short stories. Can I change it? Yes. Ask for a slower camera, or warmer light. Does it have sound? Yes, matched to the action. And what do I need? Claude, with your own subscription, on Mac or Windows. You pay once, not for every clip. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    7: "Here's exactly what happens after you buy this. One. It lands in your email. Two. You add it to Claude. Three. You describe a scene. A tiny penguin meets a giant bear. Four. Claude builds it. The set, the camera, the light, the sound. Five. You watch it, and ask for changes. Bring the bear closer. Six. You get your video. Vertical, square, or wide. Then you do it all again, with a new idea. No 3D skills. No paying for every clip. That's Vibe 3D Animator. Comment Vibe 3D, and I'll send it straight to your DMs. Or just tap the link in my bio.",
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
