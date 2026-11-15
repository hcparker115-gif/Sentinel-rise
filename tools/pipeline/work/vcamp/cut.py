import numpy as np,json,cv2
from PIL import Image,ImageDraw
from scipy import ndimage
SRC='/mnt/user-data/uploads/ccb40f7f-image.png';SP='/home/claude/game/assets/sp/'
O={'7':(0,0),'8':(540,0),'9':(1100,0),'10':(0,460),'11':(530,460),'12':(1090,460)}
C={'7':(0,0,530,396),'8':(0,62,560,396),'9':(8,8,560,396),'10':(0,0,530,412),'11':(0,0,562,412),'12':(0,0,580,412)}
ERASE={'9':[(0,0,66,96)]}
MOB={'7':[(262,220,358,268),(222,272,322,322),(440,68,508,112)],'8':[(330,180,405,226),(165,235,247,290),(265,298,368,366)],
 '9':[(222,170,320,224),(335,198,450,252),(108,232,284,326),(352,318,478,392)],'10':[(196,128,352,280),(336,123,487,257)],
 '11':[(166,123,314,302),(53,233,142,287),(338,216,407,264),(388,256,467,307),(328,46,442,84)],
 '12':[(173,118,527,257),(98,238,162,282),(153,278,217,324),(398,248,460,292),(316,310,387,350)]}
GAR={'7':[dict(p=[(382,60),(440,6),(502,60),(500,120),(488,200),(480,268),(408,268),(402,200),(398,120)],base=266,gy=196,arch=[[470,96]])],
 '11':[dict(p=[(62,8),(204,8),(206,120),(204,205),(64,205),(60,120)],base=205,gy=178,arch=[[132,92]]),dict(p=[(312,70),(330,52),(522,52),(526,120),(526,248),(312,248)],base=248,gy=205,arch=[[368,64],[430,64]])]}
im=cv2.imread(SRC);H,W=im.shape[:2];bg=np.array([253,126,211],np.float32)
OUT={}
def shift(Cb,M):
    Lab=cv2.cvtColor(Cb,cv2.COLOR_BGR2Lab);dst=np.zeros_like(Lab);cv2.xphoto.inpaint(Lab,255-M,dst,cv2.xphoto.INPAINT_SHIFTMAP);return cv2.cvtColor(dst,cv2.COLOR_Lab2BGR)
for k in O:
    ox,oy=O[k];x0,y0,x1,y1=C[k];X0,Y0,X1,Y1=ox+x0,oy+y0,min(W,ox+x1),min(H,oy+y1)
    Cb=im[Y0:Y1,X0:X1].copy()
    M=np.zeros(Cb.shape[:2],np.uint8)
    for (a,b,c,d) in MOB[k]:M[max(0,b-y0):d-y0,max(0,a-x0):c-x0]=255
    Cb=shift(Cb,cv2.dilate(M,np.ones((5,5),np.uint8)))
    GM=np.zeros(Cb.shape[:2],np.uint8);polys=[];SKY=np.zeros(Cb.shape[:2],bool)
    for g in GAR.get(k,[]):
        Mk=Image.new('L',(X1-X0,Y1-Y0),0);ImageDraw.Draw(Mk).polygon([(px-x0,py-y0) for px,py in g['p']],fill=255);Mk=np.asarray(Mk)>0;polys.append(Mk)
        Md=ndimage.binary_dilation(Mk,iterations=3);gy=g['gy']-y0;up=Md.copy();up[gy:]=False;SKY|=up;lo=Md.copy();lo[:gy]=False;GM[lo]=255
    CbB=shift(Cb,GM) if GM.any() else Cb
    def key(Cx):
        C3=cv2.cvtColor(Cx,cv2.COLOR_BGR2RGB).astype(np.float32)
        d=np.sqrt(((C3-bg)**2).sum(-1));a=np.clip((d-38)/46,0,1)
        for (ea,eb,ec,ed) in ERASE.get(k,[]):a[max(0,eb-y0):ed-y0,max(0,ea-x0):ec-x0]=0
        L,n=ndimage.label(a>.5,structure=np.ones((3,3)));sz=ndimage.sum(a>.5,L,range(1,n+1));keep=np.isin(L,1+np.where(sz>max(400,sz.max()*.01))[0])
        a=a*ndimage.binary_dilation(keep,iterations=2);a=np.clip((a-.1)/.9,0,1)
        aa=np.maximum(a,1e-3)[...,None];rgb=np.clip((C3-(1-aa)*bg)/aa,0,255)
        edge=(a<.98)[...,None];pk=np.clip((rgb[...,0]-rgb[...,1])*.5+(rgb[...,2]-rgb[...,1])*.5-40,0,None)[...,None]
        rgb=np.where(edge,np.clip(rgb-np.concatenate([pk*.6,pk*0,pk*.6],-1),0,255),rgb)
        return np.dstack([rgb,a*255]).astype(np.uint8)
    full=key(Cb);base=key(CbB);base[...,3][SKY]=0;gars=[]
    for gi,(g,Mk) in enumerate(zip(GAR.get(k,[]),polys)):
        Mk=ndimage.binary_dilation(Mk,iterations=2);gx=np.where(Mk.any(0))[0];gy=np.where(Mk.any(1))[0];bx0,bx1,by0,by1=gx.min(),gx.max()+1,gy.min(),gy.max()+1
        gim=full.copy();gim[...,3]=(gim[...,3]*Mk).astype(np.uint8);gim=gim[by0:by1,bx0:bx1]
        Image.fromarray(gim,'RGBA').save(SP+f'bc_camp{k}_g{gi}.webp',quality=90,method=6)
        gars.append(dict(x=int(bx0),y=int(by0),w=int(bx1-bx0),h=int(by1-by0),base=g['base']-y0,arch=[[p[0]-x0,p[1]-y0] for p in g['arch']]))
    Image.fromarray(base,'RGBA').save(SP+f'bc_camp{k}.webp',quality=88,method=6)
    Image.fromarray(base,'RGBA').save(f'/tmp/vcb{k}.png');Image.fromarray(full,'RGBA').save(f'/tmp/vcf{k}.png')
    OUT[k]=dict(w=X1-X0,h=Y1-Y0,g=gars,off=[x0,y0])
json.dump(OUT,open('camps.json','w'));print(json.dumps(OUT))
