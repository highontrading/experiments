import sys, json, os, subprocess, numpy as np
sys.path.insert(0,'/home/user/ads/src')
from render import *
from audio import *
ORDER={
'red':['heart-monitor','slit-scan','dimension-lines','pixel-sort','electric-arcs','wax-drip','crown-drop','datamosh-melt','rose-line','roulette','echo-type','vortex','outfit-callouts','hand-held-text','silk-flow','stitch-type','loupe','monogram-wall','opening-credits','dice-roll','deboss','colour-swatch','contour-map','puppet-strings'],
'pink':['star-filter','washi-tape','tally-marks','marble-statue','gold-signature','champagne','bobblehead','elastic-type','add-to-bag','cardboard-standee','reaction-bar','cast-shadow-type','compare-table','sticky-note','mind-map','floor-gloss','anagram','gum-pop','letter-tiles','daisy-chain','fingerprint','lookbook-number','slider-sticker','tilt-shift-miniature'],
'purple':['candlestick','viewfinder-rec','lower-third','tiny-me','cube-turn','grade-panel','match-cut','code-editor','flight-arcs','floor-type','type-wrap','tracking-expand','listening','word-morph','circle-type','channel-flip','stopwatch','order-tracker','triverse-grid','island-alert','spirograph','wayfinder','histogram','weight-shift'],
}
PFX={'red':'rd_','pink':'pk_','purple':'pu_'}
NAMED={'red':['Pixel','Electric','Wax','Crown'],'pink':['Marble','Gold','Champagne','Bobblehead'],'purple':['Tiny','Cube','Grade','Match']}
SPECIAL={'pu_island-alert':'none','pu_viewfinder-rec':'short'}
TOTAL=30.0; E_T=24.52; VO_OFF=0.15
AUD='/mnt/project-files/vibefx-showcase-30s/audio/'

def words(col):
    """return (audio array or None, word->time dict, comment_time)"""
    j=AUD+f'vo_{col}.json'
    if not os.path.exists(j): return None
    d=json.load(open(j)); al=d.get('alignment') or d.get('normalized_alignment')
    chars=al['characters']; st=al['character_start_times_seconds']; en=al['character_end_times_seconds']
    text=''.join(chars)
    def find(w,after=0):
        i=text.find(w,after); return i, st[i]
    res={}
    for w in NAMED[col]: res[w]=find(w)[1]
    ci=text.find('Comment'); res['Comment']=st[ci]
    # end of speech before Comment
    k=ci-1
    while k>0 and chars[k] in ' ,.': k-=1
    res['body_end']=en[k]; res['end']=en[-1]
    return res

def plan(col):
    ids=[PFX[col]+x for x in ORDER[col]]
    w=words(col)
    if w:
        anchors=[w[n]+VO_OFF-0.06 for n in NAMED[col]]
    else:
        anchors=[4.0,4.9,5.8,6.7]
    import math
    snap=lambda t: round(t*30)/30
    g=lambda t: 0.02+round((t-0.02)/0.25)*0.25
    gf=lambda t: 0.02+math.floor((t-0.02)/0.25)*0.25
    anchors=[gf(a) for a in anchors]
    nb=math.ceil(anchors[0]/1.15)
    na=24-nb-4
    named=ids[3:7]; others=ids[:3]+ids[7:]
    ids=others[:nb]+named+others[nb:]
    starts=[g(anchors[0]*i/nb) for i in range(nb)]+anchors
    a_last=anchors[-1]+1.0
    starts+=[g(a_last+i*(E_T-a_last)/na) for i in range(na)]
    starts=[snap(s) for s in starts]+[E_T]
    return ids,starts,w

def src_window(e,L):
    dur=e['t1']-e['t0']
    off=max(0,0.4*(dur-L))
    return e['t0']+off

def render_video(col,out):
    cat={e['id']:e for e in load()[col]}
    ids,starts,w=plan(col)
    n=len(ids)
    enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-',
        '-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart',out],stdin=subprocess.PIPE)
    fcount=0; last=None; posters=[]
    for i,eid in enumerate(ids):
        e=cat[eid]
        f0=int(round(starts[i]*30)); f1=int(round(starts[i+1]*30)); nf=f1-f0
        path=f"/mnt/project-files/{REEL[col]}/{e['reel']}.mp4"
        segL=e['t1']-e['t0']-0.04
        if nf/30<=segL: frames=read_seg(path,src_window(e,nf/30),nf)
        else:
            m=int(segL*30); src=read_seg(path,e['t0'],m)
            frames=src[np.minimum(m-1,(np.arange(nf)*m/nf).astype(int))]
        ov=header_overlay(col,i,n)
        mode=SPECIAL.get(eid,'full')
        for k,fr in enumerate(frames):
            a=fr.copy()
            if mode=='full': clean_header(a); a=comp(a,ov)
            elif mode=='short': clean_header(a,short=True); a=comp(a,ov)
            # subtle punch-in on each cut
            if k<4:
                s=1+0.025*(1-k/4)
                im=Image.fromarray(a).resize((int(W*s),int(H*s)),Image.BICUBIC)
                x=(im.width-W)//2; y=(im.height-H)//2; a=np.array(im.crop((x,y,x+W,y+H)))
            t=(f0+k)/30
            a=hook_frame(a,col,t)
            enc.stdin.write(a.tobytes()); fcount+=1; last=a
        posters.append(frames[len(frames)//2])
    bg=endcard_bg(last,col)
    # thumbs strip
    thumbs=[np.array(Image.fromarray(p).resize((150,267),Image.LANCZOS)) for p in posters]
    fe=int(TOTAL*30)-fcount
    for k in range(fe):
        t=k/30
        a=endcard_frame(bg,col,t,last)
        a=strip(a,thumbs,t)
        enc.stdin.write(a.tobytes())
    enc.stdin.close(); enc.wait()
    return ids,starts,w

def strip(a,thumbs,t):
    al=ease((t-0.6)/0.6)*0.55
    if al<=0: return a
    y=1380; gap=14; step=150+gap
    off=-(t*60)%(step*len(thumbs))
    out=a.astype(np.float32)
    for i in range(len(thumbs)*2):
        x=int(off+i*step)-step*len(thumbs)
        if x>W or x+150<0: continue
        th=thumbs[i%len(thumbs)]
        xa,xb=max(0,x),min(W,x+150)
        out[y:y+267,xa:xb]=out[y:y+267,xa:xb]*(1-al)+th[:,xa-x:xb-x]*al
    return out.astype(np.uint8)

if __name__=='__main__':
    col=sys.argv[1]; os.makedirs('out',exist_ok=True)
    ids,starts,w=render_video(col,f'out/{col}_v.mp4')
    json.dump({'ids':ids,'starts':starts,'words':w},open(f'out/{col}_plan.json','w'),indent=1)
    print(col,'done')
