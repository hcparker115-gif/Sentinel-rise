import numpy as np, cv2
from PIL import Image
from scipy import ndimage
im = np.asarray(Image.open('mock.png').convert('RGB')).copy()
H, W, _ = im.shape
f = im.astype(int); r, g, b = f[..., 0], f[..., 1], f[..., 2]
hsv = cv2.cvtColor(im, cv2.COLOR_RGB2HSV).astype(int); hh, ss, vv = hsv[..., 0] * 2, hsv[..., 1], hsv[..., 2]
X0, Y0, X1, Y1 = 12, 64, 1279, 817
MAP = np.zeros((H, W), bool); MAP[Y0:Y1, X0:X1] = True

# Veilfen teal region (for the gold outline band)
bl = cv2.GaussianBlur(im, (0, 0), 9); bh = cv2.cvtColor(bl, cv2.COLOR_RGB2HSV).astype(int)
teal = (bh[..., 0] * 2 >= 160) & (bh[..., 0] * 2 <= 200) & (bh[..., 1] > 70) & MAP
lab, n = ndimage.label(teal); sz = ndimage.sum(teal, lab, range(1, n + 1)); veil = lab == int(np.argmax(sz)) + 1
veil = ndimage.binary_fill_holes(veil)

# zone name plaques stay exactly as painted
PLB = [(160, 222, 440, 280), (617, 168, 846, 238), (1010, 180, 1225, 250), (655, 350, 908, 425), (165, 585, 398, 657)]
PL = np.zeros((H, W), bool)
for x0, y0, x1, y1 in PLB:
    box = np.zeros((H, W), bool); box[y0:y1, x0:x1] = True
    m = box & (vv < 62)
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=4)) & box
    m = ndimage.binary_opening(m, iterations=3)
    L, N = ndimage.label(m)
    if N:
        sz = ndimage.sum(m, L, range(1, N + 1)); m = L == int(np.argmax(sz)) + 1
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, iterations=3))
    PL |= ndimage.binary_dilation(m, iterations=4) & box

_sb = np.zeros((H, W), bool); _sb[350:416, 652:710] = True
_sh = _sb & (((b > r + 30) & (b > g + 10)) | ((hh >= 28) & (hh <= 62) & (ss > 80) & (vv > 110)) | (vv > 200) | (vv < 40))
_sh = ndimage.binary_fill_holes(ndimage.binary_closing(_sh, iterations=2)) & _sb
_L, _N = ndimage.label(_sh)
if _N: _sz = ndimage.sum(_sh, _L, range(1, _N + 1)); _sh = _L == int(np.argmax(_sz)) + 1
PL |= ndimage.binary_dilation(_sh, iterations=1)
ov = np.zeros((H, W), bool)
FLAGS_B = [(362, 142, 18, 29), (190, 320, 18, 29), (1007, 399, 19, 30), (457, 419, 19, 30), (398, 563, 18, 29), (786, 576, 19, 29), (448, 665, 18, 30)]
FLAGS_R = [(873, 117, 15, 29), (987, 155, 16, 28), (572, 245, 16, 28), (1102, 309, 17, 29)]
for x, y, w, h in FLAGS_B + FLAGS_R:
    ov[y - 4:y + h + 6, x - 4:x + w + 4] = True       # cloth
    ov[y - 4:y + h + 22, x - 5:x + 5] = True           # pole
# squad markers on the route
for cx, cy in [(565, 497), (751, 515), (933, 463)]:
    ov[cy - 20:cy + 40, cx - 19:cx + 19] = True
for cx, cy in [(565, 523), (653, 547), (751, 542), (933, 492), (1066, 499)]:
    ov[cy - 10:cy + 11, cx - 10:cx + 11] = True
# gold route, its nodes, and the gold zone outline
vband = ndimage.binary_dilation(veil, iterations=16)
gold = vband & (hh >= 28) & (hh <= 62) & (ss > 100) & (vv > 120)
ov |= ndimage.binary_dilation(gold, iterations=3) & vband
ov &= MAP & ~PL
np.save('ov_full.npy', ov); np.save('veil_full.npy', veil); np.save('pl_full.npy', PL)
clean = im.copy()
sub = (slice(Y0 - 10, Y1 + 10), slice(X0 - 10, X1 + 10))
clean[sub] = cv2.inpaint(np.ascontiguousarray(im[sub]), (ov[sub] * 255).astype(np.uint8), 7, cv2.INPAINT_TELEA)
# re-draw the stretch of section line the squad marker covered
box = np.zeros((H, W), np.uint8); box[462:512, 918:962] = 255
clean = cv2.inpaint(clean, box, 6, cv2.INPAINT_TELEA)
ln = np.zeros((H * 4, W * 4), np.uint8)
cv2.polylines(ln, [np.array([(958 * 4, 459 * 4), (952 * 4, 469 * 4), (944 * 4, 480 * 4), (936 * 4, 488 * 4), (929 * 4, 497 * 4), (924 * 4, 505 * 4), (920 * 4, 514 * 4)], np.int32)], False, 255, 7, cv2.LINE_AA)
al = cv2.resize(ln, (W, H), interpolation=cv2.INTER_AREA).astype(float)[..., None] / 255
clean = (clean * (1 - al) + np.array([228, 220, 190]) * al).astype(np.uint8)
np.save('clean_seg.npy', clean)
# ---- rebuild the Veilfen border so it reads like every other zone border
f2 = clean.astype(int); sea2 = (f2[..., 2] > f2[..., 1] + 22) & (f2[..., 2] > f2[..., 0] + 55)
sea2 = ndimage.binary_opening(sea2, iterations=2) & MAP
outer = ndimage.binary_dilation(veil, iterations=30) & ~veil & MAP
inner = veil & ~ndimage.binary_erosion(veil, iterations=9)
known = MAP & ~outer & ~inner & ~PL
_, (iy, ix) = ndimage.distance_transform_edt(~known, return_indices=True)
src_sea = sea2[iy, ix]
ring_land = (outer | inner) & ~src_sea & ~PL
np.save('ring.npy', ring_land & outer)
# outside the mire: carry the neighbouring land up to the edge; inside: carry the mire's own teal out to it
_, (oy, ox) = ndimage.distance_transform_edt(~(known & ~veil), return_indices=True)
_, (vy, vx) = ndimage.distance_transform_edt(~(known & veil), return_indices=True)
fill = clean.copy()
m_o = outer & ring_land; m_i = inner & ring_land
fill[m_o] = clean[oy[m_o], ox[m_o]]; fill[m_i] = clean[vy[m_i], vx[m_i]]
for part in (m_o, m_i):
    side = (part | (known & (~veil if part is m_o else veil))).astype(np.float32)
    num = cv2.GaussianBlur(fill.astype(np.float32) * side[..., None], (0, 0), 3.0); den = cv2.GaussianBlur(side, (0, 0), 3.0)[..., None]
    bl = np.clip(num / np.maximum(den, 1e-3), 0, 255).astype(np.uint8); fill[part] = bl[part]
clean = fill
# gold glints left along the coast side
hv = cv2.cvtColor(clean, cv2.COLOR_RGB2HSV).astype(int)
gd = ndimage.binary_dilation(veil, iterations=20) & (hv[..., 0] * 2 >= 28) & (hv[..., 0] * 2 <= 62) & (hv[..., 1] > 80) & (hv[..., 2] > 110) & ~PL
clean = cv2.inpaint(clean, (ndimage.binary_dilation(gd, iterations=2) * 255).astype(np.uint8), 5, cv2.INPAINT_TELEA)
# cream border line along the mire's edge where it meets land
S = 4; vm = cv2.resize(veil.astype(np.uint8) * 255, (W * S, H * S), interpolation=cv2.INTER_LINEAR)
vm = cv2.GaussianBlur(vm, (0, 0), 3 * S); cs, _ = cv2.findContours((vm > 127).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
dk = np.zeros((H * S, W * S), np.uint8); lt = np.zeros((H * S, W * S), np.uint8)
cv2.drawContours(dk, cs, -1, 255, int(5.2 * S), cv2.LINE_AA); cv2.drawContours(lt, cs, -1, 255, int(2.6 * S), cv2.LINE_AA)
gate = ndimage.binary_dilation(ring_land, iterations=3) & ~ndimage.binary_dilation(sea2 & ~veil, iterations=2)
da = cv2.resize(dk, (W, H), interpolation=cv2.INTER_AREA).astype(float) / 255 * gate * .32
la = cv2.resize(lt, (W, H), interpolation=cv2.INTER_AREA).astype(float) / 255 * gate
c2 = clean.astype(float)
c2 = c2 * (1 - da[..., None]) + np.array([24, 26, 18]) * da[..., None]
c2 = c2 * (1 - la[..., None]) + np.array([232, 224, 194]) * la[..., None]
clean = np.clip(c2, 0, 255).astype(np.uint8)
np.save('clean_full.npy', clean)
Image.fromarray(clean[Y0:Y1, X0:X1]).save('/tmp/mclean.png')
vis = im.copy(); vis[ov] = (vis[ov] * .4 + np.array([255, 0, 0]) * .6).astype(np.uint8); vis[PL] = (vis[PL] * .5 + np.array([0, 255, 0]) * .5).astype(np.uint8)
Image.fromarray(vis[Y0:Y1, X0:X1]).save('/tmp/mov.png')
print('ok', ov.sum(), PL.sum())
