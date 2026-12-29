"""Sound of a reel: voice, music that steps back under it, and effects whose loudest moment lands on the action.   python3 reels/mix.py duck  -> build/audio/duck.wav"""
import json, os, re, subprocess, sys
import numpy as np
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + "/../sound"); import mixer; from mixer import Mix, SR
_load = mixer.load
def load(k):
    if not k.startswith("ui/"): return _load(k)
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{H}/ui/mfxu-{k[3:]}.wav", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).copy()
mixer.load = load
def rd(f, af=None): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, *(["-af", af] if af else []), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
bare = lambda s: re.sub(r"[^a-z0-9']", "", s.lower())
class Clock:
    def __init__(s, n):
        s.w = json.load(open(f"{H}/vo/{n}.json")); s.r = json.load(open(f"{H}/reels.json"))[n]; off, seen, s.words, s.cuts = s.r["lead"], {}, [], [(0, s.r["lead"])]
        for t, a, b in s.w:
            seen[t] = seen.get(t, 0) + 1
            for g, k, d in s.r["gaps"]:
                if g == t and k == seen[t]: off += d; s.cuts.append((a, off))
            s.words.append((bare(t), a + off, b + off))
        s.dur = round((s.words[-1][2] + s.r["tail"]) * 24) / 24
    def _f(s, w, n): return [x for x in s.words if x[0] == bare(w)][n - 1]
    def at(s, w, n=1): return s._f(w, n)[1]
    def end(s, w, n=1): return s._f(w, n)[2]
def rev(m, k, end, g, r=1.0):      # a sound played backwards, its loudest moment at `end`
    a = mixer.rate(mixer.snd(k), r)[::-1].copy(); h = len(a) - mixer.hit_point(a[::-1]); m.add(a, end - h / SR, g)
def letters(m, t0, k, g, r=1.0, step=.1):
    for i in range(6): m.hit(k, t0 + i * step, g, r * (1 + .05 * i), pan=(i - 2.5) * .16)

def duck(m, c):
    hit, d2 = c.at("wet") - .05, c.at("drop"); m.hit("du_whoosh", hit - .22, .16, .7); m.hit("wh_burst", hit, .62, .92); m.hit("gd_seat", hit, .4, .7); m.hit("wh_pour", hit + .55, .16, maxlen=2.4); m.hit("pg_squeak", hit + .62, .26, .62, maxlen=1.1)
    m.hit("rk_sweep", c.at("it's") + .25, .14); m.hit("ui/glow", c.at("it's") + .1, .12); m.hit("rk_sweep", c.at("with") + .3, .13, 1.2)
    for i, d in enumerate([0, .16, .3, .42, .55, .2, .34]): m.hit("rk_splash", d2 + d, .17, 1.2 + .09 * i, pan=[-.5, .5, -.6, .6, -.2, -.7, .7][i]); m.hit("pg_squeak", d2 + d + .12, .06, 1.5 + .12 * i, maxlen=.5)
    letters(m, c.at("comment") + .02, "rk_splash", .17, 1.0); m.bed("wh_pour", .022, fin=1, fout=1)
def bust(m, c):
    A, B, C = c.at("this", 2) - .15, c.at("this", 3) - .2, c.at("every") - .1; m.hit("rl_stone", A + .5, .42, 1.0); m.hit("gd_lock", A + 1.65, .26, .7); m.hit("rl_stone", B + .35, .42, .86); m.hit("bz_lift", B + .7, .13); rev(m, "rl_stone", C + .75, .3, 1.3); m.hit("gd_seat", C + .8, .42, .85); m.hit("gd_lock", C + .82, .3, .8)
    letters(m, c.at("comment") + .02, "gd_lock", .26, 1.0); letters(m, c.at("comment") + .03, "ct_coin", .05, .7)
def tvs(m, c):
    for i, t in enumerate([.3, .72, 1.12, 1.52, 1.98, 2.42]): p = -.4 if i in (0, 3, 4) else .4; m.hit("gd_seat", t, .5, .95 + .04 * i, pan=p); m.hit("ct_box", t, .3, .55, pan=p); m.hit("rl_static", t + .24, .07, 1 + .05 * i, pan=p, maxlen=.55)
    k = [c.at("storm") - .2, c.at("chase") - .16, c.at("tiny") - .2, c.at("toy") - .16, c.at("just") - .05, c.at("comment")]
    for t in k: m.hit("rl_static", t + .05, .1, 1.3, maxlen=.22)
    m.hit("wh_burst", k[0] + .4, .32, maxlen=1.6); m.hit("wh_thunder", k[0] + .25, .22, maxlen=1.6); m.hit("rk_engine", k[1] + .3, .2, maxlen=1.4); m.hit("rk_horn", k[1] + .75, .12); m.hit("bz_lift", k[2] + .4, .2); m.hit("bz_bell", k[2] + .15, .12); m.hit("du_clang", k[3] + .4, .3); m.hit("du_blocks", k[3] + .85, .32); m.hit("ui/confirm", k[5] + .1, .2); m.bed("gl_wind", .025)
def camera(m, c):
    f = c.at("four"); m.hit("ui/settle", .3, .1)
    for t in (f + .02, f + .24, f + .46, f + .7): m.hit("rl_shutter", t, .34)
    for w, n in (("beach", -.1), ("neon", -.1), ("snowy", -.1), ("in", -.02), ("new", -.02), ("light", -.05), ("that's", -.05)): t = c.at(w) + n; m.hit("du_whoosh", t, .16, 1.15); m.hit("rl_shutter", t + .02, .3)
    b, n, s, i = c.at("beach"), c.at("neon"), c.at("snowy"), c.at("in"); m.bed("wh_pour", .05, b - .1, .2, .2, n - b); m.bed("rl_static", .014, n - .1, .1, .2, s - n); m.bed("pg_wind", .09, s - .1, .2, .3, i - s); m.bed("pg_wind", .06, c.at("that's"), .3, .8); letters(m, c.at("comment") + .02, "gd_seat", .24, 1.2); letters(m, c.at("comment") + .04, "gd_roots", .05, 1.6)
def ship(m, c):
    m.bed("wh_storm", .30, 0, .02, 1.6, 2.6); m.hit("wh_burst", .75, .55, .8); m.hit("wh_burst", 1.5, .25, 1.1); m.bed("wh_pour", .06, .6, .5, 2.5, 4); t = c.at("then") - .1; m.hit("wh_boat", t + 1.0, .28, .85); m.hit("gd_rumble", t + 1.4, .16); m.bed("wh_pour", .045, t, .8, 1); m.hit("wh_boat", c.at("describe"), .15, .75); m.hit("wh_boat", c.at("so") - .4, .12, .9); m.hit("pg_squeak", c.at("room") - .05, .16, 1.0, maxlen=.8); letters(m, c.at("comment") + .02, "rk_splash", .19, .9)
def clocks(m, c):
    k = c.end("keyframes"); t = .12
    while t < k - .3: m.bed("rl_alarm", .17, t, .03, .1, min(1.5, k - t)); t += 1.4
    m.hit("gd_seat", c.at("tweak"), .4); m.hit("ct_coin", c.at("tweak") + .02, .1, .6)
    for i in range(3): m.hit("gd_seat", c.at("render") + .12 * i, .32, 1 + .06 * i, pan=(i - 1) * .5); m.hit("ct_coin", c.at("render") + .12 * i + .02, .08, .6 + .1 * i)
    F, O, U = c.at("one", 3) - .1, c.at("or"), c.at("do") - .15; stop = lambda t: O + .03 - t
    for d, r, g in ((.35, 1, .5), (.8, .85, .5), (1.2, 1.12, .42)): m.bed("rl_clatter", g, F + d - .3, .12, .03, max(.1, stop(F + d - .3)))
    m.hit("gd_seat", O, .3, .6); m.hit("ui/tick", O + .55, .12); m.hit("ui/tick", O + 1.55, .12); m.hit("ui/tick", O + 2.55, .1); rev(m, "rl_clatter", U + .5, .3, 1.2); m.hit("bz_lift", U + .7, .24); m.hit("ui/glow", U + 1.2, .14)
    for i in range(6): m.hit("ui/tick", U + 1.8 + i, .06)
    letters(m, c.at("comment") + .02, "ct_box", .26, .6)
def lamps(m, c):
    T, M = c.at("thousand") - .12, c.at("more") - .15; m.bed("bz_night", .05, 0, .5, .5); m.bed("bz_night", .05, 3.6, .5, .5); m.bed("bz_night", .05, 7.2, .5, .5); m.hit("bz_lamps", .2, .12); m.hit("bz_lift", T + .5, .28); m.hit("bz_lamps", T + .1, .24); r = np.random.default_rng(4)
    for i in range(34): u = r.random() ** .8 * 2.0; m.hit("ui/glass", T + u, .035 * (1 - u / 2.6), .9 + r.random() * .9, pan=r.random() * 1.4 - .7)
    m.hit("bz_lamps", c.at("flame"), .16, .8); m.hit("ui/glow", c.at("glow"), .12); m.hit("rk_splash", c.at("reflection"), .05, .6); m.hit("bz_lift", M + .6, .26, .9); m.hit("bz_wings", M + .3, .12, .7); letters(m, c.at("comment") + .02, "rk_splash", .13, .9)
def boombox(m, c):
    B0, b = 1.44, 60 / 101; m.hit("ct_click", 1.24, .4, .9); m.hit("ui/settle", .4, .06); K = int((c.dur - B0) / b); mood = round((c.at("mood") - B0) / b)
    for k in range(K):
        m.hit("pg_boop", B0 + k * b, .06, [1, 1.12, .89, 1.26][k % 4], pan=[-.5, .4, -.2, .6][k % 4])
        if k % 4 == 0: m.hit("gd_seat", B0 + k * b + .75 * b, .15, 1.1)
    m.hit("rk_sweep", B0 + round((c.at("code") - B0) / b) * b + .15, .14); m.hit("du_shock", B0 + mood * b, .26); c0 = int(np.ceil((c.at("comment") - B0) / b))
    for i in range(6): m.hit("ct_box", B0 + (c0 + i * .5) * b, .24, .65 + .05 * i, pan=(i - 2.5) * .16)
def chess(m, c):
    for w, n, d in (("posts", 1, 0), ("same", 1, 0), ("same", 2, 0), ("same", 3, 0), ("trend", 1, .1)): t = c.at(w, n) + d + .34; m.hit("ct_box", t, .36, .55); m.hit("gd_seat", t, .24, 1.25); m.hit("gd_lock", t + .015, .08, .9)
    H_, S, B, G, M = c.at("nobody") - .04, c.at("any") + .1, c.at("size") - .16, c.at("size") + .06, c.at("move", 2) + .42; rev(m, "du_whoosh", H_ - .02, .2, .6); m.hit("du_shock", H_, .5, .8); m.hit("gd_seat", H_, .6, .75); m.hit("du_blocks", H_ + .45, .34, .75); m.hit("ct_box", H_ + .95, .2, .6, pan=-.5); m.hit("ct_box", H_ + 1.25, .15, .7, pan=.6)
    m.hit("du_whoosh", S, .2); m.hit("du_whoosh", B, .2, 1.2); m.hit("gd_rumble", G + .3, .42, .8); m.hit("du_shock", G + .15, .3, .6); m.hit("ct_box", M, .3, .6); m.hit("gd_lock", M, .12); letters(m, c.at("comment") + .02, "ct_box", .28, .6)
def laptop(m, c):
    r = np.random.default_rng(2); T0, T1, F0, F1 = c.at("type") - .1, c.end("sentence") + .05, c.at("want") + .1, c.end("flowers") + .25
    for a, b, n in ((T0, T1, 31), (F0, F1, 12)):
        for i in range(n): m.hit(["ui/key", "ui/key-2"][i % 2], a + (b - a) * (i + .5) / n, .13 + .05 * r.random(), .92 + r.random() * .16, pan=r.random() * .5 - .25)
    m.hit("ui/confirm", c.at("open") + .05, .14); G, S, L, N, M = c.at("grows") - .3, c.at("set") - .15, c.at("light") - .1, c.at("sound") - .1, c.at("so") - .02
    m.hit("ui/select", T1 + .1, .14); m.hit("gd_roots", G + .3, .32); m.hit("bz_wings", G + .5, .1, .8); m.hit("gd_roots", S + .35, .3, .82); m.hit("du_whoosh", c.at("camera") + .3, .15, .9); m.hit("ui/glow", L + .2, .2); m.hit("bz_lift", L + .4, .1); m.bed("bz_birds", .2, N, .1, .8); m.hit("bz_wings", N + .3, .16, 1.2); m.hit("gd_roots", M + .3, .32, 1.15); m.hit("bz_lift", M + .4, .2); m.bed("bz_birds", .1, M + 1, .4, 1); letters(m, c.at("comment") + .02, "ct_box", .24, .75, .09)

def lufs(f):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"^\s+I:\s+(-?[\d.]+) LUFS", e, re.M)[-1]), float(re.findall(r"^\s+Peak:\s+(-?[\d.]+) dBFS", e, re.M)[-1])
def wav(f, x): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_f32le", f], input=x.astype(np.float32).tobytes(), check=True)
def main(n):
    c = Clock(n); N = int(c.dur * SR); out = f"{H}/../build/audio"; os.makedirs(out, exist_ok=True)
    v = rd(f"{H}/vo/{n}.mp3", "highpass=f=75,equalizer=f=3400:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.6:attack=6:release=110:makeup=1.5"); vo = np.zeros((N + SR, 2), np.float32)
    for i, (a, off) in enumerate(c.cuts):
        a0 = max(0, a - .03) if i else 0; b = c.cuts[i + 1][0] - .03 if i + 1 < len(c.cuts) else len(v) / SR; s = v[int(a0 * SR):int(b * SR)].copy(); k = int(.012 * SR); s[:k] *= np.linspace(0, 1, k)[:, None]; s[-k:] *= np.linspace(1, 0, k)[:, None]; p = int((a0 + off) * SR); vo[p:p + len(s)] += s[:len(vo) - p]
    vo = vo[:N]; vo *= .115 / np.sqrt((vo[np.abs(vo).max(1) > .01] ** 2).mean())
    m = Mix(c.dur); globals()[n](m, c); fx = m.b[:N]; fx = np.pad(fx, ((0, N - len(fx)), (0, 0)))
    h = 480; e = np.abs(vo).max(1); lv, du = 0, []
    for i in range(0, N, h): lv = max(min(1, e[i:i + h].max() / .08), lv - .022); du.append(lv)
    k = np.ones(9) / 9; du = np.convolve(np.pad(du, 4, "edge"), k, "valid"); d = np.interp(np.arange(N), np.arange(len(du)) * h, du)[:, None]; t = np.arange(N)[:, None] / SR
    st = 1.42 if n == "boombox" else 0; b = rd(f"{H}/music/{n}.mp3"); b *= .125 / np.sqrt((b ** 2).mean()); b = np.concatenate([np.zeros((int(st * SR), 2), np.float32), b])[:N]; b = np.pad(b, ((0, N - len(b)), (0, 0))); up, low = (.66, .27) if n == "boombox" else (.5, .17)
    b *= (up - (up - low) * d) * np.clip((c.dur - t) / 1.3, 0, 1) ** 1.2 * (1 if st else np.clip(t / .05, 0, 1)); x = vo + b + fx * (1 - .3 * d) * .8; x[-int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))[:, None]
    f = f"{out}/{n}.wav"; wav(f + ".raw.wav", x); i, _ = lufs(f + ".raw.wav"); g = -14 - i
    for _ in range(3):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f + ".raw.wav", "-af", f"volume={g:.2f}dB,alimiter=limit=0.80:level=false:attack=3:release=90", "-ar", str(SR), "-c:a", "pcm_s16le", f], check=True); L, p = lufs(f)
        if abs(L + 14) < .3: break
        g += -14 - L
    os.remove(f + ".raw.wav"); q = d[:, 0] > .5; rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print(f"{n}: {c.dur:.2f} s, {L:.1f} LUFS, peak {p:.1f} dB, voice over music {rms(vo[q]) - rms(b[q]):.1f} dB, over effects {rms(vo[q]) - rms(fx[q] * .56):.1f} dB, loudest effect {np.abs(fx).max():.2f}")
if __name__ == "__main__":
    for n in sys.argv[1:]: main(n)
