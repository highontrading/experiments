import subprocess, io
from PIL import Image
from palette import PAPER

def doc(content, w=1080, h=1920, bg=PAPER):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            f'width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
            + (f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else "") + f'{content}</svg>')

def rasterize(svg, out=None):
    p = subprocess.run(["rsvg-convert", "-f", "png"], input=svg.encode(), capture_output=True, check=True)
    if out:
        open(out, "wb").write(p.stdout)
    return Image.open(io.BytesIO(p.stdout)).convert("RGB")
