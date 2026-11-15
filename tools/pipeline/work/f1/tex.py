# seamless ground textures from the reference tiles: many soft round samples stamped with wrap-around
import numpy as np
from PIL import Image
src=np.asarray(Image.open('/mnt/user-data/uploads/c45f216e-image.png').convert('RGB')).astype(np.float32)
spans=[(13,274),(290,551),(567,827),(844,1104),(1121,1381),(1397,1659)]
names=['meadow','forest','dirt','grassdirt','moss','leaf']
N=512;rng=np.random.default_rng(7)
def tex(tile,scale,stamp,count,seed):
  r=np.random.default_rng(seed)
  t=Image.fromarray(tile.astype(np.uint8)).resize((int(tile.shape[1]*scale),int(tile.shape[0]*scale)),Image.LANCZOS);t=np.asarray(t).astype(np.float32);th,tw,_=t.shape
  out=np.zeros((N,N,3),np.float32)+t.reshape(-1,3).mean(0)
  # first a full coarse cover, then feathered stamps painted over each other (detail kept, seams cross-faded)
  yy,xx=np.mgrid[0:stamp,0:stamp];rr=np.hypot(yy-stamp/2+.5,xx-stamp/2+.5)/(stamp/2);m=np.clip((1-rr)/.45,0,1)
  m=m*m*(3-2*m)
  for k in range(count):
    sx=r.integers(0,tw-stamp);sy=r.integers(0,th-stamp);patch=t[sy:sy+stamp,sx:sx+stamp]
    if r.random()<.5:patch=patch[:,::-1]
    px=r.integers(0,N);py=r.integers(0,N);ix=(np.arange(stamp)+px)%N;iy=(np.arange(stamp)+py)%N
    reg=out[np.ix_(iy,ix)];out[np.ix_(iy,ix)]=reg*(1-m[...,None])+patch*m[...,None]
  return np.clip(out,0,255).astype(np.uint8)
for i,(x0,x1) in enumerate(spans):
  tile=src[105:362,x0+4:x1-3]
  sc={'meadow':.62,'forest':.62,'dirt':.7,'grassdirt':.62,'moss':.55,'leaf':.6}[names[i]]
  o=tex(tile,sc,min(130,int(250*sc)-6),260,11+i)
  Image.fromarray(o).save(f'/home/claude/game/assets/w/f1g_{names[i]}.jpg',quality=88)
  print(names[i],o.mean((0,1)).round())
