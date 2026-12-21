#!/usr/bin/env python3
"""clean_floor.py LOOK... : removes shadow flecks that the matte picks up on the floor beside still feet.

Below the seat, anything that is not part of the person in every frame is floor shadow. Rewrites cut/ in place."""
import cv2, glob, numpy as np, os, sys
from concurrent.futures import ThreadPoolExecutor
def rd(f): return cv2.imread(f, -1)
for look in sys.argv[1:]:
    fs = sorted(glob.glob(f"footage/looks/{look}/cut/*.*"))
    with ThreadPoolExecutor(3) as ex:
        lo = None
        for i in range(0, len(fs), 24):
            for im in ex.map(rd, fs[i:i + 24:4]): lo = im[..., 3] if lo is None else np.minimum(lo, im[..., 3])
        keep = cv2.dilate((lo > 90).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32); keep = cv2.GaussianBlur(keep, (0, 0), 1.2)
        # the zone starts at the seat's lower edge, found from the columns in the middle of the picture
        h, w = lo.shape; row = min(np.where(lo[:, x] > 200)[0].max() for x in range(int(w * .43), int(w * .57))) - 4
        z = np.clip((np.arange(h) - row + 6) / 6, 0, 1)[:, None].astype(np.float32); m = 1 - z * (1 - np.clip(keep * 1.4, 0, 1))
        def fix(f):
            im = rd(f); im[..., 3] = np.round(im[..., 3] * m).astype(np.uint8); e = os.path.splitext(f)[1]
            t = f + ".tmp" + e; cv2.imwrite(t, im, [cv2.IMWRITE_WEBP_QUALITY, 96] if e == ".webp" else [cv2.IMWRITE_PNG_COMPRESSION, 1]); os.replace(t, f)
        list(ex.map(fix, fs))
    print(look, len(fs), "frames, floor zone from row", row, "of", h)
