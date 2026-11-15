import numpy as np,json
from PIL import Image,ImageDraw
from scipy import ndimage
SRC='/mnt/user-data/uploads/b63e39f9-image.png';SP='/home/claude/game/assets/sp/'
C={'1':(0,55,560,430),'2':(560,55,1090,430),'3':(1095,55,1672,430),'4':(0,455,530,880),'5':(515,455,1065,880),'6':(1060,455,1672,880)}
GAR={'2':[dict(p=[(380,58),(428,0),(494,18),(474,62),(472,160),(478,284),(450,286),(410,178),(418,150),(415,130),(395,100),(380,95)],base=280,arch=[(432,160)])],
 '3':[dict(p=[(91,68),(138,8),(199,26),(195,95),(188,150),(192,203),(98,203),(95,150)],base=208,arch=[(140,146)]),
      dict(p=[(374,68),(424,8),(482,26),(476,95),(466,150),(466,162),(386,162),(384,150)],base=215,arch=[(425,146)])],
 '4':[dict(p=[(268,150),(300,130),(402,126),(447,185),(440,250),(390,250),(350,262),(345,293),(285,293),(267,280)],base=292,arch=[(312,228),(392,228)])],
 '5':[dict(p=[(349,50),(430,3),(480,18),(453,48),(453,140),(446,153),(400,154),(351,140)],base=152,arch=[(410,96)])],
 '6':[dict(p=[(94,48),(132,12),(180,48),(171,70),(169,100),(163,152),(99,152),(99,100)],base=158,arch=[(135,92)]),
      dict(p=[(441,48),(487,12),(532,48),(523,70),(521,100),(513,152),(454,152),(449,100)],base=158,arch=[(487,92)])]}
OUT={}
im=np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
for k,(x0,y0,x1,y1) in C.items():
    Cc=im[y0:y1,x0:x1];m=np.minimum(Cc[...,0],Cc[...,2])-Cc[...,1];a=np.clip((228-m)/183,0,1)
    L,n=ndimage.label(a>.45,structure=np.ones((3,3)));sz=ndimage.sum(a>.45,L,range(1,n+1));j=int(np.argmax(sz));ob=ndimage.find_objects(L);b=ob[j]
    lum=Cc@np.array([.3,.59,.11],np.float32);keep=L==j+1
    for q in range(n):
        if q==j or sz[q]<6:continue
        s=ob[q];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        if not(b[1].start-10<=cx<=b[1].stop+10 and b[0].start-10<=cy<=b[0].stop-8):continue
        reg=(L[s]==q+1)
        if lum[s][reg].mean()<70 and s[0].stop-s[0].start<40:continue
        keep|=L==q+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.12)/.88,0,1)
    BG=np.array([252,4,250],np.float32);aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*BG)/aa,0,255)
    sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(a>.95,10,0),0,None);rgb[...,0]-=sp;rgb[...,2]-=sp
    full=np.dstack([rgb,a*255]).astype(np.uint8);base=full.copy();gars=[]
    for gi,g in enumerate(GAR.get(k,[])):
        M=Image.new('L',(x1-x0,y1-y0),0);ImageDraw.Draw(M).polygon(g['p'],fill=255);M=ndimage.binary_dilation(np.asarray(M)>0,iterations=2)
        Mi=ndimage.binary_dilation(M,iterations=1)
        gx=np.where(M.any(0))[0];gy=np.where(M.any(1))[0];bx0,bx1,by0,by1=gx.min(),gx.max()+1,gy.min(),gy.max()+1
        gim=full.copy();gim[...,3]=(gim[...,3]*M).astype(np.uint8);gim=gim[by0:by1,bx0:bx1]
        Image.fromarray(gim,'RGBA').save(SP+f'bc_camp{k}_g{gi}.webp',quality=90,method=6)
        base[...,3]=(base[...,3]*(~Mi)).astype(np.uint8)
        gars.append(dict(x=int(bx0),y=int(by0),w=int(bx1-bx0),h=int(by1-by0),base=g['base'],arch=g['arch']))
    ys,xs=np.where(base[...,3]>8)
    Image.fromarray(base,'RGBA').save(SP+f'bc_camp{k}.webp',quality=88,method=6)
    OUT[k]=dict(w=x1-x0,h=y1-y0,g=gars)
    Image.fromarray(base,'RGBA').save(f'/tmp/bc_base{k}.png')
json.dump(OUT,open('camps.json','w'))
print(json.dumps(OUT)[:400])
