import json
from PIL import Image,ImageDraw
M=json.load(open('meta.json'));PRE={'lore':'v_lore','miner':'v_miner','farmer':'v_farm','logger':'v_log'}
CW=190;CH=200;S=Image.new('RGB',(CW*12,CH*4),(60,110,60));d=ImageDraw.Draw(S)
for r,(nm,pre) in enumerate(PRE.items()):
    for i in range(12):
        im=Image.open(f'fin_{nm}_{i:02d}.png');w,h,ax=M[pre][i];ox=i*CW+80;by=r*CH+190
        S.paste(im,(int(ox-ax),by-h),im);d.line([ox,r*CH+5,ox,by],fill=(255,255,0));d.line([i*CW,by,i*CW+CW,by],fill=(0,0,0))
        d.text((i*CW+3,r*CH+3),f'{nm[:2]}{i}',fill=(255,255,255))
S.save('/tmp/align.png');print(S.size)
