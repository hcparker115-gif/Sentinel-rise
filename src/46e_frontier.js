/* ============================ the Beaconward Fields roster (zone 1) ============================
   The frontier before the Sundering: outlaws working the beacon road and the beasts of the barrow hills. Everything
   that walks the Fields outside the Sealed Gateway is one of these ten. Old enemies asked for in the Fields (by biome
   pools, camps, guardians, assaults, missions, watchtowers, the First Watch or a boss's summons) are swapped for the
   nearest match here. The Hollow from the faults keep their own look.
   GRUNTS     Hedgerow Cutpurse (agile thief: slash, lunge, sidestep) · Red Sash Poacher (archer: quick shot, aimed
              shot, evasive step) · Tollroad Thug (blocker: shield turns frontal hits, club swing, shield bash, brace) ·
              Bristleback Boar (charges in a straight line, tusk sweep, head toss) · Greymane Prowler (pack flanker:
              pounce, bite, a snarl that hastens the pack)
   MINI-BOSS  Mara Reed, the Snarekeeper: crossbow bolt, rope snares (root you), whistles up prowlers
              Bram Kettle, the Toll Breaker: tower shield, mace strike with a long recovery, shield bash, brace + counter
   BOSSES     Old Tusk of Barrow Hill: the Fields' world boss. Chained charges, tusk sweep, ground stomp; calls boars
              Ashmaw, the Grey Matriarch: boss of every Fields delve. Pounces, bites, howls up the pack, side-steps
              Captain Aldric Vane: the boss of the zone's capital section. Three-cut combo, lunge, parry + riposte
   Every attack plays its own painted frames and shows a telegraph before it lands. Frontier foes deal damage with
   their attacks rather than by touch (they still hit soldiers and structures they reach). */
E('bf_cut',{name:'Hedgerow Cutpurse',h:110,hp:20,speed:88,dmg:6,r:14,xp:1,gold:.35,col:'#8a6a3a',wai:'bf_cut',wf:'bf_cut',nt:1});
E('bf_poach',{name:'Red Sash Poacher',h:110,hp:18,speed:64,dmg:7,r:14,xp:2,gold:.4,col:'#6a7a3a',wai:'bf_poach',wf:'bf_poach',nt:1});
E('bf_thug',{name:'Tollroad Thug',h:116,hp:46,speed:54,dmg:9,r:17,xp:2,gold:.5,col:'#a04a3a',wai:'bf_thug',wf:'bf_thug',nt:1,tank:true,guard:.6,braceK:.2});
E('bf_boar',{name:'Bristleback Boar',h:76,hp:40,speed:70,dmg:10,r:20,xp:2,gold:.35,col:'#8a5a3a',wai:'bf_boar',wf:'bf_boar',nt:1});
E('bf_wolf',{name:'Greymane Prowler',h:66,hp:22,speed:96,dmg:6,r:17,xp:1,gold:.3,col:'#9a8a78',wai:'bf_wolf',wf:'bf_wolf',nt:1});
E('bf_mara',{name:'Mara Reed, the Snarekeeper',h:128,hp:380,speed:62,dmg:14,r:22,xp:28,gold:7,col:'#8a3a30',elite:true,wai:'bf_mara',wf:'bf_mara',nt:1});
E('bf_bram',{name:'Bram Kettle, the Toll Breaker',h:136,hp:520,speed:52,dmg:16,r:26,xp:30,gold:7,col:'#a04a30',elite:true,wai:'bf_bram',wf:'bf_bram',nt:1,guard:.5,braceK:.12,onBlock:e=>{if(e.brace>G.clk&&e.wb){e.wb.counter=1;e.wb.lock=0;}}});
E('bf_tusk',{name:'Old Tusk of Barrow Hill',h:190,hp:4800,speed:62,dmg:28,r:54,xp:200,gold:55,col:'#8a5a3a',boss:true,summon:'bf_boar',wai:'bf_tusk',wf:'bf_tusk',nt:1});
E('bf_ash',{name:'Ashmaw, the Grey Matriarch',h:150,hp:4300,speed:92,dmg:26,r:44,xp:195,gold:54,col:'#a09a90',boss:true,summon:'bf_wolf',wai:'bf_ash',wf:'bf_ash',nt:1});
E('bf_vane',{name:'Captain Aldric Vane',h:190,hp:5200,speed:66,dmg:28,r:30,xp:215,gold:60,col:'#a03a30',boss:true,summon:'bf_cut',wai:'bf_vane',wf:'bf_vane',nt:1,guard:.8,braceK:.08,onBlock:e=>{if(e.brace>G.clk&&e.wb){e.wb.rip=1;e.wb.lock=0;}}});
for(const k of ['bf_cut','bf_poach','bf_thug','bf_boar','bf_wolf','bf_mara','bf_bram','bf_tusk','bf_ash','bf_vane'])ENEMIES[k].gl=['rgba(255,186,100,.5)','rgba(255,170,90,.36)']; // warm glow: these are not Hollow
const FRONT_IDS=['bf_cut','bf_poach','bf_thug','bf_boar','bf_wolf','bf_mara','bf_bram','bf_tusk','bf_ash','bf_vane'];
ROSTERS[0]={ids:FRONT_IDS,tut:true,pool:[['bf_cut',10,0],['bf_wolf',6,20],['bf_poach',5,40],['bf_boar',4,70],['bf_thug',3,110]],
 keep:(id,d)=>!!(d.efr||/^h_/.test(id)), // the Hollow that slip out of the faults stay as they are
 sub(id,d,o){if(d.boss)return o.dg||o.isDgBoss?'bf_ash':Wilds.capital()?'bf_vane':'bf_tusk';
  if(d.elite)return Math.random()<.5?'bf_mara':'bf_bram';
  if(d.ai==='ranged'||d.ai==='thornbow')return 'bf_poach';
  if(d.ai==='charge'||/boar/.test(id))return 'bf_boar';
  if(d.tank||d.heavy||d.hp>=40)return 'bf_thug';
  if(d.speed>=90)return 'bf_wolf';
  return 'bf_cut';},
 boss:cap=>cap?'bf_vane':'bf_tusk'};

const FA=[12,13,14,15,16,17],FB=[18,19,20],FC=[21,22,23],FCOL='#ffc870',FHOT='#ff8a4a';
Object.assign(Wilds,{
 fc(e,ux,t){e.face=ux>=0?1:-1;e.fk=G.clk+(t||.6);},
 /* hit everyone inside an arc in front of e; kb pushes the player away */
 strike(e,a,r,w,dmg,kb){let n=0;for(const q of this.near(e.x,e.y,r+14)){const qa=Math.atan2(q.y-e.y,q.x-e.x),da=Math.abs(((qa-a+Math.PI*3)%TAU)-Math.PI);if(w>=TAU||da<w/2+.15){this.hurt(q,dmg,e);n++;if(kb&&q.me)this.shove(e.x,e.y,kb);}}return n;},
 /* push the player away from (x,y) by k (negative pulls), a step at a time so walls and delve edges stop it */
 shove(x,y,k){const p=G.p,L=Math.hypot(p.x-x,p.y-y)||1,sx=(p.x-x)/L*k/8,sy=(p.y-y)/L*k*.8/8,D=G.zone==='dg'?G.dg:null;
  for(let i=0;i<8;i++){const nx=p.x+sx,ny=p.y+sy;if(D&&!dgWalk(D,nx,ny,13,7))break;if(!D&&typeof Terrain!=='undefined'&&Terrain.inMountain&&Terrain.inMountain(nx,ny,0))break;p.x=nx;p.y=ny;}},
 /* soldiers, towers and the Beacon: walk up and hit them (contact damage does the work), playing the attack */
 objMv(e,b,dt,tg,d,ux,go,stay){b.ob=(b.ob||0)-dt;if(d<e.r+40&&b.ob<=0){b.ob=1.1;this.fc(e,ux);if(ENEMIES[e.id].wf)this.play(e,e.id==='bf_poach'||e.id==='bf_mara'?[18,19,20]:e.id==='bf_boar'||e.id==='bf_tusk'?FB:FA,.5);}return d<e.r+20?stay:go;},
 hasted(e){return e.hst>G.clk?1.35:1;},
 /* rope snares: arm after a moment, root whoever steps in */
 snare(x,y){(G.wtrap=G.wtrap||[]).push({x,y,r:30,t:0,arm:1,life:14});if(G.wtrap.length>8)G.wtrap.shift();},
 trapTick(dt){const T=G&&G.wtrap;if(!T||!T.length)return;const cur=G.zone==='dg'?G.dg:null;for(const o of T){if((o.D||null)!==cur)continue;o.t+=dt;if(o.t<o.arm||o.sprung)continue;
  if(o.D&&!G.fol&&!G.p.down){const dd=Math.hypot(G.p.x-o.x,(G.p.y-o.y)*1.25);if(dd>o.r+4&&dd<o.r+46){o.cut=(o.cut||0)+dt;if(o.cut>1.3){o.sprung=1;o.life=o.t;toast('Snare cut');spark(o.x,o.y-6,'#d8b878',8,90);continue;}}else o.cut=Math.max(0,(o.cut||0)-dt*2);}
  for(const q of this.near(o.x,o.y,o.r+8)){o.sprung=1;o.life=o.t+.6;if(q.me){G.p.rootT=G.clk+1.4;banner('Snared!',1);}this.hurt(q,8+G.campZone*4,{id:'bf_mara'});spark(o.x,o.y-6,'#d8b878',10,140);break;}}G.wtrap=T.filter(o=>o.t<o.life&&(!o.D||o.D===cur));},
 trapDraw(c){const cur=G.zone==='dg'?G.dg:null;for(const o of G.wtrap||[]){if((o.D||null)!==cur)continue;const k=o.arm?Math.min(1,o.t/o.arm):1;c.save();c.globalAlpha=o.sprung?.9:.55+.35*k;c.strokeStyle='#c8a468';c.lineWidth=3;c.beginPath();c.ellipse(o.x,o.y,o.r*(o.sprung?.5:1),o.r*.55*(o.sprung?.5:1),0,0,TAU);c.stroke();c.lineWidth=1.5;c.strokeStyle='#8a6a40';c.beginPath();c.ellipse(o.x,o.y,o.r*.8,o.r*.44,0,0,TAU);c.stroke();
  if(!o.sprung&&k<1){c.globalAlpha=.5;c.strokeStyle=FCOL;c.setLineDash([4,4]);c.beginPath();c.ellipse(o.x,o.y,o.r+6,(o.r+6)*.6,0,0,TAU*k);c.stroke();}
  if(o.cut>0&&!o.sprung){c.globalAlpha=.9;c.strokeStyle='#ffe0a0';c.lineWidth=3;c.setLineDash([]);c.beginPath();c.ellipse(o.x,o.y,o.r+10,(o.r+10)*.6,0,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,o.cut/1.3));c.stroke();}c.restore();}}});

Object.assign(Wilds.AI,{
 /* Hedgerow Cutpurse: darts round you, slashes close, lunges from range, sidesteps when struck */
 bf_cut(e,b,dt,tg,d,ux,uy,go,stay,side){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);b.sl=(b.sl||0)-dt;b.ss=(b.ss||0)-dt;const sp0=e.def.speed,a=Math.atan2(uy,ux);
  if(b.s==='lunge'){if(b.t>.3){b.s='go';b.t=0;this.play(e,[20],.3);b.lock=.3;b.lockMv=stay;}if(!b.hit&&this.strike(e,a,e.r+26,1.6,e.dmg*1.4))b.hit=1;return {mx:b.lx,my:b.ly,sp:sp0*3.6};}
  if(!e.tut&&e.flash>0&&b.ss<=0&&Math.random()<.6){b.ss=4;const k=Math.random()<.5?1:-1;this.play(e,FC,.4);this.fc(e,ux,.45);b.lock=.4;b.lockMv={mx:-uy*k,my:ux*k,sp:sp0*2.3};return b.lockMv;}
  if(!e.tut&&b.cd<=0&&d>110&&d<230){b.cd=rand(3,4.2);this.fc(e,ux,.9);this.play(e,[18],.45);b.lx=ux;b.ly=uy;this.tel({k:'line',x:e.x,y:e.y,a,len:200,w:22,at:.45,col:FCOL,fire:()=>{b.s='lunge';b.t=0;b.hit=0;this.play(e,[19],.3);}});b.lock=.45;b.lockMv=stay;return stay;}
  if(d<e.r+36&&b.sl<=0){b.sl=1.15;this.fc(e,ux);this.play(e,[12,13,14,15,16],.5);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+42,w:1.7,at:.25,col:FCOL,fire:()=>this.strike(e,a,e.r+42,1.7,e.dmg*1.3)});b.lock=.5;b.lockMv=stay;return stay;}
  if(d<190&&d>e.r+30){b.dir=b.dir||(Math.random()<.5?1:-1);const m=side(b.dir);m.mx+=ux*.55;m.my+=uy*.55;return m;}
  return go;},
 /* Red Sash Poacher: keeps her distance; quick shots, then a drawn aimed shot; hops back when you close in */
 bf_poach(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none)return go; // archers shoot soldiers and towers too (their arrows hit them)
  b.ev=(b.ev||0)-dt;const sp0=e.def.speed;
  if(!e.tut&&d<150&&b.ev<=0){b.ev=3.5;this.play(e,FC,.45);this.fc(e,ux,.5);b.lock=.45;b.lockMv={mx:-ux*.8-uy*.4,my:-uy*.8+ux*.4,sp:sp0*2.6};return b.lockMv;}
  const m=d<210?{mx:-ux*.7,my:-uy*.7,sp:sp0}:d>360?go:stay;
  if(b.cd>0||d>560)return m;const pick=b.ab++%3;this.fc(e,ux,1.2);
  if(pick<2){b.cd=rand(1.5,2.1);this.play(e,FB,.5);this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(uy,ux),len:110,w:8,at:.28,col:FCOL,fire:()=>{const aa=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);this.shoot(e,aa,340,'arrow',e.dmg);}});b.lock=.5;b.lockMv=stay;return stay;}
  b.cd=rand(2,2.6);const aa=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);this.play(e,FA,1.15);this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(tg.y-e.y,tg.x-e.x),len:560,w:14,at:.85,col:FHOT,fire:()=>this.shoot(e,aa,560,'arrow',e.dmg*2.2)});b.lock=1.15;b.lockMv=stay;return stay;},
 /* Tollroad Thug: his round shield turns frontal hits; club swing, shield bash, and a braced stance */
 bf_thug(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);b.br=(b.br||0)-dt;const a=Math.atan2(uy,ux);
  if(!e.tut&&b.br<=0&&d<300&&d>e.r+70&&Math.random()<dt*1.2){b.br=7;e.brace=G.clk+1.6;this.fc(e,ux,1.6);this.play(e,FC,1.6);b.lock=1.6;b.lockMv=stay;return stay;}
  if(b.cd>0||d>e.r+64)return go;
  if(!e.tut&&b.ab++%3===2){b.cd=rand(2,2.6);this.fc(e,ux);this.play(e,FB,.55);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+70,w:44,at:.32,col:FCOL,fire:()=>this.strike(e,a,e.r+70,1.3,e.dmg*.8,70)});b.lock=.55;b.lockMv=stay;return stay;}
  b.cd=rand(1.4,1.9);this.fc(e,ux,.8);this.play(e,FA,.75);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+46,w:1.9,at:.42,col:FCOL,fire:()=>this.strike(e,a,e.r+46,1.9,e.dmg*1.3)});b.lock=.75;b.lockMv=stay;return stay;},
 /* Bristleback Boar: paws the ground, then charges in a straight line; tusk sweep and head toss up close */
 bf_boar(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const sp0=e.def.speed,a=Math.atan2(uy,ux);
  if(b.s==='charge'){e.fast=true;if(b.t>.85){b.s='go';b.t=0;this.play(e,[15,16,17],.6);b.lock=.6;b.lockMv=stay;}if(!b.hit&&this.strike(e,Math.atan2(b.ly,b.lx),e.r+22,2.2,e.dmg*1.6,60))b.hit=1;return {mx:b.lx,my:b.ly,sp:sp0*4};}
  if(!e.tut&&b.cd<=0&&d>140&&d<480){b.cd=rand(3.4,4.6);this.fc(e,ux,1.6);b.lx=ux;b.ly=uy;this.play(e,[12,13,14],.75);this.tel({k:'line',x:e.x,y:e.y,a,len:sp0*4*.85,w:e.r*1.6,at:.75,col:FHOT,fire:()=>{b.s='charge';b.t=0;b.hit=0;}});b.lock=.75;b.lockMv=stay;return stay;}
  b.sw=(b.sw||0)-dt;if(d<e.r+44&&b.sw<=0){b.sw=1.6;this.fc(e,ux);if(b.ab++%2){this.play(e,FC,.6);this.tel({k:'ring',x:e.x+ux*30,y:e.y+uy*20,r:e.r+30,at:.36,col:FCOL,fire:()=>this.strike(e,a,e.r+46,TAU,e.dmg*1.1,100)});}
   else{this.play(e,FB,.55);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+44,w:2.2,at:.32,col:FCOL,fire:()=>this.strike(e,a,e.r+44,2.2,e.dmg*1.2,45)});}b.lock=.6;b.lockMv=stay;return stay;}
  return go;},
 /* Greymane Prowler: swings wide to flank, pounces, bites; a snarl hastens every prowler nearby */
 bf_wolf(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const sp0=e.def.speed*this.hasted(e),a=Math.atan2(uy,ux);b.bt=(b.bt||0)-dt;b.sn=(b.sn||rand(4,9))-dt;
  if(b.s==='leap'){if(b.t>.36){b.s='go';b.t=0;this.play(e,[16,17],.4);this.strike(e,a,e.r+34,2.4,e.dmg*1.5);b.lock=.4;b.lockMv=stay;}return {mx:b.lx,my:b.ly,sp:b.lsp};}
  if(!e.tut&&b.sn<=0&&d<420){b.sn=rand(9,12);this.play(e,FC,.7);for(const o of G.enemies)if(!o.dead&&o.def.wai==='bf_wolf'&&Math.hypot(o.x-e.x,o.y-e.y)<280)o.hst=G.clk+3.5;spark(e.x,e.y-e.h*.6,'#e8d8b8',8,120);b.lock=.7;b.lockMv=stay;return stay;}
  if(!e.tut&&b.cd<=0&&d>110&&d<250){b.cd=rand(2.8,3.8);this.fc(e,ux,1.2);this.play(e,[12],.45);b.lx=ux;b.ly=uy;b.lsp=Math.min(d+20,260)/.36;this.tel({k:'line',x:e.x,y:e.y,a,len:Math.min(d+20,260),w:30,at:.45,col:FHOT,fire:()=>{b.s='leap';b.t=0;this.play(e,[13,14,15],.36);}});b.lock=.45;b.lockMv=stay;return stay;}
  if(d<e.r+30&&b.bt<=0){b.bt=1.2;this.fc(e,ux);this.play(e,FB,.45);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+32,w:1.4,at:.22,col:FCOL,fire:()=>this.strike(e,a,e.r+32,1.4,e.dmg*1.3)});b.lock=.45;b.lockMv=stay;return stay;}
  if(d>e.r+40&&d<330){b.off=b.off||(Math.random()<.5?1:-1)*rand(.7,1.2);const ta=Math.atan2(-uy,-ux)+b.off,px=tg.x+Math.cos(ta)*Math.max(60,d*.55),py=tg.y+Math.sin(ta)*Math.max(60,d*.55)*.8,L=Math.hypot(px-e.x,py-e.y)||1;return {mx:(px-e.x)/L,my:(py-e.y)/L,sp:sp0*1.1};}
  e.fast=d>300;return {mx:ux,my:uy,sp:sp0*(d>300?1.25:1)};},
 /* Mara Reed: crossbow bolts from range, rope snares on your path, whistles up prowlers */
 bf_mara(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none)return go;const sp0=e.def.speed;b.ev=(b.ev||0)-dt;b.wh=(b.wh===undefined?4:b.wh)-dt;
  if(d<170&&b.ev<=0){b.ev=4;this.fc(e,ux,.6);this.play(e,[21,23],.5);b.lock=.5;b.lockMv={mx:-ux*.85-uy*.3,my:-uy*.85+ux*.3,sp:sp0*2.6};return b.lockMv;}
  const m=d<240?{mx:-ux*.75,my:-uy*.75,sp:sp0}:d>420?go:{mx:-uy*.4*(b.dir||1),my:ux*.4*(b.dir||1),sp:sp0*.6};if(Math.random()<.004)b.dir=-(b.dir||1);
  if(b.cd>0||d>620)return m;this.fc(e,ux,1.4);
  const mine=G.enemies.filter(o=>!o.dead&&o.mara===e).length;
  if(b.wh<=0&&mine<4){b.wh=rand(13,16);b.cd=1.2;this.play(e,FC,.9);banner('Mara whistles for the pack!',1.4);this.tel({k:'ring',x:e.x,y:e.y,r:60,at:.6,col:FCOL,fire:()=>{for(let i=0;i<2;i++){const aa=rand(0,TAU),wx=e.x+Math.cos(aa)*110,wy=e.y+Math.sin(aa)*80;if(G.zone==='dg'&&!dgWalk(G.dg,wx,wy,18,6))continue;const w=makeEnemy('bf_wolf',wx,wy,{dg:e.dg,room:e.room,tier:e.tier});w.mara=e;G.enemies.push(w);}}});b.lock=.9;b.lockMv=stay;return stay;}
  const pick=b.ab++%3;
  if(pick===1){b.cd=rand(2.4,3);this.play(e,[18,19,19,20],1);const tx=tg.x,ty=tg.y,pa=Math.atan2(ty-e.y,tx-e.x);this.tel({k:'ring',x:tx,y:ty,r:34,at:.55,col:FCOL,fire:()=>{this.snare(tx,ty);this.snare(tx+Math.cos(pa+1.57)*85,ty+Math.sin(pa+1.57)*60);this.snare(tx-Math.cos(pa+1.57)*85,ty-Math.sin(pa+1.57)*60);}});b.lock=1;b.lockMv=stay;return stay;}
  b.cd=rand(1.8,2.4);const aa=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);this.play(e,[12,13,13,13,14,15,16,17],1.4);this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(tg.y-e.y,tg.x-e.x),len:620,w:16,at:.8,col:FHOT,fire:()=>this.shoot(e,aa,600,'arrow',e.dmg*1.6)});b.lock=1.4;b.lockMv=stay;return stay;},
 /* Bram Kettle: walks behind a tower shield; slow mace strike (open while he recovers), shield bash, braced counter */
 bf_bram(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux);b.br=(b.br||3)-dt;
  if(b.counter){b.counter=0;e.brace=0;b.cd=.8;this.play(e,FB,.5);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+110,w:56,at:.2,col:FHOT,fire:()=>this.strike(e,a,e.r+110,1.4,e.dmg*1.1,120)});b.lock=.5;b.lockMv=stay;return stay;}
  if(b.br<=0&&d<320){b.br=rand(7,9);e.brace=G.clk+2;this.fc(e,ux,2);this.play(e,[21,22,22,22,22,23],2);banner('Bram braces behind his shield',1.2);b.lock=2;b.lockMv=stay;return stay;}
  if(b.cd>0)return {mx:ux,my:uy,sp:e.def.speed};
  if(d<e.r+130&&d>e.r+40&&b.ab%2){b.ab++;b.cd=rand(2,2.6);this.fc(e,ux);this.play(e,FB,.6);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+130,w:56,at:.38,col:FCOL,fire:()=>this.strike(e,a,e.r+130,1.3,e.dmg*.9,120)});b.lock=.6;b.lockMv=stay;return stay;}
  if(d<e.r+80){b.ab++;b.cd=rand(2.4,3);this.fc(e,ux,1.6);this.play(e,FA,1.5);e.open=G.clk+1.6;this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+92,w:2.1,at:.85,col:FHOT,fire:()=>{this.strike(e,a,e.r+92,2.1,e.dmg*2);G.shake=Math.max(G.shake||0,.2);spark(e.x+ux*70,e.y+uy*40,'#e8c898',14,200);}});b.lock=1.5;b.lockMv=stay;return stay;}
  return go;},
 /* Old Tusk: two or three charges back to back, a wide tusk sweep, and a stomp that sends out aftershocks */
 bf_tusk(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const sp0=e.def.speed*(e.hp<e.maxhp*.4?1.2:1),a=Math.atan2(uy,ux);
  if(b.s==='charge'){e.fast=true;if(b.t>1.05){b.s='go';b.t=0;if(b.chain>0){b.chain--;b.cd=0;b.next=1;}this.play(e,[17],.45);b.lock=.45;b.lockMv=stay;}if(!b.hit&&this.strike(e,Math.atan2(b.ly,b.lx),e.r+26,2.4,e.dmg*1.5,110)){b.hit=1;G.shake=Math.max(G.shake||0,.25);}return {mx:b.lx,my:b.ly,sp:sp0*4.4};}
  if(b.cd>0&&!b.next)return go;
  const close=d<e.r+90,mid=d<260;
  if(b.next||(d>170&&d<700&&(!mid||b.ab%4===3))){if(!b.next){b.chain=e.hp<e.maxhp*.5?2:1;b.ab++;}b.next=0;b.cd=rand(3.6,4.4);this.fc(e,ux,1.8);b.lx=ux;b.ly=uy;this.play(e,[12,12,13,14],.9);this.tel({k:'line',x:e.x,y:e.y,a,len:sp0*4.4*1.05,w:e.r*1.7,at:.9,col:FHOT,fire:()=>{b.s='charge';b.t=0;b.hit=0;}});b.lock=.9;b.lockMv=stay;return stay;}
  if(close&&b.ab%2===0){b.ab++;b.cd=rand(2.2,2.8);this.fc(e,ux,1);this.play(e,FB,.8);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+95,w:2.7,at:.5,col:FHOT,fire:()=>this.strike(e,a,e.r+95,2.7,e.dmg*1.4,110)});b.lock=.8;b.lockMv=stay;return stay;}
  if(mid){b.ab++;b.cd=rand(2.8,3.4);this.play(e,[21,21,21,22,22,23],1.25);this.tel({k:'ring',x:e.x,y:e.y,r:200,at:.95,col:'#e0a060',fire:o=>{this.strike(e,0,200,TAU,e.dmg*1.3,60);G.shake=Math.max(G.shake||0,.3);spark(o.x,o.y-8,'#c8a070',24,260);for(let i=0;i<5;i++){const aa=a+(i-2)*.55;this.tel({k:'ring',x:o.x+Math.cos(aa)*290,y:o.y+Math.sin(aa)*200,r:56,at:.45,col:'#e0a060',fire:p=>{for(const q of this.near(p.x,p.y,p.r))this.hurt(q,e.dmg*.7,e);}});}}});b.lock=1.25;b.lockMv=stay;return stay;}
  return go;},
 /* Ashmaw: hunts you down, pounces onto a marked spot, bites, howls the pack in, and steps aside from blows */
 bf_ash(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const sp0=e.def.speed*this.hasted(e),a=Math.atan2(uy,ux);b.ss=(b.ss||0)-dt;b.hw=(b.hw===undefined?6:b.hw)-dt;
  if(b.s==='leap'){if(b.t>.42){b.s='go';b.t=0;this.play(e,[16,17],.45);for(const q of this.near(b.px,b.py,90)){this.hurt(q,e.dmg*1.5,e);if(q.me)this.shove(b.px,b.py,60);}spark(b.px,b.py,'#d8c8b0',14,200);b.lock=.45;b.lockMv=stay;}return {mx:b.lx,my:b.ly,sp:b.lsp};}
  if(e.flash>0&&b.ss<=0){b.ss=3;const k=Math.random()<.5?1:-1;this.fc(e,ux,.45);this.play(e,FC,.45);b.lock=.45;b.lockMv={mx:-uy*k,my:ux*k,sp:sp0*2.6};return b.lockMv;}
  if(b.hw<=0){b.hw=rand(12,15);this.play(e,[18,19,20,20],1.3);banner('Ashmaw howls: the pack answers!',1.6);this.tel({k:'ring',x:e.x,y:e.y,r:120,at:1,col:'#e8d8b8',fire:()=>{for(let i=0;i<3;i++){const aa=i/3*TAU+rand(0,1),wx=e.x+Math.cos(aa)*140,wy=e.y+Math.sin(aa)*100;if(G.zone==='dg'&&!dgWalk(G.dg,wx,wy,18,6))continue;const w=makeEnemy('bf_wolf',wx,wy,{dg:e.dg,room:e.room,tier:e.tier});G.enemies.push(w);}for(const o of G.enemies)if(!o.dead&&(o.def.wai==='bf_wolf'||o===e))o.hst=G.clk+4;}});b.lock=1.3;b.lockMv=stay;return stay;}
  if(b.cd<=0&&d>130&&d<380){b.cd=rand(2.6,3.4);this.fc(e,ux,1.4);const px=tg.x,py=tg.y;b.px=px;b.py=py;const L=Math.hypot(px-e.x,py-e.y)||1;b.lx=(px-e.x)/L;b.ly=(py-e.y)/L;b.lsp=L/.42;this.play(e,[12,13],.8);this.tel({k:'ring',x:px,y:py,r:90,at:.8,col:FHOT,fire:()=>{b.s='leap';b.t=0;this.play(e,[14,15],.42);}});b.lock=.8;b.lockMv=stay;return stay;}
  b.bt=(b.bt||0)-dt;if(d<e.r+40&&b.bt<=0&&b.ss<=0&&Math.random()<.3){b.ss=3;b.bt=.5;const k=Math.random()<.5?1:-1;this.fc(e,ux,.45);this.play(e,FC,.45);b.lock=.45;b.lockMv={mx:-uy*k-ux*.3,my:ux*k-uy*.3,sp:sp0*2.4};return b.lockMv;}
  if(d<e.r+40&&b.bt<=0){b.bt=1.1;this.fc(e,ux);this.play(e,[16,17,17],.5);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+56,w:1.7,at:.26,col:FCOL,fire:()=>this.strike(e,a,e.r+56,1.7,e.dmg*1.2)});b.lock=.5;b.lockMv=stay;return stay;}
  e.fast=d>260;return {mx:ux,my:uy,sp:sp0*(d>260?1.3:1)};},
 /* Captain Vane: a three-cut combo, a long lunge, and a parry that answers a blocked hit with a riposte */
 bf_vane(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const sp0=e.def.speed,a=Math.atan2(uy,ux);b.pr=(b.pr===undefined?5:b.pr)-dt;
  if(b.s==='thrust'){if(b.t>.3){b.s='go';b.t=0;this.play(e,[20],.4);b.lock=.4;b.lockMv=stay;}if(!b.hit&&this.strike(e,Math.atan2(b.ly,b.lx),e.r+40,1.2,e.dmg*(b.rp?1.4:1.8),50))b.hit=1;return {mx:b.lx,my:b.ly,sp:b.tsp};}
  if(b.rip){b.rip=0;e.brace=0;b.rp=1;b.lx=ux;b.ly=uy;b.tsp=Math.min(d+40,300)/.3;this.fc(e,ux,.8);banner('Riposte!',.8);this.play(e,[19],.3);b.s='thrust';b.t=0;b.hit=0;return stay;}
  if(b.pr<=0&&d<300){b.pr=rand(7,9);e.brace=G.clk+1.5;this.fc(e,ux,1.5);this.play(e,[21,22,22,22,23],1.5);b.lock=1.5;b.lockMv=stay;return stay;}
  if(b.cd>0)return d<e.r+60?stay:go;
  if(d>150&&d<420){b.cd=rand(2.6,3.2);b.rp=0;this.fc(e,ux,1);b.lx=ux;b.ly=uy;b.tsp=Math.min(d+60,420)/.3;this.play(e,[18],.6);this.tel({k:'line',x:e.x,y:e.y,a,len:Math.min(d+60,420),w:34,at:.6,col:FHOT,fire:()=>{b.s='thrust';b.t=0;b.hit=0;this.play(e,[19],.3);}});b.lock=.6;b.lockMv=stay;return stay;}
  if(d<=150){b.cd=rand(2.4,3);this.fc(e,ux,1.6);this.play(e,FA,1.4);for(let i=0;i<3;i++){const w=i===2?2.3:1.7;this.tel({k:'arc',x:e.x,y:e.y,a:a+(i===1?.35:i===0?-.35:0),r:e.r+80,w,at:.45+i*.35,col:i===2?FHOT:FCOL,fire:o=>this.strike(e,o.a,e.r+80,w,e.dmg*(i===2?1.3:.9),i===2?60:0)});}b.lock=1.4;b.lockMv={mx:ux*.35,my:uy*.35,sp:sp0};return b.lockMv;}
  return go;}});
/* guard is dropped while Bram recovers from a mace strike */
{const _m=Wilds.mitigate.bind(Wilds);Wilds.mitigate=(e,d,kx,ky)=>e.open>G.clk?d:_m(e,d,kx,ky);}
{const _u=Relic.update.bind(Relic);Relic.update=dt=>{_u(dt);if(G)Wilds.trapTick(dt);};const _d=Relic.draw.bind(Relic);Relic.draw=c=>{if(G)Wilds.trapDraw(c);_d(c);};}

/* names for camps and delves in the Fields */
{const _n=campName,_l=campLeader,_dd=delveDesc;const z0=w=>!!(w&&w.zone===0);
 campName=(t,w)=>z0(w||WRLD)?'Red Sash Camp':_n(t,w);
 campLeader=(t,w)=>z0(w||WRLD)?'Mara Reed or Bram Kettle':_l(t,w);
 delveDesc=(type,w)=>z0(w||WRLD)&&type!=='gate'&&!DUNGEONS[type].bf?'Greymane prowlers have denned in it and the Red Sash use it to hide their takings. Ashmaw, the Grey Matriarch, waits in the last room.':_dd(type,w);}
