import numpy as np, cv2, sys
from PIL import Image
src=sys.argv[1]; out=sys.argv[2]
im=Image.open(src).convert('RGBA')
bg=Image.new('RGBA',im.size,(255,255,255,255)); bg.alpha_composite(im); im=bg.convert('RGB')
S=8
a=np.asarray(im.resize((im.width*S,im.height*S),Image.LANCZOS),np.float32)/255
r,g,b=a[...,0],a[...,1],a[...,2]
red=np.clip((r-np.maximum(g,b))-0.15,0,1)/0.45
L=0.2126*r+0.7152*g+0.0722*b
dark=np.clip((0.75-L)/0.5,0,1)*(1-np.clip(red*1.5,0,1))
def crisp(m,s=2.2,lo=0.35,hi=0.65):
    m=cv2.GaussianBlur(np.clip(m,0,1),(0,0),s)
    x=np.clip((m-lo)/(hi-lo),0,1); return x*x*(3-2*x)
red=crisp(red); dark=crisp(dark)
# downsample 2x for clean AA => 4x original
red=cv2.resize(red,(im.width*4,im.height*4),interpolation=cv2.INTER_AREA)
dark=cv2.resize(dark,(im.width*4,im.height*4),interpolation=cv2.INTER_AREA)
np.save(out+'_red.npy',red.astype(np.float16)); np.save(out+'_dark.npy',dark.astype(np.float16))
prev=np.ones(red.shape+(3,),np.float32)
for m,c in ((dark,(0.07,0.067,0.063)),(red,(0.85,0.14,0.11))):
    prev=prev*(1-m[...,None])+np.array(c)*m[...,None]
Image.fromarray((prev*255).astype(np.uint8)).save(out+'_preview.png'); print(red.shape)
