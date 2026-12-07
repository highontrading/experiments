import numpy as np, sys
N=33
g=np.linspace(0,1,N)
# cube order: R fastest
b,gg,r=np.meshgrid(g,g,g,indexing='ij')
rgb=np.stack([r,gg,b],-1).reshape(-1,3)

def rgb2hsv(c):
    r,g,b=c[:,0],c[:,1],c[:,2]
    mx=c.max(1); mn=c.min(1); d=mx-mn
    h=np.zeros_like(mx)
    m=d>1e-6
    rr=(mx==r)&m; gm=(mx==g)&m&~rr; bm=m&~rr&~gm
    h[rr]=((g-b)[rr]/d[rr])%6; h[gm]=((b-r)[gm]/d[gm])+2; h[bm]=((r-g)[bm]/d[bm])+4
    h/=6; s=np.where(mx>1e-6,d/np.maximum(mx,1e-6),0); return np.stack([h,s,mx],-1)
def hsv2rgb(c):
    h,s,v=c[:,0]%1,c[:,1],c[:,2]
    i=np.floor(h*6).astype(int)%6; f=h*6-np.floor(h*6)
    p=v*(1-s); q=v*(1-f*s); t=v*(1-(1-f)*s)
    out=np.zeros((len(h),3))
    for k,(a,bb,cc) in enumerate([(v,t,p),(q,v,p),(p,v,t),(p,q,v),(t,p,v),(v,p,q)]):
        m=i==k; out[m,0]=a[m]; out[m,1]=bb[m]; out[m,2]=cc[m]
    return out

x=rgb.copy()
# 1) contrast S-curve around 0.42
def scurve(v,k=1.35,p=0.42):
    v=np.clip(v,0,1)
    lo=p*(v/p)**k; hi=1-(1-p)*((1-v)/(1-p))**k
    return np.where(v<p,lo,hi)
x=scurve(x)
# 2) hue remap + saturation
hsv=rgb2hsv(x)
h=hsv[:,0]*360
def shift(h,center,width,amt):
    d=((h-center+180)%360)-180
    w=np.clip(1-np.abs(d)/width,0,1)
    return w*amt, w
dh1,w_g=shift(h,100,60,+60)   # greens -> teal
dh2,w_b=shift(h,215,50,+40)   # blues -> violet
dh3,w_o=shift(h,30,30,-14)    # oranges -> pinker red-orange
h2=(h+dh1+dh2+dh3)%360
s=hsv[:,1]*(1.6 - 0.3*w_g)    # boost sat, tame foliage a bit
s=np.clip(s,0,1)
hsv2=np.stack([h2/360,s,hsv[:,2]],-1)
x=hsv2rgb(hsv2)
# 3) split tone by luminance
L=(0.2126*x[:,0]+0.7152*x[:,1]+0.0722*x[:,2])[:,None]
shadow=np.array([0.42,0.12,0.75])   # violet
mid=np.array([1.0,0.35,0.75])       # magenta
high=np.array([1.0,0.70,0.62])      # peach
ws=np.clip(1-L/0.45,0,1)**1.5
wh=np.clip((L-0.55)/0.45,0,1)**1.2
wm=np.clip(1-np.abs(L-0.5)/0.3,0,1)
x=x*(1-0.22*ws)+ (shadow*L)*0.22*ws*1.8
x=x*(1-0.06*wm)+ (mid*L)*0.06*wm
x=x*(1-0.22*wh)+ (high*np.maximum(L,0.6))*0.22*wh
# lift blacks to deep purple
x=x*0.96+np.array([0.03,0.0,0.05])
x=np.clip(x,0,1)
with open(sys.argv[1],'w') as f:
    f.write(f'LUT_3D_SIZE {N}\n')
    for v in x: f.write(f'{v[0]:.6f} {v[1]:.6f} {v[2]:.6f}\n')
print('ok')
