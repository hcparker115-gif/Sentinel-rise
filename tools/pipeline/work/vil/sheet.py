import sys,glob
from PIL import Image,ImageDraw
nm=sys.argv[1];pre=sys.argv[2] if len(sys.argv)>2 else 'raw'
fs=sorted(glob.glob(f'{pre}_{nm}_*.png'));ims=[Image.open(f) for f in fs]
cw=max(i.width for i in ims)+10;ch=max(i.height for i in ims)+10
S=Image.new('RGB',(cw*4,ch*((len(ims)+3)//4)),(60,110,60));d=ImageDraw.Draw(S)
for k,im in enumerate(ims):
    x=(k%4)*cw+5;y=(k//4)*ch+5;d.rectangle([x,y,x+im.width,y+im.height],outline=(90,140,90));S.paste(im,(x,y),im);d.text((x+2,y+2),str(k),fill=(255,255,0))
S.save(f'/tmp/vs_{nm}.png');print(S.size)
