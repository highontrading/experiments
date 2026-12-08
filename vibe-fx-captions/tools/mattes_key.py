# birefnet-lite keyframe mattes (every Nth frame) for halo clean-up: footage/<bg>/k/NNNN.png
# Own onnxruntime session: no memory arena, 2 threads, so it can share the machine.
import sys, os, glob, time
import numpy as np, onnxruntime as ort
from PIL import Image
bg = sys.argv[1]; step = int(sys.argv[2]) if len(sys.argv) > 2 else 4
root = os.path.join(os.path.dirname(__file__), "..", "footage", bg)
os.makedirs(os.path.join(root, "k"), exist_ok=True)
so = ort.SessionOptions(); so.enable_cpu_mem_arena = False; so.enable_mem_pattern = False
so.intra_op_num_threads = 2; so.inter_op_num_threads = 1
sess = ort.InferenceSession(os.path.expanduser("~/.rembg/models/birefnet-general-lite/birefnet-general-lite.onnx"), so, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
frames = sorted(glob.glob(os.path.join(root, "f", "*.jpg")))
mean, std = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])
t = time.time()
for i, f in enumerate(frames):
    if i % step and i != len(frames) - 1: continue
    out = os.path.join(root, "k", os.path.basename(f).replace(".jpg", ".png"))
    if os.path.exists(out): continue
    im = Image.open(f).convert("RGB").resize((1024, 1024), Image.BILINEAR)
    x = ((np.asarray(im, np.float32) / 255 - mean) / std).transpose(2, 0, 1)[None].astype(np.float32)
    y = sess.run(None, {inp: x})[0][0, 0]
    y = 1 / (1 + np.exp(-y))
    Image.fromarray((np.clip(y, 0, 1) * 255).astype(np.uint8)).resize((540, 960), Image.BILINEAR).save(out)
    print(bg, i, round(time.time() - t, 1), flush=True)
print("done", round(time.time() - t, 1))
