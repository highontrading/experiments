import sys, glob
from PIL import Image
d, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sorted(glob.glob(d + '/f_????.png')); ims = [Image.open(f).convert('RGB') for f in fs]
h = ims[0].height * w // ims[0].width; r = -(-len(ims) // cols); s = Image.new('RGB', (cols * w, r * h))
for i, m in enumerate(ims): s.paste(m.resize((w, h)), (i % cols * w, i // cols * h))
s.save(d + '/sheet.jpg', quality=85); print(len(ims), s.size)
