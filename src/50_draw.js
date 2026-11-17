/* ============================ drawing ============================ */
function shadow(c,x,y,rx,ry,a){c.fillStyle=`rgba(0,0,0,${a||.35})`;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
/* ---- 2.5D helpers: depth scale (lower on screen = closer), baked silhouettes for cast shadows ---- */
function dscale(y){if(typeof R3D!=='undefined'&&R3D.pass)return 1;const cy=G.cam.y+H/2/Z;return 1+clamp((y-cy)/(H/Z),-.6,.6)*.16;}
const SIL={};
function silhouette(name){
 let s=SIL[name];if(s)return s;const im=spr(name);if(!ok(im))return null;
 const k=96/im.naturalHeight,w=Math.max(2,Math.round(im.naturalWidth*k)),h=96;
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 x.drawImage(im,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle='#000';x.fillRect(0,0,w,h);
 return SIL[name]=c;
}
function castShadow(c,name,x,y,dh,flip,a){
 const sil=silhouette(name);if(!sil)return;
 const w=sil.width/sil.height*dh;
 c.save();c.translate(x,y);c.transform(1,0,flip?.9:-.9,.26,0,0);c.globalAlpha=a||.3;c.scale(flip?-1:1,1);
 c.drawImage(sil,-w/2,-dh,w,dh);c.restore();
}
/* ---- perf: baked glow + hit-flash overlays (canvas filter and shadowBlur per sprite are the slowest canvas paths) ---- */
const GLC={},FLC={},GH=128;
function glowSil(name,col,gb){const key=name+'|'+col+'|'+gb;let g=GLC[key];if(g)return g;const im=spr(name);if(!ok(im))return null;
 const k=GH/im.naturalHeight,w=Math.max(2,Math.round(im.naturalWidth*k)),pad=Math.ceil(gb*1.6)+2;
 const t=document.createElement('canvas');t.width=w;t.height=GH;const tx=t.getContext('2d');tx.drawImage(im,0,0,w,GH);tx.globalCompositeOperation='source-in';tx.fillStyle=col;tx.fillRect(0,0,w,GH);
 const c=document.createElement('canvas');c.width=w+pad*2;c.height=GH+pad*2;const x=c.getContext('2d');x.filter=`blur(${Math.max(2,gb*.55)}px)`;x.drawImage(t,pad,pad);x.drawImage(t,pad,pad);x.filter='none';
 g={c,pad};const n=Object.keys(GLC).length;if(n>400)for(const kk in GLC){delete GLC[kk];break;}return GLC[key]=g;}
function flashSil(name){let f=FLC[name];if(f)return f;const im=spr(name);if(!ok(im))return null;const k=GH/im.naturalHeight,w=Math.max(2,Math.round(im.naturalWidth*k));
 const c=document.createElement('canvas');c.width=w;c.height=GH;const x=c.getContext('2d');x.drawImage(im,0,0,w,GH);x.globalCompositeOperation='source-atop';x.fillStyle='#fff6e8';x.fillRect(0,0,w,GH);return FLC[name]=c;}
const DOTC={};
function glowDot(col,r,core){const key=col+'|'+r+'|'+(core||'');let d=DOTC[key];if(d)return d;const pad=Math.ceil(r*1.6)+6,S=(r+pad)*2,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
 const g=x.createRadialGradient(S/2,S/2,r*.4,S/2,S/2,S/2);g.addColorStop(0,col);g.addColorStop(.45,col+'88');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,S,S);
 if(core){x.fillStyle=core;x.beginPath();x.arc(S/2,S/2,r,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(S/2-1,S/2-1,r*.4,0,TAU);x.fill();}return DOTC[key]=c;}
function orbSpr(col,big){const key='o'+col+(big?1:0);let d=DOTC[key];if(d)return d;const c=document.createElement('canvas');c.width=c.height=36;const x=c.getContext('2d');
 const g=x.createRadialGradient(18,18,2,18,18,18);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,36,36);
 const a=big?9:5,b=big?6:4;x.fillStyle=col;x.beginPath();x.moveTo(18,18-a);x.lineTo(18+b,18);x.lineTo(18,18+a);x.lineTo(18-b,18);x.closePath();x.fill();x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.moveTo(18,18-a*.6);x.lineTo(18+b*.4,18);x.lineTo(18,18);x.closePath();x.fill();return DOTC[key]=c;}
function drawSpr(c,name,x,y,dh,flip,o){
 const im=spr(name);if(!ok(im))return false;o=o||{};
 const w=im.naturalWidth/im.naturalHeight*dh;
 c.save();c.translate(x,y);if(o.tilt)c.rotate(o.tilt);
 if(o.lean)c.transform(1,0,o.lean,1,0,0);
 c.scale((flip?-1:1)*(o.sx||1),o.sy||1);
 if(o.alpha!==undefined)c.globalAlpha=o.alpha;
 const ly=-dh-(o.lift||0);
 if(o.glow){const g=glowSil(name,o.glow,o.gb||14);if(g){const k=dh/GH,pp=g.pad*k;c.drawImage(g.c,-w/2-pp,ly-pp,w+pp*2,dh+pp*2);}}
 c.drawImage(im,-w/2,ly,w,dh);
 if(o.flash){const f=flashSil(name);if(f){const a0=c.globalAlpha;c.globalAlpha=a0*.42;c.drawImage(f,-w/2,ly,w,dh);c.globalAlpha=a0;}}
 c.restore();return true;
}
/* walk cycle: bob, footfall squash/stretch, side-to-side sway, lean into the direction of travel */
function walkPose(k,mv,vx,dh,amp){
 amp=amp||1;
 if(!mv){const b=Math.sin(G.clk*2+k);return {lift:b*dh*.006,tilt:0,sy:1+b*.01,sx:1-b*.005,lean:0};}
 const s=Math.sin(k),a=Math.abs(s);
 return {lift:a*dh*.05*amp,tilt:s*.055*amp,sy:1+(a-.5)*.07*amp,sx:1-(a-.5)*.045*amp,lean:clamp(vx/240,-1,1)*.1};
}
/* Movement Bible M01-M05: body mechanics only (cadence = 1/stride length, bob amplitude); never touches speed or collision */
const MPROF={M1:{cad:1,amp:1},M2:{cad:1.14,amp:.85},M3:{cad:.97,amp:.8},M4:{cad:.82,amp:1.3},M5:{cad:1.3,amp:.8}};
const MBY={Aldric:'M1',Solenne:'M1',Corvin:'M1',Caelen:'M1',Aurelian:'M1','Ser Orrin':'M1',Maerith:'M1',Ilyra:'M2',Sera:'M2',Thessaly:'M2',Vex:'M2',Sylra:'M3',Vaelor:'M3',Lunara:'M3',Gorrak:'M4',Brakka:'M4',Dorin:'M5'};
function moveProf(h){return MPROF[MBY[h&&h.name]||'M1'];}
function drawWards(c,p){
 const X=G.S&&G.S.efx;if(!X||(!X.aura&&!X.deflect&&!(G.shield>0)))return;const t=G.clk;
 if(X.aura){const R=110+18*X.aura;c.save();c.strokeStyle='rgba(255,217,138,.28)';c.lineWidth=2;c.setLineDash([6,10]);c.lineDashOffset=-t*14;c.beginPath();c.ellipse(p.x,p.y,R,R*.7,0,0,TAU);c.stroke();c.restore();}
 if(X.deflect){c.save();c.strokeStyle='rgba(191,228,255,'+(.15+.4*clamp((G.defl||0)/(2+X.deflect),0,1))+')';c.lineWidth=2;c.beginPath();c.ellipse(p.x,p.y-10,95,70,0,0,TAU);c.stroke();c.restore();}
 if(G.shield>0){c.save();c.strokeStyle='rgba(154,200,255,.7)';c.lineWidth=2.5;c.beginPath();c.ellipse(p.x,p.y-24,26,38,0,0,TAU);c.stroke();c.restore();}
}
function drawHero(c,p,hh){
 const h=hh||G.hero,sp=Math.hypot(p.vx||0,p.vy||0),mv=sp>5;
 if(FRAMESETS[h.id]&&Frames.draw(c,p,h))return;
 if(h.rig&&RIG[h.rig]&&!window.__norig){const ds0=dscale(p.y),dh0=h.h*ds0;shadow(c,p.x,p.y,dh0*.17,dh0*.05,.4);const bl=p.inv>0&&!p.down&&Math.floor(G.clk*30)%2===0;RIG[h.rig](c,p,h,p.x,p.y,dh0,bl?.55:1);return;}
 const view=h.single?h.v.f:h.v[p.dir];
 const flip=(h.single||p.dir==='s')?(p.face!==h.sf):false;
 const ds=dscale(p.y),dh=h.h*ds;
 shadow(c,p.x,p.y,dh*.17,dh*.05,.4);
 castShadow(c,view,p.x,p.y,dh,flip,.26);
 const mp=moveProf(h),wp=walkPose(p.walk||0,mv,p.vx,dh,mp.amp);
 if(p.atkT>0){ // attack overlay (light template): anticipation 0-20%, release 20-30%, follow-through, recovery
  const u=1-p.atkT/(p.atkD||.25),ax=Math.cos(p.atkA||0),k=u<.2?-.5*(u/.2):u<.3?(-.5+1.9*((u-.2)/.1)):1.4*(1-(u-.3)/.7);
  wp.lean+=ax*k*.07*(h.single?1:1);wp.sy*=1-Math.max(0,k)*.02;wp.sx*=1+Math.max(0,k)*.025;}
 if(p.pv>0){wp.sx*=.9+.1*(1-p.pv/.12);}
 const blink=p.inv>0&&Math.floor(G.clk*30)%2===0;
 if(!drawSpr(c,view,p.x,p.y,dh,flip,{lift:wp.lift,tilt:wp.tilt,lean:wp.lean,sx:wp.sx,sy:wp.sy,glow:h.glow,gb:12,alpha:blink?.55:1})){c.fillStyle='#7aa';c.fillRect(p.x-8,p.y-40,16,40);}
}
function drawEnemy(c,e){
 if(e.def.struct){BCamps.drawStruct(c,e);return;}
 const d=e.def,t=G.clk+e.ph,mv=Math.abs(e.vx)+Math.abs(e.vy)>4&&!e.dormant;
 const ds=dscale(e.y),eh=e.h*ds;
 shadow(c,e.x,e.y,e.r*1.15,e.r*.4,.34);
 const lo=LowFx.on();
 if(!lo&&(!G.lod||d.elite||d.boss||e.alpha))castShadow(c,d.spr,e.x,e.y,eh,e.face!==d.nf,.22);
 const fast=d.speed>100?15:10;
 let ox=0;
 const wp=lo?{lift:0,tilt:0,sy:1,sx:1,lean:0}:e.dormant?{lift:Math.sin(t*1.5)*1,tilt:0,sy:1,sx:1,lean:0}:walkPose(t*fast,mv,e.vx,eh,e.alpha?.8:1);
 if(e.chS===1)ox=Math.sin(G.clk*70)*2.5;
 const flip=e.face!==d.nf;
 const glow=lo?null:e.burn?'#ff8a3a':e.psn?'#6aff5a':e.stun>0?'#ffd35a':d.boss?d.col:d.elite?d.col:e.alpha?'#ff4a2a':null;
 if(!d.seen0){d.seen0=1;Codex.see(d.id);}
 if(d.wf&&Wilds.draw(c,e,eh)){}else if(d.efr&&(d.ai==='bulwark'?Bulwark.draw(c,e,eh):Hollow.draw(c,e,eh))){}else if(!drawSpr(c,d.spr,e.x+ox,e.y,eh,flip,{lift:wp.lift,tilt:wp.tilt,lean:wp.lean,sx:wp.sx,sy:wp.sy,flash:e.flash>0,glow,gb:d.boss?20:12,alpha:e.dormant?.92:1})){c.fillStyle=d.col;c.fillRect(e.x-6,e.y-eh,12,eh);}
 if(e.burn&&!lo)drawFlame(c,e.x,e.y-eh*.55,.55,'rgba(255,110,40,.5)',e.ph);
 if(e.stun>0){c.fillStyle='#ffe58a';c.font='bold 11px serif';c.textAlign='center';c.fillText('✦ ✦',e.x,e.y-eh-6);}
 if(e.chS===1){c.strokeStyle='rgba(255,70,50,.8)';c.lineWidth=3;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+e.cdx*160,e.y+e.cdy*160);c.stroke();}
 if(e.slow>0){c.strokeStyle='rgba(140,220,255,.7)';c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y,e.r,e.r*.4,0,0,TAU);c.stroke();}
 if((d.elite||d.boss||e.alpha||d.tank)&&e.hp<e.maxhp&&!e.dormant){const w=Math.max(30,e.r*2);c.fillStyle='#000a';c.fillRect(e.x-w/2,e.y-eh-10,w,4);c.fillStyle=d.boss?'#e0503f':e.alpha?'#d04a8a':'#e0903f';c.fillRect(e.x-w/2,e.y-eh-10,w*e.hp/e.maxhp,4);}
 if(e.dormant&&(e.camp||e.dg)){c.fillStyle='rgba(200,200,230,.65)';c.font='bold 10px Georgia,serif';c.textAlign='center';c.fillText('z',e.x+8,e.y-eh-3+Math.sin(t*2)*2);}
}
const SWAY=new Set(['hw_crownoak','hw_beech','hw_hornbeam','hw_birch','hw_younghorn','hw_hazel','hw_tallcanopy','hw_fern','hw_sapling','hw_grass','hw_bramble','v_hard','v_pine','v_reed','v_fern','v_sap','f1_oak','f1_birch','f1_apple','f1_pine','f1_bush','f1_fern','f1_flowers','z_wheat','z_oak','z_birch','z_banner','p_oak','p_oak2','p_dark','p_autumn','p_pine','p_pine2','p_bush','p_fern','p_thorn','p_dead']);
function occFade(x,y,w,h){ // fade large foreground objects while a hero is behind them (Z00.6 / MV occlusion)
 if(!G||!G.p||h<70)return 1;const p=G.p;
 if(p.y<y-6&&p.y>y-h*.9&&Math.abs(p.x-x)<w*.42){return .38;}return 1;
}
let _soft=null;function softShadow(){if(_soft)return _soft;const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(64,32,2,64,32,64);g.addColorStop(0,'rgba(10,18,6,.85)');g.addColorStop(.55,'rgba(10,18,6,.42)');g.addColorStop(1,'rgba(10,18,6,0)');x.setTransform(1,0,0,.5,0,16);x.fillStyle=g;x.fillRect(0,-32,128,128);return _soft=c;}
function drawProp(c,pr){
 const O=pr.ov!==undefined?Oaks.img(pr):null,im=O?O.im:PROP[pr.n];if(!im)return;const ok=O?O.o.k:(im.k||1),ax=O?im.ax:(im.ax||.5);
 const ds=dscale(pr.y),w=im.width*pr.sc*PS*ds*ok,h=im.height*pr.sc*PS*ds*ok;
 const tall=im.height>150;
 if((pr.n.charCodeAt(0)===102&&pr.n[1]==='1')||(pr.n[0]==='v'&&pr.n[1]==='_')){const S=softShadow(),tr=F1_TREE.has(pr.n);
  if(tr){c.globalAlpha=.42;c.drawImage(S,pr.x-w*.46+w*.08,pr.y-h*.06,w*.92,h*.2);}
  c.globalAlpha=tr?.62:.45;c.drawImage(S,pr.x-w*(tr?.22:.42),pr.y-h*(tr?.035:.08),w*(tr?.44:.84),h*(tr?.08:.18));c.globalAlpha=1;}
 else shadow(c,pr.x+(tall?10:0),pr.y+2,w*(tall?.3:.4),Math.max(5,h*.055),tall?.3:.28);
 c.save();c.translate(pr.x,pr.y+4);c.globalAlpha=occFade(pr.x,pr.y,w,h);
 if(SWAY.has(pr.n))c.transform(1,0,Math.sin(G.clk*1.1+pr.x*.01)*.012,1,0,0);
 if(pr.fl)c.scale(-1,1);
 c.drawImage(im,-w*ax,-h,w,h);
 c.restore();
}
function drawFlame(c,x,y,s,col,ph){
 const k=G.clk*9+ph,f=1+Math.sin(k)*.12+Math.sin(k*2.3)*.07;
 c.save();c.globalCompositeOperation='lighter';
 const g=c.createRadialGradient(x,y,1,x,y,26*s*f);g.addColorStop(0,'rgba(255,230,160,.95)');g.addColorStop(.35,col||'rgba(255,150,50,.6)');g.addColorStop(1,'rgba(255,90,20,0)');
 c.fillStyle=g;c.beginPath();c.ellipse(x,y-6*s,13*s*f,24*s*f,0,0,TAU);c.fill();c.restore();
}
function drawAnchor(c,x,y,r,state,prog,life){
 // state: 0 dormant, 1 available (charging when prog>0). Sprite from the Z01 sheet; ring = real interaction zone
 const im=PROP.z_anchor,t=G.clk,pul=.5+.5*Math.sin(t*2.2);
 if(state){
  const g=c.createRadialGradient(x,y,6,x,y,r*1.5);g.addColorStop(0,'rgba(110,207,255,'+(.22+.14*pul+prog*.2)+')');g.addColorStop(1,'rgba(60,120,220,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r*1.5,r*1.05,0,0,TAU);c.fill();
  c.strokeStyle='rgba(150,215,255,'+(.75+.25*pul)+')';c.lineWidth=3;c.beginPath();c.ellipse(x,y,r,r*.7,0,0,TAU);c.stroke();
  c.strokeStyle='rgba(220,240,255,.5)';c.setLineDash([10,12]);c.lineDashOffset=-t*30;c.beginPath();c.ellipse(x,y,r*.72,r*.5,0,0,TAU);c.stroke();c.setLineDash([]);
 }else{
  c.strokeStyle='rgba(150,170,190,.35)';c.lineWidth=2;c.setLineDash([4,10]);c.beginPath();c.ellipse(x,y,r,r*.7,0,0,TAU);c.stroke();c.setLineDash([]);
 }
 const WS=typeof BSPR!=='undefined'&&BSPR[state?'way':'way0'];
 if(WS){const h=r*1.55,w=h*WS.width/WS.height;shadow(c,x,y+4,w*.42,h*.07,.3);c.drawImage(WS,x-w/2,y-h*.9,w,h);if(state){c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(x,y-h*.52,2,x,y-h*.52,30+prog*30+8*pul);gg.addColorStop(0,'rgba(210,170,255,'+(.4+prog*.4)+')');gg.addColorStop(1,'rgba(160,110,255,0)');c.fillStyle=gg;c.fillRect(x-80,y-h-30,160,h+40);c.restore();}}
 else if(im){const sc=(r*2.1)/im.width,w=im.width*sc,h=im.height*sc;shadow(c,x,y+4,w*.42,h*.07,.3);c.save();c.drawImage(state?im:greyed(im,'grayscale(.75) brightness(.68)'),x-w*.5,y-h*.755,w,h);c.restore();
  if(state){const cx=x,cy=y-h*.755+h*.34;c.save();c.globalCompositeOperation='lighter';const gg=c.createRadialGradient(cx,cy,2,cx,cy,34+prog*30+8*pul);gg.addColorStop(0,'rgba(170,225,255,'+(.5+prog*.4)+')');gg.addColorStop(1,'rgba(80,150,255,0)');c.fillStyle=gg;c.fillRect(cx-70,cy-70,140,140);c.restore();}}
 if(prog>0){c.strokeStyle='#ffe58a';c.lineWidth=6;c.beginPath();c.ellipse(x,y,r+8,r*.7+6,0,-Math.PI/2,-Math.PI/2+TAU*prog);c.stroke();}
}
function drawPortal(c,pt){
 const a=clamp(pt.life/15,0,1);c.save();c.globalAlpha=a;drawAnchor(c,pt.x,pt.y,pt.r,1,pt.prog,pt.life);c.restore();
 if(G.recallT>0&&G.p&&Math.hypot(G.p.x-pt.x,(G.p.y-pt.y)*1.4)<pt.r+20){ // recall beam lifts the hero out
  const u=1-G.recallT/.9,px=G.p.x,py=G.p.y;c.save();c.globalCompositeOperation='lighter';const bg=c.createLinearGradient(0,py-260,0,py+10);bg.addColorStop(0,'rgba(150,215,255,0)');bg.addColorStop(.7,'rgba(150,215,255,'+(.55*Math.sin(u*Math.PI))+')');bg.addColorStop(1,'rgba(220,240,255,'+(.8*Math.sin(u*Math.PI))+')');c.fillStyle=bg;c.fillRect(px-26,py-260,52,270);c.restore();}
}
function drawRing(c,x,y,r,col,prog,label,flip){
 c.save();c.strokeStyle=col;c.beginPath();c.ellipse(x,y,r,r*.42,0,0,TAU);c.globalAlpha=.22;c.lineWidth=12;c.stroke();c.globalAlpha=1;c.lineWidth=3;c.stroke();
 c.setLineDash([8,10]);c.lineDashOffset=-G.clk*24;c.globalAlpha=.55;c.beginPath();c.ellipse(x,y,r*.7,r*.3,0,0,TAU);c.stroke();c.setLineDash([]);c.globalAlpha=1;
 if(prog>0){c.strokeStyle='#ffe58a';c.lineWidth=6;c.beginPath();c.ellipse(x,y,r+7,r*.42+4,0,-Math.PI/2,-Math.PI/2+TAU*prog);c.stroke();}
 c.shadowBlur=0;
 if(label){c.fillStyle=col;c.font='bold 12px Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000b';c.strokeText(label,x,y+r*.42+18);c.fillText(label,x,y+r*.42+18);}
 c.restore();
}
function drawEntrance(c,en){
 const def=DUNGEONS[en.type],x=en.x,y=en.y,t=G.clk,col=en.cleared?'#6a6a6a':def.torch,dim=en.cleared?.55:1;
 c.save();c.globalAlpha=dim;shadow(c,x,y+6,110,18,.4);
 const dgs=(typeof BDelve!=='undefined'&&BDelve.entrSpr(en.type))||(typeof DGSPR!=='undefined'&&DGSPR[en.type])||(typeof BSPR!=='undefined'&&BSPR[{warren:'warren',grove:'grove',gate:'gate'}[en.type]]);
 if(dgs){const w=270,h=w*dgs.height/dgs.width;c.drawImage(en.cleared?greyed(dgs,'grayscale(.75)'):dgs,x-w/2,y-h*.86,w,h);}
 else{
 const poly=(pts,f,st)=>{c.beginPath();pts.forEach((q,i)=>i?c.lineTo(x+q[0],y+q[1]):c.moveTo(x+q[0],y+q[1]));c.closePath();if(f){c.fillStyle=f;c.fill();}if(st){c.strokeStyle=st;c.lineWidth=2;c.stroke();}};
 if(en.type==='grove'&&PROP.z_sanctum){const im=PROP.z_sanctum,sc=.95,w=im.width*sc,h=im.height*sc;c.drawImage(im,x-w/2,y-h*.94+10,w,h);}
 else if(en.type==='grove'){ // elven arch split by roots
  poly([[-70,0],[-70,-110],[-40,-165],[0,-185],[40,-165],[70,-110],[70,0],[40,0],[40,-100],[0,-140],[-40,-100],[-40,0]],'#8d9690','#d8c27a');
  c.fillStyle='#04100a';c.beginPath();c.moveTo(x-40,y);c.lineTo(x-40,y-100);c.quadraticCurveTo(x,y-150,x+40,y-100);c.lineTo(x+40,y);c.fill();
  c.strokeStyle='#4a3420';c.lineCap='round';for(const [sx,w] of [[-1,14],[1,12]]){c.lineWidth=w;c.beginPath();c.moveTo(x+sx*96,y+4);c.bezierCurveTo(x+sx*60,y-40,x+sx*80,y-100,x+sx*30,y-160);c.stroke();c.lineWidth=w*.6;c.beginPath();c.moveTo(x+sx*70,y+6);c.bezierCurveTo(x+sx*40,y-20,x+sx*50,y-60,x+sx*40,y-100);c.stroke();}
  c.fillStyle='#d8c27a';c.beginPath();c.moveTo(x,y-176);c.lineTo(x+5,y-166);c.lineTo(x,y-156);c.lineTo(x-5,y-166);c.fill();
 }else if(en.type==='warren'){ // barricaded tunnel under a collapsed wall
  poly([[-120,0],[-120,-60],[-90,-70],[-70,-100],[-30,-95],[10,-110],[50,-92],[100,-100],[120,-60],[120,0]],'#6f6a60','#3c382f');
  for(let i=-5;i<5;i++){c.fillStyle=i%2?'#7d786b':'#5d584e';c.fillRect(x+i*24,y-40-((i*7)&15),22,14);}
  c.fillStyle='#0a0603';c.beginPath();c.moveTo(x-42,y);c.lineTo(x-42,y-52);c.quadraticCurveTo(x,y-86,x+42,y-52);c.lineTo(x+42,y);c.fill();
  c.strokeStyle='#5a3d22';c.lineWidth=7;for(const k of [-30,-10,10,30]){c.beginPath();c.moveTo(x+k,y+2);c.lineTo(x+k+(k>0?-8:8),y-62);c.stroke();}
  c.lineWidth=5;c.beginPath();c.moveTo(x-46,y-20);c.lineTo(x+46,y-34);c.moveTo(x-46,y-42);c.lineTo(x+46,y-24);c.stroke();
  c.strokeStyle='#8a7a5a';c.lineWidth=2;c.beginPath();c.moveTo(x+70,y-6);c.lineTo(x+96,y-26);c.moveTo(x+88,y-8);c.lineTo(x+104,y-4);c.stroke();
 }else if(en.type==='crypt'&&PROP.z_breach){const im=PROP.z_breach,sc=.8,w=im.width*sc,h=im.height*sc;c.drawImage(im,x-w/2,y-h*.94+10,w,h);
 }else if(en.type==='foundry'&&PROP.z_crucible){const im=PROP.z_crucible,sc=.9,w=im.width*sc,h=im.height*sc;c.drawImage(im,x-w/2,y-h*.92+8,w,h);
 }else if(en.type==='crypt'){ // collapsed Concord archway with violet intrusion
  poly([[-90,0],[-90,-120],[-60,-150],[-20,-160],[-10,-130],[10,-170],[50,-150],[90,-110],[90,0],[46,0],[46,-95],[0,-125],[-46,-95],[-46,0]],'#7a7f8a','#4a4e58');
  c.fillStyle='#0b0814';c.beginPath();c.moveTo(x-46,y);c.lineTo(x-46,y-95);c.quadraticCurveTo(x,y-140,x+46,y-95);c.lineTo(x+46,y);c.fill();
  c.lineCap='round';for(const [col,lw,al] of [['#9a80ff',11,.25],['#8a5cff',4,1]]){c.strokeStyle=col;c.lineWidth=lw;c.globalAlpha=al;for(let i=0;i<5;i++){const sx=(i-2)*16;c.beginPath();c.moveTo(x+sx,y);c.lineTo(x+sx+8,y-30-((i*13)%20));c.lineTo(x+sx-4,y-60-((i*7)%25));c.stroke();}}c.globalAlpha=1;
  c.fillStyle='#c9a85a';c.fillRect(x-84,y-96,8,3);c.fillRect(x+74,y-90,8,3);
  c.fillStyle='#8d9bb0';c.beginPath();c.moveTo(x-110,y);c.lineTo(x-104,y-40);c.lineTo(x-94,y);c.fill();
 }else{ // dwarven crucible gate
  poly([[-100,0],[-100,-150],[-60,-175],[60,-175],[100,-150],[100,0]],'#555b63','#2c3036');
  poly([[-70,0],[-70,-120],[-40,-140],[40,-140],[70,-120],[70,0]],'#2a2420','#c9a85a');
  c.fillStyle='#ff8a2a';c.globalAlpha=.22;c.fillRect(x-11,y-124,22,126);c.globalAlpha=1;c.fillRect(x-4,y-118,8,114);
  c.strokeStyle='#8a5a28';c.lineWidth=3;c.strokeRect(x-62,y-110,58,104);c.strokeRect(x+4,y-110,58,104);
  c.fillStyle='#c9a85a';c.beginPath();c.moveTo(x-20,y-168);c.lineTo(x+20,y-168);c.lineTo(x+14,y-158);c.lineTo(x+8,y-158);c.lineTo(x+8,y-150);c.lineTo(x-8,y-150);c.lineTo(x-8,y-158);c.lineTo(x-14,y-158);c.fill();
  c.fillStyle='#6a5a40';c.fillRect(x+108,y-70,12,70);c.fillRect(x-126,y-60,12,60);
  c.fillStyle='rgba(180,180,180,.25)';for(let i=0;i<4;i++){const u=(t*.4+i*.25)%1;c.beginPath();c.arc(x+114+Math.sin(u*6+i)*6,y-72-u*50,5+u*8,0,TAU);c.fill();}
  c.strokeStyle='#3a3a40';c.lineWidth=3;for(const k of [-30,-10,10,30]){c.beginPath();c.moveTo(x+k,y+22);c.lineTo(x+k,y+90);c.stroke();}c.strokeStyle='#6a6a70';c.beginPath();c.moveTo(x-34,y+30);c.lineTo(x+34,y+30);c.moveTo(x-34,y+60);c.lineTo(x+34,y+60);c.moveTo(x-34,y+86);c.lineTo(x+34,y+86);c.stroke();
 }
 }
 c.restore();
 if(!en.cleared){const g=c.createRadialGradient(x,y-40,4,x,y-40,120);g.addColorStop(0,col+'55');g.addColorStop(1,col+'00');c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-120,y-160,240,240);c.restore();}
 const near=Math.hypot(G.p.x-x,G.p.y-y)<420;
 drawRing(c,x,y+6,66,col,en.prog,en.cleared?def.name+' (cleared)':near?'Enter '+def.name:null);
}
function bspr(c,n,x,y,w,base,alpha){const im=typeof BSPR!=='undefined'&&BSPR[n];if(!im)return 0;const h=w*im.height/im.width;if(alpha!=null){c.save();c.globalAlpha*=alpha;}c.drawImage(im,x-w/2,y-h*(base||.92),w,h);if(alpha!=null)c.restore();return h;}
function drawSupplyPost(c,x,y){
 if(typeof BSPR!=='undefined'&&BSPR.post){const w=330,im=BSPR.post,h=w*im.height/im.width;shadow(c,x,y+4,w*.42,h*.09,.3);c.save();c.globalAlpha=occFade(x,y+h*.12,w,h);c.drawImage(im,x-w*.5,y-h*.86,w,h);c.restore();
  c.font='bold 11px Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000b';const tt=G.atSupply?'Sentinel Supply Post — restoring':'Sentinel Supply Post';c.fillStyle=G.atSupply?'#9fe8b0':'#b9d4ff';c.strokeText(tt,x,y+h*.2);c.fillText(tt,x,y+h*.2);return;}
 const im=PROP.z_supply;if(!im)return;const sc=.95,w=im.width*sc,h=im.height*sc;
 shadow(c,x,y+4,w*.4,h*.07,.3);c.save();c.globalAlpha=occFade(x,y+h*.12,w,h);c.drawImage(im,x-w*.5,y-h*.82,w,h);c.restore();
 c.fillStyle='#b9d4ff';c.font='bold 11px Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000b';const tt=G.atSupply?'Sentinel Supply Post — restoring':'Sentinel Supply Post';c.fillStyle=G.atSupply?'#9fe8b0':'#b9d4ff';c.strokeText(tt,x,y+h*.2);c.fillText(tt,x,y+h*.2);
}
const LM_SC={tower:[.82,.9],waystation:[.95,.84],ward:[.95,.94],wtower:[.9,.92],gate:[.95,.85],breach:[.95,.92],bastion:[.9,.92],stabilizer:[.9,.93]};
function drawLandmark(c,lm){const im=PROP['z_'+lm.k];if(!im)return;const [sc,pv]=LM_SC[lm.k],w=im.width*sc,h=im.height*sc;
 c.save();c.globalAlpha=occFade(lm.x,lm.y,w,h);c.drawImage(im,lm.x-w/2,lm.y-h*pv,w,h);c.restore();}
function drawTowerLm(c,x,y){
 const im=PROP.z_tower;if(!im)return;const sc=.82,w=im.width*sc,h=im.height*sc;
 shadow(c,x,y+4,w*.38,h*.06,.3);c.save();c.globalAlpha=occFade(x,y,w,h);c.drawImage(im,x-w*.5,y-h*.9,w,h);c.restore();
}
function drawChest(c,ch){
 shadow(c,ch.x,ch.y,20,6,.35);const gd=ch.kind==='gold';
 if(ch.open){c.globalAlpha=Math.max(0,ch.t/.6);}
 c.fillStyle=gd?'#c8932a':'#6e4a2a';c.fillRect(ch.x-16,ch.y-22,32,22);c.fillStyle=gd?'#ecc861':'#8a5e36';c.beginPath();c.ellipse(ch.x,ch.y-22,16,8,0,Math.PI,0);c.fill();c.fillStyle='#2a1c10';c.fillRect(ch.x-16,ch.y-14,32,3);c.fillStyle='#ffe58a';c.fillRect(ch.x-3,ch.y-18,6,8);
 const g=c.createRadialGradient(ch.x,ch.y-14,2,ch.x,ch.y-14,40);g.addColorStop(0,gd?'rgba(255,220,120,.35)':'rgba(255,220,120,.18)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(ch.x-40,ch.y-54,80,80);
 c.globalAlpha=1;
}
function drawFx(c,f){
 const a=Math.max(0,f.t/(f.max||1));
 if((f.k==='spinfx'||f.k==='torn')&&Fusion.draw(c,f,a))return;if(f.k==='rlzap'&&Relic.drawFx(c,f,a))return;
 switch(f.k){
  case 'gfx':{c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=a*.3;c.strokeStyle=f.col;c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(14,0);c.lineTo(14+110*(1-a*.5),0);c.stroke();c.globalAlpha=a*.85;c.lineWidth=3;c.stroke();c.restore();break;}
  case 'p':c.globalAlpha=Math.max(0,f.t/.5);c.fillStyle=f.col;c.fillRect(f.x-f.r,f.y-f.r,f.r*2,f.r*2);c.globalAlpha=1;break;
  case 'slash':{c.save();c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=a;const g=c.createRadialGradient(0,0,f.rad*.3,0,0,f.rad);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.75,'rgba(190,215,255,.55)');g.addColorStop(1,'rgba(255,255,255,.95)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.arc(0,0,f.rad,-f.arc/2,f.arc/2);c.closePath();c.fill();c.restore();break;}
  case 'ring':{c.save();c.globalAlpha=.8;c.strokeStyle=f.fire?'#ffcf6a':'#bff2ff';c.lineWidth=5;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r/1.5,0,0,TAU);c.stroke();c.strokeStyle=f.fire?'rgba(255,110,30,.4)':'rgba(120,200,255,.35)';c.lineWidth=16;c.stroke();c.restore();break;}
  case 'slam':{const k=1-a,r=Math.max(2,f.r*(.25+.75*Math.min(1,Math.max(0,k)*2.2)));c.save();c.globalAlpha=a;
   const g=c.createRadialGradient(f.x,f.y,r*.3,f.x,f.y,r);g.addColorStop(0,'rgba(120,90,60,0)');g.addColorStop(.8,'rgba(150,115,75,.35)');g.addColorStop(1,'rgba(240,215,160,.8)');
   c.fillStyle=g;c.beginPath();c.ellipse(f.x,f.y,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='rgba(255,235,190,.9)';c.lineWidth=4;c.stroke();
   c.strokeStyle='rgba(40,28,18,.7)';c.lineWidth=2;for(let i=0;i<9;i++){const an=i/9*TAU+f.x;c.beginPath();c.moveTo(f.x+Math.cos(an)*r*.25,f.y+Math.sin(an)*r*.16);c.lineTo(f.x+Math.cos(an)*r*.8,f.y+Math.sin(an)*r*.5);c.stroke();}
   c.restore();break;}
  case 'lance':{c.save();c.translate(f.x,f.y);c.rotate(f.a);const k=1-a,ext=f.len*Math.min(1,k*3),w=f.wd*(1-.4*k);c.globalAlpha=a;
   const g=c.createLinearGradient(0,0,ext,0);g.addColorStop(0,'rgba(255,200,120,0)');g.addColorStop(.7,'rgba(255,225,160,.8)');g.addColorStop(1,'rgba(255,255,255,1)');
   c.fillStyle=g;c.beginPath();c.moveTo(0,-w*.18);c.lineTo(ext-18,-w*.5);c.lineTo(ext+16,0);c.lineTo(ext-18,w*.5);c.lineTo(0,w*.18);c.closePath();c.fill();
   c.beginPath();c.moveTo(0,0);c.lineTo(ext+12,0);c.strokeStyle='#ffd070';c.lineWidth=11;c.globalAlpha*=.3;c.stroke();c.globalAlpha=a;c.strokeStyle='#fff6d0';c.lineWidth=3;c.stroke();c.restore();break;}
  case 'tr':{const k=1-a;c.save();c.globalAlpha=a;c.strokeStyle=f.col;c.lineWidth=(f.w||3);c.lineCap='round';const hx=f.x+(f.x2-f.x)*Math.min(1,k*1.6),hy=f.y+(f.y2-f.y)*Math.min(1,k*1.6);c.beginPath();c.moveTo(f.x+(f.x2-f.x)*Math.max(0,k*1.6-.5),f.y+(f.y2-f.y)*Math.max(0,k*1.6-.5));c.lineTo(hx,hy);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(hx,hy,(f.w||3)*.8,0,TAU);c.fill();c.restore();break;}
  case 'ring2':{c.save();c.globalAlpha=a*.6;c.strokeStyle=f.col;c.lineWidth=3;c.beginPath();c.ellipse(f.x,f.y,f.r*(1.1-a*.3),f.r*(1.1-a*.3)*.62,0,0,TAU);c.stroke();c.restore();break;}
  case 'bolt':{c.save();c.globalAlpha=a;c.strokeStyle='#fff7b0';c.lineWidth=3;c.beginPath();for(let i=0;i<f.pts.length-1;i++){const A=f.pts[i],B=f.pts[i+1];c.moveTo(A.x,A.y);const n=5;for(let j=1;j<n;j++){const k=j/n;c.lineTo(A.x+(B.x-A.x)*k+rand(-9,9),A.y+(B.y-A.y)*k+rand(-9,9));}c.lineTo(B.x,B.y);}c.globalAlpha=a*.3;c.strokeStyle='#ffe45a';c.lineWidth=10;c.stroke();c.globalAlpha=a;c.strokeStyle='#fff7b0';c.lineWidth=3;c.stroke();c.restore();break;}
  case 'meteor':{
   if(!f.boom){const k=1-f.t/f.max;c.strokeStyle=`rgba(255,110,60,${.35+.4*k})`;c.lineWidth=3;c.beginPath();c.ellipse(f.x,f.y,f.rad,f.rad*.75,0,0,TAU);c.stroke();c.fillStyle='rgba(255,90,40,.12)';c.fill();
    const y=f.y-340*(1-k)-6;c.fillStyle='#ffb347';c.beginPath();c.arc(f.x,y,16,0,TAU);c.fill();c.fillStyle='rgba(255,120,40,.5)';c.beginPath();c.moveTo(f.x-12,y);c.lineTo(f.x+12,y);c.lineTo(f.x+4,y-90);c.lineTo(f.x-4,y-90);c.fill();}
   else{c.globalAlpha=a;const g=c.createRadialGradient(f.x,f.y,0,f.x,f.y,f.rad);g.addColorStop(0,'rgba(255,240,170,.95)');g.addColorStop(.5,'rgba(255,130,40,.7)');g.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=g;c.beginPath();c.ellipse(f.x,f.y,f.rad,f.rad*.8,0,0,TAU);c.fill();c.globalAlpha=1;}
   break;}
 }
}
function drawShot(c,s){
 c.save();c.translate(s.x,s.y);c.rotate(s.ang!==undefined&&s.k!=='axe'&&s.k!=='knife'?s.ang:s.k==='knife'?s.ang:Math.atan2(s.vy,s.vx));
 if(s.k==='thorn'){c.fillStyle='#a6f07a';c.beginPath();c.moveTo(14,0);c.lineTo(-8,-4);c.lineTo(-4,0);c.lineTo(-8,4);c.closePath();c.fill();c.fillStyle='rgba(120,230,110,.35)';c.beginPath();c.arc(0,0,10,0,TAU);c.fill();}
 else if(s.k==='arrow'){c.strokeStyle='#d9c79a';c.lineWidth=2.5;c.beginPath();c.moveTo(-16,0);c.lineTo(10,0);c.stroke();c.fillStyle='#e8eef2';c.beginPath();c.moveTo(16,0);c.lineTo(8,-4);c.lineTo(8,4);c.closePath();c.fill();c.strokeStyle='#c24a3a';c.lineWidth=2;c.beginPath();c.moveTo(-16,0);c.lineTo(-20,-4);c.moveTo(-16,0);c.lineTo(-20,4);c.moveTo(-12,0);c.lineTo(-16,-4);c.moveTo(-12,0);c.lineTo(-16,4);c.stroke();}
 else if(s.k==='knife'){c.rotate(s.spin);c.fillStyle='#dfe6ec';c.beginPath();c.moveTo(12,0);c.lineTo(-4,-3.5);c.lineTo(-4,3.5);c.closePath();c.fill();c.fillStyle='#5a3a24';c.fillRect(-10,-2,6,4);}
 else if(s.k==='axe'){c.rotate(s.spin);const R=s.r;c.fillStyle='#6a4a2a';c.fillRect(-2.5,-R*.2,5,R*1.25);c.fillStyle='#cfd8e0';c.beginPath();c.moveTo(0,-R*.5);c.quadraticCurveTo(R*1.1,-R*.6,R*.95,R*.15);c.quadraticCurveTo(R*.3,R*.05,0,R*.2);c.closePath();c.fill();c.fillStyle='#8a97a4';c.beginPath();c.moveTo(0,-R*.5);c.quadraticCurveTo(R*.6,-R*.45,R*.5,-R*.1);c.lineTo(0,0);c.fill();}
 else{c.beginPath();c.arc(-s.r*.5,0,s.r,-1.1,1.1);c.strokeStyle='#ffd35a';c.lineWidth=20;c.globalAlpha=.16;c.stroke();c.strokeStyle='#ffc93a';c.lineWidth=10;c.globalAlpha=.4;c.stroke();c.globalAlpha=1;c.strokeStyle='#fff3b0';c.lineWidth=5;c.stroke();}
 c.restore();
}
function drawEShot(c,s){const pj=PROJ[s.pj||'orb'];if(s.pj!=='arrow'){const d=glowDot(pj.glow,s.r,pj.col);c.drawImage(d,s.x-d.width/2,s.y-d.height/2);return;}c.save();c.fillStyle=pj.col;{const d=glowDot(pj.glow,5);c.drawImage(d,s.x-d.width/2,s.y-d.height/2);}
 if(s.pj==='arrow'){c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx));c.fillRect(-12,-1.5,22,3);c.beginPath();c.moveTo(14,0);c.lineTo(8,-4);c.lineTo(8,4);c.fill();}
 else{c.beginPath();c.arc(s.x,s.y,s.r,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(s.x-1,s.y-1,s.r*.4,0,TAU);c.fill();}
 c.restore();}

/* ---- world ground ---- */
function drawGround(c){
 const cam=G.cam,vw=W/Z,vh=H/Z;
 const x0=Math.floor(cam.x/CH),x1=Math.floor((cam.x+vw)/CH),y0=Math.floor(cam.y/CH),y1=Math.floor((cam.y+vh)/CH);
 frameNo++;chunkBudget=1;
 for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const ch=getChunk(cx,cy);if(ch)c.drawImage(ch,cx*CH,cy*CH,CH+1,CH+1);else{c.fillStyle='#3a4a28';c.fillRect(cx*CH,cy*CH,CH+1,CH+1);}}
 // prefetch the ring around the view so walking never builds on screen
 if(chunkBudget>0){const dx=G.p.vx>0?1:G.p.vx<0?-1:0,dy=G.p.vy>0?1:G.p.vy<0?-1:0;
  const cand=[];for(let cx=x0-1;cx<=x1+1;cx++)for(let cy=y0-1;cy<=y1+1;cy++){if(cx>=x0&&cx<=x1&&cy>=y0&&cy<=y1)continue;cand.push([cx,cy,(cx-(x0+x1)/2)*dx+(cy-(y0+y1)/2)*dy]);}
  cand.sort((a,b)=>b[2]-a[2]);for(const [cx,cy] of cand){if(!chunkReady(cx,cy)){getChunk(cx,cy);break;}}}
}
/* ---- dungeon backdrop ---- */
let dgPatCache=null;
function drawDungeonBase(c){
 const D=G.dg,cam=G.cam,vw=W/Z,vh=H/Z,vx1=cam.x+vw,vy1=cam.y+vh;
 c.fillStyle=D.def.wall;c.fillRect(cam.x-4,cam.y-4,vw+8,vh+8);
 const imgD=IMG['g:dungeon'],imgF=IMG['g:'+D.def.floor];
 if(!ok(imgD)||!ok(imgF))return;
 if(!dgPatCache||dgPatCache.c!==c||dgPatCache.f!==D.def.floor){dgPatCache={c,f:D.def.floor,wall:c.createPattern(imgD,'repeat'),floor:c.createPattern(imgF,'repeat')};}
 const vis=f=>f.x<vx1&&f.x+f.w>cam.x&&f.y-80<vy1&&f.y+f.h>cam.y;
 // wall faces above every top edge
 for(const f of D.floor){if(!vis(f))continue;
  const by=f.y-72;c.fillStyle=dgPatCache.wall;c.fillRect(f.x,by,f.w,72);
  c.fillStyle='rgba(8,6,6,.62)';c.fillRect(f.x,by,f.w,72);
  const g=c.createLinearGradient(0,by,0,f.y);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(f.x,by,f.w,72);
  c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=2;c.beginPath();for(let yy=by+18;yy<f.y;yy+=18){c.moveTo(f.x,yy);c.lineTo(f.x+f.w,yy);}
  const row0=Math.floor(f.x/46);for(let xx=Math.floor(f.x/46)*46;xx<f.x+f.w;xx+=46){const r=Math.floor(xx/46);let k=0;for(let yy=by;yy<f.y;yy+=18,k++){const ox=((k+r)%2)*23;const vx=xx+ox;if(vx>=f.x&&vx<=f.x+f.w){c.moveTo(vx,yy);c.lineTo(vx,yy+18);}}}
  c.stroke();c.fillStyle='rgba(255,230,190,.12)';c.fillRect(f.x,f.y-3,f.w,2);
 }
 c.fillStyle=dgPatCache.floor;
 for(const f of D.floor){if(!vis(f))continue;c.fillRect(f.x,f.y,f.w,f.h);}
 c.fillStyle='rgba(28,16,10,.22)';for(const f of D.floor){if(!vis(f))continue;c.fillRect(f.x,f.y,f.w,f.h);}
 const b=D.bounds;c.globalAlpha=.85;c.drawImage(D.ao,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);c.globalAlpha=1;
}
function drawTorchBrackets(c){
 const D=G.dg,cam=G.cam,vw=W/Z,vh=H/Z;
 for(const t of D.torches){if(t.x<cam.x-40||t.x>cam.x+vw+40||t.y<cam.y-20||t.y>cam.y+vh+120)continue;
  const x=t.x,y=t.y-34;c.fillStyle='#2a2420';c.fillRect(x-3,y+8,6,16);c.fillStyle='#4a4038';c.fillRect(x-7,y+4,14,6);
  drawFlame(c,x,y,.8,D.def.torch+'99',t.ph);}
}
/* ---- darkness / lighting ---- */
function drawLighting(c){
 const D=G.dg,cam=G.cam,p=G.p,lx=lightX;
 lx.setTransform(lightC.width/W,0,0,lightC.height/H,0,0);lx.globalCompositeOperation='source-over';lx.clearRect(0,0,W,H);lx.fillStyle=`rgba(3,3,9,${D.def.amb||.86})`;lx.fillRect(0,0,W,H);
 lx.globalCompositeOperation='destination-out';
 const hole=(wx,wy,rad,a)=>{const sx=(wx-cam.x)*Z,sy=(wy-cam.y)*Z,R=rad*Z;if(sx<-R||sx>W+R||sy<-R||sy>H+R)return;
  const g=lx.createRadialGradient(sx,sy,R*.12,sx,sy,R);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a*.6})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.fillRect(sx-R,sy-R,R*2,R*2);};
 hole(p.x,p.y-40,310,1);
 for(const t of D.torches)hole(t.x,t.y+10,215+Math.sin(G.clk*8+t.ph)*14,.95);
 for(const pr of D.props)if(pr.light)hole(pr.x,pr.y-40,240,1);
 for(const ex of D.exits)hole(ex.x,ex.y,150,.9);
 if(D.def.glowE)for(const e of G.enemies)if(!e.dead&&e.dg&&(e.def.boss||e.def.cboss||e.id==='sc_pylon'||e.id==='sc_syn'))hole(e.x,e.y-60,280,.85);
 for(const ch of G.chests)if(!ch.open)hole(ch.x,ch.y-10,90,.7);
 for(const f of G.fx)if(f.k==='meteor'&&f.boom)hole(f.x,f.y,f.rad*1.6,1);
 lx.globalCompositeOperation='source-over';
 c.drawImage(lightC,0,0,W,H);
 // warm additive glow from torches
 c.globalCompositeOperation='lighter';
 const TG=torchGlow(D.def.torch);for(const t of D.torches){const sx=(t.x-cam.x)*Z,sy=(t.y+10-cam.y)*Z,R=190*Z;if(sx<-R||sx>W+R||sy<-R||sy>H+R)continue;c.drawImage(TG,sx-R,sy-R,R*2,R*2);}
 c.globalCompositeOperation='source-over';
}
const _tgC={};function torchGlow(col){let t=_tgC[col];if(t)return t;t=document.createElement('canvas');t.width=t.height=128;const x=t.getContext('2d'),g=x.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,col+'30');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,128,128);return _tgC[col]=t;}
const _greyC=new Map();function greyed(im,f){let g=_greyC.get(im);if(g)return g;g=document.createElement('canvas');g.width=im.width||im.naturalWidth;g.height=im.height||im.naturalHeight;const x=g.getContext('2d');x.filter=f;x.drawImage(im,0,0);_greyC.set(im,g);return g;}
let _fogC=null;function fogTex(){if(_fogC)return _fogC;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),id=x.createImageData(N,N);
 // periodic value noise (wraps at the edges, so tiles join without seams)
 const R=mulberry(9173),oct=[[6,1],[12,.5],[24,.25]].map(([g,a])=>({g,a,v:Array.from({length:g*g},()=>R())}));
 const sm=t=>t*t*(3-2*t),val=(o,u,v)=>{const g=o.g,X=u*g,Y=v*g,x0=Math.floor(X),y0=Math.floor(Y),fx=sm(X-x0),fy=sm(Y-y0),q=(i,j)=>o.v[((j%g+g)%g)*g+((i%g+g)%g)];return (q(x0,y0)*(1-fx)+q(x0+1,y0)*fx)*(1-fy)+(q(x0,y0+1)*(1-fx)+q(x0+1,y0+1)*fx)*fy;};
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let v=0;for(const o of oct)v+=o.a*val(o,i/N,j/N);v/=1.75;const k=(j*N+i)*4,al=Math.max(0,v-.45)*2.6;id.data[k]=150;id.data[k+1]=170;id.data[k+2]=168;id.data[k+3]=Math.min(255,al*255);}
 x.putImageData(id,0,0);return _fogC=c;}
/* the Mire's mood: the two darkening gradients are baked once per screen size (they used to be two full-screen gradient
   fills every frame); the fog tiles are pre-scaled so each layer is a straight copy */
let _moodC=null,_fogS={};
function moodTex(){const k=W+'x'+H+'x'+Z.toFixed(2);if(_moodC&&_moodC.k===k)return _moodC;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const hx=W/2,hy=H/2-40*Z,R=Math.max(W,H)*.75;let g=x.createRadialGradient(hx,hy,60*Z,hx,hy,R);g.addColorStop(0,'rgba(8,22,28,.04)');g.addColorStop(.45,'rgba(8,22,28,.22)');g.addColorStop(1,'rgba(4,14,18,.46)');x.fillStyle=g;x.fillRect(0,0,W,H);
 g=x.createRadialGradient(W/2,H/2,Math.min(W,H)*.28,W/2,H/2,Math.max(W,H)*.72);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(2,8,10,.45)');x.fillStyle=g;x.fillRect(0,0,W,H);c.k=k;return _moodC=c;}
function fogScaled(s){const k=Math.round(s);let f=_fogS[k];if(f)return f;if(Object.keys(_fogS).length>6)_fogS={};const F=fogTex(),c=document.createElement('canvas');c.width=c.height=Math.max(8,Math.round(k*Math.min(DPR,1.5)));c.getContext('2d').drawImage(F,0,0,c.width,c.height);c.s=k;return _fogS[k]=c;}
function drawMireMood(c){const t=G.clk,cam=G.cam;
 const F0=fogTex(),S=900;c.save();for(const [sp,al,sc] of [[12,.3,1.25]]){ // one drifting layer (two cost a second full-screen blend)
 c.globalAlpha=al;const s=S*sc*Z,F=fogScaled(s),ox=-(((cam.x+t*sp)*Z)%s+s)%s,oy=-((cam.y*Z*.9)%s+s)%s;for(let yy=oy;yy<H;yy+=s)for(let xx=ox;xx<W;xx+=s)c.drawImage(F,xx,yy,s,s);}c.restore();
 // marsh-lights: faint green motes bobbing over the bog
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const wx=Math.floor(cam.x/600)*600+((i*389)%1800)-300,wy=Math.floor(cam.y/600)*600+((i*613)%1400)-200,sx=(wx-cam.x+Math.sin(t*.4+i)*40)*Z,sy=(wy-cam.y+Math.cos(t*.3+i*2)*24)*Z;if(sx<-40||sx>W+40||sy<-40||sy>H+40)continue;const a=.25+.2*Math.sin(t*2+i*1.7),g=c.createRadialGradient(sx,sy,1,sx,sy,18);g.addColorStop(0,`rgba(170,255,200,${a})`);g.addColorStop(1,'rgba(120,220,170,0)');c.fillStyle=g;c.fillRect(sx-18,sy-18,36,36);}c.restore();
 c.drawImage(moodTex(),0,0);}
function drawWorldTone(c){
 if(LowFx.on()){if(G.t>540){const k=clamp((G.t-540)/500,0,1);c.fillStyle=`rgba(70,0,30,${.22*k})`;c.fillRect(0,0,W,H);}return;} // low-spec: no full-screen mood layers, keep the danger tint
 if(WRLD&&WRLD.zone===1&&G.zone==='world'){drawMireMood(c);if(G.t>540){const k=clamp((G.t-540)/500,0,1);c.fillStyle=`rgba(70,0,30,${.22*k})`;c.fillRect(0,0,W,H);}return;}
 const bi=biomeAt(G.p.x,G.p.y);
 // gentle biome mood (baked per screen size and biome: it was a full-screen fill plus a full-screen gradient every frame)
 c.drawImage(toneTex(bi),0,0,W,H);
 if(G.t>540){const k=clamp((G.t-540)/500,0,1);c.fillStyle=`rgba(70,0,30,${.22*k})`;c.fillRect(0,0,W,H);}
}
const _toneC={};function toneTex(bi){const k=bi+'|'+W+'x'+H;let t=_toneC[k];if(t)return t;t=document.createElement('canvas');t.width=Math.ceil(W/2);t.height=Math.ceil(H/2);const c=t.getContext('2d');c.scale(t.width/W,t.height/H);
 const moods=['rgba(255,220,140,.05)','rgba(10,30,20,.08)','rgba(20,40,40,.09)','rgba(60,50,40,.07)'];
 c.fillStyle=moods[bi];c.fillRect(0,0,W,H);
 const hz=c.createLinearGradient(0,0,0,H);hz.addColorStop(0,'rgba(120,130,110,.16)');hz.addColorStop(.38,'rgba(120,130,110,0)');hz.addColorStop(.8,'rgba(0,0,0,0)');hz.addColorStop(1,'rgba(10,8,4,.16)');c.fillStyle=hz;c.fillRect(0,0,W,H);

 c.setTransform(1,0,0,1,0,0);c.drawImage(vig,0,0,t.width,t.height);
 if(Object.keys(_toneC).length>8)for(const kk in _toneC)delete _toneC[kk];return _toneC[k]=t;
}
function drawAmbient(c){if(LowFx.on())return;
 const bi=G.zone==='dg'?-1:biomeAt(G.p.x,G.p.y);
 c.save();c.globalCompositeOperation='lighter';
 for(const q of G.amb){
  const tw=.5+.5*Math.sin(q.ph*2+q.s);
  if(bi===1||bi===2){c.fillStyle=`rgba(210,255,140,${.12+.5*tw})`;const r=q.s*(bi===2?1.2:1)*.9;c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fill();c.fillStyle=`rgba(190,255,120,${.05*tw})`;c.beginPath();c.arc(q.x,q.y,r*5,0,TAU);c.fill();}
  else if(bi===0){c.fillStyle=`rgba(255,235,170,${.2+.3*tw})`;c.beginPath();c.arc(q.x,q.y,q.s*.7,0,TAU);c.fill();}
  else if(bi===3){c.fillStyle=`rgba(210,200,180,${.1+.15*tw})`;c.beginPath();c.arc(q.x,q.y,q.s*.8,0,TAU);c.fill();}
  else{c.fillStyle=`rgba(255,220,170,${.08+.18*tw})`;c.beginPath();c.arc(q.x,q.y,q.s*.7,0,TAU);c.fill();}
 }
 c.restore();
}
function drawWorld(c){
 const cam=G.cam,vw=W/Z,vh=H/Z,D=G.zone==='dg'?G.dg:null,RP=typeof R3D!=='undefined'?R3D.pass:null; // RP: 'ground' / 'collect' when the 3D view is drawing
 if(RP!=='collect'){
 if(D)drawDungeonBase(c);else drawGround(c);
 for(const f of G.floor){if(f.k==='scorch'){c.globalAlpha=Math.min(.5,f.t/f.max*.6);c.fillStyle='#120a06';c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.7,0,0,TAU);c.fill();c.globalAlpha=1;}}
 if(D)drawTorchBrackets(c);else{Terr.drawGround(c);if(typeof BCamps!=='undefined')BCamps.ground(c);}Threat.drawGround(c);}
 const list=[];
 const inV=(x,y,m)=>x>cam.x-m&&x<cam.x+vw+m&&y>cam.y-m*.5&&y<cam.y+vh+m*1.6;
 if(D){
  for(const pr of D.props){if(!inV(pr.x,pr.y,260))continue;list.push({y:pr.y,d:()=>{drawProp(c,pr);if(pr.light)drawFlame(c,pr.x,pr.y-(PROP[pr.n]?PROP[pr.n].height*pr.sc*.62:60),1.1,pr.light+'aa',pr.x);}});}
  for(const ex of D.exits){if(inV(ex.x,ex.y,200))list.push({y:ex.y-60,low:true,d:()=>drawRing(c,ex.x,ex.y,ex.r,'#8af7e4',ex.prog,ex.label)});}
 }else{
  const x0=Math.floor((cam.x-260)/PCELL),x1=Math.floor((cam.x+vw+260)/PCELL),y0=Math.floor((cam.y-100)/PCELL),y1=Math.floor((cam.y+vh+420)/PCELL);
  for(let cx=x0;cx<=x1;cx++)for(let cy=y0;cy<=y1;cy++){const pr=cellProp(cx,cy);if(pr)list.push({x:pr.x,y:pr.y,pr,d:()=>drawProp(c,pr)});}
  Terrain.sprites(list,c,inV);
  for(const o of G.watch||[])if(!o.cap&&inV(o.x,o.y,260))list.push({x:o.x,y:o.y,big:1,d:()=>Watch.draw(c,o)});
  for(const cp of WRLD.camps){if(!inV(cp.x,cp.y,cp.bc?680:520))continue;if(cp.bc)BCamps.parts(cp,list,c);for(const pr of cp.props)list.push({x:pr.x,y:pr.y,pr,d:()=>{drawProp(c,pr);if(pr.n==='p_brazier')drawFlame(c,pr.x,pr.y-70,1.1,'rgba(255,150,50,.6)',pr.x);}});}
  for(const en of WRLD.entr){if(inV(en.x,en.y,340))list.push({x:en.x,y:en.y,big:1,d:()=>{if(en.small){c.save();c.translate(en.x,en.y);c.scale(.72,.72);c.translate(-en.x,-en.y);drawEntrance(c,en);c.restore();}else drawEntrance(c,en);Threat.entrLabel(c,en);}});}
  if(inV(-240,-170,420))list.push({x:-240,y:-170,big:1,d:()=>drawSupplyPost(c,-240,-170)});
  if(WRLD.lms===undefined){WRLD.lms=[];const r0=mulberry(WRLD.seed^0x70e1);
   for(const [sp,bi,min] of (WRLD.zone===2||WRLD.zone===3?[['tower',0,380]]:WRLD.zone===4?[['tower',0,380]]:[['tower',0,380],['waystation',1,520],['ward',1,560],['wtower',2,520],['gate',2,520],['breach',3,560],['bastion',3,520],['stabilizer',3,620]])){for(let k=0;k<60;k++){const a=r0()*TAU,d=min+r0()*900,x=Math.cos(a)*d,y=Math.sin(a)*d;
     if(biomeAt(x,y)===bi&&Math.hypot(x+240,y+170)>420&&!WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<280)&&!WRLD.camps.some(e=>Math.hypot(e.x-x,e.y-y)<(e.bc?440:280))&&!WRLD.lms.some(l=>Math.hypot(l.x-x,l.y-y)<300)){WRLD.lms.push({k:sp,x,y});break;}}}
   if(WRLD.zone===2)HW.landmarks(WRLD.lms,r0);if(WRLD.zone===3&&typeof CF!=='undefined')CF.landmarks(WRLD.lms,r0);if(WRLD.zone===4&&typeof SC!=='undefined')SC.landmarks(WRLD.lms,r0);
   WRLD.tw=WRLD.lms.find(l=>l.k==='tower')||null;}
  for(const lm of WRLD.lms)if(inV(lm.x,lm.y,420))list.push({x:lm.x,y:lm.y,big:1,d:()=>lm.hw?HW.drawLm(c,lm):drawLandmark(c,lm)});
  if(G.dormant&&inV(G.dormant.x,G.dormant.y,320))list.push({x:G.dormant.x,y:G.dormant.y,d:()=>drawAnchor(c,G.dormant.x,G.dormant.y,78,0,0,0),low:true});
  for(const pt of G.portals)list.push({x:pt.x,y:pt.y-60,d:()=>drawPortal(c,pt),low:true});
 }
 for(const ch of G.chests)list.push({x:ch.x,y:ch.y,d:()=>drawChest(c,ch)});
 for(const f of G.floor){if(f.k==='item')list.push({x:f.x,y:f.y,d:()=>{const col=RC[f.item.rarity],bob=Math.sin(f.t*4)*3;const g=c.createRadialGradient(f.x,f.y-14,2,f.x,f.y-14,32);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(f.x-32,f.y-46,64,64);c.fillStyle=col;c.save();c.translate(f.x,f.y-14+bob);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore();}});}
 for(const k of G.corpses||[])if(inV(k.x,k.y,200))list.push({x:k.x,y:k.y-40,d:()=>Hollow.drawCorpse(c,k)});
 let nv=0;for(const e of G.enemies){if(!e.dead&&inV(e.x,e.y,200)){nv++;list.push({x:e.x,y:e.y,en:e,d:G.cmd?()=>{drawEnemy(c,e);Ages.tag(c,e);}:()=>drawEnemy(c,e)});}}G.lod=nv>70||LowFx.on();
 for(const g of Party.ghosts.values()){if(g.pr&&g.pr.st&&!g.pr.ex&&g.pr.z===Party.zoneKey())list.push({x:g.x,y:g.y,d:()=>drawGhost(c,g)});}
 if(G.role!=='strat')list.push({x:G.p.x,y:G.p.y,hero:1,d:()=>{drawWards(c,G.p);drawHero(c,G.p);}});
 if(G.zone==='world'){Mission.draw(list,c,inV);Terr.drawCaches(list,c,inV);}Spell.draw(list,c);Eco.draw(list,c,inV);Squad.draw(list,c,inV);
 if(RP==='collect')return list;
 list.sort((a,b)=>(a.low?-1e9:a.y)-(b.low?-1e9:b.y));
 if(RP==='ground'){ // only what lies on the ground; the 3D view stands everything else up
  for(const o of list)if(o.low)o.d();
  c.fillStyle='rgba(0,0,0,.3)';for(const o of list){if(o.pr||o.big||o.low||o.x===undefined)continue;const r=o.en?o.en.r*1.3+6:14;c.beginPath();c.ellipse(o.x,o.y+2,r,r*.45,0,0,TAU);c.fill();}
  for(const e of G.enemies){if(e.dead||!inV(e.x,e.y,200))continue;if(e.bw)Bulwark.tele(c,e,Bulwark.st(e));else if(e.hw)Hollow.tele(c,e,e.h);}
 }else for(const o of list)o.d();
 for(const o of G.orbs){if(!inV(o.x,o.y,20))continue;c.drawImage(orbSpr(o.col||'#4aa3ff',o.big),o.x-18,o.y-18);}
 for(const o of G.coins){if(!inV(o.x,o.y,20))continue;c.fillStyle='#ffd34a';c.beginPath();c.arc(o.x,o.y,5,0,TAU);c.fill();c.fillStyle='#b8861a';c.beginPath();c.arc(o.x,o.y,2.4,0,TAU);c.fill();}
 for(const w of G.weapons){if(w.id==='shard'&&w.orbs)for(const o of w.orbs){c.save();c.translate(o.x,o.y);c.rotate(G.clk*4);c.shadowColor='#5ab4ff';c.shadowBlur=14;c.fillStyle='#8fd0ff';c.beginPath();c.moveTo(0,-13);c.lineTo(7,0);c.lineTo(0,13);c.lineTo(-7,0);c.closePath();c.fill();c.fillStyle='#e6f6ff';c.beginPath();c.moveTo(0,-8);c.lineTo(3,0);c.lineTo(0,8);c.lineTo(-3,0);c.closePath();c.fill();c.restore();}}
 for(const s of G.shots)drawShot(c,s);
 for(const s of G.eshots)drawEShot(c,s);
 for(const f of G.fx)drawFx(c,f);Relic.draw(c);
 if(RP==='ground')return list;
 drawAmbient(c);
 c.textAlign='center';
 for(const t of G.texts){c.globalAlpha=Math.min(1,t.t*2.2);c.font=(t.big?'bold 17px':'bold 13px')+' Georgia,serif';c.lineWidth=3;c.strokeStyle='#000c';c.strokeText(t.txt,t.x,t.y);c.fillStyle=t.col;c.fillText(t.txt,t.x,t.y);}
 c.globalAlpha=1;
}
function bar(c,x,y,w,h,pct,col,bg){c.fillStyle=bg||'#08101c';c.fillRect(x,y,w,h);const f=w*clamp(pct,0,1);
 if(f>0){c.fillStyle=col;c.fillRect(x,y,f,h);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.5,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=g;c.fillRect(x,y,f,h);}
 c.strokeStyle='#a8874a';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);}
/* the hub board's plate: navy, a gold edge and two gold corner brackets */
function hudPlate(c,x,y,w,h,o){o=o||{};c.save();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(24,37,56,'+(o.a||.9)+')');g.addColorStop(1,'rgba(9,15,25,'+(o.a||.92)+')');c.fillStyle=g;c.fillRect(x,y,w,h);
 c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.65)';c.strokeRect(x+1.5,y+1.5,w-3,h-3);c.strokeStyle=o.edge||'#8a6d3a';c.strokeRect(x+.5,y+.5,w-1,h-1);
 if(o.ticks!==false){const k=Math.min(11,h/2);c.strokeStyle='#e2c170';c.lineWidth=2;c.beginPath();c.moveTo(x+1,y+k);c.lineTo(x+1,y+1);c.lineTo(x+k,y+1);c.moveTo(x+w-1,y+h-k);c.lineTo(x+w-1,y+h-1);c.lineTo(x+w-k,y+h-1);c.stroke();}
 c.restore();}
function hudSlot(c,x,y,s,on){const g=c.createLinearGradient(0,y,0,y+s);g.addColorStop(0,'#1c2b40');g.addColorStop(1,'#0c1420');c.fillStyle=g;c.fillRect(x,y,s,s);c.strokeStyle=on?'#e2c170':'#6d5a3a';c.lineWidth=1;c.strokeRect(x+.5,y+.5,s-1,s-1);c.strokeStyle='rgba(0,0,0,.6)';c.strokeRect(x+1.5,y+1.5,s-3,s-3);}
function edgeArrow(c,wx,wy,col,label){
 let a;const m=46;if(typeof R3D!=='undefined'&&R3D.active()){a=R3D.edge(wx,wy);if(a===null)return;}
 else{const sx=(wx-G.cam.x)*Z,sy=(wy-G.cam.y)*Z;if(sx>40&&sx<W-40&&sy>40&&sy<H-40)return;a=Math.atan2(sy-H/2,sx-W/2);}
 const k=Math.min((W/2-m)/Math.abs(Math.cos(a)||1e-6),(H/2-m)/Math.abs(Math.sin(a)||1e-6));let ex=W/2+Math.cos(a)*k,ey=H/2+Math.sin(a)*k;
 // keep markers clear of the territory radar and the ability button in the bottom-right corner
 if(G.terr&&G.zone==='world'&&ex>W-280&&ey>H-215){if(ex>=W-m-2)ey=H-215;else ex=W-280;}
 // and clear of the hero / gold panels along the top edge
 if(G.zone==='world'&&ey<175&&(ex<Math.min(330,W*.42+40)||ex>W-290))ey=175;
 c.save();c.translate(ex,ey);c.rotate(a);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=12;c.beginPath();c.moveTo(16,0);c.lineTo(-10,-11);c.lineTo(-4,0);c.lineTo(-10,11);c.closePath();c.fill();c.restore();
 c.fillStyle=col;c.font='bold 11px Georgia,serif';c.textAlign='center';const txt=label+' '+Math.round(Math.hypot(wx-G.p.x,wy-G.p.y)/10)+'m',tw=c.measureText(txt).width+8,L=edgeArrow.lbl||(edgeArrow.lbl=[]);
 let lx=ex-Math.cos(a)*38,ly=ey-Math.sin(a)*38+4;for(let k=0;k<6&&L.some(r=>Math.abs(r[0]-lx)<(r[2]+tw)/2&&Math.abs(r[1]-ly)<13);k++){lx-=Math.cos(a)*16;ly-=Math.sin(a)*16+(Math.abs(Math.sin(a))<.5?14:0);}
 L.push([lx,ly,tw]);c.fillText(txt,lx,ly);
}
function drawMinimap(c){
 const D=G.dg,b=D.bounds,mw=Math.min(190,W*.3),sc=mw/(b.x1-b.x0),mh=(b.y1-b.y0)*sc,x0=W-mw-14,y0=H-mh-14;
 c.save();c.globalAlpha=.9;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(x0-6,y0-6,mw+12,mh+12);c.strokeStyle='#e2b85755';c.strokeRect(x0-6.5,y0-6.5,mw+13,mh+13);
 D.floor.forEach(f=>{const rid=D.rooms.indexOf(f);c.fillStyle=rid===G.curRoom?'#6b5a38':'#3a352a';c.fillRect(x0+(f.x-b.x0)*sc,y0+(f.y-b.y0)*sc,f.w*sc,f.h*sc);});
 for(const e of G.enemies){if(e.dead)continue;c.fillStyle=e.def.boss?'#ff4a3a':e.def.elite?'#ff9a3a':'#c04a4a';const r=e.def.boss?3.5:e.def.elite?2.6:1.6;c.fillRect(x0+(e.x-b.x0)*sc-r/2,y0+(e.y-b.y0)*sc-r/2,r,r);}
 for(const ex of D.exits){c.fillStyle='#8af7e4';c.beginPath();c.arc(x0+(ex.x-b.x0)*sc,y0+(ex.y-b.y0)*sc,3,0,TAU);c.fill();}
 for(const ch of G.chests){if(ch.open)continue;c.fillStyle='#ffd34a';c.fillRect(x0+(ch.x-b.x0)*sc-1.5,y0+(ch.y-b.y0)*sc-1.5,3,3);}
 c.fillStyle='#fff';c.beginPath();c.arc(x0+(G.p.x-b.x0)*sc,y0+(G.p.y-b.y0)*sc,3,0,TAU);c.fill();
 c.restore();
}
function drawHUD(c){
 const S=G.S,p=G.p,pad=14,D=G.zone==='dg'?G.dg:null;c.textAlign='left';
 const bw=Math.max(150,Math.min(300,W*.42,W/2-200));
 if(HudL.begin(c,'vitals')){ // movable HUD sections: HudL (60b_hudedit.js)
 hudPlate(c,pad-8,pad-8,bw+16,70);
 bar(c,pad,pad,bw,18,p.hp/S.maxhp,'#c63c35');c.fillStyle='#fff';c.font='bold 12px Georgia,serif';c.fillText(`${Math.ceil(p.hp)} / ${Math.round(S.maxhp)}`,pad+8,pad+13);
 if(G.shield>0)bar(c,pad,pad+19,bw*Math.min(1,G.shield/S.maxhp),4,1,'#9ac8ff');
 bar(c,pad,pad+24,bw,10,G.xp/G.xpNeed,'#4aa3ff');c.fillStyle='#e9e2d0';c.font='bold 13px Georgia,serif';c.fillStyle='#f4ecd6';c.fillText(`${G.hero.name.toUpperCase()}  ·  LV ${G.level}`,pad,pad+52);
 let x=pad,y=pad+64;c.font='20px serif';
 for(const w of G.weapons){hudSlot(c,x,y,34,1);c.fillStyle='#fff';c.textAlign='center';c.fillText(WEAPONS[w.id].icon,x+17,y+24);c.font='bold 10px Georgia,serif';c.fillStyle='#ffe58a';c.fillText(w.lvl,x+28,y+31);c.font='20px serif';c.textAlign='left';x+=38;}
 x=pad;y+=38;
 for(const id in G.passives){hudSlot(c,x,y,30,0);c.fillStyle='#fff';c.textAlign='center';c.font='17px serif';c.fillText(PASS[id].icon,x+15,y+21);c.font='bold 10px Georgia,serif';c.fillStyle='#9fd0ff';c.fillText(G.passives[id],x+25,y+28);c.textAlign='left';x+=34;}
 HudL.end(c);}
 if(HudL.begin(c,'timer')){
 hudPlate(c,W/2-62,6,124,38);c.textAlign='center';c.fillStyle='#f4ecd6';c.font='bold 26px "Palatino Linotype",Palatino,Georgia,serif';c.lineWidth=4;c.strokeStyle='#000a';c.strokeText(mmss(G.t),W/2,35);c.fillText(mmss(G.t),W/2,35);
 c.font='bold 13px Georgia,serif';const sub=t=>{const tw=c.measureText(t).width;c.fillStyle='rgba(8,13,22,.78)';c.fillRect(W/2-tw/2-14,44,tw+28,17);c.fillStyle='rgba(168,135,74,.7)';c.fillRect(W/2-tw/2-14,61,tw+28,1);};
 if(D){
  const left=G.enemies.filter(e=>!e.dead).length;
  const t0=`${Threat.name(D.entr).toUpperCase()} — ${D.bossDead?'CLEARED':left+' foes remain'}`;sub(t0);c.fillStyle='#ffd98a';c.fillText(t0,W/2,57);
 }else{
  const open=G.portals.filter(pt=>pt.life>0);
  const t1=open.length?'RECALL ANCHOR ACTIVE — stand within the anchor field to extract':!Mission.ambient()?ZONES[G.campZone||0].name+'  ·  '+MISSIONS[G.mode].name:G.tut?'Training grounds  ·  nothing here is lost':'Recall window opens in '+mmss(G.nextPortal-G.t)+'  ·  '+ZONES[G.campZone||0].name;
  sub(t1);c.fillStyle=open.length?'#8af7e4':'#d7cfbd';c.fillText(t1,W/2,57);
 }
 HudL.end(c);}
 if(HudL.begin(c,'loot')){
 {const cap0=backpackCap(),rw=Math.max(cap0*18,190);hudPlate(c,W-pad-rw-8,pad-8,rw+16,72);}
 c.textAlign='right';c.fillStyle='#ffd98a';c.font='bold 18px Georgia,serif';c.fillText('● '+G.gold+'g',W-pad,pad+16);
 c.fillStyle='#e9e2d0';c.font='bold 13px Georgia,serif';c.fillText(`Backpack ${G.backpack.length}/${backpackCap()}   Slain ${G.kills}`,W-pad,pad+36);
 const cap=backpackCap();for(let i=0;i<cap;i++){const it=G.backpack[i];c.fillStyle=it?RC[it.rarity]:'#08101c';c.fillRect(W-pad-(cap-i)*18,pad+44,15,15);c.strokeStyle=it?'#e2c170':'#6d5a3a';c.strokeRect(W-pad-(cap-i)*18+.5,pad+44.5,14,14);}
 HudL.end(c);}
 if(!HudL.only){
 if(G.boss&&!G.boss.dead){const bw2=Math.min(460,W*.6);hudPlate(c,W/2-bw2/2-8,64,bw2+16,26);bar(c,W/2-bw2/2,70,bw2,14,G.boss.hp/G.boss.maxhp,'#b3342a');c.fillStyle='#fff';c.font='bold 12px Georgia,serif';c.textAlign='center';c.fillText(G.boss.def.name.toUpperCase(),W/2,81);}
 if(G.banner){const a=Math.min(1,G.banner.t*1.5,(G.banner.max-G.banner.t)*3+.01);c.globalAlpha=clamp(a,0,1);c.textAlign='center';c.font='bold 24px Georgia,serif';c.lineWidth=5;c.strokeStyle='#000b';c.fillStyle='#ffe9a8';c.strokeText(G.banner.txt,W/2,H*.3);c.fillText(G.banner.txt,W/2,H*.3);c.globalAlpha=1;}
 if(!D){
  edgeArrow.lbl=[];for(const pt of G.portals)if(pt.life>0)edgeArrow(c,pt.x,pt.y,'#6fc3ff','Anchor');
  for(const o of G.watch||[])if(!o.cap&&Math.hypot(o.x-G.p.x,o.y-G.p.y)<2600)edgeArrow(c,o.x,o.y,'#ffe9a0','Watchtower');
  {const dn=Net.room&&Party.downMates?new Set(Party.downMates().map(m=>Party.entrOf(m.pr.z))):null; // a red rescue arrow replaces the usual one
 for(const en of WRLD.entr)if(!en.cleared&&!(dn&&dn.has(en))&&(!en.small||Math.hypot(en.x-G.p.x,en.y-G.p.y)<1700))edgeArrow(c,en.x,en.y,DUNGEONS[en.type].torch,Threat.name(en));}
 }else HudL.draw(c,'minimap',()=>drawMinimap(c));
 if(joy){c.strokeStyle='#ffffff55';c.lineWidth=2;c.beginPath();c.arc(joy.ox,joy.oy,50,0,TAU);c.stroke();const dx=joy.x-joy.ox,dy=joy.y-joy.oy,m=Math.hypot(dx,dy)||1,k=Math.min(m,50)/m;c.fillStyle='#ffffff55';c.beginPath();c.arc(joy.ox+dx*k,joy.oy+dy*k,20,0,TAU);c.fill();}
 if(p.hp/S.maxhp<.3){c.fillStyle=`rgba(160,0,0,${.12+.08*Math.sin(G.clk*6)})`;c.fillRect(0,0,W,H);}
 }
}

function render(){
 if(!G)return;
 const c=ctx;c.setTransform(DPR,0,0,DPR,0,0);c.clearRect(0,0,W,H);
 if(G.trans&&G.trans.ph===1){c.fillStyle='#050403';c.fillRect(0,0,W,H);c.fillStyle='#8a7a5a';c.font='600 15px Georgia,serif';c.textAlign='center';c.fillText(G.trans.label||'',W/2,H/2);c.textAlign='left';return;}
 const sh=G.shake>0?G.shake*10:0,sx=sh?(Math.random()-.5)*sh:0,sy=sh?(Math.random()-.5)*sh:0;
 const b3=$('#cam3d');if(b3){const sh3=typeof NO3D==='undefined'&&G.mode!=='hub'&&G.zone==='world'&&G.state!=='ended';if(b3.style.display!==(sh3?'block':'none'))b3.style.display=sh3?'block':'none';}
 if(typeof R3D!=='undefined'&&R3D.active()&&R3D.render()){c.setTransform(DPR,0,0,DPR,0,0);R3D.texts(c);}
 else{if(typeof R3D!=='undefined'&&R3D.cv&&R3D.cv.style.display!=='none')R3D.cv.style.display='none';
 c.save();
 c.setTransform(DPR*Z,0,0,DPR*Z,(-G.cam.x*Z+sx)*DPR,(-G.cam.y*Z+sy)*DPR);
 drawWorld(c);Tut.drawWorld(c);c.restore();
 c.setTransform(DPR,0,0,DPR,0,0);
 if(G.zone==='dg')drawLighting(c);else drawWorldTone(c);}
 if(G.p.flash>0){c.fillStyle=`rgba(200,20,20,${G.p.flash*.8})`;c.fillRect(0,0,W,H);}
 if(G.zone!=='world')c.drawImage(vig,0,0); // out in the world the tone textures carry the vignette
 drawHUD(c);if(!G.ms||G.ms.mode==='exped')drawOpsHUD(c);else Mission.hud(c);drawPartyHUD(c);Terr.hud(c);Eco.hud(c);Ability.hud(c);Champ.hud(c);Squad.overlay(c);Tut.hud(c);
 if(G.trans){const a=transAlpha();if(a>0){c.fillStyle='rgba(5,4,3,'+a.toFixed(3)+')';c.fillRect(0,0,W,H);}}
}
