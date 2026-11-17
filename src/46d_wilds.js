/* ============================ the Hollowroot Wilds roster (zone 3) ============================
   Everything that walks the Wilds outside the Sealed Gateway is one of these ten. Old enemies asked for in the Wilds
   (by biome pools, camps, guardians, assaults, missions, watchtowers or a boss's summons) are swapped for the nearest
   match here; the Gateway delve keeps its own line-up.
   GRUNTS     Rootskulk (agile flanker: circles, then lunges) · Thorncaster (archer, keeps range) ·
              Huskward (tank: its bark shield turns aside hits from the front) · Sporekeeper (area denial: lobs spore
              pods that leave a choking cloud) · Glassmaw Hound (fast pursuit: sprints at prey that tries to run)
   MINI-BOSS  Briarhook, the Dragwarden: Hook Sweep (pulls you in), Root Snare (roots you), Ground Slam
              Vesper, the Hollow Cantor: Spore Wisps (homing), Shard Volley (fan), Silencing Ring (seals your ability)
   BOSSES     Oakrend, the First Husk: the Wilds' world boss. Root Quake and Siege Charge; calls Huskwards
              The Widow of Stillroot: boss of every Wilds delve. Lies hidden until you come close; skitters and spits
              The Choir Beneath: the boss of the zone's capital section. Hovers out of reach and casts every Hollow spell
   Every attack shows a telegraph (ring, arc or marker) before it lands. */
E('hw_skulk',{name:'Rootskulk',h:170,hp:30,speed:96,dmg:8,r:15,xp:3,gold:.35,col:'#7e6a4a',wai:'skulk',wf:'hw_skulk'});
E('hw_thorn',{name:'Thorncaster',h:175,hp:26,speed:66,dmg:9,r:14,xp:3,gold:.4,col:'#8a6a50',ai:'ranged',proj:'arrow',wf:'hw_thorn'});
E('hw_husk',{name:'Huskward',h:200,hp:90,speed:50,dmg:13,r:19,xp:5,gold:.6,col:'#9a8466',wai:'husk',wf:'hw_husk',tank:true});
E('hw_spore',{name:'Sporekeeper',h:170,hp:40,speed:52,dmg:10,r:16,xp:4,gold:.55,col:'#9a8ac0',wai:'spore',wf:'hw_spore'});
E('hw_hound',{name:'Glassmaw Hound',h:150,hp:34,speed:112,dmg:9,r:16,xp:3,gold:.4,col:'#8a5ac0',wai:'hound',wf:'hw_hound'});
E('hw_briar',{name:'Briarhook, the Dragwarden',h:250,hp:620,speed:58,dmg:22,r:28,xp:32,gold:7,col:'#8a6a4a',elite:true,wai:'briar',wf:'hw_briar'});
E('hw_vesp',{name:'Vesper, the Hollow Cantor',h:270,hp:480,speed:56,dmg:18,r:24,xp:32,gold:7,col:'#a07ad0',elite:true,wai:'vesper',wf:'hw_vesp'});
E('hw_oak',{name:'Oakrend, the First Husk',h:340,hp:6200,speed:46,dmg:32,r:58,xp:240,gold:65,col:'#8a7a4a',boss:true,summon:'hw_husk',wai:'oak',wf:'hw_oak'});
E('hw_widow',{name:'The Widow of Stillroot',h:260,hp:5200,speed:70,dmg:30,r:50,xp:230,gold:62,col:'#7a6a4a',boss:true,summon:'hw_skulk',wai:'widow',wf:'hw_widow'});
E('hw_choir',{name:'The Choir Beneath',h:330,hp:7600,speed:58,dmg:32,r:52,xp:300,gold:80,col:'#9a7ad8',boss:true,summon:'hw_spore',wai:'choir',wf:'hw_choir',fly:true});
const WILD_IDS=['hw_skulk','hw_thorn','hw_husk','hw_spore','hw_hound','hw_briar','hw_vesp','hw_oak','hw_widow','hw_choir'];
const WILD_POOL=[['hw_skulk',10,0],['hw_hound',5,20],['hw_thorn',5,40],['hw_husk',3,90],['hw_spore',3,120]];

/* zone rosters: a zone listed here has its own painted line-up; everything asked for there is swapped for its nearest match */
const ROSTERS={2:{ids:WILD_IDS,pool:WILD_POOL,
 sub(id,d,o){if(d.boss)return o&&(o.dg||o.isDgBoss)?'hw_widow':Wilds.capital()?'hw_choir':'hw_oak';
  if(d.elite)return Math.random()<.5?'hw_briar':'hw_vesp';
  if(d.ai==='ranged'||d.ai==='thornbow')return ['orb','fire','teal','gadget'].includes(d.proj)?'hw_spore':'hw_thorn';
  if(d.tank||d.heavy||d.hp>=55)return 'hw_husk';
  if(d.speed>=90||d.ai==='charge')return 'hw_hound';
  return 'hw_skulk';},
 boss:cap=>cap?'hw_choir':'hw_oak'}};
const Wilds={inGate:false,AI:{},
 /* are we somewhere a zone roster replaces the old line-up? */
 on(){if(typeof G==='undefined'||!G||G.mode==='hub'||G.fol)return false;const R=ROSTERS[G.campZone];if(!R||(G.tut&&!R.tut))return false;return !(G.zone==='dg'&&G.dg&&G.dg.entr&&G.dg.entr.adv);},
 R(){return G?ROSTERS[G.campZone]:null;},
 sub(id,o){const d=ENEMIES[id],R=this.R();if(!d||!R||R.ids.includes(id))return id;if(o&&o.dg&&this.inGate)return id;if(R.keep&&R.keep(id,d,o))return id;return R.sub(id,d,o||{});},
 capital(){return typeof isCap==='function'&&G.campSect!==undefined&&isCap(G.campZone||0,G.campSect);},
 bossId(){const R=this.R();return R?R.boss(this.capital()):null;},
 want(now,z){const R=ROSTERS[z===undefined?(G?G.campZone:2):z];if(!R)return;for(const k of R.ids){const F=WFRAMES[ENEMIES[k].wf];if(F&&F.want&&!F.asked){F.asked=1;F.want(!!now);}}},
 /* action frames: play a run of sheet frames over dur seconds (the host picks the frame; teammates are sent it) */
 play(e,seq,dur,hold){e.an={seq,dur,t:0,hold:hold||0};e.af=seq[0];},
 anim(e,dt){const a=e.an;if(!a){e.af=-1;return;}a.t+=dt;if(a.t>=a.dur+a.hold){e.an=null;e.af=-1;return;}e.af=a.seq[Math.min(a.seq.length-1,Math.floor(a.t/a.dur*a.seq.length))];},
 /* ---------- telegraphs and lingering effects (spore clouds, wisps) ---------- */
 tel(o){(G.wtel=G.wtel||[]).push(Object.assign({t:0},o));},
 cloud(x,y,r,dps,life,col,src){(G.wcl=G.wcl||[]).push({x,y,r,dps,t:0,life,tick:0,col,src});},
 shoot(e,a,sp,pj,dmg,extra){G.eshots.push(Object.assign({x:e.x,y:e.y-e.h*.55,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,r:PROJ[pj].r,dmg,life:4,pj,cls:'rng'},extra||{}));},
 near(x,y,r){return Party.targets().filter(q=>!q.none&&Math.hypot(q.x-x,(q.y-y)*1.25)<r);},
 hurt(q,d,src){if(q.me)hurtPlayer(d,src);else if(q.gi!==undefined)Party.hurtGhost(q.gi,d);},
 tick(dt){if(!G)return;const T=G.wtel;if(T&&T.length){for(const o of T){o.t+=dt;if(!o.done&&o.t>=o.at){o.done=1;if(o.fire)try{o.fire(o);}catch(err){}}}G.wtel=T.filter(o=>o.t<o.at+.25);}
  const C=G.wcl;if(C&&C.length){for(const o of C){o.t+=dt;o.tick-=dt;if(o.tick<=0){o.tick=.5;for(const q of this.near(o.x,o.y,o.r)){if(q.me){if(G.clk-(G._clh||-9)<.45)continue;G._clh=G.clk;} // overlapping pools do not stack on you
   this.hurt(q,o.dps*.5,{id:o.src||'hw_spore'});if(q.me)G.p.slowT=Math.max(G.p.slowT||0,G.clk+.6);}}}G.wcl=C.filter(o=>o.t<o.life);}
  // homing wisps
  for(const s of G.eshots){if(!s.home||s.life<=0)continue;const a=Math.atan2(G.p.y-22-s.y,G.p.x-s.x),cur=Math.atan2(s.vy,s.vx),sp=Math.hypot(s.vx,s.vy);let da=((a-cur+Math.PI*3)%(Math.PI*2))-Math.PI;const na=cur+clamp(da,-2.2*dt,2.2*dt);s.vx=Math.cos(na)*sp;s.vy=Math.sin(na)*sp;}},
 /* ---------- behaviour: returns a move like the Hollow AIs ---------- */
 update(e,dt,tg,d,dx,dy,D){const b=e.wb||(e.wb={t:0,cd:rand(1.2,2.4),s:'go',ab:0}),L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,sp0=e.def.speed,AI=e.def.wai;b.t+=dt;b.cd-=dt;this.anim(e,dt);
  const go={mx:ux,my:uy,sp:sp0},stay={mx:0,my:0,sp:0},side=(k)=>({mx:-uy*k,my:ux*k,sp:sp0*.9});e.fast=false;
  if(b.lock>0){b.lock-=dt;if(b.lockMv&&b.lockMv.face)e.face=b.lockMv.face;return b.lockMv||stay;}
  if(this.AI[AI])return this.AI[AI].call(this,e,b,dt,tg,d,ux,uy,go,stay,side,D);
  if(AI==='skulk'){ // circle in, then lunge from the side
   if(b.s==='lunge'){e.fast=true;if(b.t>.45){b.s='go';b.t=0;b.cd=rand(2.2,3.2);}return {mx:b.lx,my:b.ly,sp:sp0*2.7};}
   if(d<240&&b.cd<=0){b.s='lunge';b.t=0;b.lx=ux;b.ly=uy;this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(dy,dx),len:200,at:.01,fire(){}});return stay;}
   if(d<260){b.dir=b.dir||(Math.random()<.5?1:-1);const m=side(b.dir);m.mx+=ux*.25;m.my+=uy*.25;return m;}
   return go;}
  if(AI==='hound'){ // runs prey down
   if(d>280){e.fast=true;return {mx:ux,my:uy,sp:sp0*1.55};}return go;}
  if(AI==='husk')return {mx:ux,my:uy,sp:sp0};
  if(AI==='spore'){ // keeps its distance and lobs pods
   let m=d<220?{mx:-ux*.7,my:-uy*.7,sp:sp0}:d>360?go:stay;
   if(b.cd<=0&&d<520&&!tg.none){b.cd=rand(4,5.2);const tx=tg.x,ty=tg.y;this.tel({k:'ring',x:tx,y:ty,r:72,at:1.1,col:'#b59ae0',fire:o=>{this.cloud(o.x,o.y,72,e.dmg*.9,4.2);spark(o.x,o.y-10,'#c8a8ff',14,140);}});b.lock=.5;b.lockMv=stay;}
   return m;}
  if(AI==='briar')return this.briar(e,b,dt,tg,d,ux,uy,go,stay);
  if(AI==='vesper')return this.vesper(e,b,dt,tg,d,ux,uy,go,stay);
  if(AI==='oak')return this.oak(e,b,dt,tg,d,ux,uy,go,stay);
  if(AI==='widow')return this.widow(e,b,dt,tg,d,ux,uy,go,stay);
  if(AI==='choir')return this.choir(e,b,dt,tg,d,ux,uy,go,stay);
  return go;},
 briar(e,b,dt,tg,d,ux,uy,go,stay){if(b.cd>0||d>320||tg.none)return go;const pick=b.ab++%3;b.cd=rand(3,3.8);
  if(pick===0){const a=Math.atan2(uy,ux);this.tel({k:'arc',x:e.x,y:e.y,a,r:150,w:2.2,at:.7,fire:o=>{for(const q of this.near(o.x,o.y,o.r+10)){const qa=Math.atan2(q.y-o.y,q.x-o.x),da=Math.abs(((qa-o.a+Math.PI*3)%(Math.PI*2))-Math.PI);if(da<o.w/2){this.hurt(q,e.dmg*1.15,e);if(q.me){const L=Math.hypot(G.p.x-e.x,G.p.y-e.y)||1;this.shove(e.x,e.y,-Math.max(0,Math.min(90,L-50)));}}}spark(o.x+Math.cos(o.a)*90,o.y+Math.sin(o.a)*60,'#c88cff',12,200);}});b.lock=.75;b.lockMv=stay;return stay;}
  if(pick===1){const tx=tg.x,ty=tg.y;this.tel({k:'ring',x:tx,y:ty,r:58,at:.9,col:'#9ac060',fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*.6,e);if(q.me){G.p.rootT=G.clk+1.1;banner('Rooted!',1);}}spark(o.x,o.y-8,'#a8d070',12,150);}});return {mx:ux,my:uy,sp:e.def.speed*.6};}
  this.tel({k:'ring',x:e.x,y:e.y,r:150,at:.85,col:'#d08cff',fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*1.5,e);if(q.me)this.shove(o.x,o.y,60);}G.shake=Math.max(G.shake||0,.18);spark(o.x,o.y-10,'#c88cff',20,260);}});b.lock=.9;b.lockMv=stay;return stay;},
 vesper(e,b,dt,tg,d,ux,uy,go,stay){const m=d<230?{mx:-ux*.8,my:-uy*.8,sp:e.def.speed}:d>380?go:stay;if(b.cd>0||d>560||tg.none)return m;const pick=b.ab++%3;b.cd=rand(3.2,4);const a=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);
  if(pick===0){for(let i=0;i<3;i++){const aa=a+(i-1)*.55;this.shoot(e,aa,150,'orb',e.dmg*.7,{home:1,life:4.5});}b.lock=.4;b.lockMv=stay;return stay;}
  if(pick===1){this.tel({k:'fan',x:e.x,y:e.y,a,w:.9,r:260,at:.55,fire:()=>{for(let i=0;i<5;i++)this.shoot(e,a+(i/4-.5)*.9,330,'orb',e.dmg*.8);}});b.lock=.6;b.lockMv=stay;return stay;}
  this.tel({k:'ring',x:e.x,y:e.y,r:190,at:1,col:'#c06cff',fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*.8,e);if(q.me){G.abT=Math.max(G.abT||0,G.clk+4);banner('Silenced: your ability is sealed for 4s',1.6);}}spark(o.x,o.y-20,'#d9a0ff',18,220);}});b.lock=1;b.lockMv=stay;return stay;},
 oak(e,b,dt,tg,d,ux,uy,go,stay){if(b.s==='charge'){e.fast=true;if(b.t>1.3){b.s='go';b.t=0;}const hit=this.near(e.x,e.y,e.r+20);for(const q of hit){if(!b.hitS){b.hitS=1;this.hurt(q,e.dmg*1.3,e);}}return {mx:b.lx,my:b.ly,sp:e.def.speed*3.2};}
  if(b.cd>0||tg.none)return go;b.cd=rand(3.6,4.6);const pick=b.ab++%2;
  if(pick===0&&d<300){this.tel({k:'ring',x:e.x,y:e.y,r:220,at:1.1,col:'#c8a060',fire:o=>{for(const q of this.near(o.x,o.y,o.r))this.hurt(q,e.dmg*1.6,e);G.shake=Math.max(G.shake||0,.3);spark(o.x,o.y-10,'#c8a060',28,300);for(let i=0;i<6;i++){const aa=i/6*TAU;this.tel({k:'ring',x:o.x+Math.cos(aa)*300,y:o.y+Math.sin(aa)*210,r:60,at:.5,col:'#c8a060',fire:p=>{for(const q of this.near(p.x,p.y,p.r))this.hurt(q,e.dmg*.8,e);}});}}});b.lock=1.15;b.lockMv=stay;return stay;}
  if(d>160&&d<620){b.lx=ux;b.ly=uy;this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(uy,ux),len:Math.min(620,e.def.speed*3.2*1.3),w:e.r*1.4,at:.8,fire:()=>{b.s='charge';b.t=0;b.hitS=0;}});b.lock=.8;b.lockMv=stay;return stay;}
  return go;},
 widow(e,b,dt,tg,d,ux,uy,go,stay){if(!b.up){if(d<300||e.hp<e.maxhp){b.up=1;b.t=0;G.shake=Math.max(G.shake||0,.25);spark(e.x,e.y-20,'#a08a60',30,280);banner('The Widow rises from the roots!',2);for(let i=0;i<4;i++){const a=i/4*TAU;const m=makeEnemy('hw_skulk',e.x+Math.cos(a)*120,e.y+Math.sin(a)*90,{dg:e.dg,room:e.room,tier:e.tier});G.enemies.push(m);}}else{e.hid=1;return stay;}}e.hid=0;
  if(b.s==='skit'){e.fast=true;if(b.t>.6){b.s='go';b.t=0;}return {mx:b.lx,my:b.ly,sp:e.def.speed*2.4};}
  if(b.cd>0||tg.none)return go;b.cd=rand(2.4,3.2);const pick=b.ab++%3;
  if(pick===2){const a=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);for(let i=0;i<3;i++)this.shoot(e,a+(i-1)*.22,240,'orb',e.dmg*.7);b.lock=.35;b.lockMv=stay;return stay;}
  const k=Math.random()<.5?1:-1;b.s='skit';b.t=0;b.lx=-uy*k*.8+ux*.5;b.ly=ux*k*.8+uy*.5;const L=Math.hypot(b.lx,b.ly);b.lx/=L;b.ly/=L;return stay;},
 choir(e,b,dt,tg,d,ux,uy,go,stay){const m=d<260?{mx:-ux*.7,my:-uy*.7,sp:e.def.speed}:d>420?go:{mx:-uy*.5,my:ux*.5,sp:e.def.speed*.6};e.fast=Math.hypot(m.mx,m.my)*m.sp>e.def.speed*.8;
  if(b.cd>0||tg.none)return m;b.cd=rand(2.8,3.6);const pick=b.ab++%4,a=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);
  if(pick===0){this.tel({k:'ring',x:e.x,y:e.y,r:90,at:.7,col:'#c06cff',fire:()=>{for(let i=0;i<14;i++)this.shoot(e,i/14*TAU+b.t,220,'orb',e.dmg*.6);}});b.lock=.7;b.lockMv=stay;return stay;}
  if(pick===1){for(let i=0;i<3;i++){const tx=tg.x+rand(-120,120),ty=tg.y+rand(-80,80);this.tel({k:'ring',x:tx,y:ty,r:80,at:1.1+i*.15,col:'#b59ae0',fire:o=>this.cloud(o.x,o.y,80,e.dmg*.8,5)});}return m;}
  if(pick===2){this.tel({k:'ring',x:e.x,y:e.y,r:230,at:1.1,col:'#c06cff',fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*.9,e);if(q.me){G.abT=Math.max(G.abT||0,G.clk+4);banner('Silenced: your ability is sealed for 4s',1.6);}}}});b.lock=1.1;b.lockMv=stay;return stay;}
  for(let i=0;i<4;i++)this.shoot(e,a+(i-1.5)*.4,140,'orb',e.dmg*.6,{home:1,life:5});return m;},
 /* Huskward's bark shield: hits from the front lose 45% */
 mitigate(e,d,kx,ky){const g=e.def.wai==='husk'?.55:e.brace>G.clk?(e.def.braceK||.25):e.def.guard;if(!g||!(kx||ky))return d;const front=(kx>0?-1:1)===(e.face||1);if(front&&e.def.onBlock)e.def.onBlock(e);return front?d*g:d;},
 /* ---------- drawing ---------- */
 draw(c,e,eh){const F=WFRAMES[e.def.wf];if(!F||!Frames.ready(F))return false;
  if(e.hid){c.save();c.globalAlpha=.85;c.fillStyle='rgba(60,46,30,.75)';c.beginPath();c.ellipse(e.x,e.y,e.r*1.3,e.r*.55,0,0,TAU);c.fill();c.strokeStyle='rgba(150,110,200,.6)';c.lineWidth=2;for(let i=0;i<5;i++){const a=i*1.3+G.clk*.4;c.beginPath();c.moveTo(e.x+Math.cos(a)*e.r*.4,e.y);c.lineTo(e.x+Math.cos(a)*e.r*1.2,e.y-10-Math.abs(Math.sin(G.clk*2+i))*10);c.stroke();}c.restore();return true;}
  const mv=Math.hypot(e.vx||0,e.vy||0),L=e.fast&&mv>4?F.fast:F.walk,rate=e.fast?12:Math.max(4,Math.min(11,mv/9)),i=LowFx.on()?(F.idle!==undefined?F.idle:L[0]):e.af>=0&&e.af<F.m.length?e.af:mv>4||e.def.fly?L[Math.floor(G.clk*rate+(e.ph||0)*3)%L.length]:(F.idle!==undefined?F.idle:L[0]);
  const im=IMG[F.img[i]],m=F.m[i],S=eh/F.body,w=m[0]*S,hh=m[1]*S,lift=e.def.fly?eh*(.12+(LowFx.on()?0:Math.sin(G.clk*2+e.ph)*.03)):0;
  shadow(c,e.x,e.y,Math.max(e.r*1.05,w*.28),e.r*.36,e.def.fly?.25:.4);
  c.save();c.globalAlpha=e.dormant?.92:1;c.translate(e.x,e.y+1-lift);if((e.face||1)<0)c.scale(-1,1);
  const gl=LowFx.on()?null:e.def.boss||e.def.elite||e.alpha?(e.def.gl?(e.def.boss?e.def.gl[0]:e.def.gl[1]):e.def.boss?'rgba(170,110,255,.55)':'rgba(150,100,230,.4)'):null;
  drawFB(c,F.img[i],im,-m[2]*S,-hh,w,hh,{f:e.flash>0,g:gl,gb:e.def.boss?22:12,flt:e.def.flt});c.restore();return true;},
 drawTele(c){if(!G)return;for(const o of G.wcl||[]){const k=Math.min(1,o.t/.4,(o.life-o.t)/.6);c.save();c.globalAlpha=.32*k;const g=c.createRadialGradient(o.x,o.y,o.r*.2,o.x,o.y,o.r);g.addColorStop(0,o.col||'#a888d8');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.ellipse(o.x,o.y,o.r,o.r*.62,0,0,TAU);c.fill();c.restore();}
  for(const o of G.wtel||[]){if(o.done)continue;const u=Math.min(1,o.t/o.at),col=o.col||'#d08cff';c.save();c.strokeStyle=col;c.fillStyle=col;
   if(o.k==='ring'){const q=o.q||.62;c.globalAlpha=.75;c.lineWidth=2.5;c.setLineDash([8,6]);c.beginPath();c.ellipse(o.x,o.y,o.r,o.r*q,0,0,TAU);c.stroke();c.setLineDash([]);c.globalAlpha=.22;c.beginPath();c.ellipse(o.x,o.y,o.r*u,o.r*q*u,0,0,TAU);c.fill();}
   else if(o.k==='arc'||o.k==='fan'){c.globalAlpha=.25+.2*u;c.beginPath();c.moveTo(o.x,o.y);c.ellipse(o.x,o.y,o.r,o.r*(o.q||.62),0,o.a-o.w/2,o.a+o.w/2);c.closePath();c.fill();}
   else if(o.k==='line'){c.globalAlpha=.3+.25*u;c.translate(o.x,o.y);c.rotate(o.a);const w=o.w||20;c.fillRect(0,-w/2,o.len,w);}
   c.restore();}}};
/* hooks */
{const _u=Relic.update.bind(Relic);Relic.update=dt=>{_u(dt);Wilds.tick(dt);};const _d=Relic.draw.bind(Relic);Relic.draw=c=>{Wilds.drawTele(c);_d(c);};}

/* names shown for camps and delves in the Wilds (the world itself is unchanged) */
function wildsW(w){return !!(w&&w.zone===2);}
function campName(t,w){return wildsW(w||WRLD)?'Hollow Warband':t.name;}
function campLeader(t,w){return wildsW(w||WRLD)?'Briarhook or Vesper':(ENEMIES[t.boss]?ENEMIES[t.boss].name:'a warchief');}
function delveDesc(type,w){return wildsW(w||WRLD)&&type!=='gate'?'The roots have hollowed it. Rootskulks and Huskwards hold the halls, and the Widow of Stillroot waits in the last room.':DUNGEONS[type].desc;}
