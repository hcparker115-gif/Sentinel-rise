import numpy as np
from PIL import Image
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open('/mnt/user-data/uploads/5890ede7-image.png').convert('RGB')).astype(np.float32)
P=[('market',(8,190,553,478)),('foundry',(563,190,1108,478)),('gate',(1118,190,1663,478)),('quay',(8,528,553,872)),('echo',(563,528,1108,872)),('ward',(1118,528,1663,872))]
for n,(x0,y0,x1,y1) in P:
    Cc=C[y0:y1,x0:x1];h,w=Cc.shape[:2]
    corners=np.concatenate([Cc[:20,:20].reshape(-1,3),Cc[:20,-20:].reshape(-1,3),Cc[-20:,:20].reshape(-1,3),Cc[-20:,-20:].reshape(-1,3)]);bg=np.median(corners,0)
    d=np.sqrt(((Cc-bg)**2).sum(-1));a=np.clip((d-16)/30,0,1);mk=a>.5
    L,k=ndimage.label(mk,structure=np.ones((3,3)));sz=ndimage.sum(mk,L,range(1,k+1));big=int(np.argmax(sz));keep=ndimage.binary_fill_holes(L==big+1)
    keep=ndimage.binary_opening(keep,iterations=2);a=ndimage.gaussian_filter(keep.astype(np.float32),.8)
    ys,xs=np.where(a>.05);im=Image.fromarray(np.dstack([Cc,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    im.save(SP+f'cfk_{n}.webp',quality=88,method=6);print(n,im.size,bg)
S=Image.new('RGB',(3*560,2*350),(60,90,60))
for i,(n,_) in enumerate(P):
    im=Image.open(SP+f'cfk_{n}.webp');im.thumbnail((550,340));S.paste(im,((i%3)*560,(i//3)*350),im)
S.save('/tmp/cfk.png')
