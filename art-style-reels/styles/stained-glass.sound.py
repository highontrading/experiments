"""Sound for stained-glass: solder ticks, glass clinks, a warm swell, harp-like bloom, the post hit.
    python3 styles/stained-glass.sound.py build/stained-glass/sound.wav
Phase starts match PH in stained-glass.js: 0, 2.6, 4.6, 7.0, 9.4.
"""
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "lib"))
from synth import DUR, SR, T, Mix, bp, boom, chime, hz, lp, smooth, tt  # noqa: E402

m = Mix(seed=12)
rng = m.rng

# cathedral pad: low drone, then a warm major chord that swells with the sunrise
fade = smooth(T, 0, 1.5) * (1 - smooth(T, 11.2, 12) * 0.85)
light = smooth(T, 4.6, 6.4)
for k, (note, gate) in enumerate([(38, 1), (45, 1), (50, light), (54, light), (57, light), (62, smooth(T, 7.0, 8.0)), (66, smooth(T, 7.0, 8.0))]):
    for det in (-0.08, 0.08):
        ph = 2 * np.pi * hz(note + det) * T + k
        m.put((np.sin(ph) + 0.2 * np.sin(2 * ph) * light) * gate * fade * 0.032, pan=det * 5)

# lead: soldering ticks and a soft sizzle while the came is laid
sizzle = bp(m.noise(), 3000, 9000) * smooth(T, 0.1, 0.3) * (1 - smooth(T, 2.2, 2.6)) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 3.1 * T)))
m.put(sizzle * 0.03, pan=-0.2)
for t0 in np.sort(rng.uniform(0.1, 2.5, 26)):
    tick = bp(m.noise(int(0.03 * SR)), 1500, 6000) * np.exp(-tt(0.03) * 160)
    m.put(tick, t0, 0.18, pan=rng.uniform(-0.6, 0.6))

# glass: a clink for panes landing, centre outwards (denser, then thinning)
def clink(f0):
    t = tt(0.6)
    partials = [(1, 1), (2.32, 0.6), (4.25, 0.35), (6.63, 0.2)]
    return sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * (9 + 6 * r)) for r, a in partials) * np.minimum(1, t / 0.001)

for i, t0 in enumerate(np.sort(2.65 + rng.beta(1.3, 2.2, 30) * 1.7)):
    m.put(clink(rng.uniform(1800, 3400)), t0, 0.07, pan=rng.uniform(-0.8, 0.8))

# light: a riser as the sun comes up behind the window
m.put(lp(m.noise(), 2500) * smooth(T, 4.6, 6.6) * (1 - smooth(T, 6.6, 7.1)) * 0.08)

# bloom: an upward harp run as the flower opens, then sparkle
for k, note in enumerate([62, 66, 69, 74, 78, 81, 86, 90]):
    m.put(chime(note, 1.6, 0.15), 7.05 + k * 0.11, 0.08, pan=-0.6 + k * 0.17)
t0 = 8.1
while t0 < 9.3:
    m.put(chime(int(rng.choice([86, 88, 90, 93, 95, 98])), 1.0), t0, 0.04, pan=rng.uniform(-0.7, 0.7))
    t0 += rng.uniform(0.09, 0.25)

# post: hit on the flash, chimes while the title writes, a final bell
m.put(boom() * 0.5, 9.4)
m.put(bp(m.noise(int(1.5 * SR)), 300, 6000) * np.exp(-tt(1.5) * 9) * 0.22, 9.4)
for k, note in enumerate([62, 66, 69, 74, 78, 81]):
    m.put(chime(note, 1.8), 9.75 + k * 0.2, 0.085, pan=-0.5 + k * 0.2)
m.put(chime(74, 3.0, 0.5) + 0.5 * chime(86, 3.0), 11.0, 0.12)

m.write(sys.argv[1] if len(sys.argv) > 1 else "build/stained-glass/sound.wav", verb_amt=0.5)
