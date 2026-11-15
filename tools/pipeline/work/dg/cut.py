import numpy as np
from PIL import Image
from scipy import ndimage
im=np.asarray(Image.open('/mnt/user-data/uploads/eb567730-image.png').convert('RGB')).astype(np.float32);H,W,_=im.shape
border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);bg=np.median(border,axis=0)
d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-26)/34,0,1);aa=np.maximum(a,1e-3)[...,None]
rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];pink=(r>g+60)&(b>g+30)&(a<.98);rgb[pink]=np.stack([(r[pink]+g[pink])/2,g[pink],g[pink]],-1)
mask=a>.5;out={}
for name,(x0,x1) in zip(['crypt','den','foundry'],[(0,575),(560,1120),(1110,1672)]):
  y0,y1=78,460;m=mask[y0:y1,x0:x1];lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=2));sz=ndimage.sum(m,lab,range(1,n+1))
  keep=lab==int(np.argmax(sz))+1
  for j,s in enumerate(sz):
    if s>sz.max()*.01:
      ys,xs=np.where(lab==j+1)
      if xs.min()>2 and xs.max()<m.shape[1]-3 and ys.min()>2 and ys.max()<m.shape[0]-3:keep|=lab==j+1
  al=a[y0:y1,x0:x1]*keep;ys,xs=np.where(al>.05)
  o=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
  img=Image.fromarray(o,'RGBA');img=img.resize((300,round(img.height*300/img.width)),Image.LANCZOS);out[name]=img;print(name,img.size,'touches edge',xs.min()<=1,xs.max()>=m.shape[1]-2,ys.min()<=1,ys.max()>=m.shape[0]-2)
# one sheet
Wt=sum(i.width for i in out.values())+8;Ht=max(i.height for i in out.values());S=Image.new('RGBA',(Wt,Ht),(0,0,0,0));R={};x=0
for k,i in out.items():S.paste(i,(x,0));R[k]=[x,0,i.width,i.height];x+=i.width+4
S.save('/home/claude/game/assets/w/dungeons.webp',quality=92,method=6,alpha_quality=100);print(R)
prev=Image.new('RGB',(Wt,Ht),(70,95,55));prev.paste(S,(0,0),S);prev.save('/tmp/dg.png')
import json;json.dump(R,open('/tmp/dgrect.json','w'))
