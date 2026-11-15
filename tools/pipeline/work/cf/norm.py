import numpy as np,json,os
from PIL import Image
SP='/home/claude/game/assets/sp/'
# name: (prefix, walk height px in the packed sheet, quadruped?, flip so the frame faces right)
T={'lab':('cf_lab',150,0,0),'pike':('cf_pike',160,0,0),'hound':('cf_hound',110,1,0),'arb':('cf_arb',150,0,0),
   'slag':('cf_slag',175,0,0),'weav':('cf_weav',170,0,0),'fore':('cf_fore',230,0,0),'mag':('cf_mag',230,0,1)}
meta={};R={}
for nm,(pre,th,quad,flip) in T.items():
    fr=[]
    for i in range(18):
        A=np.asarray(Image.open(f'raw_{nm}_{i:02d}.png')).copy();h=A.shape[0];r,g,b,a=[A[...,k].astype(int) for k in range(4)]
        pk=(r-g>40)&(b-g>18)&(a<235)          # pink-tinted soft edges and ground shadows
        low=np.zeros_like(pk);low[int(h*.86):]=True
        A[...,3][pk&low]=0
        lum=(r*.3+g*.59+b*.11).astype(int);m=pk&~low;A[...,0][m]=np.minimum(r,lum+20)[m];A[...,2][m]=np.minimum(b,lum+10)[m]
        im=Image.fromarray(A,'RGBA');bb=im.getbbox();im=im.crop(bb)
        if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        fr.append(im)
    wm=np.median([f.height for f in fr[:6]]);s=th/wm;M=[];ims=[]
    for i,f in enumerate(fr):
        im=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS);A=np.asarray(im)[...,3]>90;h=A.shape[0]
        if quad:ys,xs=np.where(A);ax=float(xs.mean())
        else:rows=A[int(h*.86):];ax=float(np.where(rows)[1].mean()) if rows.any() else im.width/2
        ims.append(im);M.append([im.width,im.height,round(ax,1)])
    meta[pre]=M
    G=4;W=max(sum(sorted([i.width for i in ims])[-6:])+6*G,max(i.width for i in ims));x=y=rh=0;Rr=[]
    for im in ims:
        if x+im.width>W:x=0;y+=rh+G;rh=0
        Rr.append([x,y,im.width,im.height]);x+=im.width+G;rh=max(rh,im.height)
    S=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for im,(rx,ry,w,h) in zip(ims,Rr):S.paste(im,(rx,ry))
    p=SP+pre+'_sheet.webp';S.save(p,quality=88,method=6,alpha_quality=90);R[pre]=Rr
    print(pre,S.size,os.path.getsize(p)//1024,'KB',M[0],M[12])
json.dump(meta,open('meta.json','w'));json.dump(R,open('fatlas.json','w'),separators=(',',':'))
