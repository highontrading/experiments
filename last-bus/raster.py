"""SVG -> RGBA numpy via rsvg-convert, at a chosen supersample."""
import os
import subprocess
import hashlib
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "build")
W, H = 1080, 1920
SS = 2   # render at 2x, finish, then downsample


def svg_doc(body, w=W, h=H, ss=SS):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w * ss}" height="{h * ss}">'
            f'{body}</svg>')


def rasterize(body, name, ss=SS):
    os.makedirs(BUILD, exist_ok=True)
    doc = svg_doc(body, ss=ss)
    key = hashlib.md5(doc.encode()).hexdigest()[:10]
    svg = os.path.join(BUILD, f"{name}_{os.getpid()}.svg")
    png = os.path.join(BUILD, f"{name}_{key}.png")
    if not os.path.exists(png):
        with open(svg, "w") as f:
            f.write(doc)
        tmp = f"{png}.{os.getpid()}.tmp"      # per-process temp name: parallel workers may build the same plate
        subprocess.run(["rsvg-convert", svg, "-o", tmp], check=True)
        os.replace(tmp, png)
        os.remove(svg)
    im = Image.open(png).convert("RGBA")
    return np.asarray(im, np.float32) / 255.0


def save(img, path, size=None):
    im = Image.fromarray((np.clip(img[..., :3], 0, 1) * 255 + 0.5).astype(np.uint8))
    if size:
        im = im.resize(size, Image.LANCZOS)
    im.save(path, quality=92)


_MEM = {}


def rasterize_mem(body, ss=SS):
    """per-frame dynamic layers (piped through rsvg-convert, nothing written to disk); a small in-memory cache
    (uint8) catches layers that repeat between drawings (a hand that did not move, a held pose)"""
    k = hashlib.md5(body.encode()).hexdigest() + str(ss)
    if k in _MEM:
        return _MEM[k].astype(np.float32) / 255.0
    out = _rasterize_mem(body, ss)
    if len(_MEM) > 14:
        _MEM.pop(next(iter(_MEM)))
    _MEM[k] = (out * 255 + 0.5).astype(np.uint8)
    return _MEM[k].astype(np.float32) / 255.0


def _rasterize_mem(body, ss=SS):
    import io
    p = subprocess.run(["rsvg-convert", "-f", "png"], input=svg_doc(body, ss=ss).encode(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode()[:400])
    return np.asarray(Image.open(io.BytesIO(p.stdout)).convert("RGBA"), np.float32) / 255.0
