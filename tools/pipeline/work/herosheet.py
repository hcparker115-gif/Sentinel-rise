# usage: herosheet.py <sheet.png> <prefix>  -> writes assets/sp/<prefix>_NN.webp and prints [[w,h,hipX],...]
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage
import os;NR,NC=int(os.environ.get('ROWS',5)),int(os.environ.get('COLS',3));src,pre=sys.argv[1],sys.argv[2];S=float(sys.argv[3]) if len(sys.argv)>3 else .62
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32);H,W,_=im.shape
border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);bg=np.median(border,axis=0)
d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-22)/30,0,1);aa=np.maximum(a,1e-3)[...,None]
rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];pink=(r>g+45)&(b>g+25)&(a<.98);rgb[pink]=np.stack([(r[pink]+g[pink])/2,g[pink],g[pink]],-1)
# pink-tinted ground shadows (darker versions of the backdrop) are dropped
R_=np.maximum(im[...,0],1);rb=im[...,2]/R_;rg=im[...,1]/R_;br=bg[2]/bg[0];gr=bg[1]/bg[0]
shadowpink=(np.abs(rb-br)<.13)&(np.abs(rg-gr)<.11)&(im[...,0]>60)
a=np.where(shadowpink,0,a)
# sheets that already carry transparency: use their own alpha and colours instead of keying a backdrop
_ra=np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
if (_ra[...,3]<8).mean()>.2:
  a=_ra[...,3]/255;rgb=_ra[...,:3].copy();a=np.where(a<.03,0,a)
mask=a>.5;M=[];k=0
def cuts(prof,n,L):
  # boundaries at the emptiest line near each even split (figures don't always sit on the grid)
  out=[0]
  for i in range(1,n):
    c=round(i*L/n);w=round(L/n*.3);seg=prof[c-w:c+w];mn=seg.min()
    z=np.where(seg<=mn+1)[0];runs=np.split(z,np.where(np.diff(z)>1)[0]+1)
    best=min(runs,key=lambda r:abs((r[0]+r[-1])/2-w));out.append(c-w+int((best[0]+best[-1])//2))
  return out+[L]
CX=cuts(mask.sum(0),NC,W);RYC=[cuts(mask[:,CX[c]:CX[c+1]].sum(1),NR,H) for c in range(NC)]
for row in range(NR):
  for col in range(NC):
    y0,y1=RYC[col][row],RYC[col][row+1];x0,x1=CX[col],CX[col+1]
    m=mask[y0:y1,x0:x1];lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4))
    sizes=ndimage.sum(m,lab,range(1,n+1));keep=np.zeros_like(m)
    big=int(np.argmax(sizes))
    for j,s in enumerate(sizes):
      if s<=sizes.max()*.03:continue
      if j!=big:
        ys_,xs_=np.where(lab==j+1)
        if ys_.min()<=1 or ys_.max()>=lab.shape[0]-2:continue   # a neighbour's sword poking across the cell edge
      keep|=(lab==j+1)
    al=a[y0:y1,x0:x1]*keep;ys,xs=np.where(al>.05);yy0,yy1,xx0,xx1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgba=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)[yy0:yy1,xx0:xx1]
    img=Image.fromarray(rgba,'RGBA');img=img.resize((round(img.width*S),round(img.height*S)),Image.LANCZOS)
    A=np.asarray(img)[...,3]>128;h=A.shape[0];band=A[int(h*.5):int(h*.7)];hip=float(np.median(np.where(band)[1]))
    img.save(f'/home/claude/game/assets/sp/{pre}_{k:02d}.webp',quality=90,method=6);M.append([img.width,img.height,round(hip,1)]);k+=1
print(json.dumps(M))
