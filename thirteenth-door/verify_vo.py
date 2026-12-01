"""Whisper-verify every episode's narration against its script (writes audio/whisper.json + a report line)."""
import json, re, subprocess, sys, difflib
import numpy as np
from faster_whisper import WhisperModel

m = WhisperModel("small.en", device="cpu", compute_type="int8")
n = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
for ep in sys.argv[1:]:
    d = f"episodes/{ep}"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{d}/audio/vo.mp3", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), word_timestamps=True, beam_size=5)
    heard = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    json.dump(heard, open(f"{d}/audio/whisper.json", "w"), indent=0)
    script = [n(w) for w in open(f"{d}/script.txt").read().split() if n(w)]
    sm = difflib.SequenceMatcher(a=script, b=[n(w["w"]) for w in heard], autojunk=False)
    print(f"{ep}: whisper heard {len(heard)} words, script {len(script)}, match ratio {sm.ratio():.3f}", flush=True)
