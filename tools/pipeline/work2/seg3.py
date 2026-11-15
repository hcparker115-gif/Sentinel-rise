import cv2, numpy as np
from seg import D, load, segment
def _model(sm, m=6):
    h,w=sm.shape[:2]
    smf=cv2.GaussianBlur(sm,(0,0),1.0).astype(np.float32)
    ring=np.zeros((h,w),bool); ring[:m]=1; ring[-m:]=1; ring[:,:m]=1; ring[:,-m:]=1
    med=np.median(smf[ring],axis=0); dd=np.linalg.norm(smf-med,axis=2)
    use=ring&(dd<28); ys,xs=np.where(use)
    if len(ys)<200: use=ring; ys,xs=np.where(use)
    def feats(xv,yv): return np.stack([np.ones_like(xv),xv,yv,yv**2,yv**3,xv*yv],1).astype(np.float64)
    A=feats(xs/w,ys/h); gy,gx=np.mgrid[0:h,0:w]; G=feats(gx.ravel()/w,gy.ravel()/h)
    model=np.zeros((h,w,3),np.float32); res=[]
    for c in range(3):
        yv=smf[ys,xs,c].astype(np.float64); keep=np.ones(len(yv),bool)
        for it in range(3):
            coef,*_=np.linalg.lstsq(A[keep],yv[keep],rcond=None)
            r=yv-A@coef; sd=np.std(r[keep])+1e-6; keep=np.abs(r)<2.5*sd
        model[:,:,c]=(G@coef).reshape(h,w); res.append(np.std((yv-A@coef)[keep]))
    d=np.linalg.norm(smf-model,axis=2)
    tol=max(9,2.5*float(np.mean(res))+4)
    g=cv2.cvtColor(sm,cv2.COLOR_BGR2GRAY).astype(np.float32)
    mu=cv2.blur(g,(7,7)); var=cv2.blur(g*g,(7,7))-mu*mu; std=np.sqrt(np.maximum(var,0))
    bgstd=np.median(std[use]) if use.sum()>50 else 1.0
    th=max(2.2,bgstd*3.0)
    return d,tol,std,th

def rough_fg(crop, tolmul=1.0, close=11):
    sm=cv2.resize(crop,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)
    d,tol,std,th=_model(sm); tol*=tolmul
    fg=((d>tol)|(std>th)).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(close,close)))
    return fg,sm,d,tol,std,th

def bounds_from_valleys(img, band, est, win=80, tolmul=1.0):
    x0,y0,x1,y1=band
    crop=img[y0:y1,x0:x1]
    fg,*_=rough_fg(crop,tolmul)
    prof=fg.sum(axis=0).astype(float)  # half-res columns
    out=[]
    for e in est:
        c=int((e-x0)/2); lo=max(0,c-win//2); hi=min(len(prof)-1,c+win//2)
        seg=prof[lo:hi+1]; mn=seg.min(); cand=[lo+i for i,v in enumerate(seg) if v<=mn+max(2,0.02*prof.max())]
        best=min(cand,key=lambda k:abs(k-c)); out.append(x0+best*2)
    return out

def cut(img, rect, tolmul=1.0, shrink=3, peelk=1.6, erode=1, close=11, minpocket=700, floorfix=True):
    x0,y0,x1,y1=rect
    crop=img[y0:y1,x0:x1]
    fg,sm,d,tol,std,th=rough_fg(crop,tolmul,close)
    h,w=fg.shape
    inv=(1-fg).astype(np.uint8); n,lb=cv2.connectedComponents(inv)
    bset=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    for i in range(1,n):
        if i not in bset: fg[lb==i]=1
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1: fg=(lb==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
    if floorfix:
        smooth=((std<th*1.25)&(fg>0)).astype(np.uint8)
        smooth=cv2.morphologyEx(smooth,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
        nn,lb,st,_=cv2.connectedComponentsWithStats(smooth)
        # components that touch the lower part of the crop edge and are bg-ish smooth
        for i in range(1,nn):
            ys,xs=np.where(lb==i)
            if st[i,cv2.CC_STAT_AREA]>900 and ys.max()>=h-8 and d[ys,xs].mean()<tol*9:
                fg[lb==i]=0
    pocket=((d<tol*0.9)&(std<th*0.9)&(fg>0)).astype(np.uint8)
    pocket=cv2.morphologyEx(pocket,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    nn,lb,st,_=cv2.connectedComponentsWithStats(pocket)
    for i in range(1,nn):
        if st[i,cv2.CC_STAT_AREA]>minpocket: fg[lb==i]=0
    if shrink: fg=cv2.erode(fg,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*shrink+1,2*shrink+1)))
    peel=((d<tol*peelk)&(std<th*1.1)&(fg>0)).astype(np.uint8)
    nn,lb,st,_=cv2.connectedComponentsWithStats(peel)
    edge=(fg>0)&(cv2.erode(fg,np.ones((5,5),np.uint8))==0)
    for i in range(1,nn):
        comp=(lb==i)
        if (comp&edge).sum()>12 and st[i,cv2.CC_STAT_AREA]>30: fg[comp]=0
    nn,lb,st,_=cv2.connectedComponentsWithStats(fg)
    if nn>1: fg=(lb==1+np.argmax(st[1:,cv2.CC_STAT_AREA])).astype(np.uint8)
    a=cv2.resize(fg*255,(crop.shape[1],crop.shape[0]),interpolation=cv2.INTER_LINEAR)
    a=cv2.GaussianBlur(a,(0,0),2.0)
    a=np.clip((a.astype(np.int32)-128)*255//50+128,0,255).astype(np.uint8)
    if erode: a=cv2.erode(a,np.ones((2*erode+1,2*erode+1),np.uint8))
    a=cv2.GaussianBlur(a,(0,0),1.0)
    rgba=np.dstack([crop,a]); yy,xx=np.where(a>24)
    if len(yy)==0: return None
    p=4
    return rgba[max(yy.min()-p,0):yy.max()+p, max(xx.min()-p,0):xx.max()+p]
