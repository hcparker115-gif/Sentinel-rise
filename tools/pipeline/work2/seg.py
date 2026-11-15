import cv2, numpy as np, sys, json, os
U='/mnt/user-data/uploads/'
K=3840/2576.0
def D(x0,y0,x1,y1): return (int(x0*K),int(y0*K),int(x1*K),int(y1*K))

def segment(img, rect, tolmul=1.0, light=False, erode=1, minpocket=600):
    x0,y0,x1,y1=rect
    crop=img[y0:y1,x0:x1]
    s=0.5
    sm=cv2.resize(crop,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    h,w=sm.shape[:2]
    smf=cv2.GaussianBlur(sm,(0,0),1.2).astype(np.float32)
    ring=np.zeros((h,w),bool); m=8; ring[:m]=1; ring[-m:]=1; ring[:,:m]=1; ring[:,-m:]=1
    med=np.median(smf[ring],axis=0)
    dd=np.linalg.norm(smf-med,axis=2)
    use=ring&(dd<30)
    ys,xs=np.where(use)
    if len(ys)<200: use=ring; ys,xs=np.where(use)
    A=np.stack([xs/ w, ys/ h, np.ones_like(xs)],1).astype(np.float64)
    gy,gx=np.mgrid[0:h,0:w]
    G=np.stack([gx.ravel()/w, gy.ravel()/h, np.ones(h*w)],1)
    model=np.zeros((h,w,3),np.float32); res=[]
    for c in range(3):
        coef,*_=np.linalg.lstsq(A,smf[ys,xs,c].astype(np.float64),rcond=None)
        model[:,:,c]=(G@coef).reshape(h,w); res.append(np.std(smf[ys,xs,c]-A@coef))
    d=np.linalg.norm(smf-model,axis=2)
    tol=(max(10,3.0*float(np.mean(res))+5))*tolmul
    cand=(d<tol).astype(np.uint8)
    n,lab=cv2.connectedComponents(cand)
    border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    sureBG=np.isin(lab,list(border))
    core=(d>tol*3.0).astype(np.uint8)
    core=cv2.erode(core,np.ones((5,5),np.uint8))
    mask=np.full((h,w),cv2.GC_PR_FGD,np.uint8)
    mask[sureBG]=cv2.GC_BGD
    mask[(core>0)&(~sureBG)]=cv2.GC_FGD
    bgm=np.zeros((1,65),np.float64); fgm=np.zeros((1,65),np.float64)
    try:
        cv2.grabCut(sm,mask,None,bgm,fgm,4,cv2.GC_INIT_WITH_MASK)
    except Exception as e:
        print('grabcut fail',e)
    fg=((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD)).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1:
        k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lb==k).astype(np.uint8)
    # remove enclosed bg pockets
    near=((d<tol*0.8)&(fg>0)).astype(np.uint8)
    near=cv2.morphologyEx(near,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    nn,lb,st,_=cv2.connectedComponentsWithStats(near)
    for i in range(1,nn):
        if st[i,cv2.CC_STAT_AREA]>minpocket: fg[lb==i]=0
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1:
        k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lb==k).astype(np.uint8)
    # fill small holes
    inv=(1-fg).astype(np.uint8); nn,lb,st,_=cv2.connectedComponentsWithStats(inv)
    for i in range(1,nn):
        if st[i,cv2.CC_STAT_AREA]<250: fg[lb==i]=1
    a=cv2.resize(fg*255,(crop.shape[1],crop.shape[0]),interpolation=cv2.INTER_LINEAR)
    a=cv2.GaussianBlur(a,(0,0),2.0)
    a=np.clip((a.astype(np.int32)-128)*255//60+128,0,255).astype(np.uint8)
    if erode: a=cv2.erode(a,np.ones((2*erode+1,2*erode+1),np.uint8))
    a=cv2.GaussianBlur(a,(0,0),1.0)
    rgba=np.dstack([crop,a])
    yy,xx=np.where(a>24)
    if len(yy)==0: return None
    p=4
    return rgba[max(yy.min()-p,0):yy.max()+p, max(xx.min()-p,0):xx.max()+p]

def load(name): return cv2.imread(U+name+'-image.png')

def segment2(img, rect, tolmul=1.0, texthr=None, close=11, erode=1, minpocket=700, light=False, shrink=3, peelk=1.6):
    x0,y0,x1,y1=rect
    crop=img[y0:y1,x0:x1]
    s=0.5
    sm=cv2.resize(crop,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    h,w=sm.shape[:2]
    smf=cv2.GaussianBlur(sm,(0,0),1.0).astype(np.float32)
    ring=np.zeros((h,w),bool); m=6; ring[:m]=1; ring[-m:]=1; ring[:,:m]=1; ring[:,-m:]=1
    med=np.median(smf[ring],axis=0)
    dd=np.linalg.norm(smf-med,axis=2)
    use=ring&(dd<28)
    ys,xs=np.where(use)
    if len(ys)<200: use=ring; ys,xs=np.where(use)
    def feats(xv,yv): return np.stack([np.ones_like(xv),xv,yv,yv**2,yv**3,xv*yv],1).astype(np.float64)
    A=feats(xs/w,ys/h)
    gy,gx=np.mgrid[0:h,0:w]
    G=feats(gx.ravel()/w,gy.ravel()/h)
    model=np.zeros((h,w,3),np.float32); res=[]
    for c in range(3):
        yv=smf[ys,xs,c].astype(np.float64); keep=np.ones(len(yv),bool)
        for it in range(3):
            coef,*_=np.linalg.lstsq(A[keep],yv[keep],rcond=None)
            r=yv-A@coef; sd=np.std(r[keep])+1e-6; keep=np.abs(r)<2.5*sd
        model[:,:,c]=(G@coef).reshape(h,w); res.append(np.std((yv-A@coef)[keep]))
    d=np.linalg.norm(smf-model,axis=2)
    tol=(max(9,2.5*float(np.mean(res))+4))*tolmul
    colorfg=(d>tol)
    g=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY).astype(np.float32)
    mu=cv2.blur(g,(7,7)); var=cv2.blur(g*g,(7,7))-mu*mu; std=np.sqrt(np.maximum(var,0))
    bgstd=np.median(std[use.reshape(h,w)]) if use.sum()>50 else 1.0
    th=texthr if texthr else max(2.2,bgstd*3.0)
    tex=std>th
    fg=(colorfg|tex).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close)))
    # fill holes (regions not connected to border)
    inv=(1-fg).astype(np.uint8); n,lb=cv2.connectedComponents(inv)
    bset=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    for i in range(1,n):
        if i not in bset: fg[lb==i]=1
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1:
        k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lb==k).astype(np.uint8)
    # remove bg pockets that are enclosed but bg-coloured and smooth (e.g. between legs)
    pocket=((d<tol*0.9)&(std<th*0.9)&(fg>0)).astype(np.uint8)
    pocket=cv2.morphologyEx(pocket,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    nn,lb,st,_=cv2.connectedComponentsWithStats(pocket)
    for i in range(1,nn):
        if st[i,cv2.CC_STAT_AREA]>minpocket: fg[lb==i]=0
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1:
        k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lb==k).astype(np.uint8)
    if shrink: fg=cv2.erode(fg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*shrink+1,2*shrink+1)))
    # peel soft shadow / halo: smooth + bg-like pixels touching the silhouette edge
    peel=((d<tol*peelk)&(std<th*1.1)&(fg>0)).astype(np.uint8)
    nn,lb,st,_=cv2.connectedComponentsWithStats(peel)
    edge=(fg>0)&(cv2.erode(fg,np.ones((5,5),np.uint8))==0)
    for i in range(1,nn):
        comp=(lb==i)
        if (comp&edge).sum()>12 and st[i,cv2.CC_STAT_AREA]>30: fg[comp]=0
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1:
        k=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); fg=(lb==k).astype(np.uint8)
    a=cv2.resize(fg*255,(crop.shape[1],crop.shape[0]),interpolation=cv2.INTER_LINEAR)
    a=cv2.GaussianBlur(a,(0,0),2.0)
    a=np.clip((a.astype(np.int32)-128)*255//50+128,0,255).astype(np.uint8)
    if erode: a=cv2.erode(a,np.ones((2*erode+1,2*erode+1),np.uint8))
    a=cv2.GaussianBlur(a,(0,0),1.0)
    rgba=np.dstack([crop,a])
    yy,xx=np.where(a>24)
    if len(yy)==0: return None
    p=4
    return rgba[max(yy.min()-p,0):yy.max()+p, max(xx.min()-p,0):xx.max()+p]
