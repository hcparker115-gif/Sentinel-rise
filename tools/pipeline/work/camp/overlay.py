import numpy as np, cv2
from PIL import Image
from scipy import ndimage
m = np.asarray(Image.open('mock.png').convert('RGB')).astype(int); H, W, _ = m.shape
r, g, b = m[..., 0], m[..., 1], m[..., 2]
yy, xx = np.mgrid[0:H, 0:W]
green = (g > r + 4) & (g > b)
sea = (b > r + 20) & (b > g - 10)
navy = (b > r + 6)
A = np.zeros((H, W), bool)
A |= (xx < 112) & (yy >= 40) & (yy < 210) & ~green                       # book stack
cr = (xx >= 122) & (xx < 208) & (yy < 92) & ((b > r + 30) | ((r + g + b) / 3 > 120) & (r > b + 20))
A |= ndimage.binary_fill_holes(ndimage.binary_closing(cr, iterations=2))  # sentinel banner
A |= (((xx < 150) & (yy < 835)) | (xx < 78)) & (yy >= 740) & ~sea                                     # scroll + frame corner, bottom left
A |= (xx >= 1590) & (yy >= 740) & ~navy                                  # compass + corner, bottom right
A |= (xx >= 1600) & (yy < 110) & (r > b + 10)                            # top-right ornament
A &= ~(((xx >= 12) & (xx < 1662) & (yy >= 62) & (yy < 819)) & (yy > 230) & (yy < 740))  # never over the middle
A = ndimage.binary_opening(A, iterations=1)
L, N = ndimage.label(A); sz = ndimage.sum(A, L, range(1, N + 1)); A = np.isin(L, [i + 1 for i in range(N) if sz[i] > 150])
a = cv2.GaussianBlur(A.astype(np.float32), (0, 0), .7)
a = np.clip(a * 1.3, 0, 1)
ys, xs = np.nonzero(a > 0)
out = np.dstack([m * (a[..., None] > 0), a[..., None] * 255]).astype(np.uint8)
Image.fromarray(out).save('out/board_over.webp', quality=92, method=6)
vis = Image.new('RGBA', (W, H), (255, 0, 255, 255)); vis.alpha_composite(Image.fromarray(out)); vis.convert('RGB').resize((835, 470)).save('/tmp/ov2.png')
import os; print(os.path.getsize('out/board_over.webp'))
