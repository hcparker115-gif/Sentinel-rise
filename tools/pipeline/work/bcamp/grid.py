from PIL import Image,ImageDraw
import sys
im=Image.open('/mnt/user-data/uploads/b63e39f9-image.png').convert('RGB')
C={'c01':(0,55,560,430),'c02':(560,55,1090,430),'c03':(1095,55,1672,430),'c04':(0,455,530,880),'c05':(515,455,1065,880),'c06':(1060,455,1672,880)}
for k,(x0,y0,x1,y1) in C.items():
    c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*2,(y1-y0)*2));d=ImageDraw.Draw(c)
    for x in range(0,x1-x0,25):d.line([(x*2,0),(x*2,c.height)],fill=(0,255,255) if x%100==0 else (0,120,120),width=1)
    for y in range(0,y1-y0,25):d.line([(0,y*2),(c.width,y*2)],fill=(0,255,255) if y%100==0 else (0,120,120),width=1)
    for x in range(0,x1-x0,100):
        for y in range(0,y1-y0,100):d.text((x*2+3,y*2+3),f'{x},{y}',fill=(255,255,0))
    c.save(f'/tmp/g_{k}.png')
