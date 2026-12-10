"""Mix narration + music (ducked) + SFX placed from the timeline -> build/sound.wav.
Skips any stem that is missing, so it works with VO only."""
import json, os, subprocess
TL = json.load(open("build/timeline.json")); SC = {s["name"]: s for s in TL["scenes"]}
S = {s["id"]: s for s in TL["sentences"]}
def wt(sid, frag, n=0): return [w for w in S[sid]["words"] if frag.lower() in w["w"].lower()][n]["t0"]
cues = [(SC[n]["t0"] - 0.3, "whoosh", 0.5) for n in ["counter", "share", "title", "stack", "better", "cta"]]
cues += [(0.2, "paper", 0.6), (wt("hook", "noon") - 0.8, "paper", 0.6), (wt("hook", "not"), "pop", 0.6),
         (wt("noon", "1") - 0.1, "tick", 0.4), (wt("same", "same", 0), "stamp", 0.6), (wt("same", "same", 1), "stamp", 0.6),
         (wt("same", "nearly") + 0.1, "pop", 0.7), (wt("better", "better") - 0.3, "paper", 0.5), (wt("better", "smarter") - 0.3, "paper", 0.5),
         (wt("better", "cleaner") - 0.3, "paper", 0.5), (wt("cta", "carbontracker") - 0.1, "type", 0.5), (SC["end"]["t0"] + 0.6, "chime", 0.6)]
ins, flt, mixes = [], [], []
VO = "build/vo_tight.wav" if os.path.exists("build/vo_tight.wav") else "build/vo.mp3"
if os.path.exists(VO):
    ins += ["-i", VO]; flt.append(f"[{len(ins)//2-1}]adelay=400|400,apad,asplit[vo][vok]"); mixes.append("[vo]")
if os.path.exists("build/music.mp3"):
    ins += ["-i", "build/music.mp3"]; i = len(ins)//2 - 1
    ve = TL["sentences"][-1]["t1"]
    flt.append(f"[{i}]volume='0.3+0.25*min(max((t-{ve:.2f})/1.5\\,0)\\,1)':eval=frame,afade=t=out:st=58.3:d=1.7[m0]")
    flt.append("[m0][vok]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[mus]" if "[vo]" in mixes else "[m0]anull[mus]")
    mixes.append("[mus]")
elif "[vo]" in mixes:
    flt[-1] = flt[-1].replace(",asplit[vo][vok]", "[vo]")
for j, (t, k, v) in enumerate(cues):
    f = f"build/sfx/{k}.mp3"
    if not os.path.exists(f): continue
    ins += ["-i", f]; i = len(ins)//2 - 1; ms = int(max(0, t) * 1000)
    flt.append(f"[{i}]volume={v},adelay={ms}|{ms}[s{j}]"); mixes.append(f"[s{j}]")
if not mixes: raise SystemExit("no audio stems in build/")
flt.append("".join(mixes) + f"amix=inputs={len(mixes)}:normalize=0,atrim=0:{TL['dur']},loudnorm=I=-14:TP=-1.5:LRA=9[out]")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[out]", "-ar", "48000", "build/sound.wav"], check=True)
print("-> build/sound.wav")
