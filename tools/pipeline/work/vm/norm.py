import numpy as np,json,os,re
from PIL import Image
SP='/home/claude/game/assets/sp/'
T={'reed':('vf_reed',140,0),'spit':('vf_spit',96,1),'crab':('vf_crab',84,1),'leech':('vf_leech',100,1),'hag':('vf_hag',156,0),'root':('vf_root',196,0),'bell':('vf_bell',228,0),'mother':('vf_mother',200,1)}
meta={}
for nm,(pre,th,quad) in T.items():
    fr=[]
    for i in range(24):
        A=np.asarray(Image.open(f'raw_{nm}_{i:02d}.png')).copy();h=A.shape[0];r,g,b,a=[A[...,k].astype(int) for k in range(4)]
        pk=(r-g>45)&(b-g>25);pk[:int(h*.88)]=False;A[...,3][pk]=0;fr.append(Image.fromarray(A,'RGBA'))
    wm=np.median([f.height for f in fr[:8]]);s=th/wm
    ref=np.median([fr[i].height for i in (12,17,23)]);ka=float(np.clip(wm/ref,.9,1.1)) if not quad else 1.0
    M=[]
    for i,f in enumerate(fr):
        k=s*(ka if i>=12 else 1);im=f.resize((max(1,round(f.width*k)),max(1,round(f.height*k))),Image.LANCZOS);A=np.asarray(im)[...,3]>90;h=A.shape[0]
        if quad:ys,xs=np.where(A);ax=float(xs.mean())
        else:rows=A[int(h*.86):];ax=float(np.where(rows)[1].mean()) if rows.any() else im.width/2
        im.save(f'/tmp/bf_{pre}_{i:02d}.png');M.append([im.width,im.height,round(ax,1)])
    meta[pre]=M;print(pre,'ka',round(ka,3),M[0],M[12])
json.dump(meta,open('meta.json','w'))
# pack
G=4;R={}
for nm,(pre,th,quad) in T.items():
    ims=[Image.open(f'/tmp/bf_{pre}_{i:02d}.png').convert('RGBA') for i in range(24)]
    W=max(sum(sorted([i.width for i in ims])[-5:])+5*G,max(i.width for i in ims));x=y=rh=0;Rr=[]
    for im in ims:
        if x+im.width>W:x=0;y+=rh+G;rh=0
        Rr.append([x,y,im.width,im.height]);x+=im.width+G;rh=max(rh,im.height)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for im,(rx,ry,w,h) in zip(ims,Rr):A.paste(im,(rx,ry))
    p=SP+pre+'_sheet.webp';A.save(p,quality=88,method=6,alpha_quality=90);R[pre]=Rr
    print(pre,A.size,os.path.getsize(p)//1024,'KB')
json.dump(R,open('fatlas.json','w'),separators=(',',':'))
