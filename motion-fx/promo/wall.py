"""The empty studio of the layer shot: the plate with the cube and shoe traces filled from the clean wall on both sides -> promo/build/wall.jpg"""
import cv2, os
import numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); p = cv2.imread("footage/looks/cobalt_n_100_raw_0_92/plate.jpg").astype(np.float32); H, W = p.shape[:2]; s = cv2.GaussianBlur(p, (0, 0), 7)
a, b, y0 = int(W * .17), int(W * .93), int(H * .30); l, r = s[:, a - 30:a].mean(1), s[:, b:b + 30].mean(1); u = np.linspace(0, 1, b - a)[None, :, None]; f = p.copy(); f[:, a:b] = l[:, None] * (1 - u) + r[:, None] * u
m = np.zeros((H, W, 1), np.float32); m[y0:, a:b] = 1; m = cv2.GaussianBlur(m, (0, 0), 26)[..., None]; n = np.random.default_rng(1).normal(0, 1.3, (H, W, 1)); cv2.imwrite("promo/build/wall.jpg", np.clip(p * (1 - m) + (f + n) * m, 0, 255).astype(np.uint8), [1, 95])
