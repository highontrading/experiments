import json, os, sys, re
sys.path.insert(0, os.path.dirname(__file__))
from ads import ADS
FR='/tmp/ad/fr'; VO='/mnt/project-files/vibefx-ads/vo'
NAMES=json.load(open('/tmp/ad/names.json'))
def nframes(c): return len(os.listdir(f'{FR}/{c}'))

def vo_info(ad, i, text):
    """returns (duration, chars, starts) from ElevenLabs alignment if present, else estimate."""
    p=f'{VO}/{ad}/{i:02d}.json'
    if os.path.exists(p):
        a=json.load(open(p)); return a['dur'], a['chars'], a['starts'], True
    words=len(text.split()); dur=words/2.75+0.15
    n=len(text); return dur, list(text), [dur*k/n for k in range(n)], False

def build(ad):
    A=ADS[ad]; t=0.3; beats=[]; scenes=[]; cues=[]; vo=[]
    for i,b in enumerate(A['beats']):
        dur,chars,starts,real=vo_info(ad,i,b['vo'])
        txt=''.join(chars)
        def wt(word, _t=t, _txt=txt, _st=starts):
            k=_txt.lower().find(word.lower());
            return _t + (_st[k] if k>=0 else 0)
        bd=max(b.get('minDur',0), dur+0.32)+b.get('hold',0)
        beats.append(dict(t0=t,t1=t+bd,h=b['h'],chip=b.get('chip',''),vo=b['vo']))
        vo.append(dict(i=i,t=t,dur=dur,real=real))
        if b.get('same') and scenes:
            S=scenes[-1]; S['t1']=t+bd; S['marks'].append(t); S.update({k:v for k,v in b['s'].items() if k!='clips'})
            if 'clips' in b['s']: S.setdefault('seq',[]).append((t,b['s']['clips'][0]))
            if b['s'].get('strike'): S['strikeAt']=t+0.1
            if b['s'].get('count'): S['countAt']=t+0.2; S['countEnd']=wt('effects') if 'effects' in txt else t+bd-0.6
        else:
            S=dict(b['s']); S['t0']=t; S['t1']=t+bd; S['marks']=[t]
            ty=S['type']
            if ty=='hero':
                cl=S['clips']
                if S.get('fast'):
                    step=0.7; S['seq']=[(t+k*step, cl[k%len(cl)]) for k in range(int(bd/step)+1)]
                elif len(cl)==4 and 'Liquid chrome' in b['vo']:
                    S['seq']=[(t,cl[0])]+[(wt(w)-0.05,c) for w,c in zip(['thermal','low poly','stained'],cl[1:])]
                else:
                    S['seq']=[(t+k*bd/len(cl), c) for k,c in enumerate(cl)]
            if ty=='folder' and S.get('count'): S['countAt']=t+0.6; S['countEnd']=wt('effects')
            if ty=='steps': S['ticks']=[wt(w) for w in ['Download','pick','drop','export']]
            if ty=='library':
                S['typeAt']=wt('search') if 'search' in txt else wt('Pick'); S['pickAt']=wt('swap') if 'swap' in txt else wt('drop')
                S['exportAt']=wt('export')
            if ty=='dm': S['typeAt']=wt('Comment'); S['sendAt']=wt('or tap'); S['dmAt']=wt('lands')
            if ty=='install': S['dlAt']=wt('Download'); S['openAt']=wt('open'); S['doneAt']=wt('whole')
            if ty=='end': S['typeAt']=t+0.5; S['sendAt']=wt('send'); S['linkAt']=wt('tap')
            if ty=='timer': S['cutAt']=t+bd*0.45
            if ty=='compare': S['wipeAt']=t+0.3
            scenes.append(S)
        t+=bd
    total=t+0.2
    # SFX cues  (name, time, gain dB)
    for k,S in enumerate(scenes):
        ty=S['type']; t0=S['t0']
        if k>0: cues.append(('whoosh',t0-0.12,-14))
        if ty=='slop':
            for j in range(len(S['clips'])): cues.append(('pop',t0+0.1+j*0.09,-20))
            if 'strikeAt' in S:
                cues.append(('glitch',S['strikeAt'],-16))
        if ty=='hero':
            for j,(ts,c) in enumerate(S['seq']):
                if j>0 and ts<S['t1']-0.2: cues.append(('swish' if not S.get('fast') else 'transition-hit',ts-0.04,-15 if not S.get('fast') else -17))
        if ty=='folder':
            cues.append(('swoosh-up',t0+0.35,-14))
            if 'countAt' in S: cues.append(('riser',S['countAt'],-18)); cues.append(('impact',S['countEnd'],-12))
        if ty=='steps':
            for x in S['ticks']: cues.append(('toggle',x,-14))
        if ty=='timer': cues.append(('tick-tock',t0+0.2,-18)); cues.append(('record-stop',S['cutAt'],-14)); cues.append(('ding',S['cutAt']+0.25,-16))
        if ty=='compare': cues.append(('swipe',S['wipeAt'],-14))
        if ty=='fan': cues.append(('whoosh-fast',t0+0.1,-15)); [cues.append(('tap',t0+0.6+j*0.12,-20)) for j in range(5)]
        if ty=='wall': cues.append(('whoosh-long',t0,-15))
        if ty=='scenes':
            for j in range(6): cues.append(('pop',t0+0.15+j*0.1,-18))
        if ty=='library': cues.append(('typing',S['typeAt'],-18)); cues.append(('mouse-click',S['pickAt'],-12)); cues.append(('zoom',S['pickAt']+0.1,-16)); cues.append(('success',S['exportAt']+0.2,-16))
        if ty=='dm': cues.append(('typing',S['typeAt'],-18)); cues.append(('message-sent',S['sendAt'],-14)); cues.append(('notification',S['dmAt'],-14))
        if ty=='install': cues.append(('mouse-click',S['dlAt'],-13)); cues.append(('riser',S['dlAt']+0.1,-20)); cues.append(('paper',S['openAt'],-14)); cues.append(('success',S['doneAt'],-15))
        if ty=='end': cues.append(('transition-hit',t0,-12)); cues.append(('typing',S['typeAt'],-18)); cues.append(('message-sent',S['sendAt'],-13)); cues.append(('sparkle',S['linkAt'],-16))
    clips=set()
    for S in scenes:
        for key in ('clips','grid'):
            clips.update(S.get(key,[]))
        for _,c in S.get('seq',[]): clips.add(c)
        if 'clip' in S: clips.add(S['clip'])
        if 'pick' in S: clips.add(S['pick'])
        for c,_ in S.get('tiles',[]): clips.add(c)
    clips.update(['rd_foil-emboss','pu_lock-screen','pu_candlestick','rd_liquid-chrome','rd_gilded-frame','pu_tracking-expand','pk_peony-bloom','rd_glass-shatter','pu_kaleidoscope'])
    meta={c:dict(n=nframes(c),name=NAMES.get(c,[c])[0],cat=NAMES.get(c,[0,''])[1]) for c in clips}
    return dict(ad=ad,bg=A['bg'],total=total,beats=beats,scenes=scenes,cues=cues,vo=vo,clips=meta)

if __name__=='__main__':
    os.makedirs('/tmp/ad/tl',exist_ok=True)
    for ad in ADS:
        T=build(ad); json.dump(T,open(f'/tmp/ad/tl/{ad}.json','w'),indent=1)
        print(ad, round(T['total'],1),'s', len(T['scenes']),'scenes', 'realVO' if all(v['real'] for v in T['vo']) else 'estVO')
