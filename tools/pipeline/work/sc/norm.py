import numpy as np,json,os
from PIL import Image,ImageEnhance
from scipy import ndimage
SP='/home/claude/game/assets/sp/'
A18=set(range(18))
U=[('sc_reed','reedpike_revenant',160,0,()),('sc_maw','cindermaw',120,1,tuple(range(14))+(17,)),('sc_drone','echofragment_drone',130,1,()),
 ('sc_thorn','thornmark_arbalist_a',160,0,()),('sc_gloom','gloomglass_spitter',130,1,tuple(range(14))+(16,17)),('sc_leech','leech_of_hours_a',140,1,()),
 ('sc_ash','ashroot_dragwarden_a',170,0,()),('sc_weav','lantern_weaver_a',160,0,()),('sc_stalk','palimpsest_stalker',170,0,()),
 ('sc_bram','brams_afterimage',190,0,()),('sc_bell','bell_last_shift_a',190,0,()),('sc_crab','mudward_bulwark_a',180,1,()),
 ('sc_colo','rootslag_colossus_a',200,0,()),('sc_matri','brood_memory_matriarch_b',170,1,()),('sc_harv','harvester',170,1,tuple(range(14))+(16,17)),
 ('sc_scream','screamer',190,0,()),('sc_hour','hour_eater',190,1,tuple(A18)),('sc_widow','chronal_widow',180,1,()),
 ('sc_cradle','cradle_of_voices',180,1,()),('sc_proc','procession_of_one',200,0,()),('sc_syn','synapse_node',200,1,()),
 ('sc_titan','brood_titan',240,1,tuple(A18)),('sc_sun','absent_sun',220,1,()),('sc_mouth','yesterdays_mouth',230,1,()),
 ('sc_mind','world_mind',260,1,()),('sc_unborn','unborn_avenue',260,1,()),('sc_mourn','first_mourner',230,0,()),
 ('sc_queen','hollow_queen',230,0,()),('sc_wit','last_witness',230,0,()),('sc_king','forgotten_king',230,0,()),('sc_regent','forgotten_king',230,0,())]
meta={};R={}
def clean(im):
    A=np.asarray(im).copy();h=A.shape[0];r,g,b,a=[A[...,k].astype(int) for k in range(4)]
    pk=(r-g>40)&(b-g>18)&(a<235);low=np.zeros_like(pk);low[int(h*.86):]=True;A[...,3][pk&low]=0
    lum=(r*.3+g*.59+b*.11).astype(int);m=pk&~low;A[...,0][m]=np.minimum(r,lum+20)[m];A[...,2][m]=np.minimum(b,lum+10)[m]
    # drop detached bits to the LEFT of the main body (row labels on the first column)
    al=A[...,3]>60;L,n=ndimage.label(al,structure=np.ones((3,3)))
    if n>1:
        sz=ndimage.sum(al,L,range(1,n+1));ob=ndimage.find_objects(L);big=int(np.argmax(sz));bx0=ob[big][1].start
        for k in range(n):
            if k!=big and ob[k][1].stop<bx0+4 and sz[k]<sz[big]*.15:A[...,3][L==k+1]=0
    im=Image.fromarray(A,'RGBA');return im.crop(im.getbbox())
def stone(im):
    A=np.asarray(im).astype(np.float32);lum=A[...,0]*.3+A[...,1]*.59+A[...,2]*.11
    rgb=np.dstack([lum*1.02+18,lum*1.0+16,lum*.98+24]);rgb=np.clip((rgb-128)*1.12+128,0,255)
    # gold seams: keep bright warm pixels warm
    warm=(A[...,0]-A[...,2]>40)&(lum>140);rgb[warm]=A[...,:3][warm]*.6+np.array([255,210,120])*.4
    return Image.fromarray(np.dstack([rgb,A[...,3]]).astype(np.uint8),'RGBA')
for pre,src,th,quad,flip in U:
    fr=[]
    for i in range(18):
        im=clean(Image.open(f'fr/{src}_{i:02d}.png'))
        if i in flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        if pre=='sc_regent':im=stone(im)
        fr.append(im)
    th=int(th*.88);wm=np.median([f.height for f in fr[:6]]);s=th/wm;M=[];ims=[]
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
    p=SP+pre+'_sheet.webp';S.save(p,quality=80,method=6,alpha_quality=82);R[pre]=Rr
    # library art and portrait from the first walk frame
    f0=fr[0];Wf,Hf=f0.size;sc=min(1,380/Hf,420/Wf);art=f0.resize((round(Wf*sc),round(Hf*sc)),Image.LANCZOS);art.save(SP+pre+'_art.webp',quality=90,method=6)
    Al=np.asarray(f0)[...,3]>120;ys,xs=np.where(Al);bx0,bx1,by0,by1=xs.min(),xs.max(),ys.min(),ys.max();bw,bh=bx1-bx0,by1-by0
    if quad:sz=max(bw,bh)*1.04;cx=(bx0+bx1)/2;cy=(by0+by1)/2
    else:sz=min(bw*.9,bh*.42);top=Al[by0:by0+int(bh*.2)];tx=np.where(top)[1];cx=tx.mean() if len(tx) else (bx0+bx1)/2;cy=by0+sz/2-bh*.02
    box=(int(cx-sz/2),int(cy-sz/2),int(cx+sz/2),int(cy+sz/2))
    Pt=Image.new('RGBA',(int(sz),int(sz)),(0,0,0,0));Pt.paste(f0.crop(box),(0,0),f0.crop(box));Pt.resize((128,128),Image.LANCZOS).save(SP+pre+'_portrait.webp',quality=90,method=6)
    print(pre,S.size,os.path.getsize(p)//1024,'KB')
json.dump(meta,open('meta.json','w'));json.dump(R,open('fatlas.json','w'),separators=(',',':'))
