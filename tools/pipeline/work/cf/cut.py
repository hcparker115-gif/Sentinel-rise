import numpy as np,sys,json
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
S={'fore':'951d198e','mag':'599eec79','hound':'04d560cb','arb':'54c8fbe7','weav':'40c1eafa','pike':'d8a8a166','slag':'4cca5813','lab':'66c22f74'}
def cells(C):
    R,G,B=C[...,0],C[...,1],C[...,2];pink=(R>200)&(B>120)&(G<130)&(R-G>110)
    L,n=ndimage.label(pink);ob=ndimage.find_objects(L);bx=[]
    for s in ob:
        h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
        if 180<h<340 and 200<w<330:bx.append((s[0].start,s[1].start,s[0].stop,s[1].stop))
    ys=sorted(set(b[0] for b in bx));rows=[]
    for y in ys:
        if not rows or y-rows[-1][0]>40:rows.append([y,[]])
    for b in bx:
        for r in rows:
            if abs(b[0]-r[0])<40:r[1].append(b)
    rows=[r[1] for r in rows if len(r[1])>=4][:3]
    xs=sorted(set(b[1] for r in rows for b in r));cols=[]
    for x in xs:
        if not cols or x-cols[-1]>60:cols.append(x)
    # column spans: median of matching boxes
    span=[]
    for cx in cols:
        m=[b for r in rows for b in r if abs(b[1]-cx)<60];span.append((int(np.median([b[1] for b in m])),int(np.median([b[3] for b in m]))))
    out=[]
    for r in rows:
        y0=int(np.median([b[0] for b in r]));y1=int(np.median([b[2] for b in r]))
        for (x0,x1) in span[:6]:out.append((y0,x0,y1,x1))
    return out
def cut(C,cell):
    y0,x0,y1,x1=cell;p=4;Cc=C[y0+p:y1-p,x0+p:x1-p].astype(np.float32);h,w=Cc.shape[:2]
    ring=np.concatenate([Cc[:4].reshape(-1,3),Cc[-4:].reshape(-1,3),Cc[:,:4].reshape(-1,3),Cc[:,-4:].reshape(-1,3)]);bg=np.median(ring,0)
    # per-pixel bg: smooth estimate from ring (panels can be gradient): use bilinear blend of edge medians
    top=np.median(Cc[:6],0);bot=np.median(Cc[-6:],0)
    yy=np.linspace(0,1,h)[:,None,None];BGf=top[None]*(1-yy)+bot[None]*yy
    BGf=np.median(BGf,axis=1,keepdims=True)*np.ones((1,w,1))
    d=np.sqrt(((Cc-BGf)**2).sum(-1));a=np.clip((d-30)/55,0,1)
    m=a>.4;L,n=ndimage.label(m,structure=np.ones((3,3)));ob=ndimage.find_objects(L);sz=ndimage.sum(m,L,range(1,n+1))
    keep=np.zeros_like(m)
    big=int(np.argmax(sz));by0=ob[big][0].start
    for k in range(n):
        s=ob[k];th=s[0].stop-s[0].start
        if sz[k]<25:continue
        if s[0].start>h*.84 and th<h*.13 and k!=big:continue   # label text at the bottom
        if (s[0].start<=1 or s[1].start<=1 or s[0].stop>=h-1 or s[1].stop>=w-1) and sz[k]<sz[big]*.2:continue
        keep|=L==k+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.1)/.9,0,1)
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*BGf)/aa,0,255)
    sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(a>.95,40,0),0,None)*np.where(a>.95,1,.9);rgb[...,0]-=sp;rgb[...,2]-=sp*.8
    ys,xs=np.where(a>.04);im=np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
    return Image.fromarray(im,'RGBA')
for nm in (sys.argv[1:] or S):
    C=np.asarray(Image.open(U+S[nm]+'-image.png').convert('RGB'))
    cs=cells(C);print(nm,len(cs))
    for i,c in enumerate(cs):cut(C,c).save(f'raw_{nm}_{i:02d}.png')
