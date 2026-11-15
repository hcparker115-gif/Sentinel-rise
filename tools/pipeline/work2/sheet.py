import cv2, numpy as np, sys, glob, os
names=sys.argv[2:]
out=sys.argv[1]
H=360; tiles=[]
for n in names:
    p=f'cuts/{n}.png'
    if not os.path.exists(p): continue
    im=cv2.imread(p,cv2.IMREAD_UNCHANGED)
    w=max(60,int(im.shape[1]*H/im.shape[0])); im=cv2.resize(im,(w,H),interpolation=cv2.INTER_AREA)
    bg=np.zeros((H,w,3),np.uint8); bg[:]=(190,60,190); a=im[:,:,3:4]/255.0
    comp=(im[:,:,:3]*a+bg*(1-a)).astype(np.uint8)
    cv2.putText(comp,n,(4,14),cv2.FONT_HERSHEY_SIMPLEX,.45,(255,255,0),1)
    tiles.append(comp)
# wrap rows of ~1900px
rows=[];cur=[];wsum=0
for t in tiles:
    if wsum+t.shape[1]>1900 and cur: rows.append(cur);cur=[];wsum=0
    cur.append(t);wsum+=t.shape[1]
if cur: rows.append(cur)
imgs=[]
for r in rows:
    row=np.hstack(r); 
    if row.shape[1]<1900: row=np.hstack([row,np.full((H,1900-row.shape[1],3),30,np.uint8)])
    imgs.append(row)
cv2.imwrite(out,np.vstack(imgs)); print(np.vstack(imgs).shape)
