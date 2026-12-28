"""Rain drawn on black -> rain on nothing (see-through webp), so it can lie over other pictures."""
import glob, os
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image


def one(f):
    a = np.asarray(Image.open(f)).astype(np.float32); m = np.clip((a.max(2, keepdims=True) - 9) * 1.12, 0, 255); rgb = np.clip(a / np.maximum(a.max(2, keepdims=True), 1) * 255, 0, 255)
    Image.fromarray(np.concatenate([rgb, m], 2).astype(np.uint8), "RGBA").save(f[:-4] + ".webp", quality=88, method=2)


if __name__ == "__main__":
    fs = sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "build", "v", "ly_rain", "*.jpg")))
    with ProcessPoolExecutor(3) as p: list(p.map(one, fs, chunksize=8))
    print(len(fs), "rain frames")
