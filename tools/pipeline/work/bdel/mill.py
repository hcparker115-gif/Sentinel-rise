import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage
im=np.asarray(Image.open('/mnt/user-data/uploads/86642182-image.png').convert('RGB')).astype(np.float32)
print('bg',im[300,5],im[700,5],im[450,400])
X0,Y0=0,60;C=im[Y0:Y0+410,X0:X0+420]
bg=np.array([253,103,193],np.float32)
d=np.sqrt(((C-bg)**2).sum(-1));a=np.clip((d-28)/60,0,1)
P=[(118,58),(190,24),(240,22),(300,40),(300,120),(305,185),(335,212),(335,255),(270,292),(240,312),(130,306),(40,296),(12,268),(55,228),(100,205)]
M=Image.new('L',(420,410),0);ImageDraw.Draw(M).polygon(P,fill=255);M=np.asarray(M)/255.
# soft fade along the bottom cut
yy=np.arange(410)[:,None];fade=np.clip((318-yy)/22,0,1)
a=a*M*fade
aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((C-(1-aa)*bg)/aa,0,255)
sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(a>.95,12,0),0,None);rgb[...,0]-=sp;rgb[...,2]-=sp
ys,xs=np.where(a>.04);out=np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
Image.fromarray(out,'RGBA').save('/home/claude/game/assets/sp/bd_mill.webp',quality=90,method=6)
b=Image.new('RGBA',(out.shape[1],out.shape[0]),(70,100,55,255));b.alpha_composite(Image.fromarray(out,'RGBA'));b.save('/tmp/bd_mill.png');print(out.shape)
