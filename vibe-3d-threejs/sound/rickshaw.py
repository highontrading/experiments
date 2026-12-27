from fx import make
from mixer import Mix
import os
make({
 'rk_engine': (8.0, 'three-wheeled auto rickshaw two-stroke engine racing at full throttle, close behind, steady high revs, no horn, no music'),
 'rk_rain': (8.0, 'heavy monsoon rain on a city street at night, wet tyres hissing, steady, no thunder, no music'),
 'rk_sweep': (1.4, 'rising magical electric sweep that ends in a bright neon power-on hum, cinematic, single'),
 'rk_splash': (1.2, 'vehicle hits a deep puddle at speed, huge water splash close to the microphone, single'),
 'rk_horn': (0.9, 'old Indian auto rickshaw bulb horn, two quick funny honks, passing by'),
 'rk_land': (1.0, 'small vehicle lands hard on wet asphalt after a jump, suspension crunch and water splash, single hit'),
 'rk_beat': (8.0, 'driving electronic chase music with dhol and tabla percussion, 126 BPM, energetic, punchy bass, instrumental'),
})
m = Mix(8.0)
m.bed('rk_beat', .5, 0, .05, .5); m.bed('rk_rain', .16); m.bed('rk_engine', .26, 0, .3, .5)
m.hit('rk_sweep', 1.6, .55); m.hit('rk_horn', 3.4, .4, pan=-.4); m.hit('rk_splash', 4.18, .9, pan=.2); m.hit('rk_land', 6.47, 1.0); m.hit('rk_splash', 6.5, .6)
m.bed('rk_engine', .5, 5.6, 1.6, .12, 2.4); m.bed('rk_rain', .16, 6.0, 1.2, .12, 2.0); m.hit('rk_sweep', 7.88, .5)      # it roars up to the lens
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/rickshaw.wav', -15)
