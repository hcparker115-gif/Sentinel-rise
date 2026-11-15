import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage
mock = np.asarray(Image.open('mock.png').convert('RGB')).copy()
bg = np.load('clean_disp.npy').copy()
H, W, _ = bg.shape
lum = lambda a: a.astype(int).sum(2) / 3

def inpaint_bright(img, rect, thr=95, dil=2, rad=5, extra=None):
    x0, y0, x1, y1 = rect
    sub = img[y0 - 8:y1 + 8, x0 - 8:x1 + 8].copy()
    L = lum(sub); m = np.zeros(L.shape, bool); m[8:-8, 8:-8] = L[8:-8, 8:-8] > thr
    if extra is not None: m[8:-8, 8:-8] |= extra(sub[8:-8, 8:-8])
    m = ndimage.binary_dilation(m, iterations=dil); m[:6, :] = m[-6:, :] = False; m[:, :6] = m[:, -6:] = False
    img[y0 - 8:y1 + 8, x0 - 8:x1 + 8] = cv2.inpaint(sub, (m * 255).astype(np.uint8), rad, cv2.INPAINT_TELEA)

def flatten_rows(img, rect):
    x0, y0, x1, y1 = rect
    for y in range(y0, y1):
        img[y, x0:x1] = np.median(img[y, x0:x1], axis=0).astype(np.uint8)

spr = {}
def keyed(src, rect, alpha):
    x0, y0, x1, y1 = rect; c = src[y0:y1, x0:x1].astype(float); a = np.clip(alpha(c), 0, 1)
    rgba = np.dstack([c, a[..., None] * 255]).astype(np.uint8); return rgba

# ---------- mission icons (before the rows are cleaned)
ROWS = [(405, 456), (466, 516), (525, 578), (587, 638)]
ICX = (1312, 1376)
icons = []
c = mock[408:454, ICX[0]:ICX[1]].astype(float)
a = np.clip((c.min(2) - 95) / 85, 0, 1)
icons.append(np.dstack([np.clip(c * 1.05, 0, 255), a[..., None] * 255]).astype(np.uint8))
for y0, y1 in ROWS[1:]:
    c = mock[y0 + 1:y1 - 1, ICX[0]:ICX[1]].astype(float)
    a = np.clip((lum(c) - 48) / 80, 0, 1)
    icons.append(np.dstack([c, a[..., None] * 255]).astype(np.uint8))

# ---------- selected-row frame (blue glow), text/icon removed, check mark kept
sel = mock[390:466, 1288:1665].copy()
sm = np.zeros(sel.shape[:2], bool)
mn = sel.astype(int).min(2)
sm[12:60, 22:312] = mn[12:60, 22:312] > 120
sm = ndimage.binary_dilation(sm, iterations=2)
sel = cv2.inpaint(sel, (sm * 255).astype(np.uint8), 5, cv2.INPAINT_TELEA)
L = lum(sel); a = np.clip((L - 40) / 60, 0, 1); a[9:69, 12:369] = 1
selA = np.dstack([sel, a[..., None] * 255]).astype(np.uint8)

# ---------- panel cleanup
inpaint_bright(bg, (1368, 74, 1650, 120), thr=90, dil=2)          # zone title
inpaint_bright(bg, (1398, 268, 1568, 297), thr=80, dil=2)          # section name
inpaint_bright(bg, (1593, 333, 1652, 356), thr=80, dil=1)          # percentage
for y0, y1 in ROWS[1:]: flatten_rows(bg, (1308, y0 + 4, 1650, y1 - 4))
T = bg[460:522, 1291:1663].copy()
bg[399:461, 1291:1663] = T
gap = bg[519:523, 1291:1663]
for y in list(range(386, 405)) + list(range(457, 466)): bg[y, 1291:1663] = gap[(y - 386) % gap.shape[0]]
inpaint_bright(bg, (1408, 678, 1612, 713), thr=90, dil=2)          # reward text
# deploy text: white letters on the blue button
inpaint_bright(bg, (1392, 738, 1575, 786), thr=999, dil=2, rad=7, extra=lambda s: s.astype(int).min(2) > 150)
# bottom bar: hero names + troop counts, supply, armies
for cx in (123, 330, 534):
    inpaint_bright(bg, (cx + 48, 850, cx + 168, 912), thr=95, dil=2)
inpaint_bright(bg, (852, 866, 922, 900), thr=95, dil=2)
inpaint_bright(bg, (1076, 864, 1130, 900), thr=95, dil=2)

# ---------- map sprites from the painted banners (difference against the cleaned map)
diff = np.abs(mock.astype(int) - np.load('clean_full.npy').astype(int)).sum(2)
def cut(rect, thr=40):
    x0, y0, x1, y1 = rect; c = mock[y0:y1, x0:x1].astype(float); a = np.clip((diff[y0:y1, x0:x1] - thr) / 70, 0, 1)
    a = cv2.GaussianBlur(a.astype(np.float32), (0, 0), .6)
    return np.dstack([c, a[..., None] * 255]).astype(np.uint8)
flagB = cut((355, 135, 386, 195)); flagR = cut((866, 110, 894, 170)); squad = cut((545, 476, 586, 514))
g = flagR[..., :3].astype(float).mean(2, keepdims=True) / 255
gold = np.clip(np.concatenate([g * 330, g * 250, g * 90], 2), 0, 255)
flagG = np.dstack([gold, flagR[..., 3:]]).astype(np.uint8)
# shield badge on the portrait ring
bm = np.zeros((34, 24), np.uint8)
cv2.fillPoly(bm, [np.array([(1, 1), (22, 1), (22, 22), (11.5, 33), (1, 22)], np.int32)], 1)
badge = np.dstack([mock[903:937, 98:122], bm[..., None] * 255]).astype(np.uint8)
wefill = mock[335:353, 1311:1538].copy()

# ---------- pack sprites
items = [('sel', selA), ('flagB', flagB), ('flagR', flagR), ('flagG', flagG), ('squad', squad), ('badge', badge),
         ('ic0', icons[0]), ('ic1', icons[1]), ('ic2', icons[2]), ('ic3', icons[3]),
         ('fill', np.dstack([wefill, np.full(wefill.shape[:2] + (1,), 255, np.uint8)]))]
Wt = 400; x = y = rowh = 0; rects = {}
for n, im in items:
    h, w = im.shape[:2]
    if x + w > Wt: x = 0; y += rowh + 2; rowh = 0
    rects[n] = [x, y, w, h]; x += w + 2; rowh = max(rowh, h)
atlas = np.zeros((y + rowh, Wt, 4), np.uint8)
for n, im in items:
    x0, y0, w, h = rects[n]; atlas[y0:y0 + h, x0:x0 + w] = im
Image.fromarray(atlas).save('out/camp_spr.png', optimize=True)
json.dump(rects, open('out/camp_spr.json', 'w'))
Image.fromarray(bg).save('out/camp_bg.png')
Image.fromarray(bg).save('out/camp_bg.webp', quality=90, method=6)
# ---------- zone vistas (Veilfen from the mockup, the rest from the reference atlas play spaces)
PW, PH = 706, 258
strips = []
for z, src in enumerate(['/tmp/zra/img-000.png', None, '/tmp/zra/img-001.png', '/tmp/zra/img-003.png', '/tmp/zra/img-004.png']):
    if src is None: im = Image.fromarray(mock[136:262, 1305:1654])
    else:
        im = Image.open(src).convert('RGB'); x0, x1 = 26, 952; hh = (x1 - x0) * PH / PW; yc = 372
        im = im.crop((x0, int(yc - hh / 2), x1, int(yc + hh / 2)))
    strips.append(im.resize((PW, PH), Image.LANCZOS))
za = Image.new('RGB', (PW, PH * 5))
for i, s in enumerate(strips): za.paste(s, (0, PH * i))
za.save('out/camp_zart.webp', quality=86, method=6)
print(rects)
