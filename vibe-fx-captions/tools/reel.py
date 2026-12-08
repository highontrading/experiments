"""Voiceover + timeline for each reel.

    python3 tools/reel.py <bg> [all|0|1|2|3] [--dry]

Reads scripts/<bg>.json, makes ONE ElevenLabs call per reel (cached by text), turns the
character alignment into word timings, spaces the lines so every style gets 3.2-5 s, and writes
  build/reels/<id>.json      the timeline render.js draws (segments, words, CTA, footage cuts, VO envelope)
  build/audio/<id>_vo.wav    the re-spaced voiceover (48 kHz mono)
"""
import base64, hashlib, json, os, re, subprocess, sys, urllib.request
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
VOICE = "TX3LPaxmHKxFdv7VOQHJ"          # Liam: young, energetic social-media creator
MODEL = "eleven_v4_turbo"
CTA = "Comment typography, and I'll send you the detailed guide to set it up."
SR = 48000
FPS = 30
LEAD = 0.28          # silence before each line's first word
TAIL = 0.55          # breathing room after each line's last word
MIN_SEG, MAX_SEG = 3.3, 5.2
STYLE_SRC = {"vi-ar-hand": {"off": 2.7, "zoom": 1.0, "fx": .5, "fy": .36}}   # styles that need a moment of the clip
FRAMES = {
    "standing": [(1.0, .5, .36), (1.24, .5, .30), (1.0, .5, .36), (1.38, .5, .27), (1.12, .5, .33)],
    "living-room": [(1.0, .45, .40), (1.14, .42, .46), (1.07, .50, .42)],
    "chair-studio": [(1.0, .55, .45), (1.18, .62, .46), (1.08, .60, .50)],
}


def tts(text, out_json):
    if os.path.exists(out_json):
        return json.load(open(out_json))
    body = json.dumps({"text": text, "model_id": MODEL,
                       "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35,
                                          "use_speaker_boost": True, "speed": 1.04}}).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": "x", "Content-Type": "application/json"})
    d = json.loads(urllib.request.urlopen(req, timeout=180).read())
    if "audio_base64" not in d:
        raise SystemExit(f"TTS failed: {d}")
    json.dump({"text": text, "alignment": d["alignment"], "normalized": d.get("normalized_alignment")}, open(out_json, "w"))
    open(out_json.replace(".json", ".mp3"), "wb").write(base64.b64decode(d["audio_base64"]))
    return json.load(open(out_json))


def decode(mp3):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def word_times(text, al):
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    if "".join(chars) != text:
        raise SystemExit("alignment text mismatch")
    out = []
    for m in re.finditer(r"\S+", text):
        a, b = m.start(), m.end() - 1
        out.append((m.group(), st[a], en[b]))
    return out


def build(bg, k, reel, dry=False):
    rid = reel["id"]
    segs = reel["segments"]
    lines = [s["text"].strip() for s in segs]
    spoken = [re.sub(r"\*", "", l) for l in lines]
    text = " ".join(spoken + [CTA])
    h = hashlib.sha1((text + VOICE + MODEL).encode()).hexdigest()[:10]
    os.makedirs(f"{ROOT}/build/vo", exist_ok=True)
    vo_json = f"{ROOT}/build/vo/{rid}_{h}.json"
    if dry:
        print(rid, len(text), "chars", "(cached)" if os.path.exists(vo_json) else "")
        return len(text) * (0 if os.path.exists(vo_json) else 1)
    v = tts(text, vo_json)
    audio = decode(vo_json.replace(".json", ".mp3"))
    wt = word_times(text, v["alignment"])

    # split word timings back into lines
    groups, i = [], 0
    for l in lines + [CTA]:
        toks = l.split()
        g = []
        for tok in toks:
            w, a, b = wt[i]; i += 1
            g.append({"w": w, "emph": tok.startswith("*") or tok.rstrip(",.!?:;").endswith("*"), "a": a, "b": b})
        groups.append(g)

    # layout: each line gets LEAD + speech + TAIL, clamped
    T, out_segs, pieces = 0.0, [], []
    fbg = bg.replace("poster-", "")                     # footage background
    frames = FRAMES.get(fbg, FRAMES["standing"])
    offs = [(1.3 + j * 4.7 + k * 2.3) % 12.5 for j in range(len(groups))]
    for j, g in enumerate(groups):
        s0, s1 = g[0]["a"], g[-1]["b"]
        cta = j == len(groups) - 1
        dur = (s1 - s0) + LEAD + (2.0 if cta else TAIL)
        if not cta:
            dur = min(MAX_SEG, max(MIN_SEG, dur))
        shift = T + LEAD - s0
        prev_end = groups[j - 1][-1]["b"] if j else 0.0
        nxt = groups[j + 1][0]["a"] if j + 1 < len(groups) else len(audio) / SR
        src0 = (prev_end + s0) / 2 if j else 0.0
        src1 = (s1 + nxt) / 2 if j + 1 < len(groups) else len(audio) / SR
        pieces.append((src0, src1, src0 + shift))
        words = [{"w": x["w"], "emph": x["emph"], "t0": round(x["a"] + shift, 3), "t1": round(x["b"] + shift, 3)} for x in g]
        z, fx, fy = frames[j % len(frames)]
        seg = {"t0": round(T, 3), "t1": round(T + dur, 3), "words": words, "seed": j,
               "src": {"off": round(offs[j], 2), "zoom": z, "fx": fx, "fy": fy}}
        if cta:
            seg["src"] = {"off": round(offs[j], 2), "zoom": 1.0, "fx": .5, "fy": .4}
            cta_seg = seg
        else:
            seg["style"] = segs[j]["style"]
            if seg["style"] in STYLE_SRC: seg["src"] = dict(STYLE_SRC[seg["style"]])
            out_segs.append(seg)
        T += dur
    total = round(T, 3)

    # re-spaced VO track
    vo = np.zeros(int(total * SR) + SR)
    for a, b, d in pieces:
        x = audio[int(a * SR):int(b * SR)]
        n = len(x); f = min(n // 2, int(0.01 * SR))
        if f:
            x = x.copy(); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
        o = int(max(0, d) * SR)
        vo[o:o + n] += x[:len(vo) - o]
    vo = vo[:int(total * SR)]
    pk = np.max(np.abs(vo)) or 1
    vo = vo / pk * 0.89
    os.makedirs(f"{ROOT}/build/audio", exist_ok=True)
    pcm = (np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    f"{ROOT}/build/audio/{rid}_vo.wav"], input=pcm, check=True)
    # loudness envelope at FPS for voice-reactive styles
    hop = SR // FPS
    rms = np.array([np.sqrt(np.mean(vo[i:i + hop] ** 2)) for i in range(0, len(vo), hop)])
    env = np.clip(rms / (np.percentile(rms[rms > 0.01], 95) if np.any(rms > 0.01) else 1), 0, 1)
    env = np.convolve(env, [0.25, 0.5, 0.25], "same")

    reel_json = {"id": rid, "bg": fbg, "collection": "poster" if bg.startswith("poster-") else "captions", "theme": reel.get("theme", ""), "fps": FPS, "dur": total,
                 "segments": out_segs, "cta": cta_seg, "watermark": "@ideabro.studio",
                 "env": [round(float(x), 3) for x in env], "envFps": FPS, "label": True}
    os.makedirs(f"{ROOT}/build/reels", exist_ok=True)
    json.dump(reel_json, open(f"{ROOT}/build/reels/{rid}.json", "w"))
    print(rid, f"{total:.1f}s", [round(s["t1"] - s["t0"], 2) for s in out_segs])
    return 0


if __name__ == "__main__":
    bg = sys.argv[1]
    which = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith("--") else "all"
    dry = "--dry" in sys.argv
    sc = json.load(open(os.environ.get("SCRIPT") or f"{ROOT}/scripts/{bg}.json"))
    total = 0
    for k, r in enumerate(sc["reels"]):
        if which == "all" or str(k) == which:
            total += build(bg, k, r, dry) or 0
    if dry:
        print("chars to synthesize:", total)
