/* ============================ render setup ============================ */
const cv=$('#c'),ctx=cv.getContext('2d');
let W=innerWidth,H=innerHeight,DPR=1,Z=1,vig=null,lightC=null,lightX=null;
/* Low-spec graphics (Settings): enemies drawn as still images, fewer particles and glows, no mood layers, 0.8x resolution */
const LowFx={on:()=>!!(typeof save!=='undefined'&&save&&save.lowfx)};
function resize(){
 W=innerWidth;H=innerHeight;DPR=LowFx.on()?.8:Math.min(2,window.devicePixelRatio||1); // low-spec draws 0.8x the pixels and lets the browser scale up
 cv.width=Math.floor(W*DPR);cv.height=Math.floor(H*DPR);
 Z=clamp(Math.min(W,H)/700,.72,1.3);
 vig=document.createElement('canvas');vig.width=W;vig.height=H;
 const v=vig.getContext('2d'),g=v.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.hypot(W,H)*.62);
 g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,4,2,.6)');v.fillStyle=g;v.fillRect(0,0,W,H);
 lightC=document.createElement('canvas');lightC.width=Math.ceil(W/2);lightC.height=Math.ceil(H/2);lightX=lightC.getContext('2d'); // half resolution: the darkness is soft, and it is a full-screen pass
}
addEventListener('resize',resize);resize();
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c;}

/* ============================ input ============================ */
const keys={};
addEventListener('keydown',e=>{
 // in a run, Tab is a game key and keyboard focus must never land on an overlay button (Space would press it)
 if(G&&G.state!=='ended'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){if(e.key==='Tab')e.preventDefault();const ae=document.activeElement;if(ae&&ae.tagName==='BUTTON'&&(e.key===' '||e.key==='Enter')&&ae.id!=='resume'){e.preventDefault();ae.blur();}}
 keys[e.key.toLowerCase()]=true;
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase()))e.preventDefault();
 if(G&&G.state==='levelup'&&['1','2','3','4'].includes(e.key))chooseOption(+e.key-1);
 if(G&&G.smithOpen&&(e.key==='Escape'||e.key==='e'||e.key==='E')){Gear.close();return;}if((e.key==='e'||e.key==='E')&&G&&G.state==='play'&&Gear.near()){Gear.open();return;}
 if(e.key==='Escape'&&G){if(G.state==='play')setPause(true);else if(G.state==='paused')setPause(false);}
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(G&&G.state==='play')setPause(true);});
let joy=null;
cv.addEventListener('pointerdown',e=>{if(!G||G.state!=='play'||G.cmd)return;joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId);}catch(_){}});
cv.addEventListener('pointermove',e=>{if(joy&&joy.id===e.pointerId){joy.x=e.clientX;joy.y=e.clientY;}});
const endJoy=e=>{if(joy&&joy.id===e.pointerId)joy=null;};
cv.addEventListener('pointerup',endJoy);cv.addEventListener('pointercancel',endJoy);

/* ============================ run state ============================ */
let G=null;
function backpackCap(){return 5+save.forge.satchel;}
function startRun(opts){
 opts=opts||{};Load.now();try{const H=FRAMESETS[save.hero];if(H)Frames.ready(H);for(const r of Roster.list())if(UFRAMES[r.kind])Frames.ready(UFRAMES[r.kind]);}catch(e){}
 const hero=HEROES[save.hero]&&save.unlocked.includes(save.hero)?HEROES[save.hero]:HEROES.knight;
 const seed=opts.seed||save.seed;
 save.runs=save.runs||{};save.runs[hero.id]=(save.runs[hero.id]||0)+1;
 const camp=ensureCamp(),zone=opts.zone!==undefined?opts.zone:camp.zone,mode=opts.mission||camp.mission||'exped';
 WRLD=genWorld(seed,zone);chunkCache.clear();propCache=new Map();
 G={state:'play',zone:'world',t:0,clk:0,hero,seed,gear:{},
  p:{x:0,y:0,vx:0,vy:0,face:1,dir:'f',hp:1,inv:0,flash:0},S:null,passives:{},weapons:[{id:hero.weapon,lvl:1,t:.3,a:0}],
  level:1,xp:0,kills:0,gold:0,backpack:[],enemies:[],shots:[],eshots:[],orbs:[],coins:[],chests:[],floor:[],fx:[],texts:[],timers:[],portals:[],amb:[],
  spawnAcc:0,eliteT:110,chestT:35,nextPortal:150,dormant:null,bossDone:false,boss:null,banner:null,cam:{x:0,y:0},opts,bot:null,dmgDealt:0,bestHit:0,orbShot:0,lostItems:[],
  pm:partyScale(),blight:false,dg:null,stash:null,dgCleared:0,shake:0,curRoom:-1};
 if(zone===2&&typeof HW!=='undefined')HW.want(true);if(typeof ROSTERS!=='undefined'&&ROSTERS[zone])Wilds.want(true,zone);G.campZone=zone;G.campSect=(opts.sect!=null?opts.sect:(zone===ensureCamp().zone?Sect.target():Sect.defTarget(zone)));G.zoneT=zone*40;{const cc=ensureCamp();G.trials=!opts.tut&&!opts.noTrials&&zone===cc.zone?trialsSel():[];G.heat=heatOf(G.trials);if(zone===4&&G.campSect===ZN[4]-1&&!opts.tut)G.zoneT=DF().dread;if(G.trials.includes('dread'))G.zoneT+=150;}G.buf={};G.abT=0;G.spells={};G.fields=[];G.mode=mode;G.role=opts.role||'hero';G.cmd=G.role==='strat';G.ccx=0;G.ccy=0;
 G.S=calcStats();G.p.hp=G.S.maxhp;G.xpNeed=xpNeed(1);if(!opts.tut)Shards.equipRun();
 G.cam.x=-W/2/Z;G.cam.y=-H/2/Z;
 placeCamps();
 Mission.init();Squad.init();Terr.start(opts);Eco.init();Terr.garrisonAll();if(mode==='exped'&&Mission.ambient())Hollow.patrols();
 if(G.trials&&G.trials.length)setTimeout(()=>{if(G&&G.trials)banner(G.trials.map(k=>TRIALS[k].i+' '+TRIALS[k].n).join('  ·  ')+'  —  heat '+G.heat,4.5);},900);
 if(typeof ROSTERS!=='undefined'&&ROSTERS[G.campZone])WRLD.boss=Wilds.bossId();
 if(G.campZone===4&&G.campSect===ZN[4]-1&&!opts.tut)setTimeout(()=>{if(G)banner('The Last Gate — the Hollow has been waiting. The dread clock is already running.',4.5);},2600);
 if(!opts.keepSeed){save.seed=newSeed();writeSave();}
 if(mode==='exped')banner(ZONES[zone].name+' — '+WRLD.name,3.2);
 if(G.terr)G.nextPortal=Math.max(300,G.nextPortal);
 Champ.startRun();
 Squad.syncUI();
 $('#hub').classList.remove('show');
 ['levelup','pause','summary'].forEach(id=>$('#'+id).classList.remove('show'));
 Gear.draft();
}
function xpNeed(l){return Math.floor(5+l*4+l*l*.7);}
function banner(txt,t){if(!G)return;G.banner={txt,t:t||3,max:t||3};}
function toast(msg){const t=$('#toast');t.textContent=msg;t.style.display='block';{const sb=$('#sumbox'),low=!!(sb&&sb.offsetParent);t.style.top=low?'auto':'';t.style.bottom=low?'18px':'';}clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2200);}
function setPause(on){if(!G||G.state==='ended'||G.state==='levelup')return;G.state=on?'paused':'play';$('#pause').classList.toggle('show',on);if(on){const r=$('#resume');if(r)r.focus();}else if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();}
const effT=()=>G.t+(G.zone==='dg'?G.dg.tier:0)+((G.pm&&G.pm.tAdd)||0);

/* ============================ combat helpers ============================ */
function nearest(x,y,maxD,excl){let b=null,bd=maxD*maxD;const dgz=G.zone==='dg';for(const e of G.enemies){if(e.dead||(excl&&excl.has(e)))continue;if(dgz&&e.room!==undefined&&e.room!==G.curRoom)continue;const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e;}}return b;}
function wcap(w){return 6;}
function wstat(w){const def=WEAPONS[w.id],S=G.S,rg=G.buf&&G.buf.rage>G.clk,L=Math.min(w.lvl,wcap(w)),U=w.up||WUP0;return {dmg:def.dmg*(1+.2*(L-1))*U.dm*S.dmg*(MAGIC_W.has(w.id)?(1+.06*fr('intel'))*(S.magM||1):(S.physM||1))*(rg?1.3:1),cd:def.cd*Math.pow(.92,L-1)*Math.max(.4,U.cd)/S.haste/(rg?1.2:1),lvl:L,rl:w.lvl,ec:U.ec};}
function spark(x,y,col,n,sp){if(G.fx.length>220)n=Math.ceil(n/3);if(LowFx.on())n=Math.ceil(n*.3);for(let i=0;i<n;i++){if(G.fx.length>360)break;const a=Math.random()*TAU,s=rand(.3,1)*(sp||120);G.fx.push({k:'p',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:rand(.25,.5),max:.5,col,r:rand(1.5,3)});}}
function text(x,y,txt,col,big,src){
 if(src&&typeof txt==='number'){const o=src._tx;if(o&&o.t>.35&&o.col===(col||'#fff')&&G.texts.includes(o)){o.v+=txt;o.txt=Math.round(o.v);o.t=Math.max(o.t,.6);o.big=o.big||big;return;}}
 if(G.texts.length>(G.lod?36:60)){if(!big&&G.lod)return;G.texts.shift();}
 const t={x:x+rand(-8,8),y:y-20,txt:typeof txt==='number'?Math.round(txt):txt,v:+txt||0,col:col||'#fff',t:.7,big};G.texts.push(t);if(src)src._tx=t;}
function wakeGroup(e){e.dormant=false;if(e.camp){for(const o of G.enemies)if(o.camp===e.camp)o.dormant=false;}}
/* gear effects: roll what a hit does. Statuses are plain [kind,value] pairs so they can travel to the simulation host. */
function rollHitFx(e,d){
 const X=G.S.efx;if(!X||!Object.keys(X).length)return null;
 if(X.vamp&&!G.p.down){const vm=G._melHit?2:1;G.p.hp=Math.min(G.S.maxhp,G.p.hp+Math.min(d*.03*X.vamp*vm,G.S.maxhp*.02*vm));} // melee champions: twice as much on close hits (48b_melee.js)
 const st=[];
 if(X.steam&&Math.random()<Math.min(.5,.15*X.steam)&&!G.steamD){G.steamD=1;spark(e.x,e.y-12,'#e8f2f8',10,150);for(const o of G.enemies){if(o.dead||o.dormant||o===e)continue;if(Math.hypot(o.x-e.x,(o.y-e.y)*1.3)<80)hitEnemy(o,d*.5,(o.x-e.x)*1.5,(o.y-e.y)*1.5,true,true);}G.steamD=0;}
 if(X.burn&&Math.random()<Math.min(.9,.3+.15*X.burn))st.push(['b',Math.round(d*(window.__old?.45:.3)*X.burn*Research.m('fire',.12))]);
 if(X.psn&&Math.random()<Math.min(.9,.3+.12*X.psn))st.push(['p',Math.round(d*(window.__old?.14:.05)*X.psn*Research.m('venom',.12))]);
 if(X.chill&&Math.random()<Math.min(.9,.35+.1*X.chill))st.push(['c',Math.min(75,Math.round(22+10*X.chill+3*Research.lv('frost')))]);
 if(X.stun&&Math.random()<(window.__old?Math.min(.4,.09*X.stun):Math.min(.25+.01*Research.lv('control'),.08*X.stun+.01*Research.lv('control'))))st.push(['s',80]);
 if(X.shock&&Math.random()<Math.min(.45+.03*Research.lv('storm'),.15*X.shock+.03*Research.lv('storm'))){
  let n=0;for(const o of G.enemies){if(o===e||o.dead||o.dormant)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<170){G.fx.push({k:'bolt',pts:[{x:e.x,y:e.y-e.h*.5},{x:o.x,y:o.y-o.h*.5}],t:.2,max:.2});hitEnemy(o,d*.5*Research.m('storm',.1),0,0,true,true);if(++n>=2)break;}}
 }
 return st.length?st:null;
}
function applyStatus(e,k,v){
 if((k==='s'||k==='c')&&Threat.heavy(e)){if(k==='s'){if((e.stunCD||0)>G.clk)return;e.stunCD=G.clk+4;v*=.35;}else v*=.5;}
 if(k==='b')e.burn={t:3+.3*Research.lv('fire'),dps:Math.max(e.burn?e.burn.dps:0,v)};
 else if(k==='p')e.psn={t:4,st:Math.min(5+(Research.lv('venom')>=3?1:0)+(Research.lv('venom')>=5?1:0),(e.psn?e.psn.st:0)+1),dps:Math.max(e.psn?e.psn.dps:0,v)};
 else if(k==='c'){e.slow=1.6*Research.m('frost',.12)*Research.m('control',.1);e.slowAmt=Math.min(.8,v/100*Research.m('control',.1));}
 else if(k==='s'){e.stun=Math.max(e.stun||0,v/100*Research.m('control',.1));}
}
function hitEnemy(e,d,kx,ky,noCrit,noFx){if(Admin.on('ohk')&&!e.dead)d=Math.max(d,e.def.boss?e.maxhp*.25:e.hp*4+50);
 if(e.dead)return;
 let crit=false;
 if(!noCrit&&Math.random()<G.S.crit){d*=1.75;crit=true;}
 d=Math.max(1,d);G.dmgDealt+=d;if(d>G.bestHit)G.bestHit=d;
 if(e.fh===undefined)e.fh=G.clk;const sts=noFx?null:rollHitFx(e,d);
 if(G.fol){e.flash=.09;text(e.x,e.y-e.h*.7,d,crit?'#ffd34a':'#fff',crit,e);Party.queueHit(e,d,kx,ky,sts);return;}
 dealHit(e,d,kx,ky,sts,crit);
}
/* authoritative damage (solo, or the zone owner applying its own or a teammate's hit) */
function dealHit(e,d,kx,ky,sts,crit,quiet){
 if(e.dead)return;
 if(e.dormant)wakeGroup(e);
 if(Research.lv('binding')&&Threat.heavy(e))d*=Research.m('binding',.04);
 if(e.def.efr||e.def.wf)d*=Codex.dmg(e);if(e.def.wf){if(e.hid)return;d=Wilds.mitigate(e,d,kx,ky);}
 if(e.def.ai==='bulwark')d=Bulwark.mitigate(e,d,kx,ky);else if(e.def.efr)d=Hollow.mitigate(e,d,kx,ky);
 e.hp-=d;e.flash=.09;if(e.bw&&e.hp>0)Bulwark.afterHit(e,d);else if(e.def.efr&&e.hp>0)Hollow.afterHit(e,d);
 if(kx||ky){const k=(e.hw&&(e.hw.s==='atk'||e.hw.s==='shot')?.25:1)*(e.def.heavy?.2:e.def.boss?.08:(e.guard!==undefined||e.isDgBoss)?.15:e.def.elite?.25:1)*Research.m('control',.1);e.kx+=(kx||0)*k;e.ky+=(ky||0)*k;}
 if(sts)for(const s of sts)applyStatus(e,s[0],s[1]);
 if(!quiet)text(e.x,e.y-e.h*.7,d,crit?'#ffd34a':'#fff',crit,e);
 if(e.hp<=0)killEnemy(e);
}
function dotHit(e,amt,dt){
 e.hp-=amt;e.dotT=(e.dotT||0)+dt;e.dotA=(e.dotA||0)+amt;G.dmgDealt+=amt;
 if(e.dotT>=.6){text(e.x,e.y-e.h*.8,e.dotA,e.burn?'#ff9a4a':'#8aff6a',false,e);e.dotT=0;e.dotA=0;}
 if(e.hp<=0)killEnemy(e);
}
function blastAt(x,y,mh){
 const X=G.S.efx.blast;if(!X||(G.blastD||0)>2)return;G.blastD=(G.blastD||0)+1;
 const dm=Math.max(12,mh*.3*X);spark(x,y-10,'#ff9a5a',14,200);
 for(const o of G.enemies){if(o.dead||o.dormant)continue;if(Math.hypot(o.x-x,(o.y-y)*1.3)<95)hitEnemy(o,dm,(o.x-x)*2,(o.y-y)*2,true,true);}
 G.blastD--;
}
function killEnemy(e){
 if(e.dead)return;e.dead=true;if(e.bw)Bulwark.onDeath(e);else if(e.def.efr)Hollow.onDeath(e,Hollow.st(e).fa);Codex.kill(e.id);if(e.fh!==undefined&&!e.def.elite&&!e.def.boss){G.ttkN=(G.ttkN||0)+1;G.ttkS=(G.ttkS||0)+(G.clk-e.fh);}
 if(G.S.efx.plague){const n=Math.round(2+G.S.efx.plague);for(const o of G.enemies){if(o.dead||o.dormant||o===e)continue;if(Math.hypot(o.x-e.x,(o.y-e.y)*1.3)<130){for(let i=0;i<n&&i<5;i++)applyStatus(o,'p',Math.max(3,Math.round((e.maxhp||20)*.04)));}}}
 const info={id:e.id,nid:e.nid,x:e.x,y:e.y,dg:e.dg?1:0,alpha:e.alpha?1:0,xpM:e.xpM||1,goldM:e.goldM||1,mh:Math.round(e.maxhp),db:e.isDgBoss?1:0,ci:e.camp&&e===e.camp.leader?WRLD.camps.indexOf(e.camp):-1,h:e.h};
 Party.emitKill(info);
 if(G.ms)Mission.onKill(e);if(e.guard!==undefined)Terr.guardDown(e);
 rewardKill(info);
}
/* what a kill is worth to THIS player: xp, gold and loot are rolled locally, so everyone has their own loot pool */
function rewardKill(k){
 G.kills++;
 const def=ENEMIES[k.id],dg=!!k.dg;
 blastAt(k.x,k.y,k.mh);
 spark(k.x,k.y-k.h*.4,def.col,def.boss?30:8,def.boss?260:130);
 G.orbs.push({x:k.x,y:k.y,v:def.xp*k.xpM*(dg?1.5:1)*((G.pm&&G.pm.xp)||1),t:0,col:def.elite||def.boss?'#7fe8ff':'#4aa3ff',kn:k.nid==null?null:k.nid&4095,zk:Party.zoneKey()});
 const gc=def.gold*k.goldM*(1+G.S.luck*.4)*(dg?1.8:1);
 if(Math.random()<Math.min(.95,gc)||def.gold>=1){const v=Math.max(1,Math.round((def.gold>=1?def.gold:1)*k.goldM*rand(.8,1.5)*G.S.gold*(1+effT()/300)*(dg?1.6:1)));G.coins.push({x:k.x+rand(-10,10),y:k.y+rand(-10,10),v,t:0});}
 if(k.db&&!def.boss)onDgBossDown({x:k.x,y:k.y,def});
 if(def.boss){
  if(k.db)onDgBossDown({x:k.x,y:k.y,def});
  else{G.chests.push({x:k.x-30,y:k.y,kind:'gold',n:3,min:2});G.chests.push({x:k.x+30,y:k.y,kind:'gold',n:2,min:1});onBossDown();}
 }
 else if(def.elite){G.chests.push({x:k.x,y:k.y,kind:'chest',n:2,min:dg?2:1,boost:dg?.4:0});}
 else if(Math.random()<(dg?.04:.012)*(1+G.S.luck*1.5)){G.floor.push({k:'item',x:k.x,y:k.y,item:rollItem(effT(),G.S.luck,(dg?.3:0)+G.pm.boost,dg?1:0),t:0});}
 if(k.ci>=0){const camp=WRLD.camps[k.ci];if(camp&&!camp.cleared){
  camp.cleared=true;banner(campName(camp.type)+' cleared!',3);
  G.chests.push({x:camp.x,y:camp.y+40,kind:'gold',n:2,min:2,boost:.5});}}
}
function onBossDown(){
 G.boss=null;G.bossDone=true;banner(ENEMIES[WRLD.boss].name+' has fallen! A Recall Anchor is deployed.',4);
 const a=Math.random()*TAU;G.portals.push({x:G.p.x+Math.cos(a)*260,y:G.p.y+Math.sin(a)*260,r:78,life:9999,prog:0,perma:true});
 G.bonusGold=(G.bonusGold||0)+150;
}
function onDgBossDown(e){
 const D=G.dg;D.bossDead=true;D.cleared=true;if(G.stash)G.stash.entr.cleared=true;G.dgCleared++;if(G.role!=='strat'){addXp(xpNeed(G.level)*(D.entr.small?.9:1.6));banner('Delve conquered — your hero grows stronger',3);}Threat.reward(D);save.stats.dungeons=(save.stats.dungeons||0)+1;
 banner(e.def.name+' is slain — '+D.def.name+' cleared!',4);
 if(D.entr.adv){banner('The Sealed Gateway falls — its vault is yours',4);for(let i=0;i<4;i++)G.chests.push({x:e.x-120+i*80,y:e.y+80,kind:i%2?'chest':'gold',n:3,min:3,boost:1.5,dg:true});Gear.dropBP(1);Gear.dropBP(1);Terr.bp(1);Terr.bp(1);if(G.carry){G.carry.relic=(G.carry.relic||0)+3;G.carry.crystal=(G.carry.crystal||0)+3;}if(G.role!=='strat')addXp(xpNeed(G.level)*2);}
 G.chests.push({x:e.x-50,y:e.y+20,kind:'gold',n:3,min:3,boost:.8,dg:true});G.chests.push({x:e.x+50,y:e.y+20,kind:'gold',n:2,min:2,boost:.6,dg:true});
 G.bonusGold=(G.bonusGold||0)+90;
 {let ex={x:e.x,y:e.y+120};if(!dgWalk(D,ex.x,ex.y,40,30)){const rm=D.rooms[dgRoomAt(D,e.x,e.y)]||D.rooms[D.rooms.length-1],c=[{x:e.x,y:e.y-120},{x:e.x+140,y:e.y},{x:e.x-140,y:e.y},{x:rm.x+rm.w/2,y:rm.y+rm.h/2}];ex=c.find(q=>dgWalk(D,q.x,q.y,40,30))||c[3];}
  D.exits.push({x:ex.x,y:ex.y,r:70,prog:0,label:'Return to the wood'});}
 // keep the reward chests on the floor
 for(const ch of G.chests)if(ch.dg&&!dgWalk(D,ch.x,ch.y,20,10)){const rm=D.rooms[dgRoomAt(D,e.x,e.y)]||D.rooms[D.rooms.length-1];ch.x=clamp(ch.x,rm.x+60,rm.x+rm.w-60);ch.y=clamp(ch.y,rm.y+80,rm.y+rm.h-50);}
}
function hurtPlayer(d,src){if(Admin.on('god'))return;
 d*=Champ.lowHpDR();
 const p=G.p;if(p.down||p.inv>0||G.state!=='play'||G.role==='strat')return;
 d*=G.S.taken*(80/(80+G.S.armor))*(G.buf&&G.buf.dr>G.clk?.4:1);{const big=src&&src.def&&(src.def.elite||src.def.boss||src.alpha);{const D=DF();d=Math.min(d,G.S.maxhp*(big?D.capBig:D.cap));}}d=Math.max(1,Math.round(d));
 if(src&&src.hp!==undefined&&G.S.efx.thorns){const th=d*.6*G.S.efx.thorns;hitEnemy(src,th,0,0,true,true);if(G.S.efx.leech)p.hp=Math.min(G.S.maxhp,p.hp+th*.4*G.S.efx.leech);}
 if(G.shield>0){const ab=Math.min(G.shield,d);G.shield-=ab;d-=ab;text(p.x,p.y-52,'🛡'+Math.round(ab),'#9ac8ff',false);if(d<=0){p.inv=.3;return;}}
 p.hp-=d;G.dmgIn=(G.dmgIn||0)+d;G.minHp=Math.min(G.minHp===undefined?1:G.minHp,p.hp/G.S.maxhp);p.inv=.45;p.flash=.2;G.shake=Math.max(G.shake,.12);text(p.x,p.y-52,'-'+d,'#ff6a5a',true);spark(p.x,p.y-22,'#ff5a4a',8,140);
 if(p.hp<=0){if(G.tut){p.hp=G.S.maxhp*.6;p.inv=1.5;toast('Training: you would have fallen here — in a real run that loses your carried loot');return;}p.hp=0;if(Party.live().length)partyDown();else endRun(false);}
}
function addItem(item){
 /* armour and weapons no longer drop: foes drop materials the hero hauls back to the base */
 {if(!G.carry)G.carry={ore:0,crystal:0,relic:0,bp:[],vets:[],gbp:[]};const C=G.carry,r=item.rarity||0,z=G.campZone||0,jw=['charm','ring','relic'].includes(item.slot),k=jw?'lore':'iron',n=Math.round((4+r*3)*(1+.25*z));
  C[k]=(C[k]||0)+n;let s='+'+n+' '+RES[k].icon;if(r>=3){C.ore++;s+=' +1'+SPECIAL.ore.icon;}if(r>=4){C.crystal++;s+=' +1'+SPECIAL.crystal.icon;}if(r>=5){C.relic++;s+=' +1'+SPECIAL.relic.icon;}
  text(G.p.x,G.p.y-64,s,RC[r],true);return;}
 const cap=backpackCap();
 if(G.backpack.length<cap){G.backpack.push(item);text(G.p.x,G.p.y-64,item.name,RC[item.rarity],true);return;}
 let low=item,li=-1;G.backpack.forEach((b,i)=>{if(b.value<low.value){low=b;li=i;}});
 G.gold+=low.value;
 if(li>=0){G.backpack[li]=item;text(G.p.x,G.p.y-64,'Pack full: sold '+low.name+' (+'+low.value+'g)','#e2b857',false);}
 else text(G.p.x,G.p.y-64,'Pack full: sold '+item.name+' (+'+item.value+'g)','#e2b857',false);
}

/* ============================ weapons ============================ */
function slash(w,a,rad,arc,dmg,delay){
 const go=()=>{
  const p=G.p;G.fx.push({k:'slash',x:p.x,y:p.y-22,a,rad,arc,t:.2,max:.2});
  for(const e of G.enemies){if(e.dead)continue;const dx=e.x-p.x,dy=e.y-(p.y-12),d=Math.hypot(dx,dy);if(d>rad+e.r)continue;
   let da=Math.abs(((Math.atan2(dy,dx)-a+Math.PI)%TAU+TAU)%TAU-Math.PI);if(arc<TAU-.01&&da>arc/2)continue;
   hitEnemy(e,dmg,Math.cos(a)*220,Math.sin(a)*220);}
 };
 if(delay)G.timers.push({t:delay,fn:go});else go();
}
function aimAt(t,ox,oy){return Math.atan2(t.y-t.h*.4-oy,t.x-ox);}
const FIRE={
 blade(w){
  const s=wstat(w),p=G.p,t=nearest(p.x,p.y-12,300),a=t?Math.atan2(t.y-(p.y-12),t.x-p.x):(p.face>0?0:Math.PI);
  const rad=(104+10*s.lvl)*AREA(),arc=(2.6+(s.lvl>=5?.5:0)); // melee rework: about 20% longer and wider than before
  if(t)p.face=Math.cos(a)>=0?1:-1;
  slash(w,a,rad,arc,s.dmg,0);
  if(s.lvl>=3)slash(w,a+Math.PI,rad*.9,s.lvl>=6?TAU:arc,s.dmg*.8,.18);
  return true;
 },
 thorn(w){
  const s=wstat(w),p=G.p,cnt=[1,2,2,3,3,4][s.lvl-1];
  const used=new Set();let any=false;
  for(let i=0;i<cnt;i++){const t=nearest(p.x,p.y-17,520,used)||nearest(p.x,p.y-17,520);if(!t)break;used.add(t);any=true;
   const a=Math.atan2(t.y-(p.y-17),t.x-p.x)+rand(-.08,.08);
   G.shots.push({k:'thorn',x:p.x,y:p.y-12,vx:Math.cos(a)*400,vy:Math.sin(a)*400,dmg:s.dmg,r:8*AREA(),life:2.2,pierce:s.lvl>=6?2:0,hit:new Set(),home:true,tgt:t,ang:a});}
  return any;
 },
 sun(w){
  const s=wstat(w),p=G.p,t=nearest(p.x,p.y-17,520);if(!t)return false;
  const a=Math.atan2(t.y-(p.y-17),t.x-p.x);
  const mk=(aa)=>G.shots.push({k:'wave',x:p.x,y:p.y-12,vx:Math.cos(aa)*320,vy:Math.sin(aa)*320,dmg:s.dmg,r:(22+2*s.lvl)*(s.lvl>=6?1.7:1)*AREA(),life:1.15,pierce:3+s.lvl+(s.lvl>=3?2:0),hit:new Set(),ang:aa});
  mk(a);if(s.lvl>=4)mk(a+Math.PI);return true;
 },
 nova(w){
  const s=wstat(w),p=G.p;
  const ring=()=>G.fx.push({k:'ring',x:p.x,y:p.y-10,r:10,max:(130+15*s.lvl+(s.lvl>=3?25:0))*AREA(),sp:520,dmg:s.dmg,slow:s.lvl>=5?.65:.5,hit:new Set(),t:1});
  ring();if(s.lvl>=6)G.timers.push({t:.45,fn:ring});return true;
 },
 bolt(w){
  const s=wstat(w),p=G.p,first=nearest(p.x,p.y-17,420);if(!first)return false;
  const n=2+Math.floor(s.lvl/2)+(s.lvl>=6?1:0);
  const pts=[{x:p.x,y:p.y-22}],hit=new Set();let cur=first,d=s.dmg;
  for(let i=0;i<n&&cur;i++){hit.add(cur);pts.push({x:cur.x,y:cur.y-cur.h*.5});hitEnemy(cur,d,0,0);d*=.86;cur=nearest(cur.x,cur.y,190*AREA(),hit);}
  G.fx.push({k:'bolt',pts,t:.22,max:.22});return true;
 },
 meteor(w){
  const s=wstat(w),p=G.p,n=1+Math.floor(s.lvl/2);const used=new Set();
  for(let i=0;i<n;i++){const t=nearest(p.x,p.y,480,used);let x,y;if(t){used.add(t);x=t.x+rand(-20,20);y=t.y+rand(-20,20);}else{const a=Math.random()*TAU,d=rand(80,260);x=p.x+Math.cos(a)*d;y=p.y+Math.sin(a)*d;}
   if(G.zone==='dg'&&!dgIn(G.dg,x,y)){x=p.x;y=p.y;}
   G.fx.push({k:'meteor',x,y,t:.75,max:.75,rad:(68+5*s.lvl)*(s.lvl>=6?1.35:1)*AREA(),dmg:s.dmg});}
  return true;
 },
 volley(w){
  const s=wstat(w),p=G.p,t=nearest(p.x,p.y-17,560);if(!t)return false;
  const a0=aimAt(t,p.x,p.y-17),n=2+Math.floor((s.lvl+1)/2)+(s.lvl>=6?1:0);
  if(Math.cos(a0)!==0)p.face=Math.cos(a0)>=0?1:-1;
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.15;G.shots.push({k:'arrow',x:p.x,y:p.y-12,vx:Math.cos(a)*560,vy:Math.sin(a)*560,dmg:s.dmg,r:7*AREA(),life:1.05,pierce:s.lvl>=4?1:0,hit:new Set(),ang:a});}
  return true;
 },
 knives(w){
  const s=wstat(w),p=G.p,cnt=1+(s.lvl>=3?1:0)+(s.lvl>=5?1:0),used=new Set();let any=false;
  for(let i=0;i<cnt;i++){const t=nearest(p.x,p.y-17,500,used)||nearest(p.x,p.y-17,500);if(!t)break;used.add(t);any=true;
   const a=aimAt(t,p.x,p.y-17)+rand(-.06,.06);
   G.shots.push({k:'knife',x:p.x,y:p.y-12,vx:Math.cos(a)*660,vy:Math.sin(a)*660,dmg:s.dmg,r:8*AREA(),life:.85,pierce:s.lvl>=5?1:0,hit:new Set(),ang:a,spin:Math.random()*6});}
  return any;
 },
 slam(w){
  const s=wstat(w),p=G.p,rad=(108+11*s.lvl)*(s.lvl>=6?1.35:s.lvl>=3?1.15:1)*AREA(); // melee rework: +18%
  if(!nearest(p.x,p.y-12,rad+80))return false;
  const px=p.x,py=p.y;
  const hit=(rr,dm)=>{G.fx.push({k:'slam',x:px,y:py-4,r:rr,t:.38,max:.38});G.shake=Math.max(G.shake,.16);
   for(const e of G.enemies){if(e.dead)continue;const dx=e.x-px,dy=(e.y-py)*1.25,d=Math.hypot(dx,dy);if(d<rr+e.r){hitEnemy(e,dm,dx/(d||1)*260,dy/(d||1)*260);}}};
  hit(rad,s.dmg);if(s.lvl>=4)G.timers.push({t:.32,fn:()=>hit(rad*1.3,s.dmg*.7)});
  return true;
 },
 lance(w){
  const s=wstat(w),p=G.p,t=nearest(p.x,p.y-17,360);if(!t)return false;
  const a=aimAt(t,p.x,p.y-12),len=(176+14*s.lvl+(s.lvl>=5?40:0))*AREA(),wd=(40+(s.lvl>=5?16:0))*AREA(); // melee rework: longer and wider thrust
  p.face=Math.cos(a)>=0?1:-1;
  const thrust=aa=>{const ox=p.x,oy=p.y-12;G.fx.push({k:'lance',x:ox,y:oy,a:aa,len,wd,t:.24,max:.24});const c=Math.cos(aa),sn=Math.sin(aa);
   for(const e of G.enemies){if(e.dead)continue;const dx=e.x-ox,dy=e.y-e.h*.4-oy,al=dx*c+dy*sn,pp=-dx*sn+dy*c;if(al>-14&&al<len+e.r&&Math.abs(pp)<wd/2+e.r*.8)hitEnemy(e,s.dmg,c*180,sn*180);}};
  thrust(a);if(s.lvl>=3)G.timers.push({t:.14,fn:()=>thrust(a+Math.PI)});
  return true;
 },
 axe(w){
  const s=wstat(w),p=G.p,t=nearest(p.x,p.y-17,480);if(!t)return false;
  const n=1+(s.lvl>=3?1:0)+(s.lvl>=6?1:0),a0=aimAt(t,p.x,p.y-17);
  for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*.5;G.shots.push({k:'axe',x:p.x,y:p.y-12,vx:Math.cos(a)*380,vy:Math.sin(a)*380,dmg:s.dmg,r:(18+(s.lvl>=5?8:0))*AREA(),life:3,pierce:999,hit:new Set(),ang:0,spin:0,out:.55,back:false});}
  return true;
 }
};
function updateWeapons(dt){
 const p=G.p;
 for(const w of G.weapons){
  if(w.id==='shard'){
   const s=wstat(w);const n=2+Math.floor(s.lvl/2);const rad=(72+6*s.lvl+(s.lvl>=6?18:0))*AREA();
   w.a+=dt*2.9;w.orbs=[];
   for(let i=0;i<n;i++){const a=w.a+i*TAU/n,x=p.x+Math.cos(a)*rad,y=p.y-12+Math.sin(a)*rad*.8;w.orbs.push({x,y});
    for(const e of G.enemies){if(e.dead)continue;if(G.zone==='dg'&&e.room!==G.curRoom)continue;if(Math.hypot(e.x-x,(e.y-e.h*.4)-y)<e.r+14&&(e.shardT||0)<G.clk-.38){e.shardT=G.clk;hitEnemy(e,s.dmg,Math.cos(a)*90,Math.sin(a)*90);}}}
   continue;
  }
  w.t-=dt;
  if(w.t<=0){const ok_=FIRE[w.id](w);w.t=ok_?wstat(w).cd:.2;if(ok_&&w.up&&w.up.ec>0&&Math.random()<w.up.ec){const ww=w;G.timers.push({t:.14,fn:()=>{if(G&&G.state!=='ended'&&G.weapons.includes(ww)){const t0=ww.t;FIRE[ww.id](ww);ww.t=t0;}}});}if(ok_&&w.id!=='shard'){const tg=nearest(p.x,p.y-17,520);if(tg){p.atkA=Math.atan2(tg.y-(p.y-17),tg.x-p.x);if(Math.abs(tg.x-p.x)>14)p.face=tg.x>p.x?1:-1;}p.atkT=p.atkD=Math.min(.3,Math.max(.16,w.t*.5));}if(ok_&&Net.room){const t0=nearest(p.x,p.y-17,520);Party.fire=[++Party.fireN,Math.round((t0?Math.atan2(t0.y-(p.y-17),t0.x-p.x):(p.face>0?0:Math.PI))*100)/100,w.id];}}
 }
}

/* ============================ enemies ============================ */
/* adaptive threat: foes track the player's real power (damage output x durability) against what a run at this point is expected to have.
   Over-geared players meet tougher mobs (who also pay more XP and gold); under-geared players get a little relief. Bounded both ways. */
function powerParts(){const S=G.S,X=S.efx,f=k=>X[k]||0;let dps=0;for(const w of G.weapons){if(w.id==='shard'||!WEAPONS[w.id])continue;const ws=wstat(w);dps+=ws.dmg/Math.max(.15,ws.cd);}
 /* offence counts crits and the damage gear effects add; defence counts armor, wards, sustain and crowd control */
 const fxO=1+.14*f('burn')+.12*f('psn')+.08*f('shock')+.06*f('blast')+.08*f('steam')+.04*f('plague');
 const fxD=1+Math.min(.3,.06*f('ward'))+.06*f('vamp')+.05*f('stun')+.04*f('chill')+.05*f('aura')+.03*f('thorns')+.04*f('deflect');
 return {o:Math.max(8,dps)*(1+S.crit*.8)*fxO,d:S.maxhp*(1+S.armor/80)*fxD};}
function playerPower(){const p=powerParts();return Math.sqrt(p.o*p.d);}
/* offence and defence are matched separately: foes' HP follows your damage, their hits follow your toughness */
const MIRROR=.35; // how much of a strong hero's power the foes copy (was 0.8); a hero below the expected power still gets the old relief
// no single Hollow hit takes more than a share of the hero's health set by the difficulty (Medium: 40%, 60% from elites and bosses)
function threatMul(){
 if(!G||!G.S||window.__nothr){if(G){G.thrO=G.thrD=1;}return 1;}if(G.thrAt!==undefined&&G.clk-G.thrAt<2&&G.thrW===G.weapons.length)return G.thr;
 if(window.__old){const t=G.t||0,S=G.S;let dps=0;for(const w of G.weapons){if(w.id==='shard'||!WEAPONS[w.id])continue;const ws=wstat(w);dps+=ws.dmg/Math.max(.15,ws.cd);}dps=Math.max(8,dps)*(1+S.crit*.8);const ehp=S.maxhp*(1+S.armor/80)*(1+(S.efx.ward?Math.min(.3,.06*S.efx.ward):0));G.thr=G.thrO=G.thrD=Math.max(.75,Math.min(16,Math.pow(Math.sqrt(dps*ehp)/(60*1.45*Math.sqrt((1+t/150)*(1+t/450))),.95)));G.thrD=Math.pow(G.thr,.75);G.thrAt=G.clk;G.thrW=G.weapons.length;return G.thr;}
 const t=G.t||0,p=powerParts(),expO=30*(1+t/150)*(1+t/900),expD=220*(1+t/600);
 const mr=v=>Math.pow(v,v<1?.8:MIRROR);G.thrO=Math.max(.75,Math.min(28,mr(p.o/expO)));G.thrD=Math.max(.75,Math.min(8,mr(p.d/expD)));
 G.thr=Math.sqrt(G.thrO*G.thrD);G.thrAt=G.clk;G.thrW=G.weapons.length;return G.thr;
}
function makeEnemy(id,x,y,o){
 o=o||{};if(typeof Wilds!=='undefined'&&Wilds.on())id=Wilds.sub(id,o);const d=ENEMIES[id],t=G.t+(o.tier||0)+(G.zoneT||0),pm=G.pm||{hp:1,dmg:1};
 const th=threatMul(),thO=G.thrO||th,thD=G.thrD||th,zp=zonePressure();let hs=(1+t/150)*(o.hsMul||1)*(d.boss?1+t/400:1)*pm.hp*thO*zp,dm=d.dmg*(1+t/450)*(o.dmgMul||1)*pm.dmg*thD*zoneDmgP();
 // size scaling: natural variance, grows with the run clock, rare oversized "alpha" mutants
 let sz=d.boss?1:rand(.9,1.12)*(1+Math.min(.3,t/2000)),alpha=false,xpM=(1+Math.max(0,Math.pow(th,.55)-1)*.6)*Math.pow(zp,.45)*((runEv()||{}).xp||1),goldM=xpM;
 if(!d.boss&&!d.elite&&!o.noAlpha&&Math.random()<Math.min(.16,Math.max(0,t-100)/2800)+(o.dg?.06:0)+.05*hollowD()){alpha=true;sz*=1.45;hs*=3.2;dm*=1.35;xpM*=3;goldM*=3;}
 else if(d.elite){sz*=1+Math.min(.25,t/1600);}
 if((d.elite||alpha)&&!d.boss){const em=eliteMul(hollowD());hs*=em;dm*=Math.sqrt(em);xpM*=Math.sqrt(em);goldM*=Math.sqrt(em);}
 if(!d.boss&&!d.elite&&!o.dg){G.mhS=(G.mhS||0)+d.hp*hs;G.mhN=(G.mhN||0)+1;}
 return {id,nid:G.nid=((G.nid||0)+1)%4096,def:d,x,y,hp:d.hp*hs,maxhp:d.hp*hs,dmg:dm,r:d.r*sz,h:d.h*sz,sz,alpha,xpM,goldM,kx:0,ky:0,flash:0,slow:0,dead:false,ph:Math.random()*TAU,
  shoot:rand(1.2,2.6),face:1,sum:5,chS:0,chT:rand(1.5,3.5),dormant:!!o.dormant,wake:o.wake||0,camp:o.camp,dg:o.dg,room:o.room,tier:o.tier||0,isDgBoss:o.isDgBoss,vx:0,vy:0};
}
function spawnEnemy(id,x,y){const e=makeEnemy(id,x,y);G.enemies.push(e);return e;}
/* where ambient foes may appear: never inside friendly land or near the base (territory modes) */
function spawnOK(x,y){if(G.zone==='world'&&Terrain.inMountain(x,y,60))return false;if(!G.terr||G.zone!=='world')return true;if(Math.hypot(x-TC.x,y-TC.y)<900)return false;return Terr.stateAt(x,y)<2;}
function spawnPos(tg,ang,d){for(let i=0;i<8;i++){const a=(ang===undefined||i>0)?Math.random()*TAU:ang,x=tg.x+Math.cos(a)*d,y=tg.y+Math.sin(a)*d;if(spawnOK(x,y))return {x,y};}
 if(!G.terr)return {x:tg.x+d,y:tg.y};let best=null,bd=1e12;for(let r=0;r<T_N;r++){if(G.terr[r]===2)continue;const c=Terr.center(r),dd=Math.hypot(c.x-tg.x,c.y-tg.y);if(dd<bd){bd=dd;best=c;}}
 if(!best)return null;const a=Math.atan2(tg.y-best.y,tg.x-best.x);return {x:best.x+Math.cos(a)*120+rand(-80,80),y:best.y+Math.sin(a)*120+rand(-80,80)};}
function spawnRing(id,ang){
 const d=(typeof R3D!=='undefined'&&R3D.active()?Math.max(1250,Math.hypot(W,H)/(2*Z)):Math.hypot(W,H)/(2*Z))+rand(40,120);
 const tgs=Party.targets(),tg=tgs.length?tgs[Math.floor(Math.random()*tgs.length)]:G.p,sp=spawnPos(tg,ang,d);if(!sp)return null;const x=sp.x,y=sp.y;
 const e=spawnEnemy(id||pickType(G.t,biomeAt(x,y)),x,y);if(!id)Hollow.group(e);return e;
}
function pickType(t,bi){
 const pool=(typeof Wilds!=='undefined'&&Wilds.on()?Wilds.R().pool:BIOME_POOL[BIOMES[bi]]).filter(o=>t>=o[2]&&(o[3]===undefined||(G.campZone||0)>=o[3])).map(o=>({id:o[0],w:o[1]+(o[2]?Math.min(t/60,3):0)}));
 let id=wpick(pool).id;if(id==='h_bulwark'&&Bulwark.roaming()>=Bulwark.cap()){const p2=pool.filter(o=>o.id!=='h_bulwark');if(p2.length)id=wpick(p2).id;}
 return id;
}
function updateSpawner(dt){
 const t=G.t;
 if(!G.fol&&Mission.ambient()&&!G.tut)updateEnemySpawns(dt);
 G.chestT-=dt;if(G.chestT<=0){G.chestT=55;const a=Math.random()*TAU,d=rand(380,620);G.chests.push({x:G.p.x+Math.cos(a)*d,y:G.p.y+Math.sin(a)*d,kind:'chest',n:1,min:0});}
 if(!Mission.ambient())return;
 if(!G.dormant){if(G.terr){G.dormant=Terr.anchorSpot();}else{const a=Math.random()*TAU,d=rand(650,950);G.dormant={x:G.p.x+Math.cos(a)*d,y:G.p.y+Math.sin(a)*d};}}
 if(G.dormant&&!G.dormant.ward){G.dormant.ward=1;if(G.enemies.filter(e=>e.home&&!e.dead).length<4)Bulwark.wardens(G.dormant);}
 if(t>=G.nextPortal){G.nextPortal+=G.terr?Terr.recallGap():180;G.portals.push({x:G.dormant.x,y:G.dormant.y,r:78,life:150,prog:0});G.dormant=null;banner('Recall window open — reach the anchor!',3.5);}
}
function updateEnemySpawns(dt){
 const t=G.t;let rate=Math.max(.16,1.0-t*.0012);if(t>600){rate*=.5;if(!G.blight){G.blight=true;banner('The Blight spreads! Extract while you can!',4);}}
 /* pressure valve: the more foes already on the field relative to the player's power, the slower new ones arrive, so a weaker build is never buried */
 const zd=(1+.3*(G.campZone||0))*(1+.25*hollowD())*((runEv()||{}).spawn||1)*DF().spawn;let live=0;for(const e of G.enemies)if(!e.dead&&!e.dormant)live++;const soft=(50+(G.S?playerPower():60)*.6)*zd,rel=live<=soft?1:Math.max(0,1-(live-soft)/soft);
 G.spawnAcc+=dt*G.pm.spawn*rel*zd;
 while(G.spawnAcc>=rate){G.spawnAcc-=rate;if(live>=300)break;live+=2;const pack=Math.round((1+Math.floor(t/110))*(1+Math.min(1.5,Math.max(0,G.thr-1)*.15)));for(let i=0;i<pack;i++)spawnRing(null);}
 G.eliteT-=dt;if(G.eliteT<=0){G.eliteT=75/(1+Math.min(1.5,Math.max(0,(G.thr||1)-1)*.12))/(1+.8*hollowD())/DF().elite;const n=1+Math.floor(t/300)+Math.min(4,Math.floor(Math.max(0,(G.thr||1)-1)*.25)),bi=biomeAt(G.p.x,G.p.y);for(let i=0;i<n;i++)spawnRing(rpick(Math.random,BIOME_ELITE[BIOMES[bi]]));banner('A powerful foe stalks the '+BIOME_NAME[BIOMES[bi]].toLowerCase()+'…',2.5);}
 if(!G.bossDone&&!G.boss&&t>=420){G.boss=spawnRing(WRLD.boss);if(G.boss)banner(G.boss.def.name+' awakens!',4);}
 }
function dgRegion(D,x,y){for(const r of D.rooms)if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r.i*2;for(let k=0;k<D.corr.length;k++){const c=D.corr[k];if(x>=c.x&&x<=c.x+c.w&&y>=c.y&&y<=c.y+c.h)return k*2+1;}return -1;}
function dgCorrPts(D){
 if(D.cp)return D.cp;
 D.cp=D.corr.map((c,k)=>{const horiz=c.w>c.h;
  let e1=horiz?{x:c.x+10,y:c.y+c.h/2}:{x:c.x+c.w/2,y:c.y+10},e2=horiz?{x:c.x+c.w-10,y:c.y+c.h/2}:{x:c.x+c.w/2,y:c.y+c.h-10};
  const r=D.rooms[k],rc={x:r.x+r.w/2,y:r.y+r.h/2};
  let A=e1,B=e2;if(Math.hypot(e2.x-rc.x,e2.y-rc.y)<Math.hypot(e1.x-rc.x,e1.y-rc.y)){A=e2;B=e1;}
  const L=Math.hypot(B.x-A.x,B.y-A.y)||1;return {A,B,u:{x:(B.x-A.x)/L,y:(B.y-A.y)/L}};});
 return D.cp;
}
/* waypoint steering so dungeon foes find the doors instead of grinding walls */
function dgTarget(D,from,to){
 const ce=dgRegion(D,from.x,from.y),cp=dgRegion(D,to.x,to.y);
 if(ce<0||cp<0||ce===cp)return to;
 const cps=dgCorrPts(D),dir=cp>ce?1:-1;
 if(ce%2===0){const k=dir>0?ce/2:ce/2-1;if(!cps[k])return to;const c=cps[k];return dir>0?c.A:c.B;}
 const k=(ce-1)/2,c=cps[k];return dir>0?{x:c.B.x+c.u.x*50,y:c.B.y+c.u.y*50}:{x:c.A.x-c.u.x*50,y:c.A.y-c.u.y*50};
}
function updateEnemies(dt){
 const p=G.p,t=G.t,grid=new Map(),D=G.zone==='dg'?G.dg:null,tgs=Party.targets();
 const blightMul=G.blight?1.25:1;
 for(const e of G.enemies){
  if(e.dead)continue;
  if(e.burn){e.burn.t-=dt;dotHit(e,e.burn.dps*dt,dt);if(e.burn&&e.burn.t<=0)e.burn=null;if(e.dead)continue;}
  if(e.psn){e.psn.t-=dt;dotHit(e,e.psn.dps*e.psn.st*dt,dt);if(e.psn&&e.psn.t<=0)e.psn=null;if(e.dead)continue;}
  let tg=tgs[0];if(tgs.length>1){let bd=1e12;for(const q of tgs){const w=(q.x-e.x)**2+(q.y-e.y)**2;if(w<bd){bd=w;tg=q;}}}
  if((G.ms&&G.ms.mode!=='exped')||(G.allies&&G.allies.length)||!tg||e.asl!==undefined||G.walls&&G.walls.length)tg=Mission.retarget(e,tg,tg?Math.hypot(tg.x-e.x,tg.y-e.y):1e9);
  const dx0=tg.x-e.x,dy0=tg.y-e.y,d=Math.hypot(dx0,dy0)||1;
  if(e.dormant){e.flash-=dt;
   if(!e.camp&&!D){e.dormant=false;}
   else if(e.camp&&tgs.some(q=>Math.hypot(q.x-e.camp.x,q.y-e.camp.y)<e.wake)){wakeGroup(e);if(!e.camp.alert){e.camp.alert=true;banner(campName(e.camp.type)+' — they\'ve seen you!',2.2);}}
   if(e.dormant){e.ph+=dt;continue;}
  }
  if(e.def.struct){BCamps.structUpdate(e,dt,tg,d);const ks=Math.floor(e.x/44)+','+Math.floor(e.y/44);let as=grid.get(ks);if(!as)grid.set(ks,as=[]);as.push(e);continue;}
  if(e.stun>0){if(e.bw)Bulwark.interrupt(e);if(e.hw)Hollow.interrupt(e);e.stun-=dt;e.vx=0;e.flash-=dt;const key0=Math.floor(e.x/44)+','+Math.floor(e.y/44);let a0=grid.get(key0);if(!a0)grid.set(key0,a0=[]);a0.push(e);continue;}
  let tx=tg.x,ty=tg.y;
  if(D){const wp=dgTarget(D,e,tg);tx=wp.x;ty=wp.y;}
  const dx=tx-e.x,dy=ty-e.y,dd=Math.hypot(dx,dy)||1;
  let sp=e.def.speed*blightMul*(e.slow>0?(1-(e.slowAmt||.5)):1);e.slow-=dt;
  let mx=dx/dd,my=dy/dd;const ai=e.def.ai;
  if(ai==='bulwark'||ai==='drifter'||ai==='thornbow'){const ddx=D?tx-e.x:dx0,ddy=D?ty-e.y:dy0,o=ai==='bulwark'?Bulwark.update(e,dt,tg,d,ddx,ddy):Hollow[ai](e,dt,tg,d,ddx,ddy);mx=o.mx;my=o.my;sp=o.sp*blightMul*(e.slow>0?(1-(e.slowAmt||.5)):1);}
  if(e.def.wai){const o=Wilds.update(e,dt,tg,d,D?tx-e.x:dx0,D?ty-e.y:dy0,D);mx=o.mx;my=o.my;sp=o.sp*blightMul*(e.slow>0?(1-(e.slowAmt||.5)):1);}
  if(ai==='hop'){sp*=.25+1.7*Math.max(0,Math.sin(G.clk*3+e.ph));}
  else if(ai==='charge'||(e.def.boss&&e.def.spr==='mino4')){
   e.chT-=dt;
   if(e.chS===0&&e.chT<=0&&d<460&&d>120){e.chS=1;e.chT=.4;e.cdx=dx0/d;e.cdy=dy0/d;}
   else if(e.chS===1){sp=0;mx=my=0;e.chT-=0;if(e.chT<=0){e.chS=2;e.chT=.5;}}
   else if(e.chS===2){mx=e.cdx;my=e.cdy;sp*=3.6;if(e.chT<=0){e.chS=0;e.chT=rand(2.4,4);}}
  }
  if(ai==='ranged'&&!tg.wp&&!tg.none){const pr=PROJ[e.def.proj];
   if(d<220){mx=-mx*.6;my=-my*.6;}else if(d<320){mx=0;my=0;}
   e.shoot-=dt;if(e.shoot<=0&&d<520){e.shoot=rand(2,2.8);const a=Math.atan2(dy0,dx0);G.eshots.push({x:e.x,y:e.y-e.h*.55,vx:Math.cos(a)*pr.sp,vy:Math.sin(a)*pr.sp,r:pr.r,dmg:e.dmg,life:4,pj:e.def.proj,cls:eCls(e.def)});}}
  const nx=e.x+(mx*sp+e.kx)*dt,ny=e.y+(my*sp+e.ky)*dt;
  if(!D&&G.walls&&G.walls.length){e.x=nx;e.y=ny;Base.collide(e);}else if(D){const rx=Math.min(e.r*.55,24);D._sw=!!e.def.swim;if(dgWalk(D,nx,e.y,rx,5))e.x=nx;else e.kx*=-.2;if(dgWalk(D,e.x,ny,rx,5))e.y=ny;else e.ky*=-.2;D._sw=false;}
  else{e.x=nx;e.y=ny;}
  if(!D&&!e.dormant)Terrain.collide(e,Math.min(e.r*.5,26),true,dt,Math.abs(e.x-G.p.x)>1500||Math.abs(e.y-G.p.y)>1100);
  const dec=Math.pow(.02,dt);e.kx*=dec;e.ky*=dec;
  e.flash-=dt;e.vx=mx*sp;e.vy=my*sp;if(e.bw||e.hw)e.face=Math.cos((e.bw||e.hw).fa)>=0?1:-1;else if(Math.abs(mx)>.2&&!(e.fk>G.clk))e.face=mx>0?1:-1;
  if(e.def.boss){e.sum-=dt;if(e.sum<=0){e.sum=7;for(let i=0;i<4;i++){const a=Math.random()*TAU,sx=e.x+Math.cos(a)*90,sy=e.y+Math.sin(a)*90;if(D&&!dgWalk(D,sx,sy,18,6))continue;const m=makeEnemy(e.def.summon,sx,sy,{dg:!!D,room:e.room,tier:e.tier});G.enemies.push(m);}}}
  if(!D&&!e.camp&&!e.home&&d>1250&&!e.def.boss&&!e.wave&&e.asl===undefined&&!tg.none&&!tg.obj){const sp=spawnPos(tg,undefined,Math.hypot(W,H)/(2*Z)+80);if(sp){e.x=sp.x;e.y=sp.y;}}
  if(e.def.efr||e.hid||(e.def.nt&&!tg.obj)){}
  else if(tg.obj){if(d<e.r+(tg.beacon?42:16))Squad.hurtObj(tg.obj,e.dmg*(e.chS===2?1.5:1),e);}
  else if(d<e.r+11&&!tg.none&&!tg.wp){if(tg.me)hurtPlayer(e.dmg*(e.chS===2?1.5:1),e);else Party.hurtGhost(tg.gi,e.dmg*(e.chS===2?1.5:1));}
  const key=Math.floor(e.x/44)+','+Math.floor(e.y/44);let arr=grid.get(key);if(!arr)grid.set(key,arr=[]);arr.push(e);
 }
 for(const e of G.enemies){
  if(e.dead||e.dormant||e.def.struct)continue;const cx=Math.floor(e.x/44),cy=Math.floor(e.y/44);
  for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const arr=grid.get((cx+ox)+','+(cy+oy));if(!arr)continue;
   for(const o of arr){if(o===e||o.dead)continue;const dx=e.x-o.x,dy=e.y-o.y,m=e.r*.8+o.r*.8,dd=dx*dx+dy*dy;if(dd<m*m&&dd>.01){const d=Math.sqrt(dd),push=(m-d)*.5;const ex=e.x+dx/d*push*.5,ey=e.y+dy/d*push*.5;if(!D||dgWalk(D,ex,ey,Math.min(e.r*.55,24),5)){e.x=ex;e.y=ey;}}}}
 }
 G.enemies=G.enemies.filter(e=>!e.dead);Hollow.updateCorpses(dt);
}
/* distance from point (px,py) to the segment a→b: swept hits for fast arrows */
function segD(ax,ay,bx,by,px,py){const vx=bx-ax,vy=by-ay,L=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((px-ax)*vx+(py-ay)*vy)/L));return Math.hypot(ax+vx*t-px,ay+vy*t-py);}
function updateShots(dt){
 const D=G.zone==='dg'?G.dg:null,p=G.p;
 for(const s of G.shots){
  s.life-=dt;
  if(s.home){
   if(!s.tgt||s.tgt.dead){s.tgt=nearest(s.x,s.y,320,s.hit);}
   if(s.tgt){const ty=s.tgt.y-s.tgt.h*.45,a=Math.atan2(ty-s.y,s.tgt.x-s.x),cur=Math.atan2(s.vy,s.vx);let da=((a-cur+Math.PI)%TAU+TAU)%TAU-Math.PI;const na=cur+clamp(da,-6*dt,6*dt);const sp=Math.hypot(s.vx,s.vy);s.vx=Math.cos(na)*sp;s.vy=Math.sin(na)*sp;s.ang=na;}
  }
  if(s.k==='axe'){
   s.spin+=dt*16;s.out-=dt;
   if(!s.back&&s.out<=0){s.back=true;s.hit.clear();}
   if(s.back){const tx=p.x,ty=p.y-12,dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy)||1,sp=Math.min(560,300+(.55-s.out)*-60+(-s.out)*400+300);s.vx=dx/d*sp;s.vy=dy/d*sp;if(d<26)s.life=0;}
  }
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.spin!==undefined&&s.k==='knife')s.spin+=dt*20;
  if(D&&s.k!=='axe'&&!dgIn(D,s.x,s.y+30)){s.life=0;continue;}
  for(const e of G.enemies){if(e.dead||s.hit.has(e))continue;
   const ey=e.y-e.h*.45;
   if(Math.hypot(e.x-s.x,ey-s.y)<e.r+s.r+6){s.hit.add(e);hitEnemy(e,s.dmg,s.vx*.25,s.vy*.25);spark(s.x,s.y,s.k==='wave'?'#ffd35a':s.k==='arrow'||s.k==='knife'?'#e8e0c8':s.k==='axe'?'#c8d0d8':'#7fd35a',4,90);
    if(s.pierce<=0){s.life=0;break;}s.pierce--;}}
 }
 G.shots=G.shots.filter(s=>s.life>0);
 for(const s of G.eshots){s.life-=dt;const ox=s.x,oy=s.y;s.x+=s.vx*dt;s.y+=s.vy*dt;if(D&&!dgIn(D,s.x,s.y+30))s.life=0;if(s.sw&&!D&&G.zone==='world'&&Terrain.inMountain(s.x,s.y+30,0))s.life=0;if(s.life<=0)continue;
  if((s.sw?segD(ox,oy,s.x,s.y,p.x,p.y-22):Math.hypot(s.x-p.x,s.y-(p.y-22)))<s.r+12&&(!s.sw||(G.role!=='strat'&&!p.down))){hurtPlayer(s.dmg,s.src||null);s.life=0;continue;}if(!G.fol){for(const q of Party.targets()){if(!q.me&&Math.hypot(s.x-q.x,s.y-(q.y-22))<s.r+12){if(!s.nt)Party.hurtGhost(q.gi,s.dmg);s.life=0;break;}}}}
 G.eshots=G.eshots.filter(s=>s.life>0);
}
function updateFx(dt){
 for(const f of G.fx){
  f.t-=dt;
  if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92;}
  else if(f.k==='ring'){f.r+=f.sp*dt;f.t=f.r<f.max?1:0;
   for(const e of G.enemies){if(e.dead||f.hit.has(e))continue;const d=Math.hypot(e.x-f.x,(e.y-f.y)*1.5);if(d<f.r+e.r&&d>f.r-60){f.hit.add(e);hitEnemy(e,f.dmg,(e.x-f.x)*1.2,(e.y-f.y)*1.2);if(f.fire)applyStatus(e,'b',Math.max(2,Math.round(f.dmg*.35)));else{e.slow=2.2;e.slowAmt=f.slow;}}}}
  else if(f.k==='meteor'&&f.t<=0&&!f.boom){f.boom=true;f.t=.35;f.max=.35;G.shake=Math.max(G.shake,.2);
   for(const e of G.enemies){if(e.dead)continue;if(Math.hypot(e.x-f.x,(e.y-f.y)*1.3)<f.rad+e.r)hitEnemy(e,f.dmg,(e.x-f.x)*3,(e.y-f.y)*3);}
   spark(f.x,f.y-10,'#ff8a3a',16,220);G.floor.push({k:'scorch',x:f.x,y:f.y,r:f.rad*.8,t:3,max:3});}
 }
 G.fx=G.fx.filter(f=>f.t>0);
 for(const f of G.floor){if(f.k==='scorch')f.t-=dt;}
 G.floor=G.floor.filter(f=>f.k!=='scorch'||f.t>0);
 for(const t of G.texts){t.t-=dt;t.y-=38*dt;}
 G.texts=G.texts.filter(t=>t.t>0);
 for(const tm of G.timers)tm.t-=dt;
 for(const tm of G.timers.filter(x=>x.t<=0))tm.fn();
 G.timers=G.timers.filter(x=>x.t>0);
}
function updatePickups(dt){
 const p=G.p,S=G.S,mr=70*S.magnet,py=p.y-12;
 for(const o of G.orbs){
  const d=Math.hypot(p.x-o.x,py-o.y);
  if(d<mr||o.mag){o.mag=true;const sp=260+o.t*400;o.t+=dt;o.x+=(p.x-o.x)/d*sp*dt;o.y+=(py-o.y)/d*sp*dt;}
  if(d<16&&!o.dead){o.dead=true;Party.orbTaken(o);addXp(o.v*S.xp);}
 }
 G.orbs=G.orbs.filter(o=>!o.dead);
 if(G.orbs.length>320){const rest=G.orbs.splice(0,G.orbs.length-260);const v=rest.reduce((a,b)=>a+b.v,0);G.orbs.push({x:p.x+rand(-200,200),y:p.y+rand(-200,200),v,t:0,col:'#9ad8ff',big:true});}
 for(const c of G.coins){
  const d=Math.hypot(p.x-c.x,py-c.y);
  if(d<mr||c.mag){c.mag=true;c.t+=dt;const sp=260+c.t*400;c.x+=(p.x-c.x)/d*sp*dt;c.y+=(py-c.y)/d*sp*dt;}
  if(d<16){c.dead=true;G.gold+=c.v;}
 }
 G.coins=G.coins.filter(c=>!c.dead);
 for(const f of G.floor){if(f.k!=='item')continue;f.t+=dt;if(Math.hypot(p.x-f.x,py-f.y)<28){f.dead=true;addItem(f.item);}}
 G.floor=G.floor.filter(f=>!f.dead);
 for(const c of G.chests){if(c.open)continue;if(Math.hypot(p.x-c.x,p.y-c.y)<36){c.open=true;c.t=.6;
   for(let i=0;i<c.n;i++)addItem(rollItem(effT(),S.luck,(c.kind==='gold'?.7:.25)+(c.boost||0)+G.pm.boost,c.min));
   const gv=Math.round(rand(8,18)*(c.kind==='gold'?4:1)*S.gold*(1+effT()/200)*(c.dg?1.5:1));G.gold+=gv;spark(c.x,c.y-20,c.kind==='gold'?'#ffd34a':'#e2b857',18,200);text(c.x,c.y-30,'+'+gv+'g','#ffd34a',true);}}
 G.chests=G.chests.filter(c=>!c.open||(c.t-=dt)>0);
}
function addXp(v){if(Admin.on('xp'))v*=3;
 if(Party.xpShared&&Party.xpShared()){Party.addXp(v);return;}
 G.xp+=v;
 if(G.xp>=G.xpNeed&&G.state==='play'){G.xp-=G.xpNeed;G.level++;G.xpNeed=xpNeed(G.level);showLevelUp();}
}
function updateSupplyPost(dt){
 if(G.zone!=='world'||G.p.down||G.state!=='play')return;const p=G.p;
 G.atSupply=Math.hypot(p.x+240,(p.y+150)*1.4)<95;
 if(G.atSupply&&p.hp<G.S.maxhp)p.hp=Math.min(G.S.maxhp,p.hp+G.S.maxhp*.035*dt); // Sentinel relief: 3.5% max HP per second inside the post
}
function updatePortals(dt){
 const p=G.p;let inside=null;
 if(G.recallT>0){G.recallT-=dt;if(G.recallT<=0){G.recallT=-1;if(G.tut){Tut.next();return;}endRun(true);}return;} // RecallSuccess plays, then the results open (extraction already confirmed)
 for(const pt of G.portals){
  if(!pt.perma){pt.life-=dt;}
  if(pt.life>0&&Math.hypot(p.x-pt.x,(p.y-pt.y)*1.4)<pt.r)inside=pt;
 }
 for(const pt of G.portals){
  if(pt===inside){pt.prog+=dt/3;if(pt.prog>=1){pt.prog=1;if(!G.recallT)G.recallT=.9;}}
  else pt.prog=Math.max(0,pt.prog-dt*.8);
 }
 G.portals=G.portals.filter(pt=>pt.life>0);
 // dungeon doors in the wild
 for(const en of WRLD.entr){ // cleared delves stay enterable, and stay empty
  if(Math.hypot(p.x-en.x,(p.y-en.y)*1.3)<62){en.prog+=dt/1.1;if(en.prog>=1){en.prog=0;enterDungeon(en);return;}}
  else en.prog=Math.max(0,en.prog-dt*1.2);
 }
}

/* ============================ dungeons ============================ */
/* zone changes run behind a short fade; heavy work is split into steps (one per frame) while the screen is black */
function transAlpha(){const T=G.trans;if(!T)return 0;return T.ph===0?Math.min(1,T.t/.25):T.ph===1?1:Math.max(0,1-T.t/.35);}
function startTrans(label,steps){if(G.trans)return false;G.trans={ph:0,t:0,i:0,steps,label};return true;}
function updateTrans(dt){
 const T=G.trans;
 if(T.ph===0){T.t+=dt;if(T.t>=.25)T.ph=1;}
 else if(T.ph===1){const t0=performance.now();while(T.i<T.steps.length){T.steps[T.i++]();if(performance.now()-t0>9)break;}if(T.i>=T.steps.length){T.ph=2;T.t=0;G.p.inv=Math.max(G.p.inv,.8);}}
 else{T.t+=dt;if(T.t>=.35)G.trans=null;}
}
function warmAround(x,y,steps){
 const cx=Math.floor(x/CH),cy=Math.floor((y-40)/CH);
 const hw=Math.ceil(W/Z/CH/2),hh=Math.ceil(H/Z/CH/2);
 for(let i=-hw;i<=hw;i++)for(let j=-hh;j<=hh;j++)steps.push(()=>{if(!chunkReady(cx+i,cy+j))getChunk(cx+i,cy+j,true);});
}
function enterDungeon(entr){
 let D=null;const p=G.p;
 const steps=[()=>{D=genDungeon(entr,150+Math.min(240,G.t*.35)+(entr.adv?200:0));},()=>{dgBake(D);}];
 steps.push(()=>{
  G.stash={enemies:G.enemies,shots:G.shots,eshots:G.eshots,orbs:G.orbs,coins:G.coins,chests:G.chests,floor:G.floor,fx:G.fx,portals:G.portals,timers:G.timers,px:p.x,py:p.y,entr,boss:G.boss};
  G.enemies=[];G.shots=[];G.eshots=[];G.orbs=[];G.coins=[];G.chests=[];G.floor=[];G.fx=[];G.texts=[];G.timers=[];G.portals=[];G.boss=null;
  G.zone='dg';G.dg=D;D.exits=[{x:D.exit.x,y:D.exit.y,r:70,prog:0,label:'Leave the dungeon'}];
  const zk='d'+WRLD.entr.indexOf(entr),fol=Party.role(zk,Date.now())==='fol';
  G.fol=fol;Party.prox.clear();Party.lastZk='';
  const again=!!entr.cleared;populateDungeon(D,fol||again);
  if(again){D.chests=[];D.traps=[];D.boss=null;D.cleared=true;D.bossDead=true;D.revisit=true;}
  G.chests=D.chests;
  p.x=D.start.x;p.y=D.start.y;p.vx=p.vy=0;G.cam.x=p.x-W/2/Z;G.cam.y=p.y-22-H/2/Z;G.curRoom=0;Squad.intoDelve();Squad.regroup();G.corpses=[];
  if(Party.rescueSpawn)Party.rescueSpawn(D,zk); // a teammate is down in here: start beside them
  if(D.revisit){banner(Threat.name(entr)+' — conquered',3.2);toast('The halls are empty now. Teammates who went down here can still be revived.');}else{banner(Threat.name(entr),3.2);toast(entr.kind?DKIND[entr.kind].d+(D.traps&&D.traps.length?' — watch for traps':''):D.def.desc);}
  for(const w of G.weapons)w.t=Math.min(w.t,.4);
  if(dgPatCache)dgPatCache=null;
 });
 startTrans(entr.def?entr.def.name:'Descending…',steps);
}
function leaveDungeon(){
 if(!G||G.zone!=='dg'||!G.stash||G.trans)return; // not in a delve yet (or already on the way out)
 const steps=[],D=G.dg,S=G.stash,p=G.p;
 const dest={x:S.entr.x,y:S.entr.y+120};
 steps.push(()=>{
  G.enemies=S.enemies;G.shots=[];G.eshots=[];G.orbs=G.orbs.length?S.orbs.concat(G.orbs.map(o=>Object.assign(o,{x:S.px,y:S.py}))):S.orbs;G.coins=S.coins;G.chests=S.chests;G.floor=S.floor;G.fx=[];G.texts=[];G.timers=[];G.portals=S.portals;G.boss=S.boss;
  G.zone='world';
  if(D.cleared){S.entr.cleared=true;}
  p.x=dest.x;p.y=dest.y;p.vx=p.vy=0;S.entr.prog=0;
  G.cam.x=p.x-W/2/Z;G.cam.y=p.y-22-H/2/Z;
  banner(D.cleared&&!D.revisit?D.def.name+' conquered':'You slip back out…',3);
  G.dg=null;G.stash=null;G.curRoom=-1;const party=G.allies.slice();Squad.outOfDelve();{const D0=null;let i=0;for(const a of party){if(a.dead)continue;a.stuck=0;Squad.placeNear(a,G.p,i++,D0);}}G.corpses=[];
  {const f=Party.role('w',Date.now())==='fol';G.fol=f;Party.prox.clear();Party.lastZk='';if(f){G.enemies=[];G.boss=null;}}
 });
 warmAround(dest.x,dest.y,steps);
 startTrans('Back to the wilds…',steps);
}
function updateDungeon(dt){
 const D=G.dg,p=G.p;
 const cr=dgRoomAt(D,p.x,p.y);G.curRoom=cr;
 if(!G.fol){for(const q of Party.targets()){const rr=q.me?cr:dgRoomAt(D,q.x,q.y);if(rr>0){for(const e of G.enemies)if(e.dormant&&e.room===rr){e.dormant=false;if(e.isDgBoss&&!D.bossWoke){D.bossWoke=true;banner(e.def.name+' awakens!',3.5);}}}}}
 if(cr>0){if(!D.entered)D.entered={};if(!D.entered[cr])D.entered[cr]=1;}
 // boss bar
 G.boss=G.fol?(G.enemies.find(e=>e.isDgBoss&&!e.dormant)||null):(D.boss&&!D.boss.dead&&!D.boss.dormant?D.boss:null);
 let inside=null;
 for(const ex of D.exits)if(Math.hypot(p.x-ex.x,(p.y-ex.y)*1.4)<ex.r)inside=ex;
 for(const ex of D.exits){
  if(ex===inside){ex.prog+=dt/1.4;if(ex.prog>=1){leaveDungeon();return;}}
  else ex.prog=Math.max(0,ex.prog-dt);
 }
}

/* ============================ update ============================ */
function update(dt){
 if(G.cmd&&G.role!=='strat'&&!(Net.room&&Party.members().length>1))dt*=.5;
 G.clk+=dt;Party.tick(dt);
 G.opT=(G.opT||0)-dt;if(G.opT<=0){G.opT=1;checkOps();}
 if(G.trans){updateTrans(dt);if(G.trans&&G.trans.ph<2)return;}
 if(G.zone==='world')G.t+=dt;
 const p=G.p,S=G.S,D=G.zone==='dg'?G.dg:null;
 let ix=0,iy=0;
 if(G.bot){ix=G.bot.x;iy=G.bot.y;}
 else if(G.cmd){const cs=760/Z*dt;let px=0,py=0;if(keys['a']||keys['arrowleft'])px--;if(keys['d']||keys['arrowright'])px++;if(keys['w']||keys['arrowup'])py--;if(keys['s']||keys['arrowdown'])py++;G.ccx+=px*cs;G.ccy+=py*cs;
  if(G.role!=='strat'){const h=Squad.heroAI();ix=h.x;iy=h.y;}}
 else{
  if(keys['a']||keys['arrowleft'])ix-=1;if(keys['d']||keys['arrowright'])ix+=1;if(keys['w']||keys['arrowup'])iy-=1;if(keys['s']||keys['arrowdown'])iy+=1;
  if(joy){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,m=Math.hypot(dx,dy);if(m>8){ix=dx/Math.max(m,50)*Math.min(1,m/50);iy=dy/Math.max(m,50)*Math.min(1,m/50);}}
  if(typeof R3D!=='undefined'){R3D.tick(dt);[ix,iy]=R3D.steer(ix,iy);}
 }
 if(p.down){ix=iy=0;p.inv=99;partyUpdateDown(dt);if(G.state!=='play')return;}
 if(G.state!=='play'){ix=iy=0;p.inv=Math.max(p.inv,.5);} // a menu is open: the shared world keeps running, you are safe
 const m=Math.hypot(ix,iy);if(m>1){ix/=m;iy/=m;}
 {const rk=(p.rootT||0)>G.clk?0:(p.slowT||0)>G.clk?.6:1;p.vx=ix*S.speed*rk;p.vy=iy*S.speed*rk;}
 if(G.dodge&&G.state==='play')Dodge.move(p,dt); // dodge dash (47b_dodge.js)
 {const sp0=Math.hypot(p.vx,p.vy);if(sp0>5){const o=p.walk||0;p.walk=o+sp0*dt*.05*moveProf(G.hero).cad;if(Math.floor(p.walk/Math.PI)!==Math.floor(o/Math.PI)&&G.fx.length<300)spark(p.x,p.y-1,G.zone==='dg'?'#6a6258':'#8a7a58',2,34);}}
 const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
 if(D){if(dgWalk(D,nx,p.y,13,7))p.x=nx;if(dgWalk(D,p.x,ny,13,7))p.y=ny;}else{p.x=nx;p.y=ny;Terrain.collide(p,13,false,dt);}
 if(m>.12){const vert=p.dir==='f'||p.dir==='b';if(Math.abs(iy)>Math.abs(ix)*(vert?.82:.98))p.dir=iy>0?'f':'b';else{p.dir='s';}if(Math.abs(ix)>.15){const nf=ix>0?1:-1;if(nf!==p.face&&!(p.atkT>0))p.pv=.12;if(!(p.atkT>0))p.face=nf;}}
 p.atkT=Math.max(0,(p.atkT||0)-dt);p.pv=Math.max(0,(p.pv||0)-dt);
 p.inv=Math.max(0,p.inv-dt);p.flash=Math.max(0,p.flash-dt);G.shake=Math.max(0,G.shake-dt);
 if(S.regen)p.hp=Math.min(S.maxhp,p.hp+S.regen*dt);
 if(D)G.curRoom=dgRoomAt(D,p.x,p.y);
 if(G.S.efx.ward&&!p.down){G.wardT=(G.wardT===undefined?3:G.wardT)-dt;if(G.wardT<=0){G.wardT=Math.max(6,16-2*G.S.efx.ward);G.shield=G.S.maxhp*.1*G.S.efx.ward;spark(p.x,p.y-22,'#9ac8ff',10,120);}}
 {const X=G.S.efx;if(X.aura&&!p.down){const R=110+18*X.aura,sl=Math.min(.5,.2+.08*X.aura);for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-p.x,(e.y-p.y)*1.3)<R){e.slow=Math.max(e.slow||0,.25);e.slowAmt=Math.max(e.slowAmt||0,sl);}}}
  if(X.deflect&&!p.down){const mx=Math.round(2+X.deflect);if(G.defl===undefined)G.defl=mx;G.deflT=(G.deflT||0)-dt;if(G.deflT<=0&&G.defl<mx){G.defl++;G.deflT=1.8;}for(const s of G.eshots){if(G.defl<=0)break;if(s.life>0&&Math.hypot(s.x-p.x,s.y-(p.y-22))<95){s.life=0;G.defl--;spark(s.x,s.y,'#bfe4ff',6,110);}}}}
 if(G.role==='strat'){const an=Squad.anchor();p.x+=(an.x-p.x)*Math.min(1,dt*2);p.y+=(an.y-p.y)*Math.min(1,dt*2);p.hp=G.S.maxhp;}
 if(!p.down&&G.state==='play'&&G.role!=='strat')updateWeapons(dt);
 if(!D)updateSpawner(dt);
 if(G.fol)Party.updateProxies(dt);else updateEnemies(dt);
 updateShots(dt);updateFx(dt);Squad.update(dt);Mission.update(dt);Terr.update(dt);Watch.update(dt);Gear.update(dt);Threat.update(dt);Champ.update(dt);Fusion.check();Spell.update(dt);Eco.update(dt);Base.update(dt);
 if(G.state!=='play')return;
 if(G.role!=='strat')updatePickups(dt);
 if(G.state!=='play')return;
 if(D)updateDungeon(dt);else{if(G.role!=='strat')updatePortals(dt);updateSupplyPost(dt);}
 if(G.role==='strat')stratCheckEnd();
 if(G.state!=='play')return;
 if(G.banner){G.banner.t-=dt;if(G.banner.t<=0)G.banner=null;}
 G.uiT=(G.uiT||0)-dt;if(G.uiT<=0){G.uiT=.5;if($('#cmdbar')&&$('#cmdbar').style.display!=='none')Squad.syncUI();}
 const tx=(G.cmd?G.ccx:p.x)-W/2/Z,ty=(G.cmd?G.ccy:p.y-22)-H/2/Z;G.cam.x+=(tx-G.cam.x)*Math.min(1,dt*8);G.cam.y+=(ty-G.cam.y)*Math.min(1,dt*8);
 updateAmbient(dt);Tut.update();
}
function updateAmbient(dt){if(LowFx.on()){if(G.amb)G.amb.length=0;return;}
 const a=G.amb,vw=W/Z,vh=H/Z;
 const bi=G.zone==='dg'?-1:biomeAt(G.p.x,G.p.y);
 const want=G.zone==='dg'?26:bi===1?34:bi===2?38:bi===0?22:20;
 while(a.length<want)a.push({x:G.cam.x+Math.random()*vw,y:G.cam.y+Math.random()*vh,vx:rand(-8,8),vy:rand(-14,-2),ph:Math.random()*TAU,s:rand(1,2.6),z:rand(.6,1.2)});
 for(const q of a){q.ph+=dt;q.x+=(q.vx+Math.sin(q.ph*1.3)*9)*dt;q.y+=q.vy*dt;
  if(q.x<G.cam.x-30||q.x>G.cam.x+vw+30||q.y<G.cam.y-30||q.y>G.cam.y+vh+30){q.x=G.cam.x+Math.random()*vw;q.y=G.cam.y+vh*(Math.random()<.5?1:Math.random());q.vy=rand(-14,-2);}}
 if(a.length>want)a.length=want;
}

/* strategist (multiplayer): the run ends when every hero has left the field */
function stratCheckEnd(){if(!Net.room||!G.ms||G.ms.mode==='horde'||G.ms.mode==='td')return;const hs=Party.others().filter(m=>m.pr.rl!=='st');if(!hs.length)return;
 if(G.t>5&&hs.every(m=>!m.pr.st||m.pr.ex))endRun(hs.some(m=>m.pr.ok));}
