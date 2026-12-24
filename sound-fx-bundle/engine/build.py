"""Render every sound in the catalog to WAV (48 kHz / 24-bit) and MP3 (320 kbps), plus sounds.json.

    python3 engine/build.py                 # everything into dist/
    python3 engine/build.py --only whoosh   # one pack (by key) or a sound name substring
    python3 engine/build.py --check         # render in memory and print stats, write nothing
"""
import argparse
import csv
import re
import hashlib
import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from scipy.io import wavfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from registry import PACK, PACKS, REGISTRY  # noqa: E402
from synth import SR, finish  # noqa: E402
import packs_motion  # noqa: E402,F401
import packs_digital  # noqa: E402,F401
import packs_fun  # noqa: E402,F401
import packs_foley  # noqa: E402,F401
import packs_saas  # noqa: E402,F401
import packs_pro  # noqa: E402,F401

BUNDLE = "SOUND FX"
VERSION = "1.2.0"


def seed_for(name, v):
    return int(hashlib.sha1(f"{name}:{v}".encode()).hexdigest()[:8], 16)


def jobs(only=None):
    out = []
    for s in REGISTRY:
        if only and only != s.pack and only.lower() not in s.name.lower():
            continue
        for v in range(s.variants):
            out.append((s.pack, s.name, v))
    return out


def file_stem(name, v, variants):
    return f"{name} {v + 1:02d}" if variants > 1 else name


def render_one(job):
    pack, name, v = job
    s = next(x for x in REGISTRY if x.pack == pack and x.name == name)
    rng = np.random.default_rng(seed_for(name, v))
    y = s.fn(rng, v)
    y = finish(y, s.peak_db, loop=s.loop, max_rms_db=-16.0 if s.loop else -12.0)
    return job, y


def stats(y):
    a = np.abs(y)
    rms = np.sqrt(np.mean(y.astype(float) ** 2))
    return {"seconds": round(len(y) / SR, 3), "peak_db": round(float(20 * np.log10(a.max() + 1e-12)), 2),
            "rms_db": round(float(20 * np.log10(rms + 1e-12)), 1),
            "stereo_corr": round(float(np.corrcoef(y[:, 0], y[:, 1])[0, 1]) if np.std(y[:, 0]) * np.std(y[:, 1]) > 0 else 1.0, 2)}


def peaks(y, bins=72):
    a = np.abs(y).max(1)
    edges = np.linspace(0, len(a), bins + 1).astype(int)
    p = np.array([a[i:j].max() if j > i else 0 for i, j in zip(edges[:-1], edges[1:])])
    return [round(float(x), 3) for x in p / (p.max() + 1e-12)]


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def write(y, wav_path, mp3_path):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wavfile.write(tmp.name, SR, y)
    try:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-c:a", "pcm_s24le", wav_path], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp.name, "-c:a", "libmp3lame", "-b:a", "320k",
                        "-ar", "48000", mp3_path], check=True)
    finally:
        os.unlink(tmp.name)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(HERE), "dist", BUNDLE))
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    a = ap.parse_args()

    todo = jobs(a.only)
    catalog = []
    bad = 0
    with ProcessPoolExecutor(a.workers) as ex:
        for (pack, name, v), y in ex.map(render_one, todo):
            s = next(x for x in REGISTRY if x.pack == pack and x.name == name)
            num, key, title, _ = PACK[pack]
            st = stats(y)
            flag = ""
            if not np.isfinite(y).all() or st["seconds"] < 0.01 or st["rms_db"] < -60:
                flag, bad = " !!", bad + 1
            stem = file_stem(name, v, s.variants)
            folder = f"{num} {title}"
            rel_wav = f"{folder}/WAV/{stem}.wav"
            rel_mp3 = f"{folder}/MP3/{stem}.mp3"
            print(f"{num} {stem:<28} {st['seconds']:>6.2f}s  rms {st['rms_db']:>6.1f} dB  corr {st['stereo_corr']:>5}{flag}")
            if not a.check:
                os.makedirs(os.path.join(a.out, folder, "WAV"), exist_ok=True)
                os.makedirs(os.path.join(a.out, folder, "MP3"), exist_ok=True)
                write(y, os.path.join(a.out, rel_wav), os.path.join(a.out, rel_mp3))
            catalog.append({"id": f"{key}-{slug(stem)}", "pack": key, "pack_title": title,
                            "pack_number": num, "name": stem, "sound": name, "variant": v + 1,
                            "variants": s.variants, "desc": s.desc, "tags": s.tags, "loop": s.loop,
                            "wav": rel_wav, "mp3": rel_mp3, **st, "peaks": peaks(y)})
    print(f"\n{len(catalog)} sounds, {bad} flagged")
    if not a.check and not a.only:
        meta = {"bundle": BUNDLE, "version": VERSION, "sample_rate": SR, "bit_depth": 24,
                "packs": [{"number": p[0], "key": p[1], "title": p[2], "desc": p[3],
                           "count": sum(1 for c in catalog if c["pack"] == p[1])} for p in PACKS],
                "sounds": catalog}
        with open(os.path.join(a.out, "sounds.json"), "w") as f:
            json.dump(meta, f, indent=1)
        with open(os.path.join(a.out, "Sound List.csv"), "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["Pack", "Sound", "Seconds", "Loop", "Description", "Tags", "WAV file", "MP3 file"])
            for c in catalog:
                w.writerow([f"{c['pack_number']} {c['pack_title']}", c["name"], c["seconds"], "yes" if c["loop"] else "",
                            c["desc"], ", ".join(c["tags"]), c["wav"], c["mp3"]])
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
