from fx import make
from mixer import Mix
import os
make({
 'du_run': (3.0, 'heavy clockwork tin toy robots stomping fast on a wooden floor, metallic footsteps and whirring wind-up gears, getting closer, no music'),
 'du_whoosh': (1.2, 'big slow-motion leap whoosh rising in pitch, cinematic, ends abruptly'),
 'du_clang': (1.5, 'enormous metal kick impact, tin and steel clang with deep sub bass boom and bright sparks, single hit, cinematic'),
 'du_shock': (2.0, 'shock wave blast tearing outward through a room, low rumble, air rushing, wooden blocks rattling'),
 'du_blocks': (3.0, 'tall tower of wooden toy blocks crashing down on a wooden floor, many hollow wood clacks, tumbling, then a few last blocks'),
 'du_wind': (3.0, 'small wind-up clockwork toy spring running down, ticking slower and slower until it stops, close, quiet room'),
 'du_fall': (1.0, 'hollow tin toy robot falls flat on its face on a wooden floor, one dull metallic thud with a tiny rattle'),
 'du_beat': (6.0, 'tense playful duel music, fast taiko drums with plucked strings and toy percussion, energetic build, instrumental'),
})
m = Mix(214 / 24)
HIT, FREEZE = 66 / 24, 70 / 24
m.bed('du_beat', .42, 0, .03, .05, dur=HIT)                       # the music stops dead with the picture
m.bed('du_run', .6, 0, .02, .1, dur=2.3)
m.hit('du_whoosh', 2.55, .5, maxlen=1.2)
m.hit('du_clang', HIT - .02, 1.0)
m.hit('du_shock', FREEZE + .12, .75)
m.hit('du_blocks', 3.7, .55, maxlen=.9); m.hit('du_blocks', 4.75, .95)
m.bed('du_wind', .5, 5.5, .25, .2, dur=2.0)
m.hit('du_fall', 8.0, .95)
m.hit('du_clang', 8.36, .06, r=2.6, maxlen=.25)                  # the last click of the key
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/duel.wav', -15)
