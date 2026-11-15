import cv2, numpy as np
U='/mnt/user-data/uploads/'
sheets={'knight':'95687182-image.png','druid':'cba4bc9d-image.png','paladin':'7cb4b5e3-image.png','gem':'c7327cf1-image.png'}
# approximate x-ranges (fraction of width) of view 1 (front) and view 2 (side)
ranges={'front':(0.0,0.255),'side':(0.255,0.47)}
def cut(img, x0,x1):
    H,W=img.shape[:2]
    crop=img[:, int(x0*W):int(x1*W)]
    s=0.5
    sm=cv2.resize(crop,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    h,w=sm.shape[:2]
    mask=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
    # definitely background: border strip
    m=6
    mask[:m]=cv2.GC_BGD; mask[-m:]=cv2.GC_BGD; mask[:,:m]=cv2.GC_BGD; mask[:,-m:]=cv2.GC_BGD
    # probable foreground: central region
    mask[int(h*0.04):int(h*0.96), int(w*0.12):int(w*0.88)]=cv2.GC_PR_FGD
    # sure foreground: core column
    mask[int(h*0.2):int(h*0.8), int(w*0.4):int(w*0.6)]=cv2.GC_FGD
    bg=np.zeros((1,65),np.float64); fg=np.zeros((1,65),np.float64)
    cv2.grabCut(sm,mask,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
    a=((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD)).astype(np.uint8)*255
    # keep largest component, fill holes, smooth edge
    n,lab,stats,_=cv2.connectedComponentsWithStats(a)
    if n>1:
        k=1+np.argmax(stats[1:,cv2.CC_STAT_AREA]); a=(lab==k).astype(np.uint8)*255
    a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    a=cv2.resize(a,(crop.shape[1],crop.shape[0]),interpolation=cv2.INTER_LINEAR)
    a=cv2.GaussianBlur(a,(0,0),2.0)
    a=np.clip((a.astype(np.int32)-110)*255//(200-110),0,255).astype(np.uint8)
    rgba=np.dstack([crop,a])
    ys,xs=np.where(a>20)
    pad=6
    y0,y1=max(ys.min()-pad,0),min(ys.max()+pad,rgba.shape[0]); x0_,x1_=max(xs.min()-pad,0),min(xs.max()+pad,rgba.shape[1])
    return rgba[y0:y1,x0_:x1_]
for name,f in sheets.items():
    img=cv2.imread(U+f)
    for view,(a,b) in ranges.items():
        out=cut(img,a,b)
        cv2.imwrite(f'cut/{name}_{view}_full.png',out)
        print(name,view,out.shape)
