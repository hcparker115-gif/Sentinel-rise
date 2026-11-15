import numpy as np, cv2, math, os
from PIL import Image, ImageDraw
from world import fbm_tile, norm01, hexc, ramp, lighting
OUT='/home/claude/game/assets/w/'
S=3
def canvas(w,h): return Image.new('L',(w*S,h*S),0)
def noise(w,h,sc,seed): 
    n=max(w,h); n=1<<int(math.ceil(math.log2(n)))
    return cv2.resize(fbm_tile(n,6,sc,.55,seed),(w,h),interpolation=cv2.INTER_CUBIC)
def finish(mask,height,cols,name,seed,noise_amt=.25,tex_sc=6,strength=2.2,tint=None,edge_dark=.35):
    # mask: HxW float 0..1 (supersampled), height: float map
    H,W=mask.shape
    nz=noise(W,H,tex_sc,seed); nz2=noise(W,H,18,seed+1)
    h=height+nz*noise_amt*height.max()*.28+nz2*noise_amt*height.max()*.06
    L=lighting(h,strength*15/ max(1,H/200))
    t=np.clip(.12+.85*L+.1*nz2,0,1)
    img=ramp(t,[hexc(c) for c in cols])
    # ambient occlusion near edges (distance transform)
    dt=cv2.distanceTransform((mask>.5).astype(np.uint8),cv2.DIST_L2,3); ao=np.clip(dt/(.12*max(H,W)),0,1)
    img*= (1-edge_dark+edge_dark*ao)[...,None]
    a=np.clip(mask*255,0,255).astype(np.uint8)
    rgba=np.dstack([np.clip(img,0,255).astype(np.uint8),a])
    out=cv2.resize(rgba,(W//S,H//S),interpolation=cv2.INTER_AREA)
    out[out[:,:,3]==0,:3]=0
    Image.fromarray(out,'RGBA').save(OUT+name+'.webp',quality=88,method=6)
    return out
def blobmask(w,h,fn):
    im=canvas(w,h); d=ImageDraw.Draw(im); fn(d); return np.array(im).astype(np.float32)/255
def heightfrom(mask,k=0.12):
    dt=cv2.distanceTransform((mask>.5).astype(np.uint8),cv2.DIST_L2,5)
    H,W=mask.shape; r=k*max(H,W)
    return np.sqrt(np.clip(dt/r,0,1))*r*.9
def circ(d,x,y,r,v=255): d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=v)
def poly(d,pts,v=255): d.polygon([(x*S,y*S) for x,y in pts],fill=v)
rs=np.random.default_rng(5)
def tree(name,seed,cols,leafcols,w=220,h=280,trunk=(78,38),puffs=22,spread=.34):
    r=np.random.default_rng(seed)
    # trunk
    W,Hh=w*S,h*S
    tm=blobmask(w,h,lambda d:(poly(d,[(w/2-trunk[1]/2,h-6),(w/2+trunk[1]/2,h-6),(w/2+trunk[1]*.28,h*.5),(w/2-trunk[1]*.28,h*.5)]),
        poly(d,[(w/2-trunk[1]*.7,h-2),(w/2-trunk[1]*.3,h-30),(w/2+trunk[1]*.3,h-30),(w/2+trunk[1]*.7,h-2)])))
    th=heightfrom(tm,.16)
    # horizontal cylinder shading for trunk
    xs=np.linspace(-1,1,W)[None,:]; th=th+np.sqrt(np.clip(1-xs**2,0,1))*10*S/3
    t_rgba=finish(tm,th,cols,'_tmp_t',seed,.5,30,2.0)
    # canopy
    pts=[]
    for i in range(puffs):
        a=r.uniform(0,6.28); rr=r.uniform(0,spread)*w; pts.append((w/2+math.cos(a)*rr*1.05, h*.33+math.sin(a)*rr*.72, r.uniform(.17,.27)*w))
    cm=blobmask(w,h,lambda d:[circ(d,x,y,rad) for x,y,rad in pts])
    ch=np.zeros_like(cm)
    for x,y,rad in pts:
        yy,xx=np.mgrid[0:cm.shape[0],0:cm.shape[1]]
        dd=((xx/S-x)**2+(yy/S-y)**2)/(rad*rad); ch=np.maximum(ch,np.sqrt(np.clip(1-dd,0,1))*rad*S*.8)
    c_rgba=finish(cm,ch,leafcols,'_tmp_c',seed+3,.9,40,1.7,edge_dark=.45)
    # leaf speckle
    sp=np.random.default_rng(seed+4)
    out=Image.new('RGBA',(w,h),(0,0,0,0)); out.alpha_composite(Image.fromarray(t_rgba)); out.alpha_composite(Image.fromarray(c_rgba))
    px=np.array(out); a=px[:,:,3]
    for i in range(900):
        x,y=sp.integers(0,w),sp.integers(0,h)
        if a[y,x]>200 and y<h*.62:
            c=px[y,x,:3].astype(float)*sp.uniform(.8,1.35); cv2.circle(px,(x,y),int(sp.integers(1,3)),tuple(int(min(255,v)) for v in c)+(255,),-1)
    Image.fromarray(px).save(OUT+name+'.webp',quality=88,method=6)
BARK=['#1d130c','#3a2616','#5a3b21','#82592f']
tree('p_oak',1,BARK,['#142410','#25421a','#3f6a26','#7a9e3e'])
tree('p_oak2',2,BARK,['#1b2a10','#35511c','#5d8230','#a0b04a'],w=200,h=260,puffs=18,spread=.3)
tree('p_dark',3,['#120d0a','#2a1d14','#44301f','#5e4429'],['#0e1a10','#1a2d17','#2b4a22','#476a30'],w=230,h=290,puffs=26,spread=.36)
tree('p_autumn',4,BARK,['#3a1408','#7a2d10','#b4571a','#e0a03a'],w=210,h=270,puffs=20)
def pine(name,seed,leafcols,w=150,h=300):
    r=np.random.default_rng(seed)
    tm=blobmask(w,h,lambda d:poly(d,[(w/2-9,h-4),(w/2+9,h-4),(w/2+4,h*.3),(w/2-4,h*.3)]))
    th=heightfrom(tm,.2)+np.sqrt(np.clip(1-np.linspace(-1,1,w*S)[None,:]**2,0,1))*8
    t=finish(tm,th,BARK,'_t',seed,.4,20)
    layers=[]; 
    for i in range(7):
        y=h*.12+i*h*.1; wd=w*(.22+i*.065); layers.append((y,wd))
    cm=blobmask(w,h,lambda d:[poly(d,[(w/2,y-h*.16),(w/2+wd,y+h*.07),(w/2+wd*.5,y+h*.03),(w/2,y+h*.1),(w/2-wd*.5,y+h*.03),(w/2-wd,y+h*.07)]) for y,wd in layers])
    ch=heightfrom(cm,.09)
    c=finish(cm,ch,leafcols,'_c',seed+2,1.2,50,1.9,edge_dark=.5)
    out=Image.new('RGBA',(w,h),(0,0,0,0)); out.alpha_composite(Image.fromarray(t)); out.alpha_composite(Image.fromarray(c)); out.save(OUT+name+'.webp',quality=88,method=6)
pine('p_pine',11,['#0b1a12','#14301f','#22502e','#3f7a44'])
pine('p_pine2',12,['#101c16','#1d3a2c','#2f5c46','#58886a'],w=130,h=260)
def dead(name,seed):
    r=np.random.default_rng(seed); w,h=200,260
    def f(d):
        poly(d,[(w/2-14,h-4),(w/2+14,h-4),(w/2+6,h*.45),(w/2-6,h*.45)])
        def br(x,y,a,L,wd,dep):
            x2=x+math.cos(a)*L; y2=y+math.sin(a)*L
            d.line([(x*S,y*S),(x2*S,y2*S)],fill=255,width=int(wd*S))
            if dep>0:
                for s in (-1,1): br(x2,y2,a+s*r.uniform(.4,.8),L*r.uniform(.55,.75),max(2,wd*.65),dep-1)
        br(w/2,h*.5,-1.9,60,10,3); br(w/2,h*.5,-1.2,58,10,3); br(w/2,h*.62,-2.6,40,7,2); br(w/2,h*.6,-.6,40,7,2)
    m=blobmask(w,h,f); hh=heightfrom(m,.3)+np.sqrt(np.clip(1-np.linspace(-1,1,w*S)[None,:]**2,0,1))*4
    finish(m,hh,['#15110e','#2c241c','#4a3d30','#7a6a55'],name,seed,.6,30,2.0)
dead('p_dead',21)
def rock(name,seed,w,h,cols,facets=9):
    r=np.random.default_rng(seed)
    pts=[]
    for i in range(facets):
        a=i/facets*6.28+r.uniform(-.2,.2); rr=r.uniform(.75,1.0); pts.append((w/2+math.cos(a)*w*.46*rr,h*.58+math.sin(a)*h*.36*rr))
    m=blobmask(w,h,lambda d:poly(d,pts)); hh=heightfrom(m,.3)
    # faceting via quantised noise
    nz=noise(w*S,h*S,5,seed); hh=hh+np.round(nz*3)/3*6*S
    finish(m,hh,cols,name,seed,.9,8,2.6,edge_dark=.5)
G=['#16171a','#2e3036','#4f5258','#8a8c8a']; M=['#1a1c14','#33382a','#566045','#8fa06a']
rock('p_rock1',31,120,90,G); rock('p_rock2',32,80,60,G,8); rock('p_rock3',33,170,120,G,11)
rock('p_mossrock',34,130,100,M,10)
rock('p_boulder',35,210,160,['#1a1816','#34302b','#57514a','#928a7c'],12)
def bush(name,seed,cols,w=110,h=80):
    r=np.random.default_rng(seed); pts=[(w/2+r.uniform(-.3,.3)*w,h*.55+r.uniform(-.2,.2)*h,r.uniform(.16,.26)*w) for i in range(10)]
    m=blobmask(w,h,lambda d:[circ(d,x,y,rr) for x,y,rr in pts]); hh=np.zeros_like(m)
    yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
    for x,y,rr in pts: hh=np.maximum(hh,np.sqrt(np.clip(1-((xx/S-x)**2+(yy/S-y)**2)/(rr*rr),0,1))*rr*S*.8)
    finish(m,hh,cols,name,seed,.9,30,1.7,edge_dark=.45)
bush('p_bush',41,['#0e1d0c','#1f3a15','#37602a','#6a9444'])
bush('p_fern',42,['#0b1a10','#1c3a22','#32683a','#68a05a'],100,70)
bush('p_thorn',43,['#150f0c','#2c2018','#4a3626','#6b5238'],100,70)
def mush(name,seed,cap,w=90,h=90):
    r=np.random.default_rng(seed)
    def stems(d):
        for x,y,s in [(30,70,1),(55,76,1.2),(70,66,.8)]:
            poly(d,[(x-5*s,y+10),(x+5*s,y+10),(x+3*s,y-14*s),(x-3*s,y-14*s)])
    sm=blobmask(w,h,stems); sh=heightfrom(sm,.3)+np.sqrt(np.clip(1-np.linspace(-1,1,w*S)[None,:]**2,0,1))*3
    st=finish(sm,sh,['#2a2420','#5a5046','#a89a86','#e6dccb'],'_s',seed,.3,20)
    caps=[(30,52,17),(55,54,22),(70,50,14)]
    cm=blobmask(w,h,lambda d:[d.ellipse([(x-rr)*S,(y-rr*.7)*S,(x+rr)*S,(y+rr*.5)*S],fill=255) for x,y,rr in caps])
    yy,xx=np.mgrid[0:cm.shape[0],0:cm.shape[1]]; ch=np.zeros_like(cm)
    for x,y,rr in caps: ch=np.maximum(ch,np.sqrt(np.clip(1-((xx/S-x)**2/(rr*rr)+(yy/S-(y-rr*.1))**2/((rr*.7)**2)),0,1))*rr*S*.9)
    c=finish(cm,ch,cap,'_cp',seed+1,.3,30,2.0)
    cp=np.array(Image.fromarray(c)); 
    for i in range(60):
        x,y=r.integers(0,w),r.integers(0,h)
        if cp[y,x,3]>200: cv2.circle(cp,(x,y),1,(240,235,220,255),-1)
    out=Image.new('RGBA',(w,h),(0,0,0,0)); out.alpha_composite(Image.fromarray(st)); out.alpha_composite(Image.fromarray(cp)); out.save(OUT+name+'.webp',quality=88)
mush('p_mush1',51,['#2a0a0a','#6a1414','#b02a24','#e65a3a']); mush('p_mush2',52,['#0a1a2a','#1a3a66','#3a72b4','#7ab8e8'])
def stump(name,seed,w=100,h=80):
    m=blobmask(w,h,lambda d:(d.ellipse([10*S,18*S,(w-10)*S,(h-6)*S],fill=255),d.rectangle([10*S,(h*.4)*S,(w-10)*S,(h*.7)*S],fill=255)))
    hh=heightfrom(m,.2)
    # rings top
    yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]; r=np.sqrt(((xx/S-w/2)/(w*.4))**2+((yy/S-h*.45)/(h*.28))**2)
    hh=hh+np.sin(r*20)*1.2*S/3*(r<1)
    finish(m,hh,['#1b120a','#3c2814','#6a4a28','#a07a48'],name,seed,.5,12)
stump('p_stump',61)
def log(name,seed,w=190,h=70):
    m=blobmask(w,h,lambda d:d.rounded_rectangle([6*S,16*S,(w-6)*S,(h-10)*S],radius=22*S,fill=255))
    hh=np.sqrt(np.clip(1-((np.arange(m.shape[0])[:,None]/S-h*.5)/(h*.37))**2,0,1))*30*S/3+np.zeros_like(m)
    finish(m,hh,['#1b120a','#3a2614','#664526','#8e6a3c'],name,seed,.7,14,2.4)
log('p_log',71)
def pillar(name,seed,w=70,h=230,broken=False):
    top=h*.34 if broken else 14
    def f(d):
        poly(d,[(w/2-22,h-6),(w/2+22,h-6),(w/2+20,top+(10 if broken else 0)),(w/2+24,top),(w/2-24,top),(w/2-20,top+(10 if broken else 0))] if not broken else [(w/2-22,h-6),(w/2+22,h-6),(w/2+20,top+30),(w/2+8,top+8),(w/2-4,top+24),(w/2-12,top),(w/2-20,top+20)])
        poly(d,[(w/2-30,h-6),(w/2+30,h-6),(w/2+28,h-26),(w/2-28,h-26)])
    m=blobmask(w,h,f); hh=np.sqrt(np.clip(1-np.linspace(-1,1,w*S)[None,:]**2,0,1))*30*S/3+heightfrom(m,.05)*.4
    finish(m,hh,['#1a1916','#363530','#5a574f','#9a9486'],name,seed,1.0,10,2.2,edge_dark=.4)
pillar('p_pillar',81); pillar('p_pillar_b',82,broken=True)
def wall(name,seed,w=210,h=100):
    def f(d):
        poly(d,[(4,h-4),(w-4,h-4),(w-10,h*.45),(w*.78,h*.3),(w*.62,h*.5),(w*.4,h*.22),(w*.2,h*.4),(10,h*.34)])
    m=blobmask(w,h,f); hh=heightfrom(m,.2)
    # brick pattern
    yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]; by=(yy/S)%16; bx=((xx/S)+((yy/S//16)%2)*14)%28
    seam=((by<2)|(bx<2)).astype(np.float32); hh=hh-seam*3*S/3
    finish(m,hh,['#161513','#34322d','#585449','#8f897a'],name,seed,.6,8,2.0)
wall('p_wall',91)
def barrel(name,seed,w=70,h=90):
    m=blobmask(w,h,lambda d:d.ellipse([8*S,6*S,(w-8)*S,(h-4)*S],fill=255)); xs=np.linspace(-1,1,w*S)[None,:]
    hh=np.sqrt(np.clip(1-xs**2,0,1))*26*S/3+np.zeros_like(m)
    yy=np.arange(m.shape[0])[:,None]/S; hh=hh+((np.sin(np.linspace(0,60,w*S))[None,:]>.9)*-2.0)
    o=finish(m,hh,['#1a0f08','#3d2512','#6b4424','#9a6c3a'],name,seed,.08,40,1.8)
    # iron bands
    px=np.array(o)
    for y in (int(h*.28),int(h*.68)):
        px[y-2:y+2,:,:3]=(px[y-2:y+2,:,:3]*.35+np.array([40,42,48])*.65).astype(np.uint8)
    Image.fromarray(px).save(OUT+name+'.webp',quality=88)
barrel('p_barrel',101)
def crate(name,seed,w=84,h=80):
    m=blobmask(w,h,lambda d:poly(d,[(6,h-6),(w-6,h-6),(w-6,22),(w/2,10),(6,22)])); hh=heightfrom(m,.1)
    yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]; pl=((xx/S)%14<1.5).astype(np.float32); hh=hh-pl*2*S/3
    finish(m,hh,['#1c1209','#47301a','#7a5530','#a88050'],name,seed,.5,10,2.0)
crate('p_crate',111)
def stone(name,seed,w=70,h=100):
    m=blobmask(w,h,lambda d:poly(d,[(10,h-6),(w-10,h-6),(w-10,h*.35),(w*.5,8),(10,h*.35)])); hh=heightfrom(m,.25)
    o=finish(m,hh,['#18181a','#34353a','#585a60','#8e9096'],name,seed,.8,8,2.2)
    px=np.array(o); 
    cv2.line(px,(int(w*.3),int(h*.45)),(int(w*.7),int(h*.45)),(30,32,36,255),2); cv2.line(px,(int(w*.5),int(h*.3)),(int(w*.5),int(h*.65)),(30,32,36,255),2)
    Image.fromarray(px).save(OUT+name+'.webp',quality=88)
stone('p_grave',121)
def bones(name,seed,w=100,h=50):
    r=np.random.default_rng(seed)
    def f(d):
        for i in range(5):
            x=r.uniform(14,w-30); y=r.uniform(14,h-14); a=r.uniform(0,3.14); L=r.uniform(22,36)
            d.line([(x*S,y*S),((x+math.cos(a)*L)*S,(y+math.sin(a)*L)*S)],fill=255,width=5*S)
        circ(d,w*.3,h*.55,11)
    m=blobmask(w,h,f); hh=heightfrom(m,.3)
    finish(m,hh,['#2a251d','#6a6050','#b0a58e','#e8e0cc'],name,seed,.3,10,2.0)
bones('p_bones',131)
def crystal(name,seed,cols,w=90,h=110):
    r=np.random.default_rng(seed)
    def f(d):
        for cx,hh_,ww in [(w*.5,h*.9,18),(w*.3,h*.7,12),(w*.7,h*.75,14),(w*.42,h*.5,9)]:
            poly(d,[(cx-ww,h-6),(cx+ww,h-6),(cx+ww*.6,h-hh_*.7),(cx+ww*.1,h-hh_),(cx-ww*.5,h-hh_*.75)])
    m=blobmask(w,h,f); hh=heightfrom(m,.2)+np.round(noise(w*S,h*S,6,seed)*2)*4
    finish(m,hh,cols,name,seed,.9,6,2.8,edge_dark=.25)
crystal('p_crystal',141,['#10122a','#2a2f7a','#5a62d6','#b4c4ff']); crystal('p_crystal2',142,['#1a0a24','#5a1a7a','#a040d0','#e6a0ff'])
def brazier(name,seed,w=70,h=110):
    m=blobmask(w,h,lambda d:(poly(d,[(w/2-4,h-6),(w/2+4,h-6),(w/2+3,h*.5),(w/2-3,h*.5)]),poly(d,[(w/2-22,h*.42),(w/2+22,h*.42),(w/2+14,h*.58),(w/2-14,h*.58)]),poly(d,[(w/2-18,h-4),(w/2+18,h-4),(w/2,h-24)])))
    hh=heightfrom(m,.25); finish(m,hh,['#0d0d0f','#26262c','#4a4a52','#7a7a84'],name,seed,.5,10,2.0)
brazier('p_brazier',151)
def banner(name,seed,w=70,h=150,cols=['#2a0a10','#5a1420','#8a2432','#b84a58']):
    def f(d):
        d.rectangle([w*.1*S,4*S,w*.9*S,10*S],fill=255); poly(d,[(w*.18,10),(w*.82,10),(w*.82,h*.8),(w/2,h*.68),(w*.18,h*.8)]); d.rectangle([(w/2-3)*S,(h*.7)*S,(w/2+3)*S,(h-4)*S],fill=255)
    m=blobmask(w,h,f); hh=heightfrom(m,.1)*.5+noise(w*S,h*S,10,seed)*3
    finish(m,hh,cols,name,seed,.6,10,1.6)
banner('p_banner',161)
def web(name,seed,w=120,h=120):
    img=np.zeros((h*2,w*2,4),np.uint8)
    c=(w,h)
    for k in range(7):
        a=k*math.pi/6; cv2.line(img,c,(int(w+math.cos(a)*w*.95),int(h+math.sin(a)*h*.95)),(210,210,215,170),1,cv2.LINE_AA)
    for r_ in (.25,.45,.65,.85):
        pts=[(int(w+math.cos(a)*w*r_*(1+.06*math.sin(a*5))),int(h+math.sin(a)*h*r_*(1+.06*math.cos(a*3)))) for a in np.linspace(0,3.14,7)]
        cv2.polylines(img,[np.array(pts)],False,(210,210,215,150),1,cv2.LINE_AA)
    Image.fromarray(img).save(OUT+name+'.webp')
web('p_web',171)
def portal(name,seed,cols,w=220,h=200):
    # cave/arch entrance
    m=blobmask(w,h,lambda d:(d.ellipse([6*S,10*S,(w-6)*S,(h*1.5)*S],fill=255),))
    m[int(h*S*.9):]=0
    hh=heightfrom(m,.2)+noise(w*S,h*S,6,seed)*8
    base=finish(m,hh,cols,'_pb',seed,.9,8,2.4,edge_dark=.5)
    px=np.array(base).astype(np.float32)
    # dark opening
    op=np.zeros((h,w),np.uint8); cv2.ellipse(op,(w//2,int(h*.95)),(int(w*.27),int(h*.62)),0,180,360,255,-1); cv2.rectangle(op,(w//2-int(w*.27),int(h*.95)),(w//2+int(w*.27),h-12),255,-1)
    op=cv2.GaussianBlur(op,(0,0),2)/255.0
    inner=np.array([6,5,8],np.float32)
    px[:,:,:3]=px[:,:,:3]*(1-op[...,None])+inner*op[...,None]
    px[:,:,3]=np.maximum(px[:,:,3],op*255)
    Image.fromarray(px.astype(np.uint8)).save(OUT+name+'.webp',quality=88)
portal('e_warren',181,['#120e0a','#2a2016','#4a3a28','#76623e'])
portal('e_crypt',182,['#101012','#2a2b32','#4c4e58','#7c8090'])
portal('e_foundry',183,['#0e0c0c','#2c1e18','#5a3a28','#8a5a3a'])
portal('e_den',184,['#14100c','#33281c','#5a4a34','#7d6a48'])
portal('e_grove',185,['#0a140c','#17301a','#2c5530','#4e8648'])
for f in os.listdir(OUT):
    if f.startswith('_'): os.remove(OUT+f)
print('props ok',len([f for f in os.listdir(OUT) if f.endswith('.webp')]))
