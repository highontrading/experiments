#!/usr/bin/env python3
"""VIBE FX quad showcase compositor: 4 colour panels x 3 effects, centre CTA badge."""
import json, math, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS, DUR = 1080, 1920, 30, 30.0
NF = int(DUR * FPS)
M, G, R = 16, 12, 30                      # outer margin, gutter, corner radius
PW, PH = (W - 2 * M - G) // 2, (H - 2 * M - G) // 2   # 520 x 940
POS = [(M, M), (M + PW + G, M), (M, M + PH + G), (M + PW + G, M + PH + G)]
ORDER = ['pink', 'dark', 'red', 'purple']   # TL TR BL BR
BG = (10, 10, 11)
IVORY = (242, 237, 227)
INK = (10, 10, 11)
EMBER = (255, 90, 31)
FX0, FX1 = 0.55, 27.4                     # effects window
END = 27.4
SPEED = 0.86
TR = 0.30                                  # push transition length
STAG = 0.36                                # per panel stagger

F = '/usr/share/fonts/'
f_mono = lambda s: ImageFont.truetype(F + 'truetype/jetbrains-mono/JetBrainsMono-Medium.ttf', s)
f_monob = lambda s: ImageFont.truetype(F + 'truetype/jetbrains-mono/JetBrainsMono-Bold.ttf', s)
f_disp = lambda s: ImageFont.truetype(F + 'opentype/inter/InterDisplay-ExtraBold.otf', s)
f_inter = lambda s: ImageFont.truetype(F + 'opentype/inter/Inter-SemiBold.otf', s)
f_ser = lambda s: ImageFont.truetype('/tmp/qd/fonts/InstrumentSerif-Regular.ttf', s)
f_seri = lambda s: ImageFont.truetype('/tmp/qd/fonts/InstrumentSerif-Italic.ttf', s)

def ease(x):
    x = min(max(x, 0.0), 1.0)
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def eout(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3
def eback(x):
    x = min(max(x, 0.0), 1.0); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def load_clip(cid):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'/tmp/qd/clips/{cid}.mp4', '-vf',
                        f'scale=-2:{PH}:flags=lanczos,crop={PW}:{PH},fps=30', '-f', 'rawvideo',
                        '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, PH, PW, 3)
    top = a[:, 40:150:4, ::4].astype(np.float32)
    mid = top[len(a) // 2]
    d = np.abs(top - mid).mean(axis=(1, 2, 3))
    ok = np.where(d < 2.5)[0]
    h0, h1 = 4, len(a) - 4
    if len(ok) and ok[-1] - ok[0] >= 18:
        h0, h1 = min(int(ok[0]), 12), max(int(ok[-1]) + 1, len(a) - 10)
    return a[h0:h1]

def rr_mask(w, h, r, ss=4):
    m = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], r * ss, fill=255)
    return np.asarray(m.resize((w, h), Image.LANCZOS)).astype(np.float32)[..., None] / 255

def spaced(draw, xy, text, font, fill, track, anchor_center=True):
    widths = [draw.textlength(ch, font=font) for ch in text]
    total = sum(widths) + track * (len(text) - 1)
    x, y = xy
    if anchor_center: x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=font, fill=fill, anchor='lm')
        x += w + track
    return total

# ---------- badge ----------
def make_badge(D=600, ss=2):
    """Returns (static RGBA, ring RGBA to rotate, shadow RGBA) at size D (badge drawn for diameter D*0.5... scaled later)."""
    S = D * ss; c = S / 2
    r_out, r_band, r_in = S * 0.47, S * 0.355, S * 0.34
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(base)
    d.ellipse([c - r_out, c - r_out, c + r_out, c + r_out], fill=(14, 14, 15, 255))
    d.ellipse([c - r_out, c - r_out, c + r_out, c + r_out], outline=(255, 255, 255, 40), width=int(2 * ss))
    d.ellipse([c - r_band, c - r_band, c + r_band, c + r_band], outline=EMBER + (255,), width=int(2.5 * ss))
    d.ellipse([c - r_in, c - r_in, c + r_in, c + r_in], fill=IVORY + (255,))
    # inner text
    d.text((c, c - S * 0.165), 'COMMENT', font=f_monob(int(S * 0.046)), fill=EMBER + (255,), anchor='mm')
    # letterspaced comment
    d.text((c, c - S * 0.025), 'FX', font=f_disp(int(S * 0.24)), fill=INK + (255,), anchor='mm')
    d.text((c, c + S * 0.115), 'to get it in DM', font=f_seri(int(S * 0.083)), fill=INK + (255,), anchor='mm')
    # tiny arrow line
    d.line([c - S * 0.05, c + S * 0.19, c + S * 0.05, c + S * 0.19], fill=INK + (90,), width=int(1.5 * ss))
    # ring text
    ring = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    txt = 'VIBE FX  •  422 EFFECTS  •  BUILT IN CODE  •  '
    txt = txt * 2
    font = f_mono(int(S * 0.045)); rt = (r_out + r_band) / 2
    n = len(txt)
    for i, ch in enumerate(txt):
        if ch == ' ': continue
        ang = 2 * math.pi * i / n - math.pi / 2
        g = Image.new('RGBA', (int(S * 0.08), int(S * 0.08)), (0, 0, 0, 0))
        col = EMBER + (255,) if ch == '•' else IVORY + (225,)
        ImageDraw.Draw(g).text((g.width / 2, g.height / 2), ch, font=font, fill=col, anchor='mm')
        g = g.rotate(-math.degrees(ang) - 90, resample=Image.BICUBIC)
        x = c + rt * math.cos(ang) - g.width / 2; y = c + rt * math.sin(ang) - g.height / 2
        ring.alpha_composite(g, (int(x), int(y)))
    sh = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([c - r_out * 1.02, c - r_out * 0.98, c + r_out * 1.02, c + r_out * 1.06], fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(S * 0.03))
    glow = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse([c - r_out, c - r_out, c + r_out, c + r_out], outline=EMBER + (150,), width=int(S * 0.012))
    glow = glow.filter(ImageFilter.GaussianBlur(S * 0.02))
    rs = lambda im: im.resize((D, D), Image.LANCZOS)
    return rs(base), rs(ring), rs(sh), rs(glow)

def pill(text, font, padx=26, h=56, dot=True, fill=(12, 12, 13, 215), col=IVORY, track=3):
    tmp = ImageDraw.Draw(Image.new('RGBA', (10, 10)))
    tw = sum(tmp.textlength(ch, font=font) for ch in text) + track * (len(text) - 1)
    w = int(tw + 2 * padx + (26 if dot else 0))
    ss = 3
    im = Image.new('RGBA', (w * ss, h * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], h * ss // 2, fill=fill, outline=(255, 255, 255, 38), width=ss)
    im = im.resize((w, h), Image.LANCZOS); d = ImageDraw.Draw(im)
    x0 = padx
    if dot:
        d.ellipse([padx, h / 2 - 5, padx + 10, h / 2 + 5], fill=EMBER + (255,)); x0 += 26
    spaced(d, (x0, h / 2), text, font, col + (255,), track, anchor_center=False)
    return im

def end_card(n_fx):
    """Static RGBA for end card text layers (headline + comment pill)."""
    L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    # headline
    f1 = f_ser(124); f2 = f_seri(124)
    a = 'Want all '; b = f'{n_fx}?'
    wa = d.textlength(a, font=f1); wb = d.textlength(b, font=f2)
    x = W / 2 - (wa + wb) / 2
    d.text((x, 560), a, font=f1, fill=IVORY + (255,), anchor='ls')
    d.text((x + wa, 560), b, font=f2, fill=IVORY + (255,), anchor='ls')
    return L

def comment_box():
    w, h, ss = 640, 116, 3
    im = Image.new('RGBA', (w * ss, h * ss), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], 30 * ss, fill=(18, 18, 20, 235), outline=(255, 255, 255, 45), width=2 * ss)
    im = im.resize((w, h), Image.LANCZOS); d = ImageDraw.Draw(im)
    d.ellipse([24, 30, 80, 86], fill=(44, 44, 48, 255))
    d.text((52, 58), 'Y', font=f_inter(26), fill=IVORY + (255,), anchor='mm')
    d.text((102, 40), 'you', font=f_inter(22), fill=IVORY + (220,), anchor='lm')
    d.text((150, 40), 'now', font=f_inter(22), fill=(150, 150, 155, 255), anchor='lm')
    d.text((102, 78), 'FX', font=f_disp(40), fill=IVORY + (255,), anchor='lm')
    # heart
    hx, hy = w - 56, 58
    d.ellipse([hx - 14, hy - 12, hx, hy + 2], fill=EMBER + (255,)); d.ellipse([hx - 2, hy - 12, hx + 12, hy + 2], fill=EMBER + (255,))
    d.polygon([(hx - 14, hy - 3), (hx + 12, hy - 3), (hx - 1, hy + 14)], fill=EMBER + (255,))
    return im

def paste(canvas, im, cx, cy, scale=1.0, alpha=1.0, rot=0.0):
    """Composite RGBA PIL image onto float canvas centred at cx,cy."""
    if alpha <= 0.003 or scale <= 0.01: return
    if rot: im = im.rotate(rot, resample=Image.BICUBIC)
    if abs(scale - 1) > 1e-3:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.BICUBIC)
    a = np.asarray(im).astype(np.float32)
    x0 = int(round(cx - im.width / 2)); y0 = int(round(cy - im.height / 2))
    x1, y1 = x0 + im.width, y0 + im.height
    sx0, sy0 = max(0, -x0), max(0, -y0); x0c, y0c = max(0, x0), max(0, y0)
    x1c, y1c = min(W, x1), min(H, y1)
    if x1c <= x0c or y1c <= y0c: return
    sub = a[sy0:sy0 + (y1c - y0c), sx0:sx0 + (x1c - x0c)]
    al = sub[..., 3:4] / 255 * alpha
    canvas[y0c:y1c, x0c:x1c] = canvas[y0c:y1c, x0c:x1c] * (1 - al) + sub[..., :3] * al

def render(reel_idx, plan, hooks, out):
    hook = hooks[reel_idx]
    NS = len(plan['pink'][reel_idx]); LS = (FX1 - FX0) / NS
    cache = {}
    def getclip(bg, kk):
        key = (bg, kk)
        if key not in cache:
            cache[key] = load_clip(plan[bg][reel_idx][kk]['id'])
            for kq in [q for q in cache if q[0] == bg and q[1] < kk - 1]: del cache[kq]
        return cache[key]
    mask = rr_mask(PW, PH, R)
    edge = np.zeros((PH, PW, 1), np.float32)  # hairline
    m2 = rr_mask(PW - 2, PH - 2, R - 1)
    edge[1:-1, 1:-1] = m2
    hair = np.clip(mask - edge, 0, 1)
    badge, ring, shadow, glow = make_badge(600)
    hookp = pill(hook['pill'], f_monob(22))
    wm = pill('@ideabro.studio', f_mono(21), padx=20, h=44, dot=True, fill=(12, 12, 13, 190), col=IVORY, track=1)
    endL = end_card(NS * 4); cbox = comment_box()
    sub = Image.new('RGBA', (W, 80), (0, 0, 0, 0)); ds = ImageDraw.Draw(sub)
    ds.text((W / 2, 40), "Comment FX and I'll send the effects in your DM", font=f_inter(32), fill=IVORY + (235,), anchor='mm')
    BD = 316  # badge diameter in main phase
    ffm = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS),
                            '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
                            '-x264-params', 'keyint=30', out], stdin=subprocess.PIPE)
    events = []
    for fi in range(NF):
        t = fi / FPS
        canvas = np.empty((H, W, 3), np.float32); canvas[:] = BG
        endp = ease((t - END) / 0.55)
        for p, bg in enumerate(ORDER):
            off = p * STAG
            bounds = [-9] + [FX0 + kk * LS + off for kk in range(1, NS)] + [99]
            k = 0
            while k < NS - 1 and t >= bounds[k + 1]: k += 1
            def frame_at(kk, tt):
                st = 0.2 if kk == 0 else bounds[kk]
                en = (FX0 + LS + off if kk == 0 else bounds[kk] + LS) + TR
                if kk == NS - 1: en = END + 0.6
                cl = getclip(bg, kk); n = len(cl)
                u = min(max((tt - st) / (en - st), 0.0), 1.0)
                return cl[min(n - 1, int(u * (n - 1) + 0.5))].astype(np.float32)
            cur = frame_at(k, t)
            # push transition from previous slot
            if k > 0 and t < bounds[k] + TR:
                e = ease((t - bounds[k]) / TR)
                prev = frame_at(k - 1, t)
                dy = int(round(e * PH))
                vert = p in (0, 3)
                if vert:
                    img = np.concatenate([prev[dy:], cur[:dy]], axis=0) if dy > 0 else prev
                else:
                    dx = int(round(e * PW))
                    img = np.concatenate([prev[:, dx:], cur[:, :dx]], axis=1) if dx > 0 else prev
                # seam shade
                cur = img
            # intro reveal
            ip = eout((t - p * 0.07) / 0.5)
            sc = 0.9 + 0.1 * ip
            panel = cur
            if endp > 0:
                panel = panel * (1 - 0.62 * endp)
            x, y = POS[p]
            if sc < 0.999:
                im = Image.fromarray(np.clip(panel, 0, 255).astype(np.uint8)).resize((int(PW * sc), int(PH * sc)), Image.BILINEAR)
                mk = Image.fromarray((mask[..., 0] * 255 * ip).astype(np.uint8)).resize(im.size, Image.BILINEAR)
                pa = np.asarray(im).astype(np.float32); ma = np.asarray(mk).astype(np.float32)[..., None] / 255
                cx = x + (PW - im.width) // 2 + int((1 - ip) * (30 if p % 2 == 0 else -30))
                cy = y + (PH - im.height) // 2 + int((1 - ip) * (30 if p < 2 else -30))
                reg = canvas[cy:cy + im.height, cx:cx + im.width]
                canvas[cy:cy + im.height, cx:cx + im.width] = reg * (1 - ma) + pa * ma
            else:
                reg = canvas[y:y + PH, x:x + PW]
                reg[:] = reg * (1 - mask) + panel * mask
                reg[:] = reg * (1 - hair * 0.10) + 255 * hair * 0.10
        if endp > 0:
            # soft blur of the whole grid for end card
            if endp > 0.05:
                bl = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
                bl = bl.filter(ImageFilter.GaussianBlur(6 * endp)).resize((W, H), Image.BILINEAR)
                canvas = canvas * (1 - endp) + np.asarray(bl).astype(np.float32) * endp
        # badge
        bp = eback((t - 0.3) / 0.45)
        beat = 1 + 0.018 * max(0, math.cos(2 * math.pi * (t - 0.3) / 1.0)) ** 8 if t < END else 1
        bscale = (BD / 600) * bp * beat
        bscale = bscale * (1 - endp) + (520 / 600) * endp
        bcy = 960 * (1 - endp) + 900 * endp
        if bp > 0:
            paste(canvas, shadow, 540, bcy + 8, bscale, min(1, bp))
            paste(canvas, glow, 540, bcy, bscale, 0.55 + 0.45 * math.sin(t * 2.4) ** 2)
            paste(canvas, badge, 540, bcy, bscale, min(1, bp))
            paste(canvas, ring, 540, bcy, bscale, min(1, bp), rot=-t * 24)
        # hook pill
        ha = eout((t - 0.45) / 0.35) * (1 - eout((t - 3.1) / 0.35))
        if ha > 0:
            paste(canvas, hookp, 540, 960 - 205 + (1 - ha) * 14, 1, ha)
        # watermark
        wa_main = eout((t - 3.35) / 0.4) * (1 - endp)
        paste(canvas, wm, 540, 960 - 200 + (1 - wa_main) * 10, 1, wa_main)
        if endp > 0:
            paste(canvas, Image.fromarray(np.asarray(endL)), 540, 960, 1, endp)  # full-frame layer
            cbp = eback((t - END - 0.35) / 0.45)
            if cbp > 0: paste(canvas, cbox, 540, 1268 + (1 - min(1, cbp)) * 40, 1, min(1, cbp))
            paste(canvas, sub, 540, 1372 + (1 - eout((t - END - 0.45) / 0.4)) * 20, 1, eout((t - END - 0.45) / 0.4))
            paste(canvas, wm, 540, 1450, 1, eout((t - END - 0.6) / 0.4))
        ffm.stdin.write(np.clip(canvas, 0, 255).astype(np.uint8).tobytes())
    ffm.stdin.close(); ffm.wait()
    # transition times for SFX
    ev = []
    for p in range(4):
        off = p * STAG
        NS = len(plan['pink'][reel_idx]); LS = (FX1 - FX0) / NS
        for k in range(1, NS):
            ev.append((round(FX0 + k * LS + off, 3), p))
    return ev

if __name__ == '__main__':
    i = int(sys.argv[1]); out = sys.argv[2]
    plan = json.load(open('/tmp/qd/plan30.json')); hooks = json.load(open('/tmp/qd/hooks30.json'))
    ev = render(i, plan, hooks, out)
    json.dump(ev, open(out + '.ev.json', 'w'))
