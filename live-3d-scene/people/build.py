# Builds the two islanders: body shape, skin, hair, shorts, skeleton. Run: MH_DATA=<ara3d-data assets folder> python build.py <out dir>
# They are invented people. The faces come from sliders below, not from any photo.
import sys, json, base64, numpy as np, mh
from PIL import Image, ImageFilter
OUT = sys.argv[1] + '/'; SCALE = 1 / 20  # decimetres to scene units (1 unit = 2 m)
both = lambda n, w: {n.replace('*', s): w for s in 'lr'}
PEOPLE = {
 'walker': dict(body={**mh.macro({'caucasian': .52, 'african': .22, 'asian': .26}, .66, .42, .56, .8), 'head/head-oval': .5, 'head/head-scale-vert-incr': .15, 'chin/chin-width-incr': .25, 'chin/chin-prominent-incr': .3, 'nose/nose-scale-vert-incr': .2, 'nose/nose-hump-incr': .25,
      'nose/nose-width2-decr': .2, 'mouth/mouth-scale-horiz-incr': .2, 'eyebrows/eyebrows-trans-down': .3, 'torso/torso-vshape-incr': .35, 'stomach/stomach-tone-incr': .35, 'neck/neck-scale-horiz-incr': .2, **both('cheek/*-cheek-bones-incr', .35), **both('eyes/*-eye-scale-incr', .12)},
      hair='short01', brow='eyebrow009', skin=.50, shorts='black', beard=.55, curl=dict(seed=4, n=2700, top=.040, side=.015, part=.008, lift=.55, fall=.20, wave=.0024, turns=1.3, body=.0080, width=.0024)),
 'sitter': dict(body={**mh.macro({'caucasian': .40, 'african': .34, 'asian': .26}, .56, .38, .47, .7), 'head/head-invertedtriangular': .4, 'head/head-scale-horiz-decr': .15, 'chin/chin-height-incr': .15, 'chin/chin-width-decr': .15, 'nose/nose-scale-horiz-incr': .1, 'nose/nose-point-up': .2,
      'mouth/mouth-lowerlip-volume-incr': .2, 'mouth/mouth-angles-up': .3, 'forehead/forehead-scale-vert-incr': .15, 'torso/torso-vshape-incr': .2, 'stomach/stomach-tone-incr': .2, **both('cheek/*-cheek-volume-decr', .3)},
      hair='culturalibre_hair_02', brow='eyebrow011', skin=.62, shorts='cream', beard=.12, curl=dict(seed=9, n=3000, top=.050, side=.030, part=-.004, lift=.5, fall=.26, wave=.0032, turns=1.9, body=.0095, width=.0024)),
}
FINGERS = [f'finger{i}-{j}.{s}' for s in 'LR' for i in range(1, 6) for j in range(1, 4)]
KEEP = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck02', 'neck03', 'head'] + [f'{b}.{s}' for s in 'LR' for b in ('clavicle', 'shoulder01', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'pelvis', 'upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot', 'toe3-1')] + FINGERS
NAMES = [b['name'] for b in mh.META['bones']]; PARENT = {b['name']: b['parent'] for b in mh.META['bones']}
def kept(n):
    if n.startswith('toe'): return 'toe3-1.' + n[-1]
    while n not in KEEP: n = PARENT[n]
    return n
BONE = np.array([KEEP.index(kept(n)) for n in NAMES]); W = np.zeros((19158, len(KEEP)))
for i, (b, w) in enumerate(mh.skin()): np.add.at(W[i], BONE[b], w)
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

def normals(p, q):  # smooth normals from quads (corner lists)
    n = np.zeros_like(p); a, b, c, d = (p[q[:, k]] for k in range(4)); f = np.cross(c - a, d - b)
    for k in range(4): np.add.at(n, q[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def b64(a): return base64.b64encode(a.tobytes()).decode()
def mesh(p, n, w, quads, uvq, uv, extra=None):  # split at texture seams, keep the 4 strongest bones
    key = quads.reshape(-1).astype('i8') * 100000 + uvq.reshape(-1); u, inv = np.unique(key, return_inverse=True); vi, ti = u // 100000, u % 100000; t = inv.reshape(-1, 4); tri = np.concatenate([t[:, [0, 1, 2]], t[:, [0, 2, 3]]])
    tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
    ww = w[vi]; top = np.argsort(-ww, 1)[:, :4]; tw = np.take_along_axis(ww, top, 1); tw = tw / tw.sum(1, keepdims=True); P = p[vi]; r = np.abs(P).max(); wi = np.round(tw * 255); wi[:, 0] += 255 - wi.sum(1)
    o = dict(scale=float(r), p=b64((P / r * 32767).astype('<i2')), n=b64((n[vi] * 127).astype('i1')), uv=b64(np.round(np.clip(uv[ti], 0, 1) * 65535).astype('<u2')), i=b64(tri.astype('<u2').reshape(-1)), b=b64(top.astype('u1')), w=b64(wi.astype('u1')), count=len(vi), tris=len(tri))
    if extra is not None: o['x'] = b64((np.clip(extra[vi], 0, 1) * 255).astype('u1'))
    return o
def smooth_mesh(p, q, times, keep=None):
    for _ in range(times):
        s = np.zeros_like(p); c = np.zeros((len(p), 1))
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)):
            np.add.at(s, q[:, a], p[q[:, b]]); np.add.at(c, q[:, a], 1); np.add.at(s, q[:, b], p[q[:, a]]); np.add.at(c, q[:, b], 1)
        m = s / np.maximum(c, 1); p = m if keep is None else np.where(keep[:, None], p, m)
    return p

def shorts(o, B, jt, ray, W):  # cut to fit: rings round the hips, then round each leg, joined under the crotch
    from scipy.spatial import cKDTree
    black = o['shorts'] == 'black'; hip, knee = jt('upperleg01.L'), jt('lowerleg01.L'); top = jt('spine05')[1] + (.034 if black else .036); crotch = B[(np.abs(B[:, 0]) < .006) & (B[:, 1] > knee[1] + .06) & (B[:, 1] < hip[1])][:, 1].min() - .012; hem = knee[1] + (.030 if black else .052)
    N, HALF, IN = 96, 49, 21; P, quads, uv, rng = [], [], [], np.random.default_rng(3 if black else 8); cz = (hip[2] + jt('spine05')[2]) / 2
    rows = np.concatenate([[top, top - .003], np.linspace(top - .010, crotch, 16)]); col = np.arange(N) / N * 2 * np.pi  # 0 = front centre, going to the left hip
    hipr = []
    for k, y in enumerate(rows):
        f = np.clip((top - y) / (top - crotch), 0, 1); c = np.array([0, y, cz]); hit = [ray(c, np.array([np.sin(a), 0, np.cos(a)])) if y > crotch + .02 else None for a in col]; good = np.array([h is not None for h in hit])
        r = np.interp(col, col[good], [np.linalg.norm(h - c) for h in hit if h is not None], period=2 * np.pi) if good.sum() > N * .7 else hipr[-1]
        r = np.convolve(np.concatenate([r[-6:], r, r[:6]]), np.hanning(15)[1:-1] / np.hanning(15).sum(), 'valid')
        if hipr: front = np.clip((np.cos(col) - .45) / .35, 0, 1); r = np.where(front > 0, r * (1 - front) + np.minimum(r, hipr[0] * (1 + .03 * f)) * front, r); r = r * .45 + hipr[-1] * .55  # cloth hangs straight from the waistband
        hipr.append(r)
        ease = .0022 + .008 * f ** .8 + (.0012 if y > top - .02 else 0); gather = np.sin(col * 34) * .0011 * np.exp(-((y - (top - .022)) / .012) ** 2) * (0 if y > top - .0135 else 1); fold = (np.sin(col * 5 + f * 3) * .0016 + np.sin(col * 11 - f * 6 + 1) * .0009) * f
        rr = r + ease + gather + fold; P += [[np.sin(a) * q, y, cz + np.cos(a) * q] for a, q in zip(col, rr)]; uv.append([(a * .085, y) for a in col])
    n = len(rows); uv = [q for r in uv for q in r]
    quads = [[k * N + i, (k + 1) * N + i, (k + 1) * N + (i + 1) % N, k * N + (i + 1) % N] for k in range(n - 1) for i in range(N)]; last = (n - 1) * N; P = [np.array(p) for p in P]
    front, back = P[last], P[last + N // 2]; bridge = [len(P) + i for i in range(IN)]
    for i in range(IN): t = (i + 1) / (IN + 1); q = front * (1 - t) + back * t; q[1] -= np.sin(t * np.pi) * .010; P.append(q); uv.append((t * .1, q[1]))
    side_of = [0.] * len(P)
    for side in (1, -1):
        hipc, kn = jt('upperleg01.' + 'LR'[side < 0]), jt('lowerleg01.' + 'LR'[side < 0]); ring = [last + (i if side > 0 else (-i) % N) for i in range(HALF)] + bridge[::-1]; M = len(ring); st = np.array([P[i] for i in ring]); prev = ring; L = 20; acc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(st, axis=0), axis=1))])
        ax = lambda y: hipc + (kn - hipc) * np.clip((hipc[1] - y) / (hipc[1] - kn[1]), 0, 1.05); c0 = ax(crotch); ang0 = np.unwrap(np.arctan2(st[:, 0] - c0[0], st[:, 2] - c0[2])); r0 = np.hypot(st[:, 0] - c0[0], st[:, 2] - c0[2]); even = ang0[0] + np.arange(M) / M * np.sign(ang0[M // 2] - ang0[0]) * 2 * np.pi
        for k in range(1, L + 3):
            t = min(k, L) / L; y = crotch + (hem - crotch) * t; y = y + (st[:, 1] - crotch) * (1 - t) ** 2; e = min(1, t * 1.6); a = ang0 * (1 - e) + even * e; pts = []
            for i in range(M):
                yy = min(y[i], crotch + .004); c = ax(yy); d = np.array([np.sin(a[i]), 0, np.cos(a[i])]); h = ray(np.array([c[0], yy, c[2]]), d); body = np.linalg.norm(h - [c[0], yy, c[2]]) if h is not None else .045
                body = min(body, .062); fit_ = body + .006 + (.012 if black else .015) * t ** .9; w = min(1, t * 2.2); r = r0[i] * (1 - w) + fit_ * w
                th = a[i] * side; r += (np.sin(th * 3 + 1.2 + t * 1.6) * .0042 + np.sin(th * 7 - t * 3.2) * .0022 + np.sin(th * 13 + t * 5) * .0008) * t; dip = 0
                if k > L: r -= .0022 if k == L + 1 else .0034; dip = 0 if k == L + 1 else .020  # hem turned in, so the cloth has thickness
                pts.append(np.array([c[0] + d[0] * r, y[i] + dip + np.sin(th * 2 + 1) * .0012 * t, c[2] + d[2] * r]))
            cur = list(range(len(P), len(P) + M)); side_of += [side * min(1, t * 5)] * M; P += pts; uv += [(acc[i] * 1.0, y[i] + dip) for i in range(M)]
            for i in range(M): q = [prev[i], cur[i], cur[(i + 1) % M], prev[(i + 1) % M]]; quads.append(q if side > 0 else q[::-1])
            prev = cur
    P = np.array(P); quads = np.array(quads); nrm = normals(P, quads); cen = np.array([0, crotch, cz])
    near = cKDTree(B); d, i = near.query(P, 14); ww = 1 / (d + .004); w = (W[i] * ww[..., None]).sum(1); w /= w.sum(1, keepdims=True); own = np.array(side_of); w = np.maximum(smooth_mesh(w, quads, 14), 0); lb = {s: [i for i, k in enumerate(KEEP) if k.startswith(('pelvis', 'upperleg', 'lowerleg')) and k.endswith(s)] for s in 'LR'}; w[:, lb['R']] *= (1 - np.clip(own, 0, 1))[:, None]; w[:, lb['L']] *= (1 - np.clip(-own, 0, 1))[:, None]; w /= w.sum(1, keepdims=True)
    if ((nrm * (P - cen))[:n * N].sum(1)).mean() < 0: quads = quads[:, ::-1]; nrm = -nrm
    return mesh(P, nrm, w, quads, quads, np.array(uv)), hem, top

def grow(o, B, nb, Q, cap, head, eyes):  # hair, lock by lock: roots on the scalp, then each one falls, curls and rests on the head
    from scipy.spatial import cKDTree
    rng = np.random.default_rng(o['curl']['seed']); C = o['curl']; hd = np.unique(Q[(B[Q][:, :, 1] > head[1] - .01).all(1)]); earx = np.abs(B[hd][:, 0]).max(); E_ = B[hd]; tip = E_[np.argmax(np.abs(E_[:, 0]))]; flat = ~((np.abs(E_[:, 0]) > earx - .0068) & (np.abs(E_[:, 2] - tip[2]) < .024) & (E_[:, 1] < eyes[0][1] + .016)); hd = hd[flat]; S, SN = B[hd], nb[hd]; skull = cKDTree(S); d, _ = cKDTree(cap).query(S); eye = eyes[0][1]; cenz = head[2] + .02
    hairline = eye + .034; ok = (d < .010) & ((S[:, 2] < eyes[0][2] - .028) | (S[:, 1] > hairline)) & (S[:, 1] > eye - .040)
    crown = np.array([.006, S[:, 1].max(), S[:, 2].mean() - .018])
    f = Q[np.isin(Q, hd[ok]).all(1)]; a, b, c, e = (B[f[:, k]] for k in range(4)); area = np.linalg.norm(np.cross(c - a, e - b), axis=1); topw = np.clip((a[:, 1] - eye) / .05, .4, 1.3) + 2.6 * np.exp(-(np.linalg.norm(a - crown, axis=1) / .026) ** 2); pick = rng.choice(len(f), C['n'], p=area * topw / (area * topw).sum()); u, v = rng.random((2, C['n'], 1)); P = a[pick] * (1 - u) * (1 - v) + b[pick] * u * (1 - v) + c[pick] * u * v + e[pick] * (1 - u) * v
    crown = np.array([.006, S[:, 1].max(), S[:, 2].mean() - .018]); K = 8; N0 = SN[skull.query(P)[1]]; high = np.clip((P[:, 1] - eye) / .055, 0, 1); front = np.clip((P[:, 2] - S[:, 2].mean()) / .035, 0, 1)
    L = (C['side'] + (C['top'] - C['side']) * high) * rng.uniform(.7, 1.2, len(P)); away = P - crown; away[:, 1] = 0; away /= np.linalg.norm(away, axis=1, keepdims=True) + 1e-6; part = np.sign(P[:, 0] - C['part']); comb = away * .9 + np.stack([part * .55 * front, 0 * front, .35 * front], 1); comb += rng.normal(0, .28, P.shape)
    comb -= N0 * (comb * N0).sum(1, keepdims=True); comb /= np.linalg.norm(comb, axis=1, keepdims=True); D = N0 * (C['lift'] * (.35 + .65 * high))[:, None] + comb; D /= np.linalg.norm(D, axis=1, keepdims=True); X = P - N0 * .001; out = [X.copy()]; ph = rng.uniform(0, 6.28, len(P)); hand = rng.choice([-1, 1], len(P)); amp = C['wave'] * rng.uniform(.5, 1.4, len(P)); gap = rng.uniform(.0012, C['body'], len(P)) * (.45 + .55 * high)
    for k in range(1, K):
        t = k / (K - 1); D += np.array([0, -1, 0]) * C['fall'] * (.5 + t); D /= np.linalg.norm(D, axis=1, keepdims=True); X = X + D * (L / (K - 1))[:, None]
        q, i = skull.query(X, 4); w = 1 / (q + 1e-4); w /= w.sum(1, keepdims=True); sp, sn = (S[i] * w[..., None]).sum(1), (SN[i] * w[..., None]).sum(1); sn /= np.linalg.norm(sn, axis=1, keepdims=True); depth = ((X - sp) * sn).sum(1); near = q[:, 0] < .03; push = np.where(near, np.maximum(0, gap * min(1, t * 3) - depth), 0); X = X + sn * push[:, None]; D = D - sn * (np.clip((D * sn).sum(1), None, 0) * near * .9)[:, None]; D = D - sn * (np.clip((D * sn).sum(1), 0, None) * .28)[:, None]
        sd = np.cross(D, sn); sd /= np.linalg.norm(sd, axis=1, keepdims=True) + 1e-6; turn = ph + hand * t * C['turns'] * 6.283; Y = X + (sd * np.sin(turn)[:, None] + sn * (np.cos(turn) * .55 + .3)[:, None]) * (amp * min(1, t * 1.8))[:, None]; out.append(Y)
    X = np.stack(out, 1); face = (X[..., 2] > eyes[0][2] - .012) & (np.abs(X[..., 0]) < .032); lim = eye + .012 + rng.beta(1.2, 1.6, (len(P), 1)) * .026; X[..., 1] = np.where(face & (X[..., 1] < lim), lim + (X[..., 1] - lim) * .15, X[..., 1])  # fringe stops above the glasses
    r = float(np.abs(X).max()); wid = C['width'] * rng.uniform(.7, 1.3, len(P)); return dict(n=len(P), k=K, scale=r, p=b64((X / r * 32767).astype('<i2')), w=b64((wid * 1e5).astype('<u2')), centre=[0, float(S[:, 1].mean()), float(S[:, 2].mean())])

def person(name, o):
    v = mh.shape(o['body']); ground = v[:13380, 1].min(); body = v[:13380]; Q = mh.BASE['faceVerts'].reshape(-1, 4); U = mh.BASE['faceUVs'].reshape(-1, 4); uv = mh.BASE['uvs'].reshape(-1, 2)
    at = lambda p: (p - [0, ground, 0]) * SCALE
    J = {k: v[i].mean(0) for k, i in mh.META['joints'].items()}; heads = np.array([at(J[n + '____head']) if n + '____head' in J else at(J[next(b['head'] for b in mh.META['bones'] if b['name'] == n)]) for n in KEEP])
    tails = np.array([at(J[next(b['tail'] for b in mh.META['bones'] if b['name'] == n)]) for n in KEEP])
    par = [(-1 if PARENT[n] is None else KEEP.index(kept(PARENT[n]))) for n in KEEP]
    out = dict(bones=[dict(name=n, parent=par[i], head=heads[i].round(6).tolist(), tail=tails[i].round(6).tolist()) for i, n in enumerate(KEEP)], meshes={})
    nb = normals(body, Q)
    # rays from inside the body: used to tailor the shorts and place accessories
    B = at(body); TR = np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]); A3, E1, E2 = B[TR[:, 0]], B[TR[:, 1]] - B[TR[:, 0]], B[TR[:, 2]] - B[TR[:, 0]]
    def out_from(c, d, far=False):  # where a ray from inside the body leaves it
        h = np.cross(d, E2); dt = (E1 * h).sum(1); ok = np.abs(dt) > 1e-12; iv = np.where(ok, 1 / np.where(ok, dt, 1), 0); q = c - A3; u_ = (q * h).sum(1) * iv; k = np.cross(q, E1); vv = (k @ d) * iv; t = (E2 * k).sum(1) * iv
        g = ok & (u_ >= -1e-5) & (vv >= -1e-5) & (u_ + vv <= 1.00001) & (t > 1e-4); return c + d * (t[g].max() if far else t[g].min()) if g.any() else None
    unit = lambda x: x / np.linalg.norm(x); jt = lambda n: at(J[n + '____head']); out['meshes']['shorts'], hemY, topY = shorts(o, B, jt, out_from, W[:13380])
    hem = hemY / SCALE + ground; top = topY / SCALE + ground
    # body: leave out what the shorts hide
    arm = W[:13380][:, [i for i, k in enumerate(KEEP) if k.startswith(('clav', 'should', 'upperarm', 'lowerarm', 'wrist', 'finger'))]].sum(1) > .3; hidden = ~arm & (body[:, 1] < top - .55) & (body[:, 1] > hem + .75); vis = ~hidden[Q].all(1)
    face = np.clip((body[:, 1] - J['neck03____head'][1]) / 1.2, 0, 1); out['meshes']['body'] = mesh(at(body), nb, W[:13380], Q[vis], U[vis], uv)
    eyeY = at(v[mh.META['joints']['eye.L____head']].mean(0))[1]
    for key, f in (('hair', 'hair_' + o['hair']), ('brows', 'eyebrows_' + o['brow']), ('eyes', 'eyes_low-poly')):
        m, r, P, ref, rw = mh.fit(f, v); q = r['faceVerts'].reshape(-1, 4); wp = np.zeros((len(P), len(KEEP))); wp[:, KEEP.index('head')] = 1; hq, hu = q, r['faceUVs'].reshape(-1, 4)
        if key == 'hair': up = at(P)[hq][:, :, 1].min(1) > eyeY + .012; hq, hu = hq[up], hu[up]
        out['meshes'][key] = mesh(at(P), normals(P, q), wp, hq, hu, r['uvs'].reshape(-1, 2)); out['meshes'][key]['src'] = m.get('material', {}).get('diffuse')
    # places to hang things: eyes, temples, a ring round the neck, a ring round the wrist
    ring = lambda c, x, y, n: [out_from(c, x * np.cos(k) + y * np.sin(k)) for k in np.arange(n) / n * 2 * np.pi]
    g = jt
    eyes = [at(np.asarray(v)[mh.META['joints'][f'eye.{s}____head']].mean(0)) for s in 'LR']; ey = eyes[0][1]; near = B[np.abs(B[:, 1] - ey - .002) < .006]
    c = g('neck01') * .55 + g('neck02') * .45; neck = ring(c, np.array([1., 0, 0]), unit(np.array([0, -.62, 1.])), 36)
    e, w_ = g('lowerarm01.L'), g('wrist.L'); ax = unit(w_ - e); sx = unit(np.cross(ax, [0, 0, 1.])); wr = ring(e + (w_ - e) * .90, sx, np.cross(ax, sx), 20)
    L = lambda pts: [np.round(p, 5).tolist() for p in pts if p is not None]
    ear = B[(np.abs(B[:, 1] - ey) < .02) & (B[:, 2] < eyes[0][2] - .03)]; ear = ear[np.argmax(ear[:, 0])]
    out['marks'] = dict(eyes=L(eyes), bridge=float(near[np.abs(near[:, 0]) < .004][:, 2].max()), temple=float(np.abs(near[near[:, 2] > eyes[0][2] - .025][:, 0]).max()), ear=np.round(ear, 5).tolist(), neck=L(neck), wrist=L(wr), wristAxis=ax.round(5).tolist())
    out['hair'] = grow(o, B, nb, Q, at(mh.fit('hair_' + o['hair'], v)[2]), jt('head'), eyes)
    out['height'] = float((body[:, 1].max() - ground) * SCALE); return out

def skins():
    a = np.asarray(Image.open(mh.A + 'textures/skin_young_asian_male.jpg').convert('RGB')).astype(float) / 255; b = np.asarray(Image.open(mh.A + 'textures/skin_young_african_male.jpg').convert('RGB')).astype(float) / 255
    for n, o in PEOPLE.items():
        k = o['skin']; s = np.exp(np.log(a + .01) * (1 - k) + np.log(b + .01) * k); l = s.mean(2, keepdims=True); s = np.clip(l + (s - l) * .92, 0, 1); stubble(o, Image.fromarray((s * 255).astype('u1'))).save(OUT + n + '-skin.jpg', quality=86)
def stubble(o, img):
    from PIL import ImageDraw
    v = mh.shape(o['body']); Q = mh.BASE['faceVerts'].reshape(-1, 4); U = mh.BASE['faceUVs'].reshape(-1, 4); uv = mh.BASE['uvs'].reshape(-1, 2); J = mh.META['joints']; j = lambda n: v[J[n]].mean(0); jaw, eye, neck = j('jaw____head'), j('eye.L____head'), j('neck02____head'); p = v[:13380]; mouth = v[mh.META['joints']['oris05____head']].mean(0) if 'oris05____head' in J else jaw
    ramp = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); y = p[:, 1]; ax = np.abs(p[:, 0]); lid = mouth[1] + np.where(ax < .30, .34, .02 + .55 * ramp(ax, .42, .72)); k = ramp(y, neck[1] - .1, neck[1] + .5) * ramp(lid - y, 0, .16) * ramp(p[:, 2], jaw[2] - .15, jaw[2] + .5); side = ramp(np.abs(p[:, 0]), .45, .62) * ramp(-y, -(eye[1] + .1), -(eye[1] - .3)) * ramp(p[:, 2], jaw[2] - .2, jaw[2] + .1) * ramp(-p[:, 2], -(jaw[2] + .75), -(jaw[2] + .35)); k = np.maximum(k, side * .8)
    lip = np.exp(-(((p[:, 0]) / .32) ** 2 + ((y - mouth[1]) / .115) ** 2) ** 2); k *= 1 - lip; Z = 2048; m = Image.new('L', (Z, Z)); d = ImageDraw.Draw(m)
    for f, g in zip(Q, U):
        c = k[f].mean()
        if c > .02 and v[f][:, 1].min() > neck[1] - .3: d.polygon([(uv[t][0] * Z, (1 - uv[t][1]) * Z) for t in g], fill=int(c * 255))
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(9))).astype(float) / 255; rng = np.random.default_rng(7); h = Image.new('L', (Z, Z)); d = ImageDraw.Draw(h); ys, xs = np.nonzero(m > .03); pick = rng.choice(len(ys), min(len(ys), 15000))
    for i in pick:
        if rng.random() < m[ys[i], xs[i]]: a = rng.normal(1.57, .5); l = rng.uniform(1, 2.6); d.line([(xs[i], ys[i]), (xs[i] + np.cos(a) * l, ys[i] + np.sin(a) * l)], fill=int(rng.uniform(70, 190)))
    h = np.asarray(h.filter(ImageFilter.GaussianBlur(.5))).astype(float) / 255; b = o['beard']; t = (m * .50 + h * .55) * b; a = np.asarray(img).astype(float); return Image.fromarray(np.clip(a * (1 - t[..., None] * np.array([.80, .74, .66])), 0, 255).astype('u1'))
def pictures():
    rng = np.random.default_rng(1); src = Image.open(mh.A + 'textures/skin_young_asian_male_bare.jpg').convert('L'); g = np.asarray(src).astype(float); hp = g - np.asarray(src.filter(ImageFilter.GaussianBlur(7))).astype(float)
    pore = Image.fromarray(rng.integers(0, 255, (2048, 2048), 'u1')).filter(ImageFilter.GaussianBlur(1.1)); pore = np.asarray(pore).astype(float) - 127
    Image.fromarray(np.clip(128 + hp * 2.2 + pore * .9, 0, 255).astype('u1')).resize((1024, 1024), 3).save(OUT + 'skin-bump.jpg', quality=82)
    for n, o in PEOPLE.items():
        im = Image.open(mh.A + f"textures/hair_{o['hair']}.png").convert('RGBA').resize((1024, 1024), 3); a = np.asarray(im).astype(float); l = a[..., :3].mean(2, keepdims=True); l = l / max(l[a[..., 3] > 128].mean(), 1) * 46
        a[..., :3] = np.clip(l * [1.04, .96, .9], 0, 255); Image.fromarray(a.astype('u1')).save(OUT + n + '-hair.webp', quality=88); Image.open(mh.A + f"textures/eyebrows_{o['brow']}.png").convert('RGBA').resize((256, 256), 3).save(OUT + n + '-brows.webp', quality=88)
    from PIL import ImageDraw  # four pictures of a lock of hair, and the bumps to go with them
    a = Image.new('L', (1024, 2048)); h = Image.new('L', (1024, 2048), 0); da, dh = ImageDraw.Draw(a), ImageDraw.Draw(h); tone = Image.new('L', (1024, 2048), 30); dt = ImageDraw.Draw(tone)
    for cell in range(4):
        for _ in range(64):
            x0 = rng.uniform(.08, .92); x1 = .5 + (x0 - .5) * rng.uniform(.2, .8) + rng.normal(0, .05); end = rng.uniform(.72, 1); amp, ph = rng.uniform(0, .035), rng.uniform(0, 6.28); wd = rng.uniform(5, 12); pts = [((cell + np.clip(x0 + (x1 - x0) * t ** 1.4 + amp * np.sin(t * 7 + ph) * t, .02, .98)) * 256, t * end * 2047) for t in np.linspace(0, 1, 40)]; hi, tn = int(rng.uniform(60, 255)), int(rng.uniform(16, 64))
            for k in range(39): w = max(1.5, wd * (1 - (k / 39) ** 3)); da.line([pts[k], pts[k + 1]], fill=255, width=int(w)); dh.line([pts[k], pts[k + 1]], fill=hi, width=int(w)); dt.line([pts[k], pts[k + 1]], fill=tn, width=int(w))
    a, h, tone = (np.asarray(x.resize((512, 1024), 1)).astype(float) for x in (a, h.filter(ImageFilter.GaussianBlur(1.5)), tone)); gx = np.gradient(h, axis=1) / 26; nn = np.stack([-gx, 0 * gx, np.ones_like(gx)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True); Image.fromarray(((nn * .5 + .5) * 255).astype('u1')).save(OUT + 'lock-n.jpg', quality=84)
    Image.fromarray(np.stack([tone * 1.06, tone * .93, tone * .84, a], -1).clip(0, 255).astype('u1')).save(OUT + 'lock.webp', quality=86)
    Image.open(mh.A + 'textures/eyes_darkbrown.png').convert('RGB').resize((256, 256), 3).save(OUT + 'eyes.jpg', quality=88)
if __name__ == '__main__':
    # indices are 16 bit: every mesh here has fewer than 65,536 corners
    for n, o in PEOPLE.items():
        d = person(n, o); print(n, 'height', d['height'] * 2, 'm', {k: (m['count'], m['tris']) for k, m in d['meshes'].items()}); json.dump(d, open(OUT + n + '.json', 'w'))
    skins(); pictures()
