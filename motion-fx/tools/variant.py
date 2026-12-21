"""Make one look of a matted clip for one grid tile: crop, mirror and repaint the studio wall behind the person.

usage: python3 tools/variant.py spec.json outdir      spec: {"clip","flip","zoom","wall":"#hex"|null,"mix":0..1,"gain":1}
The wall colour is replaced while its own light falloff and shadows are kept; the person is left exactly as shot.
Writes outdir/{src/*.jpg, cut/*.png, track.json}.
"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
cv2.setNumThreads(1)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "footage", "m")
W, H = 720, 1280
NOISE = np.random.default_rng(3).random((H, W), np.float32)


def main():
    s, out = json.load(open(sys.argv[1])), sys.argv[2]
    d = os.path.join(ROOT, s["clip"]); z = s.get("zoom", 1.0); flip = s.get("flip", False)
    tr = json.load(open(os.path.join(d, "track.json")))["frames"]; n = len(tr)
    for q in ("src", "cut"):
        os.makedirs(os.path.join(out, q), exist_ok=True)
    med = np.median([r["head"] for r in tr], 0)
    # zoom around the crown (keeps the headroom) and centre the person horizontally
    top = med[1] / 1.5; cx = med[0] / 1.5; ty = s.get("top", med[1]) / 1.5
    M = np.float32([[z, 0, W / 2 - cx * z if z > 1.02 else W / 2 * (1 - z)], [0, z, ty - top * z]])
    M[0, 2] = min(0, max(W - W * z, M[0, 2])); M[1, 2] = min(0, max(H - H * z, M[1, 2]))
    # the seat never moves: one static shape per clip, so graphics behind the person stay behind the seat as well
    seat = np.zeros((H, W), np.uint8); sj = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "seats.json"))).get(s["clip"], {})
    for q in sj.get("poly", []):
        cv2.fillPoly(seat, [np.int32(np.round(np.array(q) * 16))], 255, cv2.LINE_AA, 4)
    for p0, p1, w in sj.get("line", []):
        cv2.line(seat, tuple(p0), tuple(p1), 255, w, cv2.LINE_AA)
    seat = cv2.GaussianBlur(seat, (0, 0), .7)
    wall = None
    if s.get("wall"):
        h = s["wall"].lstrip("#"); wall = np.array([int(h[i:i + 2], 16) for i in (4, 2, 0)], np.float32) / 255
        f0 = cv2.imread(os.path.join(d, "src", "00001.jpg")).astype(np.float32) / 255
        a0 = cv2.imread(os.path.join(d, "mask", "00001.png"), 0)
        lum = f0 @ np.array([.114, .587, .299], np.float32); ref = float(np.median(lum[:H // 2][a0[:H // 2] < 8]))
    mixv, gain = s.get("mix", 0.92), s.get("gain", 1.0)
    key = sj.get("key")          # dark wood between the legs, picked out by brightness: {"box":[x0,y0,x1,y1],"dark":L,"wall":[[y,L],...]}

    def rd(i):
        f, a = cv2.imread(os.path.join(d, "src", f"{i + 1:05d}.jpg")), np.maximum(cv2.imread(os.path.join(d, "mask", f"{i + 1:05d}.png"), 0), seat)
        if key:
            x0, y0, x1, y1 = key["box"]; L = f[y0:y1, x0:x1].astype(np.float32) @ np.array([.114, .587, .299], np.float32) / 255
            hi = np.interp(np.arange(y0, y1), *zip(*key["wall"])).astype(np.float32)[:, None]
            k = np.clip((hi - L) / (hi - key["dark"]), 0, 1); a[y0:y1, x0:x1] = np.maximum(a[y0:y1, x0:x1], np.where(k < .06, 0, k * 255).astype(np.uint8))
        return f, a

    moved = z != 1.0 or M[1, 2]

    def place(v, how):
        if moved: v = cv2.warpAffine(v, M, (W, H), flags=how)
        return v[:, ::-1].copy() if flip else v

    plate = None
    if wall is not None:
        # camera and light never move, so the wall is built once: the median of what shows around the person over the clip
        S = [rd(i) for i in np.linspace(0, n - 1, 25).astype(int)]
        X = np.stack([f for f, _ in S]).astype(np.float32); X[np.stack([cv2.dilate(a, np.ones((9, 9), np.uint8)) >= 6 for _, a in S])] = np.nan
        x = np.empty((H, W, 3), np.float32)
        with np.errstate(all="ignore"):
            import warnings; warnings.simplefilter("ignore")
            for r0 in range(0, H, 80): x[r0:r0 + 80] = np.nanmedian(X[:, r0:r0 + 80], 0)
        far = np.isfinite(x[..., 0]).astype(np.float32); x = np.nan_to_num(x) / 255
        blur = lambda v, q: cv2.resize(cv2.GaussianBlur(cv2.resize(v, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), q), (W, H), interpolation=cv2.INTER_LINEAR)
        fill = np.zeros_like(x); have = np.zeros((H, W), np.float32)          # never-seen wall: grown inwards from what is seen
        for q in (2.25, 6, 18, 60):
            w = blur(far, q); v = blur(x * far[..., None], q) / np.maximum(w, 1e-4)[..., None]; g = np.clip((w - .02) / .1, 0, 1) * (1 - have); fill += v * g[..., None]; have += g
        fill /= np.maximum(have, 1e-4)[..., None]; x = np.where(far[..., None] > 0, x, fill); fm = cv2.GaussianBlur(cv2.erode(far, np.ones((3, 3), np.uint8)), (0, 0), 1.2)[..., None]; x = x * fm + fill * (1 - fm)
        r = np.clip((x @ np.array([.114, .587, .299], np.float32)) / ref, 0, 2.2)[..., None] ** 1.05
        # below the reference the paint darkens with the wall; above it, it lifts towards white
        y = np.where(r <= 1, wall * r, wall + (1 - wall) * np.clip((r - 1) * .55, 0, 1))
        plate = place((x * (1 - mixv) + y * mixv).astype(np.float32) * gain, cv2.INTER_CUBIC) * 255 + (NOISE - .5)[..., None] * 2.4      # a little grain breaks up banding

    def one(i):
        f, a = rd(i); f, a = place(f, cv2.INTER_CUBIC), place(a, cv2.INTER_LINEAR)
        ys, xs = np.where(a[::4, ::4] > 0); b = np.s_[max(0, ys.min() * 4 - 8):min(H, ys.max() * 4 + 12), max(0, xs.min() * 4 - 8):min(W, xs.max() * 4 + 12)]
        fb, ab = f[b], a[b]; al = (ab.astype(np.float32) / 255)[..., None]
        # spill-safe cut-out: pull edge colours from inside the person so no old wall colour rims the hair
        w = cv2.erode(ab, np.ones((5, 5), np.uint8)).astype(np.float32) / 255; ff = fb.astype(np.float32)
        den = cv2.GaussianBlur(w, (0, 0), 3)[..., None]; ins = cv2.GaussianBlur(ff * w[..., None], (0, 0), 3) / np.maximum(den, 1e-3)
        k = np.clip((0.97 - al) / 0.5, 0, 1) * (den > .02) * .8; c = ff + (ins - ff) * k
        src = f
        if plate is not None:
            src = np.clip(plate, 0, 255).astype(np.uint8); ac = np.clip((al - .1) / .86, 0, 1); q = plate[b]; src[b] = np.clip(q + (c - q) * ac + .5, 0, 255).astype(np.uint8)
        cv2.imwrite(os.path.join(out, "src", f"{i + 1:05d}.jpg"), src, [cv2.IMWRITE_JPEG_QUALITY, 94])
        o = np.zeros((H, W, 4), np.uint8); o[b] = np.dstack([np.clip(c, 0, 255).astype(np.uint8) * (ab > 0)[..., None], ab])
        cv2.imwrite(os.path.join(out, "cut", f"{i + 1:05d}.png"), o, [cv2.IMWRITE_PNG_COMPRESSION, 1])

    if s.get("only") is not None:
        for i in s["only"]:
            one(i)
    else:
        with ThreadPoolExecutor(4) as ex:
            list(ex.map(one, range(n)))
    rows = []
    for r in tr:
        cxh, t, hw, ch = r["head"]; x0, y0, x1, y1 = r["body"]
        X = lambda v: v * z + M[0, 2] * 1.5; Y = lambda v: v * z + M[1, 2] * 1.5
        hd = [X(cxh), Y(t), hw * z, Y(ch)]; bd = [X(x0), Y(y0), X(x1), min(1920, Y(y1))]
        if flip:
            hd[0] = 1080 - hd[0]; bd[0], bd[2] = 1080 - bd[2], 1080 - bd[0]
        rows.append({"head": [round(float(v), 1) for v in hd], "body": [round(float(v), 1) for v in bd]})
    json.dump({"fps": 30, "frames": rows}, open(os.path.join(out, "track.json"), "w"))


if __name__ == "__main__":
    main()
