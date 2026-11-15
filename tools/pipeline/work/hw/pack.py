import numpy as np,json,os
from PIL import Image
# name: (raw file, target height in prop px, kind)
T={
 'crownoak':('tree_crownoak',300,'t'),'beech':('tree_beech',300,'t'),'hornbeam':('tree_hornbeam',290,'t'),'birch':('tree_birch',300,'t'),
 'leanoak':('tree_leanoak',270,'t'),'pine':('tree_pine',330,'t'),'elder':('tree_elder',250,'t'),'hazel':('tree_hazel',190,'t'),
 'rootoak':('tree_rootoak',290,'t'),'veteran':('tree_veteran',320,'t'),'younghorn':('tree_younghorn',280,'t'),'yew':('tree_yew',260,'t'),
 'broadoak':('kit_broadoak',330,'t'),'tallcanopy':('kit_tallcanopy',330,'t'),'snag':('kit_snag',270,'t'),
 'rootarch':('kit_rootarch',150,'p'),'hollowlog':('kit_hollowlog',110,'p'),'rootcluster':('kit_rootcluster',90,'p'),
 'standing':('kit_standing',150,'p'),'stones':('kit_stones',125,'p'),'cliff':('kit_cliff',130,'p'),'boulder':('kit_boulder',110,'p'),'ledge':('kit_ledge',105,'p'),'earthramp':('kit_earthramp',100,'p'),
 'sapling':('kit_sapling',105,'u'),'grass':('kit_grass',80,'u'),'fern':('kit_fern',90,'u'),'bramble':('kit_bramble',80,'u'),'broadleaf':('kit_broadleaf',65,'u'),'mush':('kit_mush',55,'u'),
 'p_moss':('kit_p_moss',0,'g'),'p_earth':('kit_p_earth',0,'g'),'p_trans':('kit_p_trans',0,'g'),'p_gravel':('kit_p_gravel',0,'g'),'p_roots':('kit_p_roots',0,'g'),'p_leaf':('kit_p_leaf',0,'g'),
}
T2={**{k:('terr_'+k,190,'m') for k in ['rootsteps','cliffcorner','overhang','gully','ravine','scree','rootbank','clearing','forestedge']},
    **{k:('lm_'+k,380,'l') for k in ['eldergate','waystone','watchpost','stag','cathedral','shelter','splitstone','lantern']}}
def pack(table,out,W):
    ims={};meta={}
    for n,(f,th,kind) in table.items():
        im=Image.open(f'raw_{f}.png').convert('RGBA')
        if th and im.height>th:im=im.resize((round(im.width*th/im.height),th),Image.LANCZOS)
        k=round(th/im.height,3) if th else 1
        a=np.asarray(im)[...,3]>100;h=a.shape[0]
        band=a[int(h*.76):int(h*.88)];ax=float(np.where(band)[1].mean()/im.width) if kind=='t' and band.any() else .5
        ims[n]=im;meta[n]=[0,0,im.width,im.height,k,round(ax,3),kind]
    order=sorted(ims,key=lambda n:-ims[n].height);x=y=rh=0;G=3
    for n in order:
        im=ims[n]
        if x+im.width>W:x=0;y+=rh+G;rh=0
        meta[n][0]=x;meta[n][1]=y;x+=im.width+G;rh=max(rh,im.height)
    S=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for n in order:S.paste(ims[n],(meta[n][0],meta[n][1]))
    S.save(f'/home/claude/game/assets/w/{out}.webp',quality=86,method=6,alpha_quality=92)
    print(out,S.size,os.path.getsize(f'/home/claude/game/assets/w/{out}.webp')//1024,'KB')
    return meta
M={'a':pack(T,'hw_a',2048),'b':pack(T2,'hw_b',2048)}
json.dump(M,open('meta.json','w'),separators=(',',':'))
