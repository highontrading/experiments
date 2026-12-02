import sys
from raster import rasterize, save
from bg import background
from ada import ada
import fg
from PIL import Image
L = {}
L['bg'] = rasterize(background(), 'bg')
L['board'] = rasterize(fg.board(), 'board')
L['ada'] = rasterize(ada(), 'ada')
L['hand'] = rasterize(fg.lifted_hand(), 'hand')
L['front'] = rasterize(fg.front(), 'front')
img = L['bg'][..., :3]
for k in ('board', 'ada', 'hand', 'front'):
    a = L[k]
    img = img * (1 - a[..., 3:]) + a[..., :3]
save(img, 'build/prev_all.jpg', (540, 960))
im = Image.fromarray((img * 255).astype('uint8'))
for nm, box in (sys.argv[1:] and [(sys.argv[1], tuple(map(int, sys.argv[2:6])))]) or []:
    im.crop(box).save(f'build/prev_{nm}.jpg')
