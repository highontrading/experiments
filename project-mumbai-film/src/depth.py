import sys,os,numpy as np,torch
from PIL import Image
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
torch.set_num_threads(4)
name="depth-anything/Depth-Anything-V2-Small-hf"
proc=AutoImageProcessor.from_pretrained(name); model=AutoModelForDepthEstimation.from_pretrained(name).eval()
out=sys.argv[1]
for p in sys.argv[2:]:
    key=os.path.splitext(os.path.basename(p))[0]
    dst=f"{out}/{key}.npy"
    if os.path.exists(dst): continue
    im=Image.open(p).convert('RGB')
    im.thumbnail((1400,1400))
    with torch.no_grad():
        inp=proc(images=im,return_tensors='pt')
        d=model(**inp).predicted_depth[0].numpy()
    d=(d-d.min())/(d.max()-d.min()+1e-6)   # 1 = near
    np.save(dst,d.astype(np.float16)); print('depth',key,d.shape,flush=True)
