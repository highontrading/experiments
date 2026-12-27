from fx import make
from mixer import Mix
import os
make({
 'gd_jungle': (9.5, 'deep jungle ambience by an old ruin, soft insects, a few distant exotic birds, light wind in leaves, calm, no music'),
 'gd_rumble': (5.0, 'very deep earth rumble, heavy stones trembling and grinding against each other, dust and pebbles falling, slowly growing'),
 'gd_lock': (1.0, 'one huge stone block slams into place against another, heavy, short, dry, deep thud with grit, single hit'),
 'gd_roots': (1.3, 'thick tree roots stretch, creak and snap, wood tearing, close, single'),
 'gd_seat': (2.2, 'gigantic stone lands on stone, colossal deep boom with a long low temple echo and falling grit, single'),
 'gd_wake': (3.0, 'ancient magic awakens, warm deep glowing hum swelling up with a soft shimmering choir tone, cinematic, single'),
 'gd_voice': (2.6, 'friendly giant stone creature makes a low curious rumbling hum, slow, gentle, like a question, close'),
 'gd_bird': (1.6, 'small bird flutters its wings, lands, then two bright cheerful chirps, close, clean'),
})
m = Mix(9.0)
m.bed('gd_jungle', .30, 0, .05, .4); m.bed('gd_rumble', .75, .55, .5, .8, 3.0); m.bed('gd_rumble', .4, 4.95, .3, .6, 1.5)
# every big stone as it locks: pelvis, legs, belly, chest, shoulders, arms, neck
for i, (t, g, r) in enumerate([(1.5, .45, .8), (1.62, .3, 1.1), (1.78, .35, 1.0), (1.95, .55, .85), (2.2, .7, .75), (2.42, .5, .95), (2.54, .5, 1.0), (2.62, .3, 1.2), (2.72, .45, 1.1), (2.86, .4, 1.15), (2.98, .25, 1.4)]): m.hit('gd_lock', t, g, r, pan=(-.35, .35)[i % 2] if i > 4 else 0, maxlen=.7)
m.hit('gd_lock', 3.2, .35, 1.3); m.hit('gd_roots', 3.42, .7); m.hit('gd_seat', 4.18, 1.0); m.hit('gd_wake', 4.55, .5)
m.hit('gd_voice', 6.2, .62); m.hit('gd_lock', 5.85, .3, .7, maxlen=.6); m.hit('gd_bird', 7.35, .5, pan=.1)
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/guardian.wav', -16)
