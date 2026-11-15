import cv2, numpy as np, sys, glob
import os
SAT=int(os.environ.get("SAT",34));VAL=int(os.environ.get("VAL",100))
names=sys.argv[1:]
for n in names:
    f=f'cuts/{n}.png'; im=cv2.imread(f,cv2.IMREAD_UNCHANGED); h,w=im.shape[:2]
    hsv=cv2.cvtColor(im[:,:,:3],cv2.COLOR_BGR2HSV)
    zone=np.zeros((h,w),bool); zone[int(h*.86):]=True
    cand=((hsv[...,1]<SAT)&(hsv[...,2]<VAL)&(im[:,:,3]>20)&zone).astype(np.uint8)
    cand=cv2.morphologyEx(cand,cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
    nn,lb,st,_=cv2.connectedComponentsWithStats(cand)
    rm=np.zeros((h,w),bool)
    for i in range(1,nn):
        if st[i,cv2.CC_STAT_AREA]>900 and st[i,cv2.CC_STAT_WIDTH]>w*.22: rm|=(lb==i)
    rm=cv2.dilate(rm.astype(np.uint8),np.ones((7,7),np.uint8))>0
    rm&=zone
    a=im[:,:,3].copy(); a[rm]=0
    m=(a>24).astype(np.uint8); n2,l2,s2,_=cv2.connectedComponentsWithStats(cv2.erode(m,np.ones((5,5),np.uint8)))
    k=(l2==1+np.argmax(s2[1:,4])).astype(np.uint8); k=cv2.dilate(k,np.ones((9,9),np.uint8)); a=a*k
    im[:,:,3]=a; yy,xx=np.where(a>24); im=im[yy.min():yy.max()+1,xx.min():xx.max()+1]
    cv2.imwrite(f,im); print(n,'removed',int(rm.sum()),im.shape)
