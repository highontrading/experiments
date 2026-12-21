"""Assemble four rendered tiles into the designed 2x2 frame (used by tools/grid.js).

frame options (grid json "frame"): gap, margin, radius, bg "#hex" (or two colours for a soft vertical blend),
intro / outro: how the grid assembles and leaves (always as a full 2x2): rise, scale, spread, curtain, slide, wipe, deal, zoom, blinds, drop
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
cv2.setNumThreads(1)
W, H, FPS = 1080, 1920, 30


def hexc(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (4, 2, 0)], np.float32)


def seg(x, a, b):
    return min(1.0, max(0.0, (x - a) / (b - a)))


oquint = lambda p: 1 - (1 - p) ** 5
iquint = lambda p: p ** 4


def main():
    show, job, out, mode, frames = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
    fr = show.get("frame", {}); gap, mx, rad = fr.get("gap", 14), fr.get("margin", 16), fr.get("radius", 26)
    T = show.get("T", 25); cw = round((W - 2 * mx - gap) / 2); ch = round(cw * 16 / 9); my = (H - 2 * ch - gap) / 2
    bg = fr.get("bg", "#0A0A0C"); bg = [bg, bg] if isinstance(bg, str) else bg
    a, b = hexc(bg[0]), hexc(bg[1]); ramp = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]
    BG = np.broadcast_to(a + (b - a) * ramp, (H, W, 3)).astype(np.float32)
    ss = 4; m = np.zeros((ch * ss, cw * ss), np.uint8); r = rad * ss
    if rad:
        cv2.rectangle(m, (r, 0), (cw * ss - r - 1, ch * ss), 255, -1); cv2.rectangle(m, (0, r), (cw * ss, ch * ss - r - 1), 255, -1)
        for cx in (r, cw * ss - r - 1):
            for cy in (r, ch * ss - r - 1):
                cv2.circle(m, (cx, cy), r, 255, -1)
    else:
        m[:] = 255
    MASK = cv2.resize(m, (cw, ch), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    pos = [(mx + (i % 2) * (cw + gap), my + (i // 2) * (ch + gap)) for i in range(4)]
    kin, kout = fr.get("intro", "rise"), fr.get("outro", "scale")

    def trans(kind, i, u):     # u = 1 in place, 0 away.  -> dx, dy, scale, alpha, clip(l,t,r,b as fractions)
        c, rw = i % 2, i // 2; v = 1 - u; sx, sy = (-1 if c == 0 else 1), (-1 if rw == 0 else 1)
        full = (0, 0, 1, 1)
        if kind == "rise": return 0, v * 520, 1, min(1, u * 2.2), full
        if kind == "drop": return 0, -v * (H * .6), 1, min(1, u * 3), full
        if kind == "scale": return 0, 0, .82 + .18 * u, min(1, u * 1.6), full
        if kind == "spread": return -sx * v * (cw / 2 + gap), -sy * v * (ch / 2 + gap), .4 + .6 * u, min(1, u * 3), full
        if kind == "slide": return sx * v * (cw + 80), 0, 1, 1, full
        if kind == "cross": return (sx * v * (cw + 80) if rw == 0 else 0) if c == rw else 0, (sy * v * (ch + 80) if c != rw else (0 if rw == 0 else sy * v * (ch + 80))), 1, 1, full
        if kind == "curtain": return 0, 0, 1, 1, (.5 - .5 * u, 0, .5 + .5 * u, 1)
        if kind == "wipe": return 0, 0, 1, 1, ((0, 0, 1, u) if c == 0 else (0, 1 - u, 1, 1))
        if kind == "center": return 0, 0, 1, 1, ((1 - u if c == 0 else 0), (1 - u if rw == 0 else 0), (1 if c == 0 else u), (1 if rw == 0 else u))
        if kind == "zoom": return sx * v * 260, sy * v * 420, 1 + .5 * v, min(1, u * 1.8), full
        return 0, 0, 1, u, full

    def compose(k, f):
        t = f / FPS; can = BG.copy()
        for i in range(4):
            im = cv2.imread(os.path.join(job, f"t{i}", f"{k + 1:05d}.jpg"))
            if im.shape[:2] != (ch, cw):
                im = cv2.resize(im, (cw, ch), interpolation=cv2.INTER_AREA)
            order = fr.get("order", [0, 1, 3, 2])[i]
            uo = seg(t, T - .62 + (3 - order) * .04, T - .08)
            kind, u = (kout, 1 - iquint(uo)) if t > T / 2 else (kin, oquint(seg(t, .02 + order * .07, .72 + order * .07)))
            dx, dy, sc, al, cl = trans(kind, i, u) if u < 1 else (0, 0, 1, 1, (0, 0, 1, 1))
            if al <= 0.002:
                continue
            x, y = pos[i][0] + dx, pos[i][1] + dy; mk = MASK
            if cl != (0, 0, 1, 1):
                mk = MASK.copy(); X = np.arange(cw) + .5; Y = np.arange(ch) + .5
                mk *= np.clip(X - cl[0] * cw + .5, 0, 1)[None] * np.clip(cl[2] * cw - X + .5, 0, 1)[None] * np.clip(Y - cl[1] * ch + .5, 0, 1)[:, None] * np.clip(cl[3] * ch - Y + .5, 0, 1)[:, None]
            if sc == 1 and dx == 0 and dy == 0 and float(y).is_integer():
                yi, xi = int(y), int(x); reg = can[yi:yi + ch, xi:xi + cw]
                reg += (im.astype(np.float32) - reg) * (mk * al)[..., None]
            else:
                M = np.float32([[sc, 0, x + cw / 2 * (1 - sc)], [0, sc, y + ch / 2 * (1 - sc)]])
                wi = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); wm = cv2.warpAffine(mk * al, M, (W, H), flags=cv2.INTER_LINEAR)
                can += (wi.astype(np.float32) - can) * wm[..., None]
        return np.clip(can, 0, 255).astype(np.uint8)

    if frames != "all":
        fs = json.loads(frames)
        ims = [compose(k, f) for k, f in enumerate(fs)] if mode == "grid" else [cv2.imread(os.path.join(job, "t" + mode[4:], f"{k + 1:05d}.jpg")) for k in range(len(fs))]
        cols = min(len(ims), 6 if mode != "grid" else 4)
        while len(ims) % cols:
            ims.append(np.zeros_like(ims[0]))
        rows = [np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)]
        sh = np.vstack(rows); k = min(1.0, 2000 / sh.shape[1]); cv2.imwrite(out, cv2.resize(sh, None, fx=k, fy=k, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 88]); return
    N = round(T * FPS)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709",
                            "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    with ThreadPoolExecutor(4) as ex:
        for s in range(0, N, 32):
            for im in ex.map(lambda f: compose(f, f), range(s, min(N, s + 32))):
                enc.stdin.write(im.tobytes())
    enc.stdin.close(); enc.wait()


if __name__ == "__main__":
    main()
