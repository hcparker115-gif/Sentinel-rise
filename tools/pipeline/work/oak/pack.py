import numpy as np,json
from PIL import Image
OUT='/home/claude/game/assets/w/'
sets={'f1o_bl':[f'bl_{r}{c}.png' for r in 'LMH' for c in range(8)],
      'f1o_yo':[f'yo_{r}{c}.png' for r in 'LMH' for c in range(8)],
      'f1o_fam':[f'fam{i}.png' for i in range(3,9)]}
atlas={}
for pre,fs in sets.items():
    ims=[Image.open(f) for f in fs];G=3
    W=max(sum(sorted(i.width for i in ims)[-8:])+8*G,0) if pre!='f1o_fam' else 1400
    x=y=rh=0;R=[]
    for im in ims:
        if x+im.width>W:x=0;y+=rh+G;rh=0
        a=np.asarray(im)[...,3]>100;h=a.shape[0];rows=a[int(h*.76):int(h*.86)];ax=np.where(rows)[1].mean()/im.width
        R.append([x,y,im.width,im.height,round(float(ax),3)]);x+=im.width+G;rh=max(rh,im.height)
    A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
    for im,r in zip(ims,R):A.paste(im,(r[0],r[1]))
    A.save(OUT+pre+'_sheet.webp',quality=86,method=6,alpha_quality=95)
    import os;print(pre,A.size,os.path.getsize(OUT+pre+'_sheet.webp')//1024,'KB')
    atlas[pre]=R
json.dump(atlas,open('atlas.json','w'),separators=(',',':'))
print({k:[r[4] for r in v][:8] for k,v in atlas.items()})
