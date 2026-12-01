"""Build the soundtrack: edited score + VO + SFX, ducking, master to -14 LUFS."""
import os, subprocess, numpy as np
import timeline as T
SR = 48000
A = os.path.join(T.SCR, 'audio')
OUT = os.path.join(T.SCR, 'film', 'build')

def load(path, ch=2, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path]
    if af: cmd += ['-af', af]
    cmd += ['-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return a.reshape(-1, ch).copy()

def db(x): return 10 ** (x / 20)
N = int(T.END * SR) + SR
mix_music = np.zeros((N, 2), np.float32)
mix_vo = np.zeros((N, 2), np.float32)
mix_sfx = np.zeros((N, 2), np.float32)

# ---- music edit on the phrase grid with short equal-power crossfades
music = load(f'{A}/music/score_v1.mp3')
XF = int(0.035 * SR)
for out0, s0, s1 in T.MUSIC_EDIT:
    pre = 0.02
    a, b = int((s0 - pre) * SR), min(len(music), int((s1 - pre) * SR) + XF)
    seg = music[max(0, a):b].copy()
    o = max(0, int((out0 - pre) * SR))
    if out0 > 0:   # fade in over XF
        seg[:XF] *= np.sin(np.linspace(0, np.pi / 2, XF))[:, None]
    seg[-XF:] *= np.cos(np.linspace(0, np.pi / 2, XF))[:, None]
    e = min(N, o + len(seg))
    mix_music[o:e] += seg[:e - o]

# ---- VO
VO_AF = ('highpass=f=85,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2.2,'
         'acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=2,'
         'aecho=0.8:0.25:38|61:0.07|0.05')
for k, t0 in T.VO.items():
    v = load(f'{A}/vo/t_{k}.wav', ch=1, af=VO_AF)[:, 0]
    rms = np.sqrt(np.mean(v[np.abs(v) > 0.01] ** 2) + 1e-9)
    v = v * (db(-19) / rms)
    o = int(t0 * SR); e = min(N, o + len(v))
    mix_vo[o:e, 0] += v[:e - o]; mix_vo[o:e, 1] += v[:e - o]

# ---- SFX
for name, t0, g, fi, fo, cap in T.SFX:
    s = load(f'{A}/sfx/{name}.mp3')
    if cap: s = s[:int(cap * SR)]
    n = len(s)
    if fi: k = min(n, int(fi * SR)); s[:k] *= np.linspace(0, 1, k)[:, None]
    if fo: k = min(n, int(fo * SR)); s[-k:] *= np.linspace(1, 0, k)[:, None]
    pk = np.max(np.abs(s)) + 1e-9
    s = s / pk * db(g + 6)
    o = int(t0 * SR); e = min(N, o + n)
    mix_sfx[o:e] += s[:e - o]

# ---- ducking: music -6.5 dB under VO (smooth)
env = np.abs(mix_vo[:, 0])
hop = 480
frames = env[:len(env) // hop * hop].reshape(-1, hop).max(1)
active = (frames > 0.02).astype(np.float32)
# attack 60ms / release 450ms smoothing
g = np.zeros_like(active); cur = 0.0
for i, a in enumerate(active):
    rate = 0.35 if a > cur else 0.045
    cur += (a - cur) * rate; g[i] = cur
duck = db(-8.0 * g)
duck = np.repeat(duck, hop)
duck = np.concatenate([duck, np.ones(N - len(duck))])[:N, None]
tt = np.arange(N) / SR
auto = np.interp(tt, [0, 30.6, 31.6, 64.8, 66.0, 79.5, 81.0, 200], [-4.0, -4.0, -6.0, -6.0, -9.0, -9.0, -5.0, -5.0])
music_gain = db(auto)[:, None]
full = mix_music * music_gain * duck + mix_vo + mix_sfx * 0.9
full = full[:int(T.END * SR)]
full[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))[:, None]

raw = os.path.join(OUT, 'mix_raw.wav')
import wave
pcm = (np.clip(full, -1, 1) * 32767).astype(np.int16)
with wave.open(raw, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
# two-pass loudnorm
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json', '-f', 'null', '-'],
                   capture_output=True, text=True).stderr
import json, re
js = json.loads(re.findall(r'\{[^{}]+\}', r)[-1])
af = (f"loudnorm=I=-14:TP=-1.0:LRA=11:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
      f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', af, '-ar', str(SR), os.path.join(OUT, 'mix.wav')], check=True)
print('mix done', js['input_i'], '->', -14)
