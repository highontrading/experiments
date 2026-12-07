# v2: beat-driven cut. Out t=0 -> song ~11.3s, drop at out 7.5s, 128 BPM.
FPS=30; BEAT=0.46875; BAR=4*BEAT; DROP=7.5; TOTAL=39.375
def bar(k): return DROP+BAR*k
H=[0,0.703,1.406]
GAM={'DJI_0293':1.0,'DJI_0294':1.0,'DJI_0295':1.12,'DJI_0296':1.15,'DJI_0297':1.15,'DJI_0298':1.15,
     'DJI_0299':1.15,'DJI_0300':1.15,'DJI_0301':1.18,'DJI_0302':1.32,'DJI_0303':1.55}
S=[]; _t=[0.0]
def seg(beats,src,sin,speed=1.0,z0=1.0,z1=1.0,cx=.5,cy=.5,punch=0.18,rgb=True,shake=0.0,dur=None):
    t=_t[0]; d=dur if dur is not None else beats*BEAT
    S.append(dict(t=t,src=src,sin=sin,speed=speed,z0=z0,z1=z1,cx=cx,cy=cy,punch=punch,rgb=rgb,shake=shake))
    _t[0]=t+d
# ---- INTRO: cut every 2 beats, cinematic ----
seg(4,'DJI_0294',0.0, 1.0,1.00,1.10,punch=0,rgb=False)
seg(2,'DJI_0303',1.0, 1.0,1.15,1.05,.5,.45,punch=0.05,rgb=False)
seg(2,'DJI_0296',3.0, 1.2,1.10,1.25,.4,.6,punch=0.05,rgb=False)
seg(2,'DJI_0298',0.0, 1.2,1.25,1.35,.4,.6,punch=0.05,rgb=False)
seg(2,'DJI_0299',2.0, 1.2,1.30,1.40,.35,.65,punch=0.05,rgb=False)
seg(1,'DJI_0295',9.0, 1.5,1.30,1.45,.35,.6)
seg(1,'DJI_0300',4.0, 1.5,1.35,1.50,.40,.6)
seg(0,'DJI_0293',0.0, 1.0,1.10,2.00,.40,.62,dur=7.17-_t[0])     # riser zoom-in
seg(0,'BLACK',0,dur=DROP-7.17)
# ---- DROP: 64 beats ----
seg(2,'DJI_0293',0.5, 1.0,1.00,1.08,.42,.58,punch=0.5,shake=1.0)   # slam
seg(2,'DJI_0293',5.3, 1.0,1.70,1.80,.40,.60)
seg(2,'DJI_0294',22.0,1.3,1.25,1.35,.55,.55)
seg(2,'DJI_0295',12.0,1.3,1.20,1.30,.40,.62)
seg(1,'DJI_0300',16.5,1.4,1.25,1.35,.45,.65)
seg(1,'DJI_0299',8.0, 1.4,1.40,1.50,.40,.72)
seg(1,'DJI_0294',30.0,1.4,1.60,1.70,.45,.55)
seg(1,'DJI_0293',10.0,1.4,1.80,1.90,.36,.60)
seg(4,'DJI_0293',28.6,1.0,1.05,1.12,.55,.62,punch=0.3)              # crew walking
seg(2,'DJI_0302',1.0, 1.2,1.40,1.50,.45,.65)
seg(1,'DJI_0298',9.0, 1.4,1.40,1.50,.40,.62)
seg(1,'DJI_0300',10.0,1.4,1.40,1.50,.40,.62)
seg(4,'DJI_0302',6.86,1.0,1.10,1.00,.45,.5,punch=0.3,shake=0.6)     # flare launches on beat 3
seg(2,'DJI_0302',9.6, 1.3,1.20,1.30,.42,.6)
seg(2,'DJI_0303',26.6,1.0,1.45,1.40,.52,.66)                         # sparks
seg(1,'DJI_0303',28.5,1.3,1.50,1.60,.45,.66)
seg(1,'DJI_0296',8.0, 1.4,1.55,1.65,.35,.55)
seg(1,'DJI_0294',52.0,1.4,1.35,1.45,.45,.72)
seg(1,'DJI_0301',5.0, 1.4,1.50,1.60,.40,.62)
seg(4,'DJI_0294',3.5, 1.6,1.00,1.12,.5,.6,punch=0.35,shake=0.5)    # temple / Om
seg(2,'DJI_0294',40.0,1.5,1.55,1.65,.45,.55)
seg(2,'DJI_0300',13.5,1.3,1.15,1.25,.5,.7)
seg(2,'DJI_0295',8.5, 1.0,1.45,1.55,.30,.62)                         # performer
seg(2,'DJI_0293',16.0,1.0,1.60,1.70,.40,.60)
seg(1,'DJI_0293',2.0, 1.3,1.90,2.00,.40,.62)
seg(1,'DJI_0302',1.2, 1.3,1.45,1.55,.45,.62)
seg(1,'DJI_0294',56.0,1.3,1.40,1.50,.45,.72)
seg(1,'DJI_0299',9.5, 1.3,1.40,1.50,.40,.72)
seg(2,'DJI_0302',10.2,1.4,1.05,1.15,.5,.6,punch=0.3,shake=0.6)     # smoke dive
seg(1,'DJI_0300',18.0,1.4,1.40,1.50,.42,.62)
seg(1,'DJI_0295',14.0,1.4,1.40,1.50,.40,.62)
seg(1,'DJI_0293',22.0,1.4,1.80,1.90,.36,.62)
seg(1,'DJI_0297',6.0, 1.4,1.50,1.60,.35,.62)
seg(4,'DJI_0293',29.4,1.0,1.05,1.10,.5,.6,punch=0.3)               # crew pass
seg(6,'DJI_0293',31.3,1.7,1.00,1.15,.5,.55,punch=0.35)              # fly-off reveal
seg(4,'DJI_0303',37.0,1.0,1.10,1.00,.5,.5,punch=0,rgb=False)        # outro
for i,s in enumerate(S):
    s['end']= S[i+1]['t'] if i+1<len(S) else TOTAL
    s['f0']=round(s['t']*FPS); s['f1']=round(s['end']*FPS); s['n']=s['f1']-s['f0']
    # strong kicks (beats 1&3) inside the shot, as local frame numbers, for zoom bumps
    ks=[]; k=DROP+2*BEAT*max(0,int((s['t']-DROP)/(2*BEAT)))
    while k<s['end']-0.05:
        if k>s['t']+0.05 and k>=DROP: ks.append(round((k-s['t'])*FPS))
        k+=2*BEAT
    s['kicks']=ks
