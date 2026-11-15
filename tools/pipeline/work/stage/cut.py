# cut one view out of a white-background turnaround sheet -> RGBA cutout
import sys,numpy as np
from PIL import Image
from scipy import ndimage
src,view,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32);H,W,_=im.shape
d=np.sqrt(((255-im)**2).sum(2))            # distance from pure white
sat=im.max(2)-im.min(2)
near=(d<34)&(sat<22)
lab,n=ndimage.label(near)
edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
bg=np.isin(lab,list(edge))
# enclosed pockets of flat white (gaps between arm and body) are background too
sizes=ndimage.sum(near,lab,range(1,n+1));means=ndimage.mean(d,lab,range(1,n+1))
for j in range(n):
  if (j+1) not in edge and sizes[j]>350 and means[j]<9: bg|=lab==j+1
fg=~bg
# split the sheet into figures by empty columns
col=fg.sum(0)>3;runs=[];x=0
while x<W:
  if col[x]:
    s=x
    while x<W and col[x]:x+=1
    runs.append((s,x))
  else:x+=1
runs=[r for r in runs if r[1]-r[0]>40]
# merge tiny gaps (sword tips etc.)
m=[list(runs[0])]
for a,b in runs[1:]:
  if a-m[-1][1]<18:m[-1][1]=b
  else:m.append([a,b])
assert len(m)>=4,m
x0,x1=m[view];x0=max(0,x0-4);x1=min(W,x1+4)
f=fg[:,x0:x1];ys=np.where(f.any(1))[0];y0,y1=ys.min(),ys.max()+1
crop=im[y0:y1,x0:x1];fgc=f[y0:y1]
# keep the largest connected figure (+ big pieces like a separate sword)
lab2,n2=ndimage.label(ndimage.binary_dilation(fgc,iterations=2));sz=ndimage.sum(fgc,lab2,range(1,n2+1));keep=np.zeros_like(fgc)
for j,s in enumerate(sz):
  if s>sz.max()*.02:keep|=lab2==j+1
fgc&=keep
# soft edge: alpha from distance-to-white on the boundary band only
dd=d[y0:y1,x0:x1]
band=ndimage.binary_dilation(fgc,iterations=2)&~ndimage.binary_erosion(fgc,iterations=2)
a=np.where(fgc,1.0,0.0)
soft=np.clip((dd-6)/40,0,1)
a=np.where(band,np.minimum(np.where(ndimage.binary_dilation(fgc,iterations=1),1,0),soft*1.0+(fgc*0.0)),a)
a=np.where(band&fgc,np.maximum(soft,.0),a)
a=ndimage.gaussian_filter(a,.6)*np.where(ndimage.binary_dilation(fgc,iterations=2),1,0)
# remove the white fringe: un-premultiply against white
aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((crop-(1-aa)*255)/aa,0,255)
rgb=np.where(a[...,None]>.995,crop,rgb)
o=np.dstack([rgb,np.clip(a*255,0,255)]).astype(np.uint8)
Image.fromarray(o,'RGBA').save(out);print(out,o.shape)
