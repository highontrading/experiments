# Person mattes for every footage frame: footage/<bg>/m/NNNN.png (540x960, 8-bit alpha).
import sys, os, glob, time
from PIL import Image
from rembg import new_session, remove
bg, model = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "u2net_human_seg")
root = os.path.join(os.path.dirname(__file__), "..", "footage", bg)
os.makedirs(os.path.join(root, "m"), exist_ok=True)
sess = new_session(model)
frames = sorted(glob.glob(os.path.join(root, "f", "*.jpg")))
only = sys.argv[3:] 
t = time.time()
for i, f in enumerate(frames):
    out = os.path.join(root, "m", os.path.basename(f).replace(".jpg", ".png"))
    if only and os.path.basename(f) not in only: continue
    if os.path.exists(out) and not only: continue
    im = Image.open(f).convert("RGB").resize((540, 960), Image.LANCZOS)
    m = remove(im, session=sess, only_mask=True, post_process_mask=False)
    m.save(out)
    if i % 50 == 0: print(bg, i, round(time.time() - t, 1), flush=True)
print(bg, "done", round(time.time() - t, 1))
