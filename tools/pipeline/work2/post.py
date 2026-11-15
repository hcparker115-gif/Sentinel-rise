import cv2, numpy as np, glob, os
for f in glob.glob('cuts/*.png'):
    im=cv2.imread(f,cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2]!=4: continue
    a=im[:,:,3]; m=(a>24).astype(np.uint8)
    e=cv2.erode(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    n,lb,st,_=cv2.connectedComponentsWithStats(e)
    if n<=2: continue
    keep=1+np.argmax(st[1:,cv2.CC_STAT_AREA])
    k=(lb==keep).astype(np.uint8)
    k=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
    im[:,:,3]=(a*k).astype(np.uint8)
    yy,xx=np.where(im[:,:,3]>24)
    im=im[yy.min():yy.max()+1,xx.min():xx.max()+1]
    cv2.imwrite(f,im); print('fixed',os.path.basename(f),im.shape)
