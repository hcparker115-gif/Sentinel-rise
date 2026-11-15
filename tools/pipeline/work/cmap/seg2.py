import numpy as np,cv2,json
from PIL import Image
from scipy import ndimage
im=np.load('crop.npy');H,W,_=im.shape;f=im.astype(int);r,g,b=f[...,0],f[...,1],f[...,2]
hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV).astype(int);h,s,v=hsv[...,0]*2,hsv[...,1],hsv[...,2]
bl=cv2.GaussianBlur(im,(0,0),9);bh=cv2.cvtColor(bl,cv2.COLOR_RGB2HSV).astype(int)
teal=(bh[...,0]*2>=160)&(bh[...,0]*2<=200)&(bh[...,1]>70)
lab,n=ndimage.label(teal);sz=ndimage.sum(teal,lab,range(1,n+1));veil=lab==int(np.argmax(sz))+1
veil=ndimage.binary_fill_holes(veil)
plaques=[(150,160,425,214),(606,106,832,172),(1000,116,1212,184),(648,290,898,360),(152,522,386,592)]
PL=np.zeros((H,W),bool)
for x0,y0,x1,y1 in plaques:PL[y0:y1,x0:x1]=True
ov=np.zeros((H,W),bool)
blue=(b>140)&(r<90)&(b>g+50);red=(r>150)&(g<70)&(b<75)&(r>g+90)
for m in (blue,red):
  L,N=ndimage.label(ndimage.binary_dilation(m,iterations=3))
  for sl in ndimage.find_objects(L):
    y0,y1,x0,x1=sl[0].start,sl[0].stop,sl[1].start,sl[1].stop
    ov[max(0,y0-6):min(H,y1+30),max(0,x0-10):min(W,x1+6)]=True
vband=ndimage.binary_dilation(veil,iterations=14)
gold=vband&(r>b+28)&(v>110)
ov|=ndimage.binary_dilation(gold,iterations=3)
ov[0:112,0:80]=True;ov[0:18,110:180]=True
ov&=~PL
np.save('ov.npy',ov);np.save('veil.npy',veil)
clean=cv2.inpaint(im,(ov*255).astype(np.uint8),9,cv2.INPAINT_TELEA)
np.save('clean.npy',clean);Image.fromarray(clean).save('/tmp/clean.png')
vis=im.copy();vis[ov]=(vis[ov]*.4+np.array([255,0,0])*.6).astype(np.uint8);Image.fromarray(vis).save('/tmp/ov.png')
