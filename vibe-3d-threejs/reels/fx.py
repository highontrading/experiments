"""The five sounds the ten reels need beyond the films' own layers:  python3 reels/fx.py"""
import json, os, subprocess
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../sound/layers")
S = {"rl_stone": (2.5, "heavy marble slabs sliding and grinding over each other, smooth deep stone friction, close, dry, no music"), "rl_alarm": (1.6, "old mechanical twin bell alarm clock ringing loudly, close, dry"), "rl_clatter": (3, "hundreds of metal alarm clocks pouring and crashing into a pile, clattering, small bells jingling, dry"), "rl_static": (2, "old television static white noise burst with electric power on hum, dry"), "rl_shutter": (.6, "single film camera shutter click, mechanical, crisp, close, dry")}
for n, (sec, text) in S.items():
    f = f"{D}/{n}.mp3"
    if os.path.exists(f): continue
    r = subprocess.run(["curl", "-sS", "-m", "90", "-X", "POST", "https://api.elevenlabs.io/v1/sound-generation", "-H", "Content-Type: application/json", "-H", "xi-api-key: proxy-injected", "-d", json.dumps({"text": text, "duration_seconds": sec, "prompt_influence": .55})], capture_output=True).stdout
    if r[:1] == b"{": print(n, r[:200]); continue
    open(f, "wb").write(r); print(n, len(r))
