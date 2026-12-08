"""Add the chair legs (missed by MODNet) to every person mask with a colour key against the clean plate,
then rebuild the clean plate and the RGBA cut-outs. Run after prep.py masks/track and plate_fit.py."""
import glob, os, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = os.path.join(ROOT, "build")
plate = cv2.cvtColor(cv2.imread(os.path.join(B, "plate.jpg")), cv2.COLOR_BGR2LAB).astype(np.float32)
pl = cv2.GaussianBlur(plate, (0, 0), 3)
Y0, Y1, X0, X1 = 1080, 1700, 280, 980
os.makedirs(os.path.join(B, "mask_raw"), exist_ok=True)
for f in sorted(glob.glob(os.path.join(B, "src", "*.jpg"))):
    n = os.path.basename(f).replace(".jpg", ".png")
    mp = os.path.join(B, "mask", n); raw = os.path.join(B, "mask_raw", n)
    if not os.path.exists(raw):
        os.rename(mp, raw)
    m = cv2.imread(raw, 0).astype(np.float32) / 255
    lab = cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2LAB).astype(np.float32)
    d = lab[Y0:Y1, X0:X1] - pl[Y0:Y1, X0:X1]
    db = d[..., 2]; da = d[..., 1]; dL = -d[..., 0]
    k = np.clip((np.maximum(db, da * 1.2) - 6) / 8, 0, 1)            # warm walnut
    k = np.maximum(k, np.clip((dL - 70) / 25, 0, 1))                  # very dark (sandal straps, leg shadows side)
    k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    k = cv2.GaussianBlur(k, (3, 3), 0)
    m[Y0:Y1, X0:X1] = np.maximum(m[Y0:Y1, X0:X1], k)
    cv2.imwrite(mp, (m * 255).astype(np.uint8))
print("masks refined")
