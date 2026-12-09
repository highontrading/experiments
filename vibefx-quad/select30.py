import json,collections,random
c=json.load(open('lib_catalog.json')); sc={r[0]:r for r in json.load(open('scores.json'))}
N=19; plan={}
for bg in ['pink','dark','red','purple']:
    es=[e for e in c['effects'] if e.get('bg','dark')==bg and 'multi-bg' not in e.get('needs',[]) and e['id'] in sc and sc[e['id']][1]>=30]
    es.sort(key=lambda e:-(sc[e['id']][3]+8*sc[e['id']][2]+(0 if e['cat']!='camera' else -10)))
    pick=es[:4*N]
    R=random.Random(bg+'30'); R.shuffle(pick)
    panels=[pick[i*N:(i+1)*N] for i in range(4)]
    out=[]
    for p in panels:
        # reorder so consecutive cats differ
        rest=p[:]; seq=[rest.pop(0)]
        while rest:
            j=next((k for k,e in enumerate(rest) if e['cat']!=seq[-1]['cat']),0); seq.append(rest.pop(j))
        out.append([{'id':e['id'],'name':e['name'],'cat':e['cat']} for e in seq])
    plan[bg]=out
    print(bg,len(es),collections.Counter(e['cat'] for e in pick))
json.dump(plan,open('plan30.json','w'),indent=1)
ids=[e['id'] for bg in plan for p in plan[bg] for e in p]; print(len(ids),len(set(ids)))
