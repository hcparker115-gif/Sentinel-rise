/* ============================ run end ============================ */
function endRun(success){
 if(!G||G.state==='ended')return;
 G.state='ended';Party.runEnded(success);
 ['levelup','pause'].forEach(id=>$('#'+id).classList.remove('show'));
 const kept=[],lost=[];let goldGain=0,sold=0,opr=null;
 const gres=Gear.finish(success);
 const cres=campaignResult(success),tres=Terr.finish(success),rrep=Roster.finish(success),erep=Eco.finish(success),rsrep=Research.finish(success);
 if(success&&G.mode!=='exped'){G.bonusGold=(G.bonusGold||0)+Math.round((60+G.ms.wave*15+(G.campZone||0)*40)*(G.mode==='td'?1.3:1));for(let i=0;i<(G.mode==='snd'?2:1)+Math.floor((G.campZone||0)/2);i++)G.backpack.push(rollItem(effT()+120,G.S.luck,.5,2));}
 if(success){opr=opsReward();goldGain+=opr.gold;for(const it of opr.items)G.backpack.push(it);if(opr.o.all){save.stats.lib=(save.stats.lib||0)+1;}}
 if(success){
  for(const it of G.backpack)sold+=Math.round(it.value*1.5);goldGain=G.gold+(G.bonusGold||0)+sold+(opr?opr.gold:0);
 }else{
  goldGain=Math.floor(G.gold*.25);
 }
 /* half the gold banks as gold, half becomes town resources; all of it also trains the champion */
 const TR=trialRewards(G.heat||0,G.trials);if(success&&TR.gold!==1)goldGain=Math.round(goldGain*TR.gold);
 let spoils=success&&!G.tut&&G.mode!=='hub'?Shards.roll(G.heat||0,G.campZone||0):null;if(success&&!G.tut)spoils=Bulwark.grant(spoils);else{G.memS=0;G.scrap=0;}
 const townRes={},hxp=Math.round((goldGain*.8+(G.level||1)*45)*(success?TR.xp:1));{const c=ensureCamp(),half=Math.floor(goldGain/2),per=Math.floor(half/2/4*Research.m('tithes',.06));goldGain-=half;for(const k of ECO_K){c.eco[k]=(c.eco[k]||0)+per;townRes[k]=per;}}
 save.gold+=goldGain;G.heroXpGain=hxp;if(typeof Champ!=='undefined')Champ.gain(G.hero.id,hxp);else{save.hxp=save.hxp||{};save.hxp[G.hero.id]=(save.hxp[G.hero.id]||0)+hxp;}
 const st=save.stats;st.runs++;st.kills+=G.kills;st.best=Math.max(st.best,Math.floor(G.t));if(success)st.extracts++;else st.deaths++;
 writeSave();
 G.result={success,kept,lost,goldGain,sold};
 const h=G.hero;
 const MN=MISSIONS[G.mode]||MISSIONS.exped,ttl=G.mode==='exped'?(success?'EXTRACTION COMPLETE':'EXPEDITION LOST'):(success?MN.name.toUpperCase()+' — VICTORY':MN.name.toUpperCase()+' — DEFEAT');
 const logE=WRLD.entr.filter(e=>!e.small&&!e.adv).map(e=>[e.cleared,'Delve: '+DUNGEONS[e.type].name]).concat(WRLD.camps.map(cp=>[cp.cleared,'Camp: '+campName(cp.type)])).concat([[G.bossDone,ENEMIES[WRLD.boss].name]]);
 const tick=ok=>ok?'<b style="color:#7fe0a0">✔</b>':'<b style="color:#8a8f98">○</b>';
 const loot=kept.length||lost.length?`<h2>${success?'Salvage secured':'Salvage lost'}</h2><div class="loot">${(success?kept:lost).map(it=>itemCard(it).replace('class="item','class="item '+(success?'':'lost'))).join('')}</div>`:(sold?'<div class="note">Loot sold for '+sold+' gold</div>':'');
 $('#sumbox').innerHTML=`<div class="sum-head"><h1 class="${success?'win':'lose'}">${ttl}</h1><div class="sum-sub">${MN.name} · ${ZONES[G.campZone||0].name} — ${WRLD.name}</div></div>
 <div class="sumgrid"><div><b>${mmss(G.t)}</b><span>Time</span></div><div><b>${G.kills}</b><span>Slain</span></div><div><b>${G.dgCleared}</b><span>Dungeons cleared</span></div><div><b>${goldGain}</b><span>Gold ${success?'banked':'kept (25%)'}</span></div></div>
 <div class="sum-cols"><section><h2>War map</h2>${campaignSummary(cres)}${Terr.summary(tres)}
  <h2>Rewards</h2><div class="note">Half your gold became town supplies: ${ECO_K.map(k=>townRes[k]+RES[k].icon).join(' ')} · ${G.hero.name} gained ${hxp} champion XP</div>${success&&G.bonusGold?`<div class="note">Boss &amp; dungeon bonus: +${G.bonusGold} gold</div>`:''}${Shards.summary(spoils)}${G.heat?`<div class="note" style="color:#ffb0a0">Hollow Trials · heat ${G.heat}: ${G.trials.map(k=>TRIALS[k].i+' '+TRIALS[k].n).join(', ')}</div>`:''}${loot}</section>
 <section><h2>Expedition</h2><div class="note">${success?`${h.name} is recalled to Sentinel Rise with the salvage.`:`${h.name} falls in ${G.zone==='dg'?G.dg.def.name:WRLD.name}. The backpack is lost to the dark.`}</div>${Gear.summary(gres)}${Eco.summary(erep)}${Roster.summary(rrep)}${Research.summary(rsrep)}
  ${opr?opsSummary(opr):''}
  ${G.mode==='exped'?`<details class="sum-log"><summary>Delves &amp; camps · ${logE.filter(q=>q[0]).length}/${logE.length} cleared</summary><div>${logE.map(q=>tick(q[0])+' '+q[1]).join('<br>')}</div></details>`:''}</section></div>
 <button class="big" id="toHub">Return to Sentinel Rise</button>`;
 $('#summary').classList.add('show');Squad.syncUI();
}
$('#sumbox').addEventListener('click',e=>{if(e.target.id==='toHub'){$('#summary').classList.remove('show');G=null;showHub();}});
$('#resume').onclick=()=>setPause(false);
$('#abandon').onclick=()=>{$('#pause').classList.remove('show');if(G&&G.tut){Tut.quit();return;}if(G){G.state='play';endRun(false);}};

/* ============================ hub UI (see 58_hub.js) ============================ */
/* ============================ loop ============================ */
let last=performance.now();
function frame(ts){
 requestAnimationFrame(frame);
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(G&&window.__mpbot&&G.state!=='ended')botDecide({god:window.__mpgod,extract:false,dungeon:window.__mpdg!=null?+window.__mpdg:undefined},0);
 if(G){if(Party.lvPause&&Party.lvPause())Party.tick(dt);else if(G.state==='play'||(Party.active()&&(G.state==='levelup'||G.state==='paused')))update(dt);render();}
}
requestAnimationFrame(frame);
renderHub();

/* ============================ dev / test hooks ============================ */
function botDecide(opts,i){
   if(G.state==='levelup'){chooseOption(0);}
   if(opts.god)G.p.inv=1;
   let vx=0,vy=0;const p=G.p,hurt=p.hp/G.S.maxhp<.45&&!opts.god;
   const D=G.zone==='dg'?G.dg:null,ne=nearest(p.x,p.y,700);
   const steer=(t)=>{const w=D?dgTarget(D,p,t):t;const dx=w.x-p.x,dy=w.y-p.y,d=Math.hypot(dx,dy)||1;vx+=dx/d;vy+=dy/d;};
   if(ne){const dx=ne.x-p.x,dy=ne.y-p.y,d=Math.hypot(dx,dy)||1;const dir=hurt?-1:(d>70?1:-.2);if(D&&dir>0)steer(ne);else{vx+=dx/d*dir;vy+=dy/d*dir;}}
   if(D){
    if(!ne){
     const ch=G.chests.find(c=>!c.open&&dgRegion(D,c.x,c.y)===dgRegion(D,p.x,p.y));
     const live=G.enemies.filter(e=>!e.dead);
     if(ch)steer(ch);
     else if(live.length&&!D.bossDead){let b=null,bd=1e12;for(const e of live){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<bd){bd=d;b=e;}}steer(b);}
     else if(G.chests.some(c=>!c.open)){steer(G.chests.find(c=>!c.open));}
     else steer(D.exits[D.exits.length-1]);
    }
   }else{
    const open=G.portals.find(pt=>pt.life>0);
    if(opts.dungeon!==undefined&&!G.dgCleared&&!opts.dungeonDone){const en=WRLD.entr[opts.dungeon];const dx=en.x-p.x,dy=en.y-p.y,d=Math.hypot(dx,dy)||1;vx=dx/d;vy=dy/d;}
    else if(open&&opts.extract!==false){const dx=open.x-p.x,dy=open.y-p.y,d=Math.hypot(dx,dy)||1;vx=dx/d;vy=dy/d;}
    else if(!ne){vx+=Math.cos(G.clk*.2)*.6;vy+=Math.sin(G.clk*.23)*.6;}
   }
   const m=Math.hypot(vx,vy)||1;G.bot={x:vx/m,y:vy/m};
   if(opts.trace&&i%150===0){(G.trace=G.trace||[]).push([Math.round(p.x),Math.round(p.y),G.curRoom,ne?ne.id:'-',G.enemies.filter(e=>!e.dead).length,G.enemies.filter(e=>!e.dead&&e.dormant).length,Math.round(G.bot.x*10)/10,Math.round(G.bot.y*10)/10]);}
}
window.__game={botDecide,flush(){let n=0;while(G&&G.trans&&n++<999)updateTrans(.1);},get G(){return G;},get W(){return WRLD;},save:()=>save,startRun,update,render,chooseOption,endRun,enterDungeon,leaveDungeon,
 bot(sec,opts){
  opts=opts||{};if(!G)startRun();
  const steps=Math.round(sec*30);
  for(let i=0;i<steps&&G&&G.state!=='ended';i++){
   botDecide(opts,i);
   try{update(1/30);}catch(e){console.error(e);throw e;}
  }
  G.bot=null;return {t:Math.round(G.t),clk:Math.round(G.clk),zone:G.zone,level:G.level,kills:G.kills,hp:Math.round(G.p.hp),state:G.state,enemies:G.enemies.length,gold:G.gold,backpack:G.backpack.length,dg:G.dgCleared,weapons:G.weapons.map(w=>w.id+':'+w.lvl).join(','),thr:+(G.thr||1).toFixed(2),ms:G.ms?{mode:G.ms.mode,wave:G.ms.wave,phase:G.ms.phase,salv:Math.floor(G.ms.salv),structs:G.ms.structs.length,beacon:G.ms.beacon?Math.round(G.ms.beacon.hp):null,marks:G.ms.marks.filter(m=>!m.dead).length+'/'+G.ms.marks.length,res:G.ms.res}:null,base:G.eco?{guards:(G.guards||[]).filter(g=>!g.dead).length+'/'+(G.guards||[]).length,garr:(G.allies||[]).filter(a=>!a.dead&&a.garr!==undefined).length,walls:(G.walls||[]).length,asl:G.asl?G.asl.r:null,aslN:G.aslN||0,es:+Squad.es().toFixed(2),ally1:G.allies&&G.allies[0]?Math.round(G.allies[0].maxhp)+'/'+Math.round(G.allies[0].dmg):null,ok:window.__bok,sites:Base.sites().map(s=>s.type+':'+(s.built?'done':Math.round(s.prog*100)+'%')+':q'+(s.queue?s.queue.length:0)).join(' '),levies:Base.levies(),pop:Base.pop(),cap:Eco.cap(),tech:(save.camp.tech||[]).join(','),age:Ages.cur(),ageRes:G.eco.ageRes?Math.ceil(G.eco.ageRes.t):null,zp:+zonePressure().toFixed(2),theme:G.asl?G.asl.theme:null}:null,eco:G.eco?{stock:Object.fromEntries(Object.entries(G.eco.stock).map(([k,v])=>[k,Math.floor(v)])),got:G.eco.got,pop:Eco.pop(),cap:Eco.cap(),nodes:G.nodes.map(n=>n.kind[0]+Math.round(n.amt)).join(' ')}:null,allies:(G.allies||[]).filter(a=>!a.dead).length,ab:G.abUses||0,sp:G.spUses||0,akills:(G.allies||[]).reduce((t,a)=>t+(a.kills||0),0),apos:(G.allies||[]).map(a=>[Math.round(a.x),Math.round(a.y),a.ord.k]),hp0:[Math.round(G.p.x),Math.round(G.p.y)],camp:save.camp.prog.join(','),terr:G.terr?Math.round(Terr.share()*100):null,bo:[window.__bo,window.__bo2,window.__ea],gap:G.terr?Terr.recallGap():null,anch:G.portals.map(p=>Terr.stateAt(p.x,p.y)).join('')+'|'+(G.dormant?Terr.stateAt(G.dormant.x,G.dormant.y):'-'),carry:G.carry?JSON.stringify(G.carry):null,np:G.nextPortal,pw:Math.round(playerPower()),gearL:Object.keys(G.gear).filter(k=>G.gear[k]).map(k=>k+':'+G.gear[k].name).join('|'),forge:Gear.forges().length+':'+JSON.stringify(Gear.forges()[0]&&Gear.forges()[0].br||{})+':sp'+JSON.stringify(G.eco&&G.eco.sp||{}),carry:G.carry?JSON.stringify(G.carry):null,at:JSON.stringify(G.S.at),clear:G.mhN&&G.t?+((G.dmgDealt/G.t)/(G.mhS/G.mhN)).toFixed(2):null,mobHp:G.mhN?Math.round(G.mhS/G.mhN):null,thO:+(G.thrO||1).toFixed(2),thD:+(G.thrD||1).toFixed(2),ttk:G.ttkN?+(G.ttkS/G.ttkN).toFixed(2):null,pb:(()=>{const S=G.S;let dps=0;for(const w of G.weapons){if(w.id==='shard'||!WEAPONS[w.id])continue;const ws=wstat(w);dps+=ws.dmg/Math.max(.15,ws.cd);}const t=G.t||0;return {dps:Math.round(dps*(1+S.crit*.8)),ehp:Math.round(S.maxhp*(1+S.armor/80)),arm:+S.armor.toFixed(1),hp:Math.round(S.maxhp),dmg:+S.dmg.toFixed(2),haste:+S.haste.toFixed(2),crit:+S.crit.toFixed(2),exp:Math.round(60*1.45*Math.sqrt((1+t/150)*(1+t/450))),w:G.weapons.length,efx:Object.keys(S.efx).map(k=>k+':'+(+S.efx[k].toFixed(2))).join(' ')};})(),dmgIn:Math.round(G.dmgIn||0),minHp:+(G.minHp===undefined?1:G.minHp).toFixed(2),maxhp:Math.round(G.S.maxhp)};
 }};
(function(){
 const q=new URLSearchParams(location.search);
 if(q.get('hero')){const id=q.get('hero');if(HEROES[id]){if(!save.unlocked.includes(id))save.unlocked.push(id);save.hero=id;selHero=id;}}
 if(q.get('gear')){window.__autoshop=1;window.__gearN=+q.get('gear');}
 if(q.get('tab')){tab=q.get('tab');renderHub();}
 if(q.get('sim')){
  const out=$('#testout');let res={};
  try{
   if(q.get('mock')){const n=+q.get('mock');Net.room={presence(){return Promise.resolve();},leave(){return Promise.resolve();}};const mk=i=>({peer:'p'+i,isMe:false,sameTab:false,presence:{n:'Ally'+i,hr:['orc','druid','paladin'][i%3],gs:20,jt:i+2,st:1,x:140*i,y:70,z:'w',f:1,d:'s',hp:80,mh:100,lv:3,fr:[1,0,'blade']}});Net.setPeers([{peer:'me',isMe:true,sameTab:true,presence:{jt:1,n:'Me',st:1,hr:save.hero,gs:10}}].concat(Array.from({length:n},(_,i)=>mk(i+1))));}
   {const c=ensureCamp();if(q.get('bld')){const l=+q.get('bld');for(const k in c.bld)c.bld[k]=l;c.prog=[100,100,100,100,0].map((v,i)=>i<l-1?100:0);c.unl=5;}if(q.get('age')!==null)c.age=+q.get('age');if(q.get('noterr'))window.__noTerr=1;if(q.get('old'))window.__old=1;if(q.get('terrz')){const z=+q.get('terrz');c.terr[z]=null;}}
   __game.startRun({seed:q.get('seed')?+q.get('seed'):undefined,keepSeed:true,mission:q.get('mission')||'exped',zone:q.get('zone')?+q.get('zone'):0,role:q.get('role')||'hero'});
   if(q.get('cmd')==='1'&&!G.cmd)Squad.toggle();if(q.get('autobuild'))window.__autob=1;if(window.__gearN){G.gold+=500*window.__gearN;if(G.pendOpts)Gear.pickPendant(0);Gear.autoBuy();Gear.autoBuy();}if(q.get('asl'))G.aslT=+q.get('asl');if(q.get('base')&&G.eco){for(const k in G.eco.stock)G.eco.stock[k]=900;const ok=[['library',-60,-260],['range',-420,-60],['market',-80,-40]].map(([t,x,y])=>Squad.build(t,x,y,true));window.__bok=ok;G.__base=1;if(q.get('agego')){save.gold+=20000;const cc=ensureCamp();cc.res.ore+=5;cc.res.crystal+=5;cc.res.relic+=2;window.__ago=Ages.advanceField();}}if(q.get('autoab'))window.__autoab=1;if(q.get('autosp'))window.__autosp=1;if(q.get('bout')){G.ms.salv=500;const c=Terr.center(+q.get('bout'));window.__bo=Squad.build('outpost',c.x,c.y,true);window.__bo2=Squad.build('outpost',Terr.center(20).x,Terr.center(20).y,true);G.cmd=true;G.ccx=0;G.ccy=0;Squad.ui('anchor');window.__ea=G.portals.length;if(q.get('tp'))G.cmd=false;}if(q.get('ord')){const [ox,oy]=q.get('ord').split(',').map(Number);Squad.ui('all');Squad.orderSel('move',ox,oy);}
   if(q.get('efx')){G.S.efx={};q.get('efx').split(',').forEach(s=>{const [k,v]=s.split(':');G.S.efx[k]=+v;});}
   if(q.get('weapons'))q.get('weapons').split(',').forEach(id=>{if(!G.weapons.some(w=>w.id===id))G.weapons.push({id,lvl:+q.get('wl')||3,t:.2,a:0});});
   if(q.get('wl')&&!q.get('weapons'))G.weapons.forEach(w=>w.lvl=+q.get('wl'));
   if(q.get('enter')!==null&&q.get('enter')!==''&&q.get('enter')!==undefined){__game.enterDungeon(WRLD.entr[+q.get('enter')]);__game.flush();}
   if(q.get('tower')){render();const t=WRLD.tw;if(t){G.p.x=t.x-60;G.p.y=t.y+90;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-40-H/2/Z;}}
   if(q.get('artsheet')){const cv=document.createElement('canvas');cv.width=1280;cv.height=2200;cv.style.cssText='position:fixed;left:0;top:0;z-index:99;background:#5a6a3a';document.body.appendChild(cv);const x=cv.getContext('2d');let px=10,py=10,rh=0;for(const k of ['anchor','supply','tower','oak','birch','stone','fence','wagon','crate','lantern','banner','wheat','oak2','conifer','fern','log','column','rootarch','marker','lamp2','ward','waystation','sanctum','willow','reeds','stump','post','lamp','rail','basket','culvert','gate','wtower','crucible','exhaust','lift','cart','anvil','rack','pipe','orecrate','basalt','slag','shrub','breach','bastion','stabilizer','rubble','buttress','crystal','pillar','barricade','case','relief','bnrpole']){const im=PROP['z_'+k];if(px+im.width>1270){px=10;py+=rh+10;rh=0;}x.drawImage(im,px,py);px+=im.width+14;rh=Math.max(rh,im.height);}}
   if(q.get('perf')){const N=+q.get('perf'),ids=Object.keys(ENEMIES).filter(k=>!ENEMIES[k].boss&&!ENEMIES[k].elite);G.t=+q.get('pt')||300;G.p.hp=G.S.maxhp=99999;
    for(const id of ['axe','lance','volley','meteor','thorn','slam','sun','nova'])if(!G.weapons.some(w=>w.id===id)&&WEAPONS[id])G.weapons.push({id,lvl:6,t:.2,a:0});
    for(let i=0;i<N;i++){const a=Math.random()*TAU,d=140+Math.random()*320;G.enemies.push(makeEnemy(ids[i%ids.length],G.p.x+Math.cos(a)*d,G.p.y+Math.sin(a)*d*.8));}
    let tu=0,tr=0,mx=0,fr=0;const F=+q.get('pf')||240;
    setTimeout(()=>{G.state='play';for(let i=0;i<F;i++){G.bot={x:Math.cos(i*.05),y:Math.sin(i*.05)};G.p.hp=99999;
     if(G.state==='levelup')__game.chooseOption(0);const a=performance.now();update(1/30);const b=performance.now();render();document.querySelector('canvas').getContext('2d').getImageData(0,0,1,1);const c2=performance.now();tu+=b-a;tr+=c2-b;mx=Math.max(mx,c2-a);fr++;
     if(i%20===0)for(let k=0;k<30;k++)G.enemies.push(makeEnemy(ids[k%ids.length],G.p.x+(Math.random()-.5)*600,G.p.y+(Math.random()-.5)*480));}
    window.__perf={frames:fr,updMs:+(tu/fr).toFixed(2),rndMs:+(tr/fr).toFixed(2),worst:+mx.toFixed(1),enemies:G.enemies.length,fx:G.fx.length,texts:G.texts.length,shots:G.shots.length,kills:G.kills};G.state='paused';console.log('PERF '+JSON.stringify(window.__perf));},3000);}
   if(q.get('rigsheet')){const cv=document.createElement('canvas');cv.width=1280;cv.height=720;cv.style.cssText='position:fixed;left:0;top:0;z-index:99';document.body.appendChild(cv);const x=cv.getContext('2d');
    x.fillStyle='#6f7f4c';x.fillRect(0,0,1280,720);x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(let gx=0;gx<1280;gx+=40){x.beginPath();x.moveTo(gx,0);x.lineTo(gx,720);x.stroke();}
    const id=q.get('rig')||'aldric',D=RIG.defs[id],PI=Math.PI,ks=RIG.ATK[D.B.atk].keys,kt=[ks[1].t,ks[2].t,ks[3].t];
    const SH={
     review1:['overview: idle (3/4) / walk side contact / walk back-3/4 passing',[{yaw:.5,t:1},{yaw:PI/2,m:1,spd:160,ph:0},{yaw:3*PI/4,m:1,spd:160,ph:.25}]],
     review2:['attack ('+D.B.atk+', front 3/4): wind-up / strike / follow-through',kt.map(u=>({yaw:PI/4,at:u}))],
     review3:['hurt / attack side view / downed',[{yaw:PI/4,ht:.06},{yaw:PI/2,at:kt[1]},{yaw:PI/4,dn:1}]],
     walk_front:['walk front 3/4: contact / passing / push-off',[0,.25,.4].map(ph=>({yaw:PI/4,m:1,spd:160,ph}))],
     walk_side:['walk side: contact / passing / push-off',[0,.25,.4].map(ph=>({yaw:PI/2,m:1,spd:160,ph}))],
     atk_side:['attack side: wind-up / strike / follow-through',kt.map(u=>({yaw:PI/2,at:u}))],
     atk_walk:['attack while walking (3/4)',[{yaw:PI/4,m:1,spd:160,ph:.1,at:kt[0]},{yaw:PI/4,m:1,spd:160,ph:.2,at:kt[1]},{yaw:PI/4,m:1,spd:160,ph:.35,at:.8}]],
     death:['downed: buckle / topple / ground',[.3,.6,1].map(dn=>({yaw:PI/4,dn}))]};
    const sh=SH[q.get('rigsheet')]||SH.review1,dh=+q.get('dh')||360,chk=RIG.check(id);
    x.fillStyle='#fff';x.font='bold 22px Georgia';x.fillText(id+' — '+sh[0],20,36);x.font='14px monospace';x.fillText('checks: '+JSON.stringify(chk),20,60);
    x.strokeStyle='rgba(30,20,10,.55)';x.lineWidth=2;x.beginPath();x.moveTo(0,660);x.lineTo(1280,660);x.stroke();
    sh[1].forEach((f,i)=>{RIG.draw(x,id,{x:0,y:0,vx:0,vy:0,_force:f},230+i*410,660,dh,1,{joints:q.get('jt')==='1'});});
    window.__bal={check:chk};
   }
   if(q.get('nothr'))window.__nothr=1;
   if(q.get('balance')){const rows=[];const tiers=[['bare',null],['commonish',[0,0]],['mid',[2,300]],['epic',[3,500]],['leg',[4,700]],['maxed',[4,1500]]];
    const kinds=Object.keys(ENEMIES).filter(k=>!ENEMIES[k].boss&&!ENEMIES[k].elite);const base=kinds.reduce((a,k)=>a+ENEMIES[k].hp,0)/kinds.length,bd=kinds.reduce((a,k)=>a+ENEMIES[k].dmg,0)/kinds.length;
    for(const [nm,cfg] of tiers){const gear={};for(const sl of SLOTS){gear[sl]=null;}
     if(cfg){for(const sl of SLOTS){let it=null;for(let k=0;k<400&&!it;k++){const c=rollItem(cfg[1],0,0,cfg[0]);if(c.slot===sl)it=c;}if(it)gear[sl]=it;}}
     G.gear=gear;G.passives={};const lv=nm==='bare'?0:nm==='commonish'?2:nm==='mid'?5:nm==='epic'?9:nm==='leg'?14:25;G.weapons=['blade','axe','lance','volley','meteor','thorn'].slice(0,nm==='bare'?1:nm==='commonish'?2:nm==='mid'?3:nm==='epic'?4:nm==='leg'?5:6).map(id=>({id,lvl:nm==='maxed'?6:nm==='leg'?5:3,t:.2,a:0}));
     const P=['might','haste','vigor','ward','swift'];for(let i=0;i<lv;i++)G.passives[P[i%5]]=Math.min(5,(G.passives[P[i%5]]||0)+1);
     const S=calcStats();const dps=G.weapons.reduce((a,w)=>{const d=WEAPONS[w.id],ws={dmg:d.dmg*(1+.2*(Math.min(w.lvl,6)-1))*(w.up?w.up.dm:1)*S.dmg,cd:d.cd*Math.pow(.92,Math.min(w.lvl,6)-1)*(w.up?Math.max(.4,w.up.cd):1)/S.haste};return a+ws.dmg*(1+S.crit)/ws.cd;},0);
     const ehp=S.maxhp*(1+S.armor/80);const row={nm,dmg:+S.dmg.toFixed(2),haste:+S.haste.toFixed(2),crit:+S.crit.toFixed(2),maxhp:Math.round(S.maxhp),armor:+S.armor.toFixed(1),speed:+S.speed.toFixed(0),dps:Math.round(dps),ehp:Math.round(ehp)};
     G.S=S;G.t=0;const pw=playerPower();row.pw=Math.round(pw);
     /* real damage gear effects add on a target hit ~1.5 times a second (burn, stacking poison, shock arcs, kill blasts) */
     const X=S.efx,O=window.__old,h=1.5,f=k=>X[k]||0,tf=1+(f('burn')?(O?.45:.3)*f('burn')/h:0)+(f('psn')?Math.min(5,4*Math.min(.9,.3+.12*f('psn'))*h)*(O?.14:.05)*f('psn')/h:0)+(f('shock')?(O?Math.min(.7,.18*f('shock')):Math.min(.45,.15*f('shock'))):0)+.06*f('blast');
     row.fx=Object.keys(X).map(k=>k+':'+X[k].toFixed(1)).join(' ');row.trueFx=+tf.toFixed(2);
     for(const t of [0,180,360,600]){G.t=t;G.thrAt=undefined;const th=threatMul(),hs=(1+t/150)*(G.thrO||th),dm=bd*(1+t/450)*(G.thrD||Math.pow(th,.75));row['t'+t]=`hp x${(G.thrO||th).toFixed(2)} ttk ${(base*hs/(dps*tf)).toFixed(2)}s · hitsToDie ${(ehp/dm).toFixed(0)}`;}
     rows.push(row);}
    G.gear=Object.assign({},save.equipped);G.passives={};window.__bal={balance:rows,baseHp:Math.round(base),baseDmg:+bd.toFixed(1)};}
   if(q.get('lm')){render();const t=(WRLD.lms||[]).find(l=>l.k===q.get('lm'));if(t){G.p.x=t.x-60;G.p.y=t.y+90;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-40-H/2/Z;}}
   if(q.get('ent')){const e=WRLD.entr.find(e=>e.type===q.get('ent'));if(e){G.p.x=e.x-80;G.p.y=e.y+100;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-40-H/2/Z;}}
   if(q.get('anchor')){update(.05);const d=G.dormant;G.p.x=d.x-120;G.p.y=d.y+40;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-40-H/2/Z;if(q.get('anchor')==='2'){G.nextPortal=0;update(.05);}}
   if(q.get('tp')){const [x,y]=q.get('tp').split(',').map(Number);G.p.x=x;G.p.y=y;G.cam.x=x-W/2/Z;G.cam.y=y-40-H/2/Z;}
   if(q.get('off'))for(const n of q.get('off').split(',')){const o=window[n]||eval(n);if(o&&o.update)o.update=()=>{};}
   if(q.get('trace2')){const sys={Squad,Base,Threat,Terr,Gear,Champ,Mission,Eco,Ability};for(const k in sys){const o=sys[k];for(const fn of Object.keys(o)){if(typeof o[fn]!=='function'||fn==='hud'||fn==='draw')continue;const f=o[fn];o[fn]=function(...a){if(G&&G.t>60)console.log('E '+k+'.'+fn);const r=f.apply(this,a);return r;};}}
    for(const n of ['updateEnemySpawns','spawnRing','spawnPos','makeEnemy','killEnemy','hitEnemy','hurtPlayer','applyStatus','pickType','spawnOK'])if(typeof window[n]==='function'){const f=window[n];window[n]=function(...a){if(G&&G.t>60)console.log('F '+n);return f.apply(this,a);};}}
   res=__game.bot(+q.get('sim'),{extract:q.get('extract')!=='0',god:q.get('god')==='1',trace:!!q.get('dbg'),dungeon:q.get('dungeon')!==null?+q.get('dungeon'):undefined});
   if(q.get('camat')&&G){const [cx2,cy2]=q.get('camat').split(',').map(Number);G.cmd=true;G.ccx=cx2;G.ccy=cy2;G.cam.x=cx2-W/2/Z;G.cam.y=cy2-H/2/Z;Squad.tabC='eco';Squad.syncUI();}
   if(q.get('ccen')&&G&&G.cmd){G.ccx=G.p.x;G.ccy=G.p.y;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-H/2/Z;Squad.ui('all');}
   if(window.__bal)Object.assign(res,window.__bal);
   if(window.__perf)Object.assign(res,{perf:window.__perf});
   if(q.get('dbg')){res.entr=WRLD.entr.map(e=>[e.type,Math.round(e.x),Math.round(e.y)]);res.camps=WRLD.camps.map(c=>[c.type.id,Math.round(c.x),Math.round(c.y)]);res.boss=WRLD.boss;}
   if(q.get('dbg')&&G.dg){const D=G.dg;res.dbg={trace:G.trace,p:[Math.round(G.p.x),Math.round(G.p.y)],reg:dgRegion(D,G.p.x,G.p.y),rooms:D.rooms.map(r=>[r.x,r.y,r.w,r.h].map(Math.round)),corr:D.corr.map(r=>[r.x,r.y,r.w,r.h].map(Math.round)),en:G.enemies.slice(0,6).map(e=>[e.id,Math.round(e.x),Math.round(e.y),e.room,e.dormant?1:0])};}
   if(q.get('down')&&G.state==='play'){G.p.hp=1;hurtPlayer(50,null);res.down=!!G.p.down;if(q.get('down')==='2'){Party.ghosts.forEach(g=>{g.pr=Object.assign({},g.pr,{x:G.p.x+20,y:G.p.y+10,dn:0});});Net.peers.forEach(p=>{if(!p.isMe)p.presence=Object.assign({},p.presence,{x:G.p.x+20,y:G.p.y+10});});__game.bot(4,{});res.rvp=G.p.rvp;res.down2=!!G.p.down;res.hp=G.p.hp;}}
   if(q.get('ops')){WRLD.entr.forEach(e=>e.cleared=true);WRLD.camps.forEach(c=>c.cleared=true);G.bossDone=true;endRun(true);res.sum=$('#sumbox').innerText.replace(/\s+/g,' ').slice(0,420);res.stash=save.stash.length;}
   if(q.get('endwin')&&G.state==='play'){for(let i=0;i<+q.get('endwin');i++){G.state='play';endRun(true);if(i<+q.get('endwin')-1){__game.startRun({seed:5,keepSeed:true,mission:q.get('mission')||'exped',zone:ensureCamp().zone});}}res.eco2=JSON.stringify(save.camp.eco);res.roster=save.camp.roster.map(x=>x.name+':'+x.kind+':r'+x.rank+':xp'+x.xp+':p'+x.pend+':w'+x.wound).join(' | ');res.camp2=JSON.stringify(save.camp.prog)+' unl '+save.camp.unl+' mats '+save.camp.mats+' tier '+campTier()+' res '+JSON.stringify(save.camp.res)+' bp '+save.camp.bp.join(',')+' vets '+save.camp.vets.join(',')+' terr '+(save.camp.terr[0]||[]).join('')+' out '+JSON.stringify(save.camp.outposts);res.sum=$('#sumbox').innerText.replace(/\s+/g,' ').slice(0,300);}
   if(q.get('lv')&&G.state==='play')showLevelUp();
   if(q.get('freeze')&&G.state==='play')G.state='paused';
   if(G.state==='play'||G.state==='levelup'||G.state==='paused'){render();}
  }catch(e){res={error:String(e&&e.stack||e)};}
  if(q.get('draft'))Gear.draft();if(q.get('smith')){window.__autoshop=1;G.gold+=900;Gear.open();}
  if(q.get('ev')){try{res.ev=String(eval(q.get('ev')));}catch(er){res.ev='ERR '+er.message;}}
  out.textContent='RESULT '+JSON.stringify(res);out.style.display='block';
  document.title='sim:'+(res.error?'ERR':'OK');
 }
})();
