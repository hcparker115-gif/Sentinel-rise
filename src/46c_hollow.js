/* ============================ the Pre-Hive Hollow: Drifter (01), Thornbow (02) and shared Hollow systems ============================
   Built from the Hollow Drifter and Hollow Thornbow lore & data sheets v0.1 (the Bulwark, 03, lives in 46b_bulwark.js).
   Units: 1 m = 40 world units for perception, reach and arrow flight. All timings are state timers, never frame counts.
   SHARED   sight (8 m / 11 m, blocked by delve walls and mountains), 3 s search on lost sight, leash return that ignores
            targets and heals to full, stagger with immunity, a collapse that plays out and a body that rests 8 s,
            scrap (iron) and memory-glass shards kept on extraction. Hollow met on the march hunt; patrols hold a route.
   BALANCE  sheet damage is scaled ×0.75 in game (sweep 14→11, arrow 12→9): measured with the immortal-bot strain sim, this
            keeps the later zones within a few percent of their old difficulty now that Drifters make up a third of the foes.
   DRIFTER  100 HP, 10% physical reduction, 2.2 m/s chase. Crystal sweep: starts ≤1.6 m with sight, 0.60 s wind-up (chest
            pulse at 0, tracks until 0.35 s, then locked), 0.15 s active (1.8 m, 90°), 0.85 s recovery: a 1.60 s cycle.
            Stagger 0.40 s from one hit of ≥25% of his health after mitigation, 1 s immunity. 1.2 s collapse. 10 XP.
   THORNBOW 70 HP. Fires from 3–10 m with sight, prefers 5–9 m. Shot: nock 0–0.4 s, draw and track 0.4–0.9 s, aim locks at
            0.9 s (no lead), holds to 1.15 s, releases one wood-and-steel arrow (14 m/s, 12 m or 1 s, swept collision), recovers
            to 2.40 s. A target inside 3 m before release cancels the shot; she backsteps 1.6 m/s until 5 m apart, 2 m travelled
            or blocked, then waits 4 s before she may retreat again. Stagger 0.45 s from ≥18/70 of her health, 1 s immunity.
   Both mirror when facing west: the sheets only hold east-facing art, so the Drifter's crystal arm swaps sides when he faces
   left (a temporary placeholder until west-facing frames exist). */
const HOLLOW={
 h_bulwark:{die:1.4,scrap:[2,4],mem:.2},
 h_drifter:{die:1.2,scrap:[1,2],mem:.15,det:320,leash:560,patrol:40,chase:88,armor:.1,stagger:.4,stImm:1,stFrac:.25,
  atk:{start:64,reach:72,arc:Math.PI/2,wind:.6,track:.35,act:.15,rec:.85}},
 h_thornbow:{die:1.2,scrap:[1,2],mem:.15,det:440,leash:640,patrol:44,move:84,back:64,armor:0,stagger:.45,stImm:1,stFrac:18/70,
  shot:{min:120,max:400,pref:360,nock:.4,lock:.9,rel:1.15,end:2.4,speed:560,range:480,life:1},ret:{stop:200,travel:80,cd:4}}};
const Hollow={
 st(e){return e.hw||(e.hw={s:'idle',t:0,fa:e.face>=0?0:Math.PI,stImm:0,hit:new Set(),retCd:0,wp:0,pause:0});},
 /* clear line between two points: delve walls and mountains block it */
 los(x0,y0,x1,y1){const D=G.zone==='dg'?G.dg:null;for(let k=1;k<=4;k++){const f=k/5,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(D&&!dgIn(D,x,y))return false;if(!D&&G.zone==='world'&&Terrain.inMountain(x,y,0))return false;}return true;},
 mitigate(e,d,kx,ky){const H=HOLLOW[e.id];if(!H||!(kx||ky))return d;return d*(1-(H.armor||0));},
 afterHit(e,d){const H=HOLLOW[e.id],b=this.st(e);if(e.dead||b.s==='stag'||b.stImm>0)return;if(d>=e.maxhp*H.stFrac){b.s='stag';b.t=0;b.hit.clear();b.shot=null;}},
 interrupt(e){const b=this.st(e);if(b.s==='atk'||b.s==='shot'){b.s='chase';b.t=0;b.hit.clear();b.shot=null;}},
 /* where a patrol walks: a short loop around its anchor, pausing 1–3 s at each point */
 route(e){const h=e.home,r=[];for(let i=0;i<4;i++){const a=i/4*TAU+(e.ph||0);r.push({x:h.x+Math.cos(a)*110,y:h.y+Math.sin(a)*70});}return r;},
 patrolStep(e,b,dt,sp){if(!e.route)e.route=this.route(e);if(b.pause>0){b.pause-=dt;return {mx:0,my:0,sp:0};}const w=e.route[b.wp%e.route.length],dx=w.x-e.x,dy=w.y-e.y,L=Math.hypot(dx,dy);
  if(L<14){b.wp++;b.pause=1+Math.random()*2;return {mx:0,my:0,sp:0};}b.fa=Math.atan2(dy,dx);return {mx:dx/L,my:dy/L,sp};},
 /* the part every Hollow shares: stagger, leash, sight and search. Returns a move, or null to let the type decide */
 common(e,b,H,dt,tg,d,dx0,dy0){b.t+=dt;b.stImm=Math.max(0,b.stImm-dt);b.retCd=Math.max(0,b.retCd-dt);
  const home=e.home,stop={mx:0,my:0,sp:0};
  if(home&&b.s!=='ret'&&Math.hypot(e.x-home.x,e.y-home.y)>H.leash){b.s='ret';b.t=0;b.hit.clear();b.shot=null;}
  if(b.s==='ret'){const dx=home.x-e.x,dy=home.y-e.y,L=Math.hypot(dx,dy);if(L<20){b.s='idle';b.t=0;e.hp=e.maxhp;b.seen=undefined;return stop;}b.fa=Math.atan2(dy,dx);return {mx:dx/L,my:dy/L,sp:H.chase||H.move};}
  if(b.s==='stag'){if(b.t>=H.stagger){b.s='chase';b.t=0;b.stImm=H.stImm;}return stop;}
  const valid=tg&&!tg.none&&!tg.wp;
  b.sees=valid&&(!home||(d<=H.det&&this.los(e.x,e.y-20,tg.x,tg.y-20)));
  if(b.sees){b.lx=tg.x;b.ly=tg.y;b.seen=G.clk;}
  if(home&&!b.sees&&b.s!=='atk'&&b.s!=='shot'){
   if(b.seen!==undefined&&G.clk-b.seen<3){const dx=b.lx-e.x,dy=b.ly-e.y,L=Math.hypot(dx,dy)||1;if(L>16){b.fa=Math.atan2(dy,dx);return {mx:dx/L,my:dy/L,sp:H.chase||H.move};}}
   if(b.seen!==undefined){b.seen=undefined;if(Math.hypot(e.x-home.x,e.y-home.y)>40){b.s='ret';b.t=0;return stop;}}
   b.s='idle';return this.patrolStep(e,b,dt,H.patrol);}
  if(!valid)return stop;return null;},
 /* ---------- Drifter ---------- */
 drifter(e,dt,tg,d,dx0,dy0){const H=HOLLOW.h_drifter,A=H.atk,b=this.st(e),c=this.common(e,b,H,dt,tg,d,dx0,dy0);if(c)return c;const stop={mx:0,my:0,sp:0},toA=Math.atan2(dy0,dx0);
  if(b.s==='atk'){if(b.t<A.track)b.fa=toA;
   if(b.t>=A.wind&&b.t<A.wind+A.act)this.swing(e,b,A,tg);
   if(b.t>=A.wind+A.act+A.rec){b.s='chase';b.t=0;b.hit.clear();}return stop;}
  if(d<=A.start&&this.los(e.x,e.y-20,tg.x,tg.y-20)){b.s='atk';b.t=0;b.fa=toA;b.hit.clear();return stop;}
  b.s='chase';b.fa=toA;return {mx:dx0/d,my:dy0/d,sp:H.chase};},
 /* one hit per target per swing, inside reach and arc on the locked facing, never through walls */
 swing(e,b,A,tg){const dm=e.dmg,ok=(x,y,id)=>{if(b.hit.has(id))return false;const dx=x-e.x,dy=y-e.y;if(Math.hypot(dx,dy)>A.reach)return false;if(Math.abs(angD(Math.atan2(dy,dx),b.fa))>A.arc/2)return false;if(!this.los(e.x,e.y-10,x,y-10))return false;b.hit.add(id);return true;};
  const p=G.p;if(G.role!=='strat'&&!p.down&&ok(p.x,p.y,'me'))hurtPlayer(dm,e);
  if(!G.fol)for(const a of G.allies||[]){if(!a.dead&&ok(a.x,a.y,a.uid))Squad.hurtObj(a,dm,e);}
  if(tg&&tg.gi!==undefined&&ok(tg.x,tg.y,'g'+tg.gi))Party.hurtGhost(tg.gi,dm);
  if(tg&&tg.obj&&ok(tg.x,tg.y,'o'))Squad.hurtObj(tg.obj,dm,e);},
 /* ---------- Thornbow ---------- */
 thornbow(e,dt,tg,d,dx0,dy0){const H=HOLLOW.h_thornbow,S=H.shot,R=H.ret,b=this.st(e),c=this.common(e,b,H,dt,tg,d,dx0,dy0);if(c)return c;const stop={mx:0,my:0,sp:0},toA=Math.atan2(dy0,dx0);
  if(b.s==='shot'){const t=b.t;
   if(t<S.rel&&d<S.min){b.shot=null;b.s=b.retCd<=0?'back':'exposed';b.t=0;b.bx=e.x;b.by=e.y;}   // too close before release: cancel
   else{if(t>=S.nock&&t<S.lock)b.fa=toA;
    if(t>=S.lock&&!b.aim){b.aim={x:tg.x,y:tg.y-20};b.fa=Math.atan2(b.aim.y+20-e.y,b.aim.x-e.x);}
    if(t>=S.rel&&!b.fired){b.fired=1;this.loose(e,b,S);}
    if(t>=S.end){b.s=d<S.min&&b.retCd<=0?'back':'chase';b.t=0;b.bx=e.x;b.by=e.y;}
    return stop;}}
  if(b.s==='back'){const ax=e.x-tg.x,ay=e.y-tg.y,L=Math.hypot(ax,ay)||1,trav=Math.hypot(e.x-b.bx,e.y-b.by);b.fa=toA;
   const nx=e.x+ax/L*8,ny=e.y+ay/L*8,blocked=!this.los(e.x,e.y,nx,ny)||(e.home&&Math.hypot(nx-e.home.x,ny-e.home.y)>H.leash);
   if(d>=R.stop||trav>=R.travel||blocked||b.t>2){b.s='chase';b.t=0;b.retCd=R.cd;return stop;}
   b.lastBack=G.clk;return {mx:ax/L,my:ay/L,sp:H.back};}
  if(b.s==='exposed'){b.fa=toA;if(d>=S.min||b.retCd<=0){b.s='chase';b.t=0;}return stop;}
  const clear=this.los(e.x,e.y-30,tg.x,tg.y-20);
  if(d>=S.min&&d<=S.max&&clear){b.s='shot';b.t=0;b.aim=null;b.fired=0;b.fa=toA;return stop;}
  if(d<S.min){b.fa=toA;if(b.retCd<=0){b.s='back';b.t=0;b.bx=e.x;b.by=e.y;}return stop;}
  b.s='chase';b.fa=toA;return {mx:dx0/d,my:dy0/d,sp:H.move};},
 /* release: re-check the line first, then one straight, physical arrow that never bends after it leaves the string */
 loose(e,b,S){const sx=e.x+Math.cos(b.fa)*18,sy=e.y-e.h*dscale(e.y)*.62;if(!b.aim||!this.los(e.x,e.y-30,b.aim.x,b.aim.y))return;
  const a=Math.atan2(b.aim.y-sy,b.aim.x-sx);G.eshots.push({x:sx,y:sy,vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed,r:4,dmg:e.dmg,life:Math.min(S.life,S.range/S.speed),pj:'arrow',cls:eCls(e.def),sw:1,src:e});},
 /* ---------- art ---------- */
 frame(e){const F=EFRAMES[e.def.efr],b=this.st(e),mv=Math.hypot(e.vx||0,e.vy||0)>6,wk=()=>{const up=Math.sin(b.fa)<-.55,down=Math.sin(b.fa)>.55,W=(up&&F.walk.b)||(down&&F.walk.f)||F.walk.s;return W[Math.floor(G.clk*5+(e.ph||0)*3)%W.length];};
  if(LowFx.on())return F.idle; // low-spec: one still image
  if(b.s==='stag'){const H=HOLLOW[e.id],u=b.t/H.stagger;return F.stag[Math.min(3,1+Math.floor(u*3))];}
  if(e.id==='h_drifter'){const A=HOLLOW.h_drifter.atk;if(b.s==='atk'){const t=b.t;return F.atk[t<.25?0:t<A.wind?1:t<A.wind+A.act+.25?2:3];}return mv?wk():F.idle;}
  const S=HOLLOW.h_thornbow.shot;
  if(b.s==='shot'){const t=b.t;return F.shot[t<S.nock?0:t<S.lock-.2?1:t<S.rel?2:t<S.rel+.7?3:1];}
  if(b.s==='back'){const W=F.back;return W[Math.floor(G.clk*4+(e.ph||0)*3)%W.length];}
  return mv?wk():F.idle;},
 tele(c,e,eh){const b=this.st(e);eh=eh*dscale(e.y);
  if(e.id==='h_drifter'&&b.s==='atk'){const A=HOLLOW.h_drifter.atk;if(b.t<A.wind+A.act){const k=Math.min(1,b.t/A.wind);c.save();c.globalAlpha=.14+.28*k;c.fillStyle='#b070ff';c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,A.reach*(.55+.45*k),b.fa-A.arc/2,b.fa+A.arc/2);c.closePath();c.fill();c.restore();}}
  if(e.id==='h_thornbow'&&b.s==='shot'&&b.t>=HOLLOW.h_thornbow.shot.lock&&b.t<HOLLOW.h_thornbow.shot.rel&&b.aim){c.save();c.globalAlpha=.55;c.strokeStyle='#ffd08a';c.setLineDash([6,6]);c.lineWidth=1.5;c.beginPath();c.moveTo(e.x,e.y-eh*.62);c.lineTo(b.aim.x,b.aim.y);c.stroke();c.restore();}},
 draw(c,e,eh){const F=EFRAMES[e.def.efr];if(!F||window.__norig||!Frames.ready(F))return false;const b=this.st(e),i=this.frame(e),im=IMG[F.img[i]],m=F.m[i],S=eh/F.body,face=Math.cos(b.fa)>=0?1:-1;
  if(typeof R3D==='undefined'||R3D.pass!=='sprite')this.tele(c,e,eh/dscale(e.y));
  c.save();c.translate(e.x,e.y+1);if(face<0)c.scale(-1,1);drawFB(c,F.img[i],im,-m[2]*S,-m[1]*S,m[0]*S,m[1]*S,{f:e.flash>0});c.restore();
  // the Drifter's chest core pulses as the sweep begins
  if(e.id==='h_drifter'&&b.s==='atk'&&b.t<.3&&!LowFx.on()){const k=1-b.t/.3;c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(e.x,e.y-eh*.62,0,e.x,e.y-eh*.62,eh*.22);g.addColorStop(0,`rgba(200,140,255,${.85*k})`);g.addColorStop(1,'rgba(140,80,220,0)');c.fillStyle=g;c.beginPath();c.arc(e.x,e.y-eh*.62,eh*.22,0,TAU);c.fill();c.restore();}
  e.face=face;return true;},
 /* ---------- death, bodies and spoils (all three Hollow) ---------- */
 onDeath(e,fa){const H=HOLLOW[e.id]||HOLLOW.h_bulwark;(G.corpses=G.corpses||[]).push({x:e.x,y:e.y,h:e.h,face:Math.cos(fa)>=0?1:-1,t:0,efr:e.def.efr,die:H.die});
  if(G.fol)return;const s=H.scrap[0]+Math.floor(Math.random()*(H.scrap[1]-H.scrap[0]+1));G.scrap=(G.scrap||0)+s;text(e.x,e.y-e.h*.6,'+'+s+' scrap','#c9b27a',false,e);
  if((G.memS||0)<3&&Math.random()<H.mem){G.memS=(G.memS||0)+1;text(e.x,e.y-e.h*1.05,'◆ memory-glass shard','#c9a0ff',false,e);spark(e.x,e.y-e.h*.5,'#b070ff',14,140);}},
 updateCorpses(dt){if(!G.corpses)return;for(const k of G.corpses)k.t+=dt;G.corpses=G.corpses.filter(k=>k.t<(k.die||1.4)+8);},
 drawCorpse(c,k){const F=EFRAMES[k.efr];if(!F||!Frames.ready(F))return;const D=k.die||1.4,u=Math.min(.999,k.t/D),L=F.die,i=L[Math.min(L.length-1,Math.floor(u*L.length))],im=IMG[F.img[i]],m=F.m[i],eh=k.h*dscale(k.y),S=eh/F.body;
  c.save();c.globalAlpha=k.t>D+7?Math.max(0,D+8-k.t):1;c.translate(k.x,k.y+1);if(k.face<0)c.scale(-1,1);c.drawImage(im,-m[2]*S,-m[1]*S,m[0]*S,m[1]*S);c.restore();},
 /* far-zone patrols: 2–3 Drifters, often with a Thornbow behind them, walking a loop around an anchor */
 patrols(){if(G.tut||G.fol||G.zone!=='world')return;const z=G.campZone||0;if(z<2)return;const n=2+z;let made=0;
  for(let tries=0;made<n&&tries<60;tries++){const a=Math.random()*TAU,r=900+Math.random()*2600,x=G.p.x+Math.cos(a)*r,y=G.p.y+Math.sin(a)*r;if(Terrain.inMountain(x,y,120))continue;if(G.terr&&typeof TC!=='undefined'&&Math.hypot(x-TC.x,y-TC.y)<900)continue;
   const k=2+(Math.random()<.5?1:0),bow=Math.random()<.6;for(let i=0;i<k+(bow?1:0);i++){const id=i<k?'h_drifter':'h_thornbow',ox=i<k?(i-1)*46:0,oy=i<k?0:-70,e=makeEnemy(id,x+ox,y+oy,{noAlpha:true});e.home={x:x+ox,y:y+oy};e.ph=Math.random()*TAU;G.enemies.push(e);}made++;}},
 /* marching packs: a Drifter rarely comes alone */
 group(e){if(!e||e.id!=='h_drifter'||G.fol)return;let live=0;for(const o of G.enemies)if(!o.dead&&!o.dormant)live++;if(live>260)return;const n=Math.random()<.55?1+(Math.random()<.4?1:0):0;for(let i=0;i<n;i++){const x=e.x+rand(-60,60),y=e.y+rand(-50,50);if(G.zone==='world'&&Terrain.inMountain(x,y,30))continue;G.enemies.push(makeEnemy('h_drifter',x,y));}
  if(Math.random()<.22){const tg=G.p,a=Math.atan2(e.y-tg.y,e.x-tg.x),x=e.x+Math.cos(a)*90,y=e.y+Math.sin(a)*90;if(!(G.zone==='world'&&Terrain.inMountain(x,y,30)))G.enemies.push(makeEnemy('h_thornbow',x,y));}}};
