import numpy as np,json,os
from PIL import Image
from scipy import ndimage
U='/mnt/user-data/uploads/'
SHEETS={
 'terr':('2cec91bb',[(92,322),(372,597),(650,878)],[(435,0,1240,99)],['winding','forked','rootsteps','ramp','gully','ravine','cliffcorner','overhang','scree','rootbank','forestedge','clearing']),
 'lm':('a7a37125',[(100,452),(508,866)],[(405,0,1265,111)],['eldergate','waystone','watchpost','stag','cathedral','shelter','splitstone','lantern']),
 'tree':('af5c08e9',[(60,320),(362,598),(638,898)],[(415,0,1255,80)],['crownoak','hornbeam','birch','beech','leanoak','pine','hazel','elder','rootoak','veteran','younghorn','yew']),
 'kit':('4e180642',[(58,300),(348,511),(555,702),(742,903)],[(295,0,1375,60),(0,96,196,150),(0,364,186,440),(0,570,200,622),(0,756,172,832)],
        ['broadoak','tallcanopy','snag','rootarch','rootcluster','hollowlog','boulder','stones','cliff','ledge','earthramp','standing','fern','broadleaf','bramble','mush','grass','sapling','p_earth','p_leaf','p_moss','p_gravel','p_roots','p_trans'])}
out={}
for key,(f,bands,erase,names) in SHEETS.items():
    im=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32);H,W,_=im.shape
    edge=np.concatenate([im[5:40,5:40].reshape(-1,3),im[-40:-5,-40:-5].reshape(-1,3),im[H//2-20:H//2+20,5:30].reshape(-1,3)])
    bg=np.median(edge,axis=0)
    # smooth local background estimate (handles vignettes)
    d=np.abs(im-bg).max(2)
    near=d<14
    a=np.clip((d-8)/18,0,1)
    # background = low-distance pixels connected to the outside
    lab,n=ndimage.label(near);outside=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    # also anything connected to the big gaps between rows
    bgm=np.isin(lab,list(outside))
    # enclosed pockets of background (gaps between branches) count too, unless tiny
    szs=ndimage.sum(near,lab,range(1,n+1));bigp=np.where(szs>=5)[0]+1
    bgm|=np.isin(lab,bigp)
    # the art carries a pale glow around foliage: lighter than the backdrop and nearly grey. Grow the background into it.
    lum=im@np.array([.3,.59,.11],np.float32);sat=im.max(2)-im.min(2);bl=float(bg@np.array([.3,.59,.11]))
    cand=(sat<36)&(lum>bl-2)
    if key=='kit':cand[555:705,935:1160]=False  # pale mushroom caps
    bgm=ndimage.binary_propagation(bgm,mask=bgm|cand)
    # pockets seen through the canopy: pale, grey and enclosed
    pk=cand&(lum>bl-6);lb,nb=ndimage.label(pk);zs=ndimage.sum(pk,lb,range(1,nb+1));bgm|=np.isin(lb,np.where(zs>=3)[0]+1)
    a=np.where(bgm,np.minimum(a,np.clip((bl-2-lum)/10,0,1)+np.clip((sat-36)/20,0,1)),1.0)
    for x0,y0,x1,y1 in erase:a[y0:y1,x0:x1]=0
    # pull the edge in by a pixel so the pale backdrop does not ring the art
    core=ndimage.binary_erosion(a>.5,iterations=1);a=np.minimum(a,ndimage.uniform_filter(core.astype(np.float32),3))
    aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((im-(1-aa)*bg)/aa,0,255)
    items=[]
    for (y0,y1) in bands:
        S=a[y0:y1].copy();S[:,:]=S;m=S>.5
        lab2,n2=ndimage.label(ndimage.binary_dilation(m,iterations=2));objs=ndimage.find_objects(lab2);sz=ndimage.sum(m,lab2,range(1,n2+1))
        big=[j for j in range(n2) if sz[j]>2500]
        big=sorted(big,key=lambda j:objs[j][1].start)
        # merge big pieces that overlap a lot horizontally (one item in several parts)
        groups=[]
        for j in big:
            sl=objs[j]
            if groups:
                g=groups[-1];gx1=max(objs[k][1].stop for k in g)
                px0=min(objs[k][1].start for k in g);ov=gx1-sl[1].start;wmin=min(sl[1].stop-sl[1].start,gx1-px0)
                if ov>.4*wmin:g.append(j);continue
            groups.append([j])
        for g in groups:
            gx0=min(objs[k][1].start for k in g)-18;gx1=max(objs[k][1].stop for k in g)+18
            keep=np.isin(lab2,[k+1 for k in g])
            for k in range(n2):
                if k in g or k in big:continue
                sl=objs[k]
                if sl[1].start>=gx0 and sl[1].stop<=gx1 and sz[k]<2500:
                    # skip label text: thin dark glyph rows near the band bottom
                    keep|=lab2==k+1
            al=S*keep;ys,xs=np.where(al>.05)
            sub=np.dstack([rgb[y0:y1],al*255]).astype(np.uint8)[ys.min():ys.max()+1,xs.min():xs.max()+1]
            items.append((sub,int(xs.min()),int(y0+ys.min())))
    print(key,len(items),'expected',len(names))
    for i,(sub,x,y) in enumerate(items):
        nm=names[i] if i<len(names) else f'x{i}'
        Image.fromarray(sub,'RGBA').save(f'raw_{key}_{nm}.png');out[f'{key}_{nm}']=[x,y,sub.shape[1],sub.shape[0]]
json.dump(out,open('raw.json','w'),indent=0)
