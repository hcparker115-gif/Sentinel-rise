import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage
X0, Y0, X1, Y1 = 12, 64, 1279, 817
clean = np.load('clean_full.npy'); veil = np.load('veil_full.npy'); PL = np.load('pl_full.npy')
im = clean[Y0:Y1, X0:X1]; veil = veil[Y0:Y1, X0:X1]; PL = PL[Y0:Y1, X0:X1]
H, W, _ = im.shape
f = im.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(int); hh, ss, vv = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
bl = cv2.GaussianBlur(im, (0, 0), 5); bh = cv2.cvtColor(bl, cv2.COLOR_RGB2HSV).astype(int)
sea = (b > g + 22) & (b > r + 55)
sea = ndimage.binary_opening(sea, iterations=2)
yy, xx = np.mgrid[0:H, 0:W]
isle = (xx > 975) & (yy > 545) & ~veil
books = ((xx < 85) & (yy < 120)) | ((yy < 22) & (xx > 105) & (xx < 195))
med = cv2.medianBlur(vv.astype(np.uint8), 9).astype(int)
line = ((vv - med > 25) & (ss < 140)) | ((vv > 165) & (ss < 95))
line = ndimage.binary_opening(line, structure=np.ones((2,2)))|((vv > 185) & (ss < 70))
line = ndimage.binary_dilation(line, iterations=3)
edge = veil ^ ndimage.binary_erosion(veil, iterations=2)
line |= edge
land = ~sea & ~isle & ~books & ~PL & ~line
L, N = ndimage.label(land)
sz = ndimage.sum(land, L, range(1, N + 1))
big = [i + 1 for i in range(N) if sz[i] > 2500]
print('components', N, 'big', len(big), sorted(int(sz[i-1]) for i in big))
# zone of each big component by median blurred hue
def zone_of(m):
    h = bh[..., 0][m] * 2; s = bh[..., 1][m]
    hm = np.median(h)
    if veil[m].mean() > .5: return 1
    if 40 <= hm < 92: return 0      # Beaconward (yellow-olive)
    if 92 <= hm < 150: return 2     # Hollowroot (green)
    if 240 <= hm < 320: return 4    # Concord (purple)
    return 3                        # Cinderforge (red-brown)
lab = np.zeros((H, W), np.int16) - 1
info = []
for k, i in enumerate(big):
    m = L == i; z = zone_of(m)
    lab[m] = k; info.append(dict(z=z, area=int(m.sum())))
# grow labels into lines/small bits (but not sea, isle, books, plaques)
fillable = ~sea & ~isle & ~books
dist, (iy, ix) = ndimage.distance_transform_edt(lab < 0, return_indices=True)
lab2 = lab[iy, ix]; lab2[~fillable] = -1; lab2[(dist > 14)] = -1
lab2[PL] = lab[iy, ix][PL]  # plaques belong to the section under them (kept untinted in-game)
np.save('lab.npy', lab2); json.dump(info, open('info.json', 'w'))
for z in range(5): print(z, sum(1 for q in info if q['z'] == z))
# visual
rng = np.random.RandomState(3); cols = rng.randint(40, 255, (len(info), 3))
vis = im.copy() // 3
for k, q in enumerate(info):
    vis[lab2 == k] = cols[k]
for k, q in enumerate(info):
    m = lab2 == k; d = ndimage.distance_transform_edt(m); y, x = np.unravel_index(np.argmax(d), d.shape)
    q['pt'] = [int(x), int(y)]
    cv2.putText(vis, '%d:%d' % (k, q['z']), (x - 12, y + 5), cv2.FONT_HERSHEY_SIMPLEX, .5, (0, 0, 0), 2)
json.dump(info, open('info.json', 'w'))
Image.fromarray(vis.astype(np.uint8)).save('/tmp/seg.png')
