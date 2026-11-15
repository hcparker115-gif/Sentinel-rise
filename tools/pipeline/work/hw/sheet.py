import sys,glob,json
from PIL import Image,ImageDraw
pre=sys.argv[1];fs=sorted(glob.glob(f'raw_{pre}_*.png'),key=lambda f:json.load(open('raw.json')).get(f[4:-4],[0,0])[1]*10000+json.load(open('raw.json')).get(f[4:-4],[0,0])[0])
ims=[Image.open(f) for f in fs];cw=280;ch=260;cols=6
S=Image.new('RGB',(cw*cols,ch*((len(ims)+cols-1)//cols)),(50,70,45));d=ImageDraw.Draw(S)
for k,(f,im) in enumerate(zip(fs,ims)):
    t=im.copy();t.thumbnail((cw-10,ch-30));x=(k%cols)*cw+5;y=(k//cols)*ch+5;S.paste(t,(x,y),t);d.text((x,y+ch-25),f[4:-4]+f' {im.width}x{im.height}',fill=(255,255,0))
S.save(f'/tmp/hw_{pre}.png');print(S.size)
