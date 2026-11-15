/* ============================ squad, structures & command mode ============================
   Allies (G.allies) are rigged units trained at the Barracks. Structures (G.ms.structs) are raised with mission salvage.
   Both are simulated by the zone owner. COMMAND MODE turns the player into the strategist: free camera, select units,
   give orders, place structures. Solo: Tab swaps between hero and strategist (the hero fights on by itself, time runs at half speed).
   Multiplayer: a player who picks the Strategist role has no hero; they command the party's squad and structures. */
const UNITS={
 militia:{name:'Militia',rig:'u_militia',hp:90,dmg:9,rng:34,cd:.95,speed:150,h:.86},
 footman:{name:'Man-at-Arms',rig:'u_footman',hp:130,dmg:12,rng:36,cd:.9,speed:150,h:.9},
 spearman:{name:'Spearman',rig:'u_spear',hp:150,dmg:15,rng:56,cd:1.05,speed:142,h:.92},
 mage:{name:'Earth Mage',rig:'u_mage',hp:80,dmg:17,rng:250,cd:1.3,speed:146,h:.9,bolt:'#b08a52'},
 ranger:{name:'Ranger',rig:'u_ranger',hp:85,dmg:11,rng:300,cd:.75,speed:156,h:.88,bolt:'#ffe2a0'},
 champion:{name:'Champion',rig:'u_champ',hp:340,dmg:27,rng:46,cd:1.15,speed:146,h:1.05}};
const UNIT_ORDER=['footman','spearman','mage','ranger','champion'];
UNITS.xbow={name:'Crossbowman',rig:'u_xbow',hp:95,dmg:24,rng:330,cd:1.6,speed:140,h:.9,bolt:'#e8d8b0'};
UNITS.knight={name:'Knight-Errant',rig:'u_knight',hp:300,dmg:22,rng:44,cd:1.2,speed:138,h:1};
function squadComp(){const l=(save.camp&&save.camp.bld.barracks)||0,o=['militia','militia'].concat(UNIT_ORDER.slice(0,l));if(l&&hasBP('xbow'))o.push('xbow');if(l&&hasBP('knight'))o.push('knight');
 return o.map(k=>({k})).concat(((save.camp&&save.camp.vets)||[]).map(k=>({k,vet:true})));}
const Squad={
 uid:0,sel:new Set(),drag:null,arm:null,marks:[],heroSel:false,
 owner(){return !G.fol;},
 scale(){return Ages.unitMul()*(hasBP('drill')?1.15:1)*(1+.3*(campTier()-1))*(1+.12*((save.camp&&save.camp.bld.barracks)||0));},
 /* the same growth curve the mobs use (run clock + zone + threat), so soldiers stay a match for their zone */
 es(){if(G.esAt===G.clk)return G.esV;G.esAt=G.clk;return G.esV=(1+((G.t||0)+(G.zoneT||0))/150)*threatMul()*((G.pm&&G.pm.hp)||1)*Math.pow(hollowBase(hollowD()),.6);},
 /* soldiers' HP tracks how hard foes hit, their damage tracks how tough foes are */
 apply(a){const e=this.es(),th=G.thr||1,eD=e/th*(G.thrD||th),eO=e/th*(G.thrO||th),r=a.maxhp?a.hp/a.maxhp:1;a.maxhp=a.bh*Math.pow(eD,.7);a.hp=Math.max(1,r*a.maxhp);a.dmg=a.bd*Math.pow(eO,.88);},
 init(){G.allies=[];this.sel=new Set();this.marks=[];this.arm=null;this.heroSel=false;G.hord=null;
  if(Net.room&&Party.members().length>1&&!this.leadsSquad())return; // in a party only the owner of the squad (strategist, or the host) fields one
  Roster.deployed().forEach((s,i)=>this.spawnSol(s,G.p.x+Math.cos(i*1.3)*60,G.p.y+40+Math.sin(i*1.3)*30));
  if(G.ms&&G.ms.beacon)this.guardBeacon();},
 guardBeacon(){const b=G.ms.beacon,n=G.allies.length;G.allies.forEach((a,i)=>{const an=i/Math.max(1,n)*TAU;a.ord={k:'hold',x:b.x+Math.cos(an)*95,y:b.y+30+Math.sin(an)*60};});},
 leadsSquad(){if(G.role==='strat')return true;const ms=Party.members();if(ms.some(m=>m.pr.rl==='st'))return false;return Party.isHost();},
 spawnSol(s,x,y){const a=this.spawn(s.kind,x,y),m=Roster.mods(s);a.sol=s.id;a.look=Object.assign({},s.look);a.name=s.name;a.bh*=m.hp;a.bd*=m.dmg;a.maxhp=0;this.apply(a);a.cdM=m.cd;a.spdM=m.spd;a.taken=m.taken;a.perks=s.perks.slice();a.rank=s.rank;a.kills=0;return a;},
 spawn(kind,x,y){const U=UNITS[kind],k=this.scale()*(1+.08*fr('squadgear'));const a={uid:++this.uid,kind,x,y,vx:0,vy:0,cls:UCLS[kind]||'inf',bh:(1+Sect.b('squad'))*Research.m('drill',.05)*U.hp*k*2.6*(hasTech('heraldry')?1.15:1),bd:(1+Sect.b('squad'))*Research.m('drill',.05)*U.dmg*k*1.18*(1+.06*fr('leader'))*(kind==='mage'?intDmg():1)*(hasTech('arcforge')&&(UCLS[kind]==='mag'||UCLS[kind]==='rng')?1.25:1),hp:1,maxhp:0,dmg:0,cdM:1,spdM:1+.04*fr('leader'),taken:1,perks:[],kills:0,t:Math.random()*.5,face:1,ord:{k:'follow'},atkT:0,atkD:.25,atkA:0,flash:0};this.apply(a);G.allies.push(a);return a;},
 /* the field squad (soldiers that follow and take orders) caps at four; anyone past that helps hold territory */
 fieldN(){let n=0;for(const a of G.allies||[])if(!a.dead&&a.garr===undefined&&!a.zg)n++;return n;},
 overflow(a,hint){if(this.fieldN()<=SQUAD_MAX)return false;
  if(G.terr&&G.zone==='world'){let best=-1,bs=1e12;const fr2=[];for(let r=0;r<T_N;r++)if(G.terr[r]===2&&Terr.neighbors(r).some(n=>G.terr[n]<2))fr2.push(r);
   const pool=fr2.length?fr2:[...Array(T_N).keys()].filter(r=>G.terr[r]===2);const hx=hint?hint.x:a.x,hy=hint?hint.y:a.y;
   for(const r of pool){const g=G.allies.filter(o=>!o.dead&&o.garr===r).length,c=Terr.center(r),sc=g*900+Math.hypot(c.x-hx,c.y-hy)*(hint?1:.25)+(G.asl&&G.asl.r===r?-4000:0);if(sc<bs){bs=sc;best=r;}}
   if(best>=0){const c=Terr.center(best);a.garr=best;a.ord={k:'hold',x:c.x+rand(-70,70),y:c.y+rand(-50,50)};a.name='Zone guard '+UNITS[a.kind].name;if(!G.ovT||G.clk-G.ovT>8){G.ovT=G.clk;toast('Squad is full ('+SQUAD_MAX+') — extra troops march out to hold your territory');}this.sel&&this.sel.delete(a);return true;}}
  // no territory here (dungeons, wave defence): extras guard the base
  const b=G.ms&&G.ms.beacon?G.ms.beacon:(typeof TC!=='undefined'?TC:{x:0,y:0});a.zg=true;a.ord={k:'hold',x:b.x+rand(-110,110),y:b.y+rand(-60,80)};a.name='Base guard '+UNITS[a.kind].name;return true;},
 reinforce(){if(!this.leadsSquad())return;const ms=G.ms,base=ms&&ms.beacon?ms.beacon:{x:0,y:0};
  for(const s of Roster.deployed()){if(G.allies.some(a=>a.sol===s.id&&!a.dead))continue;const old=G.allies.find(a=>a.sol===s.id)||(G.fallen||[]).find(f=>f.sol===s.id);const kl=old?old.kills:0;G.allies=G.allies.filter(a=>a!==old);if(G.fallen)G.fallen=G.fallen.filter(f=>f.sol!==s.id);const a=this.spawnSol(s,base.x+rand(-60,60),base.y+rand(20,70));a.kills=kl;}
  for(const a of G.allies)if(!a.dead)a.hp=a.maxhp;if(ms&&ms.beacon)this.guardBeacon();},
 /* ---- simulation ---- */
 update(dt){
  if(!G.allies)return;
  if(G.fol){for(const s of G.eshots){if(!s.rem||s.life<=0)continue;for(const o of this.objs()){if(Math.hypot(s.x-o.x,s.y-(o.y-(o.beacon?50:20)))<s.r+(o.beacon?30:14)){s.life=0;break;}}} // the owner applies the damage; here the copy just stops
   for(const a of G.allies){a.atkT=Math.max(0,a.atkT-dt);a.flash=Math.max(0,a.flash-dt);const k=1-Math.exp(-dt*12);if(a.tx!==undefined){const ox=a.x,oy=a.y;a.x+=(a.tx-a.x)*k;a.y+=(a.ty-a.y)*k;a.vx=(a.x-ox)/Math.max(dt,.001);a.vy=(a.y-oy)/Math.max(dt,.001);}}return;}
  const D=G.zone==='dg'?G.dg:null,hero=G.role==='strat'?this.anchor():G.p;let si=0;
  G.rsT=(G.rsT||0)-dt;if(G.rsT<=0){G.rsT=3;for(const a of G.allies)if(!a.dead&&a.bh)this.apply(a);}
  for(const a of G.allies){
   if(a.remote)continue; // a teammate's unit mirrored from presence
   if(a.dead){a.dt=(a.dt||0)+dt;continue;}
   const U=UNITS[a.kind];a.t-=dt;a.calm=(a.calm||0)+dt;if(a.flash>0)a.calm=0;if(a.calm>3)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.04*dt);else if(Research.lv('medicine'))a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.004*Research.lv('medicine')*dt);a.atkT=Math.max(0,a.atkT-dt);a.flash=Math.max(0,a.flash-dt);
   if(a.pend){a.pend.t-=dt;if(a.pend.t<=0){const e=a.pend.e;if(e&&!e.dead){const P=a.perks;let d=a.dmg*(a.rage>G.clk?1.3:1)*(a.aura?1.15:1)*ctrM(a.cls,eCls(e.def));if(P.includes('ruthless')&&(e.def.elite||e.def.boss||e.alpha))d*=1.3;if(P.includes('exec')&&e.hp<e.maxhp*.3)d*=1.5;if(P.includes('guard')&&Math.hypot(a.x-G.p.x,a.y-G.p.y)<220)d*=1.3;hitEnemy(e,d,Math.cos(a.atkA)*60,Math.sin(a.atkA)*60,true,true);Units.onHit(a,U,e,d);if(e.dead)a.kills=(a.kills||0)+1;}a.pend=null;}}
   if(U.heal&&Units.heal(a,U,dt))a.t=Math.max(a.t,.5);
   if(a.perks.includes('medic')){a.medT=(a.medT||0)-dt;if(a.medT<=0){a.medT=1;for(const o of G.allies)if(!o.dead&&o!==a&&Math.hypot(o.x-a.x,o.y-a.y)<160)o.hp=Math.min(o.maxhp,o.hp+o.maxhp*.02);}}
   // pick a target
   const ord=a.ord;let tg=null;
   if(ord.k==='focus'&&ord.e&&!ord.e.dead)tg=ord.e;
   else{const aggro=ord.k==='hold'?Math.max(U.rng+70,200):ord.k==='move'?(ord.done?220:90):ord.k==='attack'?260:250;tg=this.counterTarget(a,aggro);
    if(tg&&ord.k==='follow'&&Math.hypot(tg.x-hero.x,tg.y-hero.y)>420)tg=null;if(a.garr!==undefined&&!tg)tg=this.counterTarget(a,320);}
   if(ord.k==='focus'&&(!ord.e||ord.e.dead))a.ord={k:'follow'};
   // where to stand
   let gx,gy;
   if(tg){const d=Math.hypot(tg.x-a.x,tg.y-a.y);if(d>U.rng*.9){gx=tg.x;gy=tg.y;}else{gx=a.x;gy=a.y;
     if(a.t<=0){a.t=U.cd*(a.cdM||1)/((a.rage>G.clk?1.2:1)*(a.haste>G.clk?1.25:1));a.atkA=Math.atan2(tg.y-tg.h*.4-(a.y-17),tg.x-a.x);a.atkT=a.atkD=U.bolt?.3:.32;a.face=tg.x>a.x?1:-1;
      if(U.bolt){const sx=a.x,sy=a.y-30;G.fx.push({k:'tr',x:sx,y:sy,x2:tg.x,y2:tg.y-tg.h*.45,col:U.bolt,t:.18,max:.18});a.pend={t:.12,e:tg};}else a.pend={t:.16,e:tg};}}}
   else if(ord.k==='move'||ord.k==='attack'||ord.k==='hold'){gx=ord.x;gy=ord.y;if(Math.hypot(gx-a.x,gy-a.y)<24){ord.done=true;gx=a.x;gy=a.y;}}
   else{const n=G.allies.length,ang=Math.PI*.5+(si-(n-1)/2)*.55,r=70+(si%2)*26;gx=hero.x+Math.cos(ang+Math.PI)*r*.9+Math.sin(si)*12;gy=hero.y+28+Math.abs(Math.sin(ang))*r*.6;if(Math.hypot(gx-a.x,gy-a.y)<20){gx=a.x;gy=a.y;}}
   si++;
   // steer (+ separation)
   let dx=gx-a.x,dy=gy-a.y,dd=Math.hypot(dx,dy);let mx=0,my=0;if(dd>4){mx=dx/dd;my=dy/dd;}
   for(const o of G.allies){if(o===a||o.dead)continue;const ox=a.x-o.x,oy=a.y-o.y,od=Math.hypot(ox,oy);if(od<26&&od>.01){mx+=ox/od*.8;my+=oy/od*.8;}}
   const mm=Math.hypot(mx,my);const sp=U.speed*(a.spdM||1)*(a.haste>G.clk?1.25:1)*(dd<60&&!tg?Math.max(.35,dd/60):1)*(G.campZone>2?1.05:1);
   if(mm>.05){mx/=Math.max(1,mm);my/=Math.max(1,mm);}
   let nx=a.x+mx*sp*dt,ny=a.y+my*sp*dt;
   if(D){if(!dgWalk(D,a.x,a.y,12,6)){a.stuck=(a.stuck||0)+dt;if(a.stuck>.25){this.placeNear(a,hero,si,D);a.stuck=0;}}else{a.stuck=0;if(dgWalk(D,nx,a.y,12,6))a.x=nx;if(dgWalk(D,a.x,ny,12,6))a.y=ny;}}else{a.x=nx;a.y=ny;Terrain.collide(a,11,true,dt);}
   a.vx=mx*sp;a.vy=my*sp;if(Math.abs(mx)>.2&&!(a.atkT>0))a.face=mx>0?1:-1;
   // stragglers teleport back to the hero when far away (never across zones)
   if(Math.hypot(a.x-hero.x,a.y-hero.y)>1400&&ord.k==='follow')this.placeNear(a,hero,si,D);
  }
  // enemy shots hit allies, structures and the Beacon
  for(const s of G.eshots){if(s.life<=0)continue;for(const o of this.objs()){if(Math.hypot(s.x-o.x,s.y-(o.y-(o.beacon?50:20)))<s.r+(o.beacon?30:14)){this.hurtObj(o,s.dmg,null,s.cls);s.life=0;break;}}}
  for(const a of G.allies)if(a.dead&&a.dt>=1.4&&a.sol&&!a.gone){a.gone=true;(G.fallen=G.fallen||[]).push(a);}
  G.allies=G.allies.filter(a=>!a.dead||a.dt<1.4);
  for(const m of this.marks)m.t-=dt;this.marks=this.marks.filter(m=>m.t>0);
 },
 /* put a soldier down beside the hero on open ground: in a delve only on walkable floor, never inside a wall */
 placeNear(a,hero,i,D){i=i||0;const ok=(x,y)=>!D||dgWalk(D,x,y,13,7);
  const r0=Math.min(4,Math.floor(i/8));for(let ring=r0;ring<r0+7;ring++){const r=50+ring*30,n=8+ring*4;for(let k=0;k<n;k++){const ang=Math.PI*.5+((k+i*5)%n)/n*TAU,x=hero.x+Math.cos(ang)*r,y=hero.y+Math.sin(ang)*r*.7;if(ok(x,y)){a.x=x;a.y=y;a.vx=a.vy=0;return true;}}}
  a.x=hero.x;a.y=hero.y;a.vx=a.vy=0;return false;},
 /* everyone regroups on the hero (delve entry and exit) */
 regroup(){const D=G.zone==='dg'?G.dg:null;let i=0;for(const a of G.allies){if(a.dead||a.garr!==undefined||a.zg)continue;a.stuck=0;if(a.ord&&a.ord.k!=='follow')a.ord={k:'follow'};this.placeNear(a,G.p,i++,D);}},
 /* a delve only takes the squad that marches with the hero (at most SQUAD_MAX): zone garrisons, base guards and
    any extra troops stay behind in the world and are back where they were when the hero comes out */
 intoDelve(){const keep=[],out=[];const field=G.allies.filter(a=>!a.dead&&a.garr===undefined&&!a.zg).sort((a,b)=>(b.sol?1:0)-(a.sol?1:0));
  for(const a of G.allies){if(field.indexOf(a)>-1&&field.indexOf(a)<SQUAD_MAX)keep.push(a);else out.push(a);}
  G.allyStash=out;G.allies=keep;this.sel&&this.sel.clear();},
 outOfDelve(){if(G.allyStash){G.allies=G.allies.concat(G.allyStash);G.allyStash=null;}},
 anchor(){let x=0,y=0,n=0;for(const g of Party.ghosts.values()){if(g.pr&&g.pr.st&&!g.pr.ex&&g.pr.z===Party.zoneKey()&&g.pr.rl!=='st'){x+=g.x;y+=g.y;n++;}}return n?{x:x/n,y:y/n}:{x:G.p.x,y:G.p.y};},
 /* soldiers prefer foes their class counters (distance weighted) */
 counterTarget(a,r){let b=null,bs=r*r;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(G.zone==='dg'&&e.room!==G.curRoom&&e.room!==undefined&&G.curRoom>=0)continue;const d=(e.x-a.x)**2+(e.y-a.y)**2;if(d>r*r)continue;const m=ctrM(a.cls,eCls(e.def)),s=d/(m*m);if(s<bs){bs=s;b=e;}}return b;},
 nearestEnemy(x,y,r){let b=null,bd=r*r;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(G.zone==='dg'&&e.room!==G.curRoom&&e.room!==undefined&&G.curRoom>=0)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e;}}return b;},
 objs(){const o=[];if(G.allies)for(const a of G.allies)if(!a.dead)o.push(a);if(G.ms&&G.zone==='world'){for(const s of G.ms.structs)o.push(s);if(G.ms.beacon)o.push(G.ms.beacon);if(G.workers)for(const w of G.workers)if(!w.dead)o.push(w);}return o;},
 nearestObj(x,y,r){let b=null,bd=r*r;for(const a of this.objs()){if(a.beacon)continue;const d=(a.x-x)**2+(a.y-y)**2;if(d<bd){bd=d;b=a;}}return b?{x:b.x,y:b.y,obj:b}:null;},
 hurtObj(o,d,src,cls){if(o.uid&&!o.sid&&Admin.on('god'))return;if(src){const k='_h'+(o.uid||o.sid||'b');if((src[k]||0)>G.clk)return;src[k]=G.clk+.8;}
  if(o.uid){d*=(o.taken||1)*(o.aura?.9:1)*ctrM(cls||(src&&src.def&&eCls(src.def)),o.cls);if(o.perks&&o.perks.includes('guard')&&Math.hypot(o.x-G.p.x,o.y-G.p.y)<220)d/=1.3;}o.hp-=d;o.flash=.2;if(o.uid)text(o.x,o.y-50,'-'+Math.round(d),'#ffb0a0',false);
  if(o.hp<=0&&!o.beacon){if(o.uid){o.dead=true;o.down=true;o.hp=0;}else{o.dead=true;G.ms.structs=G.ms.structs.filter(s=>s!==o);if(o.pad)o.pad.used=null;spark(o.x,o.y-20,'#c8a070',16,160);}}},
 /* ---- structures ---- */
 build(type,x,y,quiet){const ms=G.ms,T=TOWERS[type];if(!ms||!T)return false;ms.payEco=null;
  if(G.fol){Party.bq=[(Party.bqN=(Party.bqN||0)+1),type,Math.round(x),Math.round(y)];if(!quiet)toast('Build request sent');return true;}
  if(!T.house&&!T.field&&!T.def&&!towersOpen().includes(type)){if(!quiet)toast('Build a better Siege Workshop to unlock '+T.name);return false;}
  if(T.eco){if(!G.eco){if(!quiet)toast('Houses need a base economy');return false;}for(const k in T.eco)if(G.eco.stock[k]<T.eco[k]&&!Admin.on('free')){if(!quiet)toast('Needs '+T.eco[k]+' '+RES[k].name);return false;}if(T.depot){if(!G.terr||Terr.stateAt(x,y)!==2){if(!quiet)toast('Depots go in friendly territory');return false;}if(Math.hypot(x-TC.x,y-TC.y)<900||ms.structs.some(q=>q.type==='depot'&&q.hp>0&&Math.hypot(q.x-x,q.y-y)<900)){if(!quiet)toast('A Depot must stand far from the Supply Post and other Depots');return false;}if(ms.structs.filter(q=>q.type==='depot'&&q.hp>0).length>=3){if(!quiet)toast('At most 3 Depots per zone');return false;}}
  else if(baseDist(x,y)>(T.field?540:440)&&Terr.stateAt(x,y)!==2){if(!quiet)toast('Build near the Supply Post, a Depot, or in friendly land');return false;}if(T.field&&ms.structs.some(q=>Math.hypot(q.x-x,q.y-y)<95)){if(!quiet)toast('Too close to another building');return false;}}
  if((T.def&&!Ages.defOK(type))||(T.field&&!Ages.fieldOK(type))){if(!quiet)toast(T.name+' needs the '+AGES[(DEF_AGE[type]||FIELD_AGE[type]||0)].name);return false;}
  if(T.def&&baseDist(x,y)>900&&Terr.stateAt(x,y)!==2){if(!quiet)toast('Defences go near the base or in friendly land');return false;}
  /* towers can be paid with base timber and iron when salvage runs short */
  else if(ms.salv<T.cost&&!Admin.on('free')){const ec=G.eco&&T.cost?{timber:Math.round(T.cost*.6),iron:Math.round(T.cost*.35)}:null;if(ec&&G.eco.stock.timber>=ec.timber&&G.eco.stock.iron>=ec.iron)ms.payEco=ec;else{if(!quiet)toast('Not enough salvage ('+T.cost+')'+(G.eco?' or base timber/iron':''));return false;}}
  if(T.outpost){if(!G.terr){if(!quiet)toast('Outposts are for expeditions');return false;}const rg=Terr.region(x,y);if(rg<0||G.terr[rg]===2||!Terr.frontier(rg)){if(!quiet)toast('Raise outposts in contested land bordering your territory');return false;}if(ms.structs.some(s=>s.type==='outpost'&&Terr.region(s.x,s.y)===rg)){if(!quiet)toast('That region already has an outpost');return false;}}
  let pad=null;if(ms.pads&&!T.block&&!T.house&&!T.field&&!T.def){let bd=120;for(const pd of ms.pads){if(pd.used)continue;const d=Math.hypot(pd.x-x,pd.y-y);if(d<bd){bd=d;pad=pd;}}if(!pad){if(!quiet)toast('Towers go on the ⚒ build pads');return false;}x=pad.x;y=pad.y;}
  if(ms.structs.some(s=>Math.hypot(s.x-x,s.y-y)<(T.wall&&TOWERS[s.type].wall?24:40))){if(!quiet)toast('Too close to another structure');return false;}
  const k=(1+.35*(campTier()-1))*(1+.3*(G.campZone||0))*(hasBP('masonry')?1.3:1)*(1+.1*fr('engineer'))*Ages.structMul()*(type==='wall'&&Ages.cur()>=2?1.6:1);
  const hk=Math.pow(this.es(),.5)*Research.m('fort',.08)*Watch.bonus()*(1+Sect.b('tower'));const s={sid:++ms.sid,type,x,y,stone:type==='wall'&&Ages.cur()>=2,hp:T.hp*k*hk,maxhp:T.hp*k*hk,t:.5,k,pad,flash:0};if(pad)pad.used=s;if(T.wall)s.dir=wallDir(s);ms.structs.push(s);if(T.field)Base.placed(s);if(T.eco){if(!Admin.on('free'))for(const k in T.eco)G.eco.stock[k]-=T.eco[k];}else if(ms.payEco){G.eco.stock.timber-=ms.payEco.timber;G.eco.stock.iron-=ms.payEco.iron;ms.payEco=null;}else if(!Admin.on('free'))ms.salv-=T.cost;spark(x,y-20,'#ffe0a0',14,120);if(!quiet)toast(T.name+' raised');return true;},
 updateStructs(dt){const ms=G.ms;if(!ms||G.zone!=='world')return;
  for(const s of ms.structs){const T=TOWERS[s.type];s.t-=dt;s.flash=Math.max(0,(s.flash||0)-dt);
   if(T.heal){if(s.t<=0){s.t=1;const R=T.rng;for(const a of G.allies||[])if(!a.dead&&Math.hypot(a.x-s.x,a.y-s.y)<R)a.hp=Math.min(a.maxhp,a.hp+T.heal*s.k*1.6);
     if(G.role!=='strat'&&Math.hypot(G.p.x-s.x,G.p.y-s.y)<R&&!G.p.down)G.p.hp=Math.min(G.S.maxhp,G.p.hp+T.heal*s.k);if(ms.beacon&&Math.hypot(ms.beacon.x-s.x,ms.beacon.y-s.y)<R)ms.beacon.hp=Math.min(ms.beacon.maxhp,ms.beacon.hp+T.heal*s.k);
     G.fx.push({k:'ring2',x:s.x,y:s.y,r:R,col:T.col,t:.5,max:.5});}continue;}
   if(T.block){for(const e of G.enemies){if(e.dead)continue;if(Math.hypot(e.x-s.x,(e.y-s.y)*1.3)<46){e.slow=Math.max(e.slow||0,.2);e.slowAmt=Math.max(e.slowAmt||0,.7);}}continue;}
   if(s.t>0||!T.rng)continue;let e=this.nearestEnemy(s.x,s.y-30,T.rng);if(T.minR&&e&&Math.hypot(e.x-s.x,e.y-s.y)<T.minR){e=null;for(const o of G.enemies){if(o.dead||o.dormant)continue;const dd=Math.hypot(o.x-s.x,o.y-s.y);if(dd>T.minR&&dd<T.rng){e=o;break;}}}if(!e)continue;s.t=T.cd;
   if(T.cata){const dmg=T.dmg*(1+.35*(campTier()-1))*(1+.1*fr('engineer'))*Math.pow(this.es(),.9)*Ages.towerMul();G.fx.push({k:'meteor',x:e.x+rand(-20,20),y:e.y+rand(-14,14),t:.9,max:.9,rad:T.aoe,dmg});G.fx.push({k:'tr',x:s.x,y:s.y-40,x2:e.x,y2:e.y-80,col:'#a89878',t:.3,max:.3,w:5});continue;}
   const dmg=T.dmg*(1+.35*(campTier()-1))*(1+.1*fr('engineer'))*Math.pow(this.es(),.9)*(hasBP('fletching')?1.2:1)*Ages.towerMul(),tc=towerCls(s.type),ty=s.type==='arrow'?70:s.type==='outpost'?84:58;G.fx.push({k:'tr',x:s.x,y:s.y-ty,x2:e.x,y2:e.y-e.h*.45,col:T.col,t:.16,max:.16,w:s.type==='arrow'?2:4});
   if(T.aoe){for(const o of G.enemies){if(o.dead||o.dormant)continue;if(Math.hypot(o.x-e.x,(o.y-e.y)*1.3)<T.aoe){hitEnemy(o,dmg,0,0,true,true);if(T.slow){o.slow=Math.max(o.slow||0,1.2);o.slowAmt=Math.max(o.slowAmt||0,T.slow);}if(T.burn&&!G.fol)applyStatus(o,'b',Math.round(dmg*.35));}}
    G.fx.push({k:'ring2',x:e.x,y:e.y,r:T.aoe,col:T.col,t:.35,max:.35});}
   else if(T.chain){let cur=e,hitS=new Set();for(let j=0;j<T.chain&&cur;j++){hitS.add(cur);hitEnemy(cur,dmg*(1-j*.2),0,0,true,true);const nx=G.enemies.find(o=>!o.dead&&!o.dormant&&!hitS.has(o)&&Math.hypot(o.x-cur.x,o.y-cur.y)<130);if(nx)G.fx.push({k:'tr',x:cur.x,y:cur.y-cur.h*.45,x2:nx.x,y2:nx.y-nx.h*.45,col:T.col,t:.16,max:.16,w:2});cur=nx;}}
   else hitEnemy(e,dmg*ctrM(tc,eCls(e.def)),0,0,true,true);}},
 /* ---- drawing ---- */
 unitH(kind){return HEROES.knight.h*(UNITS[kind].h||.9);},
 draw(list,c,inV){
  for(const a of G.allies||[]){if(!inV(a.x,a.y,120))continue;list.push({x:a.x,y:a.y,un:a,d:()=>{
   const sel=this.sel.has(a.uid);if(sel||G.cmd){c.strokeStyle=sel?'#7dffa0':'rgba(140,220,255,.45)';c.lineWidth=sel?2.2:1.4;c.beginPath();c.ellipse(a.x,a.y,16,6,0,0,TAU);c.stroke();}
   shadow(c,a.x,a.y,12,4,.35);a.down=!!a.dead;const R=RIG[UNITS[a.kind].rig],uh=this.unitH(a.kind)*dscale(a.y),ual=a.dead?Math.max(0,1-(a.dt||0)/1.4):1;if(!Frames.drawUnit(c,a,uh,ual)&&R)R(c,a,null,a.x,a.y,uh,ual,{notrail:true,look:a.look});
   if(sel&&a.name){c.font='bold 10px Georgia,serif';c.textAlign='center';c.fillStyle='#c8f0d0';c.fillText(a.name.split(' ')[0]+(a.rank?' '+'★'.repeat(a.rank):''),a.x,a.y-this.unitH(a.kind)-12);}
   if(!a.dead&&a.hp<a.maxhp){c.fillStyle='#000a';c.fillRect(a.x-14,a.y-this.unitH(a.kind)-8,28,3);c.fillStyle='#6fe08a';c.fillRect(a.x-14,a.y-this.unitH(a.kind)-8,28*a.hp/a.maxhp,3);}}});}
  if(G.ms&&G.zone==='world')for(const s of G.ms.structs){if(!inV(s.x,s.y,120))continue;list.push({x:s.x,y:s.y,big:1,d:()=>drawStruct(c,s)});}
  if(G.ms&&G.zone==='world'&&!G.eco){const f=Gear.forges()[0];if(f&&f.virt&&inV(f.x,f.y,120))list.push({x:f.x,y:f.y,d:()=>drawField(c,{type:'forge',x:f.x,y:f.y,built:true,prog:1,hp:1,maxhp:1})});}
  if(G.cmd&&G.role!=='strat'&&this.heroSel)list.push({x:G.p.x,y:G.p.y-.1,low:false,d:()=>{c.strokeStyle='#7dffa0';c.lineWidth=2.4;c.beginPath();c.ellipse(G.p.x,G.p.y,20,7,0,0,TAU);c.stroke();}});
  for(const m of this.marks)list.push({low:true,y:m.y,d:()=>{const k=m.t/.8;c.strokeStyle=m.col;c.globalAlpha=k;c.lineWidth=2;c.beginPath();c.ellipse(m.x,m.y,22*(1.4-k*.4),9*(1.4-k*.4),0,0,TAU);c.stroke();c.globalAlpha=1;}});},
 /* ---- command mode ---- */
 toggle(){if(!G||G.state!=='play')return;if(G.role==='strat'){toast('You are the strategist for this party');return;}
  if(Net.room&&Party.members().length>1){toast('In a party, pick the Strategist role in the Party tab');return;}
  G.cmd=!G.cmd;if(G.cmd){G.ccx=G.p.x;G.ccy=G.p.y;joy=null;banner('Command mode — time slowed. Tab to return to your hero.',2.6);}else{this.sel.clear();this.heroSel=false;this.arm=null;G.hord=null;}
  this.syncUI();},
 orderSel(k,x,y,e){const ids=this.sel;let n=0;const list=G.allies.filter(a=>ids.has(a.uid)&&!a.dead);
  list.forEach((a,i)=>{const ang=i/Math.max(1,list.length)*TAU,r=list.length>1?26+list.length*4:0;a.ord=k==='focus'?{k:'focus',e}:{k,x:x+Math.cos(ang)*r,y:y+Math.sin(ang)*r*.7};n++;});
  if(this.heroSel&&G.role!=='strat'){G.hord=k==='follow'?null:{k:k==='focus'?'move':k,x:e?e.x:x,y:e?e.y:y};n++;}
  if(n)this.marks.push({x,y,t:.8,col:k==='attack'||k==='focus'?'#ff7a6a':'#7dffa0'});return n;},
 orderAll(k){if(k==='follow'){for(const a of G.allies)if(this.sel.size===0||this.sel.has(a.uid))a.ord={k:'follow'};G.hord=null;return;}
  if(k==='hold'){for(const a of G.allies)if(this.sel.size===0||this.sel.has(a.uid))a.ord={k:'hold',x:a.x,y:a.y};if(this.heroSel)G.hord={k:'hold',x:G.p.x,y:G.p.y};}},
 /* the hero fights on by itself while you command: keep at a safe distance from foes, stay near its order point / the squad */
 heroAI(){const p=G.p,o=G.hord;let ax,ay;
  if(o){ax=o.x;ay=o.y;}else{let x=0,y=0,n=0;for(const a of G.allies)if(!a.dead){x+=a.x;y+=a.y;n++;}ax=n?x/n:p.x;ay=n?y/n:p.y;}
  let vx=ax-p.x,vy=ay-p.y;const d=Math.hypot(vx,vy);if(d<(o?14:90)){vx=vy=0;}else{vx/=d;vy/=d;}
  if(!o||o.k!=='move'){let fx=0,fy=0;for(const e of G.enemies){if(e.dead||e.dormant)continue;const ex=p.x-e.x,ey=p.y-e.y,ed=Math.hypot(ex,ey);if(ed<130&&ed>1){fx+=ex/ed*(130-ed)/130;fy+=ey/ed*(130-ed)/130;}}vx+=fx*1.6;vy+=fy*1.6;}
  const m=Math.hypot(vx,vy);if(m>1){vx/=m;vy/=m;}return {x:vx,y:vy};},
 worldAt(sx,sy){return {x:G.cam.x+sx/Z,y:G.cam.y+sy/Z};},
 pickAlly(w){let b=null,bd=30*30;for(const a of G.allies){if(a.dead)continue;const d=(a.x-w.x)**2+(a.y-12-w.y)**2;if(d<bd){bd=d;b=a;}}return b;},
 pickEnemy(w){let b=null,bd=40*40;for(const e of G.enemies){if(e.dead)continue;const d=(e.x-w.x)**2+(e.y-e.h*.4-w.y)**2;if(d<bd){bd=d;b=e;}}return b;},
 click(sx,sy,btn,shift){const w=this.worldAt(sx,sy);
  if(this.spell){if(Spell.cast(this.spell,w.x,w.y))this.spell=null;this.syncUI();return;}
  if(this.arm==='wall'){if(!this.wallA){this.wallA={x:w.x,y:w.y};this.syncUI();return;}Base.wallLine(this.wallA,{x:w.x,y:w.y});this.wallA=shift?{x:w.x,y:w.y}:null;if(!shift)this.arm=null;this.syncUI();return;}
  if(this.arm&&DEF[this.arm]&&DEF[this.arm].mount){if(Base.mount(this.arm,w.x,w.y)){if(!shift)this.arm=null;this.syncUI();}return;}
  if(this.arm){if(this.build(this.arm,w.x,w.y)){if(!shift)this.arm=null;this.syncUI();}return;}
  if(btn===2||(btn===0&&(this.sel.size||this.heroSel)&&!this.pickAlly(w)&&!this.pickHero(w))){const e=this.pickEnemy(w);
   if(e)this.orderSel('focus',e.x,e.y,e);else this.orderSel(this.amode?'attack':'move',w.x,w.y);this.amode=false;this.syncUI();return;}
  const a=this.pickAlly(w);if(a){if(!shift)this.sel.clear(),this.heroSel=false;this.sel.add(a.uid);}else if(this.pickHero(w)){if(!shift)this.sel.clear();this.heroSel=true;}else{this.sel.clear();this.heroSel=false;}this.syncUI();},
 pickHero(w){return G.role!=='strat'&&Math.hypot(G.p.x-w.x,G.p.y-20-w.y)<30;},
 box(x0,y0,x1,y1,shift){const a=this.worldAt(Math.min(x0,x1),Math.min(y0,y1)),b=this.worldAt(Math.max(x0,x1),Math.max(y0,y1));if(!shift){this.sel.clear();this.heroSel=false;}
  for(const u of G.allies)if(!u.dead&&u.x>=a.x&&u.x<=b.x&&u.y>=a.y&&u.y<=b.y+20)this.sel.add(u.uid);if(G.role!=='strat'&&G.p.x>=a.x&&G.p.x<=b.x&&G.p.y>=a.y&&G.p.y<=b.y+20)this.heroSel=true;this.syncUI();},
 overlay(c){if(!G.cmd)return;const d=this.drag;if(d&&d.box){c.strokeStyle='#7dffa0';c.lineWidth=1.5;c.fillStyle='rgba(125,255,160,.08)';c.fillRect(Math.min(d.x0,d.x),Math.min(d.y0,d.y),Math.abs(d.x-d.x0),Math.abs(d.y-d.y0));c.strokeRect(Math.min(d.x0,d.x)+.5,Math.min(d.y0,d.y)+.5,Math.abs(d.x-d.x0),Math.abs(d.y-d.y0));}
  if(this.arm&&this.mouse){const T=TOWERS[this.arm];c.globalAlpha=.6;c.fillStyle=T.col||'#ffe0a0';c.beginPath();c.arc(this.mouse.x,this.mouse.y,14,0,TAU);c.fill();c.globalAlpha=1;c.fillStyle='#fff';c.font='bold 12px Georgia,serif';c.textAlign='center';c.fillText(T.name+' — '+T.cost,this.mouse.x,this.mouse.y-22);
   if(T.rng){c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(this.mouse.x,this.mouse.y,T.rng*Z,T.rng*Z*.7,0,0,TAU);c.stroke();}}
  c.textAlign='left';c.fillStyle='#c8f0d0';c.font='bold 12px Georgia,serif';c.fillText(G.role==='strat'?'STRATEGIST':'COMMAND MODE · half speed',14,H-(this.uiH||70)-10);},
 /* the command bar (HTML) */
 syncUI(){let el=$('#cmdbar');if(!el){el=document.createElement('div');el.id='cmdbar';document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;e.stopPropagation();this.ui(b.dataset.c);});}
  let tb=$('#cmdBtn');if(!tb){tb=document.createElement('button');tb.id='cmdBtn';tb.textContent='⚑ Command';document.body.appendChild(tb);tb.onclick=e=>{e.stopPropagation();this.toggle();};}
  const show=!!(G&&G.state==='play');tb.style.display=show&&G.role!=='strat'&&!(Net.room&&Party.members().length>1)?'block':'none';tb.textContent=G&&G.cmd?'⚔ Hero (Tab)':'⚑ Command (Tab)';
  const showBar=show&&(G.cmd||(G.ms&&(G.ms.mode==='td'||G.ms.mode==='horde')));el.style.display=showBar?'flex':'none';if(!showBar)return;
  const ms=G.ms,open=towersOpen(),n=this.sel.size+(this.heroSel?1:0);
  const gOrders=`<span class="cb-grp"><button data-c="all">Select all</button><button data-c="follow">Follow</button><button data-c="hold">Hold</button><button data-c="attack" class="${this.amode?'on':''}">Attack-move</button><span class="cb-n">${n} selected</span></span>`;
  const gBuild=`<span class="cb-grp">${TOWER_ALL.filter(t=>TOWER_ORDER.includes(t)||open.includes(t)).map(t=>{const T=TOWERS[t],ok=open.includes(t);return `<button data-c="b:${t}" class="${this.arm===t?'on':''}" ${ok?'':'disabled title="Siege Workshop"'}>${T.icon} ${T.name} <small>${T.cost}</small></button>`;}).join('')}<span class="cb-n">⚙ ${Math.floor(ms?ms.salv:0)}</span></span>`;
  const gSpells=`<span class="cb-grp">${Object.keys(SPELLS).map(id=>{const S=SPELLS[id],l=Spell.left(id);return `<button data-c="s:${id}" class="${this.spell===id?'on':''}" ${l>0?'disabled':''} title="${S.desc}">${S.icon} ${S.name}${l>0?' <small>'+Math.ceil(l)+'s</small>':''}</button>`;}).join('')}${G.terr?`<button data-c="anchor" ${ms.salv>=80?'':'disabled'}>⚓ Anchor here <small>80⚙</small></button>`:''}</span>`;
  if(!G.cmd){el.innerHTML=gBuild;}
  else{const tabs=[['orders','⚑ Orders'],['build','⚒ Build'],G.eco?['eco','🌾 Economy']:null,G.eco?['base','🏰 Base']:null,['spells','✨ Spells']].filter(Boolean);if(!tabs.some(t=>t[0]===this.tabC))this.tabC='orders';
   const body=this.tabC==='orders'?gOrders:this.tabC==='build'?gBuild:this.tabC==='eco'?Eco.bar():this.tabC==='base'?Base.bar():gSpells;
   el.innerHTML=`<span class="cb-grp cb-tabs">${tabs.map(t=>`<button data-c="tab:${t[0]}" class="${this.tabC===t[0]?'on':''}">${t[1]}</button>`).join('')}${G.role==='strat'&&!G.tut&&(ms.mode==='exped'||ms.mode==='snd')?'<button data-c="recall">End command</button>':''}</span>`+body;}
  this.uiH=el.offsetHeight||60;},
 ui(c){if(c.startsWith('tab:')){this.tabC=c.slice(4);this.syncUI();return;}if(Eco.ui(c)||Base.ui(c)){this.syncUI();return;}if(c==='all'){this.sel=new Set(G.allies.filter(a=>!a.dead&&a.garr===undefined&&!a.zg).map(a=>a.uid));if(G.role!=='strat')this.heroSel=true;}
  else if(c==='follow'||c==='hold')this.orderAll(c);
  else if(c==='attack')this.amode=!this.amode;
  else if(c.startsWith('s:')){const id=c.slice(2);if(!SPELLS[id].target)Spell.cast(id);else{this.spell=this.spell===id?null:id;this.arm=null;}}
  else if(c==='anchor'){const x=G.ccx,y=G.ccy;if(Terr.stateAt(x,y)!==2){toast('Anchors can only be opened in friendly territory');return;}if(G.ms.salv<80)return;G.ms.salv-=80;G.portals.push({x,y,r:78,life:75,prog:0});Party.ea=[(Party.eaN=(Party.eaN||0)+1),Math.round(x),Math.round(y)];banner('Emergency Recall Anchor opened',2.6);}
  else if(c==='recall'){endRun(Party.others().some(m=>m.pr.ex&&!m.pr.dn)||Party.live().length>0);return;}
  else if(c.startsWith('b:')){const t=c.slice(2);this.wallA=null;if(!G.cmd){this.build(t,G.p.x,G.p.y+10);}else this.arm=this.arm===t?null:t;}
  this.syncUI();}
};
/* pointer + keyboard input for command mode */
(function(){
 cv.addEventListener('contextmenu',e=>{if(G&&G.cmd)e.preventDefault();});
 cv.addEventListener('pointerdown',e=>{if(!G||!G.cmd||G.state!=='play')return;e.preventDefault();Squad.drag={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,btn:e.button,touch:e.pointerType==='touch',moved:false,cx:G.ccx,cy:G.ccy,shift:e.shiftKey};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
 cv.addEventListener('pointermove',e=>{if(G&&G.cmd)Squad.mouse={x:e.clientX,y:e.clientY};const d=Squad.drag;if(!d||d.id!==e.pointerId)return;d.x=e.clientX;d.y=e.clientY;if(Math.hypot(d.x-d.x0,d.y-d.y0)>10)d.moved=true;
  if(d.moved){if(d.touch||d.btn===1||(d.btn===2)){G.ccx=d.cx-(d.x-d.x0)/Z;G.ccy=d.cy-(d.y-d.y0)/Z;}else d.box=true;}});
 const up=e=>{const d=Squad.drag;if(!d||d.id!==e.pointerId)return;Squad.drag=null;if(!G||!G.cmd)return;
  if(d.box)Squad.box(d.x0,d.y0,d.x,d.y,d.shift);else if(!d.moved)Squad.click(d.x,d.y,d.btn,d.shift);};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{Squad.drag=null;});
 addEventListener('keydown',e=>{if(!G||G.state!=='play')return;const k=e.key.toLowerCase();
  if(k==='tab'){e.preventDefault();Squad.toggle();}
  else if(k==='b'&&!G.cmd&&G.ms&&G.role!=='strat'){const open=towersOpen();Squad.bi=((Squad.bi===undefined?-1:Squad.bi)+1)%open.length;Squad.build(open[Squad.bi],G.p.x,G.p.y+10);}
  else if(G.cmd){if(k==='h')Squad.orderAll('hold');else if(k==='f')Squad.orderAll('follow');else if(k==='q')Squad.ui('all');else if(k==='x'){Squad.amode=!Squad.amode;Squad.syncUI();}else if(k==='escape'&&Squad.arm){Squad.arm=null;Squad.wallA=null;Squad.syncUI();}}});
})();
const TSPR={watch:['b:watch',150],arcanum:['b:arcanum',100],verdant:['b:verdant',100],arrow:['d_watch',92],barricade:['d_spikes',40],ballista:['d_ballista',52],outpost:['d_shelter',60]};
function drawStruct(c,s){if(FIELD[s.type]){drawField(c,s);return;}if(DEF[s.type]){drawDef(c,s);return;}
 const sp=TSPR[s.type],I=sp&&(sp[0].startsWith('b:')?(typeof BSPR!=='undefined'&&BSPR[sp[0].slice(2)]):IMG['d:'+sp[0]]);
 if(I&&(I.ok||I.getContext)){const h=sp[1],w=I.width*h/I.height,x=s.x,y=s.y;shadow(c,x,y+2,w*.36,Math.max(6,h*.09),.36);
  if(s.type==='barricade'&&s.dir!=null&&Math.abs(Math.sin(s.dir))>.75){c.save();c.translate(x,y);c.scale(.8,1);c.drawImage(I,-w/2,-h+4,w,h);c.restore();}else c.drawImage(I,x-w/2,y-h+4,w,h);
  if(s.type==='outpost'){c.strokeStyle='#141018';c.lineWidth=1.4;c.fillStyle='#5a4028';c.fillRect(x+w*.32,y-h-34,3,40);c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x+w*.32+3,y-h-32);c.lineTo(x+w*.32+28,y-h-25+Math.sin(G.clk*3)*2);c.lineTo(x+w*.32+3,y-h-16);c.closePath();c.fill();c.stroke();}
  if(s.flash>0){c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(x-w/2,y-h,w,h);c.globalAlpha=1;}
  if(s.hp<s.maxhp){c.fillStyle='#000a';c.fillRect(x-18,y+6,36,4);c.fillStyle=s.hp/s.maxhp>.4?'#7de08a':'#e0704a';c.fillRect(x-18,y+6,36*s.hp/s.maxhp,4);}
  return;}const T=TOWERS[s.type],x=s.x,y=s.y,fl=s.flash>0;c.save();shadow(c,x,y+2,26,9,.4);c.strokeStyle='#141018';c.lineWidth=1.6;
 if(s.type==='house'){c.fillStyle='#b89a6a';c.beginPath();c.moveTo(x-24,y);c.lineTo(x-24,y-26);c.lineTo(x+24,y-26);c.lineTo(x+24,y);c.closePath();c.fill();c.stroke();c.strokeStyle='#6a4a2a';c.lineWidth=2;for(const dx of [-24,0,24]){c.beginPath();c.moveTo(x+dx,y);c.lineTo(x+dx,y-26);c.stroke();}c.beginPath();c.moveTo(x-24,y-13);c.lineTo(x+24,y-13);c.stroke();c.strokeStyle='#141018';c.lineWidth=1.6;
  c.fillStyle='#c8a24a';c.beginPath();c.moveTo(x-30,y-24);c.lineTo(x,y-50);c.lineTo(x+30,y-24);c.closePath();c.fill();c.stroke();c.strokeStyle='rgba(90,60,20,.6)';c.lineWidth=1;for(let i=1;i<5;i++){c.beginPath();c.moveTo(x-30+i*5,y-24-i*4.3);c.lineTo(x+30-i*5,y-24-i*4.3);c.stroke();}
  c.fillStyle='#3a2a1a';c.fillRect(x-5,y-14,10,14);c.fillStyle='#ffd88a';c.fillRect(x+10,y-20,7,6);c.strokeStyle='#141018';c.strokeRect(x+10,y-20,7,6);c.fillStyle='#6a5a4a';c.fillRect(x+12,y-56,6,12);}
 if(s.type==='outpost'){c.fillStyle='#7a5a38';c.beginPath();c.moveTo(x-30,y);c.lineTo(x-24,y-40);c.lineTo(x+24,y-40);c.lineTo(x+30,y);c.closePath();c.fill();c.stroke();for(let i=-3;i<=3;i++){c.fillStyle=i%2?'#8a6a44':'#6a4a2c';c.fillRect(x+i*8-3,y-50,6,12);c.strokeRect(x+i*8-3,y-50,6,12);}
  c.fillStyle='#5a4028';c.fillRect(x-2,y-100,4,60);c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x+2,y-98);c.lineTo(x+30,y-90+Math.sin(G.clk*3)*2);c.lineTo(x+2,y-80);c.closePath();c.fill();c.stroke();c.fillStyle='#f4efe0';c.beginPath();c.arc(x+13,y-89,3,0,TAU);c.fill();
  c.fillStyle='#1a1410';c.beginPath();c.moveTo(x-8,y);c.lineTo(x-8,y-18);c.quadraticCurveTo(x,y-26,x+8,y-18);c.lineTo(x+8,y);c.fill();}
 else if(s.type==='ballista'){c.fillStyle='#6a4a2c';c.fillRect(x-14,y-24,28,24);c.strokeRect(x-14,y-24,28,24);c.strokeStyle='#4a3420';c.lineWidth=4;c.beginPath();c.moveTo(x-26,y-30);c.quadraticCurveTo(x,y-46,x+26,y-30);c.stroke();c.strokeStyle='#141018';c.lineWidth=1.6;c.fillStyle='#d8c8a0';c.fillRect(x-2,y-56,4,34);c.strokeRect(x-2,y-56,4,34);}
 else if(s.type==='storm'){c.fillStyle='#5a5e66';c.beginPath();c.moveTo(x-10,y);c.lineTo(x-4,y-62);c.lineTo(x+4,y-62);c.lineTo(x+10,y);c.closePath();c.fill();c.stroke();for(const k of [0,1,2]){c.strokeStyle='#c8a050';c.lineWidth=2;c.beginPath();c.ellipse(x,y-20-k*16,9-k*1.5,3,0,0,TAU);c.stroke();}
  const g=c.createRadialGradient(x,y-68,1,x,y-68,18+3*Math.sin(G.clk*9));g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#fff07a');g.addColorStop(1,'rgba(255,240,122,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-68,22,0,TAU);c.fill();}
 if(s.type==='arrow'){for(const dx of [-12,12]){c.fillStyle='#6a4a2c';c.fillRect(x+dx-3,y-62,6,62);c.strokeRect(x+dx-3,y-62,6,62);}c.strokeStyle='#5a3a1e';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y-10);c.lineTo(x+12,y-40);c.moveTo(x+12,y-10);c.lineTo(x-12,y-40);c.stroke();c.strokeStyle='#141018';c.lineWidth=1.6;
  c.fillStyle='#8a6038';c.fillRect(x-18,y-74,36,14);c.strokeRect(x-18,y-74,36,14);c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x-22,y-74);c.lineTo(x,y-96);c.lineTo(x+22,y-74);c.closePath();c.fill();c.stroke();}
 else if(s.type==='barricade'){c.fillStyle='#7a5530';for(const dx of [-22,-8,6,20]){c.beginPath();c.moveTo(x+dx-4,y);c.lineTo(x+dx+2,y-34);c.lineTo(x+dx+6,y);c.closePath();c.fill();c.stroke();}c.fillStyle='#946136';c.fillRect(x-28,y-18,56,8);c.strokeRect(x-28,y-18,56,8);}
 else if(s.type==='frost'){c.fillStyle='#8a9098';c.beginPath();c.moveTo(x-16,y);c.lineTo(x-10,y-46);c.lineTo(x+10,y-46);c.lineTo(x+16,y);c.closePath();c.fill();c.stroke();const g=c.createRadialGradient(x,y-60,2,x,y-60,24);g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#9ad8ff');g.addColorStop(1,'rgba(154,216,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-60,24,0,TAU);c.fill();c.fillStyle='#bfeaff';c.beginPath();c.moveTo(x,y-78);c.lineTo(x+8,y-58);c.lineTo(x,y-44);c.lineTo(x-8,y-58);c.closePath();c.fill();c.stroke();}
 else if(s.type==='brazier'){c.fillStyle='#4a4c52';c.beginPath();c.moveTo(x-14,y);c.lineTo(x-6,y-30);c.lineTo(x+6,y-30);c.lineTo(x+14,y);c.closePath();c.fill();c.stroke();c.fillStyle='#5a5e62';c.beginPath();c.ellipse(x,y-32,18,7,0,0,TAU);c.fill();c.stroke();drawFlame(c,x,y-36,1.2,'rgba(255,150,50,.75)',x);}
 else if(s.type==='ward'){c.fillStyle='#b0b4b1';c.beginPath();c.moveTo(x-8,y);c.lineTo(x-5,y-44);c.lineTo(x+5,y-44);c.lineTo(x+8,y);c.closePath();c.fill();c.stroke();const g=c.createRadialGradient(x,y-52,1,x,y-52,18+3*Math.sin(G.clk*3));g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#9aff9a');g.addColorStop(1,'rgba(154,255,154,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-52,22,0,TAU);c.fill();c.fillStyle='#d8ffd8';c.font='bold 14px serif';c.textAlign='center';c.fillText('✚',x,y-47);}
 if(fl){c.globalAlpha=.4;c.fillStyle='#fff';c.fillRect(x-20,y-80,40,80);c.globalAlpha=1;}
 if(s.hp<s.maxhp){c.fillStyle='#000a';c.fillRect(x-18,y+6,36,4);c.fillStyle='#e8c060';c.fillRect(x-18,y+6,36*s.hp/s.maxhp,4);}
 c.restore();}

/* the main base reaches out through Sentinel Depots: distance to the Supply Post or the nearest finished depot */
function depots(){return G.ms?G.ms.structs.filter(s=>s.type==='depot'&&s.built!==false&&s.hp>0):[];}
function baseDist(x,y){let d=Math.hypot(x-TC.x,y-TC.y);for(const s of depots())d=Math.min(d,Math.hypot(x-s.x,y-s.y));return d;}
function wallDir(s){if(Squad._dir!=null)return Squad._dir;let nb=null,bd=62;for(const o of G.ms.structs){if(!TOWERS[o.type]||!TOWERS[o.type].wall||o.dead)continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<bd){bd=d;nb=o;}}
 if(nb){const a=Math.atan2(s.y-nb.y,s.x-nb.x);if(nb.dir==null)nb.dir=a;return a;}const b=typeof TC!=='undefined'?TC:{x:0,y:0};return Math.atan2(s.x-b.x,-(s.y-b.y));}
/* a wall section drawn along its line: the sprite's base follows the line, posts stay upright */
function drawWallSpr(c,s,im,len,hgt){let a=s.dir||0;let dx=Math.cos(a),dy=Math.sin(a);if(dx<0){dx=-dx;dy=-dy;}
 const W=im.width,H=im.height,h=hgt;c.save();c.fillStyle='rgba(12,18,8,.28)';
 if(dx<.42){// running up/down the screen: seen end-on, a narrow column of posts
  const w=22;c.beginPath();c.ellipse(s.x+3,s.y+2,10,len*.5*Math.abs(dy)*.55,0,0,TAU);c.fill();
  c.drawImage(im,0,0,W*.3,H,s.x-w/2,s.y-h+3,w,h);}
 else{const ux=dx*len,uy=dy*len;c.beginPath();c.ellipse(s.x+2,s.y+2,len*.56,6,Math.atan2(uy,ux),0,TAU);c.fill();
  c.transform(ux/W,uy/W,0,h/H,s.x-ux/2,s.y-uy/2-h+h*.06);c.drawImage(im,0,0);}
 c.restore();}
function drawDef(c,s){const im=n=>{const i=IMG['d:'+n];return i&&i.ok?i:null;},T=s.type;
 const stone=!!s.stone;
 if(T==='walltower'){const I=im('d_stonetower');if(I){c.save();shadow(c,s.x,s.y+3,30,10,.4);const h=78,w=I.width*h/I.height;c.drawImage(I,s.x-w/2,s.y-h+4,w,h);c.restore();if(s.flash>0){c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(s.x-w/2,s.y-h,w,h);c.globalAlpha=1;}defHp(c,s);return;}}
 else{const I=im(T==='parapet'||T==='catapult'?(stone?'d_stonestair':'d_palwalk'):stone?'d_stone':'d_pal');
  if(I){drawWallSpr(c,s,I,40,stone?38:40);
   if(T==='parapet'){c.fillStyle='#3a4a6a';c.strokeStyle='#141018';c.lineWidth=1.2;c.beginPath();c.arc(s.x-3,s.y-45,4,0,TAU);c.fill();c.fillRect(s.x-6,s.y-42,7,7);c.strokeStyle='#6a4a2c';c.lineWidth=1.6;c.beginPath();c.arc(s.x+3,s.y-43,6,-1.2,1.2);c.stroke();}
   if(T==='catapult'){const x=s.x,y=s.y-6;c.strokeStyle='#141018';c.lineWidth=1.4;c.fillStyle='#6a4a2c';c.fillRect(x-12,y-40,24,6);c.strokeRect(x-12,y-40,24,6);c.strokeStyle='#5a3a1e';c.lineWidth=3;c.beginPath();c.moveTo(x-6,y-40);c.lineTo(x+10,y-60);c.stroke();c.fillStyle='#8a8f98';c.beginPath();c.arc(x+11,y-62,4,0,TAU);c.fill();}
   if(s.flash>0){c.globalAlpha=.3;c.fillStyle='#fff';c.fillRect(s.x-20,s.y-40,40,40);c.globalAlpha=1;}defHp(c,s);return;}}
 drawDefOld(c,s);}
function defHp(c,s){if(s.hp<s.maxhp){const x=s.x,y=s.y;c.fillStyle='#000a';c.fillRect(x-16,y+5,32,3);c.fillStyle='#e8c060';c.fillRect(x-16,y+5,32*s.hp/s.maxhp,3);}}
function drawDefOld(c,s){const x=s.x,y=s.y,T=s.type;c.save();c.strokeStyle='#141018';c.lineWidth=1.4;
 if(T==='walltower'){shadow(c,x,y+3,26,9,.4);c.fillStyle='#8a8f98';c.fillRect(x-18,y-62,36,62);c.strokeRect(x-18,y-62,36,62);for(let i=-2;i<=2;i++){c.fillStyle=i%2?'#a0a6ae':'#7a8088';c.fillRect(x+i*8-4,y-72,8,10);c.strokeRect(x+i*8-4,y-72,8,10);}c.fillStyle='#1a1410';c.fillRect(x-3,y-46,6,10);c.fillRect(x-3,y-24,6,10);}
 else{shadow(c,x,y+2,20,7,.35);const stone=T!=='wall'||s.stone;
  if(!stone){for(const dx of [-12,-4,4,12]){c.fillStyle=dx%8?'#7a5530':'#8a6038';c.beginPath();c.moveTo(x+dx-4,y);c.lineTo(x+dx-4,y-30);c.lineTo(x+dx,y-36);c.lineTo(x+dx+4,y-30);c.lineTo(x+dx+4,y);c.closePath();c.fill();c.stroke();}c.fillStyle='#5a3a1e';c.fillRect(x-17,y-20,34,5);}
  else{c.fillStyle='#8a8578';c.fillRect(x-18,y-30,36,30);c.strokeRect(x-18,y-30,36,30);for(const dx of [-14,-2,10]){c.fillStyle='#9a958a';c.fillRect(x+dx,y-38,8,8);c.strokeRect(x+dx,y-38,8,8);}
   if(T==='parapet'){c.fillStyle='#3a4a6a';c.beginPath();c.arc(x-4,y-44,4,0,TAU);c.fill();c.fillRect(x-7,y-41,7,6);c.strokeStyle='#6a4a2c';c.lineWidth=1.6;c.beginPath();c.arc(x+2,y-42,6,-1.2,1.2);c.stroke();}
   if(T==='catapult'){c.fillStyle='#6a4a2c';c.fillRect(x-12,y-44,24,6);c.strokeRect(x-12,y-44,24,6);c.strokeStyle='#5a3a1e';c.lineWidth=3;c.beginPath();c.moveTo(x-6,y-44);c.lineTo(x+10,y-64);c.stroke();c.fillStyle='#8a8f98';c.beginPath();c.arc(x+11,y-66,4,0,TAU);c.fill();}}}
 if(s.hp<s.maxhp){c.fillStyle='#000a';c.fillRect(x-16,y+5,32,3);c.fillStyle='#e8c060';c.fillRect(x-16,y+5,32*s.hp/s.maxhp,3);}
 c.restore();}
