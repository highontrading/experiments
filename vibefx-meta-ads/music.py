import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; BPM=120; beat=60/BPM; L=float(sys.argv[1]); out=sys.argv[2]; seed=int(sys.argv[3]) if len(sys.argv)>3 else 0
N=int(SR*(L+2)); rng=np.random.default_rng(seed)
mixL=np.zeros(N); mixR=np.zeros(N)
def add(sig,t,g=1.0,pan=0.0):
    i=int(t*SR)
    if i>=N: return
    j=min(N,i+len(sig)); s=sig[:j-i]*g
    mixL[i:j]+=s*np.sqrt((1-pan)/2)*1.414; mixR[i:j]+=s*np.sqrt((1+pan)/2)*1.414
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b): return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def mtof(m): return 440*2**((m-69)/12)
t1=np.arange(int(.45*SR))/SR
kick=np.sin(2*np.pi*np.cumsum(45+120*np.exp(-t1*30))/SR)*np.exp(-t1*7); kick+=0.3*np.exp(-t1*300)*rng.standard_normal(len(t1))*0.3
kick=np.tanh(kick*1.6)
tc=np.arange(int(.3*SR))/SR; clap=bp(rng.standard_normal(len(tc)),900,4000)*(np.exp(-tc*28)+0.4*np.exp(-np.maximum(tc-0.012,0)*30)*(tc>0.012))
th=np.arange(int(.06*SR))/SR; hat=hp(rng.standard_normal(len(th)),7000)*np.exp(-th*70)
to=np.arange(int(.25*SR))/SR; ohat=hp(rng.standard_normal(len(to)),6500)*np.exp(-to*14)
# chords F minor: Fm Db Ab Eb
prog=[[53,56,60,65],[49,53,56,61],[56,60,63,68],[51,55,58,63]]
bassn=[41,37,44,39]
bar=4*beat; nb=int(L/bar)+2
# sidechain envelope
sc=np.ones(N); tt=np.arange(int(beat*SR))/SR; duck=1-0.75*np.exp(-tt*9)
def saw(f,n,det=0):
    t=np.arange(n)/SR; ph=(f*(1+det))*t; return 2*(ph-np.floor(ph+0.5))
for b in range(nb):
    t0=b*bar; ch=prog[b%4]; n=int(bar*SR)
    pad=np.zeros(n)
    for m in ch:
        for d in (-0.004,0,0.005): pad+=saw(mtof(m),n,d)
    env=np.minimum(1,np.arange(n)/(0.08*SR))*np.minimum(1,(n-np.arange(n))/(0.05*SR))
    cut=900 if b<2 else 1600+600*np.sin(b)
    pad=lp(pad,cut,2)*env*0.05
    add(pad,t0,1,-0.3); add(np.roll(pad,300),t0,1,0.3)
    # sub bass offbeat pulses
    for k in range(8):
        tb=t0+k*beat/2
        if b>=2 and k%2==1:
            nn=int(beat/2*SR*0.9); tq=np.arange(nn)/SR
            bs=np.sin(2*np.pi*mtof(bassn[b%4])*tq)+0.3*np.sin(4*np.pi*mtof(bassn[b%4])*tq)
            add(np.tanh(bs*1.5)*np.exp(-tq*3)*0.32,tb)
    # pluck arp
    if b>=1:
        for k in range(8):
            m=ch[[0,2,1,3,2,1,3,2][k]]+12; nn=int(0.4*SR); tq=np.arange(nn)/SR
            pl=lp(saw(mtof(m),nn),2500)*np.exp(-tq*9)*0.06
            add(pl,t0+k*beat/2,1,[-0.5,0.5][k%2])
    for k in range(4):
        tk=t0+k*beat
        if b>=2:
            add(kick,tk,0.9); i=min(int(tk*SR),N); j=min(N,i+len(duck)); sc[i:j]=np.minimum(sc[i:j],duck[:j-i])
        if b>=2 and k in (1,3): add(clap,tk,0.35)
        if b>=1: add(hat,tk+beat/2,0.22,0.3); add(hat,tk+beat*0.75,0.10,-0.3)
        if b>=4 and k==3: add(ohat,tk+beat/2,0.12)
# riser into bar 2
nr=int(bar*SR); tr=np.arange(nr)/SR
riser=bp(rng.standard_normal(nr),2000,8000)*(tr/tr[-1])**2*0.15
add(riser,bar*1)
# apply sidechain to everything except kick: approximate by ducking whole mix lightly then re-adding? simple: duck mix
mixL*=0.55+0.45*sc; mixR*=0.55+0.45*sc
# reverb-ish
ir=np.exp(-np.arange(int(1.2*SR))/SR*4)*rng.standard_normal(int(1.2*SR))*0.02
mixL+=fftconvolve(mixL,ir)[:N]*0.5; mixR+=fftconvolve(mixR,ir[::-1])[:N]*0.5
x=np.stack([mixL,mixR],1)[:int(L*SR)]
fo=int(2.5*SR); x[-fo:]*=np.linspace(1,0,fo)[:,None]
x=x/np.max(np.abs(x))*0.9
wavfile.write(out,SR,(x*32767).astype(np.int16))
