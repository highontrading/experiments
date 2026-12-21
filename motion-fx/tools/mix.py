"""Mix effect sound cues into one stereo track, normalised to Instagram loudness (-14 LUFS, -2 dBTP: headroom for the AAC encode).

usage: python3 mix.py cues.json out.wav
cues.json: {"T": seconds, "cues": [{"file": wav, "at": seconds, "db": gain dB, "pan": -1..1}]}
Same cue format as the VIBE FX engine: [sound, seconds after t0, dB, pan].
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000


def read(path):
    with wave.open(path, "rb") as w:
        n, ch, sw = w.getnframes(), w.getnchannels(), w.getsampwidth()
        raw = w.readframes(n)
        assert w.getframerate() == SR, path
    a = np.frombuffer(raw, {2: np.int16, 4: np.int32}[sw]).astype(np.float32) / (2 ** (8 * sw - 1))
    a = a.reshape(-1, ch)
    return np.repeat(a, 2, axis=1) if ch == 1 else a


def main():
    spec, out = sys.argv[1], sys.argv[2]
    with open(spec, encoding="utf-8") as f:
        s = json.load(f)
    bus = np.zeros((int((s["T"] + 1.5) * SR), 2), np.float32)
    for c in s["cues"]:
        if not os.path.exists(c["file"]):
            print("  missing sound", os.path.basename(c["file"]))
            continue
        a = read(c["file"]) * 10 ** (c["db"] / 20)
        p = (np.clip(c.get("pan", 0), -1, 1) + 1) * np.pi / 4          # equal-power pan
        a = a * np.array([np.cos(p), np.sin(p)]) * np.sqrt(2)
        i = int(max(0, c["at"]) * SR)
        j = min(len(bus), i + len(a))
        bus[i:j] += a[: j - i]
    bus = bus[: int(s["T"] * SR)]
    tmp = out + ".raw.wav"
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(bus, -1, 1) * 32767).astype(np.int16).tobytes())
    # two-pass loudnorm to -14 LUFS integrated, -2 dBTP (AAC encoding adds ~1 dB of overshoot)
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "loudnorm=I=-14:TP=-2:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
    af = (f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
          f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample={SR}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", af, out], check=True)
    os.remove(tmp)
    print(f"  mixed {len(s['cues'])} cues, {s['T']:.2f}s -> {out}")


if __name__ == "__main__":
    main()
