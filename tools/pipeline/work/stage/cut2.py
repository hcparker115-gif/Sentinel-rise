import sys,numpy as np
from PIL import Image
from scipy import ndimage
src,view,out=sys.argv[1],int(sys.argv[2]),sys.argv[3]
im=np.asarray(Image.open(src).convert('RGBA')).astype(np.float32);a=im[...,3]
a=np.where(a<24,0,np.where(a>235,255,a))
fg=a>0
lab,n=ndimage.label(ndimage.binary_dilation(fg,iterations=3));sz=ndimage.sum(fg,lab,range(1,n+1))
keep=np.zeros_like(fg)
for j,s in enumerate(sz):
  if s>1500:keep|=lab==j+1
fg&=keep;a=np.where(fg,a,0)
col=fg.sum(0)>0;W=len(col);runs=[];x=0
while x<W:
  if col[x]:
    s=x
    while x<W and col[x]:x+=1
    runs.append([s,x])
  else:x+=1
m=[runs[0]]
for r in runs[1:]:
  if r[0]-m[-1][1]<14:m[-1][1]=r[1]
  else:m.append(r)
m=[r for r in m if r[1]-r[0]>60]
assert len(m)==4,m
x0,x1=m[view];sub=a[:,x0:x1];ys=np.where(sub.any(1))[0];y0,y1=ys.min(),ys.max()+1
o=im[y0:y1,x0:x1].copy();o[...,3]=sub[y0:y1]
Image.fromarray(o.astype(np.uint8),'RGBA').save(out);print(out,o.shape[:2])
