import json, sys, subprocess, numpy as np, os
SR=44100
SFX=[p for p in __import__('glob').glob('/root/.claude/plugins/synced/*/vibe-editor/skills/edit/library/sfx')][0]
VO='/mnt/project-files/vibefx-ads/vo'
def load(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True); return np.frombuffer(r.stdout,np.float32).reshape(-1,2).copy()
def db(x): return 10**(x/20)
tl=json.load(open(sys.argv[1])); out=sys.argv[2]; N=int((tl['total']+0.5)*SR)
vo=np.zeros((N,2),np.float32); fx=np.zeros((N,2),np.float32)
def place(buf,x,t,g):
    i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x)); buf[i:j]+=x[:j-i]*g
for v in tl['vo']:
    p=f"{VO}/{tl['ad']}/{v['i']:02d}.mp3"
    if os.path.exists(p): place(vo,load(p),v['t'],1.0)
for name,t,g in tl['cues']:
    place(fx,load(f'{SFX}/{name}.wav'),t,db(g+4))
subprocess.run(['python3','/tmp/ad/music.py',str(tl['total']+0.5),'/tmp/ad/audio/m_'+tl['ad']+'.wav',str(hash(tl['ad'])%100)],check=True)
mu=load('/tmp/ad/audio/m_'+tl['ad']+'.wav')[:N]; mu=np.pad(mu,((0,N-len(mu)),(0,0)))
# duck music under VO
env=np.sqrt(np.convolve((vo**2).mean(1),np.ones(2205)/2205,'same'))
act=(env>0.01).astype(np.float32); k=int(.25*SR); sm=np.convolve(act,np.ones(k)/k,'same')
duck=db(-15)*(1-sm*0.55)  # music ~-15dB, ducks further under voice
mix=vo*1.0+fx*0.6+mu*duck[:,None]
mix[-int(.6*SR):]*=np.linspace(1,0,int(.6*SR))[:,None]
raw='/tmp/ad/audio/'+tl['ad']+'_raw.wav'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',raw],input=mix.astype(np.float32).tobytes(),check=True)
# two-pass loudnorm to Instagram loudness
r=subprocess.run(['ffmpeg','-i',raw,'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr
m=json.loads(r[r.rfind('{'):r.rfind('}')+1])
af=f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000"
subprocess.run(['ffmpeg','-v','error','-y','-i',raw,'-af',af,'-ar','48000',out],check=True); print('mixed',out)
