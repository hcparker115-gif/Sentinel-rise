import numpy as np
from PIL import Image
from scipy import ndimage
def proc(fn,lines,blanks,out,bgbox):
    im=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32);H,W,_=im.shape
    y0,y1,x0,x1=bgbox;bg=np.median(im[y0:y1,x0:x1].reshape(-1,3),axis=0)
    d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-40)/70,0,1);aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20)&(a<.97);rgb[pink]=np.stack([(r[pink]*.3+g[pink]*.7),g[pink],(b[pink]*.3+g[pink]*.7)],-1)
    ispink=a<.3
    for l0,l1 in lines:
        cols=ispink[max(0,l0-3)]&ispink[min(H-1,l1+3)]
        a[l0-1:l1+2,cols]=0
    for bx0,by0,bx1,by1 in blanks:a[by0:by1,bx0:bx1]=0
    m=a>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4))
    sizes=ndimage.sum(m,lab,range(1,n+1));objs=ndimage.find_objects(lab)
    C=[j for j in range(n) if sizes[j]>6000]
    C.sort(key=lambda j:(round(objs[j][0].stop/290),objs[j][1].start))
    res=[]
    for k,j in enumerate(C):
        sl=objs[j];keep=lab[sl]==j+1;al=a[sl]*keep;ys,xs=np.where(al>.05)
        sub=np.dstack([rgb[sl],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
        Image.fromarray(sub,'RGBA').save(f'{out}{k:02d}.png');res.append((sl[0].start,sl[0].stop,sl[1].start,sub.shape[:2]))
    return res
mv=proc('/mnt/user-data/uploads/93619b9c-image.png',[(310,312),(596,597),(890,891)],[(0,0,1672,56),(0,0,232,941),(0,314,1672,338),(0,599,1672,622),(0,893,1672,918),(0,926,1672,941),(1648,0,1672,941)],'mv',(150,250,1590,1630))
cb=proc('/mnt/user-data/uploads/f8017a03-image.png',[(354,355),(644,646)],[(0,0,1672,56),(0,0,190,941),(0,322,1672,350),(0,612,1672,640),(0,895,1672,925),(0,926,1672,941),(1648,0,1672,941)],'cb',(150,250,1600,1630))
print(len(mv),[x[3] for x in mv]);print(len(cb),[x[3] for x in cb])
