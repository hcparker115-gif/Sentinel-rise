import cv2, numpy as np, json, os
from PIL import Image
OUT='/home/claude/game/assets/sp/'; os.makedirs(OUT,exist_ok=True)
DH={'knight':118,'druid':118,'paladin':118,'gem':118,'orc':128,'troll':150,
 'r_knight':118,'r_archer':116,'r_mage':120,'r_rogue':114,'r_warden':124,
 'b_archer':112,'b_rogue':114,'b_mage':120,'b_knight':122,'b_queen':124,'b_dwarf':96,
 'bramble':54,'toadling':38,'boar':52,'scavenger':56,'sapling':72,'brigand':68,
 'mino1':104,'mino2':110,'mino3':116,'mino4':170,
 'g_scrapper':58,'g_slinger':58,'g_torch':76,'g_pike':70,'g_warboss':124,
 's_scrapper':54,'s_tinker':58,'s_bomb':68,'s_guard':68,'s_foreman':100,
 'd_archer':92,'d_spear':96,'d_mage':94,'d_rogue':92,'d_warlord':136}
MAN={}
def save(name,im,H):
    h,w=im.shape[:2]; s=min(1.0,H/h); nw=max(1,round(w*s)); nh=max(1,round(h*s))
    r=cv2.resize(im,(nw,nh),interpolation=cv2.INTER_AREA)
    # premultiply-safe: clear rgb where alpha 0
    r[r[:,:,3]==0,:3]=0
    Image.fromarray(cv2.cvtColor(r,cv2.COLOR_BGRA2RGBA)).save(OUT+name+'.webp',quality=86,method=6)
    return nw,nh
for f in sorted(os.listdir('cuts')):
    n=f[:-4]
    base=n
    for suf in ('_front','_side','_back'):
        if n.endswith(suf): base=n[:-len(suf)]
    im=cv2.imread('cuts/'+f,cv2.IMREAD_UNCHANGED)
    if base.startswith('n_'):
        nw,nh=save(n,im,420); MAN[n]={'w':nw,'h':nh,'dh':150}; continue
    dh=DH[base]; H=round(dh*2.2)
    nw,nh=save(n,im,H); MAN[n]={'w':nw,'h':nh,'dh':dh}
    # portrait for heroes
    if (base in ('knight','druid','paladin','gem','orc','troll') and n.endswith('_front')) or base[:2] in ('r_','b_'):
        if base in ('knight','druid','paladin','gem') : continue  # v1 portraits kept
        h,w=im.shape[:2]; a=im[:,:,3]; top=a[:int(h*.14)]; ys,xs=np.where(top>24)
        cx=int(xs.mean()) if len(xs) else w//2; sz=int(h*.30)
        x0=max(0,min(w-sz,cx-sz//2)); crop=im[0:sz,x0:x0+sz]
        crop=cv2.resize(crop,(192,192),interpolation=cv2.INTER_AREA)
        Image.fromarray(cv2.cvtColor(crop,cv2.COLOR_BGRA2RGBA)).save(OUT+base+'_portrait.webp',quality=86)
json.dump(MAN,open('manifest.json','w'))
tot=sum(os.path.getsize(OUT+x) for x in os.listdir(OUT)); print(len(MAN),'sprites',tot//1024,'KB')
