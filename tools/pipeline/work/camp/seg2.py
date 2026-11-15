import numpy as np, cv2, json, sys
from PIL import Image
from scipy import ndimage
from skimage.segmentation import watershed
X0, Y0, X1, Y1 = 12, 64, 1279, 817
clean = np.load('clean_seg.npy'); veil = np.load('veil_full.npy'); PL = np.load('pl_full.npy')
im = clean[Y0:Y1, X0:X1]; veil = veil[Y0:Y1, X0:X1]; PL = PL[Y0:Y1, X0:X1]
H, W, _ = im.shape
f = im.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(int); hh, ss, vv = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
sea = (b > g + 22) & (b > r + 55); sea = ndimage.binary_opening(sea, iterations=2)
yy, xx = np.mgrid[0:H, 0:W]
isle = (xx > 975) & (yy > 545) & ~veil
books = (((xx < 95) & (yy < 135)) & ~((g > r + 4) & (g > b))) | (((yy < 24) & (xx > 100) & (xx < 200)) & ~((g > r + 4) & (g > b)))
med = cv2.medianBlur(vv.astype(np.uint8), 9).astype(int)
strength = np.clip((vv - med) * 4, 0, 255) * (ss < 140) + ((vv > 165) & (ss < 95)) * 160
strength = cv2.GaussianBlur(strength.astype(np.float32), (0, 0), 1.5)
edge = veil ^ ndimage.binary_erosion(veil, iterations=2)
strength[ndimage.binary_dilation(edge, iterations=2)] = 400
DIL = int(sys.argv[1]) if len(sys.argv) > 1 else 6
line = strength > 40
lined = ndimage.binary_dilation(line, iterations=DIL)
land = ~sea & ~isle & ~books
cores = land & ~lined & ~PL
L, N = ndimage.label(cores)
sz = ndimage.sum(cores, L, range(1, N + 1))
keep = np.zeros(N + 1, bool); keep[1:] = sz > 600
L[~keep[L]] = 0
L[veil] = 0
# extra manual seeds file
try:
    SD = json.load(open('seeds.json'))
    for x, y in SD:
        if L[y, x] > 0: L[L == L[y, x]] = 0
    for x, y in SD:
        L[y-3:y+4, x-3:x+4] = L.max() + 1
except FileNotFoundError: pass
mask = land & ~PL
ws = watershed(strength, markers=L, mask=mask)
# merge slivers into the neighbour they share most border with
for _ in range(3):
    for i in np.unique(ws[ws > 0]):
        m = ws == i
        if m.sum() >= 6000: continue
        rim = ndimage.binary_dilation(m, iterations=2) & ~m & (ws > 0)
        if rim.any():
            v, c = np.unique(ws[rim], return_counts=True); ws[m] = v[np.argmax(c)]
ids = np.unique(ws[ws > 0])
print('regions', len(ids))
np.save('ws.npy', ws)
rng = np.random.RandomState(5); cols = rng.randint(60, 255, (ws.max() + 1, 3))
vis = (im * .35 + cols[ws] * .65).astype(np.uint8); vis[ws == 0] = im[ws == 0] // 3
bd = (ws != np.roll(ws, 1, 0)) | (ws != np.roll(ws, 1, 1)); vis[bd] = 0
for i in ids:
    m = ws == i; d = ndimage.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; y, x = np.unravel_index(np.argmax(d), d.shape)
    cv2.putText(vis, str(i), (x - 8, y + 5), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 0, 0), 2)
Image.fromarray(vis).save('/tmp/ws.png')
# ---- zones, metadata
bl = cv2.GaussianBlur(im, (0, 0), 6); bh = cv2.cvtColor(bl, cv2.COLOR_RGB2HSV).astype(int)
regs = []
for i in ids:
    m = ws == i; a = int(m.sum())
    hm = float(np.median(bh[..., 0][m] * 2)); vf = veil[m].mean()
    z = 1 if vf > .5 else 0 if 40 <= hm < 92 else 2 if 92 <= hm < 150 else 4 if 240 <= hm < 330 else 3
    d = ndimage.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; y, x = np.unravel_index(np.argmax(d), d.shape)
    regs.append(dict(id=int(i), z=z, a=a, h=round(hm), pt=[int(x), int(y)]))
for q in sorted(regs, key=lambda q: (q['z'], q['pt'][0])): print(q)
json.dump(regs, open('regs.json', 'w'))
