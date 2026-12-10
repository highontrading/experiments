"""Shorten long pauses in the ElevenLabs take and speed it up slightly, remapping the
word alignment so the picture stays in sync.  build/vo.mp3 -> build/vo_tight.wav"""
import json, os, re, subprocess, shutil
MAXP, TEMPO = float(os.environ.get("MAXP", 0.3)), float(os.environ.get("TEMPO", 1.05))
if not os.path.exists("build/vo_align_raw.json"): shutil.copy("build/vo_align.json", "build/vo_align_raw.json")
log = subprocess.run(["ffmpeg", "-i", "build/vo.mp3", "-af", "silencedetect=noise=-38dB:d=0.25", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
cuts = []  # (start, end) of removed audio: keep MAXP of each pause, centred
for a, b in zip(st, en):
    if b - a > MAXP: m = (b - a - MAXP) / 2; cuts.append((a + MAXP / 2 + 0 * m, b - MAXP / 2))
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "build/vo.mp3"], capture_output=True, text=True).stdout)
keep, t = [], 0.0
for a, b in cuts: keep.append((t, a)); t = b
keep.append((t, dur))
sel = "+".join(f"between(t,{a:.4f},{b:.4f})" for a, b in keep)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "build/vo.mp3", "-af", f"aselect='{sel}',asetpts=N/SR/TB,atempo={TEMPO}", "-ar", "44100", "build/vo_tight.wav"], check=True)
def remap(x):
    removed = 0.0
    for a, b in cuts:
        if x >= b: removed += b - a
        elif x > a: removed += x - a
    return (x - removed) / TEMPO
al = json.load(open("build/vo_align_raw.json"))
for k in ("character_start_times_seconds", "character_end_times_seconds"): al[k] = [round(remap(v), 4) for v in al[k]]
json.dump(al, open("build/vo_align.json", "w"))
print(f"{len(cuts)} pauses shortened; {dur:.2f}s -> {remap(dur):.2f}s")
