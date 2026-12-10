# Compress the real tracker week (5-min) into data.js for the stage.
import json, math
d = json.load(open('assets/tracker_data.json'))[0]
T = {t['name']: t for t in d}
def arr(name): return [v if v is not None else None for v in T[name]['y']]
x = T['Thermal Generation']['x']
keys = {'thermal':'Thermal Generation','hydro':'Hydro Generation','gas':'Gas Generation',
        'nuclear':'Nuclear Generation','re':'Renewable Generation',
        'g':'gCO<sub>2</sub>/kWh','tons':'Tons CO<sub>2</sub> Per 5 Mins','total':'Total Generation NLDC Grid Level'}
A = {k: arr(v) for k, v in keys.items()}
def fill(a):
    out, last = [], None
    for v in a:
        if v is None or (isinstance(v,float) and math.isnan(v)): v = last
        out.append(v); last = v
    first = next(v for v in out if v is not None)
    return [first if v is None else v for v in out]
A = {k: fill(v) for k, v in A.items()}
step = 3  # 15-minute resolution for drawing
W = {k: [round(v, 1) for v in A[k][::step]] for k in A}
W['x'] = x[::step]
# Monday 7 Dec: renewable share by 5 minutes
day = [i for i, s in enumerate(x) if s.startswith('2026-12-07')]
share = [round(100 * A['re'][i] / A['total'][i], 2) for i in day]
W['day_share'] = share
W['day_x'] = [x[i][11:16] for i in day]
open('data.js', 'w').write('window.TRACKER = ' + json.dumps(W) + ';\n')
print(len(W['x']), 'pts; day share max', max(share), 'at', W['day_x'][share.index(max(share))],
      '; 18:00 share', share[W['day_x'].index('18:00')], '; g range', min(A['g']), max(A['g']))
