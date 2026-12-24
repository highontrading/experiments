# Reads the MakeHuman data (CC0) in the ara3d-data npm package and shapes bodies from it.
import gzip, json, struct, os, numpy as np
A = os.environ.get('MH_DATA', 'ara3d-data/assets') + '/'
T = dict(Float32Array='<f4', Uint32Array='<u4', Uint16Array='<u2', Int16Array='<i2', Uint8Array='u1', Int8Array='i1', Int32Array='<i4')
def pack(f):
    b = gzip.decompress(open(A + f, 'rb').read()); assert b[:4] == b'MHP1'; n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
META, BASE = pack('base.pack'); _tm, _t = pack('targets.pack')
_xyz = [(_t[c + 'lo'].astype('u2') | (_t[c + 'hi'].astype('u2') << 8)).astype('i2').astype('i4') for c in 'xyz']
def target(name):  # positions are stored as differences from the vertex before
    if name in _tm['targets']: s, n, k = _tm['targets'][name]; idx = _t['idx'][s:s + n]; d = [c[s:s + n] for c in _xyz]
    else:
        m, r = pack('web/targets/' + name.replace('/', '_') + '.pack'); s, n, k = next(iter(m['targets'].values())); idx = r['idx']; d = [(r[c + 'lo'].astype('u2') | (r[c + 'hi'].astype('u2') << 8)).astype('i2').astype('i4') for c in 'xyz']
    return np.cumsum(idx.astype('i8')), np.stack([np.cumsum(c) for c in d], 1) * k
def shape(targets):
    v = BASE['positions'].reshape(-1, 3).astype('f8').copy()
    for n, w in targets.items():
        if w: i, d = target(n); v[i] += d * w
    return v
def macro(race, muscle, weight, height, prop=.6):  # a young man; each argument runs 0..1
    out = {}
    def two(x, lo, hi, mid): return {mid: 1 - abs(2 * x - 1), (hi if x > .5 else lo): abs(2 * x - 1)}
    ms, ws = two(muscle, 'minmuscle', 'maxmuscle', 'averagemuscle'), two(weight, 'minweight', 'maxweight', 'averageweight')
    for r, w in race.items(): out[f'macrodetails/{r}-male-young'] = w
    for m, a in ms.items():
        for w, b in ws.items():
            if a * b < 1e-4: continue
            out[f'macrodetails/universal-male-young-{m}-{w}'] = a * b
            h = abs(2 * height - 1); out[f'macrodetails/height/male-young-{m}-{w}-' + ('maxheight' if height > .5 else 'minheight')] = a * b * h
            out[f'macrodetails/proportions/male-young-{m}-{w}-' + ('idealproportions' if prop > .5 else 'uncommonproportions')] = a * b * abs(2 * prop - 1)
    return out
def fit(name, v):  # wrap hair, clothes or eyes onto a shaped body
    m, r = pack(f'proxies/{name}.pack'); s = [abs(v[a][k] - v[b][k]) / d for k, (a, b, d) in enumerate(m['scale'])] if 'scale' in m else [1, 1, 1]
    ref, w = r['refs'].reshape(-1, 3), r['weights'].reshape(-1, 3); p = (v[ref] * w[..., None]).sum(1) + r['offsets'].reshape(-1, 3) * np.array(s)
    return m, r, p, ref, w
def skin():  # bones that matter for each vertex
    o = BASE['wOff']; return [(BASE['wBone'][o[i]:o[i + 1]], BASE['wVal'][o[i]:o[i + 1]]) for i in range(len(o) - 1)]
if __name__ == '__main__':
    print(len(_tm['targets']), [k for k in _tm['targets'] if not k.startswith(('breast', 'macro', 'armslegs', 'ears'))]); print([(b['name'], b['parent']) for b in META['bones']])
