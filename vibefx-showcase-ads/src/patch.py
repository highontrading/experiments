import numpy as np
RNG=np.random.default_rng(1)
def fill(a,x0,x1,y0,y1,band=6):
    # vertical interpolation between rows above and below, plus grain
    top=a[y0-band:y0,x0:x1].astype(np.float32).mean(0)
    bot=a[y1:y1+band,x0:x1].astype(np.float32).mean(0)
    h=y1-y0
    t=np.linspace(0,1,h)[:,None,None]
    blk=top[None]*(1-t)+bot[None]*t
    # horizontal smoothing to kill any text that leaked into the bands
    k=5; ker=np.ones(k)/k
    for c in range(3):
        blk[...,c]=np.apply_along_axis(lambda r: np.convolve(np.pad(r,(k//2,k//2),mode='edge'),ker,'valid'),1,blk[...,c])
    blk+=RNG.normal(0,2.2,blk.shape[:2])[...,None]
    a[y0:y1,x0:x1]=np.clip(blk,0,255).astype(np.uint8)
def clean_header(a,short=False):
    fill(a,60,1020,118,146)   # progress bar
    if short: fill(a,680,1020,146,188)
    else: fill(a,680,1020,146,204)  # VOL counter
