/* ============================ Hollow Trials, ability shards, shard fusions & Heartforged armour ============================
   TRIALS   — optional difficulty boosts picked on the war map before a deploy. Each adds heat and rewards.
              All four together (heat 8) is the hardest way to fight.
   SHARDS   — six kinds (fire, storm, frost, blade, arrow, aegis). A won mission may drop one: the chance rises with heat.
              Lesser shards drop at any heat; heat 5+ drops Greater shards; heat 8 rolls twice.
   FUSION   — two shards of different kinds fuse in the Shard Forge into one of 15 new abilities (one per pair).
              Two Lesser shards make a slightly weaker version; two Greater shards make the full one. Both level to 6 and unlock the same upgrades.
   ARMOUR   — Heartforged armour returns as a persistent drop, but only from heat 8 victories (30% of the time). */
const TRIALS={
 moon:{n:'Blood Moon',i:'🌑',heat:3,d:'Hollow health ×1.6, damage ×1.3',r:'+80% gold and champion XP'},
 frenzy:{n:'Hollow Frenzy',i:'🩸',heat:2,d:'50% more foes, hitting 20% harder but 15% frailer',r:'+50% XP and salvage'},
 dread:{n:'Dread Clock',i:'⏳',heat:2,d:'The run begins 2½ minutes in',r:'+40% gold'},
 tide:{n:'High Tide',i:'🌊',heat:1,d:'The Hollow Tide fights at full strength',r:'+60% war supplies · a win drains the tide'}};
const TRIAL_K=Object.keys(TRIALS),HEAT_MAX=8,ARMOR_P=.3;
const heatOf=l=>(l||[]).reduce((a,k)=>a+TRIALS[k].heat,0);
function trialsSel(){const c=ensureCamp();c.mods=c.mods||{};return TRIAL_K.filter(k=>c.mods[k]);}
function runTrials(){return G&&G.trials?G.trials:[];}
const hasTrial=k=>runTrials().includes(k);
function shardChance(h){return Math.min(.95,.3+.08*h+DF().shard);}
function trialRewards(h,l){l=l||[];const r=DF().rew;return {gold:r*(1+(l.includes('moon')?.8:0)+(l.includes('dread')?.4:0)),xp:r*(1+(l.includes('moon')?.8:0)+(l.includes('frenzy')?.5:0)),sup:r*(1+(l.includes('tide')?.6:0)+(l.includes('frenzy')?.5:0))};}

const SHARDS={fire:{n:'Fire',i:'🔥',col:'#ff8a3a'},storm:{n:'Storm',i:'⚡',col:'#9fd0ff'},frost:{n:'Frost',i:'❄️',col:'#bff2ff'},
 blade:{n:'Blade',i:'🗡️',col:'#e8eef8'},arrow:{n:'Arrow',i:'🏹',col:'#e2c98a'},aegis:{n:'Aegis',i:'🛡️',col:'#ffd98a'}};
const SHARD_K=Object.keys(SHARDS);
const EL={fire:{col:'#ff8a3a',glow:'rgba(255,120,40,'},storm:{col:'#bfe4ff',glow:'rgba(140,200,255,'},frost:{col:'#c8f4ff',glow:'rgba(150,230,255,'}};
const ELN={fire:'Ember',storm:'Storm',frost:'Rime'};
/* one new ability for every pair of shard kinds */
const RECIPE={'fire+storm':'plasma','fire+frost':'steam','frost+storm':'hail','arrow+blade':'phantom','aegis+blade':'riposte','aegis+arrow':'turret',
 'blade+fire':'gl_fire','blade+storm':'gl_storm','blade+frost':'gl_frost','arrow+fire':'sk_fire','arrow+storm':'sk_storm','arrow+frost':'sk_frost',
 'aegis+fire':'bw_fire','aegis+storm':'bw_storm','aegis+frost':'bw_frost'};
const recipeKey=(a,b)=>[a,b].sort().join('+');
Object.assign(WEAPONS,{
 plasma:{crafted:1,name:'Plasma Orb',icon:'🟣',dmg:11,cd:2.4,desc:'A slow orb of plasma drifts toward your foes, arcing to everything near it and setting it alight.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{2:'Arcs to more foes.',4:'Two orbs.',6:'Orbs burst when they fade.'}},
 steam:{crafted:1,name:'Steam Geyser',icon:'♨️',dmg:22,cd:3.2,desc:'The ground under a pack of foes erupts in scalding steam that lingers, burning and slowing.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{3:'Wider eruption.',5:'Two geysers.',6:'The cloud lingers longer.'}},
 hail:{crafted:1,name:'Hailstorm',icon:'🌨️',dmg:10,cd:.5,desc:'A storm cloud follows you, pelting nearby foes with hail that chills them.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{2:'Faster hail.',4:'Lightning strikes the toughest foe.',6:'Bigger hailstones.'}},
 phantom:{crafted:1,name:'Phantom Blade',icon:'🗡️',dmg:16,cd:.1,desc:'A floating sword follows you and darts out to run through nearby foes.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{3:'A second blade.',5:'Blades strike faster.',6:'A third blade.'}},
 riposte:{crafted:1,name:'Riposte Ward',icon:'⚔️',dmg:24,cd:.2,desc:'When you are struck, spectral blades lash out all around you and you take less damage for a moment.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{2:'Ready sooner.',4:'Wider ring.',6:'Two rings.'}},
 turret:{crafted:1,name:'Warden Turret',icon:'🗼',dmg:9,cd:7,desc:'Raise a hovering ward that looses arrows at nearby foes for a few seconds.',lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{2:'Lasts longer.',4:'Two arrows per volley.',6:'A second turret.'}}});
for(const e of ['fire','storm','frost']){
 WEAPONS['gl_'+e]={crafted:1,name:ELN[e]+' Glaive',icon:e==='fire'?'🔶':e==='storm'?'💠':'🔷',dmg:14,cd:1.8,desc:`A thrown glaive ricochets from foe to foe, ${e==='fire'?'setting each one alight':e==='storm'?'shocking and stunning them':'chilling each one'}.`,lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{2:'+1 bounce.',4:'+1 bounce.',6:'Two glaives.'}};
 WEAPONS['sk_'+e]={crafted:1,name:ELN[e]+' Seeker',icon:e==='fire'?'🎯':e==='storm'?'🌩️':'🧊',dmg:20,cd:1.6,desc:`A homing arrow that bursts on impact — ${e==='fire'?'a blast of fire that scorches the ground':e==='storm'?'lightning forks to nearby foes':'ice shards burst outward and slow'}.`,lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{3:'Bigger burst.',5:'Two seekers.',6:'Burst effect doubles.'}};
 WEAPONS['bw_'+e]={crafted:1,name:ELN[e]+' Bulwark',icon:e==='fire'?'🟧':e==='storm'?'🟦':'⬜',dmg:9,cd:.3,desc:`A curved ${e==='fire'?'wall of flame':e==='storm'?'storm barrier':'ice shield'} turns to face your foes, blocking their shots and ${e==='fire'?'burning':e==='storm'?'shocking':'freezing'} whatever it touches.`,lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes:{3:'Wider shield.',4:'A second shield behind you.',6:'Stronger effect.'}};}
const craftMax=w=>w.q==='l'?3:6;

/* ---------------- in-run behaviour ---------------- */
const Relic={
 S(w){const s=wstat(w);s.g=w.q!=='l';if(!s.g)s.dmg*=.8;return s;},
 add(o){G.rl=G.rl||[];G.rl.push(o);return o;},
 has(id){return G&&G.weapons&&G.weapons.find(w=>w.id===id);},
 elem(e,el,dmg,s){if(el==='fire')applyStatus(e,'b',Math.max(2,Math.round(dmg*.35)));else if(el==='frost')applyStatus(e,'c',s&&s.g?45:30);else if(el==='storm'&&Math.random()<(s&&s.g?.3:.18))applyStatus(e,'s',55);},
 zap(x1,y1,x2,y2,col){G.fx.push({k:'rlzap',x1,y1,x2,y2,col,t:.14,max:.14});},
 /* runs before the normal fx update every frame */
 update(dt){if(!G||!G.rl||!G.rl.length)return;const p=G.p;
  for(const o of G.rl){o.life-=dt;
   if(o.k==='plasma'){o.x+=o.vx*dt;o.y+=o.vy*dt;const t=nearest(o.x,o.y,420);if(t){const a=Math.atan2(t.y-o.y,t.x-o.x);o.vx+=(Math.cos(a)*140-o.vx)*dt*1.5;o.vy+=(Math.sin(a)*140-o.vy)*dt*1.5;}
    o.zt-=dt;if(o.zt<=0){o.zt=.28;const hit=new Set();for(let i=0;i<o.n;i++){const e=nearest(o.x,o.y,115*AREA(),hit);if(!e)break;hit.add(e);hitEnemy(e,o.dmg,0,0,true,true);this.elem(e,'fire',o.dmg);this.zap(o.x,o.y-18,e.x,e.y-e.h*.5,'#d79aff');}}
    if(o.life<=0&&o.burst){aoeHit(o.x,o.y,90,o.dmg*2.5,{kb:1.5});spark(o.x,o.y-18,'#d79aff',16,220);}}
   else if(o.k==='cloud'){o.tt-=dt;if(o.tt<=0){o.tt=.5;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<o.r+e.r){hitEnemy(e,o.dmg,0,0,true,true);applyStatus(e,'c',35);applyStatus(e,'b',Math.max(2,Math.round(o.dmg*.3)));}}}}
   else if(o.k==='geyser'){if(!o.boom&&o.life<=o.L-.5){o.boom=true;aoeHit(o.x,o.y,o.r,o.dmg,{kb:2,raw:1});spark(o.x,o.y-20,'#eef6ff',18,260);G.shake=Math.max(G.shake,.12);
     this.add({k:'cloud',x:o.x,y:o.y,r:o.r*1.1,dmg:o.dmg*.3,tt:.3,life:o.cl,L:o.cl});}}
   else if(o.k==='blade'){const w=this.has('phantom');if(!w){o.life=0;continue;}const s=this.S(w);o.life=1;
    const home={x:p.x-p.face*(26+o.i*16),y:p.y-62-o.i*12};
    if(o.st==='idle'){o.x+=(home.x-o.x)*Math.min(1,dt*8);o.y+=(home.y-o.y)*Math.min(1,dt*8);o.cd-=dt;o.a+=((-Math.PI/2)-o.a)*dt*6;
     if(o.cd<=0){const t=nearest(p.x,p.y-20,270,G.rlTaken);if(t){o.st='go';o.tg=t;o.hit=new Set();G.rlTaken=G.rlTaken||new Set();G.rlTaken.add(t);}}}
    else{const t=o.tg,tx=o.st==='go'&&t&&!t.dead?t.x:home.x,ty=o.st==='go'&&t&&!t.dead?t.y-t.h*.5:home.y,dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy)||1,sp=o.st==='go'?900:700;
     o.a=Math.atan2(dy,dx);o.x+=dx/d*Math.min(d,sp*dt);o.y+=dy/d*Math.min(d,sp*dt);
     for(const e of G.enemies){if(e.dead||e.dormant||o.hit.has(e))continue;if(Math.hypot(e.x-o.x,e.y-e.h*.5-o.y)<e.r+18){o.hit.add(e);hitEnemy(e,s.dmg,dx/d*60,dy/d*60);}}
     if(o.st==='go'&&(d<12||!t||t.dead)){o.st='back';if(t&&G.rlTaken)G.rlTaken.delete(t);}else if(o.st==='back'&&d<14){o.st='idle';o.cd=s.lvl>=5?.45:.75;}}}
   else if(o.k==='turret'){o.ft-=dt;if(o.ft<=0){o.ft=o.rate;const t=nearest(o.x,o.y-40,400);if(t){const a0=Math.atan2(t.y-t.h*.45-(o.y-46),t.x-o.x);for(let i=0;i<o.n;i++){const a=a0+(i-(o.n-1)/2)*.12;G.shots.push({k:'arrow',x:o.x,y:o.y-46,vx:Math.cos(a)*620,vy:Math.sin(a)*620,dmg:o.dmg,r:7,life:.9,pierce:0,hit:new Set(),ang:a});}}}}
   else if(o.k==='glaive'){const t=o.tg;if(!t||t.dead){o.tg=nearest(o.x,o.y,240,o.hit);if(!o.tg){o.life=Math.min(o.life,.15);}}
    if(o.tg){const dx=o.tg.x-o.x,dy=o.tg.y-o.tg.h*.5-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*Math.min(d,620*dt);o.y+=dy/d*Math.min(d,620*dt);o.spin+=dt*18;
     if(d<o.tg.r+12){const e=o.tg;o.hit.add(e);hitEnemy(e,o.dmg,dx/d*50,dy/d*50);this.elem(e,o.el,o.dmg,o.s);
      if(o.el==='storm'&&o.s.g){const e2=nearest(e.x,e.y,160,o.hit);if(e2){hitEnemy(e2,o.dmg*.5,0,0,true,true);this.zap(e.x,e.y-e.h*.5,e2.x,e2.y-e2.h*.5,'#bfe4ff');}}
      o.b--;o.tg=o.b>0?nearest(e.x,e.y,240,o.hit):null;if(!o.tg)o.life=0;}}}
   else if(o.k==='seek'){const t=o.tg&&!o.tg.dead?o.tg:(o.tg=nearest(o.x,o.y,420));if(t){const a=Math.atan2(t.y-t.h*.45-o.y,t.x-o.x),cur=Math.atan2(o.vy,o.vx);let da=((a-cur+Math.PI)%TAU+TAU)%TAU-Math.PI;const na=cur+clamp(da,-7*dt,7*dt);o.vx=Math.cos(na)*520;o.vy=Math.sin(na)*520;}
    o.x+=o.vx*dt;o.y+=o.vy*dt;
    for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-o.x,e.y-e.h*.45-o.y)<e.r+8){this.burst(o,e);o.life=0;break;}}}
   else if(o.k==='bw'){const w=this.has('bw_'+o.el);if(!w){o.life=0;continue;}o.life=1;const s=this.S(w),t=nearest(p.x,p.y-20,360),ta=t?Math.atan2(t.y-(p.y-20),t.x-p.x):(p.face>0?0:Math.PI);
    let da=((ta+o.off-o.a+Math.PI)%TAU+TAU)%TAU-Math.PI;o.a+=clamp(da,-5*dt,5*dt);o.w=(s.lvl>=3?1.9:1.4)*(s.g?1:.75);
    for(const sh of G.eshots){const dx=sh.x-p.x,dy=sh.y-(p.y-20),d=Math.hypot(dx,dy);if(d<44||d>82)continue;let d2=((Math.atan2(dy,dx)-o.a+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(d2)<o.w/2){sh.life=0;spark(sh.x,sh.y,EL[o.el].col,4,90);}}}
  }
  G.rl=G.rl.filter(o=>o.life>0);},
 burst(o,e){const s=o.s,R=(s.lvl>=3?78:62)*(s.g?1:.8)*AREA(),mul=s.lvl>=6?2:1;aoeHit(e.x,e.y,R,o.dmg,{kb:1.6,raw:1});spark(e.x,e.y-20,EL[o.el].col,14,200);
  if(!s.g)return;
  if(o.el==='fire'){for(const q of G.enemies)if(!q.dead&&Math.hypot(q.x-e.x,q.y-e.y)<R+q.r)applyStatus(q,'b',Math.max(3,Math.round(o.dmg*.4*mul)));G.floor.push({k:'scorch',x:e.x,y:e.y,r:R*.8,t:3,max:3});}
  else if(o.el==='storm'){const hit=new Set([e]);for(let i=0;i<3*mul;i++){const q=nearest(e.x,e.y,200,hit);if(!q)break;hit.add(q);hitEnemy(q,o.dmg*.6,0,0,true,true);applyStatus(q,'s',40);this.zap(e.x,e.y-e.h*.5,q.x,q.y-q.h*.5,'#bfe4ff');}}
  else{for(let i=0;i<6*mul;i++){const a=i/(6*mul)*TAU;G.shots.push({k:'knife',x:e.x,y:e.y-e.h*.45,vx:Math.cos(a)*420,vy:Math.sin(a)*420,dmg:o.dmg*.4,r:7,life:.5,pierce:1,hit:new Set([e]),ang:a,spin:0});}for(const q of G.enemies)if(!q.dead&&Math.hypot(q.x-e.x,q.y-e.y)<R*1.4+q.r)applyStatus(q,'c',45);}},
 /* Riposte: called from hurtPlayer before the hit lands */
 onHit(){const w=this.has('riposte');if(!w)return 1;const s=this.S(w),p=G.p;let m=1;if((G.rlDr||0)>G.clk&&s.g)m=.75;
  if((G.rlRip||0)<=G.clk){G.rlRip=G.clk+Math.max(1.6,3-.2*s.lvl)*(s.g?1:1.2);const R=(s.lvl>=4?135:105)*(s.g?1:.85)*AREA(),rings=s.lvl>=6?2:1;
   for(let k=0;k<rings;k++)G.timers.push({t:k*.25,fn:()=>{aoeHit(p.x,p.y-10,R,s.dmg*1.5,{kb:2.4,raw:1});G.fx.push({k:'spinfx',x:p.x,y:p.y-10,r:R,t:.25,max:.25,a0:Math.random()*TAU});}});
   if(s.g)G.rlDr=G.clk+1.5;}
  return m;},
 draw(c){if(!G||!G.rl)return;const p=G.p,T=G.clk;
  for(const o of G.rl){c.save();
   if(o.k==='plasma'){const r=16+Math.sin(T*12)*2,g=c.createRadialGradient(o.x,o.y-18,2,o.x,o.y-18,r*2.4);g.addColorStop(0,'rgba(255,240,255,.95)');g.addColorStop(.3,'rgba(210,130,255,.8)');g.addColorStop(1,'rgba(150,60,255,0)');c.fillStyle=g;c.beginPath();c.arc(o.x,o.y-18,r*2.4,0,TAU);c.fill();}
   else if(o.k==='cloud'){const a=Math.min(1,o.life/.6)*.5;for(let i=0;i<5;i++){const q=i*1.3+T*.6,x=o.x+Math.cos(q)*o.r*.45,y=o.y-10+Math.sin(q)*o.r*.25;const g=c.createRadialGradient(x,y,4,x,y,o.r*.6);g.addColorStop(0,`rgba(240,248,255,${a})`);g.addColorStop(1,'rgba(240,248,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,o.r*.6,0,TAU);c.fill();}}
   else if(o.k==='geyser'&&!o.boom){c.strokeStyle='rgba(255,255,255,.7)';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,o.r,o.r*.6,0,0,TAU);c.stroke();}
   else if(o.k==='hailc'){const g=c.createRadialGradient(p.x,p.y-150,10,p.x,p.y-150,90);g.addColorStop(0,'rgba(90,110,140,.55)');g.addColorStop(1,'rgba(90,110,140,0)');c.fillStyle=g;c.beginPath();c.ellipse(p.x,p.y-150,95,34,0,0,TAU);c.fill();}
   else if(o.k==='blade'){c.translate(o.x,o.y);c.rotate(o.a);c.shadowColor='#9fd0ff';c.shadowBlur=14;c.fillStyle='rgba(225,240,255,.92)';c.beginPath();c.moveTo(30,0);c.lineTo(-6,-4);c.lineTo(-6,4);c.closePath();c.fill();c.fillStyle='#e2c170';c.fillRect(-10,-7,4,14);c.fillRect(-18,-2,8,4);}
   else if(o.k==='turret'){const fl=Math.sin(T*3)*3;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(o.x,o.y,16,6,0,0,TAU);c.fill();c.fillStyle='#5a6a80';c.fillRect(o.x-4,o.y-40+fl,8,32);c.fillStyle='#e2c170';c.beginPath();c.moveTo(o.x,o.y-62+fl);c.lineTo(o.x+11,o.y-44+fl);c.lineTo(o.x,o.y-38+fl);c.lineTo(o.x-11,o.y-44+fl);c.closePath();c.fill();c.fillStyle='rgba(160,220,255,.8)';c.beginPath();c.arc(o.x,o.y-47+fl,4,0,TAU);c.fill();}
   else if(o.k==='glaive'){c.translate(o.x,o.y);c.rotate(o.spin);c.shadowColor=EL[o.el].col;c.shadowBlur=12;c.fillStyle=EL[o.el].col;for(let i=0;i<3;i++){c.rotate(TAU/3);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-4,20,6);c.lineTo(4,4);c.closePath();c.fill();}}
   else if(o.k==='seek'){const a=Math.atan2(o.vy,o.vx);c.translate(o.x,o.y);c.rotate(a);c.shadowColor=EL[o.el].col;c.shadowBlur=12;c.fillStyle=EL[o.el].col;c.beginPath();c.moveTo(14,0);c.lineTo(-10,-4);c.lineTo(-10,4);c.closePath();c.fill();}
   else if(o.k==='bw'){const E=EL[o.el];c.lineCap='round';c.strokeStyle=E.glow+'.35)';c.lineWidth=16;c.beginPath();c.ellipse(p.x,p.y-20,64,46,0,o.a-o.w/2,o.a+o.w/2);c.stroke();c.strokeStyle=E.col;c.lineWidth=4;c.stroke();}
   c.restore();}},
 drawFx(c,f,a){if(f.k!=='rlzap')return false;c.save();c.globalAlpha=a;c.strokeStyle=f.col;c.lineWidth=2.2;c.shadowColor=f.col;c.shadowBlur=8;c.beginPath();c.moveTo(f.x1,f.y1);
  for(let i=1;i<5;i++){const t=i/5;c.lineTo(f.x1+(f.x2-f.x1)*t+rand(-7,7),f.y1+(f.y2-f.y1)*t+rand(-7,7));}c.lineTo(f.x2,f.y2);c.stroke();c.restore();return true;}};
Object.assign(FIRE,{
 plasma(w){const s=Relic.S(w),p=G.p;if(!nearest(p.x,p.y,460))return false;const n=s.lvl>=4?2:1;
  for(let i=0;i<n;i++)Relic.add({k:'plasma',x:p.x+(i?30:0),y:p.y-6,vx:0,vy:0,life:3.4,zt:.1,dmg:s.dmg*.5,n:(s.g?3:2)+Math.floor(s.lvl/2),burst:s.lvl>=6});return true;},
 steam(w){const s=Relic.S(w),p=G.p,t=nearest(p.x,p.y,440);if(!t)return false;const n=s.lvl>=5?2:1,used=new Set();let tg=t;
  for(let i=0;i<n&&tg;i++){used.add(tg);Relic.add({k:'geyser',x:tg.x,y:tg.y,r:(78+6*s.lvl)*(s.lvl>=3?1.15:1)*AREA(),dmg:s.dmg,life:.55,L:.55,cl:(s.lvl>=6?4.5:3)*(s.g?1:.7)});tg=nearest(p.x,p.y,440,used);}return true;},
 hail(w){const s=Relic.S(w),p=G.p;if(!G.rl||!G.rl.some(o=>o.k==='hailc'))Relic.add({k:'hailc',life:1e9});
  const t=nearest(p.x,p.y,280);if(!t)return false;const R=(s.lvl>=6?46:34)*AREA();const x=t.x+rand(-14,14),y=t.y+rand(-10,10);
  for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-x,(e.y-y)*1.3)<R+e.r){hitEnemy(e,s.dmg*.7,0,0,true,true);applyStatus(e,'c',30);}}
  spark(x,y-10,'#e8f8ff',6,120);if(s.lvl>=2)w.t=0;
  if(s.lvl>=4){G.hailN=(G.hailN||0)+1;if(G.hailN%6===0){let b=null;for(const e of G.enemies)if(!e.dead&&!e.dormant&&Math.hypot(e.x-p.x,e.y-p.y)<300&&(!b||e.hp>b.hp))b=e;if(b){hitEnemy(b,s.dmg*2.2,0,0);applyStatus(b,'s',60);Relic.zap(b.x,b.y-170,b.x,b.y-b.h*.5,'#bfe4ff');}}}
  return true;},
 phantom(w){const s=Relic.S(w),n=s.lvl>=6?3:s.lvl>=3?2:1,have=(G.rl||[]).filter(o=>o.k==='blade').length;
  for(let i=have;i<n;i++)Relic.add({k:'blade',i,x:G.p.x,y:G.p.y-60,a:-Math.PI/2,st:'idle',cd:.3+i*.25,life:1});return false;},
 riposte(){return false;},
 turret(w){const s=Relic.S(w),p=G.p;if(!nearest(p.x,p.y,420))return false;const n=s.lvl>=6?2:1;
  for(let i=0;i<n;i++)Relic.add({k:'turret',x:p.x+(i?60:-20),y:p.y+(i?10:0),ft:.2,rate:s.g?.38:.55,n:s.lvl>=4?2:1,dmg:s.dmg,life:(s.lvl>=2?8:6.5)*(s.g?1:.8)});return true;}});
for(const e of ['fire','storm','frost']){
 FIRE['gl_'+e]=function(w){const s=Relic.S(w),p=G.p,t=nearest(p.x,p.y-12,380);if(!t)return false;const n=s.lvl>=6?2:1;
  for(let i=0;i<n;i++)Relic.add({k:'glaive',el:e,s,x:p.x,y:p.y-20,tg:i?nearest(p.x,p.y,380,new Set([t]))||t:t,hit:new Set(),b:(s.g?4:3)+Math.floor(s.lvl/2),dmg:s.dmg,spin:0,life:4});return true;};
 FIRE['sk_'+e]=function(w){const s=Relic.S(w),p=G.p,t=nearest(p.x,p.y-12,440);if(!t)return false;const n=s.lvl>=5?2:1;
  for(let i=0;i<n;i++){const a=Math.atan2(t.y-p.y,t.x-p.x)+(i?.5:-.2);Relic.add({k:'seek',el:e,s,x:p.x,y:p.y-22,vx:Math.cos(a)*520,vy:Math.sin(a)*520,tg:t,dmg:s.dmg,life:2.2});}return true;};
 FIRE['bw_'+e]=function(w){const s=Relic.S(w),p=G.p,arcs=s.lvl>=4?2:1,have=(G.rl||[]).filter(o=>o.k==='bw'&&o.el===e).length;
  for(let i=have;i<arcs;i++)Relic.add({k:'bw',el:e,a:i?Math.PI:0,off:i?Math.PI:0,w:1.4,life:1});
  let any=false;for(const o of G.rl)if(o.k==='bw'&&o.el===e){for(const q of G.enemies){if(q.dead||q.dormant)continue;const dx=q.x-p.x,dy=(q.y-q.h*.4)-(p.y-20),d=Math.hypot(dx,dy);if(d>82+q.r||d<20)continue;let d2=((Math.atan2(dy,dx)-o.a+Math.PI)%TAU+TAU)%TAU-Math.PI;if(Math.abs(d2)<o.w/2+.2){hitEnemy(q,s.dmg*(s.lvl>=6?1.4:1),dx/d*90,dy/d*90,true,true);Relic.elem(q,e,s.dmg,s);any=true;}}}
  return any;};}

/* ---------------- the campaign side: drops, the forge and armour ---------------- */
const HF_SLOTS=['helm','chest','legs','boots'],HF_N={helm:'Helm',chest:'Cuirass',legs:'Greaves',boots:'Sabatons'};
const HF_FX=['ward','vamp','thorns','deflect','burn','chill','shock','regen'];
const Shards={
 st(){save.rel=save.rel||{};const r=save.rel;r.sh=r.sh||{};for(const k of SHARD_K)r.sh[k]=r.sh[k]||[0,0];r.ab=r.ab||{};r.eq=r.eq||[];r.arm=r.arm||{};r.stash=r.stash||[];r.nid=r.nid||1;return r;},
 slots(){return campTier()>=3?2:1;},
 /* called once a mission is won */
 roll(heat,zone){const r=this.st(),out={sh:[],arm:null};const n=heat>=HEAT_MAX?2:1,g=heat>=DF().greater;
  for(let i=0;i<n;i++)if(Math.random()<shardChance(heat)){const k=SHARD_K[Math.floor(Math.random()*SHARD_K.length)];r.sh[k][g?1:0]++;out.sh.push([k,g]);}
  if(heat>=HEAT_MAX&&Math.random()<DF().armor){const it=this.makeArmor(zone);r.stash.push(it);out.arm=it;}
  writeSave();return out;},
 makeArmor(z){const r=this.st(),slot=HF_SLOTS[Math.floor(Math.random()*4)],fx=HF_FX[Math.floor(Math.random()*HF_FX.length)],q=1+.25*z;
  const base={helm:[1.2,18],chest:[2.2,30],legs:[1.6,22],boots:[1,14]}[slot];
  return {id:r.nid++,slot,z,name:`Heartforged ${HF_N[slot]}`,zn:ZONES[z].name,armor:Math.round(base[0]*q*10)/10,hp:Math.round(base[1]*q),fx,fp:Math.round((.8+.15*z)*100)/100};},
 /* stats from worn Heartforged armour, added in calcStats */
 apply(S){const r=save.rel;if(!r||!r.arm)return;for(const s of HF_SLOTS){const it=r.arm[s];if(!it)continue;S.armor+=it.armor;S.maxhp+=it.hp;if(it.fx==='regen')S.regen+=1.5*it.fp;else S.efx[it.fx]=(S.efx[it.fx]||0)+it.fp;}},
 canFuse(a,b){const r=this.st();if(!a||!b||a.k===b.k)return false;return r.sh[a.k][a.g?1:0]>0&&r.sh[b.k][b.g?1:0]>0;},
 fuse(a,b){const r=this.st();if(!this.canFuse(a,b))return null;const id=RECIPE[recipeKey(a.k,b.k)],q=a.g&&b.g?'g':'l',cost=q==='g'?300:80;
  if(r.ab[id]==='g'||(r.ab[id]==='l'&&q==='l'))return {id,known:true};if(save.gold<cost)return {id,poor:true,cost};
  save.gold-=cost;r.sh[a.k][a.g?1:0]--;r.sh[b.k][b.g?1:0]--;const up=r.ab[id]==='l';r.ab[id]=q;if(!r.eq.includes(id)&&r.eq.length<this.slots())r.eq.push(id);writeSave();return {id,q,up};},
 /* crafted abilities join the hero at the start of a run */
 equipRun(){const r=this.st();for(const id of r.eq.slice(0,this.slots()))if(WEAPONS[id]&&r.ab[id]&&!G.weapons.some(w=>w.id===id))G.weapons.push({id,lvl:1,t:.6,a:0,craft:true,q:r.ab[id]});},
 summary(o){if(!o)return '';const L=[],grp={};for(const [k,g,m] of o.sh){const key=k+'|'+(g?1:0)+'|'+(m?1:0);grp[key]=(grp[key]||0)+1;}
  for(const key in grp){const [k,g,m]=key.split('|'),n=grp[key];L.push(`${SHARDS[k].i} ${g==='1'?'<b style="color:#ffd98a">Greater</b>':'Lesser'} ${SHARDS[k].n} shard${n>1?' ×'+n:''}${m==='1'?' <span style="color:#c9a0ff">(memory-glass, cooled)</span>':''}`);}
  if(o.scrap)L.push(`⛓️ +${o.scrap} iron from ${o.scrapN||o.scrap} Hollow scrap`);if(o.arm)L.push(`<b style="color:#ffd98a">🛡️ ${o.arm.name}</b> (${o.arm.zn}) — Heartforged armour!`);
  return L.length?`<div class="note" style="color:#c9d6e8">Spoils: ${L.join(' · ')}</div>`:'';}};

/* hooks into the run: entity updates, drawing, the riposte, the armour, crafted abilities in the level-up pool */
{const _uf=updateFx;updateFx=function(dt){Relic.update(dt);_uf(dt);};
 const _hp=hurtPlayer;hurtPlayer=function(d,src){if(G&&G.weapons&&G.state==='play'&&!G.p.down&&(G.p.inv||0)<=0&&G.role!=='strat')d*=Relic.onHit();return _hp(d,src);};
 const _cs=calcStats;calcStats=function(){const S=_cs();Shards.apply(S);return S;};}
