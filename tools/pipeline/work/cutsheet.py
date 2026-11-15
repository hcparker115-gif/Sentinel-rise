import sys,numpy as np
from PIL import Image
from scipy import ndimage
def cut(path,out_prefix,minarea=1500,dil=7,maxh=None,show=True):
    im=np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    H,W,_=im.shape
    # background colour = median of the border
    border=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]])
    bg=np.median(border,axis=0)
    d=np.sqrt(((im-bg)**2).sum(2))
    a=np.clip((d-38)/60,0,1)
    # de-spill: remove the pink that bled into edge pixels
    aa=np.maximum(a,1e-3)[...,None]
    rgb=np.clip((im-(1-aa)*bg)/aa,0,255)
    # pinkish pixels that survived (magenta dominant) -> desaturate
    r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    pink=(r>g+40)&(b>g+20)
    rgb[pink]=np.stack([g[pink]*1.05,g[pink],g[pink]*1.05],-1)
    mask=a>.5
    lab,n=ndimage.label(ndimage.binary_dilation(mask,iterations=dil))
    objs=ndimage.find_objects(lab)
    res=[]
    for i,sl in enumerate(objs):
        sub=(lab[sl]==i+1)&mask[sl]
        if sub.sum()<minarea:continue
        ys,xs=sl
        pad=4
        y0,y1=max(0,ys.start-pad),min(H,ys.stop+pad);x0,x1=max(0,xs.start-pad),min(W,xs.stop+pad)
        al=a[y0:y1,x0:x1]*(lab[y0:y1,x0:x1]==i+1)
        rgba=np.dstack([rgb[y0:y1,x0:x1],al*255]).astype(np.uint8)
        res.append(((y0+y1)/2,(x0+x1)/2,x0,y0,x1,y1,rgba))
    # reading order: rows by y (bucket 200px), then x
    res.sort(key=lambda t:(round(t[0]/220),t[1]))
    for k,t in enumerate(res):
        img=Image.fromarray(t[6],'RGBA')
        if maxh and img.height>maxh:
            s=maxh/img.height;img=img.resize((max(1,round(img.width*s)),maxh),Image.LANCZOS)
        img.save(f'{out_prefix}{k:02d}.png')
        if show:print(k,'box',t[2:6],'->',img.size)
cut(sys.argv[1],sys.argv[2],maxh=int(sys.argv[3]) if len(sys.argv)>3 else None)
