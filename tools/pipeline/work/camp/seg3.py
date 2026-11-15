import numpy as np, cv2, json
from PIL import Image
from scipy import ndimage
from skimage.graph import MCP_Geometric
exec(open('seg2.py').read().split('DIL =')[0])   # reuse masks + strength
regs = json.load(open('regs.json'))
seeds = [(q['pt'][0], q['pt'][1]) for q in regs if q['z'] != 1 and q['id'] != 4]
seeds += [(400,400),(540,280),(600,480),(690,275),(790,470),(1040,330),(980,520),(700,40),(862,140)]
land = ~sea & ~isle & ~books
mask = land & ~PL
cost = (1 + np.clip(strength, 0, 400) * .6).astype(np.float64)
cost[~mask] = 1e6
best = np.full(mask.shape, np.inf); lab = np.zeros(mask.shape, np.int16)
for k, (x, y) in enumerate(seeds):
    m = MCP_Geometric(cost); c, _ = m.find_costs([(y, x)])
    u = c < best; best[u] = c[u]; lab[u] = k + 1
lab[~mask] = 0
np.save('lab3.npy', lab); json.dump(seeds, open('seeds_all.json', 'w'))
rng = np.random.RandomState(7); cols = rng.randint(60, 255, (lab.max() + 1, 3))
vis = (im * .35 + cols[lab] * .65).astype(np.uint8); vis[lab == 0] = im[lab == 0] // 3
bd = (lab != np.roll(lab, 1, 0)) | (lab != np.roll(lab, 1, 1)); vis[bd] = 0
for k, (x, y) in enumerate(seeds): cv2.putText(vis, str(k + 1), (x - 8, y + 5), cv2.FONT_HERSHEY_SIMPLEX, .45, (0, 0, 0), 2)
Image.fromarray(vis).save('/tmp/ws3.png'); print(len(seeds))
