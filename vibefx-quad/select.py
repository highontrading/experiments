import json,collections,random
c=json.load(open('lib_catalog.json')); sc={r[0]:r for r in json.load(open('scores.json'))}
plan={}
for bg in ['pink','dark','red','purple']:
    es=[e for e in c['effects'] if e.get('bg','dark')==bg and e['cat']!='camera' and 'multi-bg' not in e.get('needs',[]) and e['id'] in sc]
    es.sort(key=lambda e:-(sc[e['id']][3]+8*sc[e['id']][2]))
    pick=[];cnt=collections.Counter()
    for e in es:
        if cnt[e['cat']]<6: pick.append(e);cnt[e['cat']]+=1
        if len(pick)==30: break
    # deal: round robin by category so each panel gets distinct cats
    bycat=collections.defaultdict(list)
    for e in pick: bycat[e['cat']].append(e)
    order=[]
    while any(bycat.values()):
        for k in sorted(bycat,key=lambda k:-len(bycat[k])):
            if bycat[k]: order.append(bycat[k].pop(0))
    panels=[[] for _ in range(10)]
    for i,e in enumerate(order): panels[i%10].append(e)
    random.Random(bg).shuffle(panels)
    plan[bg]=[[{'id':e['id'],'name':e['name'],'cat':e['cat'],'sfx':e.get('sfx',[])} for e in p] for p in panels]
    print(bg,cnt, [[e['cat'][:2] for e in p] for p in panels])
json.dump(plan,open('plan.json','w'),indent=1)
# optimize: swap to reduce dup cats in panels
for bg in plan:
    P=plan[bg]; R=random.Random(1)
    def cost(P): return sum(3-len({e['cat'] for e in p}) for p in P)
    for _ in range(20000):
        a,b=R.randrange(10),R.randrange(10); i,j=R.randrange(3),R.randrange(3)
        c0=cost(P); P[a][i],P[b][j]=P[b][j],P[a][i]
        if cost(P)>c0: P[a][i],P[b][j]=P[b][j],P[a][i]
    print(bg,cost(P),[[e['cat'][:2] for e in p] for p in P])
json.dump(plan,open('plan.json','w'),indent=1)
