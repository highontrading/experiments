"""Part 6, Number Six: when the lights come on, and everything you hear."""
import sys

import numpy as np

import mix
from mix import bed, hit, hush, music

LIGHTS = [(62.85, 6)]


def humming():
    """A woman humming a slow lullaby behind a door, made from sines: 11 seconds, no words."""
    sr, notes = mix.SR, [(220.0, 1.3), (261.6, .75), (246.9, .75), (220.0, 1.5), (196.0, .8), (220.0, .8), (261.6, 1.5), (246.9, .8), (207.7, .8), (220.0, 2.0)]
    f = np.concatenate([np.full(int(d * sr), hz) for hz, d in notes])
    k = np.hanning(int(.16 * sr))
    f = np.exp(np.convolve(np.pad(np.log(f), len(k) // 2, mode="edge"), k / k.sum(), "same")[len(k) // 2:-(len(k) // 2)])[:len(f)]
    t = np.arange(len(f)) / sr
    phase = 2 * np.pi * np.cumsum(f * (1 + .008 * np.sin(2 * np.pi * 5.1 * t) * np.clip(np.sin(2 * np.pi * .21 * t) + .6, 0, 1))) / sr
    x = sum(a * np.sin(n * phase + n) for n, a in ((1, 1), (2, .42), (3, .15), (4, .05)))
    env, at = np.ones(len(f)), 0
    for _, d in notes:                                            # each note swells a little, and she breathes after every few
        n = min(int(d * sr), len(env) - at)
        env[at:at + n] *= .45 + .55 * np.sin(np.pi * np.clip(np.arange(n) / (d * sr) * .9 + .08, 0, 1)) ** .6
        at += n
    for b in (4.25, 8.10):
        env *= 1 - np.exp(-((t - b) / .10) ** 2)
    x = x * env * np.minimum(1, t / .8) + mix.low_pass(np.random.default_rng(3).normal(size=len(f)), 900) * .02 * env
    room = np.random.default_rng(4).normal(size=int(1.4 * sr)) * np.exp(-np.arange(int(1.4 * sr)) / sr * 4)
    x = mix.low_pass(x + mix.fftconvolve(x, room)[:len(x)] / 90, 1500)
    return (x * .1 / np.sqrt(np.mean(x ** 2))).astype(np.float32)


def sound(S, E, W):
    for m in (mix, sys.modules["__main__"]):                       # both when mix.py runs by itself
        if hasattr(m, "_files"):
            m._files["humming"] = humming()
    out = S(17)                                                    # the click, on the cut to black
    hum = lambda a, b, g: bed("bulb_hum", a, b, g, fade=.05)
    return [
        # five below, five above
        bed("night_lake", 0, S(2), .34, fade=.8), music("dread", 0, S(3), .34, at=2, fade=1.2), hit("light_under", .05, .38), hit("low_note", .05, .34), hit("night_bird", 2.9, .20, pan=-.5),
        # the list
        bed("room_lantern", S(2), E(2), .22), hit("tick", S(2), .14), hit("pencil", S(2) + .1, .16, cut=1.2), hit("heart", W("Chotu") - .05, .36, cut=2.2), hit("low_note", W("Chotu"), .42),
        # she walks fast to house six
        bed("night_lake", S(3), E(3), .22), bed("insects", S(3), E(3), .16), hit("steps_run", S(3), .26, cut=3.25, low=5000), music("chase", S(3), S(5) + .2, .22, at=4, fade=.5),
        # the house before dark, the bolt, the shutters
        bed("evening_shore", S(4), S(5) + 2.6, .16, fade=.2, low=2500), hum(S(4), E(5), .10), hit("wood_door", S(4) - .3, .22, cut=1.8), hit("wood_bolt", S(5) + .22, .75, pan=-.2), hit("wood_door", S(5) + 1.55, .30, pan=.2, cut=1.1), hit("drawer", S(5) + 2.55, .40, pan=.2, cut=.4),
        # ribbon, marbles, story: the only warm minute
        hum(S(6), S(11), .11), bed("night_lake", S(6), S(11), .09, fade=1, low=1400), music("wonder", S(6) - .4, S(10) + 2, .27, at=3, fade=2),
        hit("cloth", S(6) + .3, .40), hit("cloth", S(6) + 2.6, .40), hit("marbles", S(7) + .3, .34, pan=-.2), hit("marbles", S(7) + 2.1, .50, pan=.2), hit("marbles", S(8) + 3.7, .10), hit("cloth", S(9) + .6, .30),
        # cold
        hit("drip", S(10) + .25, .36), hit("cloth", S(10) + 1.7, .30), music("dread", S(10) + .4, S(13), .30, at=14, fade=1.5),
        # eleven, half past
        hum(S(11), S(13), .12), hit("tick", S(11), .50, cut=E(12) - S(11)), hit("house_wood", S(12) + .1, .22, cut=1.9), bed("house_drips", S(11), S(13) + 2, .14),
        # midnight: the bulb sinks
        bed("bulb_hum", S(13), S(13) + 1.2, .42, fade=.1), hit("clock_twelve", S(13) + .05, .55, pan=-.4), hit("hum_down", S(13) + .55, .55), bed("bulb_hum", S(13) + 1.2, out, .16, fade=.02, low=700), hit("low_note", S(14) - .1, .45),
        # somebody hums behind the door
        ("bed", "humming", S(14) + 1.5, out, .30, .02, None), music("dread", S(14), out, .34, at=22, fade=.05), hit("cloth", S(14) + .4, .34), hit("light_under", S(15) + 1.75, .40), hit("plate", S(15) + 1.9, .10, low=1400), hit("anklet", S(16) - .9, .05, low=3000),
        hit("cloth", S(16) + .9, .50), hit("breath", S(16) + .2, .34, cut=out - S(16) - .22), hit("heart", S(16) + .3, .42, cut=out - S(16) - .32), hit("rise", out - 5.04, .30),
        # the bulb goes out: nothing
        hit("bulb_on", out, .95, cut=1.2), hit("boom", out + .02, .30), hush(out + .1, S(18) + .4, .05),
        # the wet ribbon
        bed("house_drips", S(18), S(21), .20), hit("breath", S(18) + .2, .20, cut=3.2), hit("cloth", S(18) + .5, .28), *[hit("drip", S(18) + 1.45 * k + 1.72, .44 if k > 1 else .28, pan=-.15) for k in range(0, 4)], music("dread", S(18) + .6, S(19), .26, at=30),
        # she screams his name, off; the torch swings
        hit("bulb_on", W("lit") - .02, .55, cut=.5), hit("steps_run", S(19) + .1, .34, cut=2.9), hit("breath", S(19) + .1, .45, cut=3), hit("boom", S(19), .34), music("chase", S(19), S(20) + .3, .36, at=24, fade=.1), hit("chain", S(19) + 2.45, .10, cut=.4),
        # the prints
        music("dread", S(20), S(22) + .4, .40, at=8, fade=.6), hit("light_under", W("footprints") - .1, .45), hit("drip", S(20) + 1.2, .30, pan=.3), hit("steps_mud", S(21) + .1, .14, cut=3.6), hit("heart", S(21), .60, cut=W("stopped") - S(21) + .12), hit("rise", S(22) - 5.04, .26),
        hush(W("stopped") + .35, S(23) + .3, .03), hit("drip", S(22) + 1.5, .40), hit("low_note", S(22) + .05, .55),
        # from the lake
        bed("night_lake", S(23), E(23), .30, fade=.03), hit("light_under", S(23) + .05, .48), hit("boom", S(23) + .02, .24), music("dread", S(23), E(23), .46, at=26, fade=.03), hit("rise", E(23) - 5.03, .40),
    ]
