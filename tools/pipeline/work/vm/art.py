import numpy as np
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/8423cc59-image.png';SP='/home/claude/game/assets/sp/'
A={'reed':((15,35,425,362),(.66,.39),.3),'spit':((365,160,698,355),(.64,.32),.42),'crab':((760,135,1175,360),(.5,.36),.36),'leech':((1230,95,1598,355),(.86,.24),.3),
   'hag':((15,465,300,830),(.62,.23),.42),'root':((325,450,636,830),(.62,.2),.36),'bell':((690,450,1000,830),(.45,.16),.42),'mother':((1035,470,1603,810),(.15,.4),.32)}
C0=np.asarray(Image.open(U).convert('RGB')).astype(np.float32);bg=np.array([252,142,190],np.float32)
for nm,((x0,y0,x1,y1),(fx,fy),ps) in A.items():
    C=C0[y0:y1,x0:x1];d=np.sqrt(((C-bg)**2).sum(-1));a=np.clip((d-34)/46,0,1)
    L,n=ndimage.label(a>.5,structure=np.ones((3,3)));sz=ndimage.sum(a>.5,L,range(1,n+1));j=int(np.argmax(sz));ob=ndimage.find_objects(L);b=ob[j];keep=L==j+1
    for k in range(n):
        if k==j or sz[k]<30:continue
        s=ob[k];cy=(s[0].start+s[0].stop)/2;cx=(s[1].start+s[1].stop)/2
        if b[1].start-15<=cx<=b[1].stop+15 and b[0].start-15<=cy<=b[0].stop-4 and C[s][L[s]==k+1].max(1).mean()>95:keep|=L==k+1
    a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.1)/.9,0,1)
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((C-(1-aa)*bg)/aa,0,255)
    edge=(a<.98)[...,None];pk=np.clip((rgb[...,0]-rgb[...,1])*.5+(rgb[...,2]-rgb[...,1])*.5-40,0,None)[...,None]
    rgb=np.where(edge,np.clip(rgb-np.concatenate([pk*.6,pk*0,pk*.6],-1),0,255),rgb)
    pk2=(rgb[...,0]-rgb[...,1]>45)&(rgb[...,2]-rgb[...,1]>20);pk2[:int(a.shape[0]*.75)]=False;a[pk2]=0
    ys,xs=np.where(a>.04);im=Image.fromarray(np.dstack([rgb,a*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    if nm=='mother':im=im.transpose(Image.FLIP_LEFT_RIGHT);fx=1-fx
    W,H=im.size;sc=min(1,380/H,420/W);art=im.resize((round(W*sc),round(H*sc)),Image.LANCZOS);art.save(SP+f'vf_{nm}_art.webp',quality=92,method=6)
    s=ps*W;cx,cy=fx*W,fy*H;box=(int(cx-s/2),int(max(0,cy-s/2)),int(cx+s/2),int(max(0,cy-s/2)+s))
    P=Image.new('RGBA',(int(s),int(s)),(0,0,0,0));P.paste(im.crop(box),(0,0));P=P.resize((128,128),Image.LANCZOS)
    P.save(SP+f'vf_{nm}_portrait.webp',quality=92,method=6);P.save(f'/tmp/pt_{nm}.png');art.save(f'/tmp/art_{nm}.png')
