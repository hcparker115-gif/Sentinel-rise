import sys,glob
from PIL import Image,ImageDraw
for nm in sys.argv[1:]:
    fs=sorted(glob.glob(f'raw_{nm}_*.png'));ims=[Image.open(f) for f in fs];cw=max(i.width for i in ims)+8;ch=max(i.height for i in ims)+8
    S=Image.new('RGB',(cw*6,ch*4),(70,100,55));d=ImageDraw.Draw(S)
    for k,im in enumerate(ims):x=(k%6)*cw+4;y=(k//6)*ch+4;S.paste(im,(x,y+ch-8-im.height),im);d.text((x+2,y+2),str(k),fill=(255,255,0))
    S.thumbnail((1500,1100));S.save(f'/tmp/vm_{nm}.png')
