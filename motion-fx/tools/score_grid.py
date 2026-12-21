"""Soundtrack for one 2x2 grid video: music bed + every tile's UI sounds, placed left/right by tile, tuned to the bed.

usage: python3 tools/score_grid.py grids/01.json out/grids/01.mp4 out/grids/final/01.mp4
  reads out/grids/01.cues.json (written by grid.js). music: {bed, start, tempo, semis, tone}
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BPM = {"bed": 120, "bed_classy": 100, "bed_30": 110}
SFX = os.path.join(ROOT, "web", "assets", "sfx")
TONAL = ("chime", "confirm", "notify", "glow", "glass", "select")
SFX_DB, BED_DB = -1.5, -7.0


def rd(f, af=None):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, *(["-af", af] if af else []), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()


def wr(f, x):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", f], input=x.astype(np.float32).tobytes(), check=True)


def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", e, re.M)[-1]), float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", e, re.M)[-1])


def chroma(x):
    m = x.mean(1); n = 16384; c = np.zeros(120); w = np.hanning(n); f = np.fft.rfftfreq(n, 1 / SR); ok = (f > 90) & (f < 3000)
    k = np.round(120 * (np.log2(f[ok] / 440.0) % 1)).astype(int) % 120
    for i in range(0, max(1, len(m) - n), n // 2):
        s = np.abs(np.fft.rfft(np.pad(m[i:i + n], (0, max(0, n - len(m[i:i + n])))) * w))[ok]; np.add.at(c, k, s ** 1.2)
    return c / c.sum()


def main():
    show, vid, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
    T, mu = show.get("T", 25), show["music"]; N = int(T * SR); tmp = tempfile.mkdtemp(prefix="mfx-sg-")
    # --- bed: whole bars, looped on the bar line, then re-timed and transposed
    b = rd(os.path.join(ROOT, "footage", "music", mu["bed"] + ".mp3")); bar = 240 / BPM[mu["bed"]]; nb = int(len(b) / SR / bar - .35) if mu["bed"] == "bed_30" else int(round(len(b) / SR / bar))
    if mu["bed"] == "bed_classy": nb = 8 - 1       # its last bar is the tail of the piece
    s0, need = int(round(mu.get("start", 0) / bar)), int(np.ceil(T * mu["tempo"] / bar)) + 1; xf = int(.012 * SR); bed = np.zeros((int(need * bar * SR) + SR, 2), np.float32)
    # keep an even number of bars per lap so two-bar phrases stay whole
    lap = nb - nb % 2 if s0 % 2 == 0 else nb
    for j in range(need):
        k = (s0 + j) % lap; a = int(round(k * bar * SR)); L = int(round(bar * SR)); seg = b[max(0, a):a + L + xf].copy()
        fade = np.linspace(0, 1, xf)[:, None]
        if j: seg[:xf] *= fade
        seg[L:] *= fade[::-1][:len(seg) - L]
        p = int(round(j * bar * SR)); bed[p:p + len(seg)] += seg
    wr(os.path.join(tmp, "b.wav"), bed)
    tone = {"warm": ",highshelf=f=5200:g=-5,bass=g=1.5:f=110", "": ""}[mu.get("tone", "")]
    bed = rd(os.path.join(tmp, "b.wav"), f"rubberband=tempo={mu['tempo']}:pitch={2 ** (mu['semis'] / 12):.6f}:transients=mixed:pitchq=quality{tone}" if (mu["tempo"] != 1 or mu["semis"]) else ("anull" + tone))[:N]
    bed = np.pad(bed, ((0, max(0, N - len(bed))), (0, 0)))
    # the first bar opens up from a soft low-pass, so the video starts gently and then lands
    wr(os.path.join(tmp, "c.wav"), bed); soft = rd(os.path.join(tmp, "c.wav"), "lowpass=f=700:p=2")[:N]
    tb = bar / mu["tempo"]; t = np.arange(N) / SR; o = np.clip((t - tb * .5) / (tb * .5), 0, 1)[:, None] ** 2; bed = soft * (1 - o) * 1.1 + bed * o
    bed *= (np.clip((T - t) / 1.4, 0, 1) ** 1.3 * np.clip(t / .03, 0, 1))[:, None]
    # --- tune the tonal UI sounds to the bed (whole-tone shift that puts their notes on the bed's strongest notes)
    names = sorted({c[0] for c in json.load(open(vid.replace(".mp4", ".cues.json")))}); raw = {n: rd(os.path.join(SFX, n + ".wav")) for n in names}
    cb = chroma(bed[: 12 * SR]); cb = np.convolve(np.r_[cb[-2:], cb, cb[:2]], np.ones(5) / 5, "valid"); ch = sum(chroma(raw[n]) for n in names if "chime" in n)
    sc = {k: float((np.roll(ch, k * 10) * cb).sum()) for k in range(-6, 6)}; shift = max(sc, key=lambda k: sc[k] - .0004 * abs(k)); snd = {}
    for n in names:
        if shift and any(q in n for q in TONAL):
            wr(os.path.join(tmp, "s.wav"), np.pad(raw[n], ((0, SR // 5), (0, 0)))); snd[n] = rd(os.path.join(tmp, "s.wav"), f"rubberband=pitch={2 ** (shift / 12):.6f}:pitchq=quality:transients=crisp")
        else: snd[n] = raw[n]
    # --- cues: quieter ones give way when another tile speaks at the same moment
    cues = sorted(json.load(open(vid.replace(".mp4", ".cues.json"))), key=lambda c: -c[2]); keep = []
    for c in cues:
        near = [k for k in keep if abs(k[1] - c[1]) < .055 and (k[4] != c[4] or k[0] == c[0])]
        if any(k[0] == c[0] for k in near) or len(near) >= 2: continue
        if len([k for k in keep if abs(k[1] - c[1]) < .5]) >= 7: continue
        if c[1] < T - .1: keep.append(c)
    fx = np.zeros((N + 3 * SR, 2), np.float32)
    for n, at, db, pan, tile in keep:
        x = snd[n]; p = np.clip((-.42 if tile % 2 == 0 else .42) + .25 * pan, -1, 1); g = 10 ** (db / 20); a = (p + 1) * np.pi / 4
        i = int(at * SR); y = x.mean(1)[:, None] * np.array([np.cos(a), np.sin(a)])[None] * 1.414 * g * .75 + x * g * .25; e = min(len(fx), i + len(y)); fx[i:e] += y[: e - i]
    # a small, dark room around the dry sounds
    r = np.random.default_rng(5); L = int(.55 * SR); ir = r.standard_normal((L, 2)) * np.exp(-np.arange(L) / SR / .11)[:, None]; ir = np.stack([np.convolve(ir[:, c], np.ones(14) / 14, "same") for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
    nf = 1 << int(np.ceil(np.log2(len(fx) + L))); wet = np.fft.irfft(np.fft.rfft(fx, nf, axis=0) * np.fft.rfft(ir, nf, axis=0), nf, axis=0)[: len(fx)]
    fx = (fx + .2 * wet)[:N] * np.clip((T - t) / .25, 0, 1)[:, None]
    # bed steps back a little under the sounds
    env = np.abs(fx).max(1); h = 480; ev = np.array([env[i:i + h].max() for i in range(0, N, h)]); lvl = 0; du = []
    for v in ev: lvl = max(v, lvl * .93); du.append(lvl)
    d = 1 - .22 * np.clip(np.interp(np.arange(N), np.arange(len(du)) * h, du) / .12, 0, 1)
    rb = np.sqrt((bed ** 2).mean()); bed *= .125 / max(rb, 1e-6)       # every bed sits at the same level first
    mix = bed * d[:, None] * 10 ** (BED_DB / 20) * 2 + fx * 10 ** (SFX_DB / 20) * 2
    m = os.path.join(tmp, "m.wav"); wr(m, mix); i, _ = lufs(m); os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", m, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", f"volume={-14 - i:.2f}dB,alimiter=limit=0.8:level=false:attack=2:release=80", "-c:a", "aac", "-b:a", "256k", "-t", str(T), "-movflags", "+faststart", out], check=True)
    a, p = lufs(out); fr = 20 * np.log10(np.sqrt((fx ** 2).mean()) / np.sqrt((bed ** 2).mean() * 10 ** (BED_DB / 10)) + 1e-9)
    print(f"{os.path.basename(out)}: {len(keep)}/{len(cues)} sounds, chimes shifted {shift:+d}, sounds vs bed {fr:+.1f} dB, I {a:.1f} LUFS, peak {p:.1f}")


if __name__ == "__main__":
    main()
