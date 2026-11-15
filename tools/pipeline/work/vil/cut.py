import numpy as np,json,sys
from PIL import Image,ImageDraw
from scipy import ndimage
from key import key
# y-bands per sheet (top, bottom = just above the label plates / next row)
B={'lore':[(55,352),(380,621),(650,909)],
   'miner':[(80,362),(360,636),(640,925)],
   'farmer':[(5,303),(345,610),(648,906)],
   'logger':[(15,311),(356,606),(652,898)]}
XL={'lore':205,'miner':165,'farmer':250,'logger':230}
out={}
for nm,bands in B.items():
    im,a,bg,plates=key(nm);H,W=a.shape
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((im-(1-aa)*bg)/aa,0,255)
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20)&(a<.97);rgb[pink]=np.stack([(r[pink]*.3+g[pink]*.7),g[pink],(b[pink]*.3+g[pink]*.7)],-1)
    A=a.copy()
    for y0,x0,y1,x1 in plates:A[max(0,y0-4):y1+4,max(0,x0-4):x1+4]=0
    A[:,:XL[nm]]=0
    frames=[]
    for (y0,y1) in bands:
        S=A[y0:y1];m=S>.5
        lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=2))
        objs=ndimage.find_objects(lab);sz=ndimage.sum(m,lab,range(1,n+1))
        big=sorted(np.argsort(sz)[-4:],key=lambda j:objs[j][1].start)
        for j in big:
            sl=objs[j];keep=lab==j+1
            # small bits (sparks, chips) close to the figure
            bx0,bx1,by0,by1=sl[1].start-25,sl[1].stop+25,sl[0].start-25,sl[0].stop+25
            for k in range(n):
                if k in big:continue
                s2=objs[k]
                if s2[1].start>=bx0 and s2[1].stop<=bx1 and s2[0].start>=by0 and s2[0].stop<=by1 and sz[k]<sz[j]*.03:keep|=lab==k+1
            al=S*keep;ys,xs=np.where(al>.04)
            x0,x1,yy0,yy1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
            sub=np.dstack([rgb[y0:y1],al*255]).astype(np.uint8)[yy0:yy1,x0:x1]
            frames.append((sub,(int(x0),int(y0+yy0))))
    out[nm]=frames
    for i,(s,o) in enumerate(frames):Image.fromarray(s,'RGBA').save(f'raw_{nm}_{i:02d}.png')
    print(nm,[f[0].shape[:2] for f in frames])
