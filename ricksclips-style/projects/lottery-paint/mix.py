"""Audio mix for lottery-paint: voice (one take, tightened) + two real music cues + real Mixkit SFX cue table.
Targets (RULEBOOK 15-17): music ~20 dB under the voice, SFX ~12 dB under, master -14 LUFS / -2 dBTP.
Usage: python3 mix.py  -> work/mix.wav
"""
import os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; FPS = 30
R = lambda *p: os.path.join(HERE, 'raw', *p)

def load(path, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path]
    if dur: cmd += ['-t', str(dur)]
    cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()

def rms_db(x):
    x = x[np.abs(x) > 1e-4] if np.any(np.abs(x) > 1e-4) else x
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)

def fade(x, a=0.01, b=0.05):
    na, nb = int(a * SR), int(b * SR); x = x.copy()
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x

# ---- voice: light compression, then the reference level everything else hangs off ----
vtmp = os.path.join(HERE, 'work', 'voice_comp.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R('voice_tight.wav'), '-af',
                'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3', '-ar', str(SR), '-ac', '1', vtmp], check=True)
voice = load(vtmp)
TOTAL = 2334; N = int(TOTAL / FPS * SR) + SR // 10
mix_v = np.zeros(N, np.float32); mix_v[:len(voice)] = voice[:N]
V = rms_db(voice)

# ---- music: cue 1 (the scheme) until "Wait...", a beat of silence, cue 2 (the investigation) to the end ----
music = np.zeros(N, np.float32)
c1 = load(R('music', 'swing_is_the_answer.mp3'), 0.0, 1760 / FPS + 0.05)
c1 = fade(c1, 0.3, 0.06) * 10 ** ((V - 20 - rms_db(c1)) / 20)
music[:len(c1)] += c1
t2 = 1772 / FPS; c2 = load(R('music', 'sicilian_coffee.mp3'), 32.0, TOTAL / FPS - t2 + 0.1)
c2 = fade(c2, 0.25, 0.9) * 10 ** ((V - 20 - rms_db(c2)) / 20)
i2 = int(t2 * SR); music[i2:i2 + len(c2)] += c2[:N - i2]

# ---- SFX cue table: (frame, file, dB relative to the -12 dB SFX level, max seconds) ----
BEDS = {'city_ambience', 'fair_ambience', 'bar_ambience'}   # room tone beds, not counted as hits
CUES = [
    (0, 'cheer_small', -6, 3.0), (28, 'whoosh_fast', 0, None), (76, 'bell_achieve', 0, None), (107, 'bell_service', 0, None),
    (125, 'bells_happy', 0, None), (128, 'crowd_laugh_applause', -6, 2.5), (163, 'squeak_little', 0, None), (230, 'liquid_bubble', 0, None),
    (258, 'whoosh_cine', 0, None), (260, 'city_ambience', -10, 2.4), (300, 'car_horn', -6, None), (332, 'cheer_small', -8, 1.6),
    (386, 'pop_hard', -4, None), (404, 'pop_bubble', 0, None), (420, 'pop_bubble', 0, None), (442, 'pop_cluster', 0, None),
    (479, 'air_woosh', 0, None), (528, 'swoosh_accent', 0, None), (566, 'bell_achieve', 0, None), (594, 'whoosh_cine', 0, None),
    (609, 'paper_slide', 0, None), (622, 'joke_drums', -2, None), (665, 'pop_hard', -2, None), (716, 'squeak_rubber', -2, None),
    (752, 'liquid_bubble', 0, None), (802, 'liquid_bubble', 0, None), (880, 'pop_long', 0, None), (906, 'pop_long', 0, None),
    (931, 'whoosh_fast', 0, None), (933, 'fair_ambience', -10, 6.0), (990, 'pop_cluster', 0, None), (1012, 'pop_hard', 0, None),
    (1076, 'boing', -2, None), (1110, 'whoosh_cine', 0, None), (1133, 'pop_long', 0, None), (1156, 'pop_long', 0, None),
    (1206, 'car_start', -4, None), (1225, 'car_driveby', -2, None), (1270, 'papers_moving', -4, 1.6), (1319, 'pop_hard', -3, None),
    (1325, 'dot_printing', 0, None), (1360, 'dot_printing', 0, None), (1392, 'dot_printing', -1, None), (1421, 'squeak_little', -2, None),
    (1478, 'bell_service', -2, None), (1505, 'whoosh_cine', 0, None), (1522, 'drum_roll', -4, 1.4), (1564, 'bell_achieve', 0, None),
    (1580, 'bell_achieve', 0, None), (1607, 'jackpot_coins', -2, 1.6), (1608, 'crowd_victory', -5, 2.2), (1637, 'moneybag_drop', 0, None),
    (1698, 'horror_bell', -4, 1.5), (1736, 'trombone_fail', -5, None), (1760, 'pop_hard', 0, None), (1802, 'pop_long', 0, None),
    (1818, 'whoosh_fast', 0, None), (1836, 'chalk_writing', -4, 1.0), (1890, 'joke_drums', 0, None), (1916, 'whoosh_cine', 0, None),
    (1918, 'bar_ambience', -10, 5.6), (1969, 'phone_dial', -6, 0.8), (1993, 'pop_bubble', -2, None), (2041, 'dot_printing', 0, None),
    (2084, 'whoosh_fast', 0, None), (2145, 'sparkle_whoosh', -2, None), (2188, 'phone_old_ring', -6, 1.0), (2221, 'joke_drums', 0, None),
    (2265, 'paper_slide', -3, None), (2303, 'camera_shutter', 2, None), (2312, 'prison_door', 2, None),
]
sfx = np.zeros(N, np.float32); cache = {}
for fr, name, db, mx in CUES:
    if name not in cache: cache[name] = load(R('sfx', name + '.mp3'))
    x = cache[name][: int(mx * SR)] if mx else cache[name]
    x = fade(x, 0.003, min(0.25, len(x) / SR * 0.3))
    x = x * 10 ** ((V - 12 + db - rms_db(x)) / 20)
    i = int(fr / FPS * SR); n = min(len(x), N - i)
    if n > 0: sfx[i:i + n] += x[:n]

# ---- duck music + sfx a little under speech so words stay on top ----
env = np.abs(mix_v); k = int(0.05 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = 1 - 0.35 * np.clip(env / (np.percentile(env, 90) + 1e-9), 0, 1)
out = mix_v + (music + sfx) * duck
pre = os.path.join(HERE, 'work', 'mix_pre.wav')
out = out / (np.max(np.abs(out)) + 1e-9) * 0.5
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.25:attack=2:release=60:level=false', pre], input=out.astype(np.float32).tobytes(), check=True)
# ---- two-pass loudnorm to -14 LUFS, -2 dBTP ----
import json
p = subprocess.run(['ffmpeg', '-v', 'info', '-i', pre, '-af', 'loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(p[p.rindex('{'):p.rindex('}') + 1])
af = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
dst = os.path.join(HERE, 'work', 'mix.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pre, '-af', af, '-ar', str(SR), '-ac', '2', dst + '.tmp.wav'], check=True)
# linear loudnorm can stop short of the target to protect the peak; trim the last fraction of a dB with plain gain
q = subprocess.run(['ffmpeg', '-v', 'info', '-i', dst + '.tmp.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float(q.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0]); TP = float(q.split('True peak:')[1].split('Peak:')[1].split('dBFS')[0])
g = min(-14 - I, -2.0 - TP)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', dst + '.tmp.wav', '-af', f'volume={g:.2f}dB', dst], check=True); os.remove(dst + '.tmp.wav')
print('voice rms %.1f dB | music %.1f dB under | sfx cues %d (%.1f per 10 s) -> %s' % (V, V - rms_db(music[music != 0]), sum(c[1] not in BEDS for c in CUES), sum(c[1] not in BEDS for c in CUES) / (TOTAL / FPS) * 10, dst))
