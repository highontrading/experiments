from fx import make
from mixer import Mix
import os
make({
 'gl_engine': (9.0, 'vintage radial engine propeller aeroplane flying at full power, recorded from just behind the cockpit, steady deep roar, no voices, no music'),
 'gl_pass': (2.0, 'old propeller aeroplane passes very close to the microphone at high speed, doppler roar, single'),
 'gl_wind': (8.0, 'fast wind rushing through a narrow rocky canyon, whistling gusts, steady, no music'),
 'gl_roll': (1.5, 'aeroplane snaps into a sharp roll, wire struts whistling, heavy whoosh, single'),
 'gl_crack': (2.0, 'fast flight between two close rock walls, fluttering rushing echo, small stones and ice crumbling'),
 'gl_burst': (3.0, 'deep airy boom and powder snow explosion opening into wide silence, cinematic, single hit'),
 'gl_high': (6.0, 'calm high mountain wind above the clouds, soft and wide, distant, no birds, no music'),
 'gl_music': (9.0, 'cinematic orchestral adventure music, fast tense strings and frame drums for four seconds, a short held breath, then a huge soaring major chord with brass, choir and bansuri flute, triumphant, instrumental'),
})
m = Mix(8.5)
m.bed('gl_music', .5, 0, .03, .5); m.bed('gl_engine', .34, 0, .02, .3, 4.1); m.bed('gl_engine', .16, 4.0, .3, .8); m.bed('gl_wind', .22, 0, .1, .5, 5.0); m.bed('gl_high', .3, 4.95, .4, .5)
m.hit('gl_pass', .25, .6, pan=.3); m.hit('gl_pass', 2.05, .55, r=1.1, pan=-.3); m.hit('gl_roll', 3.85, .8); m.hit('gl_crack', 4.4, .65); m.hit('gl_burst', 5.08, 1.0)
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/glider.wav', -15)
