import numpy as np,sys
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
S={'reed':('785ea407','b05835e1'),'spit':('4c2c055f','29a372ff'),'crab':('5f45b63b','67493d7d'),'leech':('0085afe2','cbe03edb'),
   'hag':('21471e75','c964f959'),'root':('bc9f036a','9c869ca7'),'bell':('f7533257','816ab7b4'),'mother':('f9e16054','6d145096')}
FLIPMOVE={'mother'}
def frames(f):
    C=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32);h,w=C.shape[:2]
    border=np.concatenate([C[:6].reshape(-1,3),C[-6:].reshape(-1,3),C[:,:6].reshape(-1,3),C[:,-6:].reshape(-1,3)]);bg=np.median(border,0)
    d=np.sqrt(((C-bg)**2).sum(-1));a=np.clip((d-34)/46,0,1)
    # erase label plates: flat light-beige bars (and the text inside them)
    R,Gc,B=C[...,0],C[...,1],C[...,2];bei=(R>190)&(Gc>165)&(B>115)&(R-B<95)&(np.abs(R-Gc)<55)
    PL,pn=ndimage.label(bei);pob=ndimage.find_objects(PL);psz=ndimage.sum(bei,PL,range(1,pn+1))
    for k,sl in enumerate(pob):
        hh=sl[0].stop-sl[0].start;ww=sl[1].stop-sl[1].start
        if hh<20 or ww<40 or hh>75:continue
        reg=PL[sl]==k+1;fill=psz[k]/(hh*ww);sd=C[sl][reg].std(0).mean()
        if fill>.45 and ww>1.6*hh and sd<26:
            y0,y1,x0,x1=max(0,sl[0].start-4),sl[0].stop+4,max(0,sl[1].start-6),sl[1].stop+6;a[y0:y1,x0:x1]=0
    m=a>.5
    L,n=ndimage.label(m,structure=np.ones((3,3)));ob=ndimage.find_objects(L);sz=ndimage.sum(m,L,range(1,n+1))
    lum=C@np.array([.3,.59,.11],np.float32)
    bad=np.zeros(n,bool)
    for k,sl in enumerate(ob):
        hh=sl[0].stop-sl[0].start;ww=sl[1].stop-sl[1].start;fill=sz[k]/(hh*ww)
        reg=L[sl]==k+1;ml=lum[sl][reg].mean()
        if fill>.62 and (ml>150 or hh<48) and hh<140: bad[k]=True   # label plates
        elif hh<=46 and sz[k]<2600 and ml<90: bad[k]=True           # bare text
        elif sl[0].start<70 and ww>300 and hh<90: bad[k]=True     # title
    seeds=[k for k in range(n) if sz[k]>3000 and not bad[k]];seeds.sort(key=lambda k:-sz[k]);seeds=seeds[:12]
    if len(seeds)!=12:print('WARN seeds',f,len(seeds))
    bb=[ob[k] for k in seeds];own={k:[k] for k in seeds}
    for k in range(n):
        if k in own or bad[k] or sz[k]<10:continue
        sl=ob[k];cy=(sl[0].start+sl[0].stop)/2;cx=(sl[1].start+sl[1].stop)/2;best=None;bd=1e9
        for s,b in zip(seeds,bb):
            dx=max(b[1].start-cx,0,cx-b[1].stop);dy=max(b[0].start-cy,0,cy-b[0].stop)
            if dx<40 and dy<40 and cy<b[0].stop-2 and dx+dy<bd:bd=dx+dy;best=s
        if best is not None:own[best].append(k)
    out=[]
    for s in seeds:
        keep=ndimage.binary_dilation(np.isin(L,[k+1 for k in own[s]]),iterations=2)
        A=np.where(keep,a,0);hole=keep&~ndimage.binary_dilation(a>.5,iterations=0)
        # fill enclosed holes (open mouths, gaps between legs that are enclosed) only if small
        ys,xs=np.where(A>.04);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        Ac=A[y0:y1,x0:x1];Cc=C[y0:y1,x0:x1];Ac=np.clip((Ac-.1)/.9,0,1)
        aa=np.maximum(Ac,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*bg)/aa,0,255)
        # despill pink on soft edges
        edge=(Ac<.98)[...,None];pk=np.clip((rgb[...,0]-rgb[...,1])*.5+(rgb[...,2]-rgb[...,1])*.5-40,0,None)[...,None]
        rgb=np.where(edge,np.clip(rgb-np.concatenate([pk*.6,pk*0,pk*.6],-1),0,255),rgb)
        out.append(((y0+y1)/2,(x0+x1)/2,np.dstack([rgb,Ac*255]).astype(np.uint8)))
    out.sort(key=lambda o:o[0]);rows=[sorted(out[i*4:i*4+4],key=lambda o:o[1]) for i in range(3)]
    return [o[2] for r in rows for o in r]
for nm in (sys.argv[1:] or S):
    mv,ac=S[nm];M=frames(mv)
    if nm in FLIPMOVE:M=[f[:,::-1] for f in M]
    fr=M+frames(ac)
    for i,f in enumerate(fr):Image.fromarray(np.ascontiguousarray(f),'RGBA').save(f'raw_{nm}_{i:02d}.png')
    print(nm,len(fr))
