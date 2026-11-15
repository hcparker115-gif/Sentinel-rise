import numpy as np,sys,json
from PIL import Image
from scipy import ndimage
R='/home/claude/work/sc/refs/'
def pinkm(C):
    r,g,b=[C[...,i].astype(int) for i in range(3)]
    return (r>195)&(r-g>40)&(b>g+15)&(b<r+10)
def framed(C):
    P0=pinkm(C);bg=np.median(C[P0],0);P=np.sqrt(((C.astype(float)-bg)**2).sum(-1))<26;P=ndimage.binary_erosion(P,iterations=1);L,n=ndimage.label(P);ob=ndimage.find_objects(L);bx=[]
    for s in ob:
        h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
        if 170<h<360 and 180<w<340:bx.append((s[0].start,s[1].start,s[0].stop,s[1].stop))
    if len(bx)<16:return None
    bx.sort(key=lambda b:b[0]);rows=[]
    for b in bx:
        for r in rows:
            if abs(b[0]-r[0][0])<50:r.append(b);break
        else:rows.append([b])
    rows=[sorted(r,key=lambda b:b[1]) for r in rows if len(r)>=5]
    if len(rows)<3:return None
    rows=rows[:3];out=[]
    for r in rows:
        r=r[-6:] if len(r)>6 else r
        if len(r)<6:return None
        out+=r
    return out
def unframed(C,top):
    P=~pinkm(C);P[:top]=False
    # drop long thin lines
    P[:, (P.mean(0)>.6)]=False;P[(P.mean(1)>.5),:]=False
    P=ndimage.binary_opening(P,iterations=3)
    L,n=ndimage.label(P,structure=np.ones((3,3)));sz=ndimage.sum(P,L,range(1,n+1));ob=ndimage.find_objects(L)
    big=[(ob[i],sz[i]) for i in range(n) if sz[i]>2500]
    cy=np.array([(s[0].start+s[0].stop)/2 for s,_ in big]);cx=np.array([(s[1].start+s[1].stop)/2 for s,_ in big]);w=np.array([z for _,z in big])
    from scipy.cluster.vq import kmeans2
    ys=np.sort(cy);
    # 3 row clusters by y
    c,lab=kmeans2(cy.reshape(-1,1).astype(float),np.array([[ys.min()],[np.median(ys)],[ys.max()]]),minit='matrix',iter=30)
    order=np.argsort(c[:,0]);out=[]
    H,W=C.shape[:2]
    rb=[]
    for k in order:
        m=lab==k;y0=min(s[0].start for (s,_),mm in zip(big,m) if mm);y1=max(s[0].stop for (s,_),mm in zip(big,m) if mm);rb.append((y0,y1,m))
    for y0,y1,m in rb:
        xs=cx[m];ww=w[m];init=np.linspace(xs.min(),xs.max(),6).reshape(-1,1)
        cc,lb=kmeans2(xs.reshape(-1,1).astype(float),init,minit='matrix',iter=40)
        cen=np.sort(cc[:,0]);bnd=[0]+[int((cen[i]+cen[i+1])/2) for i in range(5)]+[W]
        for i in range(6):out.append((max(top,y0-12),bnd[i],min(H,y1+8),bnd[i+1]))
    return out
def cut(C,cell,lab_bottom=True):
    y0,x0,y1,x1=cell;p=3;Cc=C[y0+p:y1-p,x0+p:x1-p].astype(np.float32);h,w=Cc.shape[:2]
    if h<20 or w<20:return None
    pm=pinkm(Cc.astype(np.uint8));bg=np.median(Cc[pm],0) if pm.sum()>50 else np.array([253,138,196.])
    # bg gradient: per-row median of pink pixels
    BGf=np.ones_like(Cc)*bg
    d=np.sqrt(((Cc-BGf)**2).sum(-1));a=np.clip((d-34)/55,0,1)
    m=a>.4;L,n=ndimage.label(m,structure=np.ones((3,3)));ob=ndimage.find_objects(L);sz=ndimage.sum(m,L,range(1,n+1))
    if n==0:return None
    keep=np.zeros_like(m);big=int(np.argmax(sz));bb=ob[big]
    for k in range(n):
        s=ob[k];th=s[0].stop-s[0].start;tw=s[1].stop-s[1].start
        if sz[k]<20:continue
        if k!=big and s[0].start>bb[0].stop-4 and sz[k]<sz[big]*.06:continue      # labels below the figure
        if k!=big and s[0].stop<bb[0].start+h*.12 and s[1].stop<w*.35 and sz[k]<sz[big]*.04:continue  # code label top-left
        if k!=big and s[0].stop<bb[0].start+3 and sz[k]<sz[big]*.05 and th<h*.12:continue   # labels above the figure
        if (s[0].start<=1 or s[1].start<=1 or s[0].stop>=h-1 or s[1].stop>=w-1) and sz[k]<sz[big]*.25 and k!=big:continue
        if tw>w*.8 and th<6:continue
        keep|=L==k+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.1)/.9,0,1)
    sol=ndimage.binary_fill_holes(ndimage.binary_closing(a>.5,iterations=3));sol=ndimage.binary_erosion(sol,iterations=3)
    bgk=ndimage.binary_dilation(d<24,iterations=1);sol=sol&~bgk;a=np.maximum(a,sol.astype(np.float32))
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*BGf)/aa,0,255)
    sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-20,0,None)*np.clip((.97-a)*4,0,1);rgb[...,0]-=sp;rgb[...,2]-=sp*.8
    ys,xs=np.where(a>.04)
    if len(ys)==0:return None
    return Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
GRID={'brood_titan':([(84,348),(362,624),(637,922)],(2,1670)),'synapse_node':([(82,352),(362,628),(638,912)],(2,1670))}
TOP={'forgotten_king':95,'hollow_queen':95,'last_witness':90,'first_mourner':70}
for nm in sys.argv[1:]:
    C=np.asarray(Image.open(R+nm+'.png').convert('RGB'))
    cs=framed(C);mode='framed'
    if nm in GRID:
        ys,xs=GRID[nm];cs=[(ys[r][0],int(xs[0]+c*(xs[1]-xs[0])/6),ys[r][1],int(xs[0]+(c+1)*(xs[1]-xs[0])/6)) for r in range(3) for c in range(6)];mode='grid'
    if cs is None:cs=unframed(C,TOP.get(nm,110));mode='free'
    ok=0
    for i,c in enumerate(cs[:18]):
        im=cut(C,c)
        if im is not None:im.save(f'fr/{nm}_{i:02d}.png');ok+=1
    print(nm,mode,len(cs),ok)
