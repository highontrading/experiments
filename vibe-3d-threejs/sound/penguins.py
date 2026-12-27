from fx import make
from mixer import Mix, snd, rate, SR
import os, numpy as np
make({
 'pg_sneak': (5.0, 'playful sneaky tiptoe music, pizzicato strings, clarinet, tuba and sleigh bells, light comic, 120 BPM, instrumental, starts at once'),
 'pg_crowd': (5.0, 'crowd of many tiny cute penguins chirping softly, small feet pattering and sliding on ice, no music'),
 'pg_wind': (9.0, 'quiet arctic night wind over a frozen lake, soft, steady, distant, no music'),
 'pg_turn': (1.3, 'huge heavy furry animal spins round on ice, big whoosh then a deep thud with ice creak, single'),
 'pg_stop': (0.8, 'many small feet skid and stop on ice at the same moment, short cartoon scrape, single'),
 'pg_squeak': (4.0, 'one very slow long wet rubber squeak sliding on ice, comic, thin and high, wavering, close microphone, no music'),
 'pg_boop': (0.6, 'soft comic boop, tiny plush toy bumps into something padded, single'),
 'pg_bear': (2.2, 'huge sleepy bear leans down, slow curious low hum and a long warm breath out of the nose, gentle, close'),
})
m = Mix(9.0)
m.bed('pg_wind', .2, 0, .1, .5)
# the music and the pattering stop dead when everybody freezes
m.bed('pg_sneak', .55, 0, .02, .03, dur=3.0); m.bed('pg_crowd', .3, 0, .05, .05, dur=3.05)
m.hit('pg_turn', 2.95, .85); m.hit('pg_stop', 3.08, .6)
# the squeak starts loud enough only in its second half, so it is played from there, slowed a little
q = rate(snd('pg_squeak')[int(1.75 * SR):], .53)[:int(3.55 * SR)].copy(); f = int(.12 * SR); q[:f] *= np.linspace(0, 1, f)[:, None]; q[-f // 3:] *= np.linspace(1, 0, f // 3)[:, None]
m.add(q, 3.42, .5)
m.hit('pg_boop', 6.97, 1.0, .8); m.hit('pg_boop', 6.98, .8, .5)
m.bed('pg_bear', .26, 7.45, .35, .4, dur=1.55)
b = rate(snd('pg_bear'), 1.7); f = int(.25 * SR); b[:f] *= np.linspace(0, 1, f)[:, None]; m.add(b, 7.55, .34)   # an octave higher as well, so that phones can play it
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/penguins.wav', -16)
