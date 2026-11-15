import numpy as np,cv2,sys
from PIL import Image
C=cv2.imread('/home/claude/work/sc/refs/strongholds.png')
P={1:(8,168,551,478),2:(560,168,1127,478),3:(1135,168,1666,478),4:(8,488,551,832),5:(560,488,1127,832),6:(1135,488,1666,832)}
# inner rect (exclude title & unit icon column)
IN={1:(100,215,548,476),2:(650,215,1125,476),3:(1230,215,1663,476),4:(12,545,548,830),5:(640,545,1125,830),6:(1138,545,1663,830)}
for k in P:
    x0,y0,x1,y1=P[k];sub=C[y0:y1,x0:x1].copy();h,w=sub.shape[:2]
    m=np.full((h,w),cv2.GC_BGD,np.uint8);ix0,iy0,ix1,iy1=IN[k];
    m[iy0-y0:iy1-y0,ix0-x0:ix1-x0]=cv2.GC_PR_BGD
    # probable fg: saturated purple, warm gold, stone mid-tones in lower 2/3
    hsv=cv2.cvtColor(sub,cv2.COLOR_BGR2HSV)
    sky=(hsv[...,1]<70)&(hsv[...,2]>95)&(hsv[...,2]<215)
    cand=(m==cv2.GC_PR_BGD)&~sky
    m[cand]=cv2.GC_PR_FGD
    bg=np.zeros((1,65),np.float64);fg=np.zeros((1,65),np.float64)
    cv2.grabCut(sub,m,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
    a=np.where((m==cv2.GC_FGD)|(m==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    # keep the largest component + big ones
    n,L,st,_=cv2.connectedComponentsWithStats(a,8);keep=np.zeros_like(a)
    if n>1:
        big=1+np.argmax(st[1:,4])
        for i in range(1,n):
            if st[i,4]>st[big,4]*.03:keep[L==i]=255
    keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    al=cv2.GaussianBlur(keep,(3,3),0)
    rgba=np.dstack([sub[...,::-1],al])
    ys,xs=np.where(al>10);im=Image.fromarray(rgba[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    im.save(f'raw{k}.png');print(k,im.size)
S=Image.new('RGBA',(3*560,2*360),(40,90,40,255))
for k in P:
    im=Image.open(f'raw{k}.png');im.thumbnail((550,350));S.alpha_composite(im,(((k-1)%3)*560,((k-1)//3)*360))
S.convert('RGB').save('/tmp/gc.png')
