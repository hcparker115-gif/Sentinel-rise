import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
SP='/home/claude/game/assets/sp/';W='/home/claude/game/assets/w/'
R={n:Image.open(SP+'scr_'+n+'.webp').convert('RGBA') for n in ['island','bridge','splitoak','rootpocket','pine','townhouse','lavaarc','clockplaza','glassnode','synapse','ringseg','stair']}
pav=Image.open(W+'scg_paving.jpg').convert('RGB');ston=Image.open(W+'scg_stone.jpg').convert('RGB')
def tile(t,w,h):
    o=Image.new('RGB',(w,h))
    for x in range(0,w,t.width):
        for y in range(0,h,t.height):o.paste(t,(x,y))
    return o
def yard(Wc,Hc,cx,cy,rx,ry,rng):
    base=Image.new('RGBA',(Wc,Hc),(0,0,0,0))
    m=Image.new('L',(Wc,Hc),0);d=ImageDraw.Draw(m)
    # ragged ellipse
    pts=[];N=48
    for i in range(N):
        a=i/N*2*math.pi;k=1+.08*math.sin(a*5+rng)+.05*math.sin(a*11+rng*2);pts.append((cx+math.cos(a)*rx*k,cy+math.sin(a)*ry*k))
    d.polygon(pts,fill=255);m=m.filter(ImageFilter.GaussianBlur(10))
    t=Image.blend(tile(pav,Wc,Hc),tile(ston,Wc,Hc).transpose(Image.FLIP_LEFT_RIGHT),.35)
    base.paste(t,(0,0),m)
    o=ImageDraw.Draw(base,'RGBA')
    # inlaid gold memory ring and seams
    for k,al in [(.55,150),(.38,90)]:o.ellipse((cx-rx*k,cy-ry*k,cx+rx*k,cy+ry*k),outline=(236,196,110,al),width=3)
    for i in range(8):
        a=i/8*2*math.pi+.2;o.line((cx+math.cos(a)*rx*.38,cy+math.sin(a)*ry*.38,cx+math.cos(a)*rx*.55,cy+math.sin(a)*ry*.55),fill=(236,196,110,120),width=2)
    # hive veins creeping in
    r=np.random.default_rng(int(rng*1000))
    for v in range(7):
        a=r.random()*2*math.pi;x,y=cx+math.cos(a)*rx*.95,cy+math.sin(a)*ry*.95;ang=a+math.pi
        for s in range(14):
            nx=x+math.cos(ang)*14;ny=y+math.sin(ang)*9;o.line((x,y,nx,ny),fill=(120,50,170,170),width=max(1,5-s//3));o.line((x,y,nx,ny),fill=(200,120,255,60),width=1);x,y=nx,ny;ang+=r.normal(0,.4)
    # cyan cracks
    for v in range(5):
        x,y=cx+r.normal(0,rx*.4),cy+r.normal(0,ry*.4);ang=r.random()*6.28
        for s in range(6):
            nx=x+math.cos(ang)*12;ny=y+math.sin(ang)*8;o.line((x,y,nx,ny),fill=(150,235,245,150),width=2);x,y=nx,ny;ang+=r.normal(0,.6)
    return base
# camp: name, size, yard centre/radii, props [(relic, cx, base, scale, flip)], garrisons [(relic,cx,base,scale,flip,name)]
CAMPS={
 19:dict(nm='Collision Nest',sz=(760,380),y=(380,240,300,120),pr=[('townhouse',380,150,1.15,0),('splitoak',150,170,1.0,0),('rootpocket',610,150,1.0,1),('pine',70,280,.9,0),('glassnode',650,330,.8,1)],g=[]),
 20:dict(nm='Harvester Dock',sz=(780,380),y=(390,245,310,118),pr=[('bridge',390,135,1.35,0),('stair',650,200,.95,1),('glassnode',120,210,.85,0),('glassnode',700,330,.7,1)],g=[('ringseg',140,330,.75,0,'Beacon ring post')]),
 21:dict(nm='Screaming Archive',sz=(780,380),y=(390,240,310,120),pr=[('stair',150,170,1.0,0),('townhouse',470,140,1.1,1),('glassnode',690,230,.85,1),('glassnode',90,320,.7,0)],g=[('glassnode',640,345,.75,1,'Resonating vault')]),
 22:dict(nm='Synapse Garden',sz=(760,380),y=(380,245,300,118),pr=[('splitoak',140,170,1.0,0),('pine',640,180,.95,1),('rootpocket',380,140,1.05,0),('glassnode',90,330,.65,0)],g=[('synapse',600,330,.8,1,'Synapse growth'),('synapse',210,330,.7,0,'Synapse growth')]),
 23:dict(nm='Titan Cradle',sz=(820,400),y=(410,260,330,125),pr=[('ringseg',200,160,1.3,0),('lavaarc',600,165,1.2,1),('townhouse',410,120,1.0,0),('synapse',80,300,.75,0),('pine',740,300,.8,1)],g=[('synapse',660,370,.8,1,'Brood growth'),('synapse',170,370,.7,0,'Brood growth')]),
 24:dict(nm='Chorus Threshold',sz=(820,400),y=(410,255,330,125),pr=[('clockplaza',410,200,1.45,0),('ringseg',110,180,1.0,0),('townhouse',720,170,.95,1),('glassnode',90,330,.7,0)],g=[('glassnode',720,360,.8,1,'Chorus pane'),('glassnode',250,360,.6,0,'Chorus pane')])}
out={}
for k,C in CAMPS.items():
    Wc,Hc=C['sz'];Hc+=90;cx,cy,rx,ry=C['y'];cy+=90;C['pr']=[(n,px,b+90,sc,fl) for n,px,b,sc,fl in C['pr']];C['g']=[(n,px,b+90,sc,fl,nm) for n,px,b,sc,fl,nm in C['g']];im=yard(Wc,Hc,cx,cy,rx,ry,k*.37);occ=[];sol=[]
    for (n,px,base,sc,fl) in sorted(C['pr'],key=lambda p:p[2]):
        a=R[n];a=a.resize((round(a.width*sc),round(a.height*sc)),Image.LANCZOS)
        if fl:a=a.transpose(Image.FLIP_LEFT_RIGHT)
        x0=int(px-a.width/2);y0=int(base-a.height);im.alpha_composite(a,(max(0,x0),max(0,y0)) if x0>=0 and y0>=0 else (0,0)) if False else None
        # paste with clipping
        cl=Image.new('RGBA',(Wc,Hc),(0,0,0,0));cl.paste(a,(x0,y0),a);im.alpha_composite(cl)
        occ.append([max(0,x0),max(0,y0),min(Wc,x0+a.width),min(Hc,base),base-6])
        w=a.width;nc=max(1,round(w/90))
        for i in range(nc):sol.append([round(x0+w*(i+.5)/nc),round(base-14*sc),round(min(48,w/nc*.42))])
    G=[]
    for i,(n,px,base,sc,fl,nm) in enumerate(C['g']):
        a=R[n];a=a.resize((round(a.width*sc),round(a.height*sc)),Image.LANCZOS)
        if fl:a=a.transpose(Image.FLIP_LEFT_RIGHT)
        a.save(SP+f'bc_camp{k}_g{i}.webp',quality=88,method=6)
        x0=int(px-a.width/2);y0=int(base-a.height);G.append({'x':x0,'y':y0,'w':a.width,'h':a.height,'base':base,'arch':[[px,y0+int(a.height*.3)]],'nm':nm})
    im.save(SP+f'bc_camp{k}.webp',quality=86,method=6)
    # spots around the yard
    sp=[[round(cx+math.cos(a)*rx*.55),round(cy+math.sin(a)*ry*.55)] for a in np.linspace(0,2*math.pi,11,endpoint=False)]
    out[k]={'w':Wc,'h':Hc,'g':G,'yard':[cx,cy],'occ':occ,'solid':sol,'spots':sp}
    prev=Image.new('RGBA',(Wc,Hc),(60,66,80,255));prev.alpha_composite(im)
    for g,(n,px,base,sc,fl,nm) in zip(G,C['g']):prev.alpha_composite(Image.open(SP+f'bc_camp{k}_g{G.index(g)}.webp').convert('RGBA'),(g['x'],g['y']))
    prev.convert('RGB').save(f'/tmp/camp{k}.png')
json.dump(out,open('camps.json','w'))
S=Image.new('RGB',(2*830,3*500))
for i,k in enumerate(CAMPS):S.paste(Image.open(f'/tmp/camp{k}.png'),((i%2)*830,(i//2)*500))
S.save('/tmp/camps.png')
