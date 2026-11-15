import numpy as np
from PIL import Image
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open('/mnt/user-data/uploads/ecde9030-image.png').convert('RGB')).astype(np.float32)
R,G,B=C[...,0],C[...,1],C[...,2];m=np.minimum(R,B)-G;a=np.clip((185-m)/120,0,1)
rows=[(158,384),(410,612),(640,886)];names=[['oak','pine','coppice','splitash'],['hollow','slagroots','log','snag'],['splitoak','offsetash','sapwood','orchard']]
COLS=[[(250,600),(600,900),(900,1290),(1290,1672)],[(250,560),(560,935),(935,1300),(1300,1672)],[(250,600),(600,975),(975,1300),(1300,1672)]]
for ri,(y0,y1) in enumerate(rows):
    for ci,(x0,x1) in enumerate(COLS[ri]):
        A=np.zeros_like(a);A[y0:y1,x0:x1]=a[y0:y1,x0:x1]
        if ri==0 and ci==0:A[:,505:600]=0     # the 1.8 m scale figure
        mk=A>.45;L,n=ndimage.label(mk,structure=np.ones((3,3)));sz=ndimage.sum(mk,L,range(1,n+1));ob=ndimage.find_objects(L)
        if not n:continue
        big=int(np.argmax(sz));bb=ob[big];keep=np.zeros_like(mk)
        for i in range(n):
            s=ob[i];w=s[1].stop-s[1].start;h=s[0].stop-s[0].start
            if sz[i]<12 or (w>250 and h<10):continue
            cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
            if i==big or (bb[1].start-40<=cx<=bb[1].stop+40 and bb[0].start-30<=cy<=bb[0].stop+6):keep|=L==i+1
        A=A*ndimage.binary_dilation(keep,iterations=2);A=np.clip((A-.1)/.9,0,1)
        bg=np.array([250,6,240],np.float32);aa=np.maximum(A,1e-3)[...,None];rgb=np.clip((C-(1-aa)*bg)/aa,0,255)
        sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(A>.95,60,0),0,None)*np.where(A>.95,1,.95);rgb[...,0]-=sp;rgb[...,2]-=sp
        ys,xs=np.where(A>.05);im=Image.fromarray(np.dstack([rgb,A*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
        im.save(SP+f'cft_{names[ri][ci]}.webp',quality=90,method=6)
N=[n for r in names for n in r];S=Image.new('RGB',(12*150,300),(70,60,50))
for i,n in enumerate(N):
  im=Image.open(SP+f'cft_{n}.webp');im.thumbnail((146,290));S.paste(im,(i*150,300-im.height),im)
S.save('/tmp/cf_trees.png')
