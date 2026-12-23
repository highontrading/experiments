"""Voiceovers for the three showcase reels (ElevenLabs, with word timings). usage: python3 promo/vo.py 1 [2 3]   Costs about half a credit per character."""
import base64, json, os, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); VOICE, MODEL = "TX3LPaxmHKxFdv7VOQHJ", "eleven_v4_turbo"
S = {
    1: "I packed eighty-seven motion effects into one folder. Here's exactly what you get. Titles that sit behind you, not on top of you. Interface cards. Chats, payments, search bars, checklists. Numbers and charts that build themselves. Graphics that wrap around you. Stickers, halos, even clones. And full-frame moments, for when you want the whole screen. Using it is simple. Pick an effect, drop in your clip, and export. No keyframes. No After Effects. Comment Vibe FX, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    2: "This is a raw clip. And this is the same clip, with Vibe FX. Same person. Same chair. Same light. Put a giant number behind her. Light up the whole wall. Draw a chart that grows while she talks. Or cut her out, like a magazine cover. The graphics go behind the person, so it looks like it was filmed that way. Eighty-seven motion effects, made for talking videos. Most edits look like a template. This looks like a studio made it. Comment Vibe FX, and I'll send it straight to your DMs. Or just tap the link in my bio.",
    3: "You don't need After Effects for this. You need one sentence. Put a flip clock above my head. Done. Add a growth chart behind me. Done. Cut me out like a sticker. Done. Turn my words into captions. Done. Vibe FX is a plugin for Claude. Give it a raw video, say what you want in plain words, and it places the motion graphics and adds the sound. Eighty-seven motion effects. One chat. Comment Vibe FX, and I'll send it straight to your DMs. Or just tap the link in my bio.",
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
