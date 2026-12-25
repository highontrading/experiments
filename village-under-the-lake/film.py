#!/usr/bin/env python3
"""From directed shots to a finished part.

    python3 film.py preview 01              a small rough version of the whole part, to judge the movement before the long render (about 10 minutes)
    python3 film.py render 01               render every shot of Part 1 (last-bus-3d/src/parts/01.js); stop and start as often as you like, finished frames are kept
    python3 film.py render 01 --redo 5,7    render these shots again after changing them
    python3 film.py finish 01               captions, light counter, end card, sound (cut/01.py) and the finished video
    python3 film.py finish 01 --draft       the same from whatever frames exist, held where some are missing

Every finished shot is saved at once to the project's shared folder, so nothing is lost if the machine goes away; a new machine carries on from there.
"""
import argparse
import importlib.util
import json
import os
import queue
import shutil
import subprocess
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
STAGE = os.path.join(HERE, "..", "last-bus-3d")
SHARE = os.environ.get("VILLAGE_SHARE", "/mnt/project-files/village-under-the-lake/parts")
FPS, WIDTH, SAMPLES, WORKERS, CHUNK = 24, 864, 12, 2, 120
W, H = 1080, 1920
NUMBER = "Zero One Two Three Four Five Six Seven Eight Nine Ten".split()


def plan(part):
    with open(os.path.join(HERE, "plan", part + ".json")) as f:
        return json.load(f)


def frames_of(shot):
    return range(round(shot["start"] * FPS), round(shot["end"] * FPS))


def ff(*args):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *map(str, args)], capture_output=True, text=True)
    if p.returncode:
        sys.exit("ffmpeg: " + p.stderr[:600])


def share(part, *names):
    p = os.path.join(SHARE, part, *names)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    return p


# ------------------------------------------------------------------ pictures
def render(part, redo, only):
    shots, out = plan(part)["shots"], os.path.join(STAGE, "build", "frames", part)
    os.makedirs(out, exist_ok=True)
    path = lambda n: os.path.join(out, f"{n:04d}.jpg")
    for i in redo:
        for n in frames_of(shots[i - 1]):
            if os.path.exists(path(n)):
                os.remove(path(n))
        if os.path.exists(share(part, "shots", f"{i:02d}.mp4")):
            os.remove(share(part, "shots", f"{i:02d}.mp4"))
    jobs, left, lock, began = queue.Queue(), {}, threading.Lock(), time.time()
    todo = 0
    for i, s in enumerate(shots, 1):
        if (only and i not in only) or os.path.exists(share(part, "shots", f"{i:02d}.mp4")):
            continue
        need = [n for n in frames_of(s) if not os.path.exists(path(n))]
        left[i] = max(1, -(-len(need) // CHUNK))
        todo += len(need)
        for k in range(left[i]):
            jobs.put((i, need[k * CHUNK:(k + 1) * CHUNK]))
    done, failed = [0], []
    print(f"part {part}: {todo} frames to render", flush=True)

    def work():
        while True:
            try:
                i, need = jobs.get_nowait()
            except queue.Empty:
                return
            for go in range(3):
                need = [n for n in need if not os.path.exists(path(n))]
                if not need:
                    break
                p = subprocess.Popen(["xvfb-run", "-a", "node", "render.mjs", "--page", "play.html", "--query", "part=" + part, "--out", out, "--width", str(WIDTH), "--samples", str(SAMPLES),
                                      "--frames", ",".join(map(str, need))], cwd=STAGE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
                for line in p.stdout:
                    if line.startswith("frame"):
                        with lock:
                            done[0] += 1
                            if done[0] % 24 == 0:
                                per = (time.time() - began) / done[0]
                                note = f"part {part}: {done[0]} of {todo} frames, {per:.1f} s each, {per * (todo - done[0]) / 3600:.1f} h to go"
                                print(note, flush=True)
                                with open(share(part, "progress.txt"), "w") as f:
                                    f.write(note + "\n")
                    elif "404" not in line:
                        print(f"shot {i}: {line.rstrip()[:400]}", flush=True)
                p.wait()
            else:
                if any(not os.path.exists(path(n)) for n in need):
                    failed.append(i)
            with lock:
                left[i] -= 1
                ready = left[i] == 0 and i not in failed
            if ready:
                keep(part, i, shots[i - 1], path)

    crew = [threading.Thread(target=work) for _ in range(WORKERS)]
    for c in crew:
        c.start()
        time.sleep(4)
    for c in crew:
        c.join()
    print("failed shots: " + ",".join(map(str, sorted(set(failed)))) if failed else f"part {part}: all shots rendered in {(time.time() - began) / 3600:.1f} h", flush=True)
    return not failed


def mend(part):
    """After a full render with the tools of before 24 December, 20:30: throw away only the frames that they drew wrong, so that `render` draws those again.
    Rooms whose light jumped from frame to frame; the first frame each browser drew; hills that got a denser wood because another set was loaded before."""
    from concurrent.futures import ThreadPoolExecutor

    import numpy as np
    from PIL import Image
    shots, out = plan(part)["shots"], os.path.join(STAGE, "build", "frames", part)
    path = lambda n: os.path.join(out, f"{n:04d}.jpg")
    outside, bad = {"lake", "shore", "crest", "boat"}, set()

    def small(n):
        if not os.path.exists(path(n)):
            return None
        i = Image.open(path(n))
        i.draft("RGB", (216, 384))
        return np.asarray(i.convert("RGB").resize((54, 96), Image.BOX), np.float32)

    for i, s in enumerate(shots, 1):
        span = list(frames_of(s))
        with ThreadPoolExecutor(4) as e:
            f = list(e.map(small, span))
        gone = {span[k] for k in range(0, len(span), CHUNK)}
        three = [k for k in range(1, len(f) - 1) if all(x is not None for x in f[k - 1:k + 2])]
        jump = [float((np.abs(2 * f[k] - f[k - 1] - f[k + 1]) / 4 / (f[k] + 4)).mean()) for k in three]
        why = ""
        if s["set"] == "watch" or (jump and np.median(jump) > .012):
            gone, why = set(span), "light jumps in every frame"
        else:
            for k in three:
                near = min(np.abs(f[k] - f[k - 1]).mean(), np.abs(f[k] - f[k + 1]).mean())
                if near > .35 and near > 2.2 * np.abs(f[k + 1] - f[k - 1]).mean():
                    gone.add(span[k])
            if i > 1 and s["set"] in outside and shots[i - 2]["set"] not in outside and s["start"] * FPS > span[0] + .001:
                gone |= set(span[:CHUNK])
                why = "denser wood at the start"
        gone = {n for n in gone if os.path.exists(path(n))}
        for n in gone:
            os.remove(path(n))
        if gone and os.path.exists(share(part, "shots", f"{i:02d}.mp4")):
            os.remove(share(part, "shots", f"{i:02d}.mp4"))
        if gone:
            print(f"shot {i} ({s['set']}): {len(gone)} of {len(span)} frames to draw again {why}", flush=True)
        bad |= gone
    print(f"part {part}: {len(bad)} frames to draw again. Now: python3 film.py render {part}")


def preview(part, only):
    out = os.path.join(STAGE, "build", "preview", part)
    os.makedirs(out, exist_ok=True)
    need = [n for i, s in enumerate(plan(part)["shots"], 1) if not only or i in only for n in list(frames_of(s))[::4]]
    for n in need if only else []:
        if os.path.exists(os.path.join(out, f"{n:04d}.jpg")):
            os.remove(os.path.join(out, f"{n:04d}.jpg"))
    crew = [subprocess.Popen(["xvfb-run", "-a", "node", "render.mjs", "--page", "play.html", "--query", "part=" + part, "--out", out, "--width", "360", "--samples", "2", "--frames", ",".join(map(str, half))], cwd=STAGE, stdout=subprocess.DEVNULL)
            for half in (need[:len(need) // 2], need[len(need) // 2:]) if half]
    for c in crew:
        c.wait()


def encode(files, to):
    p = subprocess.Popen(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-threads", "2", "-preset", "medium", "-crf", "11", "-pix_fmt", "yuv420p",
                          "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709:out_range=tv", to], stdin=subprocess.PIPE)
    for f in files:
        with open(f, "rb") as h:
            p.stdin.write(h.read())
    p.stdin.close()
    if p.wait():
        sys.exit("could not encode " + to)


def keep(part, i, shot, path):
    """One finished shot, nearly lossless, to the shared folder."""
    local = os.path.join(STAGE, "build", "frames", part, f"shot-{i:02d}.mp4")
    encode([path(n) for n in frames_of(shot)], local)
    to = share(part, "shots", f"{i:02d}.mp4")
    shutil.copyfile(local, to + ".part")
    os.replace(to + ".part", to)
    print(f"part {part}: shot {i} finished", flush=True)


# ------------------------------------------------------------------ words, counter, end card
def stamp(t):
    t = max(0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def dots(n, x, y, r=9, gap=44):
    """Ten small lamps, n of them lit."""
    c = .5523 * r
    ring = f"m {r} 0 b {r} {c:.1f} {c:.1f} {r} 0 {r} b {-c:.1f} {r} {-r} {c:.1f} {-r} 0 b {-r} {-c:.1f} {-c:.1f} {-r} 0 {-r} b {c:.1f} {-r} {r} {-c:.1f} {r} 0"
    out = []
    for i in range(10):
        px, lit = x + (i - 4.5) * gap, i < n
        if lit:
            out.append(rf"{{\an7\pos({px:.0f},{y})\bord0\shad0\blur14\1c&H2E8CFF&\1a&H60&\fscx210\fscy210\p1}}{ring}")
        out.append(rf"{{\an7\pos({px:.0f},{y})\bord0\shad0\blur1\1c{'&HA8DCFF&' if lit else '&HD8D0C8&'}\1a{'&H00&' if lit else '&HB0&'}\p1}}{ring}")
    return out


def titles(part, cut, to):
    p, lines = plan(part), []
    with open(os.path.join(HERE, "audio", part, "words.json")) as f:
        words = json.load(f)
    lead, end = .8, p["shots"][-1]["end"]
    add = lambda a, b, style, text, layer=0: lines.append(f"Dialogue: {layer},{stamp(a)},{stamp(b)},{style},,0,0,0,,{text}")
    # captions: two to five words at a time, the spoken one warm
    groups = []
    for w in words:
        g = groups[-1] if groups else None
        size = sum(len(x["w"]) + 1 for x in g) if g else 0
        if not g or g[-1]["who"] != w["who"] or w["s"] - g[-1]["e"] > .45 or g[-1]["w"][-1] in ".?!" or (g[-1]["w"][-1] in ",:;" and size > 9) or size + len(w["w"]) > 21:
            groups.append([w])
        else:
            g.append(w)
    for k, g in enumerate(groups):
        until = min(g[-1]["e"] + .30, groups[k + 1][0]["s"] - .04 if k + 1 < len(groups) else 1e9) + lead
        until = min(until, end)
        other = g[0]["who"] != "meera"
        style, warm, plain = ("Her", "&HF4E2B4&", "&HE9D9B8&") if other else ("Word", "&H74C8FF&", "&HFFFFFF&")
        for i, w in enumerate(g):
            a, b = w["s"] + lead if i else g[0]["s"] + lead - .04, g[i + 1]["s"] + lead if i + 1 < len(g) else until
            text = " ".join(rf"{{\1c{warm if j == i else plain}}}{x['w']}" for j, x in enumerate(g))
            add(a, b, style, text, 5)
    # the name of the series and the part, over the first seconds
    fade = r"{\fad(700,700)}"
    add(.5, 4.6, "Series", fade + "THE VILLAGE UNDER THE LAKE", 3)
    add(.8, 4.6, "Part", fade + f"Part {NUMBER[p['number']]}: {p['title']}", 3)
    # the lights under the lake, counted as they come on
    for t, n in cut.LIGHTS:
        for d in dots(n, W // 2, 300):
            add(t, t + 2.8, "Shape", r"{\fad(250,500)}" + d, 3)
        add(t, t + 2.8, "Count", r"{\fad(250,500)}" + f"{NUMBER[n]} of ten lights", 3)
    # end card
    a, b = end + .15, p["length"]
    add(a, b, "Question", r"{\fad(300,0)}" + p["question"], 3)
    for d in dots(p["number"], W // 2, 1130, 11, 52):
        add(a, b, "Shape", r"{\fad(300,0)}" + d, 3)
    if p["number"] < 10:
        nxt = plan(f"{p['number'] + 1:02d}")
        add(a + .25, b, "Next", r"{\fad(300,0)}" + f"Part {NUMBER[nxt['number']]}: {nxt['title']}", 3)
    else:
        add(a + .25, b, "Next", r"{\fad(300,0)}The end", 3)
    add(a + .25, b, "Handle", r"{\fad(300,0)}@thefearstories", 3)
    style = lambda n, font, size, colour="&H00FFFFFF", align=5, v=0, sp=0, bord=2.2, shad=0, back="&H64000000": f"Style: {n},{font},{size},{colour},{colour},&H50000000,{back},0,0,0,0,100,100,{sp},0,1,{bord},{shad},{align},90,90,{v},1"
    head = ["[Script Info]", "ScriptType: v4.00+", f"PlayResX: {W}", f"PlayResY: {H}", "WrapStyle: 0", "ScaledBorderAndShadow: yes", "YCbCr Matrix: TV.709", "", "[V4+ Styles]",
            "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
            style("Word", "Lake Sans", 76, align=2, v=500, bord=3.4, shad=2.5), style("Her", "Lake Sans Italic", 74, "&H00E9D9B8", 2, 500, bord=3.4, shad=2.5),
            style("Series", "Lake Serif", 52, align=8, v=240, sp=5, bord=1.6), style("Part", "Lake Serif", 76, "&H00B4E4FF", 8, 308, bord=1.6),
            style("Count", "Lake Serif", 62, align=8, v=338, bord=1.6), style("Shape", "Lake Sans", 20, align=7, bord=0),
            style("Question", "Lake Serif", 104, align=2, v=1000, bord=1), style("Next", "Lake Serif", 70, "&H00B4E4FF", 8, 1215, bord=1), style("Handle", "Lake Sans", 38, "&H00D8D8D8", 8, 1320, sp=1, bord=1),
            "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    with open(to, "w") as f:
        f.write("\n".join(head + lines) + "\n")


def finish(part, draft):
    p, out = plan(part), os.path.join(STAGE, "build", "finish", part)
    os.makedirs(out, exist_ok=True)
    spec = importlib.util.spec_from_file_location("cut", os.path.join(HERE, "cut", part + ".py"))
    sys.path.insert(0, HERE)
    cut = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cut)
    import mix
    parts = []
    for i, s in enumerate(p["shots"], 1):
        saved, frames = share(part, "shots", f"{i:02d}.mp4"), frames_of(s)
        if not os.path.exists(saved):
            if not draft:
                sys.exit(f"shot {i} is not rendered yet")
            have = {n: f for n in frames for f in [os.path.join(STAGE, "build", "frames", part, f"{n:04d}.jpg")] if os.path.exists(f)}
            have = have or {n: f for n in frames for f in [os.path.join(STAGE, "build", "preview", part, f"{n:04d}.jpg")] if os.path.exists(f)}
            saved = os.path.join(out, f"draft-{i:02d}.mp4")
            last, files = have[min(have)], []
            for n in frames:
                last = have.get(n, last)
                files.append(last)
            encode(files, saved)
        parts.append((saved, len(frames)))
    n_card = round((p["length"] - p["shots"][-1]["end"]) * FPS)
    titles(part, cut, os.path.join(out, "titles.ass"))
    mix.make(part, p, cut, os.path.join(out, "sound.wav"))
    lake = os.path.join(STAGE, "baked", f"lake-{p['number']:02d}.jpg")
    args, graph = [], ""
    for i, (f, n) in enumerate(parts):
        args += ["-i", f]
        graph += f"[{i}:v]trim=end_frame={n},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos,setsar=1,format=yuv420p[v{i}];"
    k = len(parts)
    args += ["-loop", "1", "-framerate", str(FPS), "-t", f"{n_card / FPS:.4f}", "-i", lake, "-i", os.path.join(out, "sound.wav")]
    graph += f"[{k}:v]scale={W}:{H},gblur=sigma=5,eq=brightness=-0.10:contrast=0.75:saturation=0.8,fade=t=in:d=0.35,scale=out_color_matrix=bt709:out_range=tv,setsar=1,format=yuv420p[card];"
    graph += "".join(f"[v{i}]" for i in range(k)) + f"[card]concat=n={k + 1}:v=1:a=0,unsharp=5:5:.35:5:5:0,subtitles={os.path.join(out, 'titles.ass')}:fontsdir={os.path.join(HERE, 'fonts')}[v]"
    name = f"the-village-under-the-lake-part-{part}{'-draft' if draft else ''}.mp4"
    local = os.path.join(out, name)
    ff(*args, "-filter_complex", graph, "-map", "[v]", "-map", f"{k + 1}:a", "-r", FPS, "-c:v", "libx264", "-preset", "slow" if not draft else "veryfast", "-crf", 18, "-profile:v", "high", "-pix_fmt", "yuv420p", "-maxrate", "13M", "-bufsize", "20M",
       "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-ar", 48000, "-movflags", "+faststart", "-shortest", local)
    to = share(part, name)
    shutil.copyfile(local, to + ".tmp")
    os.replace(to + ".tmp", to)
    print(to)


def sound(part):
    """Mix the sound again and put it into the finished film. The pictures are copied as they are."""
    p, out, film = plan(part), os.path.join(STAGE, "build", "finish", part), share(part, f"the-village-under-the-lake-part-{part}.mp4")
    os.makedirs(out, exist_ok=True)
    spec = importlib.util.spec_from_file_location("cut", os.path.join(HERE, "cut", part + ".py"))
    sys.path.insert(0, HERE)
    cut = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cut)
    import mix
    wav, new = os.path.join(out, "sound.wav"), os.path.join(out, "sound.mp4")
    mix.make(part, p, cut, wav)
    ff("-i", film, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", 48000, "-movflags", "+faststart", "-shortest", new)
    shutil.copyfile(new, film + ".tmp")
    os.replace(film + ".tmp", film)
    print(film)


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("do", choices=["preview", "render", "mend", "finish", "sound"])
    a.add_argument("part")
    a.add_argument("--redo", default="")
    a.add_argument("--only", default="")
    a.add_argument("--draft", action="store_true")
    o = a.parse_args()
    ints = lambda s: [int(x) for x in s.split(",") if x]
    if o.do == "render":
        sys.exit(0 if render(o.part, ints(o.redo), set(ints(o.only) or ints(o.redo))) else 1)
    if o.do == "sound":
        sound(o.part)
        sys.exit()
    if o.do == "mend":
        done = os.path.join(STAGE, "build", "frames", o.part, "mended")
        if os.path.exists(done):
            sys.exit("already mended: go on with render")
        mend(o.part)
        open(done, "w").close()
        sys.exit(0)
    if o.do == "preview":
        preview(o.part, set(ints(o.only)))
    finish(o.part, o.draft or o.do == "preview")
