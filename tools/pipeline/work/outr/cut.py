import numpy as np
from PIL import Image
from scipy import ndimage
def proc(fn,lines,blanks,out):
    im=np.asarray(Image.open(fn).convert('RGB')).astype(np.float32);H,W,_=im.shape
    bg=np.median(im[150:300,1655:1665].reshape(-1,3),axis=0)
    d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-40)/70,0,1);aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20);rgb[pink]=np.stack([g[pink]*1.05,g[pink],g[pink]*1.08],-1)
    ispink=a<.3
    for y0,y1 in lines:
        cols=ispink[max(0,y0-3)]&ispink[min(H-1,y1+3)]
        a[y0-1:y1+2,cols]=0
    for x0,y0,x1,y1 in blanks:a[y0:y1,x0:x1]=0
    m=a>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4))
    sizes=ndimage.sum(m,lab,range(1,n+1));objs=ndimage.find_objects(lab)
    C=[j for j in range(n) if sizes[j]>6000]
    C.sort(key=lambda j:(round(((objs[j][0].stop))/250),objs[j][1].start))
    res=[]
    for k,j in enumerate(C):
        sl=objs[j];keep=lab[sl]==j+1;al=a[sl]*keep;ys,xs=np.where(al>.05)
        sub=np.dstack([rgb[sl],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
        Image.fromarray(sub,'RGBA').save(f'{out}{k:02d}.png');res.append((sl[0].start,sl[0].stop,sl[1].start,sl[1].stop,sub.shape[:2]))
    return res
g=proc('/mnt/user-data/uploads/dc22dd28-image.png',[(116,118),(525,527)],[(0,0,1672,100),(0,95,280,142),(0,498,280,552),(0,448,1672,482),(0,856,1672,890),(0,925,1672,941),(0,0,22,941),(1650,0,1672,941)],'g')
l=proc('/mnt/user-data/uploads/d0e66e17-image.png',[(340,343),(623,626)],[(0,0,170,941),(0,0,1672,8),(340,0,1330,56),(0,302,1672,333),(0,584,1672,616),(0,882,1672,914),(0,928,1672,941),(1650,0,1672,941)],'l')
print(len(g),[x[4] for x in g]);print(len(l),[x[4] for x in l])
