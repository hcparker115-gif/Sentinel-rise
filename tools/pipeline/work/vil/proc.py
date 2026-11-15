import numpy as np,json
from PIL import Image
from scipy import ndimage
PRE={'lore':'v_lore','miner':'v_miner','farmer':'v_farm','logger':'v_log'}
# prop erase rects (x0,y0) -> erase x>=x0 & y>=y0, in raw-frame coords
ER={('lore',5):[(125,140)],('lore',6):[(160,132),(125,168)],('lore',7):[(125,122)],
    ('logger',5):[(163,198)],('logger',6):[(133,178)],('logger',7):[(155,198)],
    ('miner',6):[(180,180)],('miner',7):[(158,212)],('miner',8):[(258,165),(226,192)]}
TGT=176;SP='/home/claude/game/assets/sp/';meta={}
for nm,pre in PRE.items():
    fr=[np.asarray(Image.open(f'raw_{nm}_{i:02d}.png')).copy() for i in range(12)]
    walkH=np.median([f.shape[0] for f in fr[:4]]);s=TGT/walkH;M=[]
    for i,f in enumerate(fr):
        a=f[...,3].astype(float)
        for x0,y0 in ER.get((nm,i),[]):a[y0:,x0:]=0
        # thin full-width lines left over from label plates
        for y in range(a.shape[0]):
            if (a[y]>40).sum()>.5*a.shape[1]:
                band=a[max(0,y-3):y+4];
                if (band>40).sum(1).max()-(band>40).sum(1).min()>.4*a.shape[1]:a[y]=0
        m=a>100;lab,n=ndimage.label(m);sz=ndimage.sum(m,lab,range(1,n+1))
        if n>1:
            big=np.argmax(sz);OB=ndimage.find_objects(lab)
            for j in range(n):
                sl=OB[j];h=sl[0].stop-sl[0].start;w=sl[1].stop-sl[1].start
                if j!=big and ((h<8 and w>3*h) or sz[j]<12):a[lab==j+1]=0
        # drop faint orphan alpha far from solid pixels
        a[~ndimage.binary_dilation(a>100,iterations=3)]=0
        f[...,3]=a.astype(np.uint8);ys,xs=np.where(a>8);f=f[ys.min():ys.max()+1,xs.min():xs.max()+1]
        im=Image.fromarray(f,'RGBA');im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.LANCZOS)
        A=np.asarray(im)[...,3]>90;h=A.shape[0];rows=A[int(h*.88):]
        ax=float(np.where(rows)[1].mean()) if rows.any() else im.width/2
        im.save(SP+f'{pre}_{i:02d}.webp',quality=95,method=6,alpha_quality=100);im.save(f'fin_{nm}_{i:02d}.png')
        M.append([im.width,im.height,round(ax,1)])
    meta[pre]=M;print(pre,M)
json.dump(meta,open('meta.json','w'))
