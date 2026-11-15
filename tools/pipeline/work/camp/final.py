import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage
X0, Y0, X1, Y1 = 12, 64, 1279, 817
clean = np.load('clean_seg.npy'); veilF = np.load('veil_full.npy'); PLF = np.load('pl_full.npy')
im = clean[Y0:Y1, X0:X1]; veil = veilF[Y0:Y1, X0:X1]; PL = PLF[Y0:Y1, X0:X1]
H, W, _ = im.shape
ws = np.load('ws.npy').astype(np.int32)
regs = {q['id']: q for q in json.load(open('regs.json'))}
def poly(pts, t=3):
    m = np.zeros((H, W), np.uint8); cv2.polylines(m, [np.array(pts, np.int32)], False, 1, t); return m > 0
# --- Veilfen: rebuild from traced section lines
from skimage.morphology import remove_small_objects
sk = np.load('vsk.npy'); Ls, Ns = ndimage.label(sk, structure=np.ones((3,3)))
szs = ndimage.sum(sk, Ls, range(1, Ns + 1)); cms = ndimage.center_of_mass(sk, Ls, range(1, Ns + 1))
sk = np.isin(Ls, [i + 1 for i in range(Ns) if szs[i] > 60 and not (abs(cms[i][1]-812) < 45 and abs(cms[i][0]-405) < 30)])
cut = ndimage.binary_dilation(sk, iterations=5)
for seg in [[(635,250),(645,212)],[(460,470),(436,510)],[(470,315),(452,292)],[(770,250),(784,210)],[(773,213),(757,263),(737,310)],[(783,356),(790,340)],[(644,474),(639,496)],[(942,404),(918,436)],[(953,317),(997,303),(1019,277)],[(585,560),(572,605)],[(1000,295),(1018,276)],[(850,585),(843,610)]]:
    cut |= poly(seg, 3)
cut |= ndimage.binary_dilation(ndimage.binary_closing(PL, iterations=8), iterations=1) & veil
vreg = veil & ~cut
L, N = ndimage.label(vreg); sz = ndimage.sum(vreg, L, range(1, N + 1))
big = [i + 1 for i in range(N) if sz[i] > 3000]; print('veil parts', len(big), sorted(int(sz[i - 1]) for i in big))
nid = 1000
for i in big: ws[L == i] = nid; nid += 1
ws[veil & ~np.isin(ws, list(range(1000, nid)))] = 0
# --- Cinderforge: split the long northern region (id 4)
c4 = ws == 4
cc = poly([(838,128),(860,80),(880,40),(905,-2)], 3)
p = c4 & ~cc; L, N = ndimage.label(p); sz = ndimage.sum(p, L, range(1, N + 1)); o = np.argsort(sz)[::-1]
print('c4 parts', sorted(sz)[::-1][:3])
if N > 1 and sz[o[1]] > 3000:
    ws[c4] = 0; ws[L == o[0] + 1] = 4; ws[L == o[1] + 1] = nid; nid += 1
# fill unlabeled land (lines, cuts) from nearest label, stay off sea/isle/books
f = im.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
sea = (b > g + 22) & (b > r + 55); sea = ndimage.binary_opening(sea, iterations=2)
yy, xx = np.mgrid[0:H, 0:W]
isle = (xx > 975) & (yy > 545) & ~veil
books = (((xx < 95) & (yy < 135)) & ~((g > r + 4) & (g > b))) | (((yy < 24) & (xx > 100) & (xx < 200)) & ~((g > r + 4) & (g > b)))
land = ~sea & ~isle & ~books
d, (iy, ix) = ndimage.distance_transform_edt(ws == 0, return_indices=True)
ws2 = ws[iy, ix]; ws2[~land] = 0; ws2[d > 12] = 0
# zone per region
bl = cv2.GaussianBlur(im, (0, 0), 6); bh = cv2.cvtColor(bl, cv2.COLOR_RGB2HSV).astype(int)
R = []
for i in np.unique(ws2[ws2 > 0]):
    m = ws2 == i; hm = float(np.median(bh[..., 0][m] * 2)); vf = veil[m].mean()
    z = 1 if vf > .5 else 0 if 40 <= hm < 92 else 2 if 92 <= hm < 150 else 4 if 240 <= hm < 330 else 3
    dd = ndimage.distance_transform_edt(np.pad(m & ~PL, 1))[1:-1, 1:-1]; y, x = np.unravel_index(np.argmax(dd), dd.shape)
    ys, xs = np.nonzero(m)
    R.append(dict(w=int(i), z=z, a=int(m.sum()), pt=[int(x), int(y)], c=[int(xs.mean()), int(ys.mean())]))
np.save('ws2.npy', ws2); json.dump(R, open('R.json', 'w'))
for z in range(5): print(z, len([q for q in R if q['z'] == z]), [q['a'] for q in R if q['z'] == z])
rng = np.random.RandomState(11); cols = rng.randint(60, 255, (nid + 1, 3))
vis = (im * .35 + cols[ws2] * .65).astype(np.uint8); vis[ws2 == 0] = im[ws2 == 0] // 3
bd = (ws2 != np.roll(ws2, 1, 0)) | (ws2 != np.roll(ws2, 1, 1)); vis[bd] = 0
for q in R: cv2.putText(vis, '%d' % q['z'], (q['pt'][0] - 5, q['pt'][1] + 5), cv2.FONT_HERSHEY_SIMPLEX, .5, (0, 0, 0), 2)
Image.fromarray(vis).save('/tmp/fin.png')
