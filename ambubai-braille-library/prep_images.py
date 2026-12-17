"""Grade + upscale the school's photos so they sit together in one film.
assets/img/*.png -> build/img/<name>.jpg   (logo stays PNG with alpha)"""
import glob, os
import numpy as np
from PIL import Image, ImageFilter
os.makedirs("build/img", exist_ok=True)
for f in sorted(glob.glob("assets/img/*.png")):
    name = os.path.basename(f)[:-4]
    im = Image.open(f)
    if name == "logo":
        im.save("build/img/logo.png"); continue
    im = im.convert("RGB")
    s = min(2.4, max(1.0, 1900 / max(im.size)))
    if s > 1.01:
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=55, threshold=2))
    x = np.asarray(im).astype(np.float32) / 255
    # gentle S-curve, lifted blacks, softened highlights
    x = 0.5 + (x - 0.5) * 1.06
    x = np.clip(x, 0, 1)
    x = 0.035 + x * 0.945
    lum = x @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    lum = lum[..., None]
    # a touch less saturation
    x = lum + (x - lum) * 0.9
    # split tone: navy in the shadows, warm paper in the highlights
    sh = np.clip(1 - lum * 2.2, 0, 1) * 0.10
    hi = np.clip(lum * 1.6 - 0.8, 0, 1) * 0.06
    x = x * (1 - sh) + np.array([0.06, 0.13, 0.26], np.float32) * sh
    x = x * (1 - hi) + np.array([1.0, 0.975, 0.94], np.float32) * hi
    out = Image.fromarray((np.clip(x, 0, 1) * 255 + 0.5).astype(np.uint8))
    out.save(f"build/img/{name}.jpg", quality=92)
    print(name, im.size)
