import numpy as np,cv2
from PIL import Image
im=np.asarray(Image.open('/mnt/user-data/uploads/04fe6abe-image.png').convert('RGB'))[64:817,12:1279].copy();H,W,_=im.shape
np.save('crop.npy',im);Image.fromarray(im).save('/tmp/crop.png')
f=im.astype(int);r,g,b=f[...,0],f[...,1],f[...,2]
hsv=cv2.cvtColor(im,cv2.COLOR_RGB2HSV).astype(int);h,s,v=hsv[...,0],hsv[...,1],hsv[...,2]
blue=(b>140)&(r<90)&(b>g+50)            # banner cloth / shields
red=(r>150)&(g<70)&(b<75)&(r>g+90)      # enemy banners
gold=(r>170)&(g>130)&(b<120)&(r>b+80)   # route, outline, plaque frames
masks={'blue':blue,'red':red,'gold':gold}
for k,m in masks.items():print(k,m.sum())
vis=im.copy();vis[blue]=[0,255,255];vis[red]=[255,0,255];vis[gold]=[255,0,0]
Image.fromarray(vis).save('/tmp/m_vis.png')
