"""Render every built plan for the given clips, one at a time, skipping finished reels.
   python3 rq.py terrace walk      (one queue per clip: the engine job folder is per clip, so a clip never renders twice at once)
Renders go through vfxrun.py, which reuses AI mattes across styles of the same clip/cut."""
import glob, hashlib, json, os, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
WS = "/home/user/vfx-ws"
RUN = os.path.join(HERE, "vfxrun.py")
os.makedirs(f"{WS}/logs", exist_ok=True)
clips = sys.argv[1:]


def busy(clip):
    """Another render of this clip already running (e.g. from an older queue)?"""
    out = subprocess.run(["pgrep", "-af", f"render {clip} --edit"], capture_output=True, text=True).stdout
    return any(("vibe.py" in l or "vfxrun.py" in l) for l in out.splitlines())


while True:
    todo = []
    for p in sorted(glob.glob(f"{WS}/plans/*.json")):
        sid = os.path.basename(p)[:-5]
        if sid.startswith("pilot"):
            continue
        meta = f"{WS}/plans/{sid}.clip"
        clip = open(meta).read().strip() if os.path.exists(meta) else None
        if clip in clips and not os.path.exists(f"{WS}/output/{sid}.mp4") and not os.path.exists(f"{WS}/logs/{sid}.failed"):
            todo.append((sid, clip, p))
    if not todo:
        break
    sid, clip, p = todo[0]
    if busy(clip):
        time.sleep(10)
        continue
    plan = json.load(open(p))
    key = hashlib.sha1(json.dumps([clip, plan.get("cuts"), plan.get("reframe")], sort_keys=True).encode()).hexdigest()[:10]
    env = dict(os.environ, VFX_MATTE_CACHE=f"{WS}/matte/{clip}-{key}")
    t0 = time.time()
    with open(f"{WS}/logs/{sid}.log", "w") as log:
        r = subprocess.run(["python3", RUN, "render", clip, "--edit", p, "--preset", "veryfast", "--crf", "18"], stdout=log, stderr=subprocess.STDOUT, cwd=WS, env=env)
    ok = r.returncode == 0 and os.path.exists(f"{WS}/output/{sid}.mp4")
    if not ok:
        open(f"{WS}/logs/{sid}.failed", "w").write(str(r.returncode))
    with open(f"{WS}/logs/status.jsonl", "a") as f:
        f.write(json.dumps({"id": sid, "clip": clip, "ok": ok, "sec": round(time.time() - t0)}) + "\n")
