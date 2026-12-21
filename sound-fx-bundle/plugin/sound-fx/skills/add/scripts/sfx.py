#!/usr/bin/env python3
"""SOUND FX engine: find sounds, read a video's cuts and pauses, plan sound placement and mix it in.

Only needs Python 3.8+ and ffmpeg (system ffmpeg, SFX_FFMPEG=/path, or `pip install imageio-ffmpeg`).

    sfx.py doctor
    sfx.py list [--find "words"] [--pack whoosh] [--id <id>]
    sfx.py analyze <video>                         -> <video>.sfx/analysis.json
    sfx.py auto <video> [--style clean|punchy|playful|cinematic] [--density low|medium|high]
                                                   -> <video>.sfx/plan.json
    sfx.py check <plan.json>
    sfx.py mix <plan.json> [--preview] [-o out.mp4]
    sfx.py generate "<prompt>" [--seconds 2] [--name my-sound] [--dir folder]   (your own ElevenLabs key)
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.normpath(os.path.join(HERE, "..", "library"))


# ------------------------------------------------------------------ helpers
def ffmpeg_bin(name="ffmpeg"):
    env = os.environ.get("SFX_FFMPEG")
    if env and name == "ffmpeg":
        return env
    if env and name == "ffprobe":
        cand = os.path.join(os.path.dirname(env), "ffprobe" + (".exe" if env.endswith(".exe") else ""))
        if os.path.exists(cand):
            return cand
    found = shutil.which(name)
    if found:
        return found
    if name == "ffmpeg":
        try:
            import imageio_ffmpeg  # type: ignore
            return imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            return None
    return None


def run(cmd, capture=True):
    return subprocess.run(cmd, capture_output=capture, text=True, errors="replace")


def die(msg):
    print(f"✗ {msg}", file=sys.stderr)
    sys.exit(1)


def load_lib():
    path = os.path.join(LIB, "sounds.json")
    if not os.path.exists(path):
        die(f"sound library not found at {LIB}")
    meta = json.load(open(path))
    return meta, {s["id"]: s for s in meta["sounds"]}


def job_dir(video):
    d = os.path.splitext(os.path.abspath(video))[0] + ".sfx"
    os.makedirs(d, exist_ok=True)
    return d


def fmt_t(t):
    m, s = divmod(max(0.0, t), 60)
    return f"{int(m)}:{s:05.2f}"


def parse_t(v):
    """Seconds from 12.5, "12.5", "0:12.5" or "1:02:03"."""
    if isinstance(v, (int, float)):
        return float(v)
    parts = [float(p) for p in str(v).strip().split(":")]
    t = 0.0
    for p in parts:
        t = t * 60 + p
    return t


def probe(video):
    fp = ffmpeg_bin("ffprobe")
    if fp:
        r = run([fp, "-v", "error", "-show_entries", "format=duration:stream=codec_type,r_frame_rate,width,height",
                 "-of", "json", video])
        if r.returncode == 0:
            j = json.loads(r.stdout)
            st = j.get("streams", [])
            v = next((s for s in st if s.get("codec_type") == "video"), {})
            num, _, den = (v.get("r_frame_rate") or "30/1").partition("/")
            return {"duration": float(j["format"]["duration"]), "has_audio": any(s.get("codec_type") == "audio" for s in st),
                    "fps": round(float(num) / float(den or 1), 3), "width": v.get("width"), "height": v.get("height")}
    # no ffprobe (e.g. imageio-ffmpeg): parse ffmpeg -i
    r = run([ffmpeg_bin(), "-hide_banner", "-i", video])
    m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr)
    if not m:
        die(f"can't read {video}")
    dur = int(m[1]) * 3600 + int(m[2]) * 60 + float(m[3])
    fps = re.search(r"([\d.]+) fps", r.stderr)
    wh = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", r.stderr)
    return {"duration": dur, "has_audio": "Audio:" in r.stderr, "fps": float(fps[1]) if fps else 30.0,
            "width": int(wh[1]) if wh else None, "height": int(wh[2]) if wh else None}


# ------------------------------------------------------------------ commands
def cmd_doctor(a):
    ok = True
    ff = ffmpeg_bin()
    if ff:
        v = run([ff, "-version"]).stdout.splitlines()[0]
        print(f"✓ ffmpeg: {v[:60]}")
    else:
        ok = False
        print("✗ ffmpeg not found. Install it: macOS `brew install ffmpeg`, Windows `winget install Gyan.FFmpeg`, "
              "Linux `sudo apt install ffmpeg`, or `python3 -m pip install --user imageio-ffmpeg`.")
    print(f"✓ ffprobe: {ffmpeg_bin('ffprobe')}" if ffmpeg_bin("ffprobe") else "• ffprobe not found (optional)")
    try:
        meta, _ = load_lib()
        missing = [s["id"] for s in meta["sounds"] if not os.path.exists(os.path.join(LIB, s["mp3"]))]
        if missing:
            ok = False
            print(f"✗ library: {len(missing)} sound files missing (e.g. {missing[0]}). Reinstall the plugin.")
        else:
            print(f"✓ library: {len(meta['sounds'])} sounds in {len(meta['packs'])} packs")
    except SystemExit:
        ok = False
    key = "set" if os.environ.get("ELEVENLABS_API_KEY") else "not set (optional, only for `generate`)"
    print(f"• ELEVENLABS_API_KEY: {key}")
    print("all good" if ok else "fix the ✗ items above")
    return 0 if ok else 1


def cmd_list(a):
    meta, by_id = load_lib()
    if a.id:
        s = by_id.get(a.id) or die(f"no sound with id {a.id}")
        print(json.dumps({k: v for k, v in s.items() if k != "peaks"}, indent=1))
        return 0
    items = meta["sounds"]
    if a.pack:
        items = [s for s in items if s["pack"] == a.pack]
    if a.find:
        words = a.find.lower().split()
        def hay(s):
            return " ".join([s["name"], s["desc"], " ".join(s["tags"]), s["pack_title"]]).lower()
        items = [s for s in items if all(w in hay(s) for w in words)] or \
                [s for s in items if any(w in hay(s) for w in words)]
    if not a.find and not a.pack:
        for p in meta["packs"]:
            print(f"{p['number']} {p['title']:<24} {p['count']:>3}  [{p['key']}]  {p['desc']}")
        print(f"\n{len(meta['sounds'])} sounds. Use --pack <key> or --find \"words\".")
        return 0
    for s in items:
        loop = " loop" if s.get("loop") else ""
        print(f"{s['id']:<34} {s['seconds']:>5.2f}s{loop}  {s['desc']}")
    print(f"\n{len(items)} found")
    return 0


def detect_cuts(video, info, threshold=0.32):
    r = run([ffmpeg_bin(), "-hide_banner", "-nostats", "-i", video, "-an", "-sn",
             "-filter:v", f"scale=320:-2,select='gt(scene,{threshold})',showinfo", "-f", "null", "-"])
    times = sorted(float(m) for m in re.findall(r"pts_time:([\d.]+)", r.stderr))
    out = []
    for t in times:
        if 0.25 < t < info["duration"] - 0.15 and (not out or t - out[-1] > 0.35):
            out.append(round(t, 3))
    return out


def detect_pauses(video, info):
    if not info["has_audio"]:
        return [], []
    r = run([ffmpeg_bin(), "-hide_banner", "-nostats", "-i", video, "-vn", "-af",
             "silencedetect=noise=-35dB:d=0.35", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    pauses = [(round(s, 3), round(e, 3)) for s, e in zip(starts, ends)]
    speech_starts = [e for _, e in pauses if 0.2 < e < info["duration"] - 0.3]
    return pauses, speech_starts


def cmd_analyze(a):
    if not ffmpeg_bin():
        die("ffmpeg not found: run `doctor`")
    v = os.path.abspath(a.video)
    if not os.path.exists(v):
        die(f"video not found: {v}")
    info = probe(v)
    cuts = detect_cuts(v, info, a.threshold)
    pauses, speech = detect_pauses(v, info)
    res = {"video": v, **info, "cuts": cuts, "pauses": pauses, "speech_starts": speech}
    path = os.path.join(job_dir(v), "analysis.json")
    json.dump(res, open(path, "w"), indent=1)
    print(f"{os.path.basename(v)}: {info['duration']:.1f}s, {info['width']}x{info['height']} @ {info['fps']}fps, "
          f"{'with' if info['has_audio'] else 'no'} audio")
    print(f"cuts ({len(cuts)}): " + ", ".join(fmt_t(t) for t in cuts[:40]) + (" …" if len(cuts) > 40 else ""))
    if pauses:
        print(f"pauses ({len(pauses)}): " + ", ".join(f"{fmt_t(s)}–{fmt_t(e)}" for s, e in pauses[:20]))
    print(f"saved {path}")
    return 0


STYLES = {
    # transition sounds rotate per cut; 'open' plays at 0; 'end' near the end
    "clean": {"cut": ["whoosh-fast-swish-01", "whoosh-swipe-02", "whoosh-fast-swish-03", "ui-soft-click-01"],
              "open": "whoosh-air-whoosh-02", "end": "reward-payment-received", "vol": -16},
    "punchy": {"cut": ["whoosh-fast-swish-02", "impact-punch-01", "whoosh-swipe-01", "impact-text-slam-01",
                       "whoosh-fast-swish-01", "impact-punch-03"],
               "open": "whoosh-whoosh-hit-01", "end": "impact-cinematic-boom-03", "vol": -13},
    "playful": {"cut": ["ui-pop-01", "whoosh-swipe-02", "meme-bloop", "ui-pop-03", "whoosh-fast-swish-03", "magic-twinkle-01"],
                "open": "magic-sparkle-01", "end": "meme-ta-da", "vol": -14},
    "cinematic": {"cut": ["whoosh-air-whoosh-01", "whoosh-deep-sub-whoosh-02", "whoosh-air-whoosh-03", "riser-suction-01"],
                  "open": "impact-trailer-braam-02", "end": "impact-cinematic-boom-01", "vol": -14},
    "premium": {"cut": ["saas-micro-swish-01", "saas-glass-tap-02", "saas-micro-swish-02", "saas-soft-thock-01",
                        "saas-glass-swipe", "saas-glass-tap-01"],
                "open": "saas-modal-open", "end": "saas-logo-bloom", "vol": -15},
}
DENSITY_GAP = {"low": 3.0, "medium": 1.6, "high": 0.8}


def cmd_auto(a):
    v = os.path.abspath(a.video)
    d = job_dir(v)
    ap = os.path.join(d, "analysis.json")
    if not os.path.exists(ap) or json.load(open(ap)).get("video") != v:
        cmd_analyze(argparse.Namespace(video=v, threshold=0.32))
    an = json.load(open(ap))
    st = STYLES[a.style]
    gap = DENSITY_GAP[a.density]
    sounds = []
    if st.get("open"):
        sounds.append({"at": 0.0, "sound": st["open"], "volume": st["vol"] + 1, "note": "opening"})
    last, k = 0.0, 0
    for t in an["cuts"]:
        if t - last < gap:
            continue
        sounds.append({"at": round(max(0.0, t - 0.06), 3), "sound": st["cut"][k % len(st["cut"])], "volume": st["vol"],
                       "note": f"cut at {fmt_t(t)}"})
        last, k = t, k + 1
    if st.get("end") and an["duration"] > 6:
        sounds.append({"at": round(max(0.0, an["duration"] - 1.2), 3), "sound": st["end"], "volume": st["vol"],
                       "note": "ending"})
    plan = {"video": v, "style": a.style, "loudness": -14, "keep_original_audio": True, "original_volume": 0,
            "sounds": sounds}
    path = os.path.join(d, "plan.json")
    json.dump(plan, open(path, "w"), indent=1)
    print(f"plan: {len(sounds)} sounds ({a.style}, {a.density} density) → {path}")
    for s in sounds:
        print(f"  {fmt_t(s['at'])}  {s['sound']:<30} {s['volume']:>4} dB  {s.get('note', '')}")
    return 0


def resolve(plan, by_id):
    """Turn plan entries into concrete (file, start, gain, options) and collect problems."""
    info = probe(plan["video"])
    out, problems = [], []
    for i, s in enumerate(plan.get("sounds", [])):
        tag = f"#{i + 1}"
        if s.get("file"):
            f = os.path.expanduser(s["file"])
            if not os.path.isabs(f):
                f = os.path.join(os.path.dirname(plan["video"]), f)
            dur = None
            if not os.path.exists(f):
                problems.append(f"{tag}: file not found {f}")
                continue
        else:
            snd = by_id.get(s.get("sound", ""))
            if not snd:
                problems.append(f"{tag}: unknown sound id '{s.get('sound')}' (use `list --find`)")
                continue
            f, dur = os.path.join(LIB, snd["mp3"]), snd["seconds"]
        try:
            t = parse_t(s["end_at"]) - (dur or 0) if "end_at" in s else parse_t(s.get("at", 0))
        except (TypeError, ValueError):
            problems.append(f"{tag}: bad time {s.get('at', s.get('end_at'))}")
            continue
        if "end_at" in s and dur is None:
            problems.append(f"{tag}: end_at needs a library sound (own files: use at)")
            continue
        trim = 0.0
        if t < 0:
            trim, t = -t, 0.0
        if t > info["duration"]:
            problems.append(f"{tag}: starts at {fmt_t(t)}, after the video ends ({fmt_t(info['duration'])})")
            continue
        loop_until = parse_t(s["until"]) if s.get("until") is not None else None
        out.append({"file": f, "at": t, "trim": trim, "gain": float(s.get("volume", -14)), "pan": float(s.get("pan", 0)),
                    "fade_out": float(s.get("fade_out", 0)), "loop_until": loop_until, "speed": float(s.get("speed", 1.0))})
    return info, out, problems


def cmd_check(a):
    plan = json.load(open(a.plan))
    _, by_id = load_lib()
    info, items, problems = resolve(plan, by_id)
    for p in problems:
        print("✗", p)
    busy = sorted(i["at"] for i in items)
    crowd = [f"{fmt_t(x)}" for x, y in zip(busy, busy[1:]) if y - x < 0.12]
    if crowd:
        print("• sounds stacked within 0.12 s at: " + ", ".join(crowd) + " (fine if intended)")
    print(f"{len(items)} sounds OK, {len(problems)} problems, video {fmt_t(info['duration'])}")
    return 1 if problems else 0


def cmd_mix(a):
    if not ffmpeg_bin():
        die("ffmpeg not found: run `doctor`")
    plan = json.load(open(a.plan))
    _, by_id = load_lib()
    info, items, problems = resolve(plan, by_id)
    if problems:
        for p in problems:
            print("✗", p)
        die("fix the plan first (run `check`)")
    v = plan["video"]
    base, ext = os.path.splitext(v)
    out = a.out or (base + (" (sfx preview)" if a.preview else " (sfx)") + (ext if ext.lower() in (".mp4", ".mov", ".m4v") else ".mp4"))
    dur = info["duration"]
    cmd = [ffmpeg_bin(), "-hide_banner", "-y"]
    if a.preview:
        cmd += ["-t", f"{min(dur, a.preview_seconds):.3f}"]
    cmd += ["-i", v]
    for it in items:
        if it["loop_until"] is not None:
            cmd += ["-stream_loop", "-1"]
        cmd += ["-i", it["file"]]
    fl, labels = [], []
    keep = plan.get("keep_original_audio", True) and info["has_audio"]
    if keep:
        fl.append(f"[0:a]aresample=48000,aformat=channel_layouts=stereo,volume={float(plan.get('original_volume', 0))}dB[orig]")
        labels.append("[orig]")
    for n, it in enumerate(items, start=1):
        ch = f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo"
        if it["speed"] != 1.0:
            ch += f",atempo={min(2.0, max(0.5, it['speed']))}"
        if it["trim"] > 0:
            ch += f",atrim=start={it['trim']:.3f},asetpts=PTS-STARTPTS"
        if it["loop_until"] is not None:
            length = max(0.05, it["loop_until"] - it["at"])
            ch += f",atrim=0:{length:.3f},afade=t=out:st={max(0, length - 0.6):.3f}:d=0.6"
        if it["fade_out"] > 0:
            ch += f",areverse,afade=t=in:d={it['fade_out']:.3f},areverse"
        if it["pan"]:
            p = max(-1.0, min(1.0, it["pan"]))
            l, r = (1 - max(0, p)), (1 + min(0, p))
            ch += f",pan=stereo|c0={l:.3f}*c0|c1={r:.3f}*c1"
        ms = int(round(it["at"] * 1000))
        ch += f",volume={it['gain']}dB,adelay={ms}|{ms}[s{n}]"
        fl.append(ch)
        labels.append(f"[s{n}]")
    if not labels:
        die("nothing to mix")
    loud = float(plan.get("loudness", -14))
    fl.append(f"{''.join(labels)}amix=inputs={len(labels)}:duration=longest:dropout_transition=0:normalize=0,"
              f"atrim=0:{dur:.3f},loudnorm=I={loud}:TP=-1.5:LRA=11,aresample=48000[aout]")
    cmd += ["-filter_complex", ";".join(fl), "-map", "0:v:0?", "-map", "[aout]", "-c:v", "copy",
            "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", "-shortest", out]
    r = run(cmd)
    if r.returncode != 0:
        print(r.stderr[-2500:], file=sys.stderr)
        die("mix failed")
    print(f"✓ {len(items)} sounds mixed at {loud:g} LUFS → {out}")
    return 0


def cmd_generate(a):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        die("set ELEVENLABS_API_KEY to your own ElevenLabs key to generate custom sounds")
    body = json.dumps({"text": a.prompt, "duration_seconds": a.seconds, "prompt_influence": 0.4}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        data = urllib.request.urlopen(req, timeout=120).read()
    except Exception as e:  # noqa: BLE001
        die(f"ElevenLabs request failed: {e}")
    d = os.path.expanduser(a.dir)
    os.makedirs(d, exist_ok=True)
    name = re.sub(r"[^a-z0-9]+", "-", (a.name or a.prompt).lower()).strip("-")[:48] or "sound"
    path = os.path.join(d, name + ".mp3")
    open(path, "wb").write(data)
    print(f"✓ saved {path} (use it in a plan with \"file\": \"{path}\")")
    return 0


def main():
    ap = argparse.ArgumentParser(prog="sfx.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    sp.add_parser("doctor")
    p = sp.add_parser("list")
    p.add_argument("--find")
    p.add_argument("--pack")
    p.add_argument("--id")
    p = sp.add_parser("analyze")
    p.add_argument("video")
    p.add_argument("--threshold", type=float, default=0.32, help="scene-cut sensitivity 0.1 (more) … 0.6 (fewer)")
    p = sp.add_parser("auto")
    p.add_argument("video")
    p.add_argument("--style", choices=sorted(STYLES), default="clean")
    p.add_argument("--density", choices=sorted(DENSITY_GAP), default="medium")
    p = sp.add_parser("check")
    p.add_argument("plan")
    p = sp.add_parser("mix")
    p.add_argument("plan")
    p.add_argument("-o", "--out")
    p.add_argument("--preview", action="store_true", help="render only the first --preview-seconds")
    p.add_argument("--preview-seconds", type=float, default=15)
    p = sp.add_parser("generate")
    p.add_argument("prompt")
    p.add_argument("--seconds", type=float, default=2.0)
    p.add_argument("--name")
    p.add_argument("--dir", default="~/SOUND FX/my sounds")
    a = ap.parse_args()
    return {"doctor": cmd_doctor, "list": cmd_list, "analyze": cmd_analyze, "auto": cmd_auto, "check": cmd_check,
            "mix": cmd_mix, "generate": cmd_generate}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main() or 0)
