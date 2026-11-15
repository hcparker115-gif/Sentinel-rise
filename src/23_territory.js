/* ============================ territory ============================
   Each zone is divided into 24 regions: 3 rings x 8 sectors around the landing (the landing itself is always friendly).
   Region state: 0 enemy · 1 contested · 2 friendly. Territory persists per zone across runs.
   - Recall Anchors only form inside friendly regions; the more of the zone is friendly, the sooner each recall window opens.
   - Heroes flip regions toward friendly by breaking camps, clearing delves, slaying warlords and the zone's boss.
   - The strategist (or a solo player) raises Outposts in contested land next to friendly land: the region turns friendly,
     stays safe from Hollow counter-raids, and becomes an anchor site.
   - After every run the Hollow counter-raids one exposed frontier region.
   Heroes also carry home BLUEPRINTS (new structures, units, research), SPECIAL RESOURCES (ore, crystal, relics)
   and RESCUED UNITS (veterans who join the squad). All of it is lost if the hero falls. */
const T_RINGS=[600,1400,2300,3600,5000,6500,8400],T_SEC=8,T_NR=T_RINGS.length-1,T_N=T_NR*T_SEC;
const TSTATE=['Hollow-held','Contested','Friendly'],TCOL=['#c0503f','#d8a640','#5aa8e8'];
const SPECIAL={ore:{name:'Ancient Ore',icon:'⛏️',col:'#c88a50'},crystal:{name:'Ley Crystal',icon:'💠',col:'#7ad8ff'},relic:{name:'Concord Relic',icon:'🏺',col:'#e0c070'}};
const BLUEPRINTS={
 masonry:{name:'Masonry',kind:'Research',desc:'Structures have +30% HP.'},
 fletching:{name:'Fletching',kind:'Research',desc:'Towers deal +20% damage.'},
 drill:{name:'Drill Yard',kind:'Research',desc:'Squad units have +15% HP and damage.'},
 supply:{name:'Supply Lines',kind:'Research',desc:'Recall windows open 15% sooner.'},
 scouting:{name:'Pathfinders',kind:'Research',desc:'Two extra resource caches in every zone.'},
 smelting:{name:'Smelting',kind:'Research',desc:'+25% materials from every mission.'},
 ballista:{name:'Ballista',kind:'Structure',desc:'Long-range siege bolt that pierces armour.'},
 storm:{name:'Storm Pylon',kind:'Structure',desc:'Chains lightning between nearby foes.'},
 xbow:{name:'Crossbowmen',kind:'Unit',desc:'Barracks also trains Crossbowmen: slow, heavy ranged shots.'},
 knight:{name:'Knight-Errant',kind:'Unit',desc:'Barracks also trains Knights: heavily armoured swordsmen.'}};
const BP_ORDER=Object.keys(BLUEPRINTS);
function hasBP(id){return !!(save.camp&&save.camp.bp&&save.camp.bp.includes(id));}
const Terr={
 init(st){const c=ensureCamp();c.terr=c.terr||{};c.res=Object.assign({ore:0,crystal:0,relic:0},c.res||{});c.bp=c.bp||[];c.vets=c.vets||[];c.outposts=c.outposts||{};
  return c;},
 /* zone 1 starts with the inner ring held; later zones start from a three-region beachhead */
 fresh(z){return Array.from({length:T_N},(_,i)=>z?(i<3?2:i<16?1:0):(i<8?2:i<16?1:0));},
 zoneState(z){const c=this.init();if(!c.terr[z])c.terr[z]=this.fresh(z);while(c.terr[z].length<T_N)c.terr[z].push(0);return c.terr[z];},
 region(x,y){const d=Math.hypot(x,y);if(d<T_RINGS[0])return -1;let ring=0;while(ring<T_NR-1&&d>=T_RINGS[ring+1])ring++;const a=(Math.atan2(y,x)+TAU)%TAU;return ring*T_SEC+Math.floor(a/(TAU/T_SEC))%T_SEC;},
 stateAt(x,y){if(!G.terr)return 2;const r=this.region(x,y);return r<0?2:G.terr[r];},
 center(r){const ring=Math.floor(r/T_SEC),s=r%T_SEC,a=(s+.5)*TAU/T_SEC,d=(T_RINGS[ring]+T_RINGS[ring+1])/2;return {x:Math.cos(a)*d,y:Math.sin(a)*d};},
 neighbors(r){const ring=Math.floor(r/T_SEC),s=r%T_SEC,o=[ring*T_SEC+(s+1)%T_SEC,ring*T_SEC+(s+T_SEC-1)%T_SEC];if(ring>0)o.push((ring-1)*T_SEC+s);if(ring<T_NR-1)o.push((ring+1)*T_SEC+s);return o;},
 frontier(r){return G.terr[r]<2&&(Math.floor(r/T_SEC)===0||this.neighbors(r).some(n=>G.terr[n]===2));},
 share(t){t=t||G.terr;if(!t)return 1;return t.filter(v=>v===2).length/T_N;},
 recallGap(){const sh=this.share();return Math.round((1-Sect.b('recall'))*205*(1.25-sh)*(hasBP('supply')?.85:1)*(1-.05*fr('logistics')));},
 /* ---- run lifecycle ---- */
 start(opts){G.carry={ore:0,crystal:0,relic:0,bp:[],vets:[],gbp:[]};G.terrFlips=[];G.terrSeen={c:new Set(),e:new Set(),b:false};
  if(!(G.mode==='exped'||G.mode==='snd')){G.terr=null;return;}
  const z=G.campZone;G.terr=(opts&&opts.terr&&opts.terr.length===T_N)?opts.terr.slice():this.zoneState(z).slice();
  G.nextPortal=Math.min(G.nextPortal,Math.round(this.recallGap()*.8));
  // persistent outposts reappear as friendly forts
  const ops=(opts&&opts.outposts)||ensureCamp().outposts[z]||[];G.terrOut=ops.slice();
  {const dps=ensureCamp().depots||{};for(const r of (opts&&opts.depots)||dps[z]||[]){const p=this.center(r),hp=TOWERS.depot.hp*2.6;G.ms.structs.push({sid:++G.ms.sid,type:'depot',x:p.x+40,y:p.y+30,hp,maxhp:hp,t:1,k:1,flash:0,built:true,prog:1,queue:[],region:r,old:true});}}
  Watch.start();
  for(const r of ops){const p=this.center(r);G.ms.structs.push({sid:++G.ms.sid,type:'outpost',x:p.x,y:p.y,hp:TOWERS.outpost.hp*2,maxhp:TOWERS.outpost.hp*2,t:1,k:1,flash:0,region:r,old:true});}
  // resource caches in contested and Hollow-held land
  const r=mulberry(WRLD.seed^0xcace),n=12+(hasBP('scouting')?3:0);G.caches=[];
  for(let i=0,tries=0;i<n&&tries<200;tries++){const a=r()*TAU,d=1500+r()*6000,x=Math.cos(a)*d,y=Math.sin(a)*d,rg=this.region(x,y);if(rg<0||G.terr[rg]===2||Terrain.inMountain(x,y,90))continue;
   if(G.caches.some(q=>Math.hypot(q.x-x,q.y-y)<300)||WRLD.camps.some(q=>Math.hypot(q.x-x,q.y-y)<200)||WRLD.entr.some(q=>Math.hypot(q.x-x,q.y-y)<200))continue;
   const kind=G.terr[rg]===0?(r()<.5?'crystal':'relic'):(r()<.6?'ore':'crystal');G.caches.push({x,y,kind,n:1+(G.terr[rg]===0?1:0)+(fr('logistics')>=3?1:0)+(fr('logistics')>=5?1:0),prog:0,open:false});i++;}
  G.guards=[];G.asl=null;G.aslT=170;if(!G.fol)this.placeGuardians();},
 /* every region the Hollow holds has a guardian: slay it to claim the region */
 placeGuardians(){const r=mulberry(WRLD.seed^0x6a7d),bi=b=>BIOME_ELITE[BIOMES[Math.max(0,Math.min(3,b))]];
  for(let rg=0;rg<T_N;rg++){if(G.terr[rg]===2)continue;const ring=Math.floor(rg/T_SEC),c=this.center(rg);let x=c.x,y=c.y;
   for(let k=0;k<20;k++){const a=r()*TAU,d=r()*240;x=c.x+Math.cos(a)*d;y=c.y+Math.sin(a)*d;if(!WRLD.camps.some(q=>Math.hypot(q.x-x,q.y-y)<320)&&!WRLD.entr.some(q=>Math.hypot(q.x-x,q.y-y)<320))break;}
   const kind=ring<=1?'Warlord':(rg%2?'Warlock':'Champion'),camp={x,y,type:{name:kind+' of the '+(ring<=1?'March':ring>=4?'Outer Dark':'Deep Hollow')},cleared:false,props:[],guard:true,alert:false};
   const id=kind==='Warlock'?'d_mage':rpick(r,bi(biomeAt(x,y))),hm=kind==='Warlock'?16:kind==='Champion'?3.4:2.4;
   const g={rg,x,y,kind,e:null,dead:false,pend:true,ring,camp,id,hm,esc:4+Math.min(ring,3)+2*(G.campZone||0),seed:Math.floor(r()*1e9)};G.guards.push(g);if(ring<=1)this.spawnGuard(g);}},
 spawnGuard(g){if(!g.pend)return;g.pend=false;const r=mulberry(g.seed),ring=g.ring,kind=g.kind,camp=g.camp,x=g.x,y=g.y,rk=1+.3*Math.max(0,ring-2);
   const L=makeEnemy(g.id,x,y,{camp,dormant:true,wake:320,hsMul:g.hm*(ring>=2?1.25:1)*rk,dmgMul:(kind==='Warlock'?2.4:1.3)*Math.sqrt(rk),noAlpha:true});L.guard=g.rg;L.gname=kind;if(kind!=='Warlord'){L.sz*=1.45;L.r*=1.45;L.h*=1.45;}
   G.enemies.push(L);g.e=L;
   for(let k=0;k<g.esc;k++){const a=r()*TAU,d=50+r()*90;G.enemies.push(makeEnemy(pickType(G.t+150*ring,biomeAt(x,y)),x+Math.cos(a)*d,y+Math.sin(a)*d*.8,{camp,dormant:true,wake:320,hsMul:(1.2+.25*ring)*rk}));}},
 wakeGuards(){if(!G.guards||G.fol||G.tut||G.zone!=='world')return; // never while inside a delve: its floor uses its own coordinates
 const T=Party.targets?Party.targets():[G.p];for(const g of G.guards){if(!g.pend||g.dead)continue;if(T.some(q=>Math.hypot(q.x-g.x,q.y-g.y)<2300))this.spawnGuard(g);}},
 guardDown(e){const g=(G.guards||[]).find(q=>q.e===e);if(g)g.dead=true;const r=e.guard;if(!G.terr||r<0)return;
  const to=this.frontier(r)?2:Math.max(G.terr[r],1);if(to>G.terr[r]){G.terr[r]=to;G.terrFlips.push({r,to,why:e.gname+' slain'});}
  banner(`${e.gname} slain — region ${to===2?'claimed! Your soldiers will hold it':'is now contested (claim the land next to it first)'}`,3.4);
  G.chests.push({x:e.x,y:e.y,kind:'chest',n:2,min:2,boost:.3});if(G.role!=='strat')this.loot('warlord',e.x,e.y);
  if(to===2)this.garrisonRegion(r);},
 garrisonRegion(r){if(G.fol||!Squad.leadsSquad())return;const have=(G.allies||[]).filter(a=>!a.dead&&a.garr!==undefined).length;if(have>=28)return;const c=this.center(r),n=Math.min(28-have,2+Roster.extra()+(G.terrOut&&G.terrOut.includes(r)?2:0)+(((save.camp&&save.camp.bld.barracks)||0)>=4?1:0)),cls=Roster.classes().filter(k=>k!=='militia');
  for(let i=0;i<n;i++){const k=cls.length?cls[i%cls.length]:'militia';const a=Squad.spawn(k,c.x+rand(-60,60),c.y+rand(-40,40));a.garr=r;a.ord={k:'hold',x:a.x,y:a.y};a.name='Garrison '+UNITS[k].name;}},
 /* at the start of a run, frontier regions you hold are garrisoned */
 garrisonAll(){if(G.fol||!G.terr||(G.opts&&G.opts.tut))return;for(let r=0;r<T_N;r++)if(G.terr[r]===2&&this.neighbors(r).some(n=>G.terr[n]<2))this.garrisonRegion(r);},
 /* the Hollow strikes back: a strong wave marches on one frontier region; if it wipes the garrison (and any outpost) the region falls */
 updateAssault(dt){if(G.fol||!G.terr||G.zone!=='world')return;
  if(!G.asl){G.aslT-=dt;if(G.aslT>0)return;G.aslT=210;const fr2=[];for(let r=0;r<T_N;r++)if(G.terr[r]===2&&this.neighbors(r).some(n=>G.terr[n]<2))fr2.push(r);if(!fr2.length)return;
   const r=pick(fr2),src=pick(this.neighbors(r).filter(n=>G.terr[n]<2)),c=this.center(src),tgt=this.center(r);G.aslN=(G.aslN||0)+1;const n=Math.round((10+(G.campZone||0)*3+G.aslN*2)*((G.pm&&G.pm.spawn)||1));
   const bi0=biomeAt(c.x,c.y),pool=[...new Set(BIOME_POOL[BIOMES[Math.max(0,Math.min(3,bi0))]].map(o=>eCls(ENEMIES[o[0]])))].filter(k=>k!=='hvy'),theme=pool.length?pick(pool):'inf';
   const pickT=()=>{let id;for(let j=0;j<8;j++){id=pickType(G.t+200,bi0);if(eCls(ENEMIES[id])===theme)break;}return id;};
   for(let i=0;i<n;i++){const e=makeEnemy(pickT(),c.x+rand(-120,120),c.y+rand(-90,90),{hsMul:1.35,dmgMul:1.15});e.asl=r;e.aslX=tgt.x;e.aslY=tgt.y;G.enemies.push(e);}
   if(G.aslN%2===0){const b=makeEnemy(rpick(Math.random,BIOME_ELITE[BIOMES[Math.max(0,Math.min(3,biomeAt(c.x,c.y)))]]),c.x,c.y,{hsMul:2});b.asl=r;b.aslX=tgt.x;b.aslY=tgt.y;G.enemies.push(b);}
   G.asl={r,t:0,n,theme};const ctr=Object.keys(BEATS).filter(k=>BEATS[k].includes(theme)&&UCLS&&Object.values(UCLS).includes(k)).map(k=>CLS[k].n);banner(`⚔ A Hollow ${CLS[theme].n.toLowerCase()} warband marches on your land!${ctr.length?' Counter with '+ctr.join(' / '):''}`,4.2);return;}
  const A=G.asl;A.t+=dt;A.ck=(A.ck||0)-dt;if(A.ck>0)return;A.ck=2;const c=this.center(A.r),foes=G.enemies.filter(e=>!e.dead&&e.asl===A.r);
  if(!foes.length){banner('Assault repelled — the region holds',3);G.asl=null;return;}
  const inR=foes.filter(e=>this.region(e.x,e.y)===A.r).length,gar=(G.allies||[]).filter(a=>!a.dead&&a.garr===A.r).length,out=G.ms.structs.some(s=>s.type==='outpost'&&this.region(s.x,s.y)===A.r);
  if(inR>=4&&!gar&&!out&&A.t>25){G.terr[A.r]=1;G.terrFlips.push({r:A.r,to:1,why:'Overrun'});banner('A region has fallen to the Hollow assault!',3.6);for(const e of foes)e.asl=undefined;G.asl=null;}
  else if(A.t>150){for(const e of foes)e.asl=undefined;G.asl=null;}},
 /* where the next Recall Anchor forms: a friendly spot near the hero (outposts preferred) */
 anchorSpot(){const p=G.p,cands=[];
  for(const s of G.ms.structs)if(s.type==='outpost')cands.push({x:s.x+60,y:s.y+50,w:1.6});
  for(let r=0;r<T_N;r++)if(G.terr[r]===2){const c=this.center(r);cands.push({x:c.x,y:c.y,w:1});}
  cands.push({x:rand(-150,150),y:rand(-150,150),w:.6});
  let best=null,bd=1e12;for(const q of cands){const d=Math.hypot(q.x-p.x,q.y-p.y);const sc=Math.abs(d-650)/q.w;if(sc<bd){bd=sc;best=q;}}
  return {x:best.x+rand(-80,80),y:best.y+rand(-80,80)};},
 flip(x,y,why){if(!G.terr)return;const r=this.region(x,y);if(r<0||G.terr[r]>=2)return;G.terr[r]++;G.terrFlips.push({r,to:G.terr[r],why});
  toast(`${why}: region is now ${TSTATE[G.terr[r]]}`);if(G.terr[r]===2)banner('Territory secured — anchors can now form here',2.6);},
 update(dt){if(!G.terrSeen)return;G.terrT=(G.terrT||0)-dt;if(G.terrT>0)return;G.terrT=.5;const S=G.terrSeen;
  WRLD.camps.forEach((c,i)=>{if(c.cleared&&!S.c.has(i)){S.c.add(i);if(G.role!=='strat'){this.loot('camp',c.x,c.y);}}});
  WRLD.entr.forEach((e,i)=>{if(e.cleared&&!S.e.has(i)){S.e.add(i);if(G.role!=='strat')this.loot('delve',e.x,e.y);}});
  if(G.bossDone&&!S.b){S.b=true;if(G.role!=='strat')this.loot('boss',G.p.x,G.p.y);}
  // caches
  if(G.caches&&G.role!=='strat'&&G.zone==='world')for(const q of G.caches){if(q.open)continue;if(Math.hypot(G.p.x-q.x,(G.p.y-q.y)*1.3)<55){q.prog+=.5/1.2;if(q.prog>=1){q.open=true;G.carry[q.kind]+=q.n;spark(q.x,q.y-20,SPECIAL[q.kind].col,18,160);toast(`+${q.n} ${SPECIAL[q.kind].name}`);}}else q.prog=Math.max(0,q.prog-.5);}
  // strategist outposts claim their region
  if(G.terr)for(const s of G.ms.structs){if(s.type==='outpost'&&!s.claimed&&!s.old){s.claimed=true;const r=this.region(s.x,s.y);if(r>=0&&G.terr[r]===2){if(!G.terrOut.includes(r))G.terrOut.push(r);banner('Outpost raised — the region is fortified',2.6);}}}
  this.updateAssault(.5);this.wakeGuards();},
 /* rewards carried by the hero (lost on death) */
 loot(src,x,y){const C=G.carry,z=G.campZone||0;
  if(src==='delve'){C.ore+=1+Math.floor(z/2);if(Math.random()<.6)C.crystal++;if(!Gear.dropBP(.7))this.bp(1);}
  else if(src==='camp'){C.ore++;if(!Gear.dropBP(.35)&&Math.random()<.35)this.bp(.5);if(Math.random()<.6){const pool=['footman','spearman','mage','ranger'];C.vets.push(pick(pool));toast('Prisoners freed — a veteran joins you');}}
  else if(src==='warlord'){C.relic++;C.ore++;if(!Gear.dropBP(.45)&&Math.random()<.4)this.bp(1);}
  else if(src==='boss'){C.relic+=2;C.crystal++;Gear.dropBP(1);this.bp(1);}},
 bp(ch){if(Math.random()>ch)return;const have=new Set((ensureCamp().bp||[]).concat(G.carry.bp));const left=BP_ORDER.filter(b=>!have.has(b));if(!left.length){G.carry.relic++;return;}
  const b=pick(left);G.carry.bp.push(b);banner('Blueprint recovered: '+BLUEPRINTS[b].name+' — extract to keep it',3.2);},
 /* end of run: persist territory, bank (or lose) the carry, Hollow counter-raid */
 finish(success){const c=this.init(),z=G.campZone||0,out={flips:G.terrFlips.length,raid:null,carry:G.carry,success,bpNew:[],vets:0};
  if(G.terr&&G.mode!=='td'&&G.mode!=='horde'){const t=G.terr.slice();
   // counter-raid: one exposed friendly frontier region falls back to contested (outposts protect)
   const ops=new Set(G.terrOut||[]),exposed=[];for(let r=0;r<T_N;r++)if(t[r]===2&&!ops.has(r)&&this.neighbors(r).some(n=>t[n]===0||(t[n]===1&&Math.floor(n/T_SEC)>Math.floor(r/T_SEC))))exposed.push(r);
   out.lost=G.terrFlips.filter(f=>f.why==='Overrun').length;
   c.terr[z]=t;c.outposts[z]=(G.terrOut||[]).filter(r=>t[r]===2);
   if(G.ms){c.depots=c.depots||{};c.depots[z]=[...new Set(G.ms.structs.filter(s=>s.type==='depot'&&s.built!==false&&s.hp>0).map(s=>this.region(s.x,s.y)).filter(r=>r>=0&&t[r]===2))];}
   out.gain=0;}
  if(success&&G.role!=='strat'){const C=G.carry;for(const k in SPECIAL)c.res[k]+=C[k];for(const b of C.bp)if(!c.bp.includes(b)){c.bp.push(b);out.bpNew.push(b);}
   for(const v of C.vets){if(c.vets.length<4){c.vets.push(v);out.vets++;}}}
  return out;},
 summary(r){if(!r)return '';const C=r.carry,got=Object.keys(SPECIAL).filter(k=>C[k]).map(k=>`${SPECIAL[k].icon} ${C[k]} ${SPECIAL[k].name}`),bps=C.bp.map(b=>'📜 '+BLUEPRINTS[b].name),v=C.vets.length?['🛡️ '+C.vets.length+' rescued veteran'+(C.vets.length>1?'s':'')]:[];
  const items=got.concat(bps,v);let h='';
  if(items.length)h+=`<div class="note" style="color:${r.success?'#9fe8b0':'#e89a8a'}">${r.success?'Brought home':'Lost with the hero'}: ${items.join(' · ')}${r.success&&r.vets<C.vets.length?' (veteran roster full)':''}</div>`;
  if(G.terr)h+=`<div class="note" style="color:#9fc8ee">Territory: ${Math.round(this.share()*100)}% friendly${r.flips?` · ${r.flips} region${r.flips>1?'s':''} flipped`:''}${r.gain?` · +${r.gain}% War Effort`:''}${r.lost?' · <span style="color:#e89a8a">'+r.lost+' region'+(r.lost>1?'s':'')+' overrun by assaults</span>':''}</div>`;
  return h;},
 /* ---- drawing ---- */
 drawGround(c){if(!G.terr||G.zone!=='world')return;const cam=G.cam,vw=W/Z,vh=H/Z,cx=cam.x+vw/2,cy=cam.y+vh/2,R=Math.hypot(vw,vh)/2+60;
  c.save();for(let r=0;r<T_N;r++){const st=G.terr[r];if(st===2)continue;const ring=Math.floor(r/T_SEC),s=r%T_SEC,a0=s*TAU/T_SEC,a1=a0+TAU/T_SEC,r0=T_RINGS[ring],r1=T_RINGS[ring+1];
   const ctr=this.center(r);if(Math.hypot(ctr.x-cx,ctr.y-cy)>R+(r1-r0)+600)continue;
   c.fillStyle=st===0?'rgba(150,30,30,.13)':'rgba(190,140,40,.08)';c.beginPath();c.arc(0,0,r1,a0,a1);c.arc(0,0,r0,a1,a0,true);c.closePath();c.fill();}
  // borders: draw edges between regions of different state
  c.lineWidth=3;c.setLineDash([18,12]);
  for(let r=0;r<T_N;r++){const ring=Math.floor(r/T_SEC),s=r%T_SEC,st=G.terr[r],a0=s*TAU/T_SEC,r0=T_RINGS[ring],r1=T_RINGS[ring+1];
   const nb=ring*T_SEC+(s+T_SEC-1)%T_SEC;if(G.terr[nb]!==st&&(st===2||G.terr[nb]===2)){c.strokeStyle='rgba(110,190,255,.55)';c.beginPath();c.moveTo(Math.cos(a0)*r0,Math.sin(a0)*r0);c.lineTo(Math.cos(a0)*r1,Math.sin(a0)*r1);c.stroke();}
   const inner=ring===0?2:G.terr[(ring-1)*T_SEC+s];if(inner!==st&&(st===2||inner===2)){c.strokeStyle='rgba(110,190,255,.55)';c.beginPath();c.arc(0,0,r0,a0,a0+TAU/T_SEC);c.stroke();}}
  c.setLineDash([]);c.restore();},
 drawCaches(list,c,inV){if(!G.caches||G.zone!=='world')return;for(const q of G.caches){if(!inV(q.x,q.y,120))continue;list.push({x:q.x,y:q.y,big:1,d:()=>{const S=SPECIAL[q.kind],t=G.clk;c.save();shadow(c,q.x,q.y+2,22,8,.35);
   c.fillStyle=q.open?'#4a3a2a':'#6a4a2a';c.strokeStyle='#141018';c.lineWidth=1.5;c.fillRect(q.x-16,q.y-22,32,20);c.strokeRect(q.x-16,q.y-22,32,20);c.fillStyle='#8a6a3a';c.fillRect(q.x-16,q.y-26,32,6);c.strokeRect(q.x-16,q.y-26,32,6);
   if(!q.open){const g=c.createRadialGradient(q.x,q.y-30,2,q.x,q.y-30,30+4*Math.sin(t*3));g.addColorStop(0,S.col+'cc');g.addColorStop(1,S.col+'00');c.fillStyle=g;c.beginPath();c.arc(q.x,q.y-30,34,0,TAU);c.fill();c.font='16px serif';c.textAlign='center';c.fillText(S.icon,q.x,q.y-30);
    if(q.prog>0){c.strokeStyle='#ffe9a0';c.lineWidth=3;c.beginPath();c.arc(q.x,q.y-12,26,-Math.PI/2,-Math.PI/2+TAU*q.prog);c.stroke();}}c.restore();}});}},
 hud(c){if(!G.terr||G.zone!=='world')return;const R=58,x0=W-R-16,y0=H-R-16-(G.cmd&&Squad.uiH?Squad.uiH+10:0);c.save();c.globalAlpha=.95;{const g=c.createRadialGradient(x0,y0,R*.2,x0,y0,R+9);g.addColorStop(0,'#16253a');g.addColorStop(1,'#08101c');c.fillStyle=g;}c.beginPath();c.arc(x0,y0,R+9,0,TAU);c.fill();
  const sc=R/T_RINGS[T_NR];for(let r=0;r<T_N;r++){const ring=Math.floor(r/T_SEC),s=r%T_SEC,a0=s*TAU/T_SEC;c.fillStyle=TCOL[G.terr[r]]+(G.terr[r]===2?'cc':'99');c.beginPath();c.arc(x0,y0,T_RINGS[ring+1]*sc,a0,a0+TAU/T_SEC);c.arc(x0,y0,T_RINGS[ring]*sc,a0+TAU/T_SEC,a0,true);c.closePath();c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.stroke();}
  c.fillStyle=TCOL[2];c.beginPath();c.arc(x0,y0,T_RINGS[0]*sc,0,TAU);c.fill();Terrain.radar(c,x0,y0,sc);
  for(const pt of G.portals){c.fillStyle='#bfeaff';c.beginPath();c.arc(x0+pt.x*sc,y0+pt.y*sc,3,0,TAU);c.fill();}
  for(const s of G.ms.structs)if(s.type==='outpost'){c.fillStyle='#fff';c.fillRect(x0+s.x*sc-2,y0+s.y*sc-2,4,4);}
  for(const g of G.guards||[])if(!g.dead){c.fillStyle=g.kind==='Warlord'?'#ffb070':'#ff5a8a';c.font='bold 9px serif';c.textAlign='center';c.fillText('☠',x0+g.x*sc,y0+g.y*sc+3);}
  if(G.asl){const q=this.center(G.asl.r);c.strokeStyle='#ff4a3a';c.lineWidth=2;c.beginPath();c.arc(x0+q.x*sc,y0+q.y*sc,6+2*Math.sin(G.clk*8),0,TAU);c.stroke();}
  if(G.role!=='strat'){c.fillStyle='#fff';c.strokeStyle='#000';c.beginPath();c.arc(x0+clamp(G.p.x*sc,-R,R),y0+clamp(G.p.y*sc,-R,R),3.2,0,TAU);c.fill();c.stroke();}
  for(const g of Party.ghosts.values())if(g.pr&&g.pr.st&&!g.pr.ex&&g.pr.z==='w'&&g.pr.rl!=='st'){c.fillStyle=g.col;c.beginPath();c.arc(x0+clamp(g.x*sc,-R,R),y0+clamp(g.y*sc,-R,R),3,0,TAU);c.fill();}
  c.strokeStyle='#000b';c.lineWidth=4;c.beginPath();c.arc(x0,y0,R+9,0,TAU);c.stroke();c.strokeStyle='#a8874a';c.lineWidth=2;c.beginPath();c.arc(x0,y0,R+7,0,TAU);c.stroke();c.strokeStyle='#e2c170';c.lineWidth=1;c.beginPath();c.arc(x0,y0,R+3,0,TAU);c.stroke();
  for(let q=0;q<4;q++){const a=q*Math.PI/2-Math.PI/2;c.save();c.translate(x0+Math.cos(a)*(R+8),y0+Math.sin(a)*(R+8));c.rotate(a+Math.PI/2);c.fillStyle=q?'#c9a85a':'#f4dc90';c.beginPath();c.moveTo(0,-7);c.lineTo(4,2);c.lineTo(-4,2);c.closePath();c.fill();c.restore();}
  hudPlate(c,x0-64,y0-R-44,128,30,{ticks:false});
  c.textAlign='center';c.font='bold 11px Georgia,serif';c.fillStyle='#e8f2ff';c.fillText(Math.round(this.share()*100)+'% held',x0,y0-R-19);{const zp=zonePressure(),bm=beachMul();c.font='bold 10px Georgia,serif';c.fillStyle=bm>1.05?'#ffb08a':'#c8d4e0';c.fillText((bm>1.05?'Beachhead · ':'')+'threat ×'+zp.toFixed(2),x0,y0-R-31);}
  // carried goods
  const C=G.carry;if(C&&G.role!=='strat'){const parts=Object.keys(SPECIAL).filter(k=>C[k]).map(k=>SPECIAL[k].icon+C[k]).concat(['iron','lore'].filter(k=>C[k]).map(k=>RES[k].icon+C[k]));if(C.bp.length)parts.push('📜'+C.bp.length);if(C.vets.length)parts.push('🛡️'+C.vets.length);
   if(parts.length){c.textAlign='right';c.font='bold 13px Georgia,serif';c.fillStyle='#ffe9b0';c.fillText('Carrying: '+parts.join('  '),W-14,90);}}
  c.restore();}
};
