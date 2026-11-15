import numpy as np
from PIL import Image
W='/home/claude/game/assets/w/'
im=Image.open('/mnt/user-data/uploads/080890dc-image.png').convert('RGB')
X=[(26,216),(237,425),(443,629),(648,836),(852,1037),(1055,1239),(1258,1443),(1461,1648)]
N=['ash','basalt','cobble','gravel','clinker','clay','embers','seam']
def seamless(a):
    # mirror-free seamless tile: blend the crop with itself rolled by half, weighted toward the original at the centre
    h,w=a.shape[:2];r=np.roll(np.roll(a,h//2,0),w//2,1)
    yy,xx=np.mgrid[0:h,0:w];d=np.maximum(np.abs(yy-h/2)/(h/2),np.abs(xx-w/2)/(w/2));m=np.clip((d-.55)/.4,0,1)[...,None]
    return a*(1-m)+r*m
for (x0,x1),n in zip(X,N):
    c=np.asarray(im.crop((x0+6,258,x1-6,421))).astype(np.float32)
    s=min(c.shape[0],c.shape[1]);c=c[:s,:s]
    t=seamless(c);T=Image.fromarray(t.clip(0,255).astype(np.uint8)).resize((320,320),Image.LANCZOS)
    T.save(W+f'cfg_{n}.jpg',quality=88);print(n,T.size)
# lava: the straight channel, rotated so the flow runs level, centre strip
L=im.crop((10,520,300,720)).rotate(-33,resample=Image.BICUBIC,expand=True)
L.save('/tmp/lava_rot.png')
