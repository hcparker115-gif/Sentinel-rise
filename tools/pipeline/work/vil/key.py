import numpy as np,sys
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
SH={'lore':'db10a595','miner':'2bde8f03','farmer':'844fa3bf','logger':'94327806'}
def key(name):
    im=np.asarray(Image.open(U+SH[name]+'-image.png').convert('RGB')).astype(np.float32)
    r,g,b=im[...,0],im[...,1],im[...,2];m=np.minimum(r,b)-g
    bgm=m>150;bg=np.median(im[bgm],axis=0)
    a=np.clip((150-m)/100,0,1)
    # plates: dark navy blocks
    lum=.3*r+.59*g+.11*b
    dark=(lum<60)&(b>=r)
    gold=(r>150)&(g>110)&(b<120)&(r>b+40)
    pl=ndimage.binary_closing(dark|gold,iterations=3);pl=ndimage.binary_fill_holes(pl)
    lab,n=ndimage.label(pl);plates=[]
    for i,sl in enumerate(ndimage.find_objects(lab)):
        h=sl[0].stop-sl[0].start;w=sl[1].stop-sl[1].start
        reg=lab[sl]==i+1;fill=reg.mean();dk=dark[sl][reg].mean()
        if 18<=h<=140 and 50<=w and w>1.3*h and fill>.75 and dk>.45:plates.append((sl[0].start,sl[1].start,sl[0].stop,sl[1].stop))
    return im,a,bg,plates
if __name__=='__main__':
    for nm in SH:
        im,a,bg,pl=key(nm);print(nm,bg,len(pl))
        v=(np.dstack([a*255]*3)).astype(np.uint8);V=Image.fromarray(v)
        from PIL import ImageDraw;d=ImageDraw.Draw(V)
        for y0,x0,y1,x1 in pl:d.rectangle([x0,y0,x1,y1],outline=(255,0,0),width=3)
        V.resize((836,470)).save(f'/tmp/vk_{nm}.png')
