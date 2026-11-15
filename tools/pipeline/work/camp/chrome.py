import numpy as np, cv2, json
from PIL import Image, ImageFilter
from scipy import ndimage
camp = np.asarray(Image.open('out/camp_bg.png').convert('RGB')).copy()
H, W, _ = camp.shape
lum = lambda a: a.astype(int).sum(2) / 3

def inpaint_mask(img, m, rad=5):
    return cv2.inpaint(img, (m * 255).astype(np.uint8), rad, cv2.INPAINT_TELEA)

# ---------- sprites from the header before cleaning
hdr = camp.copy()
def keyed(rect, thr, soft=70, minc=False):
    x0, y0, x1, y1 = rect; c = hdr[y0:y1, x0:x1].astype(float)
    v = c.min(2) if minc else lum(c)
    a = np.clip((v - thr) / soft, 0, 1)
    return np.dstack([c, a[..., None] * 255]).astype(np.uint8)
ICONS = {'heroes': keyed((856, 8, 888, 40), 70), 'squad': keyed((1048, 8, 1084, 40), 70),
         'campaign': keyed((1228, 6, 1266, 42), 120, 70, True), 'town': keyed((1442, 8, 1478, 40), 70)}
# active-tab plate: the lit Campaign tab with its icon and label taken out
on = hdr[0:49, 1194:1402].copy()
m = np.zeros(on.shape[:2], bool); m[8:42, 20:190] = on[8:42, 20:190].astype(int).min(2) > 135
on = inpaint_mask(on, ndimage.binary_dilation(m, iterations=2), 6)
# empty DEPLOY plate, reused as the "Enter the Hollow" button
btn = camp[722:806, 1302:1658].copy()

# ---------- header: erase the title and rebuild a plain tab bar
t = camp[4:46, 214:616]; m = lum(t) > 95
camp[4:46, 214:616] = inpaint_mask(np.ascontiguousarray(t), ndimage.binary_dilation(m, iterations=2), 5)
col = camp[0:50, 830:831].copy()            # a clean column of the tab plate
for x in range(806, 1590): camp[0:50, x:x + 1] = col
# keep the plate's slanted ends but drop the labels that sat near them
board = camp.copy()

# ---------- campaign board (keeps its map, panel and legend)
Image.fromarray(camp).save('out/camp_bg.webp', quality=90, method=6)

# ---------- generic board: navy field inside the frame, legend removed
X0, Y0, X1, Y1 = 12, 62, 1662, 819
rng = np.random.RandomState(4)
h, w = Y1 - Y0, X1 - X0
low = cv2.resize(rng.rand(h // 40 + 2, w // 40 + 2).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
fine = cv2.GaussianBlur(rng.rand(h, w).astype(np.float32), (0, 0), 1.2)
yy, xx = np.mgrid[0:h, 0:w]
vig = 1 - .35 * (((xx - w / 2) / (w / 2)) ** 2 * .6 + ((yy - h / 2) / (h / 2)) ** 2 * .9)
base = np.array([18, 27, 40], float)
f = base[None, None, :] * (vig[..., None] * (.9 + .18 * low[..., None] + .12 * (fine[..., None] - .5)))
f = np.clip(f, 0, 255)
# gold frame lines like the panel's
def rect(img, x0, y0, x1, y1, c, t=1):
    img[y0:y0 + t, x0:x1] = c; img[y1 - t:y1, x0:x1] = c; img[y0:y1, x0:x0 + t] = c; img[y0:y1, x1 - t:x1] = c
rect(f, 0, 0, w, h, [10, 12, 14], 2)
rect(f, 2, 2, w - 2, h - 2, [168, 135, 74], 1)
rect(f, 4, 4, w - 4, h - 4, [70, 56, 32], 1)
board[Y0:Y1, X0:X1] = f.astype(np.uint8)
# the books and the crest banner overlap the frame: put them back on top
cg = camp.astype(int); green = (cg[..., 1] > cg[..., 0] + 4) & (cg[..., 1] > cg[..., 2])
over = np.zeros((H, W), bool); over[62:200, 0:112] = True
crest = np.zeros((H, W), bool); crest[62:92, 122:208] = True
crest &= ((cg[..., 2] > cg[..., 0] + 30) | ((lum(camp) > 120) & (cg[..., 0] > cg[..., 2] + 20)))
crest = ndimage.binary_fill_holes(ndimage.binary_closing(crest, iterations=2))
over = (over & ~green & ~ndimage.binary_dilation(green, iterations=1)) | crest
board[over] = camp[over]
# legend area of the bottom bar
src = camp[836:916, 1132:1152].astype(float)
prof = np.median(src, axis=1)
fillr = np.repeat(prof[:, None, :], 1654 - 1166, axis=1)
fillr += (np.random.RandomState(9).rand(*fillr.shape[:2])[..., None] - .5) * 3
board[836:916, 1166:1654] = np.clip(fillr, 0, 255).astype(np.uint8)
Image.fromarray(board).save('out/board_bg.webp', quality=90, method=6)

# ---------- sprite atlas
items = [('tabon', np.dstack([on, np.full(on.shape[:2] + (1,), 255, np.uint8)])),
         ('btn', np.dstack([btn, np.full(btn.shape[:2] + (1,), 255, np.uint8)]))] + [('i_' + k, v) for k, v in ICONS.items()]
Wt = 420; x = y = rowh = 0; rects = {}
for n, im in items:
    hh, ww = im.shape[:2]
    if x + ww > Wt: x = 0; y += rowh + 2; rowh = 0
    rects[n] = [x, y, ww, hh]; x += ww + 2; rowh = max(rowh, hh)
atlas = np.zeros((y + rowh, Wt, 4), np.uint8)
for n, im in items:
    x0, y0, ww, hh = rects[n]; atlas[y0:y0 + hh, x0:x0 + ww] = im
Image.fromarray(atlas).save('out/board_spr.png', optimize=True)
json.dump(rects, open('out/board_spr.json', 'w')); print(rects, atlas.shape)
Image.fromarray(board).crop((0, 0, 1671, 120)).save('/tmp/bh.png')
