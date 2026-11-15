import numpy as np
from PIL import Image, ImageFilter
W='/home/claude/game/assets/w/'
im=Image.open('relic.png').convert('RGB')
X={'beacon':(1086,1170),'paving':(1211,1302),'flava':(1347,1477),'peat':(1521,1647)}
def seamless(a):
    h,w=a.shape[:2];r=np.roll(np.roll(a,h//2,0),w//2,1)
    yy,xx=np.mgrid[0:h,0:w];d=np.maximum(np.abs(yy-h/2)/(h/2),np.abs(xx-w/2)/(w/2));m=np.clip((d-.5)/.42,0,1)[...,None]
    return a*(1-m)+r*m
for n,(x0,x1) in X.items():
    c=im.crop((x0+2,844,x1-2,893))
    # tile by mirroring to a square, then make seamless
    w,h=c.size;s=max(w,h*2)
    sq=Image.new('RGB',(w,h*2));sq.paste(c,(0,0));sq.paste(c.transpose(Image.FLIP_TOP_BOTTOM),(0,h))
    sq=sq.resize((s,s),Image.LANCZOS)
    t=seamless(np.asarray(sq).astype(np.float32))
    T=Image.fromarray(t.clip(0,255).astype(np.uint8)).resize((256,256),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2,60,2))
    T.save(W+f'scg_{n}.jpg',quality=88)
S=Image.new('RGB',(4*512,512))
for i,n in enumerate(X):
    t=Image.open(W+f'scg_{n}.jpg')
    for a in range(2):
        for b in range(2):S.paste(t,(i*512+a*256,b*256))
S.save('/tmp/sc_tex.png')
