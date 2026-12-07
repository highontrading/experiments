# Output timeline @30fps. Song offset: out t=0 -> song 11.331s ; drop at out 7.5 (song 18.831), 128 BPM
FPS=30
BAR=1.875; DROP=7.5
SONG_START=11.331
TOTAL=39.375
def bar(k): return DROP+BAR*k
H=[0,0.703,1.406]   # kick hits inside a bar (3+3+2 pattern)
# exposure gamma per clip (on top of base grade)
GAM={'DJI_0293':1.0,'DJI_0294':1.0,'DJI_0295':1.12,'DJI_0296':1.15,'DJI_0297':1.15,'DJI_0298':1.15,
     'DJI_0299':1.15,'DJI_0300':1.15,'DJI_0301':1.18,'DJI_0302':1.32,'DJI_0303':1.55}
# segment: (start_out, src, src_in, speed, z0, z1, cx, cy, punch, rgb, shake)
#  zoom goes z0->z1 linearly over the segment; punch = extra zoom that decays at segment start
S=[]
def seg(t,src,sin,speed=1.0,z0=1.0,z1=1.0,cx=.5,cy=.5,punch=0.0,rgb=False,shake=0.0):
    S.append(dict(t=t,src=src,sin=sin,speed=speed,z0=z0,z1=z1,cx=cx,cy=cy,punch=punch,rgb=rgb,shake=shake))
# ---- INTRO (letterboxed, cinematic) ----
seg(0.000,'DJI_0294',0.0, 1.0, 1.00,1.10)
seg(3.750,'DJI_0303',1.0, 1.0, 1.15,1.02, .5,.45)
seg(5.625,'DJI_0296',3.0, 1.5, 1.05,1.20)
seg(6.5625,'DJI_0295',9.0,1.5, 1.30,1.45,.35,.6, rgb=True)
seg(7.031,'DJI_0293',0.0, 1.0, 1.10,1.90,.40,.62, rgb=True)
seg(7.17,'BLACK',0)
# ---- DROP ----
b=bar(0); seg(b,'DJI_0293',0.5,1.0,1.00,1.08,.42,.58,punch=0.45,rgb=True,shake=1.0)
b=bar(1); seg(b,'DJI_0293',5.3,1.0,1.70,1.80,.40,.60,punch=0.15,rgb=True)
b=bar(2); seg(b+H[0],'DJI_0294',22.0,1.3,1.25,1.35,.55,.55,punch=0.18,rgb=True)
seg(b+H[1],'DJI_0295',12.0,1.3,1.20,1.30,.40,.62,punch=0.18,rgb=True)
seg(b+H[2],'DJI_0300',16.5,1.3,1.20,1.30,.45,.65,punch=0.18,rgb=True)
b=bar(3); seg(b,'DJI_0293',28.6,1.0,1.05,1.12,.55,.62,punch=0.2,rgb=True)
b=bar(4); seg(b,'DJI_0302',6.394,1.0,1.10,1.00,.45,.5,punch=0.25,rgb=True,shake=0.6)   # flare launch on 3rd hit
b=bar(6); seg(b,'DJI_0303',26.3,1.0,1.45,1.35,.52,.66,punch=0.2,rgb=True)            # sparks
b=bar(7); seg(b+H[0],'DJI_0296',8.0,1.4,1.55,1.65,.35,.55,punch=0.18,rgb=True)
seg(b+H[1],'DJI_0294',52.0,1.4,1.35,1.45,.45,.72,punch=0.18,rgb=True)
seg(b+H[2],'DJI_0301',5.0,1.4,1.50,1.60,.40,.62,punch=0.18,rgb=True)
b=bar(8); seg(b,'DJI_0294',3.5,1.6,1.00,1.12,.5,.6,punch=0.3,rgb=True,shake=0.5)    # temple / Om
b=bar(9); seg(b,'DJI_0300',13.5,1.3,1.15,1.25,.5,.7,punch=0.15,rgb=True)
b=bar(10);seg(b,'DJI_0295',8.5,1.0,1.45,1.55,.30,.62,punch=0.2,rgb=True)            # performer dancing
b=bar(11);seg(b+H[0],'DJI_0293',2.0,1.2,1.90,2.00,.40,.62,punch=0.18,rgb=True)
seg(b+H[1],'DJI_0302',1.2,1.2,1.45,1.55,.45,.62,punch=0.18,rgb=True)
seg(b+H[2],'DJI_0294',56.0,1.2,1.40,1.50,.45,.72,punch=0.18,rgb=True)
b=bar(12);seg(b,'DJI_0302',10.2,1.4,1.05,1.15,.5,.6,punch=0.3,rgb=True,shake=0.6)    # smoke dive
b=bar(13);seg(b,'DJI_0293',29.4,1.0,1.05,1.10,.5,.6,punch=0.15,rgb=True)            # crew pass
b=bar(14);seg(b,'DJI_0293',31.3,1.7,1.00,1.15,.5,.55,punch=0.3,rgb=True)            # fly-off reveal
seg(bar(16),'DJI_0303',37.0,1.0,1.10,1.00,.5,.5)                                     # outro
for i,s in enumerate(S):
    s['end']= S[i+1]['t'] if i+1<len(S) else TOTAL
    s['f0']=round(s['t']*FPS); s['f1']=round(s['end']*FPS); s['n']=s['f1']-s['f0']
