import numpy as np,json
from PIL import Image
from scipy import ndimage
def key(fn,blank_rows,xmin):
    im=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32);H,W,_=im.shape
    bg=np.median(im[60:300,1600:1660].reshape(-1,3),axis=0)
    d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-40)/70,0,1);aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20);rgb[pink]=np.stack([g[pink]*1.05,g[pink],g[pink]*1.08],-1)
    for y0,y1 in blank_rows:a[max(0,y0-2):y1+3]=0
    a[:,:xmin]=0
    return rgb,a,bg
def figs(rgb,a,bands):
    out=[]
    for (y0,y1) in bands:
        m=a[y0:y1]>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=5))
        sizes=ndimage.sum(m,lab,range(1,n+1));objs=ndimage.find_objects(lab)
        cand=[(objs[j][1].start,j) for j in range(n) if sizes[j]>4000]
        cand.sort()
        for _,j in cand:
            sl=objs[j];keep=(lab[sl]==j+1)
            al=a[y0:y1][sl]*keep;ys,xs=np.where(al>.05)
            sub=np.dstack([rgb[y0:y1][sl],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
            out.append(sub)
    return out
C=key('/mnt/user-data/uploads/1091c7ec-image.png',[(0,53),(311,340),(602,631),(893,924)],155)
Mv=key('/mnt/user-data/uploads/f42db80d-image.png',[(0,50),(303,330),(338,340),(596,624),(632,635),(896,926)],225)
cf=figs(C[0],C[1],[(54,311),(341,602),(632,893)])
mf=figs(Mv[0],Mv[1],[(51,303),(341,596),(636,896)])
print(len(cf),len(mf),[f.shape[:2] for f in cf],[f.shape[:2] for f in mf])
for i,f in enumerate(cf):Image.fromarray(f,'RGBA').save(f'c{i:02d}.png')
for i,f in enumerate(mf):Image.fromarray(f,'RGBA').save(f'm{i:02d}.png')
