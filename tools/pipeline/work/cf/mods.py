import numpy as np
from PIL import Image
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open('/mnt/user-data/uploads/080890dc-image.png').convert('RGB')).astype(np.float32)
R=[('straight',(8,505,300,692)),('bend',(300,505,565,692)),('fork',(565,505,830,690)),('cascade',(830,505,1095,692)),('crossing',(1095,505,1370,692)),('rift',(1370,500,1665,692))]
for n,(x0,y0,x1,y1) in R:
    Cc=C[y0:y1,x0:x1];bg=np.median(np.concatenate([Cc[:3].reshape(-1,3),Cc[:,:3].reshape(-1,3),Cc[:,-3:].reshape(-1,3)]),0)
    d=np.sqrt(((Cc-bg)**2).sum(-1));a=np.clip((d-14)/26,0,1);mk=ndimage.binary_fill_holes(a>.5)
    L,k=ndimage.label(mk,structure=np.ones((3,3)));sz=ndimage.sum(mk,L,range(1,k+1));big=int(np.argmax(sz))
    keep=ndimage.binary_dilation(L==big+1,iterations=1);a=np.maximum(a,ndimage.binary_erosion(keep,iterations=3))*keep
    a=ndimage.gaussian_filter(a.astype(np.float32),.7)*keep
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*bg)/aa,0,255)
    ys,xs=np.where(a>.05);im=Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    im.save(SP+f'cfm_{n}.webp',quality=90,method=6);print(n,im.size)
S=Image.new('RGB',(6*290,200),(150,130,100))
for i,(n,_) in enumerate(R):
  im=Image.open(SP+f'cfm_{n}.webp');im.thumbnail((286,196));S.paste(im,(i*290,200-im.height),im)
S.save('/tmp/cf_mods.png')
