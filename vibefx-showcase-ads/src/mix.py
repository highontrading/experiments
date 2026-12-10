import sys, json, os, subprocess, numpy as np
sys.path.insert(0,'/home/user/ads/src')
from audio import *
from build import E_T, TOTAL, VO_OFF, AUD
import soundfile as sf
def db(x): return 10**(x/20)
def load_mp3(p):
    raw=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).astype(np.float64)
def mix(col):
    pl=json.load(open(f'out/{col}_plan.json'))
    N=int(TOTAL*SR)
    mpath=AUD+f'music_{col}.mp3'
    if os.path.exists(mpath):
        m=load_mp3(mpath); m=m[int((0.25 if col=='pink' else 0)*SR):][:N]; m=np.pad(m,((0,N-len(m)),(0,0)))
        fl=int(1.0*SR); m[-fl:]*=np.linspace(1,0,fl)[:,None]**2
    else:
        m=music(col,E_T,TOTAL)
    m=m/ (np.sqrt(np.mean(m**2))+1e-9)*db(-20)
    vo=np.zeros((N,2)); duck=np.zeros(N)
    w=pl['words']
    if w and os.path.exists(AUD+f'vo_{col}.mp3'):
        v=load_mp3(AUD+f'vo_{col}.mp3')
        v=v/(np.sqrt(np.mean(v[np.abs(v).max(1)>0.01]**2))+1e-9)*db(-16)
        cut=int((w['Comment']-0.06)*SR)
        body=v[:cut]; cta=v[cut:]
        def place(sig,t):
            i=int(t*SR); j=min(N,i+len(sig)); vo[i:j]+=sig[:j-i]
        place(body,VO_OFF); place(cta,E_T+0.35)
    # duck envelope from VO activity
    act=np.abs(vo).max(1)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    act=uniform_filter1d(maximum_filter1d((act>0.003).astype(float),int(0.25*SR)),int(0.12*SR))
    m*= (1-act*(1-db(-7)))[:,None]
    sf_=np.zeros((N,2))
    def add(sig,t,g):
        i=int(t*SR); 
        if i<0 or i>=N: return
        j=min(N,i+len(sig)); s=sig[:j-i]*db(g)
        sf_[i:j,0]+=s; sf_[i:j,1]+=s
    S={}
    for n in ['whoosh1','whoosh2','riser','impact','tick','shimmer','pop','glitch']:
        S[n]=load_mp3(AUD+f'sfx_{n}.mp3').mean(1); S[n]/=np.abs(S[n]).max()+1e-9
    for k,s in enumerate(pl['starts'][1:-1]):
        add(S['whoosh1' if k%2 else 'whoosh2'],s-0.12,-30+((k*7)%5)-2)
    add(S['riser'][-int(1.5*SR):],E_T-1.5,-24)
    add(S['impact'],E_T,-17)
    for i in range(6): add(S['tick'],E_T+1.25+0.09*i,-26)
    add(S['pop'],E_T+1.25+0.09*6+0.25,-22)
    add(S['pop'],E_T+2.05,-24); add(S['pop'],E_T+2.35,-20)
    add(S['shimmer'],E_T+2.55,-24)
    add(S['tick'],E_T+3.1,-22)
    out=m+vo+sf_
    sf.write(f'out/{col}_mix.wav',out.astype(np.float32),SR)
    # loudness: 2-pass loudnorm to -14 LUFS, -1 dBTP
    r=subprocess.run(['ffmpeg','-hide_banner','-i',f'out/{col}_mix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
    j=json.loads(r[r.rfind('{'):r.rfind('}')+1])
    af=f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'out/{col}_mix.wav','-af',af,'-ar','48000',f'out/{col}_master.wav'],check=True)
if __name__=='__main__':
    mix(sys.argv[1])
