"""Who the characters are: body shape, face, clothes and hair. Read by people.py.

Shape names are MakeHuman targets. '*' in a face target stands for the left and right side.
"""
import numpy as np
from scipy.spatial import cKDTree

from bake_figure import quad_normals

# ---------------------------------------------------------------- hair made of strands


def bump(x, centre, width):
    return np.exp(-((x - centre) / width) ** 2)


def upper_lip(mid, normal, c):
    """Moustache: between the nose and the lip, a little wider than the mouth."""
    lip = c["oris05"]
    x, y, z = mid[:, 0], mid[:, 1] - lip[1], mid[:, 2] - lip[2]
    arch = 0.0125 - 5.0 * x ** 2
    return (np.abs(x) < 0.034) * bump(y, arch, 0.0052) * (z > -0.03) * (normal[:, 2] > 0.2)


def beard(mid, normal, c):
    lip, jaw = c["oris05"], c["jaw"]
    x, y = np.abs(mid[:, 0]), mid[:, 1] - lip[1]
    cheek = -0.012 + 0.9 * np.clip(x - 0.022, 0, 1)            # the line rises towards the ears
    area = (y < cheek) & (y > -0.075) & (mid[:, 2] > jaw[2] - 0.01)
    lips = np.hypot(mid[:, 0] / 0.027, (y + 0.004) / 0.011) < 1
    return (area | (upper_lip(mid, normal, c) > .25)) & ~lips & (normal[:, 1] > -0.95)


def down(root, normal, c):
    side = np.sign(root[:, :1])
    return np.concatenate([side * 0.75 * np.clip(np.abs(root[:, :1]) / 0.02, 0.1, 1), np.full((len(root), 1), -0.8), np.full((len(root), 1), 0.12)], 1)


def fall(root, normal, c):
    return np.tile([0, -1, 0.05], (len(root), 1))


MOUSTACHE = dict(where=upper_lip, flow=down, count=2600, length=0.0125, lift=0.7, mess=0.22, width=0.00010)
STUBBLE = dict(where=beard, flow=fall, count=9000, length=0.0016, lift=1.4, mess=0.5, width=0.000055)


# Combed hair works in face-centred metres: x to the person's left, y up from the eyes, z forward from the eyes.


def scalp(recede=0.0, low=-0.075):
    def where(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
        front = 0.060 + recede - 0.10 * recede * 10 * np.clip(0.03 - np.abs(x - 0.02), 0, 1)
        line = np.interp(z, [-0.135, -0.112, -0.100, -0.084, -0.062, -0.035, 0.0], [low, low + .02, 0.030, -0.018, -0.005, 0.045 + recede * .6, front.mean()])
        ear = (x > 0.066) & (z > -0.128) & (z < -0.083) & (y < 0.024)
        soft = np.clip((y - line) / 0.007, 0, 1)
        return soft * ~ear * (n[:, 1] > -0.8) * (y > low)
    return where


def under_cap(p, n):
    """Only the hair that shows below a cap."""
    return scalp(.012)(p, n) * (p[:, 1] < 0.030)


def side_parting(p, n):
    """Oiled and combed over from a parting on the person's left."""
    over = np.where(p[:, 0] > 0.030, 1.0, -1.0)[:, None]
    top = np.clip((p[:, 1] - 0.045) / 0.03, 0, 1)[:, None]
    return top * (over * [1.0, 0, 0] + [0, 0, -0.55]) + (1 - top) * np.array([0, -0.75, -0.65])


def to_plaits(p, n):
    """From a centre parting back and down to behind each ear."""
    goal = np.stack([np.where(p[:, 0] >= 0, 0.058, -0.058), np.full(len(p), -0.052), np.full(len(p), -0.135)], 1)
    d = goal - p
    return d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9)


NAPE = np.array([0, -.062, -.150])


def to_nape(p, n):
    """From a centre parting back over the ears to one plait at the nape."""
    side = np.where(p[:, 0] >= 0, 1.0, -1.0)
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    front = np.clip((z + .085) / .05, 0, 1)[:, None]                         # above the forehead hair leaves the parting sideways
    away = np.stack([side * (.55 - 4 * x), np.where(y > .04, .22, -.12), np.full(len(p), -1.0)], 1)
    home = NAPE - p
    home[:, 1] -= .25 * np.linalg.norm(home, axis=1) * (x > .03)
    unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-9)
    return unit(front * unit(away) + (1 - front) * unit(home))


def brow(mid, normal, c):
    x, y = np.abs(mid[:, 0]), mid[:, 1] - c["eye.L"][1]
    line = 0.0195 + 0.16 * np.minimum(x - 0.012, 0.024) - 0.30 * np.maximum(x - 0.040, 0)
    thick = np.interp(x, [0.010, 0.018, 0.045, 0.060], [0.0030, 0.0044, 0.0036, 0.0012])
    return bump(y, line, thick) * (x > 0.011) * (x < 0.060) * (mid[:, 2] > 0)


def shaped_brow(mid, normal, c):
    """A woman's eyebrow: a clean arch, full at the nose and drawn out thin."""
    x, y = np.abs(mid[:, 0]), mid[:, 1] - c["eye.L"][1]
    line = np.interp(x, [.010, .020, .032, .042, .052, .060], [.0175, .0200, .0232, .0240, .0215, .0175])
    thick = np.interp(x, [.010, .018, .040, .060], [.0032, .0042, .0033, .0010])
    return bump(y, line, thick) * (x > .012) * (x < .056) * (mid[:, 2] > 0)


def soft_scalp(p, n):
    """A woman's hairline: rounded, with hair that thins out over the last centimetre."""
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    line = np.interp(z, [-.135, -.112, -.100, -.084, -.062, -.035, 0.0], [-.075, -.055, .030, -.012, .004, .044, .060])
    line = line - .10 * np.clip(x - .045, 0, .02) + .0035 * np.sin(p[:, 0] * 260 + 1) * np.sin(p[:, 0] * 97)
    ear = (x > .066) & (z > -.128) & (z < -.083) & (y < .024)
    return np.clip((y - line) / .013, 0, 1) ** 1.6 * ~ear * (n[:, 1] > -.8) * (y > -.075)


def scarred_brow(mid, normal, c):
    """The family scar: a gap through the left eyebrow (Kishan and his father)."""
    x, y = mid[:, 0], mid[:, 1] - c["eye.L"][1]
    return brow(mid, normal, c) * (np.abs(x - 0.0415 + 0.35 * (y - 0.023)) > 0.0019)


def brow_flow(root, normal, c):
    side = np.sign(root[:, :1])
    return np.concatenate([side, np.clip(0.8 - np.abs(root[:, :1]) * 22, -.5, .8), np.full((len(root), 1), -.1)], 1)


BROWS = dict(where=brow, flow=brow_flow, count=1500, length=0.0085, lift=.35, mess=.18, width=.00008)


# ---------------------------------------------------------------- made to measure


def gandhi_cap(person, parts):
    """A folded white cotton cap: two tall flat sides meeting in a crease, worn low on the forehead."""
    p = person.rest[:13380]
    head = person.head[person.index["head"]]
    crown = p[p[:, 1].argmax()]
    level = crown[1] - 0.072
    ring = p[(np.abs(p[:, 1] - level) < 0.006) & (np.abs(p[:, 0]) < 0.12)]
    cz = (ring[:, 2].max() + ring[:, 2].min()) / 2
    a = np.linspace(0, 2 * np.pi, 96, endpoint=False)
    angle = np.arctan2(ring[:, 0], ring[:, 2] - cz)
    radius = np.hypot(ring[:, 0], ring[:, 2] - cz)
    r = np.array([radius[np.argsort(np.abs((angle - t + np.pi) % (2 * np.pi) - np.pi))[:4]].max() for t in a]) + 0.006
    r = np.convolve(np.r_[r[-5:], r, r[:5]], np.ones(11) / 11, "valid")
    rows = 22
    pts, uv = [], []
    for k in range(rows):
        v = k / (rows - 1)
        pinch = 1 - 0.76 * np.clip((v - .30) / .70, 0, 1) ** 1.35          # sides lean in to the crease
        for j, t in enumerate(a):
            x, z = r[j] * np.sin(t) * pinch, r[j] * np.cos(t) * (1 - 0.06 * v)
            tilt = 0.24 * z                                                 # lower at the back, higher in front
            wave = 0.0012 * np.sin(t * 7 + v * 5) + 0.0018 * np.sin(t * 3 + 2) * v
            height = 0.080 + 0.008 * np.cos(t * 2)
            pts.append([x + wave, level - 0.004 + tilt + height * v - 0.016 * v * (z / r[j]) ** 2, cz + z])
            uv.append([j / 96, v])
    n = 96
    quads = [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(rows - 1) for j in range(n)]
    top = (rows - 1) * n                                                    # close the crease side to side
    quads += [(top + j, top + j + 1, top + (n - j - 1) % n, top + (n - j) % n) for j in range(1, n // 2 - 1)]
    w = np.zeros((len(pts), len(person.bones)))
    w[:, person.index["head"]] = 1
    q = np.array(quads)
    return dict(rest=np.array(pts), weights=w, quads=q, quad_uv=q, uv=np.array(uv), hides=np.zeros(0, int))


def ribbon_on(person, cloth, path, half, lift, body="spine03"):
    """A strap laid over a garment: `path` is a list of (x, y, side of the body) through which it runs."""
    p = cloth["rest"]
    knots = np.array([[x, y] for x, y, _ in path], float)
    faces = np.array([f for _, _, f in path], float)
    t, fine = np.linspace(0, 1, len(path)), np.linspace(0, 1, 90)
    line = np.stack([np.interp(fine, t, knots[:, k]) for k in (0, 1)], 1)
    face = np.interp(fine, t, faces)
    centre = []
    for (x, y), f in zip(line, face):
        near = np.hypot(p[:, 0] - x, p[:, 1] - y)
        z = p[:, 2]
        pool = np.argsort(near + .35 * np.maximum(0, .02 - f * (z - np.median(z))))[:10]
        pool = pool[np.argsort(-f * z[pool])[:4]]
        centre.append([x, y, z[pool].mean() + f * lift])
    centre = np.array(centre)
    for _ in range(12):
        centre[1:-1] = .5 * centre[1:-1] + .25 * (centre[2:] + centre[:-2])
    along = np.gradient(centre, axis=0)
    out = np.stack([np.zeros(90), np.zeros(90), np.sign(face)], 1)
    side = np.cross(along, out)
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    rows = [centre - side * half + out * -.0015, centre - side * half * .9, centre + side * half * .9, centre + side * half + out * -.0015]
    pts = np.stack(rows, 1).reshape(-1, 3)
    q = np.array([(i * 4 + j, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4) for i in range(89) for j in range(3)])
    w = cloth["weights"][[int(np.argmin(np.linalg.norm(p - c, axis=1))) for c in centre]]
    uv = np.array([(i / 89, j / 3) for i in range(90) for j in range(4)])
    return dict(rest=pts, weights=np.repeat(w, 4, 0), quads=q, quad_uv=q, uv=uv, hides=np.zeros(0, int))


def tube(path, radius, around, uv0=0.0):
    """A tube along a path; radius may vary along it."""
    path, radius = np.asarray(path), np.broadcast_to(radius, len(path))
    along = np.gradient(path, axis=0)
    along /= np.linalg.norm(along, axis=1, keepdims=True)
    u = np.cross(along, [0, 0, 1.0]) + 1e-6
    u /= np.linalg.norm(u, axis=1, keepdims=True)
    v = np.cross(along, u)
    a = np.linspace(0, 2 * np.pi, around, endpoint=False)
    ring = np.cos(a)[None, :, None] * u[:, None] + np.sin(a)[None, :, None] * v[:, None]
    pts = path[:, None] + ring * radius[:, None, None]
    m = len(path)
    q = np.array([(i * around + j, i * around + (j + 1) % around, (i + 1) * around + (j + 1) % around, (i + 1) * around + j) for i in range(m - 1) for j in range(around)])
    uv = np.array([(uv0 + j / around, i / m) for i in range(m) for j in range(around)])
    return pts.reshape(-1, 3), q, uv


def plait_line(person, side, t, cloth=None, knots=None):
    """Centre of one plait: from behind the ear, forward over the shoulder and down the chest."""
    eyes = (person.head[person.index["eye.L"]] + person.head[person.index["eye.R"]]) / 2
    k = person.spec.get("scale", 1)
    knots = np.array(knots) if knots is not None else np.array([[.060, -.055, -.128], [.078, -.105, -.110], [.088, -.160, -.070], [.083, -.215, -.018], [.074, -.275, .012], [.070, -.335, .020]])
    fine = np.stack([np.interp(t * (len(knots) - 1), range(len(knots)), knots[:, i]) for i in range(3)], 1)
    for _ in range(int(len(t) / 9)):
        fine[1:-1] = .5 * fine[1:-1] + .25 * (fine[2:] + fine[:-2])
    line = eyes + fine * [side * k, k, k]
    if cloth is not None:                                     # lie on the shoulder, not in it
        n, tree = quad_normals(cloth["rest"], cloth["quads"]), cKDTree(cloth["rest"])
        for _ in range(6):
            i = tree.query(line)[1]
            gap = ((line - cloth["rest"][i]) * n[i]).sum(1)
            line = line + n[i] * np.clip(.014 - gap, 0, .05)[:, None] * (np.linalg.norm(line - cloth["rest"][i], axis=1) < .05)[:, None]
            for _ in range(14):
                line[1:-1] = .5 * line[1:-1] + .25 * (line[2:] + line[:-2])
    return line


def merge(parts, weights_of, person):
    pts, quads, uvs, base = [], [], [], 0
    for p, q, uv in parts:
        pts.append(p); quads.append(q + base); uvs.append(uv); base += len(p)
    pts = np.concatenate(pts)
    w = np.zeros((len(pts), len(person.bones)))
    fall = weights_of(pts)
    w[:, person.index["head"]] = fall
    w[:, person.index["spine01"]] = 1 - fall
    q = np.concatenate(quads)
    return dict(rest=pts, weights=w, quads=q, quad_uv=q, uv=np.concatenate(uvs), hides=np.zeros(0, int))


def hangs_from_head(person):
    y = person.head[person.index["head"]][1]
    return lambda p: np.clip((p[:, 1] - (y - .10)) / .10, 0, 1)


MEERA_PLAIT = [[.000, -.066, -.156], [.034, -.105, -.200], [.100, -.130, -.175], [.150, -.150, -.090], [.148, -.190, -.005], [.120, -.255, .052], [.098, -.330, .062], [.088, -.410, .058]]


def one_plait(person, parts):
    """The dark core of a long plait from the nape over the left shoulder. `braid` lays the hair over it."""
    return plaits(person, parts, sides=(1,), thick=1.12, turns=8.0, knots=MEERA_PLAIT)


def braid(person, parts, strands=520, points=150):
    """Real hairs over the core of the plait, following each lock, with some that stick out."""
    from people import ribbons
    rng, t = np.random.default_rng(3), np.linspace(0, 1, points)
    line = plait_line(person, 1, np.linspace(0, 1, 170), under_plait(parts), MEERA_PLAIT)
    line = np.stack([np.interp(t, np.linspace(0, 1, 170), line[:, i]) for i in range(3)], 1)
    size = 1.12 * np.interp(t, [0, .1, .8, 1], [.0085, .0100, .0072, .0030])
    steps, normal = [], []
    for i in range(strands * 3):
        phase = t * 2 * np.pi * 8.0 + (i % 3) * 2 * np.pi / 3
        a = rng.random() * 2 * np.pi + phase * .3
        r = size * (.62 + .12 * rng.random()) * (1 + (rng.random() < .10) * rng.random() * .45 * np.sin(phase * .5 + i) ** 2)
        out = np.stack([np.cos(a), np.zeros(points), np.sin(a)], 1)
        steps.append(line + np.stack([np.sin(phase) * size * .95, np.zeros(points), np.sin(2 * phase) * size * .52 + size * .2], 1) + out * r[:, None])
        normal.append([np.cos(a[0]), 0, np.sin(a[0])])
    steps = np.stack(steps)
    g = ribbons(steps, np.zeros((len(steps), len(person.bones))), np.array(normal), .00030, rng)
    fall = hangs_from_head(person)(g["rest"])
    g["weights"][:, person.index["head"]], g["weights"][:, person.index["spine01"]] = fall, 1 - fall
    return g


def studs(person, parts):
    """A tiny gold nose stud and two ear studs."""
    skin, eyes, k = person.rest[:13380], parts["eyes"]["rest"].mean(0), person.spec.get("scale", 1)
    normals = quad_normals(skin, person.quads)
    out = []
    for at, r in (([.0165, -.0385, .016], .0011), ([.0735, -.046, -.098], .0021), ([-.0735, -.046, -.098], .0021)):
        i = np.linalg.norm(skin - (eyes + np.array(at) * k), axis=1).argmin()
        c = skin[i] + normals[i] * r * .5
        a = np.linspace(-1, 1, 9)
        out.append(tube(c + np.stack([np.zeros(9), a * r, np.zeros(9)], 1), r * np.sqrt(np.maximum(1 - a * a, .0004)), 14))
    return merge(out, lambda p: np.ones(len(p)), person)


def shawl(person, parts):
    """A woollen shawl wound twice around the neck, one end hanging down the right side of the chest."""
    neck = person.head[person.index["neck01"]]
    cloth = parts["uniform"]["rest"]
    out = []
    wave = lambda a, b, k: np.sin(a * 3 + k) * .5 + np.sin(a * 7 + b * 2 + k * 2.1) * .3 + np.sin(a * 13 - b * 3 + k) * .2
    for turn, (r0, y0, thick, tall, dip) in enumerate([(.086, .040, .022, .030, .020), (.112, .006, .024, .034, .038)]):
        A, B = np.meshgrid(np.linspace(0, 2 * np.pi, 160, endpoint=False), np.linspace(0, 2 * np.pi, 64, endpoint=False), indexing="ij")
        fold = .0042 * np.sin(B * 6 + 2.2 * np.sin(A * 2 + turn) + A) + .0035 * wave(A, B, turn)
        r = r0 + (thick + fold) * np.cos(B) + .006 * wave(A, 0, turn + 4)
        y = y0 + (tall + fold) * np.sin(B) - dip * np.cos(A) * (1 + .3 * np.sin(A)) + .005 * wave(A, 0, turn + 9)
        pts = neck + np.stack([np.sin(A) * r * 1.08, y, np.cos(A) * r + .012], -1)
        q = np.array([(i * 64 + j, ((i + 1) % 160) * 64 + j, ((i + 1) % 160) * 64 + (j + 1) % 64, i * 64 + (j + 1) % 64) for i in range(160) for j in range(64)])
        out.append((pts.reshape(-1, 3), q, np.stack([A.ravel() / 6.28, B.ravel() / 6.28], 1)))
    # The hanging end lies on the jacket
    n, tree = quad_normals(cloth, parts["uniform"]["quads"]), cKDTree(cloth)
    U, V = np.meshgrid(np.linspace(-1, 1, 60), np.linspace(0, 1, 90), indexing="ij")
    x = -.074 + U * (.040 + .012 * V) - .012 * V
    pts = neck + np.stack([x, -.030 - .300 * V + .006 * np.sin(U * 9), .135 + .02 * V], -1)
    flat = pts.reshape(-1, 3)
    for _ in range(3):
        d, i = tree.query(flat, k=8)
        base, up = cloth[i].mean(1), n[i].mean(1)
        up /= np.linalg.norm(up, axis=1, keepdims=True)
        flat[:, 2] += (.010 - ((flat - base) * up).sum(1)) * .9
    pts = flat.reshape(pts.shape)
    for _ in range(12):
        pts[1:-1, :, 2] = (pts[2:, :, 2] + pts[:-2, :, 2] + 2 * pts[1:-1, :, 2]) / 4
        pts[:, 1:-1, 2] = (pts[:, 2:, 2] + pts[:, :-2, 2] + 2 * pts[:, 1:-1, 2]) / 4
    pts[..., 2] += .0075 * np.sin(U * 10 + 1.5 * np.sin(V * 4)) * (1 - .35 * V) + .006
    q = np.array([(i * 90 + j, i * 90 + j + 1, (i + 1) * 90 + j + 1, (i + 1) * 90 + j) for i in range(59) for j in range(89)])
    out.append((pts.reshape(-1, 3), q, np.stack([U.ravel(), V.ravel()], 1)))
    return merge(out, lambda p: np.zeros(len(p)), person)


def under_plait(parts):
    """What a plait lies on: the garment, and a shawl if there is one."""
    a, b = parts["uniform"], parts.get("shawl")
    return a if b is None else dict(rest=np.concatenate([a["rest"], b["rest"]]), quads=np.concatenate([a["quads"], b["quads"] + len(a["rest"])]))


def plaits(person, parts, sides=(1, -1), thick=1.0, turns=6.0, knots=None):
    """Three locks per plait, each a bundle of finer locks, crossing over one another."""
    out, t = [], np.linspace(0, 1, 170)
    for side in sides:
        line = plait_line(person, side, t, under_plait(parts), knots)
        size = thick * np.interp(t, [0, .1, .8, 1], [.0085, .0100, .0072, .0030])
        for lock in range(3):
            phase = t * 2 * np.pi * turns + lock * 2 * np.pi / 3
            weave = line + np.stack([np.sin(phase) * size * .95, np.zeros(170), np.sin(2 * phase) * size * .52 + size * .2], 1)
            for f in range(9):
                a = f / 9 * 2 * np.pi
                r = size * .52
                fine = weave + np.stack([np.cos(a + phase * .3) * r * .72, np.zeros(170), np.sin(a + phase * .3) * r * .72], 1)
                out.append(tube(fine, size * .23, 7, f / 9))
        tail = line[-1] + np.stack([np.zeros(12), -np.linspace(0, .045, 12), np.zeros(12)], 1)
        for f in range(16):
            a = f * 2.4
            out.append(tube(tail + np.array([np.cos(a), 0, np.sin(a)]) * np.linspace(.002, .007, 12)[:, None] * (.4 + .6 * (f % 4) / 3), np.linspace(.0016, .0003, 12), 6, f / 16))
    return merge(out, hangs_from_head(person), person)


def hair_ribbons(person, parts):
    """Red school ribbons: a bow at the end of each plait."""
    out = []
    for side in (1, -1):
        end = plait_line(person, side, np.linspace(0, 1, 170), parts['uniform'])[-6]
        t = np.linspace(0, 2 * np.pi, 40)
        for s in (1, -1):
            loop = np.stack([s * (.021 * (1 - np.cos(t)) / 2 + .002), .010 * np.sin(t) + .004 * (1 - np.cos(t)) / 2, .009 + .004 * np.sin(t / 2)], 1)
            out.append(strip(end + loop, [0, 0, 1.0], .0052))
            drop = np.linspace(0, 1, 16)
            out.append(strip(end + np.stack([s * (.004 + .013 * drop), -.040 * drop, .009 - .002 * drop + .002 * np.sin(drop * 7)], 1), [1.0, .3 * s, 0], .0048))
        a = np.linspace(0, 2 * np.pi, 24)
        out.append(strip(end + np.stack([np.cos(a) * .0085, np.zeros(24), np.sin(a) * .0085], 1), [0, 1.0, 0], .0050))
    return merge(out, hangs_from_head(person), person)


def strip(line, across, half):
    across = np.array(across) / np.linalg.norm(across)
    pts = np.stack([line - across * half, line, line + across * half], 1).reshape(-1, 3)
    m = len(line)
    q = np.array([(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4, i * 3 + j + 3) for i in range(m - 1) for j in range(2)])
    return pts, q, np.array([(i / m, j / 2) for i in range(m) for j in range(3)])


def bag_strap(person, parts):
    k = person.spec.get("scale", 1)
    return ribbon_on(person, parts["uniform"], [(.105 * k, 1.462 * k, 1), (.07 * k, 1.38 * k, 1), (0, 1.25 * k, 1), (-.08 * k, 1.12 * k, 1), (-.155 * k, .985 * k, 1)], .013, .004)


# ---------------------------------------------------------------- the cast

INDIAN_MAN = {"macrodetails/caucasian-male-young": .52, "macrodetails/african-male-young": .22, "macrodetails/asian-male-young": .26}
FACE = {"eyes": "eyes_high-poly", "lashes": "eyelashes_eyelashes02"}
UNIFORM = {"uniform": "outfit_male_casualsuit01", "shoes": "shoes_shoes06"}

CAST = {
    "kishan": dict(
        shape={**{k: v * .8 for k, v in INDIAN_MAN.items()}, "macrodetails/caucasian-male-old": .12, "macrodetails/african-male-old": .08,
               "macrodetails/universal-male-young-averagemuscle-minweight": .55, "macrodetails/universal-male-young-averagemuscle-averageweight": .45},
        face={"head/head-fat-decr": .35, "head/head-oval": .3, "cheek/*-cheek-bones-incr": .35, "cheek/*-cheek-volume-decr": .35,
              "eyes/*-eye-bag-incr": .55, "nose/nose-hump-incr": .30, "nose/nose-scale-vert-incr": .15, "chin/chin-width-decr": .2,
              "eyebrows/eyebrows-trans-down": .2, "ears/*-ear-wing-incr": .25},
        expression={"eyebrows-*-inner-up": .35, "eye-*-slit": .12, "mouth-depression": .12},
        wear={**FACE, **UNIFORM},
        cloth=("uniform", "shoes"),
        strands={"moustache": {**MOUSTACHE, "count": 5200, "length": .0082, "width": .00012}, "stubble": STUBBLE, "brows": {**BROWS, "where": scarred_brow, "count": 2600},
                 "hair": dict(where=scalp(.004), flow=side_parting, count=44000, length=lambda p: np.interp(p[:, 1], [-.05, .02, .07], [.012, .022, .068]),
                              lift=.016, mess=.10, clump=.16, width=.00010)},
        extra={"strap": bag_strap},
        pose="stand", scale=.965),
    "tukaram": dict(
        shape={"macrodetails/caucasian-male-old": .42, "macrodetails/african-male-old": .16, "macrodetails/asian-male-old": .10,
               **{k: v * .32 for k, v in INDIAN_MAN.items()},
               "macrodetails/universal-male-young-averagemuscle-averageweight": 1},
        face={"head/head-square": .25, "head/head-fat-incr": .1, "eyes/*-eye-bag-incr": .8, "nose/nose-scale-horiz-incr": .3,
              "nose/nose-hump-incr": .35, "ears/*-ear-scale-incr": .3, "neck/neck-double-incr": .25, "eyebrows/eyebrows-trans-down": .3},
        expression={"eyebrows-*-down": .25, "eye-*-slit": .22, "mouth-depression": .25},
        wear={**FACE, **UNIFORM},
        cloth=("uniform", "shoes"),
        strands={"moustache": {**MOUSTACHE, "count": 4200, "length": .0155}, "stubble": {**STUBBLE, "count": 11000, "length": .0021},
                 "brows": {**BROWS, "count": 1900, "length": .012, "mess": .3},
                 "hair": dict(where=under_cap, flow=lambda p, n: np.tile([0, -.8, -.6], (len(p), 1)), count=17000, length=lambda p: np.full(len(p), .017),
                              lift=.007, mess=.2, width=.00009)},
        extra={"cap": gandhi_cap},
        pose="stand", scale=.95),
    # The Village Under the Lake
    "meera": dict(
        shape={"macrodetails/caucasian-female-young": .52, "macrodetails/african-female-young": .18, "macrodetails/asian-female-young": .30,
               "macrodetails/universal-female-young-averagemuscle-averageweight": .6, "macrodetails/universal-female-young-averagemuscle-minweight": .4},
        face={"head/head-oval": .4, "eyes/*-eye-bag-incr": .25, "nose/nose-hump-incr": .12, "nose/nose-scale-vert-incr": .10, "mouth/mouth-lowerlip-volume-incr": .25, "mouth/mouth-upperlip-volume-incr": .25, "cheek/*-cheek-bones-incr": .25,
              "eyebrows/eyebrows-trans-down": .15,
              "head/head-fat-decr": .25, "chin/chin-width-decr": .35, "head/head-scale-horiz-decr": .22, "chin/chin-bones-decr": .3, "eyes/*-eye-scale-incr": .16, "cheek/*-cheek-inner-incr": .2},
        expression={"eyebrows-*-inner-up": .30, "eye-*-slit": .08, "mouth-open": .06},
        wear={**FACE, "uniform": "outfit_male_casualsuit05", "shoes": "shoes_shoes06"},
        cloth=("uniform", "shoes"),
        strands={"brows": {**BROWS, "where": shaped_brow, "exact": True, "count": 2300, "length": .0062, "mess": .07, "lift": .18, "width": .00006},
                 "hair": dict(where=lambda p, n: soft_scalp(p, n) * (1 + 7 * (np.abs(p[:, 0]) < .004) * (p[:, 1] > .05)), exact=True, flat=lambda p: .12 + .88 * np.clip(np.abs(p[:, 0]) / .03, 0, 1) ** .7, flow=to_nape, count=62000, length=lambda p: np.linalg.norm(p - NAPE, axis=1) * 1.25,
                              lift=.019, mess=.11, clump=.16, width=.00020, segments=10, press=.02),
                 # Short hair that has worked loose around the face
                 "loose": dict(where=lambda p, n: soft_scalp(p, n) * (p[:, 2] > -.09) * (np.abs(p[:, 0]) > .02), flow=lambda p, n: to_nape(p, n) + np.array([0, -.75, .35]) * (np.abs(p[:, :1]) > .035), count=900, cling=.75,
                               length=lambda p: np.interp(np.abs(p[:, 0]), [.03, .06], [.03, .085]), lift=.010, mess=.36, clump=.35, width=.00006, segments=14)},
        extra={"shawl": shawl, "plaits": one_plait, "braid": braid, "gold": studs},
        pose="stand", scale=.97),
    "pinu": dict(
        shape={"macrodetails/caucasian-female-child": .5, "macrodetails/african-female-child": .2, "macrodetails/asian-female-child": .3,
               "macrodetails/universal-female-child-averagemuscle-averageweight": .6, "macrodetails/universal-female-child-averagemuscle-minweight": .4},
        face={ "head/head-oval": .3},
        expression={"mouth-corner-puller": .1, "eye-*-slit": .16},
        wear={**FACE, "uniform": "outfit_female_elegantsuit01", "shoes": "shoes_shoes03"},
        cloth=("uniform", "shoes"),
        strands={"brows": {**BROWS, "count": 1900, "length": .006, "width": .00006},
                 "hair": dict(where=scalp(.0), flow=to_plaits, count=30000, length=lambda p: np.linalg.norm(p - np.stack([np.where(p[:, 0] >= 0, .058, -.058), np.full(len(p), -.052), np.full(len(p), -.135)], 1), axis=1) * 1.25,
                              lift=.008, mess=.03, clump=.05, width=.00010, segments=12, press=.02)},
        extra={"plaits": plaits, "ribbons": hair_ribbons},
        hem=(.62, .55),
        pose="stand", scale=1.05),
}

POSES = {
    "rest": {
        "upperarm01.L": [.20, -.97, .02], "upperarm02.L": [.20, -.97, .02], "lowerarm01.L": [.08, -.97, .20], "lowerarm02.L": [.08, -.97, .20], "wrist.L": [.02, -.97, .20],
        "upperarm01.R": [-.20, -.97, .02], "upperarm02.R": [-.20, -.97, .02], "lowerarm01.R": [-.08, -.97, .20], "lowerarm02.R": [-.08, -.97, .20], "wrist.R": [-.02, -.97, .20],
        "upperleg01.L": [.05, -1, .01], "upperleg02.L": [.05, -1, .01], "lowerleg01.L": [.01, -1, -.03], "lowerleg02.L": [.01, -1, -.03],
        "upperleg01.R": [-.05, -1, .01], "upperleg02.R": [-.05, -1, .01], "lowerleg01.R": [-.01, -1, -.03], "lowerleg02.R": [-.01, -1, -.03],
    },
    "stand": {},
    # Conductor in a moving bus: one hand up on the rail, weight on one leg, looking down the aisle.
    "rail": {
        "upperarm01.L": [.55, .62, .30], "upperarm02.L": [.45, .75, .30], "lowerarm01.L": [-.18, .95, .22], "lowerarm02.L": [-.18, .95, .22], "wrist.L": [-.10, .97, .12], ("curl", "L"): 1.15,
        "upperarm01.R": [-.26, -.95, .10], "upperarm02.R": [-.26, -.95, .14], "lowerarm01.R": [.28, -.52, .80], "lowerarm02.R": [.28, -.52, .80], "wrist.R": [.30, -.45, .82], ("curl", "R"): .7,
        "spine03": (.03, .05, .02), "neck01": (.05, -.10, 0), "head": (.06, -.12, .03),
        "upperleg01.R": [-.13, -.98, .10], "upperleg02.R": [-.13, -.98, .10], "lowerleg01.R": [-.03, -1, -.07], "lowerleg02.R": [-.03, -1, -.07],
    },
    # Meera, turned to the telephone that cannot ring.
    "hear": {
        "spine03": (.03, .06, 0), "neck01": (.05, .12, 0), "head": (.10, .20, -.03), "eye.L": (.05, .20, 0), "eye.R": (.05, .20, 0),
    },
    # A telephone receiver held to the right ear, the other hand on the desk.
    "phone": {
        "upperarm01.R": [-.30, -.88, .38], "upperarm02.R": [-.30, -.88, .38], "lowerarm01.R": [.22, .93, .28], "lowerarm02.R": [.22, .93, .28], "wrist.R": [.30, .93, .10, 1.2], ("curl", "R"): 1.0,
        "upperarm01.L": [.20, -.86, .46], "upperarm02.L": [.20, -.86, .46], "lowerarm01.L": [-.10, -.46, .88], "lowerarm02.L": [-.10, -.46, .88], "wrist.L": [-.10, -.30, .95, -1.1], ("curl", "L"): .2,
        "neck01": (.04, .10, 0), "head": (.05, .22, .03),
    },
    # Hands at ten and two on a big, nearly flat steering wheel.
    "drive": {
        "upperleg01.L": [.16, -.05, 1], "upperleg02.L": [.16, -.05, 1], "lowerleg01.L": [.02, -.88, .46], "lowerleg02.L": [.02, -.88, .46], "foot.L": [.05, -.45, .9],
        "upperleg01.R": [-.16, -.05, 1], "upperleg02.R": [-.16, -.05, 1], "lowerleg01.R": [-.02, -.88, .46], "lowerleg02.R": [-.02, -.88, .46], "foot.R": [-.05, -.45, .9],
        "upperarm01.L": [.25, -.78, .55], "upperarm02.L": [.25, -.78, .55], "lowerarm01.L": [-.16, .16, .97], "lowerarm02.L": [-.16, .16, .97], "wrist.L": [-.18, -.05, .97, -.5], ("curl", "L"): 1.05,
        "upperarm01.R": [-.25, -.78, .55], "upperarm02.R": [-.25, -.78, .55], "lowerarm01.R": [.16, .16, .97], "lowerarm02.R": [.16, .16, .97], "wrist.R": [.18, -.05, .97, .5], ("curl", "R"): 1.05,
        "spine03": (.10, 0, 0), "neck01": (-.02, 0, 0), "head": (.0, .04, 0),
    },
    # Sitting on a stool and drawing on a table in front.
    "draw": {
        "upperleg01.L": [.10, -.08, 1], "upperleg02.L": [.10, -.08, 1], "lowerleg01.L": [.02, -1, .02], "lowerleg02.L": [.02, -1, .02], "foot.L": [.05, -.25, .97],
        "upperleg01.R": [-.10, -.08, 1], "upperleg02.R": [-.10, -.08, 1], "lowerleg01.R": [-.02, -1, .02], "lowerleg02.R": [-.02, -1, .02], "foot.R": [-.05, -.25, .97],
        "upperarm01.L": [.34, -.80, .48], "upperarm02.L": [.34, -.80, .48], "lowerarm01.L": [-.62, -.10, .78], "lowerarm02.L": [-.62, -.10, .78], "wrist.L": [-.72, -.10, .68, -1.1], ("curl", "L"): .25,
        "upperarm01.R": [-.30, -.78, .55], "upperarm02.R": [-.30, -.78, .55], "lowerarm01.R": [.34, -.10, .93], "lowerarm02.R": [.34, -.10, .93], "wrist.R": [.30, -.18, .93, 1.0], ("curl", "R"): .85,
        "spine04": (.10, 0, 0), "spine03": (.10, 0, 0), "spine02": (.08, 0, 0), "neck01": (.20, 0, 0), "head": (.22, .04, .04),
    },
}

from village_cast import VILLAGE  # noqa: E402  (it uses the helpers above)

CAST.update(VILLAGE)
