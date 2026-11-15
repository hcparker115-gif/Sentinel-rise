import numpy as np,json
from PIL import Image
SP='/home/claude/game/assets/sp/'
# name -> (sheet prefix, target walk height in sheet px)
T={'skulk':('hw_skulk',170),'thorn':('hw_thorn',175),'husk':('hw_husk',190),'spore':('hw_spore',175),'hound':('hw_hound',150),
   'briar':('hw_briar',230),'vesper':('hw_vesp',240),'oak':('hw_oak',300),'widow':('hw_widow',220),'choir':('hw_choir',290)}
meta={}
for nm,(pre,th) in T.items():
    fr=[Image.open(f'raw_{nm}_{i:02d}.png') for i in range(12)]
    s=th/np.median([f.height for f in fr[:8]]);M=[]
    for i,f in enumerate(fr):
        im=f.resize((max(1,round(f.width*s)),max(1,round(f.height*s))),Image.LANCZOS);a=np.asarray(im)[...,3]>90;h=a.shape[0]
        rows=a[int(h*.86):];ax=float(np.where(rows)[1].mean()) if rows.any() else im.width/2
        im.save(SP+f'{pre}_{i:02d}.webp',quality=94,method=6,alpha_quality=100);im.save(f'fin_{nm}_{i:02d}.png');M.append([im.width,im.height,round(ax,1)])
    # steady the anchor across the walk cycle: use the median body centre offset
    meta[pre]=M;print(pre,[m[:2] for m in M[:3]])
json.dump(meta,open('meta.json','w'))
