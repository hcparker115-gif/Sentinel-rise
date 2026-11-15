import numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(7)
S=Image.open('/mnt/user-data/uploads/1b9cd83a-image.png').convert('RGB')
src={'earth':S.crop((236,796,401,894)),'moss':S.crop((488,800,578,894)),'stone':S.crop((782,800,872,894))}
# leaf litter / gravel samples from the centre of the kit ground patches
for k,f in [('litter','raw_kit_p_leaf.png'),('gravel','raw_kit_p_gravel.png')]:
    im=Image.open(f).convert('RGBA');w,h=im.size;src[k]=im.crop((int(w*.26),int(h*.3),int(w*.74),int(h*.7))).convert('RGB')
N=512
def bomb(sw,scale,count,seed,rots=4):
    r=np.random.default_rng(seed);sw=np.asarray(sw).astype(np.float32)
    out=np.zeros((N,N,3),np.float32);out[:]=np.median(sw.reshape(-1,3),axis=0)
    for i in range(count):
        k=r.integers(0,rots)*(4//rots);p=np.rot90(sw,k) if k else sw
        if rots>1 and r.random()<.5:p=p[:,::-1]
        im=Image.fromarray(p.astype(np.uint8));sc=scale*(.85+r.random()*.3);im=im.resize((max(8,int(im.width*sc)),max(8,int(im.height*sc))),Image.BICUBIC);p=np.asarray(im).astype(np.float32)
        h,w=p.shape[:2];yy,xx=np.mgrid[0:h,0:w];m=np.clip((1-(((xx-w/2)/(w/2))**2+((yy-h/2)/(h/2))**2))*2.6,0,1);m=(m*m*(3-2*m))[...,None]
        x0=r.integers(0,N);y0=r.integers(0,N)
        for dx in (0,-N):
            for dy in (0,-N):
                X=x0+dx;Y=y0+dy;xs=slice(max(0,X),min(N,X+w));ys=slice(max(0,Y),min(N,Y+h))
                if xs.start>=xs.stop or ys.start>=ys.stop:continue
                px=slice(xs.start-X,xs.stop-X);py=slice(ys.start-Y,ys.stop-Y)
                mm=m[py,px];out[ys,xs]=out[ys,xs]*(1-mm)+p[py,px]*mm
    o=out
    return Image.fromarray(o.astype(np.uint8))
spec={'earth':(1.6,170),'moss':(1.4,190),'stone':(1.7,220),'litter':(1.4,200),'gravel':(1.4,200)}
for k,(sc,n) in spec.items():
    t=bomb(src[k],sc,n,sum(map(ord,k)),4);t.save(f'/home/claude/game/assets/w/f3g_{k}.jpg',quality=88)
    # preview 2x2 tiling to check seams
    P=Image.new('RGB',(1024,1024));[P.paste(t,(x,y)) for x in (0,512) for y in (0,512)];P.resize((512,512)).save(f'/tmp/f3g_{k}.png')
print('ok')
