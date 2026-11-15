import numpy as np
from PIL import Image
from scipy import ndimage
im=np.asarray(Image.open('/mnt/user-data/uploads/c2631786-image.png').convert('RGB')).astype(np.float32)
H,W,_=im.shape
border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);bg=np.median(border,axis=0)
d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-38)/60,0,1);aa=np.maximum(a,1e-3)[...,None]
rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];pink=(r>g+40)&(b>g+20);rgb[pink]=np.stack([g[pink]*1.05,g[pink],g[pink]*1.05],-1)
mask=a>.5
rows=[(0,372,3),(372,645,3),(645,941,4)]
k=0
for y0,y1,n in rows:
  for i in range(n):
    x0,x1=round(i*W/n),round((i+1)*W/n)
    m=mask[y0:y1,x0:x1];lab,nn=ndimage.label(ndimage.binary_dilation(m,iterations=3))
    if nn==0:continue
    sizes=ndimage.sum(m,lab,range(1,nn+1));keep=np.zeros_like(m)
    for j,s in enumerate(sizes):
      if s>sizes.max()*.12:keep|=(lab==j+1)
    al=a[y0:y1,x0:x1]*keep
    ys,xs=np.where(al>.05);yy0,yy1,xx0,xx1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgba=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)[yy0:yy1,xx0:xx1]
    Image.fromarray(rgba,'RGBA').save(f'/home/claude/work/cut/mtn_{k:02d}.png');print(k,rgba.shape[1],'x',rgba.shape[0]);k+=1
