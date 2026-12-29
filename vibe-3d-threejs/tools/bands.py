"""Loudness of twelve bands of the boombox track, 48 times a second -> reels/music/boombox.bands.json"""
import json, os, subprocess, numpy as np
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../reels/music/boombox")
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", D + ".mp3", "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32); a = np.concatenate([np.zeros(1024, np.float32), a, np.zeros(2048, np.float32)])
F = np.abs(np.fft.rfft(np.stack([a[i:i + 2048] for i in range(0, len(a) - 2048, 500)]) * np.hanning(2048), axis=1)); e = np.geomspace(45, 9000, 13) / 24000 * 2048
B = np.stack([F[:, int(e[i]):max(int(e[i]) + 1, int(e[i + 1]))].mean(1) for i in range(12)], 1); B = np.log10(B + 1e-3); lo, hi = np.percentile(B, 12, 0), np.percentile(B, 99, 0); B = np.clip((B - lo) / (hi - lo), 0, 1.1) ** 1.4
for i in range(1, len(B)): B[i] = np.maximum(B[i], B[i - 1] * .90)      # quick up, slow down
json.dump(np.round(B, 3).tolist(), open(D + ".bands.json", "w")); print(B.shape, B.mean(0).round(2))
