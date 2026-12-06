"""THE LAST BUS: build the series sound library (run once; files are cached in sfx/).

    python3 gen_sfx.py            -> synthesizes the simple sounds (NumPy) and fetches the rest from ElevenLabs
    python3 gen_sfx.py --synth    -> NumPy sounds only (free)

Cheap, exact sounds (sonic logo, bell rope, ticket punch, coin, clock, score drone, tension bed) are synthesized here
so they are identical every episode and cost no credits. Real-world recordings (diesel engine, rain, crowds, babies)
come from ElevenLabs. The Kathputli stings (sting, riser, boom, whoosh_burn, heartbeat, whispers, dread, drone, match,
door_wood) are reused as they are.
"""
import json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "sfx")
SR = 44100

SFX = {
    # bus
    "bus_idle": ("old diesel bus engine idling, steady low rumble, loopable, interior cabin perspective", 10),
    "bus_climb": ("old diesel bus climbing a steep hill road in low gear at night, engine straining and gear whine, "
                  "steady, loopable, heard from inside the cabin", 12),
    "air_brake": ("old bus air brakes hissing as a heavy bus slows and stops, tyres on wet road, engine settling to idle", 5),
    "bus_door": ("old bus folding door opening with a squeak and a rattle, then slapping shut", 3),
    "engine_roar": ("an old diesel bus engine revving hard and roaring away, accelerating, aggressive", 5),
    "engine_start": ("an old diesel bus engine cranking, coughing and starting, then idling", 5),
    # weather and places
    "rain_tin_roof": ("heavy monsoon rain drumming on a tin metal bus roof, heard from inside, steady, loopable", 12),
    "ghat_monsoon": ("monsoon night on a mountain road: steady rain, crickets, gusts of wind, distant thunder, loopable", 15),
    "fog_night": ("dry still foggy night on a mountain road, crickets, faint breeze, no rain, very quiet, loopable", 12),
    "depot_day": ("small Indian bus depot shed by day, distant bus engines idling, people murmuring, a bus horn far "
                  "away, birds, loopable", 12),
    "room_night": ("small quiet room at night in a village, a kerosene lamp hissing softly, crickets outside, a ceiling "
                   "fan off, very quiet, loopable", 12),
    # people and objects
    "baby_far": ("a baby crying in the rain far away outdoors at night, distant and muffled", 5),
    "baby_near": ("a baby crying close by inside a quiet bus, soft and sad, slightly reverberant", 5),
    "steps_wet": ("slow wet squelching footsteps on a ribbed metal bus floor", 5),
    "boots_wet": ("heavy army boots walking slowly on a wet metal floor, water squelching", 5),
    "dhol_slow": ("a single wedding dhol drum played very slowly, one deep beat every second, dum, dum, dum, eerie, "
                  "inside a bus", 8),
    "jeep_horn": ("an old jeep coming down a mountain road at night, horn blaring several times, passing close", 5),
    "paper": ("an old newspaper being unfolded and folded, paper rustle, close", 3),
    "drawer_key": ("a small key turning in an old metal desk drawer lock, the drawer sliding open", 3),
    "pencil": ("a child drawing quickly with a crayon on paper, close", 4),
    "radio": ("an old transistor radio turned up, crackling static and faint distorted film music", 4),
}
MUSIC = {
    "theme": ("Short horror series theme for an end card: a slow detuned harmonium-like chord in a minor key over a low "
              "drone, a few lonely notes of a bowed string, rain texture, one small brass bell, dark and sad, "
              "no vocals, no drums, ends cleanly", 15000),
}


# ------------------------------------------------------------------ NumPy synthesis
def t_axis(secs):
    return np.arange(int(secs * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), btype="high", output="sos"), x)


def bp(x, f0, f1, order=2):
    return sosfilt(butter(order, [f0 / (SR / 2), f1 / (SR / 2)], btype="band", output="sos"), x)


def room(x, secs=0.9, wet=0.2, seed=5, tone=4000):
    rng = np.random.default_rng(seed)
    n = int(secs * SR)
    ir = rng.normal(0, 1, n) * np.exp(-np.arange(n) / SR * (6.9 / secs))
    ir = lp(ir, tone)
    ir /= np.sqrt(np.sum(ir ** 2))
    y = np.concatenate([x, np.zeros(n)])
    return y * (1 - wet) + fftconvolve(y, ir)[:len(y)] * wet


def place(buf, sig, t, g=1.0):
    i = int(t * SR)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[:j - i] * g


def bell_strike(f0=1720.0, dur=1.6, seed=0):
    """One strike of the small brass conductor's bell (rope-pulled clapper)."""
    rng = np.random.default_rng(seed)
    t = t_axis(dur)
    parts = [(1.0, 1.0, 1.25), (2.02, 0.55, 0.9), (2.76, 0.45, 0.7), (4.07, 0.25, 0.45), (5.43, 0.18, 0.3),
             (0.5, 0.12, 1.4)]
    y = np.zeros_like(t)
    for r, a, d in parts:
        f = f0 * r * (1 + rng.uniform(-0.003, 0.003))
        beat = 1 + 0.15 * np.sin(2 * np.pi * rng.uniform(2, 5) * t)      # slight wobble of a hand bell
        y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t / d) * beat
    click = hp(rng.normal(0, 1, int(0.006 * SR)), 3000) * np.linspace(1, 0, int(0.006 * SR))
    y[:len(click)] += click * 0.6
    y *= np.minimum(1, t / 0.0015)
    y *= np.minimum(1, (dur - t) / 0.4)          # ring out smoothly, no click at the end
    return y / np.max(np.abs(y))


def rope_pull(seed=0):
    rng = np.random.default_rng(seed)
    n = int(0.12 * SR)
    x = bp(rng.normal(0, 1, n), 400, 2200) * np.hanning(n) * 0.15
    return x


def ting_ting(gap=0.32):
    out = np.zeros(int(2.6 * SR))
    for k, t in enumerate([0.0, gap]):
        place(out, rope_pull(k), t + 0.02, 1.0)
        place(out, bell_strike(seed=k + 1), t + 0.1, 0.9 if k == 0 else 0.8)
    return out


def ticket_punch(seed=0):
    """A tin hand punch biting through a paper ticket: squeeze click, paper bite, metal thunk, spring back."""
    rng = np.random.default_rng(seed)
    out = np.zeros(int(0.6 * SR))
    t = t_axis(0.6)
    n1 = int(0.004 * SR)
    place(out, hp(rng.normal(0, 1, n1), 4000) * np.linspace(1, 0, n1), 0.0, 0.5)               # squeeze click
    n2 = int(0.018 * SR)
    place(out, bp(rng.normal(0, 1, n2), 1500, 6000) * np.exp(-np.arange(n2) / (0.006 * SR)), 0.012, 0.9)  # paper bite
    tt = t_axis(0.18)
    thunk = (np.sin(2 * np.pi * 310 * tt) * 0.8 + np.sin(2 * np.pi * 1870 * tt) * 0.35 +
             np.sin(2 * np.pi * 3420 * tt) * 0.2) * np.exp(-tt / 0.035)
    place(out, thunk, 0.016, 1.0)                                                               # steel jaw meets
    n3 = int(0.03 * SR)
    place(out, bp(rng.normal(0, 1, n3), 2500, 8000) * np.exp(-np.arange(n3) / (0.005 * SR)), 0.21, 0.35)  # spring
    place(out, np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt / 0.02) * 0.2, 0.215, 1.0)
    return out / np.max(np.abs(out))


def low_swell(dur, f=55.0, seed=0):
    t = t_axis(dur)
    y = (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.006 * t) + 0.35 * np.sin(2 * np.pi * f * 1.498 * t)
         + 0.2 * np.sin(2 * np.pi * f * 2.01 * t))
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return y * env


def logo():
    """Sonic logo, 2.0 s: ting-ting on the bell rope, then the ticket punch, over a faint low swell."""
    out = np.zeros(int(2.0 * SR))
    place(out, low_swell(2.0) * 0.12, 0.0)
    place(out, ting_ting(0.3), 0.05, 0.8)
    place(out, ticket_punch(3), 1.02, 1.0)
    y = room(out, 0.8, 0.18)[:int(2.0 * SR)]
    y[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
    return y


def coin_metal(seed=2):
    """A coin dropped on the conductor's metal tray: a few bounces, then it spins down and settles."""
    rng = np.random.default_rng(seed)
    out = np.zeros(int(1.8 * SR))
    tt = t_axis(0.6)
    t, gap, a = 0.0, 0.16, 1.0
    for k in range(9):
        ring = sum(np.sin(2 * np.pi * f * (1 + rng.uniform(-.01, .01)) * tt) * w * np.exp(-tt / d)
                   for f, w, d in [(4150, 1, .12), (6830, .6, .08), (9870, .4, .05), (2210, .3, .15)])
        place(out, ring, t, a)
        t += gap
        gap *= 0.72
        a *= 0.78
    tw = t_axis(0.5)
    whirr = np.sin(2 * np.pi * 4150 * tw) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (30 - 40 * tw) * tw))) * \
        np.exp(-tw / 0.18) * 0.25
    place(out, whirr, t, 1.0)
    return room(out / np.max(np.abs(out)), 0.5, 0.15)


def clock_tick(secs=8):
    rng = np.random.default_rng(9)
    out = np.zeros(int(secs * SR))
    tt = t_axis(0.08)
    for k in range(int(secs)):
        f = 2400 if k % 2 == 0 else 1900
        tick = np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.008) + hp(rng.normal(0, 1, len(tt)), 3000) * np.exp(-tt / 0.003)
        place(out, tick, k + 0.02, 0.8)
    return room(out, 0.3, 0.1)[:len(out)]


def score_drone(secs=48):
    """Slow detuned score drone: low D with a rubbing minor second and a sick fifth, breathing slowly."""
    t = t_axis(secs)
    rng = np.random.default_rng(1)
    y = np.zeros_like(t)
    for f, a in [(36.7, 1.0), (36.95, 0.8), (73.4, 0.5), (55.2, 0.35), (77.8, 0.18), (110.4, 0.12), (146.0, 0.07)]:
        ph = rng.uniform(0, 6)
        saw = sum(np.sin(2 * np.pi * f * h * t + ph * h) / h for h in range(1, 6))
        y += a * saw * (0.75 + 0.25 * np.sin(2 * np.pi * rng.uniform(0.03, 0.08) * t + ph))
    y = lp(y, 420, 4)
    air = bp(rng.normal(0, 1, len(t)), 300, 1200) * 0.04 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
    y = y / np.max(np.abs(y)) + air
    breath = 0.8 + 0.2 * np.sin(2 * np.pi * t / 12.0)
    return y * breath


def tension_bed(secs=40):
    """Tension bed: a high tremolo cluster that slowly tightens, over a soft low heartbeat every 1.3 s."""
    t = t_axis(secs)
    rng = np.random.default_rng(4)
    y = np.zeros_like(t)
    for f in (587.3, 622.3, 659.3, 880.0, 932.3):
        vib = 1 + 0.003 * np.sin(2 * np.pi * 5.5 * t + rng.uniform(0, 6))
        tone = sum(np.sin(2 * np.pi * f * h * vib * t) / h ** 1.6 for h in range(1, 5))
        trem = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * rng.uniform(6.5, 8.5) * t))
        y += tone * trem * rng.uniform(0.6, 1.0)
    y = lp(y, 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 20.0 - np.pi / 2) ** 2)
    y /= np.max(np.abs(y))
    beat = np.zeros_like(t)
    tb = t_axis(0.35)
    thump = np.sin(2 * np.pi * 48 * tb) * np.exp(-tb / 0.09)
    k = 0.4
    while k < secs - 0.5:
        place(beat, thump, k, 1.0)
        place(beat, thump * 0.6, k + 0.28, 1.0)
        k += 1.3
    return y * 0.45 + beat * 0.7


def write_mp3(name, y):
    y = y / (np.max(np.abs(y)) + 1e-9) * 0.9
    pcm = (y * 32767).astype(np.int16).tobytes()
    path = os.path.join(OUT, f"{name}.mp3")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-b:a", "192k", path], input=pcm, check=True)
    return path


SYNTH = {
    "logo": logo,
    "bell": lambda: ting_ting(0.32)[:int(1.9 * SR)],
    "bell_one": lambda: room(bell_strike(seed=7), 0.6, 0.15)[:int(1.6 * SR)],
    "punch": lambda: room(ticket_punch(5), 0.4, 0.12)[:int(0.6 * SR)],
    "coin": coin_metal,
    "clock": clock_tick,
    "score_drone": score_drone,
    "tension": tension_bed,
}


# ------------------------------------------------------------------ ElevenLabs
def post(url, body, path):
    req = urllib.request.Request(url, data=json.dumps(body).encode(),
                                 headers={"xi-api-key": "proxy-injected", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=600) as r:
        open(path, "wb").write(r.read())


def job(item):
    kind, name, spec = item
    path = os.path.join(OUT, f"{name}.mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return name, "cached"
    try:
        if kind == "sfx":
            post("https://api.elevenlabs.io/v1/sound-generation",
                 {"text": spec[0], "duration_seconds": spec[1], "prompt_influence": 0.6}, path)
        else:
            post("https://api.elevenlabs.io/v1/music", {"prompt": spec[0], "music_length_ms": spec[1]}, path)
        return name, "ok"
    except Exception as e:
        return name, f"ERROR {e}"


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    for name, fn in SYNTH.items():
        print(name, "synth", write_mp3(name, fn()), flush=True)
    if "--synth" in sys.argv:
        sys.exit()
    items = [("sfx", k, v) for k, v in SFX.items()] + [("music", k, v) for k, v in MUSIC.items()]
    with ThreadPoolExecutor(3) as ex:
        for name, st in ex.map(job, items):
            print(name, st, flush=True)
