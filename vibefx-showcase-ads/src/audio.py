import numpy as np, subprocess
SR=48000
rng=np.random.default_rng(7)
def env_exp(n,tau): return np.exp(-np.arange(n)/(tau*SR))
def lp(x,fc):
    # one-pole lowpass applied twice
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    from scipy.signal import lfilter
    y=lfilter([1-a],[1,-a],x); y=lfilter([1-a],[1,-a],y); return y
def hp(x,fc):
    return x-lp(x,fc)
def bp(x,lo,hi): return hp(lp(x,hi),lo)
def kick():
    n=int(0.45*SR); t=np.arange(n)/SR
    f=45+95*np.exp(-t/0.04); ph=2*np.pi*np.cumsum(f)/SR
    k=np.sin(ph)*env_exp(n,0.16)
    k+=0.25*bp(rng.normal(0,1,n),2000,6000)*env_exp(n,0.004)
    return np.tanh(1.6*k)*0.9
def clap():
    n=int(0.3*SR); x=rng.normal(0,1,n); e=np.zeros(n)
    for d in [0,0.011,0.022]: i=int(d*SR); e[i:]+=env_exp(n-i,0.012 if d<0.02 else 0.09)
    return bp(x,1000,4000)*e*0.22
def hat(open_=False):
    n=int((0.25 if open_ else 0.06)*SR); x=hp(rng.normal(0,1,n),7000)
    return x*env_exp(n,0.07 if open_ else 0.012)*0.07
def saw(f,n,det=0.0):
    t=np.arange(n)/SR; out=np.zeros(n)
    for dd in [-det,0,det]:
        out+=2*((t*f*(1+dd))%1)-1
    return out/3
def note(m): return 440*2**((m-69)/12)
KEYS={'red':dict(root=50,prog=[0,-4,-7,-2],minor=True,bright=1800),
      'pink':dict(root=53,prog=[0,-3,-8,-5],minor=False,bright=3200),
      'purple':dict(root=45,prog=[0,-4,-2,-5],minor=True,bright=2400)}
def chord(root,minor): return [root, root+(3 if minor else 4), root+7, root+12+(2 if not minor else 0)]
def music(col, end_t, total=30.0, bpm=120):
    k=KEYS[col]; N=int(total*SR); out=np.zeros(N+SR*2); bt=60/bpm
    def add(sig,t,g=1.0):
        i=int(t*SR); 
        if i>=len(out): return
        j=min(len(out),i+len(sig)); out[i:j]+=sig[:j-i]*g
    K,C=kick(),clap()
    nbeats=int(end_t/bt)
    for b in range(nbeats):
        t=b*bt
        add(K,t,1.0)
        if b%2==1: add(C,t,0.8)
        add(hat(),t+bt/2,0.9); add(hat(),t,0.45)
        if b%4==3: add(hat(True),t+bt/2,0.5)
    # bass & stabs per bar (4 beats)
    bars=int(np.ceil(end_t/(4*bt)))
    for bar in range(bars):
        r=k['root']+k['prog'][bar%4]
        t0=bar*4*bt
        for s in range(8):  # eighth-note bass, off-beat pump
            t=t0+s*bt/2
            if t>=end_t: break
            n=int(bt/2*SR*0.9); f=note(r-12)
            tt=np.arange(n)/SR
            sig=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt))*np.minimum(1,tt/0.005)*env_exp(n,0.18)
            add(sig,t,0.55 if s%2 else 0.35)
        # stabs on the "and" of 2 and 4
        for sb in [1.5,3.5]:
            t=t0+sb*bt
            if t>=end_t: break
            n=int(0.35*SR); sig=sum(saw(note(m),n,0.004) for m in chord(r,k['minor']))
            sig=lp(sig,k['bright'])*env_exp(n,0.12)*0.30
            add(sig,t)
    # pluck arpeggio, 16ths, gives melody
    arp=[0,2,1,3,2,1,3,2]
    for bar in range(bars):
        r=k['root']+k['prog'][bar%4]+12; ch=chord(r,k['minor'])
        for s16 in range(16):
            t=bar*4*bt+s16*bt/4
            if t>=end_t: break
            if s16%8 in (3,7) : continue
            m=ch[arp[s16%8]]; n=int(0.22*SR); tt=np.arange(n)/SR
            sig=(np.sin(2*np.pi*note(m)*tt)+0.35*np.sin(4*np.pi*note(m)*tt)+0.12*np.sin(6*np.pi*note(m)*tt))*env_exp(n,0.07)*np.minimum(1,tt/0.002)
            add(sig,t,0.10 if s16%4 else 0.14)
    # pad through everything, swells into end
    n=N; tt=np.arange(n)/SR; pad=np.zeros(n)
    for bar in range(int(total/(4*bt))+1):
        r=k['root']+k['prog'][bar%4] if bar*4*bt<end_t else k['root']
        a=int(bar*4*bt*SR); b=min(n,int((bar+1)*4*bt*SR))
        if a>=n: break
        seg=sum(saw(note(m),b-a,0.006) for m in chord(r,k['minor']))
        pad[a:b]=seg
    pad=lp(pad,1100)*0.16
    pad*=np.clip(0.55+0.45*((tt>end_t-0.1)),0,1)
    out[:N]+=pad
    # end: impact + gentle continuing pulse
    imp=np.sin(2*np.pi*np.cumsum(40+60*np.exp(-np.arange(int(2*SR))/SR/0.08))/SR)*env_exp(int(2*SR),0.6)
    add(np.tanh(2*imp)*0.9,end_t)
    for b in range(int((total-end_t)/bt)):
        t=end_t+b*bt
        add(K,t,0.35 if b>0 else 0); add(hat(),t+bt/2,0.5)
    out=out[:N]
    fade=np.ones(N); fl=int(1.2*SR); fade[-fl:]=np.linspace(1,0,fl)**2
    out*=fade
    # gentle stereo: duplicate with tiny delay on pad
    L=out; R=np.roll(out,int(0.004*SR))
    return np.stack([L,R],1)
def sfx(name):
    if name=='whoosh':
        n=int(0.5*SR); x=rng.normal(0,1,n); t=np.arange(n)/n
        e=np.sin(np.pi*t)**2*np.exp(-2*t)
        y=np.zeros(n)
        # sweeping bandpass via chunks
        for i in range(0,n,512):
            pass
        y=bp(x,600,5000)*e
        return y*0.5
    if name=='tick':
        n=int(0.04*SR); return bp(rng.normal(0,1,n),2500,9000)*env_exp(n,0.004)*0.6
    if name=='pop':
        n=int(0.12*SR); t=np.arange(n)/SR; f=500+900*np.exp(-t/0.02)
        return np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(n,0.03)*0.6
    if name=='shimmer':
        n=int(1.0*SR); t=np.arange(n)/SR; y=np.zeros(n)
        for i in range(14):
            f=note(84+[0,4,7,11,12,16,19][i%7]); st=int(i*0.045*SR)
            y[st:]+=np.sin(2*np.pi*f*t[:n-st])*env_exp(n-st,0.25)*0.12
        return y
    if name=='riser':
        n=int(1.4*SR); t=np.arange(n)/n; x=rng.normal(0,1,n)
        y=bp(x,1500,9000)*t**2.5*0.5
        f=200+800*t**2; y+=np.sin(2*np.pi*np.cumsum(f)/SR)*t**2*0.15
        return y
    if name=='hit':
        n=int(0.25*SR); return (bp(rng.normal(0,1,n),300,4000)*env_exp(n,0.03)*0.6 + np.sin(2*np.pi*80*np.arange(n)/SR)*env_exp(n,0.08)*0.6)
def write_wav(path,x):
    import soundfile as sf; sf.write(path,x.astype(np.float32),SR)
