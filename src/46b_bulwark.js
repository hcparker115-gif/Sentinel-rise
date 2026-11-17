/* ============================ Hollow Bulwark (enemy 03) ============================
   A fallen Sentinel defender who still holds the line. Built from the Hollow Bulwark lore & data sheet v0.1.
   1 metre = 40 world units for perception and reach; speeds are kept slow against the hero so he can be out-walked and flanked.
   GUARD   shield up for at most 2 s (3 s cooldown from its end), 0.25 s raise with no protection, 120° frontal arc,
           a further 60% off physical hits on top of 25% armour. Guarded movement only at 0.6 m/s. Never during attacks.
           Physical = any hit that carries a direction (weapons, projectiles, blasts). Burn, poison and other directionless
           damage is treated as non-physical and ignores both armour and guard.
   ATTACKS shield bash (≤1.3 m, 0.80 / 0.15 / 1.05 s, 10 dmg, 80° arc, 1.5 m reach, pushes 0.6 m, 5 s cooldown from start)
           mace strike (≤1.6 m, 1.00 / 0.15 / 1.25 s, 22 dmg, 70° arc, 1.9 m reach). No contact damage.
           Turns at 90°/s, facing locks 0.30 s before the hit. Each swing hits each target once; walls block it.
   STAGGER 0.65 s from one hit of ≥ 18.75% of max HP after mitigation (the sheet's 45 of 240), 1.5 s immunity afterwards.
           Stuns from the hero's kit also cancel his swing.
   HOLD    Wardens (spawned on a Recall Anchor in the far zones) hold a post: 8 m detection, 14 m leash, 3 s search on lost
           sight, then walk home ignoring aggro and heal to full on arrival. Bulwarks met on the march just hunt.
   DEATH   1.4 s collapse, then the body rests for 8 s. 2–4 scrap (iron) and a 20% memory-glass shard, kept on extraction. */
const BW={M:40,chase:56,patrol:32,guardSp:24,det:320,leash:560,mem:3,turn:Math.PI/2,arc:Math.PI*2/3,armor:.25,guardRed:.6,guardMax:2,guardCd:3,raise:.25,
 guardTrig:200,stagger:.65,stImm:1.5,stFrac:45/240,
 A:{bash:{dmg:10/22,wind:.8,act:.15,rec:1.05,start:52,reach:60,arc:80*Math.PI/180,cd:5,push:24},
    mace:{dmg:1,wind:1,act:.15,rec:1.25,start:64,reach:76,arc:70*Math.PI/180}}};
const angD=(a,b)=>{let d=((a-b+Math.PI)%TAU+TAU)%TAU-Math.PI;return d;};
const Bulwark={
 st(e){return e.bw||(e.bw={s:'idle',t:0,fa:e.face>=0?0:Math.PI,gT:0,gCd:0,bashCd:0,stImm:0,lk:null,lkT:0,hit:new Set(),blk:0,tx:0});},
 /* one physical hit: armour, then the shield if it faces the blow; returns the damage that lands */
 mitigate(e,d,kx,ky){const b=this.st(e);if(!(kx||ky))return d;d*=1-BW.armor;
  if(b.s==='guard'&&b.t>=BW.raise){const inc=Math.atan2(-ky,-kx);if(Math.abs(angD(inc,b.fa))<=BW.arc/2){d*=1-BW.guardRed;b.blk=.22;if(G.clk-(b.blkT||-9)>.6){b.blkT=G.clk;text(e.x,e.y-e.h*.95,'Guarded','#b8c8ff',false,e);}}}
  return d;},
 /* heavy blows stagger him */
 afterHit(e,d){const b=this.st(e);if(e.dead||b.s==='stag'||b.stImm>0)return;if(d>=e.maxhp*BW.stFrac)this.stagger(e);},
 stagger(e){const b=this.st(e);b.s='stag';b.t=0;b.hit.clear();text(e.x,e.y-e.h*.95,'Staggered','#ffd98a',false,e);},
 interrupt(e){const b=this.st(e);if(b.s==='bash'||b.s==='mace'||b.s==='guard'){b.s='chase';b.t=0;b.hit.clear();}},
 /* AI: returns how the shared mover should steer him this frame */
 update(e,dt,tg,d,dx0,dy0){const b=this.st(e);b.t+=dt;b.gCd=Math.max(0,b.gCd-dt);b.bashCd=Math.max(0,b.bashCd-dt);b.stImm=Math.max(0,b.stImm-dt);b.blk=Math.max(0,b.blk-dt);
  const home=e.home,stop={mx:0,my:0,sp:0},toA=Math.atan2(dy0,dx0);
  const turn=(goal,rate)=>{const da=angD(goal,b.fa),m=(rate||BW.turn)*dt;b.fa+=Math.max(-m,Math.min(m,da));};
  const steer=(x,y,sp)=>{const ax=x-e.x,ay=y-e.y,L=Math.hypot(ax,ay)||1;turn(Math.atan2(ay,ax),BW.turn*1.6);return {mx:ax/L,my:ay/L,sp};};
  const valid=tg&&!tg.none&&!tg.wp;
  // priority: stagger > leash > committed attack > attack selection > guard > chase/patrol
  if(b.s==='stag'){if(b.t>=BW.stagger){b.s='chase';b.t=0;b.stImm=BW.stImm;}return stop;}
  if(home&&b.s!=='ret'&&Math.hypot(e.x-home.x,e.y-home.y)>BW.leash){b.s='ret';b.t=0;b.hit.clear();}
  if(b.s==='ret'){if(Math.hypot(e.x-home.x,e.y-home.y)<24){b.s='idle';b.t=0;e.hp=e.maxhp;return stop;}return steer(home.x,home.y,BW.chase);}
  if(b.s==='bash'||b.s==='mace'){const A=BW.A[b.s],tw=A.wind,ta=tw+A.act;
   if(b.t<tw-.3&&valid)turn(toA);
   if(b.t>=tw&&b.t<ta)this.strike(e,b,A,tg);
   if(b.t>=ta+A.rec){b.s='chase';b.t=0;b.hit.clear();}
   return stop;}
  // what he can see
  const sees=valid&&(!home||d<=BW.det);if(sees){b.lx=tg.x;b.ly=tg.y;b.seen=G.clk;}
  if(home&&!sees){if(b.seen!==undefined&&G.clk-b.seen<BW.mem)return steer(b.lx,b.ly,BW.chase);
   if(Math.hypot(e.x-home.x,e.y-home.y)>30){b.s='ret';return steer(home.x,home.y,BW.chase);}
   b.s='idle';const w=G.clk*.4+e.ph;return {mx:Math.cos(w)*.4,my:Math.sin(w*.7)*.3,sp:BW.patrol*.5};}
  if(!valid)return stop;
  // attack selection
  const fwd=Math.abs(angD(toA,b.fa))<.9;
  if(d<=BW.A.bash.start&&b.bashCd<=0&&fwd){b.s='bash';b.t=0;b.bashCd=BW.A.bash.cd;b.hit.clear();return stop;}
  if(d<=BW.A.mace.start&&fwd){b.s='mace';b.t=0;b.hit.clear();return stop;}
  // guard: raise the shield and advance slowly
  if(b.s==='guard'){turn(toA);if(b.t>=BW.guardMax||d>BW.guardTrig*1.3){b.s='chase';b.t=0;b.gCd=BW.guardCd;}else return {mx:dx0/d,my:dy0/d,sp:BW.guardSp};}
  if(d<=BW.guardTrig&&b.gCd<=0){b.s='guard';b.t=0;turn(toA);return {mx:dx0/d,my:dy0/d,sp:BW.guardSp};}
  b.s='chase';turn(toA);return {mx:dx0/d,my:dy0/d,sp:BW.chase};},
 /* the active window: one hit per target per swing, inside reach and arc, not through walls */
 strike(e,b,A,tg){const D=G.zone==='dg'?G.dg:null,dm=e.dmg*A.dmg;
  const can=(x,y,id)=>{if(b.hit.has(id))return false;const dx=x-e.x,dy=y-e.y,dd=Math.hypot(dx,dy);if(dd>A.reach)return false;if(Math.abs(angD(Math.atan2(dy,dx),b.fa))>A.arc/2)return false;
   const mx=(x+e.x)/2,my=(y+e.y)/2;if(D&&!dgIn(D,mx,my))return false;if(!D&&G.zone==='world'&&Terrain.inMountain(mx,my,0))return false;b.hit.add(id);return true;};
  const push=(o,isP)=>{if(!A.push)return;const L=Math.hypot(o.x-e.x,o.y-e.y)||1,nx=o.x+(o.x-e.x)/L*A.push,ny=o.y+(o.y-e.y)/L*A.push;
   if(D){if(dgWalk(D,nx,ny,13,7)){o.x=nx;o.y=ny;}}else if(G.zone==='world'&&!Terrain.inMountain(nx,ny,14)){o.x=nx;o.y=ny;}};
  const p=G.p;if(G.role!=='strat'&&!p.down&&can(p.x,p.y,'me')){hurtPlayer(dm,e);push(p,true);}
  if(!G.fol)for(const a of G.allies||[]){if(a.dead)continue;if(can(a.x,a.y,a.uid)){Squad.hurtObj(a,dm,e);push(a);}}
  if(tg&&tg.gi!==undefined&&can(tg.x,tg.y,'g'+tg.gi))Party.hurtGhost(tg.gi,dm);
  if(tg&&tg.obj&&can(tg.x,tg.y,'o'))Squad.hurtObj(tg.obj,dm,e);
  if(b.t-(A.wind)<.02)G.shake=Math.max(G.shake||0,b.s==='mace'?.18:.1);},
 /* ---------- art ---------- */
 frame(e){const b=this.st(e),F=EFRAMES.h_bulwark,mv=Math.hypot(e.vx||0,e.vy||0)>6;
  if(LowFx.on())return 8; // low-spec: one still image
  if(b.s==='stag')return 20;
  if(b.s==='bash'){const A=BW.A.bash,t=b.t;return t<.35?12:t<A.wind?13:t<A.wind+A.act+.3?14:15;}
  if(b.s==='mace'){const A=BW.A.mace,t=b.t;return t<.3?16:t<A.wind?17:t<A.wind+A.act+.4?18:t<A.wind+A.act+.9?19:16;}
  if(b.s==='guard'){if(b.blk>0)return 11;return b.t<BW.raise?9:10;}
  if(mv){const down=Math.sin(b.fa)>.55,W=down?F.walk.f:F.walk.s;return W[Math.floor(G.clk*(b.s==='ret'?6:5)+(e.ph||0))%W.length];}
  return 8;},
 draw(c,e,eh){const F=typeof EFRAMES!=='undefined'&&EFRAMES[e.def.efr];if(!F||window.__norig||!Frames.ready(F))return false;const b=this.st(e);
  if(typeof R3D==='undefined'||R3D.pass!=='sprite')this.tele(c,e,b);
  const i=this.frame(e),im=IMG[F.img[i]],m=F.m[i],S=eh/F.body,face=Math.cos(b.fa)>=0?1:-1;
  c.save();c.translate(e.x,e.y+1);if(face<0)c.scale(-1,1);drawFB(c,F.img[i],im,-m[2]*S,-m[1]*S,m[0]*S,m[1]*S,{f:e.flash>0,flt:b.s==='stag'&&!(e.flash>0)?'brightness(1.15) saturate(.7)':''});c.restore();e.face=face;return true;},
 /* the tell: a ground wedge that fills during the wind-up; a faint arc while the shield is planted */
 tele(c,e,b){if(b.s==='bash'||b.s==='mace'){const A=BW.A[b.s];if(b.t>A.wind+A.act)return;const k=Math.min(1,b.t/A.wind);
   c.save();c.globalAlpha=.18+.32*k;c.fillStyle=b.s==='mace'?'#ff5a3a':'#ffb04a';c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,A.reach*(.55+.45*k),b.fa-A.arc/2,b.fa+A.arc/2);c.closePath();c.fill();
   c.globalAlpha=.75;c.strokeStyle=b.s==='mace'?'#ff8a6a':'#ffd08a';c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,A.reach,b.fa-A.arc/2,b.fa+A.arc/2);c.stroke();c.restore();}
  else if(b.s==='guard'&&b.t>=BW.raise){c.save();c.globalAlpha=.55;c.strokeStyle='#9fb8ff';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y-eHalf(e),e.r*1.9,b.fa-BW.arc/2,b.fa+BW.arc/2);c.stroke();c.restore();}},
 /* ---------- death, corpse and spoils ---------- */
 onDeath(e){Hollow.onDeath(e,this.st(e).fa);},
 /* extraction keeps what was carried: memory-glass shards cool into Lesser ability shards, scrap goes to the iron stores */
 grant(sp){const n=G.memS||0,s=G.scrap||0;if(!n&&!s)return sp;sp=sp||{sh:[],arm:null};const r=Shards.st();
  for(let i=0;i<n;i++){const k=SHARD_K[Math.floor(Math.random()*SHARD_K.length)];r.sh[k][0]++;sp.sh.push([k,0,'mem']);}
  if(s){const iron=Math.min(40,Math.max(1,Math.round(s/4))),c=ensureCamp();c.eco.iron=(c.eco.iron||0)+iron;sp.scrap=iron;sp.scrapN=s;}G.memS=0;G.scrap=0;return sp;},
 /* Wardens: the far zones post Bulwarks on the Recall Anchor (two on the Last Gate's) */
 /* no more than a few on the march at once: they are slow and they pile up otherwise */
 cap(){const z=G.campZone||0;return z>=4?3:z>=3?2:0;},
 roaming(){let n=0;for(const e of G.enemies)if(e.id==='h_bulwark'&&!e.home&&!e.dead)n++;return n;},
 wardens(at){if(G.tut||!at||G.fol)return;const z=G.campZone||0;if(z<3)return;const last=z===4&&G.campSect===ZN[4]-1,n=z>=4?2:1;
  for(let i=0;i<n+(last?1:0);i++){const a=(i/(n+(last?1:0)))*TAU+.6,x=at.x+Math.cos(a)*110,y=at.y+Math.sin(a)*70;if(G.zone==='world'&&Terrain.inMountain(x,y,40))continue;
   const e=makeEnemy('h_bulwark',x,y,{noAlpha:true});e.home={x,y};this.st(e).fa=Math.atan2(at.y-y,at.x-x)+Math.PI;G.enemies.push(e);}}};
const eHalf=e=>e.h*dscale(e.y)*.45;
