import numpy as np,json,sys
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
# name: (sheet, crop x0,y0,x1,y1, output width)
J={
 'watch':('f03f75ba',60,30,620,700,300),
 'warren':('96c02e85',0,118,800,545,330),
 'grove':('21b76720',20,10,680,545,300),
 'forge':('a96c8520',20,15,660,540,280),
 'post':('df6bc44c',80,82,950,658,380),
 'hall':('10d23466',30,100,770,592,330),
 'wheat':('7e87bcb1',60,128,790,634,230),
 'wheat0':('7e87bcb1',30,690,308,864,230),
 'wheat1':('7e87bcb1',325,690,605,864,230),
 'way':('b941c5de',40,58,512,558,170),
 'way0':('b941c5de',90,598,342,870,170),
 'trees':('d8005633',10,80,760,622,300),
 'stump':('d8005633',300,700,642,870,170),
 'mage':('5b709c4f',50,20,532,870,190),
 'depot':('36345fa4',15,80,722,630,270),
 'gate':('4fa26f6f',30,30,692,538,300),
 'arcanum':('c2127faa',60,125,482,838,120),
 'range':('1c2959c2',15,35,1058,628,380),
 'verdant':('5b0b8cd3',125,30,507,592,120),
 'crystal':('b941c5de',815,665,960,870,70),
}
only=sys.argv[1:] or list(J)
out={}
for name in only:
  sh,x0,y0,x1,y1,OW=J[name]
  im=np.asarray(Image.open(U+sh+'-image.png').convert('RGB')).astype(np.float32)
  border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);bg=np.median(border,axis=0)
  im=im[y0:y1,x0:x1]
  d=np.sqrt(((im-bg)**2).sum(2));a=np.clip((d-28)/36,0,1);aa=np.maximum(a,1e-3)[...,None]
  rgb=np.clip((im-(1-aa)*bg)/aa,0,255);r,g,b=rgb[...,0],rgb[...,1],rgb[...,2];pink=(r>g+55)&(b>g+25)&(a<.98);rgb[pink]=np.stack([(r[pink]+g[pink])/2,g[pink],np.minimum(b[pink],g[pink]+40)],-1)
  # pink-tinted drop shadow under models
  R_=np.maximum(im[...,0],1);rb=im[...,2]/R_;rg=im[...,1]/R_;sp=(np.abs(rb-bg[2]/bg[0])<.12)&(np.abs(rg-bg[1]/bg[0])<.1)&(im[...,0]>70);a=np.where(sp,0,a)
  m=a>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=2));sz=ndimage.sum(m,lab,range(1,n+1));big=int(np.argmax(sz));keep=lab==big+1
  H,W=m.shape
  for j,s in enumerate(sz):
    if j==big or s<sz.max()*.01:continue
    ys,xs=np.where(lab==j+1)
    if xs.min()<=1 or ys.min()<=1 or xs.max()>=W-2 or ys.max()>=H-2:continue
    keep|=lab==j+1
  al=a*keep;ys,xs=np.where(al>.05)
  o=np.dstack([rgb,al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
  img=Image.fromarray(o,'RGBA');img=img.resize((OW,round(img.height*OW/img.width)),Image.LANCZOS)
  img.save(f'/home/claude/work/bld/{name}.png');out[name]=img.size;print(name,img.size)
