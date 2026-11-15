import numpy as np, json
from PIL import Image
from scipy import ndimage
ws = np.load('ws2.npy'); R = json.load(open('R.json')); PL = np.load('pl_full.npy')[64:817, 12:1279]
H, W = ws.shape
zone = {q['w']: q['z'] for q in R}
# adjacency with shared border length
pairs = {}
for dy, dx in [(0, 1), (1, 0), (0, 2), (2, 0), (1, 1), (1, -1)]:
    a = ws[max(0, -dy):H - max(0, dy), max(0, -dx):W - max(0, dx)]
    b = ws[max(0, dy):, max(0, dx):][:a.shape[0], :a.shape[1]] if dx >= 0 else ws[dy:, :W + dx][:a.shape[0], :a.shape[1]]
    m = (a > 0) & (b > 0) & (a != b)
    for u, v in zip(a[m], b[m]):
        k = (min(u, v), max(u, v)); pairs[k] = pairs.get(k, 0) + 1
adj = {q['w']: {} for q in R}
for (u, v), n in pairs.items():
    if n < 12: continue
    adj[u][v] = n; adj[v][u] = n
CAP = {0: (142, 490), 1: (805, 420), 2: (240, 320), 3: (750, 85), 4: (1115, 70)}
order = {}
for z in range(5):
    S = [q['w'] for q in R if q['z'] == z]
    cx, cy = CAP[z]; cap = ws[cy, cx]
    if z == 0: land = ws[589, 69]
    else:
        prev = [q['w'] for q in R if q['z'] == z - 1]
        land = max([s for s in S if s != cap], key=lambda s: sum(adj[s].get(p, 0) for p in prev))
    cx, cy = CAP[z]; cap = ws[cy, cx]
    assert cap in S and land in S and cap != land, (z, cap, land, S)
    seq = [land]; fr = [land]
    while fr:
        nx = []
        for s in fr:
            for t in sorted(adj[s], key=lambda t: -adj[s][t]):
                if t in S and t not in seq and t != cap: seq.append(t); nx.append(t)
        fr = nx
    for s in S:
        if s not in seq and s != cap: seq.append(s)
    seq.append(cap); order[z] = seq
gid = {}; k = 0
for z in range(5):
    for s in order[z]: gid[s] = k; k += 1
print('total', k, [len(order[z]) for z in range(5)])
yy, xx = np.mgrid[0:H, 0:W]
avoid = ndimage.binary_dilation(PL, iterations=14) | (yy < 34) | (xx > W - 30) | (xx < 22) | ((xx < 95) & (yy < 130))
for z, (cx, cy) in CAP.items(): avoid |= (xx - cx) ** 2 + (yy - cy) ** 2 < 42 ** 2
pt = {}
for q in R:
    m = (ws == q['w']) & ~avoid
    d = ndimage.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; y, x = np.unravel_index(np.argmax(d), d.shape); pt[q['w']] = [int(x), int(y)]
out = dict(zn=[len(order[z]) for z in range(5)], pts=[], adj=[])
for z in range(5):
    for s in order[z]:
        out['pts'].append(pt[s]); out['adj'].append(sorted(gid[t] for t in adj[s]))
idm = np.zeros((H, W), np.uint8)
for s, g in gid.items(): idm[ws == s] = g + 1
idm[PL & (idm > 0)] += 64
Image.fromarray(idm).save('cmap_ids.png', optimize=True)
json.dump(out, open('cmap_meta.json', 'w'), separators=(',', ':'))
print(json.dumps(out)[:600])
import os; print(os.path.getsize('cmap_ids.png'))
