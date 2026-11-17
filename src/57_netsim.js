/* ============================ shared simulation ============================
   One player per zone (world / each dungeon) is the OWNER: they simulate the enemies, spawns and bosses and
   publish a compact snapshot through presence. Everyone else FOLLOWS: they render interpolated copies, send their
   hits to the owner, and receive kill events. XP, gold and loot are rolled by each player locally from kill events,
   so every character has their own loot pool. Players are authoritative over their own position (no rubber-banding),
   enemy motion is smoothed, and everything on the wire is quantised and culled to what is near the party. */
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const B64I={};for(let i=0;i<64;i++)B64I[B64[i]]=i;
const enc=(v,n)=>{let s='';for(let i=n-1;i>=0;i--)s+=B64[(v>>(6*i))&63];return s;};
const dec=(s,i,n)=>{let v=0;for(let k=0;k<n;k++)v=v*64+B64I[s[i+k]];return v;};
const ETYPES=Object.keys(ENEMIES),ETIDX={};ETYPES.forEach((k,i)=>ETIDX[k]=i);
const SNAP_R=900,SNAP_MAX=170,ENTRY=16;
Object.assign(Party,{
 prox:new Map(),esB:[],esSeq:0,esSeen:{},hitQ:[],hitB:[],hitSeq:0,killQ:[],killB:[],killSeq:0,hurtQ:[],hurtB:[],hurtSeq:0,seen:{},ginv:{},ze:0,lastZk:'',snapT:0,_tg:null,_tgClk:-1,lastSnap:null,
 myIndex(){return this.members().findIndex(m=>m.me);},
 /* who the enemies chase: me plus living teammates in my zone */
 targets(){
  if(this._tgClk===G.clk&&this._tg)return this._tg;
  const out=G.role==='strat'?[]:[{x:G.p.x,y:G.p.y,me:true,gi:-1}];
  if(Net.room){const zk=this.zoneKey(),ms=this.members();
   ms.forEach((m,i)=>{if(m.me||!m.pr.st||m.pr.ex||m.pr.dn||m.pr.z!==zk||m.pr.rl==='st')return;const g=this.ghosts.get(m.id);out.push({x:g?g.x:(m.pr.x||0),y:g?g.y:(m.pr.y||0),me:false,gi:i});});}
  if(G.p.down&&out.length>1&&out[0].me)out.shift();
  this._tg=out;this._tgClk=G.clk;return out;
 },
 role(zk,myZe){
  if(!Net.room)return 'own';
  zk=zk||this.zoneKey();const mates=this.live().filter(m=>m.pr.z===zk);
  if(!mates.length)return 'own';
  let me=this.members().find(m=>m.me);
  if(G&&G.role==='strat'&&zk==='w')return 'own';if(zk==='w'&&mates.some(m=>m.pr.rl==='st'))return 'fol';
  let best={ze:myZe===undefined?this.ze:myZe,jt:me?me.pr.jt:0,id:'~me',me:true};
  for(const m of mates){const c={ze:m.pr.ze||0,jt:m.pr.jt||0,id:m.id};if(c.ze<best.ze||(c.ze===best.ze&&(c.jt<best.jt||(c.jt===best.jt&&c.id<best.id))))best=c;}
  return best.me?'own':'fol';
 },
 syncRole(){
  const want=this.role()==='fol';
  if(want&&!G.fol){G.fol=true;G.enemies=[];this.prox.clear();G.boss=null;}
  else if(!want&&G.fol){ // take over: turn the last snapshot back into a live simulation
   G.fol=false;const D=G.zone==='dg'?G.dg:null;
   // the old owner's squad was only mirrored here: drop those copies, they have no AI state of their own
   if(G.allies)G.allies=G.allies.filter(a=>!a.remote);
   for(const e of this.prox.values()){
    const m=makeEnemy(e.id,e.x,e.y,{dormant:e.dormant,wake:e.dormant?300:0,dg:e.dg,room:e.room,isDgBoss:e.isDgBoss,noAlpha:true,tier:D?D.tier:0});
    m.nid=e.nid;m.sz=e.sz;m.r=e.r;m.h=e.h;m.alpha=e.alpha;m.hp=m.maxhp*Math.max(.02,e.hp);m.face=e.face;
    if(e.alpha){m.maxhp*=1;} 
    if(m.dormant&&!D){let bc=null,bd=300;for(const c of WRLD.camps){const dd=Math.hypot(c.x-m.x,c.y-m.y);if(dd<bd){bd=dd;bc=c;}}if(bc)m.camp=bc;else m.dormant=false;}
    G.enemies.push(m);if(m.isDgBoss&&D)D.boss=m;
   }
   if(!D)for(const c of WRLD.camps){if(c.cleared)continue;const has=G.enemies.some(e=>e.camp===c);if(!has){if(c.bc&&typeof BCamps!=='undefined'&&BCamps.on())BCamps.spawn(c);else spawnCampEnemies(c);}else{const l=G.enemies.find(e=>e.camp===c&&e.def.elite);if(l)c.leader=l;}}
   this.prox.clear();
  }
 },
 /* ---- follower: hits go to the owner ---- */
 queueHit(e,d,kx,ky,sts){
  if(this.hitQ.length>=40)return;
  const o=[e.nid,Math.round(d),Math.round((kx||0)/4),Math.round((ky||0)/4)];
  if(sts)for(const s of sts){o.push(s[0],s[1]);}
  this.hitQ.push(o);
 },
 /* ---- owner: kills and damage to teammates ---- */
 emitKill(k){if(Net.room&&!G.fol)this.killQ.push([k.nid,ETIDX[k.id],Math.round(k.x),Math.round(k.y),(k.dg?1:0)|(k.alpha?2:0)|(k.db?4:0),k.ci,k.mh,Math.round(k.h),Math.round(k.xpM*10),Math.round(k.goldM*10)]);},
 hurtGhost(gi,d){
  const now=G.clk;if((this.ginv[gi]||0)>now)return;this.ginv[gi]=now+.45;
  this.hurtQ.push([gi,Math.round(d)]);
 },
 /* ---- event intake (runs whenever presence changes) ---- */
 processEvents(){
  if(!Net.room)return;
  const zk=this.zoneKey(),mi=this.myIndex(),ms=this.members();
  const byNid=this._byNid||(this._byNid=new Map());byNid.clear();for(const e of G.enemies)byNid.set(e.nid,e);
  for(const m of ms){
   if(m.me)continue;const pr=m.pr,sn=this.seen[m.id]||(this.seen[m.id]={ht:0,kl:0,hu:0});
   if(pr.ea&&pr.ea[0]>(sn.ea||0)&&G.zone==='world'&&G.role!=='strat'){sn.ea=pr.ea[0];G.portals.push({x:pr.ea[1],y:pr.ea[2],r:78,life:75,prog:0});banner('The strategist opened a Recall Anchor',3);}
   if(pr.bq&&!G.fol&&pr.bq[0]>(sn.bq||0)&&G.ms){sn.bq=pr.bq[0];Squad.build(pr.bq[1],pr.bq[2],pr.bq[3],true);}
   if(pr.dep&&!G.fol&&pr.dep[0]>(sn.dep||0)){sn.dep=pr.dep[0];Gear.deposit({ore:pr.dep[1],crystal:pr.dep[2],relic:pr.dep[3],iron:pr.dep[4]||0,lore:pr.dep[5]||0});}
   // shared progress (cleared camps / delves / boss) is a union across the party
   if(pr.cl)this.applyCleared(pr.cl);
   if(pr.bd&&!G.bossDone&&G.zone==='world'&&false){}
   // hits sent by followers -> I apply them if I own this zone
   if(pr.ht&&!G.fol&&pr.z===zk){for(const b of pr.ht){if(b[0]<=sn.ht)continue;sn.ht=Math.max(sn.ht,b[0]);
     for(const h of b[1]){const e=byNid.get(h[0]);if(!e||e.dead)continue;const sts=[];for(let i=4;i+1<h.length;i+=2)sts.push([h[i],h[i+1]]);dealHit(e,h[1],h[2]*4,h[3]*4,sts,false,true);}}}
   // kills announced by the owner of my zone
   if(pr.kl){for(const b of pr.kl){if(b[0]<=sn.kl)continue;sn.kl=Math.max(sn.kl,b[0]);if(b[1]!==zk)continue;
     for(const k of b[2]){const id=ETYPES[k[1]];if(!id)continue;const pe=this.prox.get(k[0]);if(pe){pe.dead=true;this.prox.delete(k[0]);G.enemies=G.enemies.filter(x=>x!==pe);}
      rewardKill({id,nid:k[0],x:k[2],y:k[3],dg:k[4]&1,alpha:(k[4]&2)?1:0,db:(k[4]&4)?1:0,ci:k[5],mh:k[6],h:k[7],xpM:k[8]/10,goldM:k[9]/10});}}}
   // damage dealt to me by the owner's enemies
   if(pr.hu){for(const b of pr.hu){if(b[0]<=sn.hu)continue;sn.hu=Math.max(sn.hu,b[0]);for(const h of b[1])if(h[0]===mi)hurtPlayer(h[1],null);}}
  }
 },
 applyCleared(cl){
  for(const i of cl){if(i>=100){const e=WRLD.entr[i-100];if(e)e.cleared=true;}else{const c=WRLD.camps[i];if(c&&!c.cleared){c.cleared=true;}}}
  if(cl.includes(999)&&!G.bossDone)G.bossDone=true;
 },
 myCleared(){const o=[];WRLD.camps.forEach((c,i)=>{if(c.cleared)o.push(i);});WRLD.entr.forEach((e,i)=>{if(e.cleared)o.push(100+i);});if(G.bossDone)o.push(999);return o;},
 /* ---- snapshot (owner) ---- */
 encodeSnap(maxN){
  const tg=this.targets(),zk=this.zoneKey();let list=[];const MX=Math.max(0,Math.min(SNAP_MAX,maxN===undefined?SNAP_MAX:maxN));
  for(const e of G.enemies){if(e.dead)continue;let bd=1e12;for(const q of tg){const d=(q.x-e.x)**2+(q.y-e.y)**2;if(d<bd)bd=d;}
   if(bd<SNAP_R*SNAP_R||e.def.boss)list.push([bd,e]);}
  if(list.length>MX){list.sort((a,b)=>a[0]-b[0]);list.length=MX;}
  let s='';const out=[];let n=0;
  for(const [,e] of list){
   const fl=(e.face>0?1:0)|(e.dormant?2:0)|(e.alpha?4:0)|(e.burn?8:0)|(e.psn?16:0)|(e.stun>0?32:0)|(e.slow>0?64:0)|(e.isDgBoss?128:0)|((Math.min(15,e.room===undefined?15:e.room))<<8)|((e.af>=0&&e.af<31?e.af+1:0)<<12)|(e.fast?1<<17:0)|(e.hid?1<<18:0);
   s+=enc(e.nid,2)+enc(ETIDX[e.id],2)+enc(Math.round(e.x)+131072,3)+enc(Math.round(e.y)+131072,3)+enc(Math.round(clamp(e.hp/e.maxhp,0,1)*63),1)+enc(Math.min(63,Math.round(e.sz*25)),1)+enc(fl,4);
   if(++n>=60){out.push(s);s="";n=0;}
  }
  if(s||!out.length)out.push(s);
  return out; // strings of at most 64 entries (960 bytes): the room caps each string at 1 KiB
 },
 /* enemy shots: the zone owner sends each new shot once (where it is now, its velocity and what it is);
    teammates fly their own copy and take its hit themselves, so what they dodge is what hurts them */
 encShots(){let str='',n=0;const PK=Object.keys(PROJ);
  for(const sh of G.eshots){if(sh.nt||sh.rem||sh.life<=0)continue;sh.nt=1;if(n>=48)continue;n++;
   const pj=Math.max(0,PK.indexOf(sh.pj||'orb'));
   str+=enc(Math.round(sh.x)+131072,3)+enc(Math.round(sh.y)+131072,3)+enc(clamp(Math.round(sh.vx)+2048,0,4095),2)+enc(clamp(Math.round(sh.vy)+2048,0,4095),2)+enc(clamp(Math.round(sh.r),0,63),1)+enc((pj&31)|(sh.sw?32:0),1)+enc(clamp(Math.round(sh.life*10),0,63),1)+enc(clamp(Math.round(sh.dmg||0),0,4095),2);}
  return str;},
 decShots(str){const PK=Object.keys(PROJ);
  for(let i=0;i+15<=str.length;i+=15){const pf=dec(str,i+11,1);
   G.eshots.push({x:dec(str,i,3)-131072,y:dec(str,i+3,3)-131072,vx:dec(str,i+6,2)-2048,vy:dec(str,i+8,2)-2048,r:dec(str,i+10,1),pj:PK[pf&31]||'orb',sw:pf&32?1:0,life:dec(str,i+12,1)/10,dmg:dec(str,i+13,2),cls:'rng',rem:1});}},
 decodeSnap(s,zk){
  const seen=new Set(),dgz=zk!=='w';let changed=false;
  for(let i=0;i+ENTRY<=s.length;i+=ENTRY){
   const nid=dec(s,i,2),ti=dec(s,i+2,2),x=dec(s,i+4,3)-131072,y=dec(s,i+7,3)-131072,hp=dec(s,i+10,1)/63,sz=dec(s,i+11,1)/25,fl=dec(s,i+12,4);
   const id=ETYPES[ti];if(!id)continue;seen.add(nid);
   let e=this.prox.get(nid);
   if(!e){const d=ENEMIES[id];e={id,nid,def:d,x,y,tx:x,ty:y,hp,maxhp:1,sz,r:d.r*sz,h:d.h*sz,dead:false,kx:0,ky:0,flash:0,slow:0,ph:Math.random()*TAU,vx:0,vy:0,face:1,chS:0,dmg:0,xpM:1,goldM:1,tier:0,dg:dgz,fresh:true};this.prox.set(nid,e);changed=true;}
   e.tx=x;e.ty=y;e.hp=hp;if(Math.abs(sz-e.sz)>.02){e.sz=sz;e.r=e.def.r*sz;e.h=e.def.h*sz;}
   e.face=(fl&1)?1:-1;e.dormant=!!(fl&2);e.alpha=!!(fl&4);e.burn=(fl&8)?{t:1,dps:0}:null;e.psn=(fl&16)?{t:1,st:1,dps:0}:null;e.stun=(fl&32)?1:0;e.slow=(fl&64)?1:0;e.isDgBoss=!!(fl&128);const rm=(fl>>8)&15;e.room=rm===15?undefined:rm;e.af=((fl>>12)&31)-1;e.fast=!!(fl&(1<<17));e.hid=!!(fl&(1<<18));
   e.seenAt=this.frame;
  }
  for(const [nid,e] of this.prox)if(!seen.has(nid)){this.prox.delete(nid);changed=true;}
  if(changed||!this._arrOK){G.enemies=[...this.prox.values()];}
 },
 frame:0,
 updateProxies(dt){
  this.frame++;
  const k=1-Math.exp(-dt*13);
  for(const e of this.prox.values()){
   if(e.fresh){e.x=e.tx;e.y=e.ty;e.fresh=false;}
   const ox=e.x,oy=e.y;
   if(Math.hypot(e.tx-e.x,e.ty-e.y)>420){e.x=e.tx;e.y=e.ty;}else{e.x+=(e.tx-e.x)*k;e.y+=(e.ty-e.y)*k;}
   const vx=(e.x-ox)/Math.max(dt,.001);e.vx=e.vx*.6+vx*.4;e.vy=((e.y-oy)/Math.max(dt,.001))*.4+e.vy*.6;
   e.flash-=dt;e.ph+=dt*.1;
  }
  if(G.zone==='world'){G.boss=null;for(const e of this.prox.values())if(e.def.boss&&!e.dormant){G.boss=e;break;}}
 },
 /* ---- squad / structures / mission state (owner -> everyone) ---- */
 encSquad(){const L=(G.allies||[]).slice(0,30).concat((G.workers||[]).slice(0,12));if(!L.length)return null;const K=Object.keys(UNITS);return L.map(a=>[a.uid,K.indexOf(a.kind),Math.round(a.x),Math.round(a.y),Math.round(100*a.hp/a.maxhp),(a.face>0?1:0)|(a.atkT>0?2:0)|(a.dead?4:0),Math.round((a.atkA||0)*100),a.look?Roster.lookCode(a.look):-1]);},
 encStructs(){if(!G.ms||!G.ms.structs.length)return null;return G.ms.structs.map(s=>[s.sid,TOWER_ALL.indexOf(s.type),Math.round(s.x),Math.round(s.y),Math.round(100*s.hp/s.maxhp),s.built===false?Math.round(s.prog*100):-1,s.br?s.br.weap*16+s.br.arm*4+s.br.arc:0]);},
 encMission(){const m=G.ms;if(!m)return null;return [['exped','horde','snd','td'].indexOf(m.mode),m.wave,['prep','wave','won'].indexOf(m.phase),Math.round(m.t*10)/10,m.beacon?Math.round(1000*m.beacon.hp/m.beacon.maxhp):-1,Math.floor(m.salv),G.enemies.filter(e=>e.wave&&!e.dead).length,m.marks.reduce((b,q,i)=>b|(q.dead?1<<i:0),0),m.res==='win'?1:m.res==='lose'?2:0];},
 readMission(pr){const m=G.ms;if(!m)return;const a=pr.ms;if(a){m.wave=a[1];m.phase=['prep','wave','won'][a[2]]||'prep';m.t=a[3];if(m.beacon&&a[4]>=0)m.beacon.hp=m.beacon.maxhp*a[4]/1000;m.salv=a[5];m.alive=a[6];m.marks.forEach((q,i)=>{const d=!!(a[7]&(1<<i));if(d&&!q.dead){q.dead=true;}});
   if(a[8]&&!m.res&&G.state==='play'){m.res=a[8]===1?'win':'lose';endRun(a[8]===1);return;}}
  const K=Object.keys(UNITS),seen=new Set();G.allies=G.allies||[];
  for(const q of pr.sq||[]){seen.add(q[0]);let u=G.allies.find(x=>x.uid===q[0]);if(!u){u={uid:q[0],kind:K[q[1]]||'militia',x:q[2],y:q[3],vx:0,vy:0,hp:1,maxhp:1,atkT:0,atkD:.3,atkA:0,flash:0,remote:true};G.allies.push(u);}
   u.tx=q[2];u.ty=q[3];u.hp=q[4]/100;u.maxhp=1;u.face=(q[5]&1)?1:-1;if((q[5]&2)&&!(u.atkT>0)){u.atkT=u.atkD=.3;u.atkA=q[6]/100;}if(q[5]&4){u.dead=true;u.dt=u.dt||0;}if(q[7]>=0&&!u.look)u.look=Roster.lookOf(q[7]);}
  G.allies=G.allies.filter(u=>seen.has(u.uid));
  const tw=pr.tw||[],ss=[];for(const q of tw){let s0=m.structs.find(x=>x.sid===q[0]);if(!s0)s0={sid:q[0],type:TOWER_ALL[q[1]],x:q[2],y:q[3],hp:1,maxhp:1,remote:true};s0.hp=q[4]/100;if(q[5]>=0){s0.built=false;s0.prog=q[5]/100;}else if(FIELD[s0.type]){s0.built=true;s0.prog=1;}if(q[6])s0.br={weap:q[6]>>4,arm:(q[6]>>2)&3,arc:q[6]&3};ss.push(s0);}m.structs=ss;
  if(m.pads)for(const pd of m.pads)pd.used=ss.find(s0=>Math.hypot(s0.x-pd.x,s0.y-pd.y)<4)||null;},
 tick(dt){
  if(!G||G.state==='ended')return;
  const p=G.p;
  if(!Net.room){G.fol=false;return;}
  const zk=this.zoneKey();
  if(zk!==this.lastZk){this.lastZk=zk;this.ze=Date.now();this.syncRole();this.hitQ=[];this.hitB=[];this.prox.clear();}
  // ghosts: smooth toward the latest presence
  for(const g of this.ghosts.values()){const pr=g.pr||{};const tx=pr.x||0,ty=pr.y||0,ox=g.x,oy=g.y;
   if(g.zone!==pr.z||Math.hypot(tx-g.x,ty-g.y)>600){g.x=tx;g.y=ty;g.zone=pr.z;}
   const k=1-Math.exp(-dt*12);g.x+=(tx-g.x)*k;g.y+=(ty-g.y)*k;
   g.vx=(g.x-ox)/Math.max(dt,.001);g.vy=(g.y-oy)/Math.max(dt,.001);const sp=Math.hypot(g.vx,g.vy);if(sp>8)g.walk+=sp*dt*.05;
   g.face=pr.f||1;g.dir=pr.d||'f';if(g.atkT>0)g.atkT-=dt;
   if(pr.fr&&pr.fr[0]!==g.seenFire){g.seenFire=pr.fr[0];g.atkA=pr.fr[1]||0;g.atkT=g.atkD=.25;if(pr.z===zk&&G.fx.length<400)G.fx.push({k:'gfx',x:g.x,y:g.y-20,a:pr.fr[1]||0,w:pr.fr[2],col:g.col,t:.24,max:.24});}
  }
  // run clock: follow the furthest-along teammate in the world
  if(G.zone==='world'){let mt=G.t;for(const m of this.live())if(m.pr.z==='w'&&m.pr.t>mt)mt=m.pr.t;if(mt-G.t>4)G.t=mt;else if(mt>G.t)G.t+=(mt-G.t)*Math.min(1,dt*2);}
  this.tickT-=dt;if(this.tickT>0)return;this.tickT=.1;
  // re-evaluate who owns this zone
  this.syncRole();
  const o={st:1,x:Math.round(p.x),y:Math.round(p.y),z:zk,ze:this.ze,f:p.face,d:p.dir,hp:Math.round(p.hp),mh:Math.round(G.S.maxhp),lv:G.level,dn:p.down?1:0,rv:Math.round((p.rvp||0)*100),fr:this.fire,n:this.name(),hr:G.hero.id,gs:gearScore(),t:Math.round(G.t*10)/10};
  const cl=this.myCleared();o.cl=cl.length?cl:null;o.rl=G.role==='strat'?'st':null;o.bq=this.bq||null;o.dep=Party.dep||null;o.ea=this.ea||null;if(this.xpPres)this.xpPres(o);if(this.telPres)this.telPres(o);
  if(!G.fol&&G.zone==='world'){o.sq=this.encSquad();o.tw=this.encStructs();o.ms=this.encMission();}else{o.sq=o.tw=o.ms=null;}
  const now=performance.now();
  // follower: hits
  if(this.hitQ.length){this.hitB.push([++this.hitSeq,this.hitQ,now]);this.hitQ=[];}
  this.hitB=this.hitB.filter(b=>now-b[2]<450).slice(-3);o.ht=this.hitB.length&&G.fol?this.hitB.map(b=>[b[0],b[1]]):null;
  // owner: kills / damage to teammates / snapshot
  if(this.killQ.length){this.killB.push([++this.killSeq,zk,this.killQ,now]);this.killQ=[];}
  this.killB=this.killB.filter(b=>now-b[3]<900).slice(-4);o.kl=this.killB.length?this.killB.map(b=>[b[0],b[1],b[2]]):null;
  if(this.hurtQ.length){this.hurtB.push([++this.hurtSeq,this.hurtQ,now]);this.hurtQ=[];}
  this.hurtB=this.hurtB.filter(b=>now-b[2]<450).slice(-3);o.hu=this.hurtB.length?this.hurtB.map(b=>[b[0],b[1]]):null;
  const others=this.live().filter(m=>m.pr.z===zk);
  if(!G.fol&&others.length){const es=this.encShots();if(es)this.esB.push([++this.esSeq,zk,es,now]);}else for(const sh of G.eshots)sh.nt=1;
  this.esB=this.esB.filter(b=>now-b[3]<450).slice(-3);o.es=this.esB.length&&!G.fol?this.esB.map(b=>[b[0],b[1],b[2]]):null;
  if(!G.fol&&others.length){const base=Net.bytes(Net.merged(Object.assign({},o,{en:{k:zk,s:[]}})));o.en={k:zk,s:this.encodeSnap(Math.floor((Net.LIM-base-40)/16.5))};}else o.en=null;
  Net.pres(o);
  // follower: read the owner's snapshot
  if(G.fol){const ow=others.find(m=>m.pr.en&&m.pr.en.k===zk&&(m.pr.ze||0)<=(this.ze||1e18))||others.find(m=>m.pr.en&&m.pr.en.k===zk);
   if(ow&&ow.pr.es){const sk=ow.id,last=this.esSeen[sk]||0;let mx=last;for(const b of ow.pr.es){if(b[0]<=last||b[1]!==zk)continue;mx=Math.max(mx,b[0]);this.decShots(b[2]);}this.esSeen[sk]=mx;}
   if(ow&&ow.pr.en){const key=Array.isArray(ow.pr.en.s)?ow.pr.en.s.join(''):ow.pr.en.s;if(key!==this.lastSnap){this.lastSnap=key;this.decodeSnap(key,zk);}}
   const om=others.find(m=>m.pr.ms);if(om&&zk==='w')this.readMission(om.pr);}
 }
});

/* ---- test harness support: an in-page mock of the room, used only when this page is framed with ?mp=<id> ---- */
(function(){
 const q=new URLSearchParams(location.search),id=q.get('mp');
 if(!id||window.parent===window)return;
 const others={};let mine={},pend=false;const subs=[];
 const list=()=>[{peer:'peer_'+id,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine,updatedAt:Date.now()}].concat(Object.keys(others).map(k=>({peer:'peer_'+k,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:others[k],updatedAt:Date.now()})));
 const notify=()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;const ps=list();subs.forEach(f=>f({peers:ps,joined:[],left:[],updated:[]}));},0);};
 // the mock enforces the platform's presence limits (4 KiB merged, 1 KiB per string, 8 deep) so tests catch overflows
 const B=x=>new TextEncoder().encode(x).length,lim=o=>{let bad='';const w=(v,d,k)=>{if(d>8)bad=bad||'deep '+k;if(typeof v==='string'&&B(v)>1024)bad=bad||'string '+k+' '+B(v);else if(v&&typeof v==='object')for(const kk in v)w(v[kk],d+1,k+'.'+kk);};w(o,1,'');if(!bad&&B(JSON.stringify(o))>4096)bad='total '+B(JSON.stringify(o));return bad;};
 const room={presence(patch){const nx=Object.assign({},mine);for(const k in patch){if(patch[k]===null)delete nx[k];else nx[k]=patch[k];}const bad=lim(nx);if(bad){window.__prej=(window.__prej||0)+1;window.__prejw=bad;return Promise.reject({code:'invalid_argument',message:bad});}
  for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k];}
  const str=JSON.stringify(mine);window.__pm=Math.max(window.__pm||0,new TextEncoder().encode(str).length);{let ls=0,lk='',dp=0;const walk=(o,d,k)=>{dp=Math.max(dp,d);if(typeof o==='string'){const n=new TextEncoder().encode(o).length;if(n>ls){ls=n;lk=k;}}else if(o&&typeof o==='object')for(const kk in o)walk(o[kk],d+1,k+'.'+kk);};walk(mine,1,'');if(ls>(window.__pls||0)){window.__pls=ls;window.__plk=lk;}window.__pdp=Math.max(window.__pdp||0,dp);if(!window.__pmk||str.length>window.__pmkn){window.__pmkn=str.length;window.__pmk=Object.keys(mine).map(k=>k+':'+JSON.stringify(mine[k]).length).join(' ');}}window.__pn=(window.__pn||0)+1;window.__pb=(window.__pb||0)+str.length;
  parent.postMessage({mp:1,t:'pres',id,pres:JSON.parse(str)},'*');notify();return Promise.resolve();},
  onPeers(fn){subs.push(fn);notify();return()=>{};},peers:list,leave(){return Promise.resolve();},emit(){return Promise.resolve();},on(){return()=>{};}};
 addEventListener('message',e=>{const d=e.data;if(!d||!d.mp)return;if(d.t==='peer'){others[d.id]=d.pres;notify();}});
 setInterval(()=>{if(mine.jt)parent.postMessage({mp:1,t:'pres',id,pres:JSON.parse(JSON.stringify(mine))},'*');},1000);
 window.claude={use:async n=>n==='room'?{join:async()=>room}:null};
 if(q.get('mprole'))save.role=q.get('mprole');if(q.get('mpms')){ensureCamp().mission=q.get('mpms');}if(q.get('autobuild'))window.__autob=1;
 window.__mpbot=q.get('mpbot')==='1';window.__mpdg=q.get('mpdg');window.__mpgod=q.get('mpgod')==='1';
 const errs=[];addEventListener('error',e=>{errs.push(String(e.message));window.__lastErr=window.__lastErr||(e.error&&e.error.stack)||'';});
 if(q.get('mpea')&&id==='A')setTimeout(()=>{if(G&&G.role==='strat'){G.ms.salv=300;G.ccx=60;G.ccy=40;Squad.ui('anchor');}},+q.get('mpea')*1000);
 if(q.get('mpend')&&id==='A')setTimeout(()=>{if(G&&G.state==='play')endRun(true);},+q.get('mpend')*1000);
 const auto=q.get('mpauto'),code=q.get('code')||'test';
 if(auto&&q.get('mpcz')){const c=ensureCamp(),z=+q.get('mpcz');c.unl=Math.max(c.unl||1,z+1);c.zone=z;}
 if(auto){const iv=setInterval(()=>{if(!Net.lobby)return;clearInterval(iv);Net.join(code).then(()=>{
   {const w=setInterval(()=>{if(Party.members().length>=(+q.get('need')||2)){clearInterval(w);setTimeout(()=>{if(Party.isHost())Party.hostStart();},600);}},200);}
  });},200);}
 setInterval(()=>{
  const r={id,errs:errs.slice(0,3),prej:window.__prej||0,prejw:window.__prejw,pm:window.__pm,pls:window.__pls,plk:window.__plk,pdp:window.__pdp,pmk:window.__pmk,pn:window.__pn,pb:window.__pb,mem:Party.members().length,np:Net.peers.length,room:!!Net.room,lobby:!!Net.lobby,hub:$('#hub').classList.contains('show'),lg:Party.lastGo,hg:(Party.host()&&Party.host().pr.go)?Party.host().pr.go.id:null,hme:Party.host()?Party.host().me:null};
  if(G){r.zone=G.zone;r.fol=!!G.fol;r.en=G.enemies.length;r.kills=G.kills;r.lv=G.level;r.xp=Math.round(G.xp);r.hp=Math.round(G.p.hp);r.t=Math.round(G.t);r.prox=Party.prox.size;r.gold=G.gold;r.pmn=G.pm&&G.pm.n;r.bp=G.backpack.length;r.fl=G.floor.filter(f=>f.k==='item').length;r.ch=G.chests.length;r.state=G.state;r.role=G.role;r.allies=(G.allies||[]).filter(a=>!a.dead).length;r.uid=Squad.uid;r.al=(G.allies||[]).map(a=>[Math.round(a.x),Math.round(a.y),Math.round(a.hp),a.dead?1:0]);r.px=[Math.round(G.p.x),Math.round(G.p.y)];r.lead=Squad.leadsSquad();r.structs=G.ms?G.ms.structs.length:0;r.wave=G.ms?G.ms.wave:0;r.beacon=G.ms&&G.ms.beacon?Math.round(G.ms.beacon.hp):null;r.mode=G.ms?G.ms.mode:null;r.terr=G.terr?G.terr.join(''):null;r.portals=G.portals.length;r.ghosts=Party.ghosts.size;r.x=Math.round(G.p.x);r.y=Math.round(G.p.y);}
  parent.postMessage({mp:1,t:'rep',id,rep:r},'*');},500);
})();
