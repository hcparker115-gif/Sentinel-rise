import sys
from PIL import Image,ImageDraw
L=sys.argv[1:];ims=[]
for s in L:
    nm,i=s.split(':');im=Image.open(f'raw_{nm}_{int(i):02d}.png');B=Image.new('RGBA',im.size,(60,110,60,255));B.alpha_composite(im);d=ImageDraw.Draw(B)
    for x in range(0,im.width,20):d.line([x,0,x,im.height],fill=(255,255,255,90) if x%100 else (255,0,0,200))
    for y in range(0,im.height,20):d.line([0,y,im.width,y],fill=(255,255,255,90) if y%100 else (255,0,0,200))
    d.text((3,3),s,fill=(255,255,0));ims.append(B)
W=sum(i.width for i in ims)+10*len(ims);H=max(i.height for i in ims)
S=Image.new('RGB',(W,H));x=0
for i in ims:S.paste(i,(x,0));x+=i.width+10
S.save('/tmp/grid.png');print(S.size)
