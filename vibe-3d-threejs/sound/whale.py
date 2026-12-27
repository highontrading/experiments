from fx import make
from mixer import Mix
import os
make({
 'wh_storm': (10.0, 'violent storm at sea at night, howling wind, heavy rain on water, huge waves rolling, steady, no thunder, no music'),
 'wh_thunder': (3.5, 'very close lightning strike, sharp crack then deep rolling thunder, single'),
 'wh_boat': (3.0, 'small wooden boat climbing a big wave, hull creaking and groaning, bow slapping water, lantern squeaking'),
 'wh_song': (4.0, 'deep humpback whale call heard underwater, long low moan rising, huge, close, single, reverberant'),
 'wh_burst': (2.5, 'enormous whale bursts up out of the sea, explosive eruption of water, single, powerful'),
 'wh_pour': (4.0, 'tons of sea water pouring and raining down off a huge body onto the sea, steady heavy cascade'),
 'wh_fall': (3.5, 'gigantic whale crashes down on the sea surface, colossal deep boom and massive splash, water raining down after, single'),
 'wh_score': (10.0, 'epic cinematic orchestral swell, low strings and deep drums building tension for four seconds, then a soaring majestic brass and choir climax, no percussion loop, instrumental'),
})
C1, C2 = 58 / 24, 101 / 24
m = Mix(9.0)
m.bed('wh_storm', .30, 0, .02, .5); m.bed('wh_score', .42, 0, .1, .5); m.bed('wh_boat', .45, 0, .05, .5, 2.6)
m.hit('wh_thunder', .36, .75, pan=-.2); m.hit('wh_thunder', C1 + .52, .7, r=.85, maxlen=2.0); m.hit('wh_thunder', C2 + 2.03, .5, r=1.1, pan=.3)
m.bed('wh_song', .75, C1 + .25, .1, .6, 3.6)
m.hit('wh_burst', C2 + .12, .95); m.bed('wh_pour', .38, C2 + .5, .4, .7, 3.4); m.hit('wh_fall', C2 + 3.8, 1.15)
os.makedirs('build/audio', exist_ok=True); m.write('build/audio/whale.wav', -15)
