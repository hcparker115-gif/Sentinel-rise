import numpy as np
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/';SP='/home/claude/game/assets/sp/'
BG=np.array([251,4,250],np.float32)
# name -> sheet, region (x0,y0,x1,y1), portrait centre as fraction of the figure box (fx,fy), portrait size fraction of fig width
A={'cut':('cbd02f8d',(0,95,330,565),(.62,.12),.42),'poach':('cbd02f8d',(330,85,600,565),(.42,.12),.42),
   'thug':('cbd02f8d',(595,95,955,565),(.5,.12),.36),'boar':('cbd02f8d',(950,250,1320,560),(.78,.46),.42),
   'wolf':('cbd02f8d',(1330,295,1668,560),(.8,.22),.45),
   'mara':('14e00ae6',(40,170,372,930),(.44,.1),.42),'bram':('14e00ae6',(745,166,1300,930),(.46,.1),.34),
   'vane':('ff095589',(20,180,385,705),(.6,.1),.38),'tusk':('ff095589',(440,195,962,645),(.8,.46),.36),
   'ash':('ff095589',(1110,290,1535,645),(.8,.2),.36)}
for nm,(f,(x0,y0,x1,y1),(fx,fy),ps) in A.items():
    C=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32)[y0:y1,x0:x1]
    m=np.minimum(C[...,0],C[...,2])-C[...,1];a=np.clip((228-m)/183,0,1)
    L,n=ndimage.label(a>.45,structure=np.ones((3,3)));sz=ndimage.sum(a>.45,L,range(1,n+1));j=int(np.argmax(sz))
    ob=ndimage.find_objects(L);b=ob[j];keep=np.zeros_like(a,bool)
    for k in range(n):
        s=ob[k];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        if k==j or (nm!='vane' and ob[k][1].start>0 and C[ob[k]][L[ob[k]]==k+1].max(1).mean()>100 and sz[k]>40 and b[1].start-20<=cx<=b[1].stop+20 and b[0].start-20<=cy<=b[0].stop-4):keep|=L==k+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.12)/.88,0,1)
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((C-(1-aa)*BG)/aa,0,255)
    sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(a>.95,6,0),0,None);rgb[...,0]-=sp;rgb[...,2]-=sp
    ys,xs=np.where(a>.04);im=Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    W,H=im.size;sc=min(1,380/H,420/W);art=im.resize((round(W*sc),round(H*sc)),Image.LANCZOS);art.save(SP+f'bf_{nm}_art.webp',quality=92,method=6)
    s=ps*W;cx,cy=fx*W,fy*H;box=(int(cx-s/2),int(max(0,cy-s/2)),int(cx+s/2),int(max(0,cy-s/2)+s))
    P=Image.new('RGBA',(int(s),int(s)),(0,0,0,0));P.paste(im.crop(box),(0,0));P=P.resize((128,128),Image.LANCZOS)
    P.save(SP+f'bf_{nm}_portrait.webp',quality=92,method=6);P.save(f'/tmp/pt_{nm}.png');art.save(f'/tmp/art_{nm}.png')
    print(nm,im.size,art.size)
