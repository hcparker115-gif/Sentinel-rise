/* ============================ delves, traps & warlords ============================
   DELVES: besides the four great dungeons, every map hides small delves (3 rooms), each with a theme:
     trap gauntlet · treasure vault · attribute shrine · ore mine · prison · monster nest — each pays out its own reward.
   TRAPS: spike plates, flame jets, poison gas and arrow slits. They telegraph before they fire, hurt by a share of max HP
     (so gear cannot shrug them off) and also hurt foes you lure across them.
   WARLORDS: elites, guardians, delve keepers and bosses resist stagger and stuns and use a telegraphed kit:
     a projectile fan, a ground-slam shockwave, a charge and a mortar barrage. */
const DKIND={trap:{n:'Trapped',i:'⚙️',d:'A gauntlet of traps guards a blueprint cache'},vault:{n:'Gilded',i:'💰',d:'A sealed treasure vault'},shrine:{n:'Hallowed',i:'✨',d:'A shrine that blesses your attributes for the run'},
 mine:{n:'Ore-veined',i:'⛏️',d:'Rich veins of ore and crystal'},prison:{n:'Shackled',i:'⛓️',d:'Prisoners wait to be freed'},nest:{n:'Teeming',i:'🕷️',d:'A monster nest — many foes, much experience'}};
const DKIND_K=Object.keys(DKIND);
const Threat={
 /* ---------- traps ---------- */
 genTraps(D,r){D.traps=[];const kind=D.entr.kind,small=D.entr.small;
  D.rooms.forEach((rm,i)=>{if(i===0)return;const n=kind==='trap'?3:small?(r()<.6?1:0):(r()<.5?1:0);
   for(let k=0;k<n;k++){const ty=['spike','flame','gas','arrow'][Math.floor(r()*4)],ph=r()*4;
    if(ty==='spike')D.traps.push({k:ty,room:i,x:rm.x+120+r()*(rm.w-360),y:rm.y+130+r()*(rm.h-260),w:130,h:96,ph});
    else if(ty==='flame')D.traps.push({k:ty,room:i,x:rm.x,y:rm.y+140+r()*(rm.h-260),w:rm.w,h:48,ph});
    else if(ty==='gas')D.traps.push({k:ty,room:i,x:rm.x+160+r()*(rm.w-320),y:rm.y+160+r()*(rm.h-300),r:105,ph});
    else D.traps.push({k:ty,room:i,x:r()<.5?rm.x+16:rm.x+rm.w-16,y:rm.y+150+r()*(rm.h-260),ph,cd:1+r()});}});},
 tPhase(t,P){return ((G.clk+t.ph)%P+P)%P;},
 inRect(t,x,y){return x>t.x&&x<t.x+t.w&&y>t.y&&y<t.y+t.h;},
 hurtAll(test,pct,hitKey,t){const p=G.p;
  if(G.role!=='strat'&&!p.down&&test(p.x,p.y)&&(!hitKey||t[hitKey]!==G.clkN(t))){if(hitKey)t[hitKey]=G.clkN(t);hurtPlayer(G.S.maxhp*pct*(1-.08*Research.lv('wayfind')),null);}
  if(!G.fol){for(const a of G.allies||[])if(!a.dead&&test(a.x,a.y)&&(!hitKey||a['_'+hitKey]!==G.clkN(t))){if(hitKey)a['_'+hitKey]=G.clkN(t);Squad.hurtObj(a,a.maxhp*pct*.8*(1-.08*Research.lv('wayfind')),null);}
   for(const e of G.enemies)if(!e.dead&&!e.dormant&&!e.def.boss&&test(e.x,e.y)&&(!hitKey||e['_'+hitKey]!==G.clkN(t))){if(hitKey)e['_'+hitKey]=G.clkN(t);hitEnemy(e,e.maxhp*pct*.6,0,0,true,true);}}},
 updateTraps(dt){const D=G.dg;if(!D||!D.traps)return;G.clkN=t=>Math.floor((G.clk+t.ph)/(t.k==='spike'?2.6:3.4));
  for(const t of D.traps){if(t.room!==G.curRoom&&!(G.allies||[]).some(a=>!a.dead))continue;
   if(t.k==='spike'){const ph=this.tPhase(t,2.6);t.st=ph<1.6?0:ph<2.1?1:2;if(t.st===2)this.hurtAll((x,y)=>this.inRect(t,x,y),.12,'hS',t);}
   else if(t.k==='flame'){const ph=this.tPhase(t,3.4);t.st=ph<2.2?0:ph<2.8?1:2;if(t.st===2){this.hurtAll((x,y)=>this.inRect(t,x,y),.15,'hF',t);if(Math.random()<.5)spark(t.x+Math.random()*t.w,t.y+t.h/2,'#ff9a3a',1,90);}}
   else if(t.k==='gas'){t.st=Math.sin((G.clk+t.ph)*1.1)>-.3?2:1;if(t.st===2){t.acc=(t.acc||0)+dt;if(t.acc>=.5){t.acc=0;this.hurtAll((x,y)=>Math.hypot(x-t.x,(y-t.y)*1.3)<t.r,.025,null,t);}}}
   else if(t.k==='arrow'&&!G.fol){t.cd-=dt;if(t.cd<=0){t.cd=1.7;const p=G.p;if(G.curRoom===t.room&&!p.down&&Math.hypot(p.x-t.x,p.y-t.y)<900){const a=Math.atan2(p.y-14-t.y,p.x-t.x),pr=PROJ.arrow;
     G.eshots.push({x:t.x,y:t.y,vx:Math.cos(a)*pr.sp*1.2,vy:Math.sin(a)*pr.sp*1.2,r:pr.r,dmg:G.S.maxhp*.07*(80+G.S.armor)/80,life:3,pj:'arrow',cls:'rng'});}}}}},
 drawTraps(c){const D=G.dg;if(!D||!D.traps)return;c.save();
  for(const t of D.traps){
   if(t.k==='spike'){c.fillStyle=t.st===2?'rgba(200,40,30,.35)':t.st===1?'rgba(255,90,40,.22)':'rgba(40,30,30,.35)';c.fillRect(t.x,t.y,t.w,t.h);c.strokeStyle=t.st?'#ff7a4a':'#5a4a40';c.lineWidth=2;c.strokeRect(t.x,t.y,t.w,t.h);
    c.fillStyle=t.st===2?'#d8d8e0':'#4a4448';for(let xx=t.x+12;xx<t.x+t.w;xx+=22)for(let yy=t.y+12;yy<t.y+t.h;yy+=22){const h=t.st===2?14:3;c.beginPath();c.moveTo(xx-5,yy+4);c.lineTo(xx,yy+4-h);c.lineTo(xx+5,yy+4);c.fill();}}
   else if(t.k==='flame'){if(t.st===1){c.fillStyle='rgba(255,120,40,.18)';c.fillRect(t.x,t.y,t.w,t.h);c.setLineDash([10,8]);c.strokeStyle='#ffaa5a';c.lineWidth=2;c.strokeRect(t.x,t.y,t.w,t.h);c.setLineDash([]);}
    else if(t.st===2){const g=c.createLinearGradient(0,t.y,0,t.y+t.h);g.addColorStop(0,'rgba(255,200,80,0)');g.addColorStop(.5,'rgba(255,120,30,.75)');g.addColorStop(1,'rgba(255,200,80,0)');c.fillStyle=g;c.fillRect(t.x,t.y-10,t.w,t.h+20);}
    for(const xx of [t.x+6,t.x+t.w-14]){c.fillStyle='#3a3230';c.fillRect(xx,t.y+t.h/2-10,8,20);}}
   else if(t.k==='gas'){const a=t.st===2?.34:.12;const g=c.createRadialGradient(t.x,t.y,4,t.x,t.y,t.r);g.addColorStop(0,`rgba(140,220,80,${a})`);g.addColorStop(1,'rgba(140,220,80,0)');c.fillStyle=g;c.beginPath();c.ellipse(t.x,t.y,t.r,t.r/1.3,0,0,TAU);c.fill();
    c.fillStyle='#3a4a30';c.beginPath();c.ellipse(t.x,t.y,14,7,0,0,TAU);c.fill();}
   else{c.fillStyle='#2a2420';c.fillRect(t.x-6,t.y-14,12,28);c.fillStyle='#ffcf8a';c.fillRect(t.x-2,t.y-3,4,6);}}
  c.restore();},
 /* ---------- delve rewards ---------- */
 reward(D){const e=D.entr,k=e.kind,z=G.campZone||0,C=G.carry;if(!k||G.role==='strat')return;
  if(k==='vault'){G.gold+=Math.round(350*(1+.5*z));G.chests.push({x:G.p.x+60,y:G.p.y+20,kind:'gold',n:3,min:3,boost:.9,dg:true});Gear.dropBP(1);banner('💰 The vault is open!',3);}
  else if(k==='shrine'){G.runAt=G.runAt||{};const pri=Gear.pri(),o=pick(ATTR_K.filter(a=>a!==pri));G.runAt[pri]=(G.runAt[pri]||0)+6;G.runAt[o]=(G.runAt[o]||0)+4;refreshStats();banner(`✨ Shrine blessing: +6 ${ATTR[pri].n}, +4 ${ATTR[o].n} for this run`,3.4);}
  else if(k==='mine'&&C){C.ore+=3+z;C.crystal+=2;banner(`⛏️ Ore and crystal haul — carry it to the base`,3);}
  else if(k==='prison'&&C){const pool=['footman','spearman','mage','ranger','champion'];for(let i=0;i<2;i++)C.vets.push(pick(pool));banner('⛓️ Prisoners freed — two veterans join you (extract to keep them)',3.4);}
  else if(k==='nest'){addXp(xpNeed(G.level)*1.2);G.gold+=Math.round(150*(1+.4*z));banner('🕷️ The nest is purged',3);}
  else if(k==='trap'){Gear.dropBP(.85);G.gold+=Math.round(200*(1+.4*z));banner('⚙️ The gauntlet is beaten',3);}},
 entrLabel(c,en){if((!en.kind&&!en.adv)||en.cleared)return;const K=en.adv?{i:'☠',n:'Sealed · extreme danger ·'}:DKIND[en.kind];c.save();c.font='bold 12px Georgia,serif';c.textAlign='center';c.fillStyle='rgba(0,0,0,.55)';const s=K.i+' '+K.n+' delve',w=c.measureText(s).width+12;c.fillRect(en.x-w/2,en.y-150,w,18);c.fillStyle='#ffe4b0';c.fillText(s,en.x,en.y-137);c.restore();},
 name(en){return (en.kind?DKIND[en.kind].n+' ':'')+DUNGEONS[en.type].name;},
 /* ---------- warlords ---------- */
 heavy(e){return !!(e.def.boss||e.def.elite||e.guard!==undefined||e.isDgBoss);},
 targets(){const o=[];if(G.role!=='strat'&&!G.p.down)o.push({x:G.p.x,y:G.p.y,hero:true});for(const a of G.allies||[])if(!a.dead)o.push({x:a.x,y:a.y,a});return o;},
 hitAt(x,y,R,d,src){const p=G.p;if(G.role!=='strat'&&!p.down&&Math.hypot(p.x-x,(p.y-y)*1.3)<R)hurtPlayer(d,src);for(const a of G.allies||[])if(!a.dead&&Math.hypot(a.x-x,(a.y-y)*1.3)<R)Squad.hurtObj(a,d,null,eCls(src.def));},
 updateKit(dt){if(G.fol)return;const D=G.zone==='dg'?G.dg:null;
  for(const e of G.enemies){if(e.dead||e.dormant||!this.heavy(e))continue;if(D&&e.room!==G.curRoom)continue;
   if(e.chg){const C=e.chg;C.t-=dt;const nx=e.x+C.vx*dt,ny=e.y+C.vy*dt;if(!D||dgWalk(D,nx,ny,e.r*.6,e.r*.4)){e.x=nx;e.y=ny;}else C.t=0;
    const p=G.p;if(!C.hp&&G.role!=='strat'&&!p.down&&Math.hypot(p.x-e.x,p.y-e.y)<e.r+28){C.hp=1;hurtPlayer(e.dmg*1.6,e);}
    for(const a of G.allies||[])if(!a.dead&&!C.hit.has(a)&&Math.hypot(a.x-e.x,a.y-e.y)<e.r+24){C.hit.add(a);Squad.hurtObj(a,e.dmg*1.6,null,eCls(e.def));a.x+=C.vx*.08;a.y+=C.vy*.08;}
    if(C.t<=0)e.chg=null;continue;}
   if(e.wkA){const A=e.wkA;A.t+=dt;e.slow=Math.max(e.slow||0,.15);e.slowAmt=.92;if(A.t<A.T)continue;e.wkA=null;
    if(A.k==='fan'){const pr=PROJ[e.def.proj]||PROJ.stone;for(let i=-3;i<=3;i++){const a=A.ang+i*.16;G.eshots.push({x:e.x,y:e.y-e.h*.5,vx:Math.cos(a)*pr.sp*1.15,vy:Math.sin(a)*pr.sp*1.15,r:pr.r+2,dmg:e.dmg*.6,life:3.2,pj:e.def.proj||'stone',cls:eCls(e.def)});}}
    else if(A.k==='ring'){this.hitAt(e.x,e.y,A.R,e.dmg*1.35,e);G.fx.push({k:'ring2',x:e.x,y:e.y,r:A.R,col:'#ff7a4a',t:.45,max:.45});G.shake=Math.max(G.shake,.2);spark(e.x,e.y,'#c8a070',18,200);}
    else if(A.k==='charge'){const sp=820;e.chg={vx:Math.cos(A.ang)*sp,vy:Math.sin(A.ang)*sp,t:A.L/sp,hit:new Set()};}
    else if(A.k==='mortar'){for(const q of A.pts){this.hitAt(q.x,q.y,92,e.dmg*1.15,e);G.fx.push({k:'ring2',x:q.x,y:q.y,r:92,col:'#ffb05a',t:.4,max:.4});spark(q.x,q.y,'#ffb05a',14,180);}}
    continue;}
   e.wkT=(e.wkT===undefined?2+Math.random()*2:e.wkT)-dt;if(e.wkT>0)continue;
   let tg=null,bd=700;for(const q of this.targets()){const d=Math.hypot(q.x-e.x,q.y-e.y);if(d<bd){bd=d;tg=q;}}if(!tg){e.wkT=1;continue;}
   const ang=Math.atan2(tg.y-e.y,tg.x-e.x),opts=bd<230?['ring','ring','charge']:['fan','fan','mortar','charge'];const k=pick(opts);
   e.wkT=(3.6+Math.random()*2.2)*(e.def.boss?.8:1);
   if(k==='fan')e.wkA={k,t:0,T:.7,ang};else if(k==='ring')e.wkA={k,t:0,T:.95,R:240};else if(k==='charge')e.wkA={k,t:0,T:.75,ang,L:Math.min(460,bd+120)};
   else{const pts=this.targets().filter(q=>Math.hypot(q.x-e.x,q.y-e.y)<800).slice(0,3).map(q=>({x:q.x,y:q.y}));e.wkA={k,t:0,T:1.15,pts};}if(e.wkA&&typeof Lag!=='undefined')e.wkA.T*=Lag.mul();}},
 drawKit(c){c.save();for(const e of G.enemies){const A=e.wkA;if(!A||e.dead)continue;const f=Math.min(1,A.t/A.T);c.globalAlpha=.25+.35*f;c.strokeStyle='#ff5a3a';c.fillStyle='rgba(255,70,40,.3)';c.lineWidth=2.5;
   if(A.k==='fan'){c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,440,A.ang-.52,A.ang+.52);c.closePath();c.fill();c.stroke();}
   else if(A.k==='ring'){c.beginPath();c.ellipse(e.x,e.y,A.R,A.R/1.3,0,0,TAU);c.stroke();c.beginPath();c.ellipse(e.x,e.y,A.R*f,A.R*f/1.3,0,0,TAU);c.fill();}
   else if(A.k==='charge'){c.translate(e.x,e.y);c.rotate(A.ang);c.fillRect(0,-30,A.L,60);c.strokeRect(0,-30,A.L,60);c.setTransform(c.getTransform());c.rotate(-A.ang);c.translate(-e.x,-e.y);}
   else for(const q of A.pts){c.beginPath();c.ellipse(q.x,q.y,92,70,0,0,TAU);c.stroke();c.beginPath();c.ellipse(q.x,q.y,92*f,70*f,0,0,TAU);c.fill();}}
  c.restore();},
 drawGround(c){if(G.zone==='dg')this.drawTraps(c);this.drawKit(c);},
 update(dt){if(G.zone==='dg')this.updateTraps(dt);this.updateKit(dt);}};
