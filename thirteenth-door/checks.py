"""Quality gate (ENGINE). Every episode must pass before its final render.

    EPISODE_DIR=episodes/door04 python3 checks.py

Checks: config + captions cover the narration, palette lock (no new colours in episode code),
shot coverage and lengths, recap/end-card conventions, no caption over a face, frames not too dark.
Exit code 0 = pass. Prints every problem with shot name and time."""
import os, re, sys, glob
import numpy as np
from PIL import ImageFont
from multiprocessing import Pool

import epi
import render as R

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = ["ink.py", "rig.py", "chars.py", "cast.py", "props.py", "detail.py", "sets2.py", "sets.py", "palette.py",
          "shotkit.py", "render.py"]
HEX = re.compile(r"#[0-9A-Fa-f]{6}\b")
problems, notes = [], []


def fail(msg):
    problems.append(msg)


def palette_lock():
    allowed = set()
    for f in ENGINE:
        allowed |= {h.upper() for h in HEX.findall(open(os.path.join(HERE, f)).read())}
    for f in glob.glob(os.path.join(epi.EP_DIR, "*.py")):
        for k, line in enumerate(open(f), 1):
            for h in HEX.findall(line):
                if h.upper() not in allowed:
                    fail(f"palette: {os.path.basename(f)}:{k} uses {h}, which is not in the locked series palette")


def structure():
    shots = R.SHOTS
    if not shots:
        fail("no shots")
        return
    if abs(shots[0]["start"]) > 1e-6:
        fail(f"first shot starts at {shots[0]['start']:.2f}, must start at 0")
    for a, b in zip(shots[:-1], shots[1:]):
        if abs(a["end"] - b["start"]) > 0.02:
            fail(f"gap/overlap between {a['name']} (ends {a['end']:.2f}) and {b['name']} (starts {b['start']:.2f})")
    if abs(shots[-1]["end"] - epi.DUR) > 0.05:
        fail(f"last shot ends {shots[-1]['end']:.2f}, episode is {epi.DUR:.2f}")
    last = shots[-1]
    if not last["name"].startswith("end") or abs(last["start"] - epi.T_TITLE) > 0.05:
        fail(f"the last shot must be the end card named end_*, starting at epi.T_TITLE ({epi.T_TITLE:.2f})")
    if epi.NUMBER > 1:
        first = shots[0]
        if "recap" not in first["name"] or first["fx"] != "replay":
            fail("Doors 2-13 must open with a recap shot (name contains 'recap', fx='replay')")
    for s in shots[:-1]:
        d = s["end"] - s["start"]
        if d < 1.1 or d > 4.8:
            fail(f"{s['name']}: {d:.2f}s long (keep shots 1.1-4.8 s; split or merge)")
    n = len(shots)
    notes.append(f"{n} shots, average {np.mean([s['end'] - s['start'] for s in shots]):.2f}s, episode {epi.DUR:.1f}s")
    if epi.DUR < 70 or epi.DUR > 110:
        fail(f"episode is {epi.DUR:.1f}s; series target is 80-100 s")


def _faces_at(t):
    docs, info = R.compose(t)
    return t, info["faces"], info["shot"]


def captions_vs_faces():
    font = ImageFont.truetype(R.FONT, 104)
    caps = epi.captions()
    times = [c["s"] + (c["e"] - c["s"]) * f for c in caps for f in (0.2, 0.7) if c["e"] > c["s"]]
    with Pool(4) as p:
        res = p.map(_faces_at, times)
    capmap = {}
    for c in caps:
        w = min(960, font.getlength(c["text"]) + 40)
        capmap[(c["s"], c["e"])] = (540 - w / 2, 540 + w / 2)
    bad = set()
    for t, faces, si in res:
        for (s0, e0), (x0, x1) in capmap.items():
            if s0 <= t < e0:
                for fx, fy, fr in faces:
                    # the head spans roughly fy-fr (crown) .. fy+0.75fr (chin); caption box is y 1385-1495
                    if fy - fr < 1495 and fy + 0.75 * fr > 1385 and x0 - fr < fx < x1 + fr:
                        bad.add((R.SHOTS[si]["name"], round(t, 1)))
    for name, t in sorted(bad, key=lambda x: x[1]):
        fail(f"caption covers a face in {name} at {t}s (move the character or reframe)")


def _lum(t):
    img = R.render_frame(int(t * R.TL.FPS))
    return t, float(img.mean() / 255.0)


def brightness():
    ts = list(np.arange(0.5, epi.T_TITLE, 2.0))
    with Pool(4) as p:
        res = p.map(_lum, ts)
    lums = [l for _, l in res]
    notes.append(f"mean frame brightness {np.mean(lums):.3f} (series range 0.14-0.45)")
    dark = [t for t, l in res if l < 0.085]
    if len(dark) > 2:
        fail(f"too dark at {', '.join(f'{t:.0f}s' for t in dark)} - lighten the darkness layer or add a light pool")
    if np.mean(lums) < 0.14:
        fail("episode is too dark overall")


if __name__ == "__main__":
    try:
        epi.captions()
    except Exception as e:
        fail(f"captions: {e}")
    palette_lock()
    structure()
    if not any(p.startswith("captions") for p in problems):
        captions_vs_faces()
    if "--fast" not in sys.argv:
        brightness()
    for n in notes:
        print("  note:", n)
    if problems:
        print(f"FAIL ({len(problems)} problems):")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    print("PASS")
