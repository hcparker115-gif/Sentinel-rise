import numpy as np,json,sys
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
# id: file, column edges, row edges, label mode ('dark' plates erased by colour, or ('bot',px)/('top',px) band)
S={
 'choir':('836e25e1',[130,508,887,1266,1660],[62,350,637,930],('bot',34)),
 'oak':('f75de6f0',[12,430,837,1245,1660],[64,345,627,915],'dark'),
 'widow':('2dcbd888',[4,432,838,1246,1666],[64,355,645,935],'dark'),
 'briar':('6acc9791',[6,425,835,1245,1666],[64,358,645,930],('bot',40)),
 'vesper':('75c7bdab',[20,435,835,1240,1650],[82,350,622,915],('bot',44)),
 'hound':('b55d3bc9',[10,420,835,1250,1664],[70,350,635,918],'dark'),
 'spore':('15cc5cdd',[102,490,880,1270,1664],[72,355,645,928],('top',36)),
 'husk':('529efc79',[6,418,835,1252,1668],[70,352,637,926],'dark'),
 'skulk':('d639b2c8',[2,418,835,1252,1668],[68,350,635,916],'dark'),
 'thorn':('1a19e85d',[8,422,835,1248,1664],[68,355,642,922],'dark')}
def cut(name):
    f,X,Y,lab=S[name];im=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32);out=[]
    for r in range(3):
        for c in range(4):
            x0,x1,y0,y1=X[c]+7,X[c+1]-7,Y[r]+7,Y[r+1]-7;C=im[y0:y1,x0:x1];h,w=C.shape[:2]
            ring=np.concatenate([C[:6].reshape(-1,3),C[-6:].reshape(-1,3),C[:,:6].reshape(-1,3),C[:,-6:].reshape(-1,3)]);bg=np.median(ring,0)
            # smooth background estimate for gradients: blur of the cell with figure suppressed
            d=np.abs(C-bg).max(2);a=np.clip((d-13)/22,0,1)
            lum=C@np.array([.3,.59,.11],np.float32)
            if lab=='dark':
                dk=(lum<90)&(C[...,2]>C[...,0]+3);dk=ndimage.binary_closing(dk,iterations=2);L,n=ndimage.label(dk)
                for sl in ndimage.find_objects(L):
                    hh=sl[0].stop-sl[0].start;ww=sl[1].stop-sl[1].start
                    reg=dk[sl];fill=reg.mean()
                    if 14<=hh<=52 and 50<=ww<=240 and fill>.55 and (sl[0].start<h*.3 or sl[0].stop>h*.75):
                        a[max(0,sl[0].start-5):sl[0].stop+5,max(0,sl[1].start-6):sl[1].stop+6]=0
            elif lab[0]=='bot':a[h-lab[1]:]=0
            elif lab[0]=='top':a[:lab[1]]=0
            m=a>.5;L,n=ndimage.label(m);
            if not n:continue
            sz=ndimage.sum(m,L,range(1,n+1));j=int(np.argmax(sz));ob=ndimage.find_objects(L);sl=ob[j]
            bx0,bx1,by0,by1=sl[1].start-45,sl[1].stop+45,sl[0].start-70,sl[0].stop+12;keep=np.zeros_like(m)
            for k in range(n):
                s2=ob[k];cy=(s2[0].start+s2[0].stop)/2;cx=(s2[1].start+s2[1].stop)/2
                if k==j or (sz[k]>=30 and bx0<=cx<=bx1 and by0<=cy<=by1):keep|=L==k+1
            keep=ndimage.binary_dilation(keep,iterations=2)
            A=a*keep;core=ndimage.binary_erosion(A>.5,iterations=1);A=np.minimum(A,ndimage.uniform_filter(core.astype(np.float32),3)+ (A>.98)*1.0)
            A=np.clip(A,0,1)
            hole=ndimage.binary_fill_holes(A>.5)&~(A>.5);HL,hn=ndimage.label(hole)
            if hn:
                hs=ndimage.sum(hole,HL,range(1,hn+1));small=np.isin(HL,np.where(hs<260)[0]+1);A[small]=1
            ys,xs=np.where(A>.05)
            aa=np.maximum(A,1e-3)[...,None];rgb=np.clip((C-(1-aa)*bg)/aa,0,255)
            sub=np.dstack([rgb,A*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
            Image.fromarray(sub,'RGBA').save(f'raw_{name}_{r*4+c:02d}.png');out.append(sub.shape[:2])
    return out
for n in (sys.argv[1:] or S):print(n,cut(n))
