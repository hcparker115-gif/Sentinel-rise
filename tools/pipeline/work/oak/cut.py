import numpy as np,json
from PIL import Image
from scipy import ndimage
from key import keyimg
U='/mnt/user-data/uploads/'
def lines(L,approx,axis,lo,hi):
    out=[]
    for p in approx:
        best=None
        for q in range(p-10,p+11):
            v=L[lo:hi,q].mean() if axis==1 else L[q,lo:hi].mean()
            if best is None or v<best[0]:best=(v,q)
        out.append(best[1])
    return out
def biggest(a,pad=2):
    m=a>.5;lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=2));sz=ndimage.sum(m,lab,range(1,n+1))
    j=np.argmax(sz);keep=lab==j+1
    for k in range(n):
        if k!=j and sz[k]>sz[j]*.01:
            sl=ndimage.find_objects((lab==k+1).astype(int))[0]
            keep|=lab==k+1
    return a*keep
res={}
for nm,f in [('bl','a155642b'),('yo','5bbe6751')]:
    path=U+f+'-image.png';rgb,a=keyimg(path)
    L=np.asarray(Image.open(path).convert('L')).astype(float)
    xs=lines(L,[84,289,487,688,885,1086,1279,1475],1,140,880)+[1668]
    ys=lines(L,[130,377,623,890],0,100,1650)
    print(nm,xs,ys);fr=[]
    for r,row in enumerate('LMH'):  # low, level(mid), high
        for c in range(8):
            x0,x1,y0,y1=xs[c]+4,xs[c+1]-4,ys[r]+4,ys[r+1]-4
            A=biggest(a[y0:y1,x0:x1]);yy,xx=np.where(A>.04)
            sub=np.dstack([rgb[y0:y1,x0:x1],A*255]).astype(np.uint8)[yy.min():yy.max()+1,xx.min():xx.max()+1]
            Image.fromarray(sub,'RGBA').save(f'{nm}_{row}{c}.png');fr.append(sub.shape[:2])
    res[nm]=fr;print(fr)
# family sheet: 8 trees in two rows; labels are dark text below each (low sat? text is dark brown) -> cut above label rows
path=U+'299adf68-image.png';rgb,a=keyimg(path)
boxes=[(60,75,400,412),(470,80,700,412),(750,90,1210,412),(1240,90,1640,412),(70,450,350,848),(400,495,750,848),(800,495,1160,848),(1170,470,1650,848)]
for i,(x0,y0,x1,y1) in enumerate(boxes):
    A=biggest(a[y0:y1,x0:x1]);yy,xx=np.where(A>.04)
    sub=np.dstack([rgb[y0:y1,x0:x1],A*255]).astype(np.uint8)[yy.min():yy.max()+1,xx.min():xx.max()+1]
    Image.fromarray(sub,'RGBA').save(f'fam{i+1}.png');print('fam',i+1,sub.shape[:2],'touch',yy.min()==0,yy.max()==y1-y0-1,xx.min()==0,xx.max()==x1-x0-1)
