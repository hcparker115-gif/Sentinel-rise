import numpy as np
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/';SP='/home/claude/game/assets/sp/'
C=np.asarray(Image.open(U+'f015669d-image.png').convert('RGB')).astype(np.float32)
R,G,B=C[...,0],C[...,1],C[...,2];pink=(R>200)&(B>150)&(G<110)
L,n=ndimage.label(pink);ob=ndimage.find_objects(L);P=[]
for s in ob:
    h=s[0].stop-s[0].start;w=s[1].stop-s[1].start
    if h>250 and w>300:P.append((s[0].start,s[1].start,s[0].stop,s[1].stop))
P.sort(key=lambda b:(b[0]//200,b[1]));print(P)
names=['lab','pike','hound','arb','slag','weav','fore','mag']
# portrait centre (fraction of figure box) and size (fraction of figure width)
PT={'lab':(.42,.12,.5),'pike':(.5,.15,.42),'hound':(.2,.28,.42),'arb':(.42,.12,.5),'slag':(.4,.12,.45),'weav':(.5,.1,.36),'fore':(.55,.15,.36),'mag':(.42,.1,.34)}
for nm,(y0,x0,y1,x1) in zip(names,P):
    Cc=C[y0+3:y1-3,x0+3:x1-3];bg=np.median(np.concatenate([Cc[:5].reshape(-1,3),Cc[:,:5].reshape(-1,3)]),0)
    d=np.sqrt(((Cc-bg)**2).sum(-1));a=np.clip((d-30)/55,0,1);m=a>.4
    L2,n2=ndimage.label(m,structure=np.ones((3,3)));sz=ndimage.sum(m,L2,range(1,n2+1));o2=ndimage.find_objects(L2);big=int(np.argmax(sz));keep=np.zeros_like(m)
    for k in range(n2):
        if sz[k]<30:continue
        reg=L2[o2[k]]==k+1;col=Cc[o2[k]][reg].mean(0);hh=o2[k][0].stop-o2[k][0].start
        if k!=big and hh<130 and col[0]<170 and col[1]<80 and col[2]>70 and o2[k][1].start>Cc.shape[1]*.72:continue  # the human-scale silhouette
        keep|=L2==k+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.1)/.9,0,1);aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((Cc-(1-aa)*bg)/aa,0,255)
    sp=np.clip(np.minimum(rgb[...,0],rgb[...,2])-rgb[...,1]-np.where(a>.95,40,0),0,None)*np.where(a>.95,1,.9);rgb[...,0]-=sp;rgb[...,2]-=sp*.8
    ys,xs=np.where(a>.04);im=Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    if nm=='mag':im=im.transpose(Image.FLIP_LEFT_RIGHT)
    A=np.asarray(im).copy();hh=A.shape[0];r,g,b,al=[A[...,k].astype(int) for k in range(4)];pk=(r-g>40)&(b-g>18)&(al<235);pk[:int(hh*.85)]=False;A[...,3][pk]=0;im=Image.fromarray(A,'RGBA');im=im.crop(im.getbbox())
    W,H=im.size;sc=min(1,380/H,420/W);art=im.resize((round(W*sc),round(H*sc)),Image.LANCZOS);art.save(SP+f'cf_{nm}_art.webp',quality=92,method=6)
    W,H=im.size;Al=np.asarray(im)[...,3]>120
    if nm=='hound':cols=np.where(Al.any(0))[0];x0h=cols.min();band=Al[:,x0h:x0h+int(W*.3)];ys2,xs2=np.where(band);cx,cy=x0h+xs2.mean(),ys2.mean();s=H*.62
    elif nm in ('pike','fore'):cx,cy,s={'pike':(.6*W,.12*H,.2*H),'fore':(.6*W,.26*H,.28*H)}[nm]
    else:
        top={'weav':.2,'fore':.3,'mag':.24,'slag':.28}.get(nm,.17);band=Al[:int(H*top)];ys2,xs2=np.where(band);cx=xs2.mean();cy=H*top*.55;s=H*{'fore':.36,'slag':.4,'weav':.3,'mag':.28}.get(nm,.24)
    box=(int(cx-s/2),int(max(0,cy-s/2)),int(cx+s/2),int(max(0,cy-s/2)+s))
    Pt=Image.new('RGBA',(int(s),int(s)),(0,0,0,0));Pt.paste(im.crop(box),(0,0));Pt=Pt.resize((128,128),Image.LANCZOS);Pt.save(SP+f'cf_{nm}_portrait.webp',quality=92,method=6)
    Pt.save(f'/tmp/pt_{nm}.png');art.save(f'/tmp/art_{nm}.png')
S=Image.new('RGB',(8*140,140+390),(60,56,50))
for i,nm in enumerate(names):
    p=Image.open(f'/tmp/pt_{nm}.png');S.paste(p,(i*140,0),p);a=Image.open(f'/tmp/art_{nm}.png');a.thumbnail((138,380));S.paste(a,(i*140,145),a)
S.save('/tmp/cf_art.png')
