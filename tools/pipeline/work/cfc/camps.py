import numpy as np,json
from PIL import Image,ImageDraw
from scipy import ndimage
SP='/home/claude/game/assets/sp/';S=1.3
GAR={16:[dict(p=[(150,38),(215,32),(292,28),(304,60),(300,108),(215,120),(152,126)],base=124,arch=[[240,48],[268,44]],nm='Rampart tower'),
          dict(p=[(428,8),(470,0),(522,4),(534,40),(528,106),(470,116),(428,100)],base=114,arch=[[478,18]],nm='Slag tank')]}
OUT={}
for k in range(13,19):
    im=Image.open(f'raw{k}.png');A=np.asarray(im).copy()
    # re-open interior sky holes (pink seen through arches) that were filled
    R,G,B,a=[A[...,i].astype(int) for i in range(4)];lum=R*.3+G*.59+B*.11
    pk=(R>G+18)&(B>G+4)&(lum>150)&(np.abs(R-B)<70)&(a>0)
    L,n=ndimage.label(pk);sz=ndimage.sum(pk,L,range(1,n+1))
    for i in range(n):
        if sz[i]>60:A[...,3][L==i+1]=0
    im=Image.fromarray(A,'RGBA');w,h=im.size;im=im.resize((round(w*S),round(h*S)),Image.LANCZOS);full=np.asarray(im).copy();base=full.copy();gars=[]
    for gi,g in enumerate(GAR.get(k,[])):
        M=Image.new('L',im.size,0);ImageDraw.Draw(M).polygon([(x*S,y*S) for x,y in g['p']],fill=255);M=ndimage.binary_dilation(np.asarray(M)>0,iterations=2)
        gx=np.where(M.any(0))[0];gy=np.where(M.any(1))[0];bx0,bx1,by0,by1=gx.min(),gx.max()+1,gy.min(),gy.max()+1
        gim=full.copy();gim[...,3]=(gim[...,3]*M).astype(np.uint8);Image.fromarray(gim[by0:by1,bx0:bx1],'RGBA').save(SP+f'bc_camp{k}_g{gi}.webp',quality=90,method=6)
        base[...,3]=(base[...,3]*(~ndimage.binary_dilation(M,iterations=1))).astype(np.uint8)
        gars.append(dict(x=int(bx0),y=int(by0),w=int(bx1-bx0),h=int(by1-by0),base=round(g['base']*S),arch=[[round(x*S),round(y*S)] for x,y in g['arch']],nm=g['nm']))
    Image.fromarray(base,'RGBA').save(SP+f'bc_camp{k}.webp',quality=88,method=6);OUT[k]=dict(w=im.size[0],h=im.size[1],g=gars)
json.dump(OUT,open('camps.json','w'),separators=(',',':'));print(json.dumps(OUT))
