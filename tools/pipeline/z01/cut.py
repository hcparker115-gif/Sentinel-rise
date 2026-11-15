from PIL import Image,ImageFilter
import numpy as np
from scipy import ndimage as ndi
im=Image.open('/mnt/user-data/uploads/9b279889-image.png').convert('RGB')
A=np.asarray(im).astype(int)
C={'anchor':(1130,100,1420,322),'supply':(970,325,1300,540),'tower':(1350,210,1655,545),
'crate':(580,745,690,840),'lantern':(715,712,785,848),'banner':(800,632,895,852),'fence':(905,745,1040,840),'wagon':(1045,725,1210,845),
'oak':(1225,670,1445,848),'birch':(1438,670,1545,848),'stone':(1545,770,1655,848)}
PAINT={'anchor':[(970,100,1228,146)],'supply':[(1180,322,1380,356)],'tower':[(1335,205,1428,335),(1315,480,1372,548),(1380,520,1655,548)]}
def cut(name,b,thr=34):
    thr={'tower':62,'fence':50}.get(name,thr)
    x0,y0,x1,y1=b;sub=A[y0:y1,x0:x1].copy()
    ref=np.median(np.concatenate([sub[0],sub[-1],sub[:,0],sub[:,-1]]),axis=0)
    ref0=ref
    for (a0,b0,a1,b1) in PAINT.get(name,[]):
        sub[max(0,b0-y0):max(0,b1-y0),max(0,a0-x0):max(0,a1-x0)]=ref
    d=np.abs(sub-ref).sum(axis=2)
    bg=d<thr
    lab,n=ndi.label(bg)
    edge=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);edge.discard(0)
    m=np.isin(lab,list(edge))
    fg=~m
    fg=ndi.binary_opening(fg,iterations=1);fg=ndi.binary_erosion(fg,iterations=2)
    lab2,n2=ndi.label(fg);sizes=ndi.sum(fg,lab2,range(1,n2+1))
    if n2:
        keep=[i+1 for i,s in enumerate(sizes) if s>0.04*max(sizes)]
        fg=np.isin(lab2,keep)
    if name!='fence':fg=ndi.binary_fill_holes(fg)
    al=Image.fromarray((fg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.9))
    out=Image.fromarray(sub.astype('uint8')).convert('RGBA');out.putalpha(al)
    bb=out.getbbox();out=out.crop(bb)
    out.save(f'{name}.png');return out
sheet=Image.new('RGBA',(1700,700),(40,60,40,255));x=0;y=0
for k,b in C.items():
    o=cut(k,b);
    if x+o.width>1700:x=0;y+=330
    sheet.alpha_composite(o,(x,y));x+=o.width+10;print(k,o.size)
sheet.save('sheet.png')
