import cv2, numpy as np
for name in ['knight','druid','paladin','gem']:
    for view in ['front','side']:
        im=cv2.imread(f'cut/{name}_{view}_full.png',cv2.IMREAD_UNCHANGED)
        h,w=im.shape[:2]
        bgr=im[:,:,:3]; a=im[:,:,3].copy()
        hsv=cv2.cvtColor(bgr,cv2.COLOR_BGR2HSV)
        H,S,V=hsv[:,:,0].astype(int),hsv[:,:,1].astype(int),hsv[:,:,2].astype(int)
        yy=np.arange(h)[:,None]*np.ones((1,w))
        if name=='gem':
            near=((V>125)&(H>=5)&(H<=45)&(S>40)&(yy>0.6*h))
        else:
            # dark neutral background: near the sheet's bg grey
            bgc=np.array([46,46,50]) if name!='paladin' else np.array([44,45,53])
            d=np.linalg.norm(bgr.astype(float)-bgc,axis=2)
            near=((d<13)&(yy>0.45*h))
        near=near.astype(np.uint8)*255
        near=cv2.morphologyEx(near,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        n,lab,st,_=cv2.connectedComponentsWithStats(near)
        rm=np.zeros_like(a)
        for k in range(1,n):
            if st[k,cv2.CC_STAT_AREA]>2500: rm[lab==k]=255
        rm=cv2.dilate(rm,np.ones((5,5),np.uint8))
        a[rm>0]=0
        a=cv2.GaussianBlur(a,(0,0),1.0)
        im[:,:,3]=a
        # trim
        ys,xs=np.where(a>20); im=im[ys.min():ys.max()+1, xs.min():xs.max()+1]
        cv2.imwrite(f'cut/{name}_{view}.png',im)
tiles=[]
for n in ['knight','druid','paladin','gem']:
    row=[]
    for v in ['front','side']:
        im=cv2.imread(f'cut/{n}_{v}.png',cv2.IMREAD_UNCHANGED)
        hh=500; ww=int(im.shape[1]*hh/im.shape[0]); im=cv2.resize(im,(ww,hh),interpolation=cv2.INTER_AREA)
        bg=np.zeros((hh,ww,3),np.uint8); bg[:]=(200,60,200); a=im[:,:,3:4]/255.0
        comp=(im[:,:,:3]*a+bg*(1-a)).astype(np.uint8)
        canvas=np.full((hh,260,3),(30,30,30),np.uint8); canvas[:, :min(ww,260)]=comp[:,:260]
        row.append(canvas)
    tiles.append(np.hstack(row))
cv2.imwrite('preview2.png',np.hstack(tiles))
