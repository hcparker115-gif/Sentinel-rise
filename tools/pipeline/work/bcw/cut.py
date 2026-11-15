import numpy as np,sys,json
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
# character -> (movement sheet, action sheet)
S={'cut':('d10a7359','d3266312'),'poach':('9ce848fa','263a37ef'),'thug':('fafb174e','d7a53ad0'),
   'boar':('36578444','0637adb9'),'wolf':('351e7c9e','adbd16e9'),'mara':('8a9e47d1','f6883fbc'),
   'bram':('884f5830','76af7e6e'),'vane':('8f9e5a0d','5c2eeec0'),'tusk':('f1ae523c','fe772550'),'ash':('1ee2d4c5','340deb7e')}
BG=np.array([251,6,250],np.float32)
def key(C):
    m=np.minimum(C[...,0],C[...,2])-C[...,1]
    return np.clip((228-m)/(228-45),0,1)
def frames(f):
    C=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32);h,w=C.shape[:2]
    a=key(C);m=a>.45
    L,n=ndimage.label(m,structure=np.ones((3,3)));ob=ndimage.find_objects(L);sz=ndimage.sum(m,L,range(1,n+1))
    lum=C@np.array([.3,.59,.11],np.float32)
    text=np.zeros(n,bool)
    for k,sl in enumerate(ob):
        hh=sl[0].stop-sl[0].start;ww=sl[1].stop-sl[1].start
        if hh<=46 and sz[k]<2600:
            reg=(L[sl]==k+1)&(a[sl]>.85)
            if not reg.any():text[k]=sz[k]<200
            elif lum[sl][reg].mean()<75 and C[sl][reg].max(1).mean()<110:text[k]=True
    seeds=[k for k in range(n) if sz[k]>4000 and not text[k]]
    seeds.sort(key=lambda k:-sz[k]);seeds=seeds[:12]
    if len(seeds)!=12:print('WARN seeds',f,len(seeds))
    bb=[ob[k] for k in seeds];own={k:[k] for k in seeds}
    for k in range(n):
        if k in own or text[k] or sz[k]<12:continue
        sl=ob[k];cy=(sl[0].start+sl[0].stop)/2;cx=(sl[1].start+sl[1].stop)/2;best=None;bd=1e9
        for s,b in zip(seeds,bb):
            dx=max(b[1].start-cx,0,cx-b[1].stop);dy=max(b[0].start-cy,0,cy-b[0].stop)
            if dx<45 and dy<45 and cy<b[0].stop-4 and dx+dy<bd:bd=dx+dy;best=s
        if best is not None:own[best].append(k)
    out=[]
    for s in seeds:
        keep=np.isin(L,[k+1 for k in own[s]]);keep=ndimage.binary_dilation(keep,iterations=2)
        A=a*keep
        hole=ndimage.binary_fill_holes(A>.5)&~(A>.5);HL,hn=ndimage.label(hole)
        if hn:
            hs=ndimage.sum(hole,HL,range(1,hn+1));
            for j in np.where(hs<40)[0]:
                pass
        ys,xs=np.where(A>.04);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        Ac=A[y0:y1,x0:x1];Cc=C[y0:y1,x0:x1]
        aa=np.maximum(Ac,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*BG)/aa,0,255)
        Ac=np.clip((Ac-.12)/.88,0,1);sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(Ac>.95,6,0),0,None);rgb[...,0]-=sp;rgb[...,2]-=sp
        out.append(((y0+y1)/2,(x0+x1)/2,np.dstack([rgb,Ac*255]).astype(np.uint8)))
    # order by row then column
    out.sort(key=lambda o:o[0]);rows=[sorted(out[i*4:i*4+4],key=lambda o:o[1]) for i in range(3)]
    return [o[2] for r in rows for o in r]
for nm in (sys.argv[1:] or S):
    mv,ac=S[nm];fr=frames(mv)+frames(ac)
    for i,f in enumerate(fr):Image.fromarray(f,'RGBA').save(f'raw_{nm}_{i:02d}.png')
    print(nm,len(fr),[f.shape[:2] for f in fr[:2]])
