"""The people of The Village Under the Lake, and the clothes that no scan library has: saree, kurta, raincoat, caps, glasses, a bun."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

from bake_figure import quad_normals
from cast import (BROWS, FACE, MOUSTACHE, NAPE, STUBBLE, brow, bump, gandhi_cap, merge, plaits, scalp, shaped_brow, side_parting, soft_scalp, studs, to_nape, tube)

BODY = 13380


def pieces(g):
    """Which connected piece each point belongs to."""
    q, n = g["quads"], len(g["rest"])
    a = np.concatenate([q[:, 0], q[:, 1], q[:, 2]]); b = np.concatenate([q[:, 1], q[:, 2], q[:, 3]])
    return connected_components(coo_matrix((np.ones(len(a)), (a, b)), (n, n)), directed=False)[1]


def soft_weights(person, pts, quads, rounds=40):
    """Weights for loose cloth: those of the nearest skin, smoothed so that the cloth stretches between the legs."""
    skin = person.rest[:BODY]
    arms = [i for i, b in enumerate(person.bones) if b["name"].startswith(("upperarm", "lowerarm", "wrist", "finger", "metacarpal", "shoulder"))]
    ok = np.nonzero(person.weights[:BODY][:, arms].sum(1) < .05)[0]
    w = person.weights[ok[cKDTree(skin[ok]).query(pts)[1]]].astype(float)
    n = len(pts)
    a = np.concatenate([quads[:, k] for k in range(4)]); b = np.concatenate([quads[:, (k + 1) % 4] for k in range(4)])
    m = coo_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (n, n)).tocsr()
    d = np.maximum(np.asarray(m.sum(1)).ravel(), 1)[:, None]
    for _ in range(rounds):
        w = .5 * w + .5 * (m @ w) / d
    return w


def longer(top, k, flare=0.0, piece=0):
    """Lengthen a shirt or jacket: everything of that piece below `top` (share of body height) hangs k times lower."""
    def fit(person, parts):
        g = parts["uniform"]
        part, tall = pieces(g), person.rest[:BODY, 1].max()
        y = g["rest"][:, 1]
        own = part == piece
        # sleeves are part of the shirt, but they are far from the middle
        line = top * tall if top > 0 else y[own].max() + top * tall          # below 0: measured down from the waistband
        drop = np.clip(line - y, 0, 1) * own * (np.abs(g["rest"][:, 0]) < .235)
        g["rest"][:, 1] -= drop * k
        mid = person.head[person.index["spine05"]]
        g["rest"][:, [0, 2]] = mid[[0, 2]] + (g["rest"][:, [0, 2]] - mid[[0, 2]]) * (1 + flare * np.clip(drop * k / .4, 0, 1))[:, None]
        low = drop > .01
        w = soft_weights(person, g["rest"], g["quads"], 25)
        share = np.clip(drop[low] / .08, 0, 1)[:, None]
        g["weights"][low] = g["weights"][low] * (1 - share) + w[low] * share
    return fit



def outline(person, y, spread=.05, legs=True):
    """How far the body reaches from its own middle at one height, all the way round (without the arms)."""
    p = person.rest[:BODY]
    arms = [i for i, b in enumerate(person.bones) if b["name"].startswith(("upperarm", "lowerarm", "wrist", "finger", "metacarpal"))]
    ok = (np.abs(p[:, 1] - y) < spread * .5) & (person.weights[:BODY][:, arms].sum(1) < .3)
    return p[ok]


def saree(blouse_top=.70):
    def make(person, parts):
        """The wound part of a saree: waist to ankle, with a fan of pleats in front."""
        tall = person.rest[:BODY, 1].max()
        around, rows = 260, 120
        a = np.linspace(-np.pi, np.pi, around, endpoint=False)                 # 0 is the front
        ys = np.linspace(.615 * tall, .018 * tall, rows)
        mid = person.head[person.index["spine05"]]
        R = np.zeros((rows, around))
        for i, y in enumerate(ys):
            p = outline(person, y)
            t = np.arctan2(p[:, 0] - mid[0], p[:, 2] - mid[2]); r = np.hypot(p[:, 0] - mid[0], p[:, 2] - mid[2])
            d = np.abs((a[:, None] - t + np.pi) % (2 * np.pi) - np.pi)
            support = np.max(np.where(d < 1.2, r * np.cos(d), 0), 1)           # the stretched string round the slice
            R[i] = support
        for i in range(1, rows):
            R[i] = np.maximum(R[i], R[i - 1] * (.9975 if i < rows * .35 else .9992))
        for _ in range(10):
            R = (R + np.roll(R, 1, 1) + np.roll(R, -1, 1)) / 3
            R[1:-1] = (R[1:-1] * 2 + R[2:] + R[:-2]) / 4
        v = np.linspace(0, 1, rows)[:, None]
        front = np.exp(-((a - .10) / (.20 + .42 * v)) ** 2)
        fold = front * (.004 + .020 * v) * (np.abs(np.sin(a * 21 / (1 + .9 * v) + .8 * np.sin(v * 3))) - .35)
        drape = .007 * v * np.sin(a * 9 + 3 * np.sin(v * 4 + a) + 4 * v) + .004 * np.sin(a * 17 - v * 9) * v + .003 * np.sin(v * 38 + a * 3 + 2 * np.sin(a * 2)) * np.exp(-((v - .22) / .18) ** 2)
        r = R + .013 + .010 * v + fold + drape
        pts = np.stack([mid[0] + np.sin(a) * r, np.repeat(ys[:, None], around, 1) + .012 * v * np.sin(a * 5), mid[2] + np.cos(a) * r], -1).reshape(-1, 3)
        q = np.array([(i * around + j, (i + 1) * around + j, (i + 1) * around + (j + 1) % around, i * around + (j + 1) % around) for i in range(rows - 1) for j in range(around)])
        uv = np.array([(j / around, 1 - i / (rows - 1)) for i in range(rows) for j in range(around)])
        w = soft_weights(person, pts, q, 220)
        return dict(rest=pts, weights=w, quads=q, quad_uv=q, uv=uv, hides=np.zeros(0, int))
    return make


def pallu(person, parts):
    """The free end of the saree: up across the chest, over the left shoulder and down the back."""
    tall, k = person.rest[:BODY, 1].max(), person.rest[:BODY, 1].max() / 1.55
    sh = person.head[person.index["upperarm01.L"]]
    hip = person.head[person.index["spine05"]]
    top = person.head[person.index["neck01"]]
    under = np.concatenate([parts["uniform"]["rest"], parts["saree"]["rest"], person.rest[:BODY]])
    q = np.concatenate([parts["uniform"]["quads"], parts["saree"]["quads"] + len(parts["uniform"]["rest"]), person.quads + len(parts["uniform"]["rest"]) + len(parts["saree"]["rest"])])
    normal = quad_normals(under, q)
    arms = np.concatenate([np.zeros(len(under) - BODY), person.weights[:BODY][:, [i for i, b in enumerate(person.bones) if b["name"].startswith(("lowerarm", "wrist", "finger", "metacarpal"))]].sum(1)])
    far = np.abs(under[:, 0]) > np.abs(sh[0]) + .05 * k
    ok = np.nonzero((arms < .1) & ~far)[0]
    tree = cKDTree(under[ok])
    # knots: middle of the cloth, and the direction and half width across it
    lx = sh[0] * .62
    K = np.array([
        [-.165 * k, hip[1] - .02 * k, hip[2] - .02], [-.120 * k, hip[1] + .05 * k, hip[2] + .13 * k], [-.030 * k, hip[1] + .13 * k, hip[2] + .17 * k],
        [.045 * k, top[1] - .19 * k, top[2] + .15 * k], [lx * .94, top[1] - .07 * k, top[2] + .09 * k], [lx, top[1] + .030 * k, top[2] - .005],
        [lx * .97, top[1] - .06 * k, top[2] - .12 * k], [lx * .85, top[1] - .22 * k, top[2] - .16 * k], [lx * .72, top[1] - .42 * k, top[2] - .17 * k], [lx * .66, top[1] - .66 * k, top[2] - .22 * k]])
    H = np.array([.105, .140, .165, .140, .085, .052, .056, .082, .100, .112]) * k
    D = np.array([[0, 1, 0], [.25, 1, 0], [.62, .8, 0], [.85, .5, 0], [1, .15, 0], [1, 0, 0], [1, -.05, 0], [1, 0, 0], [1, 0, 0], [1, 0, 0]], float)
    n, m = 200, 48
    t = np.linspace(0, len(K) - 1, n)
    at = lambda V: np.stack([np.interp(t, range(len(K)), V[:, i]) for i in range(V.shape[1])], 1)
    line, half, across = at(K), at(H[:, None]), at(D)
    for _ in range(25):
        line[1:-1] = (line[2:] + line[:-2]) / 2 * .5 + line[1:-1] * .5
        across[1:-1] = (across[2:] + across[:-2]) / 2 * .5 + across[1:-1] * .5
    across /= np.linalg.norm(across, axis=1, keepdims=True)
    u = np.linspace(-1, 1, m)
    pts = line[:, None] + across[:, None] * (u[None, :, None] * half[:, None])
    T = np.repeat(np.arange(n)[:, None], m, 1) / (n - 1)
    for it in range(60):
        flat = pts.reshape(-1, 3)
        d, i = tree.query(flat, k=6)
        base, up = under[ok][i].mean(1), normal[ok][i].mean(1)
        up /= np.linalg.norm(up, axis=1, keepdims=True)
        gap = ((flat - base) * up).sum(1)
        want = np.where(T.ravel() > .72, np.clip(gap, .014, None), .014)       # the end hangs free behind
        flat = flat + up * np.clip(want - gap, -.012, .03)[:, None]
        pts = flat.reshape(pts.shape)
        s = pts.copy()
        s[1:-1] = .5 * pts[1:-1] + .25 * (pts[2:] + pts[:-2]); s[:, 1:-1] = .5 * s[:, 1:-1] + .25 * (s[:, 2:] + s[:, :-2])
        pts = s if it < 57 else pts
    N = np.cross(np.gradient(pts, axis=1), np.gradient(pts, axis=0)); N /= np.linalg.norm(N, axis=2, keepdims=True)
    ref = normal[ok][tree.query(pts.reshape(-1, 3))[1]].reshape(pts.shape)
    N *= np.sign((N * ref).sum(2, keepdims=True))
    gather = np.exp(-((T - .52) / .20) ** 2)[..., None]
    U = u[None, :, None]
    fold = .5 + .5 * np.sin(U * 15 + 1.2 * np.sin(T[..., None] * 9) + .6)
    pts = pts + N * (.002 + fold * (.0045 + .0085 * gather) + .004 * np.sin(U * 6 + T[..., None] * 14))
    q = np.array([(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)])
    uv = np.array([(j / (m - 1), i / (n - 1)) for i in range(n) for j in range(m)])
    P = pts.reshape(-1, 3)
    return dict(rest=P, weights=soft_weights(person, P, q, 80), quads=q, quad_uv=q, uv=uv, hides=np.zeros(0, int))


def bun(size=1.0):
    def make(person, parts):
        """A knot of hair at the nape: strands wound round and round."""
        from people import ribbons
        rng = np.random.default_rng(5)
        eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
        k = person.spec.get("scale", 1)
        c = eyes + (NAPE + [0, .012, -.012]) * k
        count, points = 5200, 26
        r = rng.random(count) ** .5
        tilt = rng.normal(0, .55, (count, 2))
        start, sweep = rng.random(count) * 2 * np.pi, rng.uniform(1.2, 3.4, count)
        t = np.linspace(0, 1, points)[None]
        a = start[:, None] + sweep[:, None] * t
        R = np.array([.034, .030, .024]) * size * k
        e = np.stack([np.cos(a), np.sin(a), tilt[:, :1] * np.cos(a * 1.3) + tilt[:, 1:] * .8], -1)
        e /= np.linalg.norm(e, axis=2, keepdims=True)
        # a groove spirals through the knot, so that it reads as twisted hair
        groove = 1 - .10 * np.abs(np.sin(np.arctan2(e[..., 1], e[..., 0]) * 1.5 + 5 * np.hypot(e[..., 0], e[..., 1])))
        steps = c + e * R * (groove * (.93 + .09 * r[:, None]))[..., None]
        g = ribbons(steps, np.zeros((count, len(person.bones))), e[:, 0], .00016, rng)
        g["weights"][:, person.index["head"]] = 1
        return g
    return make


def bun_core(size=1.0):
    def make(person, parts):
        eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
        k = person.spec.get("scale", 1)
        c = eyes + (NAPE + [0, .012, -.012]) * k
        a = np.linspace(-1, 1, 20)
        pts, q, uv = tube(np.stack([np.zeros(20), a * .027 * size * k, np.zeros(20)], 1), .031 * size * k * np.sqrt(np.maximum(1 - a * a, .0004)), 30)
        return merge([(pts * [1, 1, .74] + c, q, uv)], lambda p: np.ones(len(p)), person)
    return make


def bow(person, parts):
    """A red satin bow on the left side of a little girl's head."""
    from cast import strip
    eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
    k = person.spec.get("scale", 1)
    skin, normal = person.rest[:BODY], quad_normals(person.rest[:BODY], person.quads)
    i = np.linalg.norm(skin - (eyes + np.array([.052, .070, -.055]) * k), axis=1).argmin()
    c, n = skin[i] + normal[i] * .016, normal[i]
    u = np.cross(n, [0, 0, 1.0]); u /= np.linalg.norm(u)
    v = np.cross(n, u)
    out, t = [], np.linspace(0, 2 * np.pi, 40)
    for s in (1, -1):
        out.append(strip(c + v * (s * (.030 * (1 - np.cos(t)) / 2 + .002))[:, None] + n * (.013 * np.sin(t) + .004)[:, None], u, .011))
        drop = np.linspace(0, 1, 16)
        out.append(strip(c + v * (s * (.004 + .024 * drop))[:, None] - u * (.030 * drop * -1)[:, None] + n * (.004 * np.sin(drop * 5))[:, None], u + v * .4, .008))
    a = np.linspace(0, 2 * np.pi, 24)
    out.append(strip(c + v * (np.cos(a) * .006)[:, None] + n * (np.sin(a) * .008 + .004)[:, None], u, .010))
    return merge(out, lambda p: np.ones(len(p)), person)


def glasses(person, parts):
    """Metal frames on the nose, and the two lenses."""
    k = person.spec.get("scale", 1)
    L, R = person.head[person.index["eye.L"]], person.head[person.index["eye.R"]]
    skin = person.rest[:BODY]
    out, eyes = [], (L + R) / 2
    front = max(parts["eyes"]["rest"][:, 2].max() + .0085 * k, eyes[2] + .02)
    lens = []
    a = np.linspace(0, 2 * np.pi, 49)
    for s, e in ((1, L), (-1, R)):
        c = np.array([e[0] + s * .001, e[1] - .003 * k, front])
        shape = lambda r: np.stack([np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .8 * .0235 * r * k, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .85 * .0185 * r * k, -np.abs(np.cos(a)) * .0015], 1)
        out.append(tube(c + shape(1), .00085, 8))
        disc = np.concatenate([[c + [0, 0, .0006]], c + shape(.98)])
        lens.append((disc, np.array([(0, i, i + 1, i + 1) for i in range(1, 49)]), np.concatenate([[[.5, .5]], np.stack([.5 + .5 * np.cos(a), .5 + .5 * np.sin(a)], 1)])))
        # the arm back to the ear
        hinge = c + [s * .0235 * k, .004, -.001]
        ear = np.array([s * (np.abs(skin[(np.abs(skin[:, 1] - eyes[1]) < .01 * k) & (np.abs(skin[:, 2] - (eyes[2] - .07 * k)) < .008)][:, 0]).max() + .0015), eyes[1] + .004, eyes[2] - .095 * k])
        out.append(tube(np.stack([np.interp(np.linspace(0, 1, 20), [0, .12, 1], [hinge[i], (hinge * .85 + ear * .15)[i] + (s * .006 if i == 0 else 0), ear[i]]) for i in range(3)], 1), .00095, 8))
        out.append(tube(np.stack([np.linspace(c[0] - s * .021 * k, c[0] - s * .024 * k, 6), np.linspace(c[1] - .004, c[1] - .010, 6), np.linspace(front, front - .007, 6)], 1), .0012, 6))
    b = np.linspace(-1, 1, 12)
    out.append(tube(np.stack([eyes[0] + b * (L[0] - .0225 * k), eyes[1] + .001 + .0035 * (1 - b * b), np.full(12, front) + .001 * (1 - b * b)], 1), .0009, 8))
    parts["lens"] = merge(lens, lambda p: np.ones(len(p)), person)
    return merge(out, lambda p: np.ones(len(p)), person)


def police_cap(person, parts):
    """A khaki peaked cap: band, crown that widens and leans back, leather peak."""
    p = person.rest[:BODY]
    crown = p[p[:, 1].argmax()]
    level = crown[1] - .072
    ring = p[(np.abs(p[:, 1] - level) < .006) & (np.abs(p[:, 0]) < .12)]
    cz = (ring[:, 2].max() + ring[:, 2].min()) / 2
    a = np.linspace(0, 2 * np.pi, 72, endpoint=False)
    rx, rz = np.abs(ring[:, 0]).max() + .010, (ring[:, 2].max() - ring[:, 2].min()) / 2 + .010
    prof = [(1.0, 0), (1.01, .032), (1.12, .046), (1.27, .056), (1.30, .062), (1.22, .068), (.8, .076), (.4, .080), (.02, .081)]
    pts, uv = [], []
    for i, (r, h) in enumerate(prof):
        for j, t in enumerate(a):
            z = np.cos(t) * rz * r
            pts.append([np.sin(t) * rx * r, level + .010 * np.cos(t) * -1 + h + .22 * max(z, 0) * (h > .04), cz + z]); uv.append([j / 72, h / .081])
    q = [(i * 72 + j, i * 72 + (j + 1) % 72, (i + 1) * 72 + (j + 1) % 72, (i + 1) * 72 + j) for i in range(len(prof) - 1) for j in range(72)]
    peak, pq, pu = [], [], []
    for i, s in enumerate(np.linspace(0, 1, 8)):
        for j, t in enumerate(np.linspace(-1.05, 1.05, 30)):
            out = 1 + .50 * s * np.cos(t * 1.4)
            peak.append([np.sin(t) * rx * out, level + .004 - .010 - .030 * s * np.cos(t), cz + np.cos(t) * rz * out]); pu.append([j / 30, 2])
    pq = [(i * 30 + j, i * 30 + j + 1, (i + 1) * 30 + j + 1, (i + 1) * 30 + j) for i in range(7) for j in range(29)]
    return merge([(np.array(pts), np.array(q), np.array(uv)), (np.array(peak), np.array(pq), np.array(pu))], lambda v: np.ones(len(v)), person)


def back(p, n):
    """Combed straight back."""
    top = np.clip((p[:, 1] - .035) / .03, 0, 1)[:, None]
    return top * [0, 0, -1.0] + (1 - top) * np.array([0, -.75, -.65])


def child_crop(p, n):
    """A boy's oiled hair: over the forehead and to one side."""
    over = np.where(p[:, 0] > .022, 1.0, -1.0)[:, None]
    top = np.clip((p[:, 1] - .040) / .03, 0, 1)[:, None]
    front = np.clip((p[:, 2] + .05) / .05, 0, 1)[:, None]
    return top * (over * [.8, 0, 0] + front * [0, -.25, .55] + (1 - front) * np.array([0, 0, -.6])) + (1 - top) * np.array([0, -.9, -.25])


NAPE_LENGTH = lambda p: np.linalg.norm(p - NAPE, axis=1) * 1.2
WOMAN_HAIR = dict(where=lambda p, n: soft_scalp(p, n) * (1 + 7 * (np.abs(p[:, 0]) < .004) * (p[:, 1] > .05)), exact=True, flat=lambda p: .12 + .88 * np.clip(np.abs(p[:, 0]) / .03, 0, 1) ** .7,
                  flow=to_nape, count=46000, length=NAPE_LENGTH, lift=.016, mess=.11, clump=.18, width=.00022, segments=10, press=.02)
WISPS = dict(where=lambda p, n: soft_scalp(p, n) * (p[:, 2] > -.09) * (np.abs(p[:, 0]) > .02), flow=lambda p, n: to_nape(p, n) + np.array([0, -.75, .35]) * (np.abs(p[:, :1]) > .035), count=1100, cling=.75,
             length=lambda p: np.interp(np.abs(p[:, 0]), [.03, .06], [.03, .085]), lift=.010, mess=.45, clump=.35, width=.00007, segments=14)
WOMAN_BROWS = {**BROWS, "where": shaped_brow, "exact": True, "count": 2200, "length": .0062, "mess": .08, "lift": .18, "width": .00006}
SHORT = lambda n, lens, **o: dict(where=scalp(o.pop("recede", .004)), flow=o.pop("flow", side_parting), count=n, length=lambda p: np.interp(p[:, 1], [-.05, .02, .07], lens), lift=.013, mess=.12, clump=.16, width=.00012, **o)
OLD_MAN = {"macrodetails/caucasian-male-old": .50, "macrodetails/african-male-old": .16, "macrodetails/asian-male-old": .14, "macrodetails/caucasian-male-young": .10, "macrodetails/african-male-young": .05, "macrodetails/asian-male-young": .05}
LEAN = lambda sex, age, k: {f"macrodetails/universal-{sex}-{age}-averagemuscle-averageweight": 1 - k, f"macrodetails/universal-{sex}-{age}-averagemuscle-minweight": k}
SAREE = {"saree": saree(), "pallu": pallu}

VILLAGE = {
    # Meera's father, the night watchman: thin, kind, worn out
    "baba": dict(
        shape={**OLD_MAN, **LEAN("male", "young", .7)},
        face={"head/head-fat-decr": .5, "cheek/*-cheek-volume-decr": .5, "cheek/*-cheek-bones-incr": .4, "eyes/*-eye-bag-incr": .9, "nose/nose-hump-incr": .35, "ears/*-ear-scale-incr": .3, "head/head-oval": .3, "chin/chin-width-decr": .2},
        expression={"eyebrows-*-inner-up": .45, "eye-*-slit": .15, "mouth-depression": .15},
        wear={**FACE, "uniform": "outfit_male_casualsuit03"}, cloth=("uniform",), fit=longer(.60, 1.9, .10),
        strands={"moustache": {**MOUSTACHE, "count": 4200, "length": .012}, "stubble": {**STUBBLE, "count": 17000, "length": .0026, "width": .00005}, "brows": {**BROWS, "count": 1500, "length": .009, "mess": .28},
                 "hair": SHORT(36000, [.012, .024, .050], recede=.014, flow=back)},
        pose="stand", scale=.955),
    # The dam engineer: neat, soft-spoken, in a long raincoat
    "rane": dict(
        shape={"macrodetails/caucasian-male-old": .34, "macrodetails/african-male-old": .06, "macrodetails/asian-male-old": .10, "macrodetails/caucasian-male-young": .28, "macrodetails/african-male-young": .10, "macrodetails/asian-male-young": .12, **LEAN("male", "young", .15)},
        face={"head/head-square": .25, "head/head-fat-incr": .22, "nose/nose-scale-vert-incr": .15, "nose/nose-hump-incr": .15, "eyes/*-eye-bag-incr": .5, "mouth/mouth-upperlip-volume-decr": .4, "chin/chin-width-incr": .2, "neck/neck-double-incr": .3},
        expression={"eyebrows-*-down": .20, "eye-*-slit": .16},
        wear={**FACE, "uniform": "outfit_toigo_male_double-breasted_suit", "shoes": "shoes_shoes06"}, cloth=("uniform", "shoes"), fit=longer(.60, 2.3, .16, 11),
        strands={"moustache": {**MOUSTACHE, "count": 4600, "length": .0065, "width": .00012}, "stubble": {**STUBBLE, "count": 5000, "length": .0008}, "brows": {**BROWS, "count": 2300},
                 "hair": SHORT(44000, [.010, .022, .066], recede=.012)},
        extra={"glasses": glasses}, pose="stand", scale=.985),
    # The postman of house one
    "joshi": dict(
        shape={**OLD_MAN, **LEAN("male", "young", .45)},
        face={"head/head-round": .3, "head/head-scale-horiz-incr": .1, "eyes/*-eye-bag-incr": .8, "nose/nose-scale-horiz-incr": .35, "ears/*-ear-wing-incr": .5, "ears/*-ear-scale-incr": .4, "cheek/*-cheek-volume-decr": .3},
        expression={"eye-*-slit": .12, "mouth-corner-puller": .08},
        wear={**FACE, "uniform": "outfit_male_casualsuit05", "shoes": "shoes_shoes06"}, cloth=("uniform", "shoes"),
        strands={"moustache": {**MOUSTACHE, "count": 5200, "length": .015}, "stubble": {**STUBBLE, "count": 9000, "length": .0014, "width": .00005}, "brows": {**BROWS, "count": 1400, "length": .010, "mess": .3},
                 "hair": SHORT(20000, [.012, .018, .02], recede=.02, flow=lambda p, n: np.tile([0, -.8, -.6], (len(p), 1)))},
        extra={"cap": gandhi_cap, "glasses": glasses}, pose="stand", scale=.94),
    # Savitri Aaji, everybody's grandmother
    "aaji": dict(
        shape={"macrodetails/caucasian-female-old": .56, "macrodetails/african-female-old": .20, "macrodetails/asian-female-old": .24, **LEAN("female", "young", .15)},
        face={"head/head-round": .35, "eyes/*-eye-bag-incr": .9, "nose/nose-scale-horiz-incr": .25, "cheek/*-cheek-volume-incr": .15, "neck/neck-double-incr": .35, "ears/*-ear-lobe-incr": .5} ,
        expression={"mouth-corner-puller": .22, "eye-*-slit": .22, "eyebrows-*-inner-up": .15},
        wear={**FACE, "uniform": "outfit_female_casualsuit01"}, cloth=("uniform",),
        strands={"brows": {**WOMAN_BROWS, "count": 1300}, "hair": WOMAN_HAIR, "loose": WISPS},
        extra={"plaits": bun_core(1.0), "braid": bun(1.0), "gold": studs, **SAREE}, pose="stand", scale=.93),
    # Meera's mother, for ever twenty-six
    "aai": dict(
        shape={"macrodetails/caucasian-female-young": .54, "macrodetails/african-female-young": .16, "macrodetails/asian-female-young": .30, **LEAN("female", "young", .45)},
        face={"head/head-oval": .5, "eyes/*-eye-bag-incr": .30, "eyes/*-eye-scale-incr": .22, "mouth/mouth-lowerlip-volume-incr": .3, "mouth/mouth-upperlip-volume-incr": .25, "cheek/*-cheek-bones-incr": .2, "chin/chin-width-decr": .4, "head/head-scale-horiz-decr": .2, "chin/chin-bones-decr": .3, "head/head-fat-decr": .1},
        expression={"eyebrows-*-inner-up": .4, "mouth-corner-puller": .08},
        wear={**FACE, "uniform": "outfit_female_casualsuit01"}, cloth=("uniform",),
        strands={"brows": WOMAN_BROWS, "hair": {**WOMAN_HAIR, "count": 60000, "lift": .019}, "loose": WISPS},
        extra={"plaits": bun_core(1.25), "braid": bun(1.25), "gold": studs, **SAREE}, pose="stand", scale=.955),
    # The boy of house six
    "chotu": dict(
        shape={"macrodetails/caucasian-male-child": .5, "macrodetails/african-male-child": .2, "macrodetails/asian-male-child": .3, **LEAN("male", "child", .6)},
        face={"head/head-round": .3, "ears/*-ear-wing-incr": .5, "eyes/*-eye-scale-incr": .2},
        expression={"mouth-corner-puller": .18, "eye-*-slit": .08},
        wear={**FACE, "uniform": "outfit_female_casualsuit01"}, cloth=("uniform",),
        strands={"brows": {**BROWS, "count": 1900, "length": .006, "width": .00006}, "hair": dict(where=scalp(-.010), flow=child_crop, count=62000, length=lambda p: np.interp(p[:, 1], [-.05, .02, .07], [.012, .028, .062]), lift=.016, mess=.12, clump=.20, width=.00017)},
        pose="stand", scale=.90),
    # Meera at four, in 1998
    "meeru": dict(
        shape={"macrodetails/caucasian-female-child": .5, "macrodetails/african-female-child": .2, "macrodetails/asian-female-child": .3, **LEAN("female", "child", .2)},
        face={"head/head-round": .6, "eyes/*-eye-scale-incr": .45, "cheek/*-cheek-volume-incr": .3, "nose/nose-scale-vert-decr": .4},
        expression={"eye-*-slit": .02},
        wear={**FACE, "uniform": "outfit_wdg_mycenaean_tunic"}, cloth=("uniform",),
        strands={"brows": {**BROWS, "count": 1500, "length": .005, "width": .00005}, "hair": {**WOMAN_HAIR, "count": 40000, "lift": .012}},
        extra={"plaits": bun_core(.8), "braid": bun(.8), "ribbons": bow}, pose="stand", scale=.80),
    # The constable, mostly seen from behind
    "constable": dict(
        shape={"macrodetails/caucasian-male-young": .42, "macrodetails/african-male-young": .20, "macrodetails/asian-male-young": .18, "macrodetails/caucasian-male-old": .12, "macrodetails/african-male-old": .08, **LEAN("male", "young", 0)},
        face={"head/head-square": .4, "head/head-fat-incr": .3, "nose/nose-scale-horiz-incr": .3, "neck/neck-double-incr": .2},
        expression={"eyebrows-*-down": .2, "eye-*-slit": .1},
        wear={**FACE, "uniform": "outfit_male_casualsuit01", "shoes": "shoes_shoes06"}, cloth=("uniform", "shoes"),
        strands={"moustache": {**MOUSTACHE, "count": 6000, "length": .012, "width": .00013}, "stubble": STUBBLE, "brows": {**BROWS, "count": 2700}, "hair": SHORT(24000, [.008, .012, .02])},
        extra={"cap": police_cap}, pose="stand", scale=.99),
}
