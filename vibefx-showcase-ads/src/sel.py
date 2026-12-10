import json,re
P={'red':'vibefx-red','pink':'vibefx-pink','purple':'purple'}
REEL={'red':'vibefx-red/reels-full','pink':'vibefx-pink/reels-full','purple':'purple/reels'}
def load():
    man=open('/mnt/project-files/vibefx-quad-30s/MANIFEST.md').read()
    used=set()
    for line in man.splitlines():
        m=re.match(r'- (Blush pink|Dark studio|Rouge red|Violet) \([^)]*\): (.*)',line)
        if m: used|={x.strip() for x in m.group(2).split(',')}
    out={}
    for col,p in P.items():
        c=json.load(open(f'/mnt/project-files/{p}/batch-01/catalog.json'))
        out[col]=[e for e in c['effects'] if e['name'] not in used]
    return out
