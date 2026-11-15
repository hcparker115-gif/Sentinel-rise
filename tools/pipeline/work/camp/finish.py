import numpy as np, cv2
from PIL import Image
from scipy import ndimage
X0, Y0, X1, Y1 = 12, 64, 1279, 817
clean = np.load('clean_full.npy'); ring = np.load('ring.npy')[Y0:Y1, X0:X1]
veil = np.load('veil_full.npy')[Y0:Y1, X0:X1]; PL = np.load('pl_full.npy')[Y0:Y1, X0:X1]
ws = np.load('ws2.npy'); H, W = ws.shape
im = clean[Y0:Y1, X0:X1].copy()
# 1) carry section / zone borders through the rebuilt rim up to the mire's edge
bd = np.zeros((H, W), bool)
a, b = ws[:, :-1], ws[:, 1:]; e = (a != b) & (a > 0) & (b > 0); bd[:, :-1] |= e
a, b = ws[:-1, :], ws[1:, :]; e = (a != b) & (a > 0) & (b > 0); bd[:-1, :] |= e
vlab = np.isin(ws, np.unique(ws[veil]))
bd &= ring & ~veil & ~ndimage.binary_dilation(vlab & veil, iterations=1)
al = cv2.GaussianBlur(ndimage.binary_dilation(bd, iterations=1).astype(np.float32), (0, 0), .8)
al = np.clip(al * 1.6, 0, 1)
im = (im * (1 - al[..., None]) + np.array([230, 222, 192]) * al[..., None]).astype(np.uint8)
def line_alpha(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(int); vv, ss = hsv[..., 2], hsv[..., 1]
    med = cv2.medianBlur(vv.astype(np.uint8), 11).astype(int)
    A = np.clip((vv - med - 10) / 45, 0, 1) * (ss < 130)
    return np.maximum(A, ((vv > 175) & (ss < 90)) * 1.0)
inb = np.zeros((H, W), bool)
a, b = ws[:, :-1], ws[:, 1:]; inb[:, :-1] |= (a != b) & (a > 0) & (b > 0)
a, b = ws[:-1, :], ws[1:, :]; inb[:-1, :] |= (a != b) & (a > 0) & (b > 0)
P = line_alpha(im) > .35
gaps = inb & ~ndimage.binary_dilation(P, iterations=6) & ~ndimage.binary_dilation(PL, iterations=2)
gaps = ndimage.binary_dilation(gaps, iterations=1)
al = np.clip(cv2.GaussianBlur(gaps.astype(np.float32), (0, 0), .8) * 1.5, 0, 1)
im = (im * (1 - al[..., None]) + np.array([228, 220, 190]) * al[..., None]).astype(np.uint8)
print('gap px', int(gaps.sum()))
clean[Y0:Y1, X0:X1] = im
np.save('clean_disp.npy', clean)
# 2) the painted border lines, as an alpha mask the game recolours by section state
A = line_alpha(im)
allb = np.zeros((H, W), bool)
a, b = ws[:, :-1], ws[:, 1:]; allb[:, :-1] |= (a != b) & (a > 0) & (b > 0)
a, b = ws[:-1, :], ws[1:, :]; allb[:-1, :] |= (a != b) & (a > 0) & (b > 0)
near = ndimage.binary_dilation(allb, iterations=5)
A = A * near * ~PL * (ws > 0)
A = cv2.GaussianBlur(A.astype(np.float32), (0, 0), .5)
np.save('linealpha.npy', A)
idm = np.asarray(Image.open('cmap_ids.png')).astype(int)
pl = idm >= 64; idv = np.where(pl, idm - 64, idm)
out = np.zeros((H, W, 3), np.uint8); out[..., 0] = idv * 9; out[..., 1] = pl * 255; out[..., 2] = np.clip(A * 255, 0, 255)
Image.fromarray(out).save('out/camp_ids.png', optimize=True)
Image.fromarray((A * 255).astype(np.uint8)).save('/tmp/lineA.png')
Image.fromarray(im).save('/tmp/mclean.png')
import os; print(os.path.getsize('out/camp_ids.png'))
