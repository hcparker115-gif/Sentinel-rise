import numpy as np,cv2
from PIL import Image
from scipy import ndimage
C0=np.asarray(Image.open('/mnt/user-data/uploads/5b690fe3-image.png').convert('RGB'))
B={13:(0,50,550,300),14:(548,50,1095,300),15:(1093,50,1672,300),16:(0,292,550,540),17:(548,292,1095,540),18:(1093,292,1672,540)}
XL={13:122,14:112,15:115,16:135,17:122,18:148};YB={13:232,14:236,15:233,16:245,17:241,18:241}
ARW={13:[(185,208)],14:[(148,202)],15:[(152,204)],16:[(472,213)],18:[(240,216)]}
ERASE={14:[(55,145,133,170)],16:[(0,0,290,30)],17:[(0,0,290,30)],18:[(0,0,290,30)]}
for k,(x0,y0,x1,y1) in B.items():
    Cc=C0[y0:y1,x0:x1].copy()
    for (ax,ay) in ARW.get(k,[]):
        m=np.zeros(Cc.shape[:2],np.uint8);cv2.circle(m,(ax,ay),15,255,-1)
        wh=(Cc[...,0].astype(int)>200)&(Cc[...,1].astype(int)>190)&(Cc[...,2].astype(int)>160);m=(m>0)&ndimage.binary_dilation(wh,iterations=3)
        Cc=cv2.inpaint(Cc,m.astype(np.uint8)*255,7,cv2.INPAINT_TELEA)
    F=Cc.astype(np.float32);R,G,Bb=F[...,0],F[...,1],F[...,2];lum=R*.3+G*.59+Bb*.11
    pinkish=(R>G+18)&(Bb>G+4)&(lum>150)&(np.abs(R-Bb)<70)
    fg=~pinkish
    fg[:, :XL[k]]=False;fg[YB[k]:]=False
    for (a,b,c,d) in ERASE.get(k,[]):fg[b:d,a:c]=False
    L,n=ndimage.label(fg,structure=np.ones((3,3)));sz=ndimage.sum(fg,L,range(1,n+1));big=int(np.argmax(sz));keep=ndimage.binary_fill_holes(L==big+1)
    keep=ndimage.binary_opening(keep,iterations=1)
    a=ndimage.gaussian_filter(keep.astype(np.float32),.8)
    Image.fromarray(np.dstack([Cc,a*255]).astype(np.uint8),'RGBA').save(f'raw{k}.png')
