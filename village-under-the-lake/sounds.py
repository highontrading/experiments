#!/usr/bin/env python3
"""The sound library of The Village Under the Lake, made once and kept in sfx/ (existing files are never made again).

    python3 sounds.py             # what is missing: ElevenLabs effects (about 40 credits a second) and the synthesised ones
    python3 sounds.py --synth     # only the synthesised ones, free

mix.py uses these names. The key is supplied by the environment, never written here.
"""
import json
import os
import subprocess
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

HERE = os.path.dirname(os.path.abspath(__file__))
OUT, SR = os.path.join(HERE, "sfx"), 48000

LOOPS = {  # beds, seamless
    "night_lake": ("small waves lapping on stones at the edge of a lake at night, close and clear, crickets behind, field recording, full volume", 14),
    "wind_dam": ("cold night wind blowing steadily along the top of a high concrete dam, low moan, lonely, no voices", 12),
    "room_lantern": ("kerosene pressure lantern hissing steadily, close recording, small concrete room, wind outside, clear and full volume", 12),
    "insects": ("night insects and crickets in tall grass beside a lake in India, steady, close", 10),
    "dawn_birds": ("early dawn beside a hill lake in India, soft birdsong, light breeze, calm", 12),
    "evening_shore": ("calm evening beside a lake, soft lapping water, a few distant birds, light breeze", 12),
    "grey_wind": ("grey morning wind over open water, no birds, uneasy, empty", 12),
    "under_water": ("deep under water ambience, low muffled pressure rumble, slow, a few rare bubbles", 14),
    "house_drips": ("inside an empty damp mud house, slow water drops falling into puddles, hollow, very quiet", 12),
    "house_wood": ("old wooden house creaking and settling, room air, close recording, clear, full volume", 10),
    "bulb_hum": ("a single old electric light bulb humming and buzzing softly, close", 8),
    "tunnel": ("inside a long concrete drainage tunnel, deep hollow air tone, water dripping with long echo", 12),
    "tunnel_water": ("water pouring and rushing inside a concrete tunnel, loud, echoing", 10),
    "storm": ("violent monsoon storm at night over a lake, heavy rain, strong wind gusts", 14),
    "rain_street": ("steady heavy rain on a dirt village street and tiled roofs at night", 12),
    "village_night": ("quiet Indian village at night in summer, frogs, one dog barking far away, crickets", 12),
    "road_morning": ("quiet dirt hill road in the morning, insects, light breeze in dry grass", 10),
    "oars": ("slow wooden oars rowing a small boat on calm water at night, soft creak and dip, steady", 12),
}
ONCE = {
    "night_bird": ("one lonely night bird calling twice over a lake at night, distant, echo", 4),
    "bulb_on": ("a single old electric light switch clunk, then a bulb filament ping, close, dry", 1.5),
    "pencil": ("an old man writing slowly with a pencil on thick paper, close", 4),
    "page_turn": ("one page of an old thick notebook turned slowly, close, dry", 2),
    "paper_fold": ("an old folded sheet of paper unfolded carefully, close", 2.5),
    "chair": ("an old wooden chair creaking as someone sits down slowly", 2.5),
    "drawer": ("an old wooden desk drawer pulled open slowly", 2.5),
    "drip": ("one single water drop falling into still water in a quiet concrete space", 2),
    "phone_bell": ("a loud old black rotary telephone with a mechanical bell ringing twice in a small bare room, close, harsh", 5),
    "phone_pick": ("picking up the receiver of an old heavy bakelite telephone, loud plastic clack and cradle click, close recording", 1.5),
    "phone_water": ("a bad old telephone line heard in the ear, soft crackle and deep water moving", 8),
    "anklet": ("small silver ankle bells of a child, two light steps, chan chan, close, delicate", 2.5),
    "anklet_run": ("small silver ankle bells of a child running past lightly on earth", 4),
    "marbles": ("two glass marbles clicking together and rolling on packed earth", 2.5),
    "stove": ("a kerosene stove burning and tea boiling in a steel pan, a spoon stirring", 7),
    "steps_mud": ("slow footsteps of one woman on wet earth and small stones", 6),
    "steps_stone": ("slow footsteps of one person on wet concrete, close", 6),
    "steps_run": ("one person running on wet ground, fast, frightened", 5),
    "breath": ("a frightened young woman breathing quickly and quietly, close", 6),
    "rope": ("a wooden boat pulling on a wet rope, creak, water knocking on the hull", 4),
    "chain": ("a heavy wet iron chain pulled through a ring", 3),
    "wheel": ("a big rusted iron valve wheel turning slowly, screaming metal, echo", 5),
    "gate": ("a huge iron sluice gate grinding and booming open in concrete, deep", 6),
    "iron_door": ("a heavy iron door slamming shut in a concrete tunnel, long echo", 5),
    "wood_door": ("an old wooden door creaking open slowly", 4),
    "wood_bolt": ("an iron bolt on a wooden door sliding shut", 1.5),
    "knock_three": ("three slow heavy knocks on an old wooden door, from outside", 4),
    "break_door": ("a man breaking an old wooden door with an iron bar, wood cracking, two blows", 3.5),
    "trunk": ("an old tin trunk dragged over a stone floor", 3),
    "padlock": ("a small rusted padlock struck once with a stone and breaking open", 2),
    "clock_twelve": ("an old wall clock slowly striking midnight, dark, first four strokes, wooden room", 8),
    "jeep": ("an old diesel jeep coming to a stop on a dirt road, brakes, engine idling", 6),
    "jeep_away": ("an old diesel jeep starting and driving away down a hill road until it is gone", 7),
    "engine_dam": ("deep machine hum from inside a dam starting up", 6),
    "thunder_far": ("one long low roll of thunder far away over hills", 6),
    "thunder_near": ("one violent thunder crack very close, with long rumble", 6),
    "splash_deep": ("a person falling into deep water from high above, big splash then under water bubbles", 6),
    "bubbles": ("a rush of large bubbles rising under water", 4),
    "crow": ("one crow cawing three times in an empty place, harsh, distant", 4),
    "cloth": ("a cotton curtain moving in a light wind, very soft", 3),
    "plate": ("a steel plate set down on a wooden table", 1.5),
    "ice": ("a hand pressed on wet glass, soft squeak", 2),
}
MUSIC = {
    "theme": ("Slow sad horror end theme: one old bansuri flute line, breathy and lonely, over a very low bowed drone and distant "
              "underwater piano notes in a minor key, tiny silver bells once, sparse, no drums, no vocals, ends cleanly", 14000),
    "dread": ("Dark slow cinematic underscore: very low bowed strings and deep sub drone, almost still, faint metallic water tones, tension that never "
              "resolves, no drums, no melody, no vocals", 40000),
    "wonder": ("Quiet mysterious cinematic underscore: soft underwater piano notes far apart, warm low strings, faint glass harmonica, beautiful and "
               "sad, slow, no drums, no vocals", 40000),
    "chase": ("Tense horror underscore building slowly: pulsing low strings, deep heartbeat drum, rising dissonant harmonics, urgent, no vocals", 40000),
}


def call(url, body, path):
    q = urllib.request.Request(url, json.dumps(body).encode(), {"xi-api-key": "placeholder", "Content-Type": "application/json"})
    for go in range(3):
        try:
            with urllib.request.urlopen(q, timeout=300) as r:
                data = r.read()
            break
        except Exception as e:
            time.sleep(8)
            why = getattr(e, "read", lambda: b"")()[:300]
            if go == 2:
                print("FAILED", os.path.basename(path), e, why)
                return
    with open(path, "wb") as f:
        f.write(data)
    print(os.path.basename(path), len(data) // 1024, "kB")


def write(name, x, peak=.8):
    x = np.asarray(x, np.float32)
    x = x / (np.abs(x).max() + 1e-9) * peak
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "160k", os.path.join(OUT, name + ".mp3")], input=x.tobytes(), check=True)
    print(name, "made")


def low(x, f, kind="low", order=4):
    return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)


def synth():
    r = np.random.default_rng(4)
    ax = lambda s: np.arange(int(s * SR)) / SR
    hall = lambda s, k: r.normal(size=int(s * SR)) * np.exp(-ax(s) * k)

    def want(name):
        return not os.path.exists(os.path.join(OUT, name + ".mp3"))
    if want("light_under"):  # a light coming on forty feet down: a deep soft swell with a glassy ring in it
        t = ax(5)
        x = np.sin(2 * np.pi * 46 * t) * (1 - np.exp(-t * 5)) * np.exp(-t * .9) + .5 * np.sin(2 * np.pi * 69 * t + 1) * (1 - np.exp(-t * 3)) * np.exp(-t * 1.1)
        for f, k in ((392, .10), (587, .06), (784.5, .05), (1174, .02)):
            x += k * np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * .8 * t)) * (1 - np.exp(-t * 9)) * np.exp(-t * 1.6)
        write("light_under", low(fftconvolve(x, hall(2, 3))[:len(t)], 1600) / 60 + x)
    if want("low_note"):
        t = ax(6)
        x = sum(a * np.sin(2 * np.pi * f * t * (1 - .004 * t)) for f, a in ((36.7, 1), (55, .55), (73.6, .35), (110.4, .12)))
        write("low_note", x * (1 - np.exp(-t * 2.2)) * np.exp(-t * .55))
    if want("heart"):
        t = ax(1)
        beat = lambda d, a: a * np.where(t > d, np.sin(2 * np.pi * (52 - 14 * np.clip(t - d, 0, .3)) * (t - d)) * np.exp(-np.clip(t - d, 0, None) * 18), 0)
        write("heart", np.tile(beat(0, 1) + beat(.27, .7), 6))
    if want("boom"):
        t = ax(4)
        x = np.sin(2 * np.pi * (30 * t + 9 * (1 - np.exp(-t * 7)))) * np.exp(-t * 1.5) + .35 * low(r.normal(size=len(t)), 160) * np.exp(-t * 6)
        write("boom", x, .9)
    if want("rise"):  # five seconds that end dead on the cut
        t = ax(5)
        x = low(r.normal(size=len(t)), [260, 2600], "band") * (t / 5) ** 3 * .6
        for f in (110, 116.6, 220.5, 233, 349):
            x += .12 * np.sin(2 * np.pi * f * (t + .028 * t ** 2)) * (t / 5) ** 2.2
        x[-240:] *= np.linspace(1, 0, 240)
        write("rise", x)
    if want("tick"):
        t = ax(4)
        x = np.zeros(len(t))
        for i in range(4):
            n = int(.05 * SR)
            c = low(r.normal(size=n), [1500 + 500 * (i % 2), 5200], "band") * np.exp(-ax(.05) * 150)
            x[i * SR:i * SR + n] += c
        write("tick", x + .12 * fftconvolve(x, hall(.5, 14))[:len(t)], .5)
    if want("hum_down"):  # the bulb fails
        t = ax(3)
        f = 100 * (1 - .28 * (t / 3) ** 2)
        x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3, 5)) * (1 - t / 3) ** 1.2
        write("hum_down", x, .6)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    synth()
    if "--synth" not in sys.argv:
        jobs = []
        for table, loop in ((LOOPS, True), (ONCE, False)):
            for n, (text, s) in table.items():
                p = os.path.join(OUT, n + ".mp3")
                if not os.path.exists(p):
                    jobs.append(("https://api.elevenlabs.io/v1/sound-generation", {"text": text, "duration_seconds": s, "prompt_influence": .45, "loop": loop, "model_id": "eleven_text_to_sound_v2"}, p))
        for n, (text, ms) in MUSIC.items():
            p = os.path.join(OUT, n + ".mp3")
            if not os.path.exists(p):
                jobs.append(("https://api.elevenlabs.io/v1/music", {"prompt": text, "music_length_ms": ms}, p))
        with ThreadPoolExecutor(2) as ex:
            list(ex.map(lambda j: call(*j), jobs))
