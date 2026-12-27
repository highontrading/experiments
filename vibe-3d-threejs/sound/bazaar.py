from fx import make
from mixer import Mix
import os
make({
 'bz_music': (9.5, 'gentle playful Indian miniature toy music, santoor and music box melody with soft tabla and bansuri flute, warm, magical, steady 90 BPM, instrumental loop'),
 'bz_street': (9.5, 'busy Indian bazaar street heard from a little distance, friendly crowd murmur, bicycle bells, vendors, small and cheerful, steady, no music'),
 'bz_birds': (3.0, 'early morning birdsong and pigeons cooing, soft, peaceful'),
 'bz_wings': (1.4, 'flock of pigeons takes off, fluttering wings, single'),
 'bz_bell': (0.8, 'cycle rickshaw bell, two bright rings, ring ring'),
 'bz_lamps': (1.6, 'string of small lamps clicking on one after another, tiny electric clicks and a warm chime shimmer at the end'),
 'bz_night': (4.0, 'warm summer night crickets, soft, steady, no music'),
 'bz_lift': (2.4, 'soft magical airy whoosh as paper lanterns rise into the sky, gentle sparkling chimes'),
})
m = Mix(8.0)      # a loop: music and street are folded so the end runs into the start
m.loop('bz_music', .62); m.loop('bz_street', .24)
m.bed('bz_birds', .3, 0, .02, 1.2, 2.2); m.bed('bz_birds', .3, 7.2, .7, .02, .8); m.bed('bz_night', .3, 4.1, .8, .9, 3.3)
m.hit('bz_bell', .55, .3, pan=-.2); m.hit('bz_wings', 2.9, .32, pan=.3); m.hit('bz_lamps', 4.05, .6); m.hit('bz_lift', 5.2, .5); m.hit('bz_bell', 5.05, .3, pan=.2)
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/bazaar.wav', -15, fade=False)
