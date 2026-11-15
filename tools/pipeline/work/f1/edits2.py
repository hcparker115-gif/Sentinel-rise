def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
ed('30_world.js',"function zTex(n){\n","function zTex(n){\n if(WRLD.zone===0){const m={meadow:'meadow',forest:'forest',path:'dirt',ruins:'moss',marsh:'leaf'}[n],im=m&&IMG['f1g:'+m];if(im&&im.ok)return im;}\n")
ed('30_world.js',"if(!TEXN.every(n=>ok(IMG['g:'+n])))return null;","if(!TEXN.every(n=>ok(IMG['g:'+n])))return null;\n if(WRLD.zone===0&&!F1T.every(n=>ok(IMG['f1g:'+n])))return null;")
ed('30_world.js',"  for(let b=0;b<5;b++){let v=o[b];if(b>0)v=clamp((v+n*.28-.5)*3.2+.5,0,1)*(v>.02?1:0);ww[b][j*N+i]=v;if(v>mx[b])mx[b]=v;}",
 "  if(Z0){const n2=vnoise(wx/15,wy/15,WRLD.seed+9)-.5,gv=f1Grove(wx,wy);o[1]=Math.max(o[1],smooth(.47,.6,gv)*.9*(1-o[4]),smooth(.56,.74,fbm(wx/420+3.3,wy/420+8.1,WRLD.seed+404))*.4);o[4]=o[4]>.02?clamp((o[4]+n2*.32-.5)*1.4+.5,0,1):0;}\n  for(let b=0;b<5;b++){let v=o[b];if(b>0)v=clamp((v+n*.28-.5)*(Z0&&b===1?1.6:3.2)+.5,0,1)*(v>.02?1:0);ww[b][j*N+i]=v;if(v>mx[b])mx[b]=v;}")
ed('30_world.js',"const N=64,cell=CH/N,ox=cx*CH,oy=cy*CH,","const Z0=WRLD.zone===0,N=64,cell=CH/N,ox=cx*CH,oy=cy*CH,")
ed('30_world.js',"""  x.drawImage(tc,0,0);
 }
""","""  x.drawImage(tc,0,0);
 }
 if(Z0)f1Ground(x,cx,cy,ww[4],N,tc,tx,pat);
""")
ed('30_world.js',"x.globalCompositeOperation='multiply';x.fillStyle=WRLD.zone===1?'#cfcbc2':'#e0d3b2';x.fillRect(0,0,CH,CH);\n x.globalCompositeOperation='soft-light';x.fillStyle='rgba(60,40,20,.35)';",
 "x.globalCompositeOperation='multiply';x.fillStyle=WRLD.zone===1?'#cfcbc2':Z0?'#f1ead6':'#e0d3b2';x.fillRect(0,0,CH,CH);\n x.globalCompositeOperation='soft-light';x.fillStyle=Z0?'rgba(60,40,20,.16)':'rgba(60,40,20,.35)';")
ed('30_world.js',"const PDENS=[.15,.5,.3,.32],PCELL=150;","""const PDENS=[.15,.5,.3,.32],PCELL=150;
/* Beaconward Fields: trees gather in groves with open meadow between them; paths and clearings stay open */
const F1_GROVE=[['f1_oak',3,1],['f1_pine',3.2,1],['f1_birch',2.2,1],['f1_apple',.5,.95],['f1_bush',1.5,.8],['f1_fern',1.1,.75],['f1_stump',.45,.75],['f1_log',.55,.8],['f1_roots',.45,.8],['f1_rock',.55,.72]];
const F1_MEADOW=[['f1_oak',1.1,1],['f1_birch',.9,1],['f1_apple',.8,.95],['f1_pine',.5,1],['f1_bush',2,.8],['f1_rock',1.1,.72],['f1_flowers',1.2,.7],['f1_tuft',.9,.8],['f1_stump',.35,.75],['f1_log',.3,.8],['z_fence',.9,.95],['z_wheat',1.1,1],['z_wagon',.22,.95],['z_crate',.3,.9],['z_lantern',.3,.95],['z_banner',.22,.95]];
const F1_TREE=new Set(['f1_oak','f1_pine','f1_birch','f1_apple']);
function f1Grove(x,y){const d=Math.hypot(x,y);return fbm(x/950+5.3,y/950+2.1,WRLD.seed+303)*smooth(300,900,d);}
function f1Pick(list,u){let tot=0;for(const o of list)tot+=o[1];let r=u*tot;for(const o of list){r-=o[1];if(r<=0)return o;}return list[0];}
/* ground detail baked into each chunk: leaf litter and shade under trees, grass tufts and flowers in the meadow */
function f1Ground(x,cx,cy,pw,N,tc,tx,pat){
 const ox=cx*CH,oy=cy*CH,s=WRLD.seed,c0=Math.floor(ox/PCELL)-2,c1=Math.floor((ox+CH)/PCELL)+2,r0=Math.floor(oy/PCELL)-2,r1=Math.floor((oy+CH)/PCELL)+2,trees=[];
 for(let i=c0;i<=c1;i++)for(let j=r0;j<=r1;j++){const p=cellProp(i,j);if(p&&F1_TREE.has(p.n))trees.push(p);}
 if(trees.length){
  tx.globalCompositeOperation='source-over';tx.clearRect(0,0,CH,CH);
  for(const p of trees){const R=(p.n==='f1_birch'?70:p.n==='f1_pine'?84:100)*p.sc,X=p.x-ox,Y=p.y-oy-6,g=tx.createRadialGradient(X,Y,R*.15,X,Y,R*1.15);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');tx.fillStyle=g;tx.beginPath();tx.ellipse(X,Y,R*1.15,R*.62,0,0,TAU);tx.fill();}
  tx.globalCompositeOperation='source-in';tx.fillStyle=pat('marsh');tx.fillRect(0,0,CH,CH);x.globalAlpha=.7;x.drawImage(tc,0,0);x.globalAlpha=1;
  for(const p of trees){const R=(p.n==='f1_birch'?46:p.n==='f1_pine'?58:70)*p.sc,X=p.x-ox+8,Y=p.y-oy,g=x.createRadialGradient(X,Y,2,X,Y,R*1.25);g.addColorStop(0,'rgba(18,34,10,.34)');g.addColorStop(1,'rgba(18,34,10,0)');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,R*1.25,R*.6,0,0,TAU);x.fill();}
 }
 // undergrowth: small tufts, flowers and ferns flat on the ground (never on the dirt paths)
 const K=['f1_tuft','f1_flowers','f1_fern','f1_tuft','f1_bush'],n=7+Math.floor(hash2(cx,cy,s+61)*6);
 for(let i=0;i<n;i++){const u=hash2(cx,cy,s+70+i*5),v=hash2(cx,cy,s+71+i*5),px=u*CH,py=v*CH,wx=ox+px,wy=oy+py;
  const pi=Math.min(N-1,Math.floor(v*N))*N+Math.min(N-1,Math.floor(u*N));if(pw[pi]>.15||inClearing(wx,wy)||Terrain.inMountain(wx,wy,30))continue;
  const gv=f1Grove(wx,wy),k=K[Math.floor(hash2(cx,cy,s+72+i*5)*(gv>.5?5:4))],im=PROP[k];if(!im)continue;
  const sc=(.3+hash2(cx,cy,s+73+i*5)*.2)*PS,w=im.width*sc,h=im.height*sc;x.save();x.translate(px,py);if(hash2(cx,cy,s+74+i*5)<.5)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore();}
}""")
ed('30_world.js',"""  const x=(cx+.15+hash2(cx,cy,s+2)*.7)*PCELL,y=(cy+.15+hash2(cx,cy,s+3)*.7)*PCELL,bi=biomeAt(x,y);
  if(""","""  const x=(cx+.15+hash2(cx,cy,s+2)*.7)*PCELL,y=(cy+.15+hash2(cx,cy,s+3)*.7)*PCELL,bi=biomeAt(x,y);
  if(WRLD.zone===0){const gv=f1Grove(x,y),pr=gv>.6?.66:gv>.5?.42:.13;
   if(hash2(cx,cy,s+4)<pr&&!inClearing(x,y)&&!Terrain.inMountain(x,y,40)&&biomeW(x,y)[4]<.3){const pk=f1Pick(gv>.5?F1_GROVE:F1_MEADOW,hash2(cx,cy,s+5));v={x,y,n:pk[0],sc:pk[2]*(.86+hash2(cx,cy,s+6)*.28),fl:hash2(cx,cy,s+7)<.5};}}
  else if(""")
ed('31_terrain.js',"const SOLID={","const SOLID={f1_oak:18,f1_pine:15,f1_birch:12,f1_apple:14,f1_rock:24,f1_log:20,f1_stump:17,f1_roots:12,")
ed('50_draw.js',"const SWAY=new Set(['z_wheat',","const SWAY=new Set(['f1_oak','f1_birch','f1_apple','f1_pine','f1_bush','f1_fern','f1_flowers','z_wheat',")
ed('50_draw.js',""" const tall=im.height>150;
 shadow(c,pr.x+(tall?10:0),pr.y+2,w*(tall?.3:.4),Math.max(5,h*.055),tall?.3:.28);""",""" const tall=im.height>150;
 if(pr.n.charCodeAt(0)===102&&pr.n[1]==='1'){const S=softShadow(),tr=F1_TREE.has(pr.n);
  if(tr){c.globalAlpha=.42;c.drawImage(S,pr.x-w*.46+w*.08,pr.y-h*.06,w*.92,h*.2);}
  c.globalAlpha=tr?.62:.45;c.drawImage(S,pr.x-w*(tr?.22:.42),pr.y-h*(tr?.035:.08),w*(tr?.44:.84),h*(tr?.08:.18));c.globalAlpha=1;}
 else shadow(c,pr.x+(tall?10:0),pr.y+2,w*(tall?.3:.4),Math.max(5,h*.055),tall?.3:.28);""")
ed('50_draw.js',"function drawProp(c,pr){","let _soft=null;function softShadow(){if(_soft)return _soft;const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(64,32,2,64,32,64);g.addColorStop(0,'rgba(10,18,6,.85)');g.addColorStop(.55,'rgba(10,18,6,.42)');g.addColorStop(1,'rgba(10,18,6,0)');x.setTransform(1,0,0,.5,0,16);x.fillStyle=g;x.fillRect(0,-32,128,128);return _soft=c;}\nfunction drawProp(c,pr){")
print('ok')
