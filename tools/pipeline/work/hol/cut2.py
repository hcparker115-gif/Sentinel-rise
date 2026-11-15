import numpy as np
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
im=np.asarray(Image.open(U+'7b1d0584-image.png').convert('RGB')).astype(np.float32);H,W,_=im.shape
bg=np.median(im[200:300,1600:1640].reshape(-1,3),axis=0)
d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-40)/70,0,1);aa=np.maximum(a,1e-3)[...,None]
rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
pink=(r>g+40)&(b>g+20)&(a<.97);rgb[pink]=np.stack([(r[pink]*.3+g[pink]*.7),g[pink],(b[pink]*.3+g[pink]*.7)],-1)
for bx0,by0,bx1,by1 in [(430,0,1245,47),(0,0,1672,12),(0,0,168,941),(0,0,12,941),(1655,0,1672,941)]:a[by0:by1,bx0:bx1]=0
bands=[(46,351),(381,639),(677,905)];XS=[168,470,870,1270,1655]
k=0;out=[]
for y0,y1 in bands:
    for c in range(4):
        x0,x1=XS[c],XS[c+1];A=a[y0:y1,x0:x1].copy();m=A>.5
        lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=2));sz=ndimage.sum(m,lab,range(1,n+1))
        big=np.argmax(sz);keep=np.zeros_like(m)
        for j in range(n):
            if j==big or sz[j]>sz[big]*.004:
                ys,xs=np.where(lab==j+1)
                if j!=big and (xs.min()==0 or xs.max()==m.shape[1]-1):continue
                keep|=lab==j+1
        al=A*keep;ys,xs=np.where(al>.05)
        sub=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
        Image.fromarray(sub,'RGBA').save(f'tbc{k:02d}.png');out.append(sub.shape[:2]);k+=1
print(out)
