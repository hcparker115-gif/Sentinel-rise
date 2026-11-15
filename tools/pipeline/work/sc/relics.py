import numpy as np
from PIL import Image
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open('relic.png').convert('RGB')).astype(np.float32)
pk=np.array([253,138,196],np.float32)
d=np.sqrt(((C-pk)**2).sum(-1));a=np.clip((d-38)/55,0,1)
rows=[(383,531),(533,681),(683,830)];cols=[(0,418),(420,836),(838,1252),(1255,1672)]
names=['island','bridge','splitoak','rootpocket','pine','townhouse','lavaarc','clockplaza','glassnode','synapse','ringseg','stair']
LAB=135
for i,n in enumerate(names):
    y0,y1=rows[i//4];x0,x1=cols[i%4]
    A=np.zeros_like(a);A[y0+2:y1-2,x0+4:x1-3]=a[y0+2:y1-2,x0+4:x1-3]
    mk=A>.5;L,k=ndimage.label(mk,structure=np.ones((3,3)));sz=ndimage.sum(mk,L,range(1,k+1));ob=ndimage.find_objects(L)
    keep=np.zeros_like(mk)
    for j in range(k):
        s=ob[j];cx=(s[1].start+s[1].stop)/2
        if sz[j]<25:continue
        if s[1].stop<x0+(175 if n=='pine' else LAB)+12 and sz[j]<900:continue      # label letters
        if n=='island' and s[1].start>x0+370:continue      # scale figure
        keep|=L==j+1
    A=A*ndimage.binary_dilation(keep,iterations=2)
    aa=np.maximum(A,1e-3)[...,None];rgb=np.clip((C-(1-aa)*pk)/aa,0,255)
    # kill pink fringe
    fr=(A<.97)[...,None];rgb=np.where(fr,np.minimum(rgb,np.dstack([rgb[...,1]*1.25+30]*3)),rgb)
    ys,xs=np.where(A>.05);im=Image.fromarray(np.dstack([rgb,A*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    im.save(SP+f'scr_{n}.webp',quality=90,method=6);print(n,im.size)
S=Image.new('RGB',(12*170,240),(40,36,52))
for i,n in enumerate(names):
  im=Image.open(SP+f'scr_{n}.webp');im.thumbnail((166,236));S.paste(im,(i*170,240-im.height),im)
S.save('/tmp/sc_relics.png')
