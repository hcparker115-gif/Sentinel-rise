import sys,numpy as np
from PIL import Image
from scipy import ndimage
src=sys.argv[1];S=.74
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32);H,W,_=im.shape
border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);bg=np.median(border,axis=0)
d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-26)/34,0,1);aa=np.maximum(a,1e-3)[...,None]
rgb=np.clip((im-(1-aa)*bg)/aa,0,255)
r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];pink=(r>g+60)&(b>g+30)&(a<.98);rgb[pink]=np.stack([(r[pink]+g[pink])/2,g[pink],g[pink]],-1)
mask=a>.5
def cuts(prof,n,L):
  out=[0]
  for i in range(1,n):
    c=round(i*L/n);w=round(L/n*.3);seg=prof[c-w:c+w];mn=seg.min();z=np.where(seg<=mn+1)[0];runs=np.split(z,np.where(np.diff(z)>1)[0]+1)
    best=min(runs,key=lambda r:abs((r[0]+r[-1])/2-w));out.append(c-w+int((best[0]+best[-1])//2))
  return out+[L]
# rows are uneven on this sheet: find them from the row profile
prof=mask.sum(1);rows=[0]
for target in (.49,.73):
  c=int(H*target);w=int(H*.06);seg=prof[c-w:c+w];rows.append(c-w+int(np.argmin(seg)))
rows.append(H)
names=[['f1_oak','f1_birch','f1_pine','f1_apple'],['f1_bush','f1_fern','f1_tuft','f1_flowers'],['f1_rock','f1_log','f1_stump','f1_roots']]
for ri in range(3):
  y0,y1=rows[ri],rows[ri+1];CX=cuts(mask[y0:y1].sum(0),4,W)
  for ci in range(4):
    x0,x1=CX[ci],CX[ci+1];m=mask[y0:y1,x0:x1];lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=3))
    sz=ndimage.sum(m,lab,range(1,n+1));keep=np.zeros_like(m);big=int(np.argmax(sz))
    for j,s in enumerate(sz):
      if s<sz.max()*.004:continue
      ys,xs=np.where(lab==j+1)
      if j!=big and (xs.min()<=1 or xs.max()>=m.shape[1]-2 or ys.min()<=1 or ys.max()>=m.shape[0]-2):continue
      keep|=lab==j+1
    al=a[y0:y1,x0:x1]*keep;ys,xs=np.where(al>.05);yy0,yy1,xx0,xx1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    o=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)[yy0:yy1,xx0:xx1]
    img=Image.fromarray(o,'RGBA');img=img.resize((round(img.width*S),round(img.height*S)),Image.LANCZOS)
    img.save(f'/home/claude/game/assets/w/{names[ri][ci]}.webp',quality=90,method=6);print(names[ri][ci],img.size)
