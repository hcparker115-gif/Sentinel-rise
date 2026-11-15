import cv2, numpy as np, sys
from PIL import Image
U='/mnt/user-data/uploads/'
sheets={'knight':'95687182-image.png','druid':'cba4bc9d-image.png','paladin':'7cb4b5e3-image.png','gem':'c7327cf1-image.png'}
for name,f in sheets.items():
    im=cv2.imread(U+f)
    small=cv2.resize(im,(960,540),interpolation=cv2.INTER_AREA)
    # background estimate from border
    b=np.concatenate([small[:8].reshape(-1,3),small[-8:].reshape(-1,3)])
    med=np.median(b,axis=0)
    d=np.linalg.norm(small.astype(float)-med,axis=2)
    cols=(d>40).sum(axis=0)
    print(name,'bg',med, 'cols>20:', [i for i in range(0,960,40) if cols[i]>20])
