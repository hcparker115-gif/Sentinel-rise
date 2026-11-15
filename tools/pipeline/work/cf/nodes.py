import numpy as np
from PIL import Image
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open('/mnt/user-data/uploads/5a4aebef-image.png').convert('RGB')).astype(np.float32)
print(C[300,5],C[600,830],C[930,10])
R=[('charwood',(5,280,365,468)),('charwood0',(365,300,685,468)),('iron',(838,280,1180,470)),('iron0',(1180,300,1528,470)),
   ('brim',(5,494,370,672)),('brim0',(370,520,685,672)),('slag',(838,490,1195,672)),('slag0',(1195,520,1528,672)),
   ('shard',(5,700,370,895)),('shard0',(370,720,685,895)),('resid',(838,700,1190,895)),('resid0',(1190,730,1528,895))]
out={}
for n,(x0,y0,x1,y1) in R:
    Cc=C[y0:y1,x0:x1];bg=np.median(np.concatenate([Cc[:4].reshape(-1,3),Cc[:,:4].reshape(-1,3),Cc[:,-4:].reshape(-1,3)]),0)
    d=np.sqrt(((Cc-bg)**2).sum(-1));a=np.clip((d-22)/50,0,1);mk=a>.4
    L,k=ndimage.label(mk,structure=np.ones((3,3)));sz=ndimage.sum(mk,L,range(1,k+1));ob=ndimage.find_objects(L);big=int(np.argmax(sz));bb=ob[big];keep=np.zeros_like(mk)
    for i in range(k):
        s=ob[i];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        if sz[i]<10 or ((s[0].stop-s[0].start)<6 and (s[1].stop-s[1].start)>40):continue
        if i==big or (bb[1].start-25<=cx<=bb[1].stop+25 and bb[0].start-60<=cy<=bb[0].stop+4):keep|=L==i+1
    keep[:4]=False
    a=a*ndimage.binary_dilation(keep,iterations=2);a[:3]=0;a=np.clip((a-.08)/.92,0,1);aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*bg)/aa,0,255)
    ys,xs=np.where(a>.05);im=Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    im.save(SP+f'cfn_{n}.webp',quality=90,method=6);out[n]=im.size
print(out)
S=Image.new('RGB',(12*150,200),(70,60,50))
for i,(n,_) in enumerate(R):
  im=Image.open(SP+f'cfn_{n}.webp');im.thumbnail((146,196));S.paste(im,(i*150,200-im.height),im)
S.save('/tmp/cf_nodes.png')
