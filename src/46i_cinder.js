/* ============================ Cinderforge Approach: roster, ground, lava, camps and delves (zone index 3) ============================
   Built only from the Cinderforge sheets. The forge city before the Sundering, its workers and guards remade as memory
   amalgams: charred bodies holding a precise memory of what they were.
   GRUNTS     Ashbound Laborer (overhead pickaxe strike, a rushing dig-in) · Echo Pike (shield turns frontal hits; long spear
              thrust) · Cinder Hound (stalks, then a leaping bite) · Glassmark Arbalist (aimed crossbow bolt, keeps its range)
   ELITES     Slagbearer (furnace-door shield; shield-bash charge that throws you back) · Recollection Weaver (floats; memory-shard
              volleys; a memory pane that slows)
   BOSSES     Foreman of the Last Shift (world boss and the Last Shift: hammer slam with molten cracks, a charging smash; calls
              laborers) · The Unfinished Magistrate (the capital, the Court and the Sealed Gateway: judgment volleys, verdict
              rings, a pane that slows; calls pikes and arbalists)
   Nothing else walks the zone. Inside the Sealed Gateway only frame-animated foes remain: the Hollow, and these. */
E('cf_lab',{name:'Ashbound Laborer',h:104,hp:24,speed:72,dmg:8,r:15,xp:1,gold:.35,col:'#7a4a30',wai:'cf_lab',wf:'cf_lab',nt:1});
E('cf_pike',{name:'Echo Pike',h:112,hp:40,speed:58,dmg:9,r:16,xp:2,gold:.45,col:'#5a4030',wai:'cf_pike',wf:'cf_pike',nt:1,tank:true,guard:.55});
E('cf_hound',{name:'Cinder Hound',h:66,hp:26,speed:100,dmg:7,r:18,xp:1,gold:.3,col:'#3a2a24',wai:'cf_hound',wf:'cf_hound',nt:1});
E('cf_arb',{name:'Glassmark Arbalist',h:106,hp:22,speed:60,dmg:8,r:15,xp:2,gold:.4,col:'#5a4038',wai:'cf_arb',wf:'cf_arb',nt:1});
E('cf_slag',{name:'Slagbearer',h:138,hp:560,speed:46,dmg:16,r:28,xp:30,gold:7,col:'#8a5030',elite:true,wai:'cf_slag',wf:'cf_slag',nt:1,guard:.45});
E('cf_weav',{name:'Recollection Weaver',h:132,hp:380,speed:56,dmg:13,r:20,xp:28,gold:7,col:'#a07ab0',elite:true,fly:true,wai:'cf_weav',wf:'cf_weav',nt:1});
E('cf_fore',{name:'Foreman of the Last Shift',h:196,hp:6400,speed:54,dmg:30,r:40,xp:215,gold:60,col:'#a0502a',boss:true,summon:'cf_lab',wai:'cf_fore',wf:'cf_fore',nt:1});
E('cf_mag',{name:'The Unfinished Magistrate',h:196,hp:6000,speed:58,dmg:28,r:30,xp:225,gold:64,col:'#b08a70',boss:true,summon:'cf_pike',wai:'cf_mag',wf:'cf_mag',nt:1});
E('cf_tower',{name:'Bastion Post',h:120,hp:260,speed:0,dmg:10,r:26,xp:8,gold:2,col:'#6a4a3a',struct:true,nt:1});
const CF_IDS=['cf_lab','cf_pike','cf_hound','cf_arb','cf_slag','cf_weav','cf_fore','cf_mag','cf_tower'];
for(const k of CF_IDS)ENEMIES[k].gl=['rgba(255,150,70,.55)','rgba(255,150,90,.38)'];
ROSTERS[3]={ids:CF_IDS,pool:[['cf_lab',10,0],['cf_hound',6,20],['cf_pike',5,40],['cf_arb',5,60]],
 keep:()=>false, // the Hollow do not walk Cinderforge any more (they remain in the Sealed Gateway)
 sub(id,d,o){if(d.boss)return o.gate||(o.dg&&G.dg&&G.dg.def.boss==='cf_mag')?'cf_mag':o.dg||o.isDgBoss?(G.dg&&G.dg.def.boss)||'cf_fore':Wilds.capital()?'cf_mag':'cf_fore';
  if(d.elite)return Math.random()<.55?'cf_slag':'cf_weav';
  if(d.ai==='ranged'||d.ai==='thornbow'||d.proj)return 'cf_arb';
  if(d.tank||d.heavy||d.hp>=45)return 'cf_pike';
  if(d.speed>=90||d.ai==='charge')return 'cf_hound';
  return 'cf_lab';},
 /* inside the Sealed Gateway: frame-animated foes stay, every painted (png) sprite foe is swapped */
 gate(id,d,o){if(d.efr||d.wf)return id;return this.sub(id,d,Object.assign({},o,{gate:1}));},
 boss:cap=>cap?'cf_mag':'cf_fore'};
/* gate swaps also for anything spawned once inside it (summons, waves) */
{const _s=Wilds.sub.bind(Wilds);Wilds.sub=function(id,o){const R=this.R();if(R&&R.gate&&o&&o.dg&&this.inGate){const d=ENEMIES[id];return d?R.gate(id,d,o):id;}return _s(id,o);};}
Wilds.gateOn=()=>!!(typeof G!=='undefined'&&G&&!G.fol&&G.campZone===3&&G.zone==='dg'&&G.dg&&G.dg.entr&&G.dg.entr.adv);
{const _mk=makeEnemy;makeEnemy=function(id,x,y,o){if(Wilds.gateOn()&&ENEMIES[id]){const d=ENEMIES[id];if(!d.efr&&!d.wf)id=ROSTERS[3].gate(id,d,o||{});}return _mk(id,x,y,o);};}

const CA=[12,13,14,15,16,17],CHOT='#ff9a4a',CCOL='#ffc070',MEM='#c8a8ff';
Object.assign(Wilds.AI,{
 /* Ashbound Laborer: closes in and brings the pickaxe down overhead; from a few strides it rushes in to dig */
 cf_lab(e,b,dt,tg,d,ux,uy,go,stay,side){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux),sp0=e.def.speed;
  if(b.s==='rush'){e.fast=true;if(b.t>.55||d<e.r+40){b.s='go';b.t=0;}return {mx:ux,my:uy,sp:sp0*2.6};}
  if(!e.tut&&b.cd<=0&&d>140&&d<300){b.cd=rand(4,5.5);b.s='rush';b.t=0;this.fc(e,ux,.6);return stay;}
  b.sw=(b.sw||0)-dt;if(d<e.r+50&&b.sw<=0){b.sw=1.5;this.fc(e,ux,1);this.play(e,CA,.85);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+56,w:1.3,at:.45,col:CCOL,fire:()=>{this.strike(e,a,e.r+56,1.3,e.dmg*1.4);spark(e.x+ux*40,e.y+uy*26,'#ffb060',8,120);}});b.lock=.85;b.lockMv=stay;return stay;}
  if(d<180&&d>e.r+46){b.dir=b.dir||(Math.random()<.5?1:-1);const m=side(b.dir);m.mx+=ux*.6;m.my+=uy*.6;return m;}
  e.fast=d>320;return {mx:ux,my:uy,sp:sp0*(e.fast?1.3:1)};},
 /* Echo Pike: shield forward (frontal hits are blunted), a long spear thrust down a line */
 cf_pike(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux);
  if(b.cd>0||d>e.r+110)return d<e.r+70?stay:go;
  b.cd=rand(1.8,2.4);this.fc(e,ux,1.1);this.play(e,CA,.9);this.tel({k:'line',x:e.x,y:e.y,a,len:e.r+120,w:26,at:.42,col:CCOL,fire:()=>this.strike(e,a,e.r+120,.7,e.dmg*1.5,40)});b.lock=.9;b.lockMv=stay;return stay;},
 /* Cinder Hound: stalks wide, then leaps jaws-first onto you */
 cf_hound(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux),sp0=e.def.speed;
  if(b.s==='leap'){if(b.t>.4){b.s='go';b.t=0;this.play(e,[15,16,17],.45);this.strike(e,a,e.r+34,2.2,e.dmg*1.5);b.lock=.45;b.lockMv=stay;}return {mx:b.lx,my:b.ly,sp:b.lsp};}
  if(!e.tut&&b.cd<=0&&d>100&&d<260){b.cd=rand(2.6,3.4);this.fc(e,ux,1.2);this.play(e,[12,13],.42);b.lx=ux;b.ly=uy;b.lsp=Math.min(d+20,260)/.4;this.tel({k:'line',x:e.x,y:e.y,a,len:Math.min(d+20,260),w:30,at:.42,col:CHOT,fire:()=>{b.s='leap';b.t=0;this.play(e,[14,14,15],.4);}});b.lock=.42;b.lockMv=stay;return stay;}
  b.bt=(b.bt||0)-dt;if(d<e.r+30&&b.bt<=0){b.bt=1.2;this.fc(e,ux);this.play(e,[14,15],.4);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+38,w:1.4,at:.2,col:CCOL,fire:()=>this.strike(e,a,e.r+38,1.4,e.dmg*1.2)});b.lock=.4;b.lockMv=stay;return stay;}
  if(d>e.r+40&&d<320){b.off=b.off||(Math.random()<.5?1:-1)*rand(.7,1.2);const ta=Math.atan2(-uy,-ux)+b.off,px=tg.x+Math.cos(ta)*Math.max(60,d*.55),py=tg.y+Math.sin(ta)*Math.max(60,d*.55)*.8,L=Math.hypot(px-e.x,py-e.y)||1;return {mx:(px-e.x)/L,my:(py-e.y)/L,sp:sp0*1.05};}
  e.fast=d>300;return {mx:ux,my:uy,sp:sp0*(e.fast?1.25:1)};},
 /* Glassmark Arbalist: holds its range and fires an aimed bolt down a marked line */
 cf_arb(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none)return go;const sp0=e.def.speed;
  const m=d<200?{mx:-ux*.75,my:-uy*.75,sp:sp0}:d>380?go:stay;if(b.cd>0||d>580)return m;
  b.cd=rand(2.2,2.8);this.fc(e,ux,1.2);const aa=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);this.play(e,CA,1.1);
  this.tel({k:'line',x:e.x,y:e.y,a:Math.atan2(tg.y-e.y,tg.x-e.x),len:520,w:12,at:.7,col:CHOT,fire:()=>this.shoot(e,aa,440,'arrow',e.dmg*1.6)});b.lock=1.1;b.lockMv=stay;return stay;},
 /* Slagbearer: walls you off behind the furnace door; shield-bash charge that throws you back */
 cf_slag(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux),sp0=e.def.speed;
  if(b.s==='ch'){e.fast=true;if(b.t>.6){b.s='go';b.t=0;this.play(e,[16,17],.5);b.lock=.5;b.lockMv=stay;}if(!b.hit&&this.strike(e,Math.atan2(b.ly,b.lx),e.r+26,2,e.dmg*1.5,130)){b.hit=1;G.shake=Math.max(G.shake||0,.2);}return {mx:b.lx,my:b.ly,sp:sp0*4.2};}
  if(b.cd>0)return d<e.r+50?stay:go;
  if(d>130&&d<380){b.cd=rand(3.4,4.2);this.fc(e,ux,1.5);b.lx=ux;b.ly=uy;this.play(e,[12,13,14],.8);this.tel({k:'line',x:e.x,y:e.y,a,len:sp0*4.2*.6,w:e.r*1.8,at:.8,col:CHOT,fire:()=>{b.s='ch';b.t=0;b.hit=0;this.play(e,[15],.6);}});b.lock=.8;b.lockMv=stay;return stay;}
  if(d<e.r+70){b.cd=rand(1.8,2.3);this.fc(e,ux,1);this.play(e,CA,.85);this.tel({k:'arc',x:e.x,y:e.y,a,r:e.r+72,w:1.8,at:.45,col:CCOL,fire:()=>this.strike(e,a,e.r+72,1.8,e.dmg*1.2,100)});b.lock=.85;b.lockMv=stay;return stay;}
  return go;},
 /* Recollection Weaver: drifts at range; fans of memory shards and a memory pane that drags at your feet */
 cf_weav(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none)return go;const sp0=e.def.speed,a=Math.atan2(uy,ux);b.pn=(b.pn===undefined?3:b.pn)-dt;
  const m=d<230?{mx:-ux*.8,my:-uy*.8,sp:sp0}:d>420?go:{mx:-uy*.45*(b.dir||1),my:ux*.45*(b.dir||1),sp:sp0*.6};if(Math.random()<.004)b.dir=-(b.dir||1);
  if(b.pn<=0&&d<420){b.pn=rand(7,9);const tx=tg.x,ty=tg.y;this.play(e,[12,13,14,14],1);this.tel({k:'ring',x:tx,y:ty,r:96,at:.85,col:MEM,fire:o=>{for(const q of this.near(o.x,o.y,o.r)){this.hurt(q,e.dmg*.9,e);if(q.me)G.p.slowT=Math.max(G.p.slowT||0,G.clk+2);}this.cloud(tx,ty,90,e.dmg*.35,3,MEM,'cf_weav');spark(tx,ty-20,MEM,18,200);}});b.lock=1;b.lockMv=stay;return stay;}
  if(b.cd>0||d>600)return m;b.cd=rand(2.4,3);this.fc(e,ux,1.2);this.play(e,CA,1.1);const n=e.hp<e.maxhp*.5?5:3;
  this.tel({k:'fan',x:e.x,y:e.y,a,r:160,w:.9,at:.6,col:MEM,fire:()=>{for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.2;this.shoot(e,aa,300,'teal',e.dmg*1.1);}}});b.lock=1.1;b.lockMv=stay;return stay;},
 /* Foreman of the Last Shift: hammer slam (a ring and molten cracks running out), a charging smash; calls the shift */
 cf_fore(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux),sp0=e.def.speed;b.call=(b.call===undefined?9:b.call)-dt;
  if(b.call<=0&&e.hp<e.maxhp*.75){b.call=rand(14,17);banner('The Foreman calls the shift!',1.5);for(let i=0;i<3;i++){const aa=i/3*TAU+rand(0,1),x=e.x+Math.cos(aa)*160,y=e.y+Math.sin(aa)*110;if(G.zone==='dg'&&!dgWalk(G.dg,x,y,16,8))continue;G.enemies.push(makeEnemy('cf_lab',x,y,{dg:e.dg,room:e.room,tier:e.tier}));}}
  if(b.s==='ch'){e.fast=true;if(b.t>.75){b.s='go';b.t=0;this.play(e,[15,16,17],.6);this.strike(e,a,e.r+70,2.2,e.dmg*1.6,120);G.shake=Math.max(G.shake||0,.28);b.lock=.6;b.lockMv=stay;}return {mx:b.lx,my:b.ly,sp:sp0*3.6};}
  if(b.cd>0)return d<e.r+60?stay:go;
  if(d>200&&d<520&&b.ab%3!==1){b.ab++;b.cd=rand(3.2,3.8);this.fc(e,ux,1.6);b.lx=ux;b.ly=uy;this.play(e,[12,13],.85);this.tel({k:'line',x:e.x,y:e.y,a,len:sp0*3.6*.75,w:e.r*1.8,at:.85,col:CHOT,fire:()=>{b.s='ch';b.t=0;this.play(e,[14],.75);}});b.lock=.85;b.lockMv=stay;return stay;}
  if(d<300){b.ab++;b.cd=rand(2.6,3.2);this.fc(e,ux,1.4);this.play(e,CA,1.3);this.tel({k:'ring',x:e.x+ux*60,y:e.y+uy*40,r:150,at:.95,col:CHOT,fire:o=>{this.strike(e,0,190,TAU,e.dmg*1.4,90);G.shake=Math.max(G.shake||0,.32);spark(o.x,o.y,'#ff9040',26,260);
    for(let i=0;i<4;i++){const aa=a+(i-1.5)*.7;for(let k=1;k<=3;k++)this.tel({k:'ring',x:o.x+Math.cos(aa)*k*110,y:o.y+Math.sin(aa)*k*76,r:46,at:.2+k*.18,col:'#ff7a30',fire:p=>{for(const q of this.near(p.x,p.y,p.r))this.hurt(q,e.dmg*.6,e);spark(p.x,p.y,'#ffa040',6,120);}});}}});b.lock=1.3;b.lockMv=stay;return stay;}
  return go;},
 /* The Unfinished Magistrate: judgment volleys, verdict rings around you, a pane that slows; calls the guard */
 cf_mag(e,b,dt,tg,d,ux,uy,go,stay){if(tg.none||tg.obj)return this.objMv(e,b,dt,tg,d,ux,go,stay);const a=Math.atan2(uy,ux),sp0=e.def.speed;b.call=(b.call===undefined?10:b.call)-dt;
  if(b.call<=0&&e.hp<e.maxhp*.7){b.call=rand(15,18);banner('The Magistrate summons the guard!',1.5);for(const [id,k] of [['cf_pike',0],['cf_pike',1],['cf_arb',2]]){const aa=k/3*TAU+rand(0,1),x=e.x+Math.cos(aa)*170,y=e.y+Math.sin(aa)*120;if(G.zone==='dg'&&!dgWalk(G.dg,x,y,16,8))continue;G.enemies.push(makeEnemy(id,x,y,{dg:e.dg,room:e.room,tier:e.tier}));}}
  const m=d<200?{mx:-ux*.7,my:-uy*.7,sp:sp0}:d>440?go:{mx:-uy*.4*(b.dir||1),my:ux*.4*(b.dir||1),sp:sp0*.55};if(Math.random()<.004)b.dir=-(b.dir||1);
  if(b.cd>0)return m;const pick=b.ab++%3;this.fc(e,ux,1.4);
  if(pick===0){b.cd=rand(2.4,3);const n=e.hp<e.maxhp*.5?7:5;this.play(e,CA,1.2);this.tel({k:'fan',x:e.x,y:e.y,a,r:200,w:1.2,at:.7,col:'#ffd890',fire:()=>{for(let i=0;i<n;i++)this.shoot(e,a+(i-(n-1)/2)*.17,320,'lantern',e.dmg*1.1);}});b.lock=1.2;b.lockMv=stay;return stay;}
  if(pick===1){b.cd=rand(2.8,3.4);this.play(e,[12,13,14,14,15],1.2);const tx=tg.x,ty=tg.y;for(let i=0;i<5;i++){const aa=i/5*TAU+rand(0,.6),rr=i?110:0;this.tel({k:'ring',x:tx+Math.cos(aa)*rr,y:ty+Math.sin(aa)*rr*.7,r:58,at:.8+i*.08,col:'#ffd070',fire:o=>{for(const q of this.near(o.x,o.y,o.r))this.hurt(q,e.dmg*.9,e);spark(o.x,o.y-10,'#ffe0a0',8,140);}});}b.lock=1.2;b.lockMv=stay;return stay;}
  b.cd=rand(2.6,3.2);this.play(e,[12,13,14,15],1.1);this.tel({k:'line',x:e.x,y:e.y,a,len:420,w:60,at:.8,col:MEM,fire:()=>{this.strike(e,a,420,.35,e.dmg*1.3);if(Math.hypot(G.p.x-e.x,G.p.y-e.y)<440)G.p.slowT=Math.max(G.p.slowT||0,G.clk+1.6);}});b.lock=1.1;b.lockMv=stay;return stay;}});

/* ---------- Library ---------- */
{const CL=(id,o)=>Object.assign({zone:3,src:'sheet',art:'assets/sp/'+id+'_art.webp',port:'assets/sp/'+id+'_portrait.webp'},o);
Object.assign(LORE,{
 cf_lab:CL('cf_lab',{research:{kills:14,lore:20,gold:60},cls:'Cinderforge • Memory amalgam',tag:'Forge 01',q:'It still keeps the hours of a shift that ended long ago.',
  p:['Ashbound Laborers were the forges\' miners. Their bodies are charred stone now, the apron fused on, one arm still remembered in bronze.','They rush in to dig and bring the pickaxe down overhead.'],
  notes:[['Role','Melee grunt'],['Tell','The pick goes up before it comes down'],['Counter','Step out of the arc and punish the recovery']],data:[['Health','24 (scales with the zone)'],['Overhead strike','1.4× damage'],['Rush','From a few strides']],where:'Everywhere in Cinderforge Approach.'}),
 cf_pike:CL('cf_pike',{research:{kills:10,lore:20,gold:60},cls:'Cinderforge • Memory amalgam',tag:'Forge 02',q:'Behind the cracked visor, the face of the guard it was is perfectly intact.',
  p:['Echo Pikes hold the approach as they did in life. The shield blunts what comes from the front; the spear reaches far.'],
  notes:[['Role','Line guard'],['Tell','A long line before the thrust'],['Counter','Come at it from the side']],data:[['Health','40 (scales with the zone)'],['Shield','Frontal hits deal 45% less'],['Spear thrust','1.5× damage, long reach']],where:'Guarding roads, musters and the Court.'}),
 cf_hound:CL('cf_hound',{research:{kills:10,lore:20,gold:60},cls:'Cinderforge • Memory amalgam',tag:'Forge 03',q:'Kiln-ceramic ribs, and along one flank the living dog it remembers.',
  p:['Cinder Hounds stalk wide around you, then leap jaws-first. They hunt from the kilns in packs.'],
  notes:[['Role','Flanker'],['Tell','It crouches and a line marks the leap'],['Counter','Sidestep the leap; strike while it lands']],data:[['Health','26 (scales with the zone)'],['Leaping bite','1.5× damage'],['Speed','Very quick']],where:'Kiln Kennels and the forge roads.'}),
 cf_arb:CL('cf_arb',{research:{kills:10,lore:20,gold:60},cls:'Cinderforge • Memory amalgam',tag:'Forge 04',q:'Its glass chest holds the uniform it was proud of.',
  p:['Glassmark Arbalists keep their distance and take aim. The bolt flies fast and straight down the line they mark.'],
  notes:[['Role','Ranged'],['Tell','A long line while it aims'],['Counter','Step off the line; close in']],data:[['Health','22 (scales with the zone)'],['Aimed bolt','1.6× damage · fast']],where:'Behind the pikes, across the zone.'}),
 cf_slag:CL('cf_slag',{research:{kills:2,lore:60,gold:180},cls:'Cinderforge • Elite',tag:'Forge brute',q:'The furnace door it carries still shows the old civic relief.',
  p:['Slagbearers are the foundries\' line-holders: broad, slow, and nearly untouchable from the front.','They lower the door and charge, throwing you back.'],
  notes:[['Role','Tank'],['Tell','A wide line before the charge; the door drawn back before the bash'],['Counter','Get round the shield']],data:[['Health','560 (scales with the zone)'],['Shield','Frontal hits deal 55% less'],['Bash charge','1.5× damage · big knockback']],where:'Leading camps; the Kiln Passage.'}),
 cf_weav:CL('cf_weav',{research:{kills:2,lore:60,gold:180},cls:'Cinderforge • Elite',tag:'Memory caster',q:'It weaves remembered pasts into the present, one pane at a time.',
  p:['Recollection Weavers float above the floor. They throw fans of memory shards and lay a memory pane that drags at your feet.'],
  notes:[['Role','Caster'],['Tell','A fan for the shards; a ring for the pane'],['Counter','Leave the ring; close the distance']],data:[['Health','380 (scales with the zone)'],['Shard fan','3 shards, 5 when hurt'],['Memory pane','Slows for 2 s']],where:'The Memory Archive and the Court.'}),
 cf_fore:CL('cf_fore',{research:{kills:1,lore:120,gold:320},cls:'Cinderforge • Boss',tag:'Forge construct',q:'Its foreman\'s memory is still calling the shift.',
  p:['A massive furnace construct with a smith\'s apron and a human face of memory set into its frame. Its hammer splits the floor and sends molten cracks running out.','Hurt, it calls the shift and the laborers come.'],
  notes:[['Role','World boss'],['Tell','A ring for the slam, then the cracks; a wide line for the charge'],['Counter','Leave the ring sideways, between the cracks']],data:[['Health','6,400 (scales with the zone)'],['Hammer slam','1.4× damage ring + molten cracks'],['Charging smash','1.6× damage'],['Calls','Ashbound Laborers']],where:'The world boss of Cinderforge, and the heart of the Last Shift.'}),
 cf_mag:CL('cf_mag',{research:{kills:1,lore:140,gold:360},cls:'Cinderforge • Boss',tag:'Civic ruler',q:'Her judgment is preserved exactly. The rest of her never finished.',
  p:['The Unfinished Magistrate holds the city\'s capital and its court. She casts judgment in fans, rings verdicts round you, and lays a pane that slows.','Hurt, she summons the remaining guard.'],
  notes:[['Role','Boss'],['Tell','A fan for the judgment; rings for the verdict; a wide line for the pane'],['Counter','Keep moving between rings']],data:[['Health','6,000 (scales with the zone)'],['Judgment','5–7 bolts'],['Verdict','5 rings round you'],['Calls','Echo Pikes and an Arbalist']],where:'Cinderforge\'s capital, the Court That Never Fell and the Sealed Gateway.'})});}

/* ---------- ground: the eight terrain materials, banded by the fracture gradient (Ashen Verge, Cinderworks, Beacon Scar) ---------- */
const CFT=['ash','basalt','cobble','gravel','clinker','clay','embers','seam','lava'];
const CF_AT={"cfp":{"cfk_echo":[0,0,545,344],"cfk_quay":[547,0,545,344],"cfk_ward":[1094,0,545,344],"cfk_foundry":[0,346,543,284],"cfk_market":[545,346,542,282],"cfk_gate":[1089,346,508,281],"cft_offsetash":[1599,346,338,238],"cft_splitoak":[0,632,344,236],"cft_orchard":[346,632,328,232],"cft_pine":[676,632,249,224],"cft_sapwood":[927,632,298,224],"cft_splitash":[1227,632,296,223],"cft_oak":[1525,632,246,221],"cft_coppice":[1773,632,260,216],"cft_slagroots":[0,870,336,200],"cft_snag":[338,870,261,199],"cft_hollow":[601,870,282,189],"cfn_resid":[885,870,339,188],"cfn_shard":[1226,870,348,188],"cfn_brim":[1576,870,362,174],"cfm_bend":[0,1072,242,169],"cfm_rift":[244,1072,277,169],"cfn_slag":[523,1072,352,169],"cfn_iron":[877,1072,332,167],"cfm_straight":[1211,1072,280,166],"cfn_charwood":[1493,1072,356,163],"cfm_cascade":[0,1243,249,159],"cfm_crossing":[251,1243,253,157],"cfm_fork":[506,1243,247,156],"cfn_shard0":[755,1243,308,144],"cfn_iron0":[1065,1243,340,142],"cft_log":[1407,1243,359,137],"cfn_charwood0":[0,1404,310,109],"cfn_resid0":[312,1404,317,99],"cfn_slag0":[631,1404,330,96],"cfn_brim0":[963,1404,307,89],"cfp_crucible":[1272,1404,139,89]},"cfg":{"lava":[0,0,256,256],"ash":[256,0,200,200],"basalt":[456,0,200,200],"clay":[0,256,200,200],"clinker":[200,256,200,200],"cobble":[400,256,200,200],"embers":[600,256,200,200],"gravel":[0,456,200,200],"seam":[200,456,200,200]}};
const CF={req:false,img:{},
 want(now){if(this.req)return;this.req=true;
  Load.get('cfat:tex','assets/w/cfg_atlas.jpg',im=>{for(const n in CF_AT.cfg)this.img[n]=scSlice(im,CF_AT.cfg[n]);IMG['g:cf_cobble']=this.img.cobble;IMG['g:cf_basalt']=this.img.basalt;WORLD_VER++;},now);
  const SCL={};const add=(k,f,sc,ax)=>{SCL[k]=[f,sc,ax];};
  for(const n of ['oak','pine','coppice','splitash','hollow','slagroots','snag','splitoak','offsetash','sapwood','orchard'])add('cft_'+n,'cft_'+n,.62);add('cft_log','cft_log',.5);
  for(const n of ['straight','bend','fork','cascade','crossing','rift'])add('cfm_'+n,'cfm_'+n,1.2);
  for(const n of ['market','foundry','gate','quay','echo','ward'])add('cfk_'+n,'cfk_'+n,1);
  for(const n of ['charwood','charwood0','iron','iron0','brim','brim0','slag','slag0','shard','shard0','resid','resid0'])add('cfn_'+n,'cfn_'+n,.62);
  add('cfp_crucible','cfp_crucible',1.1);
  Load.get('cfat:prop','assets/sp/cfp_atlas.webp',im=>{for(const k in SCL){const [f,sc,ax]=SCL[k],r=CF_AT.cfp[f];if(!r)continue;const c=scSlice(im,r);c.k=sc;c.ax=ax||.5;PROP[k]=c;}WORLD_VER++;},now);},
 ok(){return CFT.every(n=>ok(this.img[n]));},
 band(x,y){const d=Math.hypot(x,y);return d<3000?0:d<5300?1:2;},
 tex(n){return {meadow:'ash',forest:'gravel',marsh:'clay',ruins:'basalt',path:'cobble'}[n]||'ash';},
 /* stamp a soft patch of texture t onto the chunk */
 patch(x,t,X,Y,R,al){const im=this.img[t];if(!ok(im))return;const S=Math.ceil(R*2),c=document.createElement('canvas');c.width=S;c.height=Math.ceil(S*.7);const q=c.getContext('2d');
  const g=q.createRadialGradient(S/2,c.height/2,R*.25,S/2,c.height/2,R);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.7,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');
  q.save();q.scale(1,.7);q.fillStyle=g;q.fillRect(0,0,S,S);q.restore();q.globalCompositeOperation='source-in';q.fillStyle=q.createPattern(im,'repeat');q.translate(-X,-Y);q.fillRect(X,Y,S,S);
  x.globalAlpha=al;x.drawImage(c,X-S/2,Y-c.height/2);x.globalAlpha=1;},
 ground(x,cx,cy){const ox=cx*CH,oy=cy*CH,s=WRLD.seed+313,bd=this.band(ox+CH/2,oy+CH/2);
  // material patches by band
  const PB=[[['clay',.55],['gravel',.6],['cobble',.5],['basalt',.35]],[['clinker',.7],['embers',.6],['basalt',.6],['gravel',.5]],[['seam',.75],['basalt',.7],['embers',.4],['clinker',.45]]];let P=PB[bd];
  // patches belong to the chunk they are centred in; neighbours' patches are drawn too, so none is cut at a chunk edge
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const qx=cx+dx,qy=cy+dy,n=3+Math.floor(hash2(qx,qy,s)*3);P=PB[this.band((qx+.5)*CH,(qy+.5)*CH)];
   for(let i=0;i<n;i++){const [t,al]=P[Math.floor(hash2(qx,qy,s+i*7+1)*P.length)];const X=hash2(qx,qy,s+i*7+2)*CH+dx*CH,Y=hash2(qx,qy,s+i*7+3)*CH+dy*CH,R=70+hash2(qx,qy,s+i*7+4)*120;
    if(X<-R||Y<-R||X>CH+R||Y>CH+R||inClearing(ox+X,oy+Y))continue;this.patch(x,t,X,Y,R,al);}}
  // lava flows where other zones have mountains: a crust of cracked basalt, the river of lava, its glow
  const L=[],seen=new Set();for(let gx=Math.floor((ox-260)/MT_CELL);gx<=Math.floor((ox+CH+260)/MT_CELL);gx++)for(let gy=Math.floor((oy-260)/MT_CELL);gy<=Math.floor((oy+CH+260)/MT_CELL);gy++){const l=WRLD.mtG&&WRLD.mtG.get(gx*8192+gy);if(!l)continue;for(const m of l){if(seen.has(m))continue;seen.add(m);const X=m.x-ox,Y=m.y-oy;if(X<-m.r*2||Y<-m.r*2||X>CH+m.r*2||Y>CH+m.r*2)continue;L.push({X,Y,r:m.r});}}
  if(!L.length)return;
  const lay=(t,k,ry,al,comp)=>{const im=this.img[t];if(!ok(im))return;const c=document.createElement('canvas');c.width=c.height=CH;const q=c.getContext('2d');q.fillStyle='#fff';for(const m of L){q.beginPath();q.ellipse(m.X,m.Y,m.r*k,m.r*k*ry,0,0,TAU);q.fill();}
   q.globalCompositeOperation='source-in';q.fillStyle=q.createPattern(im,'repeat');q.fillRect(0,0,CH,CH);x.save();x.globalAlpha=al;if(comp)x.globalCompositeOperation=comp;x.drawImage(c,0,0);x.restore();};
  lay('basalt',1.42,.8,1);lay('embers',1.24,.8,.9);lay('lava',1.0,.8,1);
  x.save();x.globalCompositeOperation='lighter';for(const m of L){const g=x.createRadialGradient(m.X,m.Y,m.r*.3,m.X,m.Y,m.r*1.6);g.addColorStop(0,'rgba(255,120,30,.28)');g.addColorStop(1,'rgba(255,80,10,0)');x.fillStyle=g;x.beginPath();x.ellipse(m.X,m.Y,m.r*1.6,m.r*1.25,0,0,TAU);x.fill();}x.restore();},
 lists:[[['cft_oak',1.2],['cft_pine',1.2],['cft_coppice',1],['cft_splitash',.9],['cft_log',.4]],[['cft_hollow',1],['cft_slagroots',1],['cft_snag',1.1],['cft_log',.6],['cft_pine',.5]],[['cft_splitoak',1],['cft_offsetash',1],['cft_sapwood',.9],['cft_orchard',.8],['cft_snag',.5]]],
 dens:[.16,.13,.12],
 pick(bd,u){return f1Pick(this.lists[bd],u);},
 /* the six burnt-city districts as landmarks */
 landmarks(lms,r0){for(const n of ['market','quay','echo','ward']){for(let k=0;k<80;k++){const a=r0()*TAU,d=900+r0()*4800,x=Math.cos(a)*d,y=Math.sin(a)*d;
   if(Terrain.inMountain(x,y,260)||Math.hypot(x+240,y+170)<700||WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<520)||WRLD.camps.some(e=>Math.hypot(e.x-x,e.y-y)<620)||lms.some(l=>Math.hypot(l.x-x,l.y-y)<900))continue;lms.push({k:'cfk_'+n,x,y,hw:1});break;}}},
 /* a few painted lava modules ride on the flows */
 mods:['cfm_cascade','cfm_fork','cfm_bend','cfm_straight','cfm_cascade','cfm_rift'],
 spr(m){if(m.sd%4)return null;const n=this.mods[(m.sd>>3)%this.mods.length],im=PROP[n];return im?{x:m.x,y:m.y+m.r*.4,n,sc:m.r/95,fl:!!(m.sd&16)}:null;}};
for(const n of ['oak','coppice','splitash','hollow','splitoak','offsetash','sapwood','orchard'])SOLID['cft_'+n]=17;Object.assign(SOLID,{cft_pine:13,cft_slagroots:22,cft_snag:12,cft_log:20});
/* hooks into the world */
{const _z=zTex;zTex=function(n){if(WRLD&&WRLD.zone===3&&CF.ok()){const im=CF.img[CF.tex(n)];if(ok(im))return im;}return _z(n);};}
{const _b=buildChunk;buildChunk=function(cx,cy){const c=_b(cx,cy);if(WRLD.zone===3&&CF.ok()){const x=c.getContext('2d');CF.ground(x,cx,cy);x.globalCompositeOperation='multiply';x.fillStyle='#efe2d4';x.fillRect(0,0,CH,CH);x.globalCompositeOperation='source-over';}return c;};}
{const _g=getChunk;getChunk=function(cx,cy,f){if(WRLD&&WRLD.zone===3){if(!CF.req)CF.want(true);if(!CF.ok())return null;}return _g(cx,cy,f);};}
{const _p=cellProp;cellProp=function(cx,cy){if(!WRLD||WRLD.zone!==3)return _p(cx,cy);const k=cx+','+cy;let v=propCache.get(k);if(v!==undefined)return v;v=null;const s=WRLD.seed,x=(cx+.15+hash2(cx,cy,s+2)*.7)*PCELL,y=(cy+.15+hash2(cx,cy,s+3)*.7)*PCELL,bd=CF.band(x,y);
  if(hash2(cx,cy,s+4)<CF.dens[bd]&&!inClearing(x,y)&&!Terrain.inMountain(x,y,90)&&biomeW(x,y)[4]<.3){const pk=CF.pick(bd,hash2(cx,cy,s+5));v={x,y,n:pk[0],sc:.8+hash2(cx,cy,s+6)*.3,fl:hash2(cx,cy,s+7)<.5};}
  propCache.set(k,v);if(propCache.size>6000)propCache=new Map();return v;};}
{const _s=Terrain.sprites.bind(Terrain);Terrain.sprites=function(list,c,inV){const W=WRLD;if(!W||W.zone!==3||!W.mts||G.zone!=='world')return _s(list,c,inV);const cam=G.cam,vw=W_()/Z,vh=H/Z;
  for(let gx=Math.floor((cam.x-300)/MT_CELL);gx<=Math.floor((cam.x+vw+300)/MT_CELL);gx++)for(let gy=Math.floor((cam.y-300)/MT_CELL);gy<=Math.floor((cam.y+vh+400)/MT_CELL);gy++){const l=W.mtG.get(gx*8192+gy);if(!l)continue;
   for(const m of l){if(Math.floor(m.x/MT_CELL)!==gx||Math.floor(m.y/MT_CELL)!==gy||!inV(m.x,m.y,m.r*2.4))continue;const p=CF.spr(m);if(p)list.push({x:p.x,y:p.y-40,pr:p,low:true,d:()=>drawProp(c,p)});
    // a live glow over the flow
    list.push({x:m.x,y:m.y-400,low:true,d:()=>{const k=.5+.5*Math.sin(G.clk*1.6+m.sd);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.16+.1*k;const D=glowDot('#ff7a20',m.r*.7);c.drawImage(D,m.x-D.width/2,m.y-D.height/2*.7,D.width,D.height*.7);c.restore();}});}}};}
{const _r=Terrain.radar.bind(Terrain);Terrain.radar=function(c,x0,y0,sc){const W=WRLD;if(!W||W.zone!==3||!W.mtSeg)return _r(c,x0,y0,sc);c.save();c.strokeStyle='rgba(255,110,30,.95)';c.lineCap='round';for(const [R,a0,a1] of W.mtSeg){c.lineWidth=3;c.beginPath();c.arc(x0,y0,R*sc,a0,a1);c.stroke();}c.restore();};}
/* resource nodes: charwood, cinder iron (or slagstone), brimstone, memory shards (or beacon residue) */
{const _d=drawNode;drawNode=function(c,q){if(!WRLD||WRLD.zone!==3)return _d(c,q);const f=q.amt/q.max,alt=(Math.floor(q.x*.37+q.y*.11)&1)===1;
  const n={timber:'charwood',iron:alt?'slag':'iron',food:'brim',lore:alt?'resid':'shard'}[q.kind]||'iron',im=PROP['cfn_'+n+(f>.15?'':'0')];
  if(!im)return _d(c,q);const w=im.width*im.k*PS*1.25,h=im.height*im.k*PS*1.25;shadow(c,q.x,q.y+4,w*.42,h*.1,.28);c.drawImage(im,q.x-w/2,q.y-h*.82,w,h);
  if(G.cmd||q.risk){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle=q.risk?'#ffb090':'#f0e4c0';c.lineWidth=3;c.strokeStyle='#000a';const t=`${RES[q.kind].icon} ${Math.ceil(q.amt)}${q.risk?' ⚠':''}`;c.strokeText(t,q.x,q.y+38);c.fillText(t,q.x,q.y+38);c.restore();}};}
try{if(ensureCamp().zone===3)CF.want(false);}catch(e){}

/* ---------- camps: six fractured encampments (painting px at 1.3x) ---------- */
BCZ[3]={mi:[13,14,15,17],ma:[16,18]};
Object.assign(BCG,{"13":{"w":715,"h":325,"g":[]},"14":{"w":711,"h":325,"g":[]},"15":{"w":753,"h":325,"g":[]},"16":{"w":715,"h":322,"g":[{"x":193,"y":34,"w":205,"h":132,"base":161,"arch":[[312,62],[348,57]],"nm":"Rampart tower"},{"x":554,"y":0,"w":143,"h":153,"base":148,"arch":[[621,23]],"nm":"Slag tank"}]},"17":{"w":711,"h":322,"g":[]},"18":{"w":753,"h":322,"g":[]}});
{const V={
 13:{name:'Ash Quarry',yard:[250,175],lead:[300,190],boss:'cf_slag',spots:[[230,170],[260,190],[320,195],[400,185],[430,140],[470,110],[410,95]],mobs:['cf_lab','cf_lab','cf_lab','cf_lab','cf_arb'],
   occ:[[320,0,450,100,98],[135,125,225,170,168],[460,55,525,100,98],[120,15,320,90,88]],solid:[[330,140,38],[220,70,40],[160,110,30],[140,160,24],[370,80,26],[480,75,22],[230,183,16],[350,172,14],[520,150,30]]},
 14:{name:'Broken Muster',yard:[300,150],lead:[320,150],boss:'cf_slag',spots:[[250,150],[350,150],[300,185],[200,145],[420,160],[300,120],[380,120]],mobs:['cf_pike','cf_pike','cf_pike','cf_arb','cf_arb'],
   occ:[[190,0,500,90,88],[130,60,200,175,172],[210,95,290,138,136],[340,95,405,135,133],[195,155,260,198,196],[330,160,410,198,196]],solid:[[255,115,30],[375,112,30],[230,178,28],[370,180,30],[165,170,18],[200,130,16],[460,90,16],[300,65,60],[200,70,30],[450,60,40],[490,140,25]]},
 15:{name:'Kiln Kennels',yard:[300,130],lead:[290,140],boss:'cf_slag',spots:[[240,130],[340,110],[420,160],[300,165],[200,170],[460,175],[350,180]],mobs:['cf_hound','cf_hound','cf_hound','cf_hound','cf_lab'],
   occ:[[150,25,290,118,116],[285,0,500,95,92],[375,80,490,155,152],[200,150,300,205,200]],solid:[[220,80,45],[320,75,22],[430,120,40],[465,55,26],[355,135,22],[250,180,28],[150,130,30],[510,140,25],[390,60,30]]},
 16:{name:'Slag Bastion',yard:[330,95],lead:[330,90],boss:'cf_slag',esc:['cf_weav','cf_slag'],spots:[[280,85],[360,80],[330,120],[400,170],[450,195],[250,100],[380,110],[300,60],[420,185],[360,150],[300,105]],
   mobs:['cf_pike','cf_pike','cf_pike','cf_arb','cf_arb','cf_arb','cf_lab','cf_lab','cf_hound','cf_hound'],
   occ:[[150,95,320,200,195],[420,100,530,190,186],[150,40,215,125,120]],solid:[[220,155,45],[160,150,30],[300,175,22],[440,140,40],[500,150,25],[260,215,40],[200,190,25],[180,80,30]]},
 17:{name:'Memory Archive',yard:[350,165],lead:[355,160],boss:'cf_weav',spots:[[300,160],[410,165],[355,195],[250,170],[460,180],[330,130],[390,125]],mobs:['cf_pike','cf_arb','cf_arb','cf_lab','cf_lab'],
   occ:[[140,20,320,115,112],[330,10,525,100,96],[150,95,215,160,155],[240,100,330,145,142],[400,90,500,165,160],[180,130,240,215,205],[425,140,480,215,205]],solid:[[180,125,30],[275,90,30],[290,128,26],[370,70,30],[440,112,26],[470,145,20],[210,170,20],[450,180,20],[175,60,30],[470,60,30],[230,200,18]]},
 18:{name:'Magistrate\'s Court',yard:[260,180],lead:[450,110],boss:'cf_weav',esc:['cf_slag','cf_weav'],spots:[[220,170],[300,190],[260,150],[380,160],[450,120],[500,110],[350,200],[200,200],[420,170],[480,90],[320,140]],
   mobs:['cf_pike','cf_pike','cf_pike','cf_pike','cf_arb','cf_arb','cf_arb','cf_lab','cf_lab','cf_hound'],
   occ:[[150,30,240,175,172],[250,60,340,150,146],[340,0,560,110,104],[420,120,540,180,175],[170,160,230,225,220]],solid:[[170,120,35],[190,180,25],[290,95,30],[215,210,20],[470,60,30],[350,60,25],[520,150,22],[460,150,22],[555,100,20],[395,70,18]]}};
 const S=1.3;for(const k in V){const A=V[k],P=p=>[Math.round(p[0]*S),Math.round(p[1]*S)];A.yard=P(A.yard);A.lead=P(A.lead);A.spots=A.spots.map(P);A.occ=A.occ.map(o=>[o[0]*S,o[1]*S,o[2]*S,o[3]*S,(o[4]||o[3])*S]);A.solid=A.solid.map(s=>[s[0]*S,s[1]*S,s[2]*S]);
  A.tower='cf_tower';A.archF='cf_arb';A.archS=[13,14,15];A.elites=['cf_slag','cf_weav'];A.lt='a Slagbearer or Recollection Weaver';BCAMP[k]=A;}}

/* ---------- delves: The Court That Never Fell (10), The Last Shift (5), the Kiln Passage (3, every small delve) ---------- */

DUNGEONS.cf_court={name:'The Court That Never Fell',bf:1,tpl:'court',floor:'cf_cobble',wall:'#160e0c',torch:'#ff9a40',mobs:['cf_pike','cf_arb','cf_lab'],elite:'cf_slag',boss:'cf_mag',props:[],lava:1,nobanner:1,
 desc:'Ten rooms of the old civic court: an atrium, burned records, barracks and kennels, a furnace tribunal, a remembered garden, and the Unfinished Magistrate on her seat.'};
DUNGEONS.cf_shift={name:'The Last Shift',bf:1,tpl:'shift',floor:'cf_cobble',wall:'#160e0c',torch:'#ff8a30',mobs:['cf_lab','cf_hound','cf_arb'],elite:'cf_slag',boss:'cf_fore',props:[],lava:1,nobanner:1,
 desc:'A five-room foundry: the intake hall, the casting floor with its crucibles, the optional workers\' memory, the kiln passage, and the Foreman\'s furnace.'};
DUNGEONS.cf_kiln={name:'Kiln Passage',bf:1,tpl:'kiln',floor:'cf_cobble',wall:'#160e0c',torch:'#ff8a30',mobs:['cf_lab','cf_hound'],elite:'cf_slag',boss:'cf_slag',props:[],lava:1,nobanner:1,
 desc:'Three rooms below the foundry: an intake hall, the kiln passage itself, and a Slagbearer holding the casting floor.'};
BDelve.ZK[3]={maj:['cf_court','cf_shift','cf_shift','cf_shift'],sm:'cf_kiln'};
/* rooms: lava is 'wt' (impassable), stone bridges and islands 'br'; pr: [prop,fx,fy,scale,flip,solidW,solidH] */
Object.assign(BDT,{
 court:{cn:[[0,1],[1,2],[1,3],[3,4],[2,5],[1,6],[6,7],[7,8],[8,9]],rooms:[
  {n:'01 · Ash Gate',x:1200,y:3600,w:700,h:480,aw:1,m:[['cf_pike',.3,.35],['cf_pike',.7,.35]],pr:[['p_pillar',.12,.2,.9,0,40,24],['p_pillar',.88,.2,.9,0,40,24]]},
  {n:'02 · Split Atrium',x:1000,y:2700,w:1100,h:640,m:[['cf_pike',.3,.5],['cf_arb',.7,.3],['cf_lab',.5,.75],['cf_lab',.2,.7]],wt:[[.42,.1,.58,.32]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.85,.2,.9,0,40,24],['p_pillar',.15,.8,.9,0,40,24],['p_pillar',.85,.8,.9,0,40,24]]},
  {n:'03 · Burned Records',x:-100,y:2500,w:800,h:640,m:[['cf_weav',.5,.45],['cf_lab',.25,.7],['cf_arb',.75,.7]],pr:[['bx_bench',.25,.2,1,0],['bx_bench',.7,.2,1,1],['bx_rack',.15,.55,1],['bx_rack',.85,.55,1,1],['bx_bench',.5,.85,.9]]},
  {n:'04 · Barracks',x:2400,y:2700,w:800,h:560,m:[['cf_pike',.3,.4],['cf_pike',.6,.6],['cf_pike',.75,.3]],pr:[['bx_rack',.15,.2,1],['bx_rack',.35,.18,1,1],['bx_bench',.7,.75,1],['bx_bench',.3,.8,1,1]]},
  {n:'05 · Hound Gallery',x:3500,y:2400,w:800,h:620,m:[['cf_hound',.3,.4],['cf_hound',.6,.5],['cf_hound',.75,.3],['cf_hound',.5,.75]],pr:[['p_pillar',.1,.3,.9,0,40,24],['p_pillar',.9,.3,.9,0,40,24]]},
  {n:'06 · Evidence Vault',x:-100,y:1300,w:700,h:560,m:[['cf_arb',.3,.6],['cf_arb',.7,.6]],ch:[[.5,.3,2],[.25,.3,1]],pr:[['cfp_crucible',.85,.25,.9,0,90,34],['bx_rack',.12,.75,1]]},
  {n:'07 · Furnace Tribunal',x:1100,y:1700,w:900,h:620,m:[['cf_slag',.5,.45],['cf_lab',.25,.65],['cf_lab',.75,.65]],wt:[[0,0,.14,.4],[.86,0,1,.4]],pr:[['cfp_crucible',.25,.2,1.2,0,100,36],['cfp_crucible',.75,.2,1.2,1,100,36]]},
  {n:'08 · Remembered Garden',x:1100,y:800,w:900,h:620,m:[['cf_weav',.5,.4],['cf_hound',.3,.7],['cf_hound',.7,.7]],pr:[['cft_orchard',.2,.3,.75,0,40,24],['cft_sapwood',.8,.3,.75,1,40,24],['cft_splitoak',.2,.8,.7,0,40,24],['cft_offsetash',.8,.8,.7,1,40,24]]},
  {n:'09 · Witness Hall',x:1150,y:0,w:800,h:520,m:[['cf_slag',.35,.45],['cf_weav',.65,.45]],pr:[['p_pillar',.15,.25,.9,0,40,24],['p_pillar',.85,.25,.9,0,40,24],['bx_bench',.3,.8,.9],['bx_bench',.7,.8,.9,1]]},
  {n:'10 · Magistrate\'s Seat',x:900,y:-1100,w:1300,h:860,boss:['cf_mag',.5,.45,.62],ch:[[.5,.12,2]],wt:[[0,.62,.12,1],[.88,.62,1,1]],dc:[['dais',.5,.4,.3,.2]],pr:[['p_pillar',.2,.25,.9,0,40,24],['p_pillar',.8,.25,.9,0,40,24],['p_pillar',.2,.7,.9,0,40,24],['p_pillar',.8,.7,.9,0,40,24]]}]},
 shift:{cn:[[0,1],[1,2],[1,3],[3,4]],rooms:[
  {n:'01 · Intake Hall',x:900,y:2000,w:700,h:500,aw:1,m:[['cf_lab',.3,.35],['cf_lab',.7,.35],['cf_lab',.5,.55]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.85,.2,.9,0,40,24]]},
  {n:'02 · Casting Floor',x:600,y:1000,w:1300,h:760,m:[['cf_slag',.5,.5],['cf_lab',.25,.7],['cf_lab',.75,.7],['cf_lab',.3,.3],['cf_arb',.7,.3]],wt:[[.08,.08,.22,.3],[.78,.08,.92,.3],[.4,.82,.6,1]],
   pr:[['cfp_crucible',.35,.18,1.2,0,100,36],['cfp_crucible',.5,.16,1.2,1,100,36],['cfp_crucible',.65,.18,1.2,0,100,36]]},
  {n:'03 · Workers\' Memory',x:2150,y:1000,w:800,h:600,m:[['cf_weav',.55,.45]],ch:[[.8,.75,2],[.3,.75,1]],pr:[['bx_bench',.5,.35,1.2],['bx_bench',.5,.6,1.2,1]]},
  {n:'04 · Kiln Passage',x:-550,y:200,w:850,h:1200,m:[['cf_hound',.4,.3],['cf_hound',.6,.5],['cf_arb',.5,.7],['cf_arb',.3,.85]],wt:[[0,.1,.16,.9],[.84,.1,1,.9]]},
  {n:'05 · Foreman\'s Furnace',x:400,y:-300,w:1500,h:900,boss:['cf_fore',.5,.45,.6],ch:[[.85,.15,2]],wt:[[0,0,1,.1],[0,.1,.08,1],[.92,.1,1,1]],br:[[.4,0,.6,.1]],pr:[['cfp_crucible',.15,.25,1.3,0,110,36],['cfp_crucible',.85,.75,1.3,1,110,36]]}]},
 kiln:{rooms:[
  {n:'Intake Hall',x:0,y:0,w:640,h:480,aw:1,m:[['cf_lab',.7,.4],['cf_lab',.75,.65]],pr:[['p_pillar',.2,.2,.9,0,40,24]]},
  {n:'Kiln Passage',x:880,y:-60,w:900,h:600,m:[['cf_hound',.3,.4],['cf_hound',.6,.6],['cf_arb',.8,.35]],wt:[[.3,0,.7,.16],[.3,.84,.7,1]]},
  {n:'Casting Floor',x:2020,y:-140,w:900,h:700,boss:['cf_slag',.5,.45,2.4],ch:[[.8,.2,2]],wt:[[0,0,.12,.3],[.88,0,1,.3]],pr:[['cfp_crucible',.3,.2,1.2,0,100,36],['cfp_crucible',.7,.2,1.2,1,100,36]]}]}});
/* corridors from an explicit connection list (cn) for branching floor plans */
{const _l=BDelve.layout.bind(BDelve);BDelve.layout=function(def,entr,r){const T=BDT[def.tpl],o=_l(def,entr,r);if(!T.cn)return o;const rooms=o.rooms,cw=140,cor=(a,b)=>{const A=rooms[a],B=rooms[b];
  if(B.x>=A.x+A.w||A.x>=B.x+B.w){const [L,R]=B.x>=A.x+A.w?[A,B]:[B,A],y0=Math.max(L.y,R.y)+60,y1=Math.min(L.y+L.h,R.y+R.h)-60,cy=(y0+y1)/2;return {x:L.x+L.w-2,y:cy-cw/2,w:R.x-(L.x+L.w)+4,h:cw};}
  const [U,D]=B.y>=A.y+A.h?[A,B]:[B,A],x0=Math.max(U.x,D.x)+60,x1=Math.min(U.x+U.w,D.x+D.w)-60,cx=(x0+x1)/2;return {x:cx-cw/2,y:U.y+U.h-2,w:cw,h:D.y-(U.y+U.h)+4};};
  o.corr=T.cn.map(([a,b])=>cor(a,b));return o;};}
/* no Red Sash banners in the forge delves */
{const _d=BDelve.dress.bind(BDelve);BDelve.dress=function(D,r){_d(D,r);if(D.def.nobanner)D.props=D.props.filter(p=>p.n!=='bx_banner');};}
/* lava instead of water: molten channels, basalt bridges */
{const _w=BDelve.water.bind(BDelve);BDelve.water=function(c,D){if(!D.def.lava)return _w(c,D);const im=CF.img.lava,bs=CF.img.basalt;const t=G.clk;
  for(const w of D.wat){if(!this.vis(w))continue;const ww=w.x1-w.x0,hh=w.y1-w.y0;
   if(ok(im)){c.save();c.fillStyle=c.createPattern(im,'repeat');c.translate(Math.sin(t*.3)*6,t*4%256);c.fillRect(w.x0-Math.sin(t*.3)*6,w.y0-t*4%256,ww,hh);c.restore();}else{c.fillStyle='#e05a18';c.fillRect(w.x0,w.y0,ww,hh);}
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.18+.08*Math.sin(t*2+w.sd);c.fillStyle='#ff8a30';c.fillRect(w.x0,w.y0,ww,hh);c.restore();
   c.strokeStyle='rgba(30,14,8,.85)';c.lineWidth=6;c.strokeRect(w.x0+3,w.y0+3,ww-6,hh-6);c.strokeStyle='rgba(255,170,80,.5)';c.lineWidth=2;c.strokeRect(w.x0+7,w.y0+7,ww-14,hh-14);}
  for(const b of D.brg){if(!this.vis(b))continue;const bw=b.x1-b.x0,bh=b.y1-b.y0;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(b.x0+4,b.y0+8,bw,bh);
   if(ok(bs)){c.fillStyle=c.createPattern(bs,'repeat');c.fillRect(b.x0,b.y0,bw,bh);}else{c.fillStyle='#4a4246';c.fillRect(b.x0,b.y0,bw,bh);}c.strokeStyle='rgba(20,12,8,.7)';c.lineWidth=3;c.strokeRect(b.x0,b.y0,bw,bh);}};}
/* entrances: the Cinder Gate for the Court, Foundry Row for the Last Shift and the Kiln Passage */
{const _e=BDelve.entrSpr.bind(BDelve);BDelve.entrSpr=t=>t==='cf_court'?PROP.cfk_gate||null:t==='cf_shift'||t==='cf_kiln'?PROP.cfk_foundry||null:_e(t);}
{const _dd=delveDesc;delveDesc=(type,w)=>(w||WRLD)&&(w||WRLD).zone===3&&DUNGEONS[type]&&DUNGEONS[type].bf?DUNGEONS[type].desc:_dd(type,w);}
