import numpy as np,cv2
from PIL import Image
U='/mnt/user-data/uploads/';SP='/home/claude/game/assets/sp/'
P={'eggs':('b877c6f2',(1194,551,1419,667)),'arch':('b877c6f2',(1196,758,1482,972)),'bell':('ca1ca1e5',(1164,543,1382,707)),
   'wheel':('ca1ca1e5',(1168,760,1374,950)),'sac':('6a4ceaa6',(1308,435,1555,622)),'reedgate':('6a4ceaa6',(1312,630,1545,894))}
CUT={'wheel':(1170,902,1194,946)}
for nm,(f,(x0,y0,x1,y1)) in P.items():
    im=cv2.imread(U+f+'-image.png');H,W=im.shape[:2];pad=6
    X0,Y0,X1,Y1=max(0,x0-pad),max(0,y0-pad),min(W,x1+pad),min(H,y1+pad);C=im[Y0:Y1,X0:X1].copy()
    mask=np.zeros(C.shape[:2],np.uint8);rect=(pad,pad,x1-x0,y1-y0)
    bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
    cv2.grabCut(C,mask,rect,bg,fg,6,cv2.GC_INIT_WITH_RECT)
    m=np.where((mask==1)|(mask==3),255,0).astype(np.uint8)
    n,L,st,_=cv2.connectedComponentsWithStats(m,8);
    if n>1:
        big=1+np.argmax(st[1:,cv2.CC_STAT_AREA]);keep=np.zeros_like(m)
        for k in range(1,n):
            if st[k,cv2.CC_STAT_AREA]>st[big,cv2.CC_STAT_AREA]*.04:keep[L==k]=255
        m=keep
    if nm in CUT:
        cx0,cy0,cx1,cy1=CUT[nm];m[cy0-Y0:cy1-Y0,cx0-X0:cx1-X0]=0
    a=cv2.GaussianBlur(cv2.erode(m,np.ones((2,2),np.uint8)),(3,3),0)
    rgba=cv2.cvtColor(C,cv2.COLOR_BGR2RGBA);rgba[...,3]=a
    ys,xs=np.where(a>8);rgba=rgba[ys.min():ys.max()+1,xs.min():xs.max()+1]
    Image.fromarray(rgba,'RGBA').save(SP+f'vp_{nm}.webp',quality=90,method=6)
    b=Image.new('RGBA',(rgba.shape[1],rgba.shape[0]),(70,100,55,255));b.alpha_composite(Image.fromarray(rgba,'RGBA'));b.save(f'/tmp/vp_{nm}.png');print(nm,rgba.shape)
