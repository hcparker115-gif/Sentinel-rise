/* ============================ missions ============================
   exped: the original expedition (explore, operation objectives, extract)
   horde: 8 waves converge on the landing; survive them all
   snd:   marked warlords with guard bands are spread across the zone; slay them all, then extract
   td:    the Beacon stands at the landing; 10 waves march down 3 lanes; towers go on build pads; keep the Beacon alive
   All mission state lives in G.ms and is simulated by the zone owner (solo, strategist, or the host). */
const TOWERS={
 arrow:{name:'Arrow Tower',icon:'🏹',cost:60,hp:320,rng:300,cd:.8,dmg:22,col:'#e8d8a8'},
 barricade:{name:'Barricade',icon:'🪵',cost:30,hp:700,block:true},
 frost:{name:'Frost Spire',icon:'❄️',cost:90,hp:300,rng:240,cd:1.3,dmg:13,slow:.45,aoe:75,col:'#9ad8ff'},
 brazier:{name:'Fire Brazier',icon:'🔥',cost:110,hp:360,rng:210,cd:1.5,dmg:34,aoe:85,burn:true,col:'#ffa04a'},
 ward:{name:'Healing Ward',icon:'✚',cost:80,hp:260,heal:7,rng:190,col:'#9aff9a'}};
TOWERS.outpost={name:'Outpost',icon:'🚩',cost:100,hp:900,rng:230,cd:1.1,dmg:12,col:'#bfe0ff',outpost:true};
TOWERS.ballista={name:'Ballista',icon:'🎯',cost:120,hp:340,rng:440,cd:2.2,dmg:70,col:'#f0e0b0'};
TOWERS.storm={name:'Storm Pylon',icon:'⚡',cost:130,hp:320,rng:250,cd:1.5,dmg:20,chain:3,col:'#fff07a'};
const TOWER_ORDER=['arrow','barricade','frost','brazier','ward'],TOWER_ALL=TOWER_ORDER.concat(['outpost','ballista','storm','house']);
function towersOpen(){const l=(save.camp&&save.camp.bld.workshop)||0,o=TOWER_ORDER.slice(0,1+l);if(G&&G.terr)o.push('outpost');if(hasBP('ballista'))o.push('ballista');if(hasBP('storm'))o.push('storm');if(typeof Watch!=='undefined'){const n=Watch.owned();if(n>=1)o.push('arcanum');if(n>=3)o.push('verdant');}return o;}
const Mission={
 init(){
  const mode=G.mode||'exped';G.ms={mode,wave:0,phase:'prep',t:0,res:null,salv:(mode==='td'?160:mode==='horde'?90:40)+Sect.b('salv'),structs:[],beacon:null,lanes:null,pads:null,marks:[],sid:0};
  if(mode==='horde'||mode==='td'){G.nextPortal=1e9;G.ms.t=mode==='td'?14:14;}
  if(mode==='td')this.initTD();
  if(mode==='snd')this.initSND();
  if(mode!=='exped')banner(ZONES[G.campZone].name+' — '+MISSIONS[mode].name,3.4);
 },
 ambient(){return !G.ms||G.ms.mode==='exped'||G.ms.mode==='snd';},
 waves(){return G.ms.mode==='td'?10:8;},
 /* ---- tower defense layout ---- */
 initTD(){const r=mulberry(WRLD.seed^0x7d),a0=r()*TAU,ms=G.ms;ms.beacon={x:0,y:-30,hp:0,maxhp:0};ms.beacon.maxhp=ms.beacon.hp=3000*(1+.35*G.campZone);
  ms.lanes=[];ms.pads=[];
  for(let i=0;i<3;i++){const a=a0+i*TAU/3+(r()-.5)*.5,L=1050,wob=(r()-.5)*.9,pts=[];
   for(let k=0;k<=6;k++){const f=1-k/6,aa=a+Math.sin(f*Math.PI)*wob*.5,d=60+f*(L-60);pts.push({x:Math.cos(aa)*d,y:Math.sin(aa)*d-30});}
   ms.lanes.push(pts);
   for(const [k,side] of [[1,1],[3,-1],[4,1]]){const q=pts[k],q2=pts[k+1],dx=q2.x-q.x,dy=q2.y-q.y,l=Math.hypot(dx,dy)||1;ms.pads.push({x:q.x-dy/l*side*95,y:q.y+dx/l*side*95,lane:i,used:null});}}
  ms.pads=ms.pads.filter(pd=>Math.hypot(pd.x+240,pd.y+170)>150);
  // a few pads around the Beacon itself
  for(let i=0;i<3;i++){const a=a0+Math.PI/3+i*TAU/3,x=Math.cos(a)*150,y=Math.sin(a)*150-30;if(Math.hypot(x+240,y+170)>150)ms.pads.push({x,y,lane:-1,used:null});}
 },
 /* ---- search & destroy layout ---- */
 initSND(){const r=mulberry(WRLD.seed^0x5d),n=3+Math.min(2,G.campZone),ms=G.ms,bi=b=>BIOME_ELITE[BIOMES[b]];
  for(let i=0,tries=0;i<n&&tries<200;tries++){const a=r()*TAU,d=1500+r()*5000,x=Math.cos(a)*d,y=Math.sin(a)*d;if(Terrain.inMountain(x,y,120))continue;
   if(ms.marks.some(m=>Math.hypot(m.x-x,m.y-y)<600)||WRLD.camps.some(c=>Math.hypot(c.x-x,c.y-y)<380)||WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<380))continue;
   const camp={x,y,type:{name:'Warlord\'s warband'},cleared:false,props:[],snd:true,alert:false};
   const lid=rpick(r,bi(biomeAt(x,y))),L=makeEnemy(lid,x,y,{camp,dormant:true,wake:340,hsMul:2.6,dmgMul:1.2,noAlpha:true});L.mark=i;G.enemies.push(L);
   for(let k=0;k<5;k++){const aa=r()*TAU,dd=50+r()*90;G.enemies.push(makeEnemy(pickType(G.t+120,biomeAt(x,y)),x+Math.cos(aa)*dd,y+Math.sin(aa)*dd*.8,{camp,dormant:true,wake:340,hsMul:1.2}));}
   ms.marks.push({i,x,y,name:L.def.name,dead:false});i++;}
 },
 onKill(e){const ms=G.ms;if(!ms)return;ms.salv+=(e.def.boss?25:e.def.elite?10:2)*(1+.1*fr('engineer'));
  if(e.mark!==undefined){const m=ms.marks[e.mark];if(m&&!m.dead){m.dead=true;if(G.role!=='strat'){Terr.loot('warlord',e.x,e.y);}Terr.flip(e.x,e.y,'Warlord slain');const left=ms.marks.filter(q=>!q.dead).length;
   banner(left?`Warlord slain — ${left} remain`:'All warlords slain! Reach the Recall Anchor.',3.5);
   if(!left&&G.zone==='world'){const a=Math.random()*TAU;G.portals.push({x:G.p.x+Math.cos(a)*260,y:G.p.y+Math.sin(a)*260,r:78,life:9999,prog:0,perma:true});}}}},
 /* ---- waves (horde / td) ---- */
 spawnWave(){const ms=G.ms,n=ms.wave,mode=ms.mode,count=Math.round((mode==='td'?5+n*4:6+n*4)*((G.pm&&G.pm.spawn)||1));
  ms.queue=[];for(let i=0;i<count;i++)ms.queue.push({id:null,lane:mode==='td'?i%3:-1,delay:i*(mode==='td'?.55:.32)});
  const eliteN=n>=3?Math.floor((n-1)/2):0;for(let i=0;i<eliteN;i++)ms.queue.push({elite:true,lane:mode==='td'?i%3:-1,delay:count*.3+i});
  if(n===this.waves())ms.queue.push({boss:true,lane:0,delay:count*.3+2});
  ms.qt=0;banner(`Wave ${n} of ${this.waves()}`,2.6);},
 spawnOne(q){const ms=G.ms,bi=biomeAt(G.p.x,G.p.y);let id=q.elite||q.boss?rpick(Math.random,BIOME_ELITE[BIOMES[Math.max(0,Math.min(3,bi))]]):pickType(G.t+ms.wave*40,bi),x,y;
  if(ms.mode==='td'){const p0=ms.lanes[q.lane][0];x=p0.x+rand(-40,40);y=p0.y+rand(-40,40);}
  else{const a=Math.random()*TAU,d=760+Math.random()*160;x=Math.cos(a)*d;y=Math.sin(a)*d;}
  const e=makeEnemy(id,x,y,{hsMul:(q.boss?3.2:q.elite?1.6:1)*(1+ms.wave*.05),dmgMul:q.boss?1.3:1,noAlpha:!!q.boss});e.wave=true;if(q.lane>=0){e.lane=q.lane;e.wp=1;}if(q.boss)e.mboss=true;G.enemies.push(e);},
 update(dt){const ms=G.ms;if(!ms||G.fol)return;ms.t-=dt;const mode=ms.mode;
  if(mode==='horde'||mode==='td'){
   if(ms.phase==='prep'&&ms.t<=0){ms.wave++;ms.phase='wave';this.spawnWave();}
   else if(ms.phase==='wave'){ms.qt+=dt;while(ms.queue.length&&ms.queue[0].delay<=ms.qt)this.spawnOne(ms.queue.shift());
    const alive=G.enemies.filter(e=>e.wave&&!e.dead).length;
    if(!ms.queue.length&&alive===0){if(ms.wave>=this.waves()){ms.phase='won';ms.t=3.5;banner(mode==='td'?'The Beacon holds! Victory!':'The horde is broken! Victory!',4);}
     else{ms.phase='prep';ms.t=mode==='td'?12:12;ms.salv+=20+ms.wave*4;banner(`Wave ${ms.wave} cleared — next wave in ${Math.round(ms.t)}s`,2.6);Squad.reinforce();}}}
   else if(ms.phase==='won'&&ms.t<=0&&!ms.res){ms.res='win';endRun(true);}
   if(mode==='td'){ms.pt=(ms.pt||0)-dt;if(ms.pt<=0){ms.pt=1.4;const b=ms.beacon,dmg=22*(1+.3*G.campZone)*(1+G.t/500);let hit=0;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-b.x,(e.y-b.y)*1.3)<160){hitEnemy(e,dmg,(e.x-b.x)*1.5,(e.y-b.y)*1.5,true,true);hit++;}}if(hit)G.fx.push({k:'ring2',x:b.x,y:b.y,r:160,col:'#8ad8ff',t:.4,max:.4});}}
   if(mode==='td'&&ms.beacon.hp<=0&&!ms.res){ms.res='lose';banner('The Beacon has fallen…',3);endRun(false);}}
  if(window.__autob){ms.abT=(ms.abT||0)-dt;if(ms.abT<=0){ms.abT=1;const o=towersOpen(),t=o[Math.floor(Math.random()*o.length)];if(t!=='barricade'&&t!=='ward'){const pd=ms.pads?ms.pads.find(q=>!q.used):{x:G.p.x+rand(-200,200),y:G.p.y+rand(-200,200)};if(pd)Squad.build(t,pd.x,pd.y,true);}}}
  Squad.updateStructs(dt);},
 /* enemies choose what to walk at: lane walkers follow their lane to the Beacon, everyone can be distracted by allies and structures nearby */
 retarget(e,tg,d){const ms=G.ms;if(!ms)return tg;let best=tg,bd=tg&&!tg.none?d:1e9;
  if(e.wallHit&&e.wallT>G.clk&&!e.wallHit.dead&&bd>90)return {x:e.wallHit.x,y:e.wallHit.y,obj:e.wallHit};
  if(e.asl!==undefined&&bd>300){const near=Squad.nearestObj(e.x,e.y,230);if(near)return near;return {x:e.aslX,y:e.aslY,wp:true};}
  const near=Squad.nearestObj(e.x,e.y,Math.min(bd,e.lane!==undefined?170:260));if(near){best=near;bd=Math.hypot(near.x-e.x,near.y-e.y);}
  if(e.lane!==undefined&&bd>170){const L=ms.lanes[e.lane];if(e.wp<L.length){const w=L[e.wp];if(Math.hypot(w.x-e.x,w.y-e.y)<46)e.wp++;const w2=L[Math.min(e.wp,L.length-1)];return e.wp>=L.length-1?{x:ms.beacon.x,y:ms.beacon.y,obj:ms.beacon,beacon:true}:{x:w2.x,y:w2.y,wp:true};}
   return {x:ms.beacon.x,y:ms.beacon.y,obj:ms.beacon,beacon:true};}
  if(ms.mode==='td'&&(!best||best.none)&&ms.beacon)return {x:ms.beacon.x,y:ms.beacon.y,obj:ms.beacon,beacon:true};
  return best||{x:e.x,y:e.y,none:true};},
 /* ---- drawing ---- */
 draw(list,c,inV){const ms=G.ms;if(!ms||G.zone!=='world')return;
  if(ms.lanes){for(const L of ms.lanes)list.push({low:true,y:-1e8,d:()=>{c.save();c.strokeStyle='rgba(60,40,20,.28)';c.lineWidth=46;c.lineCap='round';c.lineJoin='round';c.beginPath();L.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();
    c.strokeStyle='rgba(255,220,150,.35)';c.lineWidth=2;c.setLineDash([10,14]);c.lineDashOffset=-G.clk*30;c.stroke();c.setLineDash([]);c.restore();}});
   const p0=ms.lanes.map(L=>L[0]);for(const q of p0)if(inV(q.x,q.y,200))list.push({low:true,y:q.y,d:()=>drawRiftGate(c,q.x,q.y)});}
  if(ms.pads)for(const pd of ms.pads){if(pd.used||!inV(pd.x,pd.y,80))continue;list.push({low:true,y:pd.y,d:()=>{c.save();c.strokeStyle='rgba(255,230,160,.75)';c.lineWidth=2;c.setLineDash([6,5]);c.beginPath();c.ellipse(pd.x,pd.y,30,14,0,0,TAU);c.stroke();c.setLineDash([]);c.fillStyle='rgba(255,230,160,.18)';c.fill();c.fillStyle='rgba(255,230,160,.85)';c.font='bold 12px Georgia,serif';c.textAlign='center';c.fillText('⚒',pd.x,pd.y+4);c.restore();}});}
  if(ms.beacon){const b=ms.beacon;list.push({x:b.x,y:b.y,big:1,d:()=>drawBeacon(c,b)});}
  if(ms.mode==='horde')list.push({low:true,y:0,d:()=>{c.save();c.strokeStyle='rgba(255,210,120,.22)';c.lineWidth=3;c.setLineDash([16,12]);c.beginPath();c.ellipse(0,0,420,290,0,0,TAU);c.stroke();c.setLineDash([]);c.restore();}});},
 hud(c){const ms=G.ms;if(!ms||ms.mode==='exped')return;c.textAlign='center';c.font='bold 13px Georgia,serif';let txt='';
  if(ms.mode==='horde'||ms.mode==='td'){const alive=G.fol?(ms.alive||0):G.enemies.filter(e=>e.wave&&!e.dead).length;
   txt=`${MISSIONS[ms.mode].name.toUpperCase()}   Wave ${Math.max(1,ms.wave)}/${this.waves()}   ·   ${ms.phase==='prep'?'next wave in '+Math.ceil(Math.max(0,ms.t))+'s':ms.phase==='won'?'VICTORY':alive+' foes'}   ·   Salvage ${Math.floor(ms.salv)}`;}
  else if(ms.mode==='snd'){const left=ms.marks.filter(m=>!m.dead).length;txt=`SEARCH & DESTROY   Warlords ${ms.marks.length-left}/${ms.marks.length}   ·   Salvage ${Math.floor(ms.salv)}`;}
  const w=c.measureText(txt).width+30,x=W/2-w/2,y=66;hudPlate(c,x,y,w,24,{ticks:false});c.fillStyle='#ffe9b0';c.fillText(txt,W/2,y+15);
  if(ms.beacon){const bw=Math.min(320,W*.4);bar(c,W/2-bw/2,y+26,bw,9,ms.beacon.hp/ms.beacon.maxhp,'#6fc3ff');c.font='bold 10px Georgia,serif';c.fillStyle='#e8f6ff';c.fillText('BEACON',W/2,y+34);}
  if(ms.mode==='snd'&&G.zone==='world')for(const m of ms.marks)if(!m.dead)edgeArrow(c,m.x,m.y,'#ff6a5a','Warlord');
  if(ms.lanes&&G.zone==='world')for(const L of ms.lanes)edgeArrow(c,L[0].x,L[0].y,'#c890ff','Rift');}
};
function drawBeacon(c,b){const t=G.clk,k=b.hp/b.maxhp;c.save();shadow(c,b.x,b.y+4,46,14,.4);
 c.fillStyle='#8a8f98';c.strokeStyle='#141018';c.lineWidth=2;c.beginPath();c.ellipse(b.x,b.y,44,16,0,0,TAU);c.fill();c.stroke();c.fillStyle='#b0b4b1';c.beginPath();c.ellipse(b.x,b.y-6,34,12,0,0,TAU);c.fill();c.stroke();
 c.fillStyle='#c9c4b4';c.beginPath();c.moveTo(b.x-12,b.y-8);c.lineTo(b.x-7,b.y-92);c.lineTo(b.x+7,b.y-92);c.lineTo(b.x+12,b.y-8);c.closePath();c.fill();c.stroke();
 const g=c.createRadialGradient(b.x,b.y-104,2,b.x,b.y-104,40+6*Math.sin(t*3));g.addColorStop(0,'#ffffff');g.addColorStop(.3,k>.3?'#8ad8ff':'#ff8a6a');g.addColorStop(1,'rgba(120,200,255,0)');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y-104,46,0,TAU);c.fill();
 c.fillStyle=k>.3?'#bfeaff':'#ffb0a0';c.beginPath();c.moveTo(b.x,b.y-124);c.lineTo(b.x+9,b.y-104);c.lineTo(b.x,b.y-90);c.lineTo(b.x-9,b.y-104);c.closePath();c.fill();c.stroke();c.restore();}
function drawRiftGate(c,x,y){const t=G.clk;c.save();for(let i=0;i<3;i++){c.strokeStyle=`rgba(${170+i*20},110,255,${.55-i*.15})`;c.lineWidth=4-i;c.beginPath();c.ellipse(x,y,40+i*10+Math.sin(t*3+i)*4,16+i*4,0,0,TAU);c.stroke();}
 const g=c.createRadialGradient(x,y,2,x,y,44);g.addColorStop(0,'rgba(40,10,60,.85)');g.addColorStop(1,'rgba(40,10,60,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,44,18,0,0,TAU);c.fill();c.restore();}
