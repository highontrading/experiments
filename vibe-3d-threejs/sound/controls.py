from fx import make
from mixer import Mix
import os
make({
 'ct_click': (0.5, 'one chunky mechanical rotary switch click, old bakelite ceiling fan regulator, close, dry, single click'),
 'ct_top': (3.0, 'string yanked fast off a wooden spinning top, zip, then the brass top hums and whirrs on a table'),
 'ct_box': (0.8, 'cardboard matchbox tray slides open quickly, close, dry, single'),
 'ct_match': (0.9, 'single match strikes and flares up, close, crisp'),
 'ct_coin': (1.2, 'single coin drops through the slot of a clay piggy bank, hollow ceramic clink and rattle, close'),
 'ct_jelly': (1.0, 'big wet jelly squashed flat then springs back with a bouncy cartoon pop, single'),
 'ct_done': (1.6, 'cheerful success chime, warm marimba and bell chord, sparkling, single'),
 'ct_beat': (8.5, 'playful minimal pop groove, plucky marimba, finger snaps, round bass, 120 BPM, bright and clean, instrumental, starts immediately'),
})
m = Mix(8.5)
m.bed('ct_beat', .42, 0, .02, .6); m.bed('ct_beat', .42, 8.0, .004, .4, .5)      # the last note is the first one again
for i, t in enumerate([.25, .5, .75, 1.0, 1.25]): m.hit('ct_click', t, .95 + .07 * i, r=.9 + .07 * i, pan=-.2, maxlen=.3)
m.hit('ct_top', 1.9, .42, pan=.2, maxlen=2.0)
m.hit('ct_box', 3.42, .6, maxlen=.6)
for i, t in enumerate([3.5, 3.75, 4.0]): m.hit('ct_match', t, .3, r=1 + .12 * i, pan=.2, maxlen=.6)
m.hit('ct_click', 4.5, .9, r=1.5, maxlen=.2); m.hit('ct_coin', 5.03, 1.3, pan=-.15)
m.hit('ct_jelly', 6.03, 1.0, pan=.1); m.hit('ct_done', 6.3, .5)
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/controls.wav', -15)
