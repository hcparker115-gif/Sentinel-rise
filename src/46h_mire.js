/* ============================ Veilfen Mire: roster, camps and delves (zone 2 of the march, index 1) ============================
   The fen before the Sundering: drowned watchtowers, a sunken monastery and the root-caves of the Broodroot. Everything
   that lives here outside the Sealed Gateway is one of these. Old enemies asked for in the Mire are swapped for the
   nearest match; the Hollow out of the faults keep their own look.
   GRUNTS     Reedstalker (spear thrust, leap strike) · Gloomspitter (lobbed bile that leaves a slowing pool, body slam;
              swims) · Mudclaw (pincer snap, sideways shell charge) · Fen Leech (moves submerged, surfaces to bite, tail
              sweep; swims; can't be hit while under)
   ELITES     Lantern Hag (homing lantern hex, dread pulse that slows) · Rootback (rootfist slam that roots you, double arm
              sweep; bark turns frontal hits) · Brood Gloomspitter (triple bile, big slam)
   BOSSES     Bellkeeper (anchor cleave, toll shockwave in three rings; calls reedstalkers) · Mother of the Mire (crushing
              bite, tail sweep, amber lure that drags you in; swims; calls gloomspitters)
   Every attack plays its painted frames; every creature flinches with its hit-reaction frames. */
E('vf_reed',{name:'Reedstalker',h:108,hp:24,speed:84,dmg:7,r:15,xp:1,gold:.35,col:'#5a7a4a',wai:'vf_reed',wf:'vf_reed',nt:1});
E('vf_spit',{name:'Gloomspitter',h:62,hp:30,speed:44,dmg:7,r:20,xp:2,gold:.4,col:'#5a6040',wai:'vf_spit',wf:'vf_spit',nt:1,swim:1,ai2:'ranged'});
E('vf_crab',{name:'Mudclaw',h:56,hp:34,speed:92,dmg:8,r:22,xp:2,gold:.4,col:'#7a5a40',wai:'vf_crab',wf:'vf_crab',nt:1});
E('vf_leech',{name:'Fen Leech',h:70,hp:28,speed:62,dmg:7,r:18,xp:2,gold:.35,col:'#6a6a50',wai:'vf_leech',wf:'vf_leech',nt:1,swim:1});
E('vf_hag',{name:'Lantern Hag',h:120,hp:340,speed:52,dmg:13,r:20,xp:26,gold:7,col:'#8a8a50',elite:true,wai:'vf_hag',wf:'vf_hag',nt:1});
E('vf_root',{name:'Rootback',h:150,hp:600,speed:44,dmg:18,r:30,xp:30,gold:7,col:'#6a5030',elite:true,wai:'vf_root',wf:'vf_root',nt:1,guard:.6});
E('vf_brood',{name:'Brood Gloomspitter',h:118,hp:520,speed:40,dmg:14,r:34,xp:30,gold:7,col:'#7a7040',elite:true,wai:'vf_brood',wf:'vf_spit',nt:1,swim:1,flt:'saturate(1.25) brightness(1.08)'});
E('vf_bell',{name:'The Bellkeeper',h:176,hp:5600,speed:58,dmg:28,r:32,xp:210,gold:58,col:'#7a6a40',boss:true,summon:'vf_reed',wai:'vf_bell',wf:'vf_bell',nt:1});
E('vf_mother',{name:'Mother of the Mire',h:158,hp:6800,speed:54,dmg:30,r:58,xp:220,gold:62,col:'#5a5a40',boss:true,summon:'vf_spit',wai:'vf_mother',wf:'vf_mother',nt:1,swim:1});
E('vf_tower',{name:'Fen Watchpost',h:120,hp:240,speed:0,dmg:9,r:26,xp:8,gold:2,col:'#5a6a4a',struct:true,nt:1});
const MIRE_IDS=['vf_reed','vf_spit','vf_crab','vf_leech','vf_hag','vf_root','vf_brood','vf_bell','vf_mother','vf_tower'];
for(const k of MIRE_IDS)ENEMIES[k].gl=['rgba(200,230,120,.5)','rgba(180,215,110,.36)'];
ROSTERS[1]={ids:MIRE_IDS,tut:false,pool:[['vf_reed',10,0],['vf_spit',6,20],['vf_crab',5,40],['vf_leech',4,60]],
 keep:(id,d)=>!!(d.efr||/^h_/.test(id)),
 sub(id,d,o){if(d.boss)return o.dg||o.isDgBoss?'vf_bell':Wilds.capital()?'vf_bell':'vf_mother';
  if(d.elite)return rpick(Math.random,['vf_hag','vf_root','vf_brood']);
  if(d.ai==='ranged'||d.ai==='thornbow')return 'vf_spit';
  if(d.tank||d.heavy||d.hp>=40)return 'vf_crab';
  if(d.speed>=90||d.ai==='charge')return 'vf_crab';
  return Math.random()<.2?'vf_leech':'vf_reed';},
 boss:cap=>cap?'vf_bell':'vf_mother'};

const VA=[12,13,14,15],VB=[16,17,18,19],VC=[21,22,23],VCOL='#e8e080',VHOT='#ffb050',BILE='#c8b848';
Object.assign(Wilds,{
 vhit(e,b){if(e.flash>.04&&(b.hr||0)<G.clk&&!e.an){b.hr=G.clk+1.1;this.play(e,VC,.42);}},
 vObj(e,b,dt,tg,d,ux,go,stay){b.ob=(b.ob||0)-dt;if(d<e.r+40&&b.ob<=0){b.ob=1.1;this.fc(e,ux);this.play(e,VA,.55);}return d<e.r+20?stay:go;},
 /* a lobbed blob: flies in an arc over dur seconds, then calls land() */
 lob(e,x1,y1,dur,col,land){(G.vlob=G.vlob||[]).push({x0:e.x+(e.face||1)*e.r*.6,y0:e.y-e.h*.45,x1,y1,t:0,dur,col,land});},
 lobTick(dt){const L=G&&G.vlob;if(!L||!L.length)return;for(const o of L){o.t+=dt;if(o.t>=o.dur&&!o.done){o.done=1;try{o.land(o);}catch(_){}}}G.vlob=L.filter(o=>!o.done);},
 lobDraw(c){for(const o of G.vlob||[]){const u=Math.min(1,o.t/o.dur),x=o.x0+(o.x1-o.x0)*u,gy=o.y0+(o.y1-o.y0)*u,y=gy-Math.sin(u*Math.PI)*90;
  c.save();c.globalAlpha=.3;c.fillStyle='#000';c.beginPath();c.ellipse(o.x0+(o.x1-o.x0)*u,o.y0+(o.y1+18-o.y0)*u,8,3,0,0,TAU);c.fill();c.globalAlpha=1;
  c.shadowColor=o.col;c.shadowBlur=12;c.fillStyle=o.col;c.beginPath();c.arc(x,y,7,0,TAU);c.fill();c.restore();}},
 /* the Mother's amber lure drags whoever is caught toward her */
 lureTick(dt){for(const e of G.enemies){if(e.dead||!e.wb||!(e.wb.lure>G.clk))continue;const p=G.p;if(Math.hypot(p.x-e.x,p.y-e.y)<560&&!p.down){this.shove(e.x,e.y,-95*dt);}}}});

Object.assign(Wilds.AI,{
 vf_reed(e,b,dt,tg,d,ux,uy,go,stay,side){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const sp0=e.def.speed,a=Math.atan2(uy,ux);
  if(b.s==='leap'){if(b.t>.42){b.s='go';b.t=0;this.play(e,[19],.35);for(const q of this.near(b.px,b.py,64)){this.hurt(q,e.dmg*1.2,e);}spark(b.px,b.py,'#b8c890',10,140);b.lock=.35;b.lockMv=stay;}return {mx:b.lx,my:b.ly,sp:b.lsp};}
  if(!e.tut&&b.cd<=0&&d>140&&d<300){b.cd=rand(4.2,5.4);this.fc(e,ux,1.2);const px=tg.x,py=tg.y,L=Math.hypot(px-e.x,py-e.y)||1;b.px=px;b.py=py;b.lx=(px-e.x)/L;b.ly=(py-e.y)/L;b.lsp=L/.42;
   this.play(e,[16],.45);this.tel({k:'ring',x:px,y:py,r:64,at:.45,col:VHOT,fire:()=>{b.s='leap';b.t=0;this.play(e,[17,18],.42);}});b.lock=.45;b.lockMv=stay;return stay;}
  b.th=(b.th||0)-dt;if(d<e.r+72&&b.th<=0){b.th=rand(1.7,2.1);this.fc(e,ux);this.play(e,VA,.6);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+84,w:26,at:.32,col:VCOL,fire:()=>this.strike(e,a,e.r+84,.9,e.dmg*1.1)});b.lock=.6;b.lockMv=stay;return stay;}
  if(d<200&&d>e.r+50){b.dir=b.dir||(Math.random()<.5?1:-1);const m=side(b.dir);m.mx+=ux*.6;m.my+=uy*.6;return m;}
  e.fast=d>320;return {mx:ux,my:uy,sp:sp0*(e.fast?1.3:1)};},
 vf_spit(e,b,dt,tg,d,ux,uy,go,stay,side,D,big){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const sp0=e.def.speed,a=Math.atan2(uy,ux);b.sl=(b.sl||0)-dt;
  if(d<e.r+(big?70:48)&&b.sl<=0){b.sl=big?3:2.6;this.play(e,VB,big?.9:.7);this.tel({k:'ring',x:e.x,y:e.y,r:e.r+(big?90:58),at:big?.55:.45,col:VCOL,fire:o=>{this.strike(e,0,o.r,TAU,e.dmg*1.2,big?110:70);spark(e.x,e.y,BILE,14,160);if(big)G.shake=Math.max(G.shake||0,.2);}});b.lock=big?.9:.7;b.lockMv=stay;return stay;}
  const m=d<200?{mx:-ux*.6,my:-uy*.6,sp:sp0}:d>380?go:{mx:-uy*.3*(b.dir||1),my:ux*.3*(b.dir||1),sp:sp0*.5};if(Math.random()<.005)b.dir=-(b.dir||1);
  if(b.cd>0||d>540)return m;b.cd=big?rand(3.6,4.2):rand(3.4,4.2);this.fc(e,ux,1);this.play(e,VA,.95);
  const shots=big?[-1,0,1]:[0];for(const k of shots){const tx=tg.x+(k?-uy*80*k:0),ty=tg.y+(k?ux*60*k:0);
   this.tel({k:'ring',x:tx,y:ty,r:big?62:54,at:.95,col:BILE});this.tel({k:'line',x:e.x,y:e.y,a:0,len:0,w:0,at:.5,col:'rgba(0,0,0,0)',fire:()=>this.lob(e,tx,ty,.45,BILE,()=>{
    for(const q of this.near(tx,ty,big?62:52))this.hurt(q,e.dmg*(big?1:.8),e);this.cloud(tx,ty,big?66:52,e.dmg*.55,3,BILE,'vf_spit');spark(tx,ty,BILE,10,120);})});}
  b.lock=.95;b.lockMv=stay;return stay;},
 vf_brood(e,b,dt,tg,d,ux,uy,go,stay,side,D){b.hatch=(b.hatch===undefined?6:b.hatch)-dt;
  if(b.hatch<=0&&!e.dormant){b.hatch=rand(10,13);if(G.enemies.filter(o=>!o.dead&&o.brood===e).length<4){for(let i=0;i<2;i++){const aa=rand(0,TAU),x=e.x+Math.cos(aa)*80,y=e.y+Math.sin(aa)*55;if(G.zone==='dg'&&!dgIn(G.dg,x,y))continue;const s=makeEnemy('vf_spit',x,y,{dg:e.dg,room:e.room,tier:e.tier});s.brood=e;G.enemies.push(s);}spark(e.x,e.y-30,'#ffc860',16,160);}}
  return Wilds.AI.vf_spit.call(this,e,b,dt,tg,d,ux,uy,go,stay,side,D,true);},
 vf_crab(e,b,dt,tg,d,ux,uy,go,stay,side){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const sp0=e.def.speed,a=Math.atan2(uy,ux);
  if(b.s==='ch'){e.fast=true;if(b.t>.5){b.s='go';b.t=0;this.play(e,[19],.35);b.lock=.35;b.lockMv=stay;}if(!b.hit&&this.strike(e,Math.atan2(b.ly,b.lx),e.r+22,2.2,e.dmg*1.4,60))b.hit=1;return {mx:b.lx,my:b.ly,sp:sp0*3.4};}
  if(!e.tut&&b.cd<=0&&d>120&&d<320){b.cd=rand(3,4);this.fc(e,ux,1);b.lx=ux;b.ly=uy;this.play(e,[16,17],.5);this.tel({k:'line',x:e.x,y:e.y,a,len:sp0*3.4*.5,w:e.r*1.6,at:.5,col:VHOT,fire:()=>{b.s='ch';b.t=0;b.hit=0;this.play(e,[18],.5);}});b.lock=.5;b.lockMv=stay;return stay;}
  b.sn=(b.sn||0)-dt;if(d<e.r+46&&b.sn<=0){b.sn=1.2;this.fc(e,ux);this.play(e,VA,.55);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+52,w:1.6,at:.3,col:VCOL,fire:()=>this.strike(e,a,e.r+52,1.6,e.dmg*1.2)});b.lock=.55;b.lockMv=stay;return stay;}
  b.dir=b.dir||(Math.random()<.5?1:-1);if(Math.random()<.008)b.dir=-b.dir;if(d<e.r+80)return go;if(d<260){const m=side(b.dir);m.mx+=ux*.45;m.my+=uy*.45;m.sp=sp0;e.fast=true;return m;}
  return go;},
 vf_leech(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj){e.hid=false;return this.vObj(e,b,dt,tg,d,ux,go,stay);}const a=Math.atan2(uy,ux);
  if(b.sub===undefined){b.sub=1;e.hid=true;}
  if(e.hid){if(d<130&&b.cd<=0&&!e.tut){e.hid=false;b.cd=rand(2.6,3.4);b.up=G.clk+2.4;spark(e.x,e.y,'#9ac0b0',14,150);this.fc(e,ux,.9);this.play(e,VA,.7);
    this.tel({k:'line',x:e.x,y:e.y,a,len:150,w:30,at:.36,col:VHOT,fire:()=>{if(this.strike(e,a,150,.8,e.dmg*1.6)&&Math.hypot(G.p.x-e.x,G.p.y-e.y)<170)G.p.slowT=Math.max(G.p.slowT||0,G.clk+1.4);}});b.lock=.7;b.lockMv=stay;return stay;}
   return {mx:ux,my:uy,sp:e.def.speed*(d<130?.6:1.25)};}
  this.vhit(e,b);
  if(G.clk>(b.up||0)&&d>90){e.hid=true;spark(e.x,e.y,'#9ac0b0',8,90);return go;}
  b.ts=(b.ts||0)-dt;if(d<e.r+64&&b.ts<=0){b.ts=1.8;this.play(e,VB,.7);this.tel({k:'ring',x:e.x,y:e.y,r:e.r+68,at:.42,col:VCOL,fire:o=>this.strike(e,0,o.r,TAU,e.dmg*1.1,80)});b.lock=.7;b.lockMv=stay;return stay;}
  return d<e.r+40?stay:{mx:ux,my:uy,sp:e.def.speed*.6};},
 vf_hag(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const sp0=e.def.speed,a=Math.atan2(uy,ux);b.pu=(b.pu===undefined?3:b.pu)-dt;
  if(b.pu<=0&&d<250){b.pu=rand(6,8);this.play(e,VB,1.1);this.tel({k:'ring',x:e.x,y:e.y,r:240,at:.75,col:'#ffc860',fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*1.1,e);if(q.me){G.p.slowT=Math.max(G.p.slowT||0,G.clk+2.2);banner('Dread!',.8);}}spark(o.x,o.y-30,'#ffd070',24,240);}});b.lock=1.1;b.lockMv=stay;return stay;}
  const m=d<240?{mx:-ux*.8,my:-uy*.8,sp:sp0}:d>420?go:{mx:-uy*.4*(b.dir||1),my:ux*.4*(b.dir||1),sp:sp0*.6};if(Math.random()<.004)b.dir=-(b.dir||1);
  if(b.cd>0||d>600)return m;b.cd=rand(2.2,2.8);this.fc(e,ux,1.1);this.play(e,VA,1);
  this.tel({k:'line',x:e.x,y:e.y,a,len:120,w:14,at:.55,col:'#ffc860',fire:()=>{const aa=Math.atan2(tg.y-22-(e.y-e.h*.6),tg.x-e.x);this.shoot(e,aa,170,'lantern',e.dmg*1.3,{home:1,life:5});}});b.lock=1;b.lockMv=stay;return stay;},
 vf_root(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const a=Math.atan2(uy,ux);
  if(b.cd>0)return d<e.r+40?stay:go;
  if(d<e.r+90&&b.ab++%2){b.cd=rand(2,2.6);this.fc(e,ux,1);this.play(e,VB,.95);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+96,w:2.8,at:.52,col:VHOT,fire:()=>this.strike(e,a,e.r+96,2.8,e.dmg*1.3,110)});b.lock=.95;b.lockMv=stay;return stay;}
  if(d<e.r+150){b.ab++;b.cd=rand(2.4,3);this.fc(e,ux,1.2);this.play(e,VA,1.15);const px=e.x+ux*Math.min(d,e.r+90),py=e.y+uy*Math.min(d,e.r+90)*.8;
   this.tel({k:'ring',x:px,y:py,r:84,at:.62,col:VHOT,fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*1.5,e);if(q.me){G.p.rootT=G.clk+1.1;banner('Rooted!',.8);}}G.shake=Math.max(G.shake||0,.22);spark(o.x,o.y,'#a08060',20,220);}});b.lock=1.15;b.lockMv=stay;return stay;}
  return go;},
 vf_bell(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const a=Math.atan2(uy,ux);b.call=(b.call===undefined?10:b.call)-dt;
  if(b.call<=0&&e.hp<e.maxhp*.6){b.call=rand(15,18);banner('The drowned bell tolls: reedstalkers answer!',1.6);for(let i=0;i<3;i++){const aa=i/3*TAU+rand(0,1),x=e.x+Math.cos(aa)*150,y=e.y+Math.sin(aa)*110;if(G.zone==='dg'&&!dgWalk(G.dg,x,y,16,8))continue;G.enemies.push(makeEnemy('vf_reed',x,y,{dg:e.dg,room:e.room,tier:e.tier}));}}
  if(b.cd>0)return d<e.r+70?stay:go;
  if(d<e.r+120&&b.ab%3!==2){b.ab++;b.cd=rand(2.2,2.8);this.fc(e,ux,1.3);this.play(e,VA,1.25);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+160,w:64,at:.7,col:VHOT,fire:()=>{this.strike(e,a,e.r+160,.9,e.dmg*2);G.shake=Math.max(G.shake||0,.3);spark(e.x+ux*120,e.y+uy*80,'#e0c080',20,240);}});b.lock=1.25;b.lockMv=stay;return stay;}
  if(d<440){b.ab++;b.cd=rand(3,3.6);this.fc(e,ux,1.6);this.play(e,VB,1.4);
   [140,240,340].forEach((r,i)=>this.tel({k:'arc',x:e.x,y:e.y,a,r,w:1.3,at:.75+i*.18,col:i===2?VHOT:'#ffd890',fire:()=>{for(const q of this.near(e.x,e.y,r+14)){const qa=Math.atan2(q.y-e.y,q.x-e.x),da=Math.abs(((qa-a+Math.PI*3)%TAU)-Math.PI),dd=Math.hypot(q.x-e.x,(q.y-e.y)*1.25);if(da<.75&&dd>r-110){this.hurt(q,e.dmg*.9,e);if(q.me)G.p.slowT=Math.max(G.p.slowT||0,G.clk+1);}}if(i===0)G.shake=Math.max(G.shake||0,.2);}}));
   b.lock=1.4;b.lockMv=stay;return stay;}
  return go;},
 vf_mother(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.vObj(e,b,dt,tg,d,ux,go,stay);this.vhit(e,b);const a=Math.atan2(uy,ux);b.lu=(b.lu===undefined?7:b.lu)-dt;
  if(b.lu<=0&&d>160&&d<520){b.lu=rand(12,15);b.lure=G.clk+1.7;this.fc(e,ux,2);this.play(e,[12,12,13,13],1.7);banner('The amber lure pulls you in!',1.4);this.tel({k:'ring',x:e.x,y:e.y,r:90,at:1.7,col:'#ffc040'});b.cd=0;b.ab=0;b.lock=1.7;b.lockMv=stay;return stay;}
  if(b.cd>0)return d<e.r+60?stay:go;
  const behind=Math.cos(a)*(e.face||1)<-.2;
  if(d<e.r+130&&(behind||b.ab%3===2)){b.ab++;b.cd=rand(2.2,2.8);this.play(e,VB,1.15);this.tel({k:'ring',x:e.x,y:e.y,r:e.r+135,at:.62,col:VHOT,fire:o=>{this.strike(e,0,o.r,TAU,e.dmg*1.4,120);G.shake=Math.max(G.shake||0,.25);}});b.lock=1.15;b.lockMv=stay;return stay;}
  if(d<e.r+100){b.ab++;b.cd=rand(1.8,2.4);this.fc(e,ux,1.1);this.play(e,VA,1);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+120,w:80,at:.55,col:VHOT,fire:()=>{this.strike(e,a,e.r+120,1,e.dmg*2.2);spark(e.x+ux*80,e.y+uy*50,'#e8d0a0',16,200);}});b.lock=1;b.lockMv=stay;return stay;}
  e.fast=d>360;return {mx:ux,my:uy,sp:e.def.speed*(e.fast?1.35:1)};}});

/* leeches under the water: a ripple and a fin instead of the body; the brood's tint */
{const _d=Wilds.draw.bind(Wilds);Wilds.draw=function(c,e,eh){
  if(e.hid&&e.def.wai==='vf_leech'){const t=G.clk*3+(e.ph||0);c.save();c.globalAlpha=.75;c.strokeStyle='rgba(170,210,200,.7)';c.lineWidth=2;
   for(let i=0;i<3;i++){const r=e.r*(.6+((t*.25+i/3)%1)*1.1);c.globalAlpha=.7*(1-((t*.25+i/3)%1));c.beginPath();c.ellipse(e.x,e.y,r,r*.42,0,0,TAU);c.stroke();}
   c.globalAlpha=.85;c.fillStyle='#3a3a30';c.beginPath();c.moveTo(e.x-10,e.y);c.quadraticCurveTo(e.x,e.y-16-Math.sin(t)*3,e.x+12,e.y);c.closePath();c.fill();c.restore();return true;}
  return _d(c,e,eh);};}
{const _u=Relic.update.bind(Relic);Relic.update=dt=>{_u(dt);if(G){Wilds.lobTick(dt);Wilds.lureTick(dt);}};const _dr=Relic.draw.bind(Relic);Relic.draw=c=>{_dr(c);if(G)Wilds.lobDraw(c);};}

/* ---------- Library ---------- */
{const VL=(id,o)=>Object.assign({zone:1,src:'sheet',art:'assets/sp/'+(o.img||id)+'_art.webp',port:'assets/sp/'+(o.img||id)+'_portrait.webp'},o);
Object.assign(LORE,{
 vf_reed:VL('vf_reed',{research:{kills:14,lore:20,gold:60},cls:'Veilfen • Fen creature',tag:'Mire 01',q:'The reeds lean the wrong way. That is the only warning you get.',
  p:['Reedstalkers hunt the shallows between the boardwalks, standing still among the reeds until something comes close. Then the spear comes first.','From a few strides off they leap onto a marked spot; up close they thrust.'],
  notes:[['Role','Ambusher'],['Tell','A ring where it will land; a short line before the thrust'],['Counter','Step out of the ring, then punish the landing']],
  data:[['Health','24 (scales with the zone)'],['Spear thrust','1.3× damage'],['Leap strike','1.5× damage in a ring'],['Speed','Quick']],where:'All over Veilfen Mire.'}),
 vf_spit:VL('vf_spit',{research:{kills:10,lore:20,gold:60},cls:'Veilfen • Fen creature',tag:'Mire 02',q:'It does not chase. It waits for you to stand still.',
  p:['Gloomspitters sit in the pools and lob bile from their swollen throats. Where it lands the water turns foul and drags at your feet.','Get close and it hops and slams down hard. They swim, so water does not stop them.'],
  notes:[['Role','Ranged'],['Tell','The throat swells; a ring marks where the bile will land'],['Counter','Keep moving; close in and leave before the slam']],
  data:[['Health','30 (scales with the zone)'],['Bile spit','Lobbed · leaves a slowing pool'],['Body slam','Ring around it · knockback'],['Swims','Yes']],where:'In the pools and channels of the Mire.'}),
 vf_crab:VL('vf_crab',{research:{kills:10,lore:20,gold:60},cls:'Veilfen • Fen creature',tag:'Mire 03',q:'Shells under every wreck, and something living in each one.',
  p:['Mudclaws scuttle sideways round you, snapping when you turn your back, then charge shell-first across the mud.'],
  notes:[['Role','Skirmisher'],['Tell','A wide line before the shell charge'],['Counter','Sidestep the charge; hit it while it brakes']],
  data:[['Health','34 (scales with the zone)'],['Pincer snap','1.2× damage'],['Shell charge','1.4× damage · knockback']],where:'Middens and wrecks across the Mire.'}),
 vf_leech:VL('vf_leech',{research:{kills:10,lore:20,gold:60},cls:'Veilfen • Fen creature',tag:'Mire 04',q:'Count the ripples. If there is one more than there should be, run.',
  p:['Fen Leeches travel under the water, where nothing can touch them. Close in and they surface to bite, and the wound drags you down.','Once up they whip their tails round before slipping back under.'],
  notes:[['Role','Ambusher'],['Tell','A moving ripple, then a line before the bite'],['Counter','Hit it while it is up; it cannot be struck underwater']],
  data:[['Health','28 (scales with the zone)'],['Lunge bite','1.6× damage · slows'],['Tail sweep','Ring · knockback'],['Submerged','Cannot be hit']],where:'Pools, channels and flooded halls.'}),
 vf_hag:VL('vf_hag',{research:{kills:2,lore:60,gold:180},cls:'Veilfen • Elite',tag:'Lantern witch',q:'Her lanterns burn with what she took from the drowned.',
  p:['The Lantern Hag keeps the sunken shrines. Her hex flies after you; her dread pulse leaves your legs like lead.'],
  notes:[['Role','Caster'],['Tell','She lifts the staff for the hex; raises the lantern for the pulse'],['Counter','Break line of sight from the hex; leave the ring before the pulse']],
  data:[['Health','340 (scales with the zone)'],['Lantern hex','Homing · 1.3× damage'],['Dread pulse','Ring around her · slows for 2 s']],where:'Leading camps and guarding shrines.'}),
 vf_root:VL('vf_root',{research:{kills:2,lore:60,gold:180},cls:'Veilfen • Elite',tag:'Living root',q:'The cypress walked. Nobody believed the shepherds either.',
  p:['Rootbacks are old cypress given a will. Their bark turns blows from the front.','The rootfist slam pins you to the ground; the double arm sweep throws you clear.'],
  notes:[['Role','Tank'],['Tell','A raised fist and a ring; arms drawn back before the sweep'],['Counter','Hit it from the side or behind']],
  data:[['Health','600 (scales with the zone)'],['Bark','Frontal hits deal 40% less'],['Rootfist slam','1.5× damage · roots 1.1 s'],['Arm sweep','Very wide · knockback']],where:'Dens and camps of the Mire.'}),
 vf_brood:VL('vf_brood',{img:'vf_spit',research:{kills:2,lore:60,gold:180},cls:'Veilfen • Elite',tag:'Brood mother',q:'Its sac glows amber. Every egg in the cave answers.',
  p:['A Gloomspitter grown huge on the brood. It spits three blobs at once, slams hard, and its sac hatches new spitters while it lives.'],
  notes:[['Role','Ranged · summoner'],['Tell','Three rings for the spit; a wide ring for the slam'],['Counter','Kill it before the hatchlings pile up']],
  data:[['Health','520 (scales with the zone)'],['Triple bile','3 lobs · slowing pools'],['Hatch','2 Gloomspitters, up to 4']],where:'The Gullet and the Spitter Pools.'}),
 vf_bell:VL('vf_bell',{research:{kills:1,lore:120,gold:320},cls:'Veilfen • Boss',tag:'Drowned warden',q:'He still rings the hours for a monastery that sank a hundred years ago.',
  p:['The Bellkeeper walks the flooded belfry in a bronze bell helm, an anchor for a maul. His cleave splits the floor; his toll rolls out in three rings.','Wounded, he tolls the drowned bell and reedstalkers come.'],
  notes:[['Role','Boss'],['Tell','The anchor goes high for the cleave; he bows his head for the toll'],['Counter','Step off the cleave line; get inside the toll rings or out past them']],
  data:[['Health','5,600 (scales with the zone)'],['Anchor cleave','2× damage'],['Toll shockwave','3 rings in a cone · slows'],['Calls','Reedstalkers below 60%']],where:'The Drowned Belfry, and the Mire\'s capital.'}),
 vf_mother:VL('vf_mother',{research:{kills:1,lore:140,gold:360},cls:'Veilfen • Boss',tag:'Salamander queen',q:'The light on her lure is the last thing most of the fen ever sees.',
  p:['The Mother of the Mire nests at the bottom of the Broodroot, cypress growing from her back. She bites, she sweeps her tail behind her, and her amber lure drags you toward her jaws.','Gloomspitters hatch around her. She swims.'],
  notes:[['Role','World boss'],['Tell','The lure glows; a wide line before the bite; a ring for the tail'],['Counter','Fight the pull sideways; never stand behind her']],
  data:[['Health','6,800 (scales with the zone)'],['Crushing bite','2.2× damage'],['Tail sweep','Ring · knockback'],['Amber lure','Pulls you in for 1.7 s'],['Calls','Gloomspitters']],where:'The world boss of Veilfen Mire, and the heart of the Broodroot Depths.'})});}

/* ---------- camps: six painted lairs (coordinates in the painting's own pixels) ---------- */
BCZ[1]={mi:[7,8,9,10],ma:[11,12]};
Object.assign(BCG,{"7":{"w":530,"h":396,"g":[{"x":380,"y":4,"w":125,"h":267,"base":266,"arch":[[470,96]],"nm":"Reed watchtower"}]},"8":{"w":560,"h":334,"g":[]},"9":{"w":552,"h":388,"g":[]},"10":{"w":530,"h":412,"g":[]},
 "11":{"w":562,"h":412,"g":[{"x":58,"y":6,"w":151,"h":202,"base":205,"arch":[[132,92]],"nm":"Bell tower"},{"x":310,"y":50,"w":219,"h":201,"base":248,"arch":[[368,64],[430,64]],"nm":"Watch gate"}]},"12":{"w":580,"h":412,"g":[]}});
{const V={
 7:{name:'Reedfang Roost',yard:[290,272],lead:[300,262],boss:'vf_root',spots:[[240,252],[340,250],[300,300],[200,290],[380,296],[270,222]],mobs:['vf_reed','vf_reed','vf_reed','vf_spit','vf_reed'],
   occ:[[30,40,300,252,248],[270,110,385,186,183],[0,290,530,396,390],[430,150,530,335,330]],solid:[[110,215,40],[200,170,44],[320,150,30],[160,252,20]]},
 8:{name:'Spitter Pools',yard:[290,275],lead:[300,262],boss:'vf_brood',spots:[[230,255],[350,262],[290,322],[200,300],[420,322],[330,228]],mobs:['vf_spit','vf_spit','vf_spit','vf_reed','vf_leech'],
   occ:[[100,62,540,200,196],[0,170,150,320,300],[60,295,190,396,378],[370,272,540,396,382]],solid:[[175,215,32],[225,215,34],[262,213,24],[390,272,36],[450,275,42],[505,275,28],[100,262,28],[470,352,28],[465,226,22],[70,242,38],[130,336,32]]},
 9:{name:'Mudclaw Midden',yard:[290,285],lead:[300,270],boss:'vf_root',spots:[[220,265],[370,262],[290,322],[160,300],[420,310],[330,236]],mobs:['vf_crab','vf_crab','vf_crab','vf_crab','vf_leech'],
   occ:[[180,8,560,186,180],[55,150,212,276,270],[395,150,522,276,268],[40,290,180,382,372],[300,282,540,396,390]],solid:[[115,205,40],[100,250,35],[440,200,38],[475,260,35],[330,150,60],[440,120,50],[410,352,50]]},
 10:{name:'Lantern Hollow',yard:[300,300],lead:[275,262],boss:'vf_hag',extra:['vf_root'],spots:[[250,300],[350,300],[300,345],[200,330],[420,330],[400,262]],mobs:['vf_reed','vf_reed','vf_spit','vf_leech'],
   occ:[[0,0,240,300,298],[380,40,530,240,236],[130,240,250,412,400],[200,322,520,412,405]],solid:[[110,215,50],[175,300,24],[460,290,26],[232,332,20]]},
 11:{name:'Drowned Watch',yard:[290,252],lead:[240,232],boss:'vf_root',esc:['vf_hag','vf_brood'],spots:[[200,252],[350,252],[290,296],[150,270],[420,286],[260,216],[330,216],[230,302],[380,306],[300,332],[180,302]],
   mobs:['vf_reed','vf_reed','vf_reed','vf_reed','vf_reed','vf_crab','vf_crab','vf_spit','vf_spit','vf_leech'],
   occ:[[0,80,140,300,290],[440,190,562,322,310],[30,300,230,412,372],[380,300,520,412,382]],solid:[[60,240,35],[500,270,35],[110,342,40],[470,346,40]]},
 12:{name:'Broodroot Nest',yard:[330,300],lead:[330,212],boss:'vf_brood',esc:['vf_hag','vf_root'],spots:[[250,300],[400,300],[320,345],[200,320],[460,320],[280,262],[380,266],[230,355],[420,350],[330,380],[170,290]],
   mobs:['vf_spit','vf_spit','vf_spit','vf_spit','vf_crab','vf_crab','vf_leech','vf_leech','vf_reed','vf_reed'],
   occ:[[0,0,580,200,190],[0,180,140,362,340],[470,190,580,382,350],[60,332,560,412,400]],solid:[[70,222,40],[520,242,40],[130,170,30]]}};
 const OFF={8:[0,62],9:[8,8]};
 for(const k in V){const A=V[k],[ox,oy]=OFF[k]||[0,0],P=p=>[p[0]-ox,p[1]-oy];A.yard=P(A.yard);A.lead=P(A.lead);A.spots=A.spots.map(P);A.occ=A.occ.map(o=>[o[0]-ox,o[1]-oy,o[2]-ox,o[3]-oy,(o[4]||o[3])-oy]);A.solid=A.solid.map(s=>[s[0]-ox,s[1]-oy,s[2]]);
  A.tower='vf_tower';A.archF='vf_reed';A.archS=[13,14,15];A.elites=['vf_hag','vf_root','vf_brood'];A.lt='a Lantern Hag, Rootback or Brood Gloomspitter';BCAMP[k]=A;}}

/* ---------- delves ---------- */
DUNGEONS.vf_gullet={name:'The Gullet',bf:1,tpl:'gullet',floor:'forest',wall:'#140e08',torch:'#ffb860',mobs:['vf_reed','vf_spit'],elite:'vf_brood',boss:'vf_brood',props:['p_crate'],bw:1,
 desc:'A hollow dead cypress, three chambers deep. Reed barricades at the mouth, a foul pool on a winding walkway, and a Brood Gloomspitter on its eggs.'};
DUNGEONS.vf_belfry={name:'The Drowned Belfry',bf:1,tpl:'belfry',floor:'ruins',wall:'#0e1214',torch:'#ffc070',mobs:['vf_reed','vf_spit','vf_leech'],elite:'vf_root',boss:'vf_bell',props:['p_crate'],bw:1,
 desc:'A half-sunken monastery of bells. Raised walkways over the flooded nave, a reliquary for the bold, the chainworks, and the Bellkeeper in his vault.'};
DUNGEONS.vf_brood={name:'Broodroot Depths',bf:1,tpl:'brood',floor:'forest',wall:'#120c08',torch:'#ffb050',mobs:['vf_reed','vf_spit','vf_crab','vf_leech'],elite:'vf_root',boss:'vf_mother',props:['p_crate'],bw:1,
 desc:'Ten chambers under the great cypress roots: boardwalks over leech water, egg nurseries, a Rootback\'s den, and the Mother of the Mire in her hollow.'};
BDelve.ZK[1]={maj:['vf_brood','vf_belfry','vf_belfry','vf_belfry'],sm:'vf_gullet'};
/* rooms: x,y,w,h in world units. wt: water [fx0,fy0,fx1,fy1]; br: walkable bridges, walkways and islands over it */
Object.assign(BDT,{
 gullet:{rooms:[
  {n:'Reed Gate',x:0,y:0,w:700,h:520,aw:1,m:[['vf_reed',.72,.36],['vf_reed',.76,.66]],wt:[[0,.78,.22,1]],
   pr:[['vp_reedgate',.46,.3,.75,0,110,30],['vp_reedgate',.46,.86,.75,1,110,30],['p_crate',.16,.3,.85],['p_barrel',.2,.38,.8]]},
  {n:'Souring Pool',x:940,y:-80,w:900,h:640,m:[['vf_spit',.22,.24],['vf_spit',.3,.82],['vf_spit',.82,.82],['vf_leech',.6,.78],['vf_leech',.55,.2]],
   wt:[[0,.1,1,1]],br:[[0,.44,.4,.6],[.32,.22,.48,.6],[.4,.22,.7,.38],[.62,.22,.78,.6],[.7,.44,1,.6]],pr:[['p_web',.2,.06,1]]},
  {n:'Brood Chamber',x:2080,y:-140,w:900,h:700,boss:['vf_brood',.5,.42,2.4],ch:[[.78,.62,2]],wt:[[0,.82,.2,1],[.82,.82,1,1]],
   pr:[['vp_eggs',.18,.26,1.1,0,90,30],['vp_eggs',.82,.24,1,1,90,30],['vp_sac',.14,.7,1,0,80,30],['vp_eggs',.86,.72,.9,1,80,28]]}]},
 belfry:{rooms:[
  {n:'Floodgate',x:160,y:1580,w:800,h:540,aw:1,m:[['vf_reed',.35,.4],['vf_reed',.65,.4]],wt:[[0,.0,.16,1],[.84,0,1,1]],
   pr:[['p_pillar',.24,.2,.85,0,40,24],['p_pillar',.76,.2,.85,0,40,24],['p_crate',.3,.8,.8],['p_barrel',.7,.82,.8],['bx_banner',.22,.005,1],['bx_banner',.78,.005,1]]},
  {n:'Sunken Nave',x:0,y:700,w:1200,h:640,m:[['vf_spit',.12,.3],['vf_spit',.62,.78],['vf_spit',.15,.82],['vf_reed',.6,.4],['vf_leech',.85,.75]],
   wt:[[0,.08,1,1]],br:[[.4,.4,.54,1],[.2,.3,.95,.52],[.21,0,.35,.52],[.8,0,.94,.52]],dc:[['dais',.47,.4,.12,.1]],
   pr:[['p_pillar',.08,.15,.85],['p_pillar',.3,.75,.85],['p_pillar',.7,.7,.85],['p_pillar',.95,.2,.85]]},
  {n:'Reliquary',x:-40,y:-160,w:720,h:620,boss:null,m:[['vf_hag',.5,.36],['vf_leech',.12,.8],['vf_leech',.88,.8]],ch:[[.5,.14,2]],wt:[[0,.56,.24,1],[.76,.56,1,1]],dc:[['rug',.5,.34,.3,.3]],
   pr:[['p_pillar',.2,.15,.85,0,40,24],['p_pillar',.8,.15,.85,0,40,24],['bx_banner',.5,.005,1]]},
  {n:'Chainworks',x:920,y:-200,w:840,h:660,m:[['vf_root',.5,.35],['vf_crab',.3,.25],['vf_crab',.7,.25]],wt:[[0,.62,1,1]],br:[[.08,.55,.24,1],[.4,.6,.6,.8]],
   pr:[['vp_wheel',.82,.46,1.6,0,150,60],['p_crate',.15,.2,.85],['p_barrel',.25,.15,.8]]},
  {n:'Bellkeeper\'s Vault',x:2000,y:-260,w:1000,h:820,boss:['vf_bell',.58,.5,.62],ch:[[.85,.2,2]],wt:[[0,.12,.1,1],[.9,.12,1,1],[0,.88,1,1]],br:[[0,.38,.12,.56]],dc:[['dais',.58,.5,.3,.22]],
   pr:[['vp_bell',.24,.32,1.5,0,200,70],['p_pillar',.15,.75,.85],['p_pillar',.84,.75,.85],['bx_banner',.4,.005,1],['bx_banner',.75,.005,1]]}],xl:[[1,3]]},
 brood:{rooms:[
  {n:'01 · Silt Entry',x:0,y:0,w:620,h:480,aw:1,m:[['vf_reed',.7,.3],['vf_reed',.75,.7]],wt:[[0,.66,.3,1],[.72,0,1,.28]],pr:[['p_web',.4,.05,1]]},
  {n:'02 · Forked Boardwalk',x:860,y:-40,w:900,h:560,m:[['vf_spit',.2,.25],['vf_spit',.8,.8],['vf_reed',.56,.5],['vf_leech',.25,.8]],wt:[[0,.1,1,1]],br:[[0,.4,1,.6],[.48,.4,.64,1]],
   pr:[['bx_banner',.5,.005,1]]},
  {n:'04 · Leech Channel',x:2000,y:-100,w:900,h:600,m:[['vf_leech',.3,.7],['vf_leech',.6,.8],['vf_leech',.8,.55],['vf_crab',.7,.15]],wt:[[0,.3,1,1]],br:[[0,.44,.18,.66],[.04,.22,.18,.66],[.43,.22,.59,1]]},
  {n:'06 · Lantern Shrine',x:2060,y:740,w:800,h:600,m:[['vf_hag',.5,.55],['vf_spit',.15,.25],['vf_leech',.85,.85]],wt:[[0,.14,1,1]],br:[[.25,.3,.75,.86],[.42,0,.58,.3],[0,.44,.25,.6]],dc:[['dais',.5,.58,.3,.3]]},
  {n:'07 · Rootback Den',x:960,y:760,w:800,h:640,m:[['vf_root',.5,.5],['vf_crab',.25,.7]],
   pr:[['p_roots',.2,.25,1.2,0,70,30],['p_roots',.8,.3,1.1,1,70,30],['p_log',.7,.8,1,0,90,26],['p_stump',.25,.82,1,0,40,24]]},
  {n:'03 · Shell Midden',x:-40,y:720,w:760,h:560,m:[['vf_crab',.3,.4],['vf_crab',.6,.35],['vf_crab',.5,.7],['vf_crab',.75,.65]],
   pr:[['p_rock3',.15,.25,1,0,60,26],['p_rock3',.3,.18,.9,1],['p_bones',.6,.2,.9],['p_rock2',.82,.3,.9,0,50,24],['p_bones',.2,.75,.9]]},
  {n:'05 · Egg Nursery',x:-40,y:1520,w:760,h:560,m:[['vf_spit',.3,.5],['vf_spit',.6,.45],['vf_spit',.5,.75]],ch:[[.85,.8,1]],
   pr:[['vp_eggs',.16,.26,1.1,0,90,30],['vp_eggs',.5,.2,1,1,90,30],['vp_sac',.82,.3,1,0,80,30],['vp_eggs',.18,.78,.9,1,80,28]]},
  {n:'09 · Molting Hall',x:960,y:1640,w:820,h:480,m:[['vf_reed',.3,.5],['vf_reed',.5,.45],['vf_reed',.7,.5],['vf_root',.5,.75]],
   pr:[['p_web',.2,.05,1],['p_web',.75,.05,1],['p_pillar',.1,.3,.85,0,40,24],['p_pillar',.9,.3,.85,0,40,24]]},
  {n:'08 · Sunken Cache',x:2020,y:1600,w:720,h:520,m:[['vf_leech',.6,.75],['vf_leech',.85,.8]],ch:[[.6,.24,2],[.8,.22,1]],wt:[[0,.52,1,1]],br:[[0,.4,.3,.7],[.32,.4,.48,1]],
   pr:[['p_pillar',.15,.2,.85,0,40,24],['p_crate',.92,.25,.8]]},
  {n:'10 · Mother\'s Hollow',x:900,y:2360,w:1700,h:1000,boss:['vf_mother',.5,.6,.6],ch:[[.9,.16,2]],wt:[[0,.3,1,1]],
   br:[[.04,.3,.96,.45],[.2,.45,.4,.7],[.3,.55,.75,.76],[.6,.45,.8,.95],[.05,.72,.35,.95],[.7,.8,.95,.95]],
   pr:[['vp_arch',.08,.2,1.1],['vp_eggs',.3,.2,1,0,90,30],['vp_eggs',.7,.18,1,1,90,30]]}],xl:[[0,5],[1,4],[4,7],[7,9]]}});

/* painted props from the delve studies */
const VPK={eggs:1.15,arch:1.05,bell:1.25,wheel:1.25,sac:1.1,reedgate:.75};
{const VP_AT={"reedgate":[0,0,209,242],"arch":[211,0,269,209],"wheel":[482,0,201,183],"bell":[685,0,210,163],"sac":[897,0,189,158],"eggs":[1088,0,127,103]};Load.get('vp:atlas','assets/sp/vp_atlas.webp',im=>{for(const n in VPK){const r=VP_AT[n];if(!r)continue;const c=scSlice(im,r);c.k=VPK[n];PROP['vp_'+n]=c;}WORLD_VER++;});}

/* water, bridges and boardwalks in painted delves */
{const _dress=BDelve.dress.bind(BDelve);BDelve.dress=function(D,r){_dress(D,r);const T=BDT[D.def.tpl];D.wat=[];D.brg=[];
  D.rooms.forEach((rm,i)=>{const q=T.rooms[i],R=f=>({x0:rm.x+rm.w*f[0],y0:rm.y+rm.h*f[1],x1:rm.x+rm.w*f[2],y1:rm.y+rm.h*f[3],room:i,sd:Math.floor(r()*1e6)});
   for(const f of q.wt||[])D.wat.push(R(f));for(const f of q.br||[])D.brg.push(R(f));});
  if(!D.wat.length){D.wat=null;D.brg=null;}};}
{const _g=BDelve.ground.bind(BDelve);BDelve.ground=function(c){const D=G.dg;if(D&&D.def.bw)BDelve.boardwalk(c,D);if(D&&D.wat)BDelve.water(c,D);_g(c);};}
Object.assign(BDelve,{
 vis(r){const cam=G.cam,vw=W/Z,vh=H/Z;return r.x1>cam.x-20&&r.x0<cam.x+vw+20&&r.y1>cam.y-20&&r.y0<cam.y+vh+40;},
 planks(c,b,horiz,rail){const w=b.x1-b.x0,h=b.y1-b.y0;c.fillStyle='rgba(0,0,0,.28)';c.fillRect(b.x0+4,b.y0+6,w,h);c.fillStyle='#5e4228';c.fillRect(b.x0,b.y0,w,h);
  c.strokeStyle='rgba(30,18,8,.55)';c.lineWidth=2;c.beginPath();if(horiz)for(let x=b.x0+18;x<b.x1;x+=22){c.moveTo(x,b.y0);c.lineTo(x+((x*7)%5)-2,b.y1);}else for(let y=b.y0+16;y<b.y1;y+=20){c.moveTo(b.x0,y);c.lineTo(b.x1,y+((y*7)%5)-2);}c.stroke();
  c.fillStyle='rgba(255,220,170,.09)';if(horiz)c.fillRect(b.x0,b.y0,w,3);else c.fillRect(b.x0,b.y0,3,h);
  if(rail){c.fillStyle='#3e2a18';if(horiz)for(let x=b.x0+14;x<b.x1-6;x+=70){c.fillRect(x,b.y0-10,6,14);c.fillRect(x,b.y1-6,6,12);}else for(let y=b.y0+14;y<b.y1-6;y+=70){c.fillRect(b.x0-4,y-12,6,16);c.fillRect(b.x1-2,y-12,6,16);}}},
 boardwalk(c,D){for(const f of D.corr.concat(D.floor.filter(x=>x.ra!==undefined))){const b={x0:f.x+18,y0:f.y+14,x1:f.x+f.w-18,y1:f.y+f.h-10};if(!this.vis(b))continue;
   const horiz=f.w>f.h;c.fillStyle='rgba(20,40,38,.85)';c.fillRect(f.x,f.y,f.w,f.h);this.planks(c,horiz?{x0:f.x,y0:f.y+22,x1:f.x+f.w,y1:f.y+f.h-22}:{x0:f.x+22,y0:f.y,x1:f.x+f.w-22,y1:f.y+f.h},horiz,1);}},
 water(c,D){const t=G.clk;
  for(const w of D.wat){if(!this.vis(w))continue;const ww=w.x1-w.x0,hh=w.y1-w.y0;
   const g=c.createLinearGradient(0,w.y0,0,w.y1);g.addColorStop(0,'#17302c');g.addColorStop(1,'#21423b');c.fillStyle=g;c.fillRect(w.x0,w.y0,ww,hh);
   c.fillStyle='rgba(90,160,140,.10)';c.fillRect(w.x0,w.y0,ww,6);c.strokeStyle='rgba(10,20,16,.5)';c.lineWidth=3;c.strokeRect(w.x0+1.5,w.y0+1.5,ww-3,hh-3);
   const r=mulberry(w.sd);c.save();c.beginPath();c.rect(w.x0,w.y0,ww,hh);c.clip();
   for(let i=0;i<Math.ceil(ww*hh/26000);i++){const x=w.x0+r()*ww,y=w.y0+r()*hh,k=(t*.3+r())%1;c.strokeStyle=`rgba(150,210,190,${.25*(1-k)})`;c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,8+k*26,(8+k*26)*.4,0,0,TAU);c.stroke();}
   for(let i=0;i<Math.ceil(ww*hh/40000);i++){const x=w.x0+r()*ww,y=w.y0+r()*hh,s=8+r()*9;c.fillStyle='#4f7a3a';c.beginPath();c.ellipse(x,y,s,s*.55,0,.3,TAU-.2);c.lineTo(x,y);c.fill();c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.ellipse(x-s*.3,y-s*.15,s*.3,s*.15,0,0,TAU);c.fill();}
   for(let i=0;i<Math.ceil((ww+hh)/90);i++){const e=r()<.5,x=e?w.x0+r()*ww:(r()<.5?w.x0+6:w.x1-6),y=e?(r()<.5?w.y0+8:w.y1-4):w.y0+r()*hh;c.strokeStyle='#6a7a3a';c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+k*4,y);c.lineTo(x+k*4+(k-1)*3,y-18-k*5);c.stroke();}}
   c.restore();}
  for(const b of D.brg){if(!this.vis(b))continue;const over=D.wat.some(w=>b.x0<w.x1&&b.x1>w.x0&&b.y0<w.y1&&b.y1>w.y0);if(!over)continue;
   const big=(b.x1-b.x0)>260&&(b.y1-b.y0)>220;if(big){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(b.x0+5,b.y0+8,b.x1-b.x0,b.y1-b.y0);c.fillStyle=D.def.floor==='ruins'?'#6a665c':'#5a4a36';c.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
    const im=IMG['g:'+D.def.floor];if(ok(im)){c.save();c.globalAlpha=.9;c.fillStyle=c.createPattern(im,'repeat');c.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);c.restore();}c.strokeStyle='rgba(20,14,8,.6)';c.lineWidth=3;c.strokeRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);continue;}
   const horiz=(b.x1-b.x0)>=(b.y1-b.y0);if(D.def.floor==='ruins'){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(b.x0+4,b.y0+7,b.x1-b.x0,b.y1-b.y0);c.fillStyle='#7a766a';c.fillRect(b.x0,b.y0,b.x1-b.x0,b.y1-b.y0);
    c.strokeStyle='rgba(30,26,22,.45)';c.lineWidth=1.5;c.beginPath();for(let x=b.x0;x<b.x1;x+=34){c.moveTo(x,b.y0);c.lineTo(x,b.y1);}for(let y=b.y0;y<b.y1;y+=24){c.moveTo(b.x0,y);c.lineTo(b.x1,y);}c.stroke();c.fillStyle='rgba(255,240,210,.12)';c.fillRect(b.x0,b.y0,b.x1-b.x0,3);}
   else this.planks(c,b,!horiz,1);}},
 entrSpr2(t){if(t==='vf_gullet')return PROP.vp_arch||null;
  if(t==='vf_brood'){if(this.bro)return this.bro;const A=PROP.vp_arch,E=PROP.vp_eggs;if(!A||!E)return null;const c=document.createElement('canvas');c.width=A.width+120;c.height=A.height;const x=c.getContext('2d');
   x.drawImage(A,60,0);x.drawImage(E,0,A.height-E.height*.9,E.width*.9,E.height*.9);x.drawImage(E,c.width-E.width*.8,A.height-E.height*.8,E.width*.8,E.height*.8);return this.bro=c;}
  if(t==='vf_belfry'){if(this.bel)return this.bel;const B=PROP.vp_bell;if(!B||typeof DGSPR==='undefined'||!DGSPR.crypt)return null;const D=DGSPR.crypt,c=document.createElement('canvas');c.width=D.width+90;c.height=D.height+20;const x=c.getContext('2d');
   x.drawImage(D,0,20);const bw=B.width*.72,bh=B.height*.72;x.drawImage(B,c.width-bw,c.height-bh,bw,bh);return this.bel=c;}
  return null;}});
{const _e=BDelve.entrSpr.bind(BDelve);BDelve.entrSpr=t=>/^vf_/.test(t)?BDelve.entrSpr2(t):_e(t);}
/* names for camps and delves in the Mire */
{const _dd=delveDesc;delveDesc=(type,w)=>(w||WRLD)&&(w||WRLD).zone===1&&DUNGEONS[type]&&DUNGEONS[type].bf?DUNGEONS[type].desc:_dd(type,w);}
