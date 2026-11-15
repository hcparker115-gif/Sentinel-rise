import numpy as np, cv2, os, math
from PIL import Image, ImageDraw, ImageFilter
OUT='/home/claude/game/assets/w/'
rng=np.random.default_rng(7)
def hexc(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)
def fbm_tile(n,octs=6,base=3,gain=.55,seed=0):
    r=np.random.default_rng(seed); out=np.zeros((n,n),np.float32); amp=1; tot=0
    for o in range(octs):
        f=base*2**o
        if f>=n//2: break
        w=r.standard_normal((n,n)).astype(np.float32)
        F=np.fft.fft2(w); fy=np.fft.fftfreq(n)[:,None]*n; fx=np.fft.fftfreq(n)[None,:]*n
        d=np.sqrt(fx*fx+fy*fy); filt=np.exp(-((d-f)/(f*.5))**2); 
        a=np.real(np.fft.ifft2(F*filt)); a/= (a.std()+1e-6)
        out+=a*amp; tot+=amp; amp*=gain
    out/=tot; return out
def norm01(a): a=a-a.min(); return a/(a.max()+1e-6)
def ramp(t,cols):
    t=np.clip(t,0,1)*(len(cols)-1); i=np.minimum(t.astype(int),len(cols)-2); f=(t-i)[...,None]
    c=np.stack(cols); return c[i]*(1-f)+c[i+1]*f
def wrapdraw(img,fn,n):
    # draw on tiled canvas by calling fn(draw,dx,dy) at 9 offsets
    for dx in (-n,0,n):
        for dy in (-n,0,n): fn(dx,dy)
def strokes(base,cols,count,lenr,wd,ang,jit,seed,alpha=200,n=512):
    r=np.random.default_rng(seed); S=2
    im=Image.fromarray(base.astype(np.uint8)).resize((n*S,n*S),Image.BICUBIC).convert('RGBA')
    ov=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
    for i in range(count):
        x,y=r.uniform(0,n),r.uniform(0,n); L=r.uniform(*lenr); a=ang+r.normal(0,jit); c=cols[r.integers(len(cols))]
        col=tuple(int(v) for v in c)+(int(alpha*r.uniform(.5,1)),)
        for dx in (-n,0,n):
            for dy in (-n,0,n):
                px,py=x+dx,y+dy
                if px<-40 or py<-40 or px>n+40 or py>n+40: continue
                d.line([(px*S,py*S),((px+math.cos(a)*L)*S,(py+math.sin(a)*L)*S)],fill=col,width=max(1,int(wd*S*r.uniform(.6,1.2))))
    im=Image.alpha_composite(im,ov).resize((n,n),Image.LANCZOS).convert('RGB')
    return np.array(im).astype(np.float32)
def lighting(h,strength=1.0,ls=(-.6,-.7,.5)):
    gy,gx=np.gradient(h); nx,ny,nz=-gx*strength,-gy*strength,np.ones_like(h)
    l=np.sqrt(nx*nx+ny*ny+nz*nz); nx/=l;ny/=l;nz/=l
    L=np.array(ls,np.float32); L/=np.linalg.norm(L)
    return np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)
def save_jpg(a,name,q=82):
    Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+name,quality=q)
def ground(name,pal,hi,seed,blade=None,pebbles=0,wet=None,cracks=False,flag=False):
    n=512
    f1=norm01(fbm_tile(n,6,2,.6,seed)); f2=norm01(fbm_tile(n,5,6,.5,seed+1)); f3=norm01(fbm_tile(n,4,12,.5,seed+2))
    t=.55*f1+.3*f2+.15*f3; t=np.clip((t-.5)*1.6+.5,0,1)
    img=ramp(t,[hexc(c) for c in pal])
    if blade: img=strokes(img,[hexc(c) for c in blade['cols']],blade['n'],blade['len'],blade['w'],blade.get('ang',-math.pi/2),blade.get('jit',.5),seed+3,blade.get('a',190))
    h=fbm_tile(n,5,10,.6,seed+4)*.5+fbm_tile(n,4,3,.5,seed+5)
    if pebbles:
        r=np.random.default_rng(seed+9); hm=np.zeros((n,n),np.float32)
        for i in range(pebbles):
            x,y=r.integers(0,n,2); rad=r.uniform(3,10)
            yy,xx=np.ogrid[-int(rad)-2:int(rad)+3,-int(rad)-2:int(rad)+3]; m=np.clip(1-(xx**2+(yy/ r.uniform(.7,1))**2)/(rad**2),0,1)
            for dx in (0,):
                ys=(np.arange(m.shape[0])+y-int(rad)-2)%n; xs=(np.arange(m.shape[1])+x-int(rad)-2)%n
                hm[np.ix_(ys,xs)]=np.maximum(hm[np.ix_(ys,xs)],m*r.uniform(.6,1.3))
        h=h+hm*1.1
    if flag:
        # flagstone grid with irregular seams
        gsz=128; seam=np.zeros((n,n),np.float32)
        wx=fbm_tile(n,4,4,.5,seed+11)*14; wy=fbm_tile(n,4,4,.5,seed+12)*14
        yy,xx=np.mgrid[0:n,0:n]
        u=(xx+wx)%gsz; v=(yy+wy)%gsz
        edge=np.minimum(np.minimum(u,gsz-u),np.minimum(v,gsz-v))
        seam=np.clip(1-edge/5,0,1); h=h*.6-seam*4
        img*= (1-seam[...,None]*.55)
    L=lighting(h,1.4)
    img=img*(.62+.55*L[...,None])
    if wet:
        w=norm01(fbm_tile(n,4,2,.7,seed+20)); m=np.clip((w-wet['th'])*8,0,1)[...,None]
        sk=hexc(wet['col']); sheen=(.7+.5*lighting(fbm_tile(n,3,8,.5,seed+21)*.2,2)[...,None])
        img=img*(1-m)+sk*sheen*m
    # vignette-free; mild colour variance already in noise
    save_jpg(img,name)
G=lambda *a: a
os.makedirs(OUT,exist_ok=True)
ground('g_meadow.jpg',['#2d4a1e','#3d6128','#58803a','#7a9b4a'],None,10,blade=dict(cols=['#8fb55a','#a6c866','#4f7a30','#c4d27a','#35591f'],n=5200,len=(6,14),w=1.3,jit=.45),pebbles=40)
ground('g_forest.jpg',['#1b2a14','#2a3a1c','#3b4a24','#55562c'],None,20,blade=dict(cols=['#6b4a22','#8a5a2a','#4a3a1a','#7a6a2c','#a07a36','#35502a'],n=3600,len=(5,12),w=2.2,jit=1.4,ang=.6,a=170),pebbles=30)
ground('g_marsh.jpg',['#222c1c','#2f3b25','#3f4a2c','#566033'],None,30,blade=dict(cols=['#5c6e34','#7a8a44','#3c4a24','#9aa35a'],n=3800,len=(8,18),w=1.4,jit=.5,a=170),wet=dict(th=.52,col='#27383a'),pebbles=10)
ground('g_ruins.jpg',['#3a352c','#4d463a','#645a48','#7c705a'],None,40,blade=dict(cols=['#55663a','#6e7e44','#8a7a52','#3c3a2c'],n=1500,len=(5,10),w=1.4,jit=.6,a=150),pebbles=110)
ground('g_dungeon.jpg',['#1c1a1e','#2a2830','#3a3842','#4c4a54'],None,50,pebbles=60,flag=True)
ground('g_path.jpg',['#5a4630','#6d5638','#84693f','#9d8250'],None,60,blade=dict(cols=['#a58a58','#6a5436','#46361f','#bda06a'],n=900,len=(3,7),w=1.8,jit=1.8,a=140),pebbles=140)
print('ground ok')
