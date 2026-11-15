import numpy as np,sys
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
def proc(fn,bands,blanks,out,minsz=6000):
    im=np.asarray(Image.open(U+fn).convert('RGB')).astype(np.float32);H,W,_=im.shape
    bg=np.median(im[200:300,1600:1640].reshape(-1,3),axis=0)
    d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-40)/70,0,1);aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20)&(a<.97);rgb[pink]=np.stack([(r[pink]*.3+g[pink]*.7),g[pink],(b[pink]*.3+g[pink]*.7)],-1)
    for bx0,by0,bx1,by1 in blanks:a[by0:by1,bx0:bx1]=0
    k=0;sizes_out=[]
    for y0,y1 in bands:
        A=a[y0:y1];m=A>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4))
        sz=ndimage.sum(m,lab,range(1,n+1));objs=ndimage.find_objects(lab)
        C=sorted([j for j in range(n) if sz[j]>minsz],key=lambda j:objs[j][1].start)
        for j in C:
            sl=objs[j];keep=lab[sl]==j+1;al=A[sl]*keep;ys,xs=np.where(al>.05)
            sub=np.dstack([rgb[y0:y1][sl],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
            Image.fromarray(sub,'RGBA').save(f'{out}{k:02d}.png');sizes_out.append(sub.shape[:2]);k+=1
    print(out,k,sizes_out)
proc('1094dc7c-image.png',[(61,346),(361,647),(664,921)],[(0,0,1672,45),(0,0,195,941)],'drc')
proc('f7fb9d13-image.png',[(55,331),(339,618),(629,918)],[(0,0,1672,45),(0,0,255,941)],'drm')
proc('36e8ff5c-image.png',[(55,311),(346,604),(644,894)],[(0,0,1672,48),(0,0,248,941),(0,0,14,941),(1655,0,1672,941)],'tbm')
proc('7b1d0584-image.png',[(46,351),(378,639),(676,905)],[(430,0,1245,47),(0,0,1672,12),(0,0,168,941),(0,0,12,941),(1655,0,1672,941)],'tbc')
