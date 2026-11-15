/* ============================ squad roster (XCOM-style) ============================
   Soldiers are persistent: name, class, rank & XP, perk picks, three gear slots (from the stash), and their look.
   Pick who deploys in the Squad tab. Soldiers earn XP from kills and missions, promote through six ranks
   (choosing one of two perks at each), and come back WOUNDED for two missions if they fall. */
const SQUAD_MAX=4;
const RANKS=['Recruit','Private','Corporal','Sergeant','Lieutenant','Captain'],RANKXP=[0,30,80,160,280,450];
const PERKS=[null,
 [{id:'tough',name:'Tough',d:'+20% HP'},{id:'sharp',name:'Sharp',d:'+15% damage'}],
 [{id:'quick',name:'Quick Hands',d:'+15% attack speed'},{id:'swift',name:'Fleet',d:'+15% move speed'}],
 [{id:'bulwark',name:'Bulwark',d:'Takes 20% less damage'},{id:'ruthless',name:'Ruthless',d:'+30% damage to elites and bosses'}],
 [{id:'medic',name:'Field Medic',d:'Heals nearby squadmates 2% HP/s'},{id:'veteran',name:'Battle-hardened',d:'+10% HP, damage and speed'}],
 [{id:'guard',name:'Hero\'s Guard',d:'+30% HP and damage while near the hero'},{id:'exec',name:'Executioner',d:'+50% damage to foes under 30% HP'}]];
const PERK={};for(const r of PERKS)if(r)for(const p of r)PERK[p.id]=p;
const ARMC=['#5d6c82','#9aa3b0','#6a5a44','#34466e','#7a3a32','#3e5a3a','#2a2a32','#b89a5a'],CLOC=['#2d4c8a','#8a2230','#3e5a2c','#5a3a7a','#6a5030','#26262a','#b08a30','#3a6a7a'],
 HAIRC=['#3a281c','#1a1410','#b0532a','#d8c890','#9a9a9a','#5a3a1a'],HSTY=['short','long','bald','topknot'],BEARD=[null,'short','full'];
const NAMES1=['Bram','Edda','Corin','Maela','Tobin','Ysolde','Garrick','Wren','Hale','Ondra','Piers','Rhosyn','Aldo','Senna','Corvus','Lyse','Dunstan','Ivy','Merrick','Talia','Orrin','Brenna','Fenwick','Isolt'];
const NAMES2=['Ashford','Thorne','Vale','Holloway','Marsh','Brightwater','Oakheart','Stone','Fairweather','Greaves','Hollin','Redfern','Blackwood','Lark','Coldwell','Ember'];
const Roster={
 list(){const c=ensureCamp();if(!c.roster){c.roster=[];this.add('militia');this.add('militia');for(const k of UNIT_ORDER.slice(0,(c.bld&&c.bld.barracks)||0))this.add(k);for(const v of c.vets||[]){const s=this.add(v);if(s){s.rank=1;s.xp=RANKXP[1];s.pend=1;}}c.vets=[];}return c.roster;},
 cap(){return 10;},
 raw(){return 2+((save.camp&&save.camp.bld.barracks)||0)+fr('squadsz');},
 size(){return Math.min(SQUAD_MAX,this.raw());},
 extra(){return Math.max(0,Math.min(3,this.raw()-SQUAD_MAX));},
 classes(){const l=(save.camp&&save.camp.bld.barracks)||0,o=['militia'].concat(UNIT_ORDER.slice(0,l));if(l&&hasBP('xbow'))o.push('xbow');if(l&&hasBP('knight'))o.push('knight');if(typeof Units!=='undefined')o.push(...Units.extra(l));return o.filter(k=>typeof Ages==='undefined'||Ages.unitOK(k));},
 cost(kind){return {militia:30,footman:60,spearman:70,mage:90,ranger:80,champion:160,xbow:100,knight:150,axeman:70,cleric:85,pyro:95,frost:95,storm:110,outrider:110}[kind]||60;},
 add(kind){const c=ensureCamp(),R=c.roster||(c.roster=[]);if(R.length>=this.cap())return null;
  const s={id:(c.sid=(c.sid||0)+1),name:pick(NAMES1)+' '+pick(NAMES2),kind,xp:0,rank:0,perks:[],pend:0,gear:{weapon:null,armor:null,trinket:null},look:{a:Math.floor(Math.random()*ARMC.length),c:Math.floor(Math.random()*CLOC.length),h:Math.floor(Math.random()*HAIRC.length),s:Math.floor(Math.random()*3),b:Math.floor(Math.random()*3)},deploy:false,wound:0,kills:0,missions:0};
  R.push(s);const dep=R.filter(x=>x.deploy).length;if(dep<this.size())s.deploy=true;return s;},
 deployed(){const R=this.list(),n=this.size();let d=R.filter(s=>s.deploy&&!s.wound);if(!R.some(s=>s.deploy))d=R.filter(s=>!s.wound);return d.slice(0,n);},
 has(s,p){return s.perks.includes(p);},
 /* stats a soldier brings into a mission (multipliers on the unit base) */
 mods(s){const m={hp:1,dmg:1,cd:1,spd:1,taken:1,armor:0},qm=1+.1*fr('squadgear');
  for(const k of ['weapon','armor','trinket']){const it=s.gear[k];if(!it)continue;for(const a of [it.base].concat(it.affixes)){const v=a.v*qm;
   if(a.k==='dmg')m.dmg+=v/100;else if(a.k==='hp')m.hp+=v/120;else if(a.k==='armor')m.armor+=v;else if(a.k==='haste')m.cd/=1+v/100;else if(a.k==='speed')m.spd+=v/100;else if(a.k==='crit')m.dmg+=v/220;else if(a.k==='regen')m.hp+=v*.05;}}
  m.taken*=80/(80+m.armor*6);
  const P=p=>this.has(s,p);if(P('tough'))m.hp*=1.2;if(P('sharp'))m.dmg*=1.15;if(P('quick'))m.cd/=1.15;if(P('swift'))m.spd*=1.15;if(P('bulwark'))m.taken*=.8;if(P('veteran')){m.hp*=1.1;m.dmg*=1.1;m.spd*=1.1;}
  const rk=1+.06*s.rank;m.hp*=rk;m.dmg*=rk;return m;},
 /* end of mission: XP, kills, wounds, promotions */
 finish(success){if(!G.allies||!Squad.leadsSquad())return null;const R=this.list(),rep=[];const here=new Set();
  for(const a of G.allies.concat(G.fallen||[])){if(!a.sol||here.has(a.sol))continue;const s=R.find(x=>x.id===a.sol);if(!s)continue;here.add(s.id);s.missions++;s.kills+=a.kills||0;const gain=(a.dead?4:10)+(a.kills||0)*2+(success?6:0);s.xp+=gain;
   let promo=0;while(s.rank<5&&s.xp>=RANKXP[s.rank+1]){s.rank++;s.pend++;promo++;}if(a.dead)s.wound=2;rep.push({s,gain,promo,dead:!!a.dead});}
  for(const s of R)if(!here.has(s.id)&&s.wound>0)s.wound--;return rep;},
 summary(rep){if(!rep||!rep.length)return '';return `<div class="note" style="text-align:left;display:inline-block;line-height:1.5"><b style="color:#c8f0d0">Squad report</b><br>${rep.map(r=>`${r.dead?'<span style="color:#e89a8a">✚ wounded</span>':'✔'} ${esc(r.s.name)} (${UNITS[r.s.kind].name}) +${r.gain} XP${r.promo?` · <b style="color:#ffd98a">promoted to ${RANKS[r.s.rank]}!</b>`:''}`).join('<br>')}</div>`;},
 lookCode(l){return ((((l.a*8+l.c)*6+l.h)*4+l.s)*3)+(l.b||0);},
 lookOf(code){const b=code%3;code=(code-b)/3;const s=code%4;code=(code-s)/4;const h=code%6;code=(code-h)/6;const c=code%8;const a=(code-c)/8;return {a,c,h,s,b};}};
/* skins tinted by a soldier's look (cached) */
const LOOKC=new Map();
function lookSkin(id,look){const key=id+'|'+Roster.lookCode(look);let s=LOOKC.get(key);if(s)return s;const D=RIG.defs[id],mx=RIG.util.mixHex,A=ARMC[look.a]||ARMC[0],Cc=CLOC[look.c]||CLOC[0];
 const pal=Object.assign({},D.skin.pal,{armor:A,armorHi:mx(A,'#ffffff',.42),armorDk:mx(A,'#000000',.42),mail:mx(A,'#000000',.22),cloth:Cc,clothDk:mx(Cc,'#000000',.35),shield:Cc,hair:HAIRC[look.h]||HAIRC[0]});
 const head=Object.assign({},D.skin.head||{},{hair:HSTY[look.s]||'short',beard:BEARD[look.b]||null});if(head.female)head.beard=null;
 s=Object.assign({},D.skin,{pal,head});LOOKC.set(key,s);return s;}
/* ---------- Squad tab ---------- */
let selSol=null,solPick=null;
function viewSquad(){const R=Roster.list(),n=Roster.size(),dep=Roster.deployed(),s=R.find(x=>x.id===selSol)||R[0];if(s)selSol=s.id;const c=ensureCamp();
 const card=x=>{const on=dep.includes(x),U=UNITS[x.kind];return `<div class="sr-sol ${x.id===selSol?'sel':''} ${on?'dep':''}" data-sol="${x.id}">${uPic(x.kind,'sr-uth')}<div class="sn"><b>${esc(x.name)}</b><span>${RANKS[x.rank]} · ${U.name}${x.pend?' <em>★ promotion</em>':''}</span></div>
  <div class="sd">${x.wound?`<span class="wd">✚ wounded ${x.wound}</span>`:`<button class="sr-tog ${on?'on':''}" data-dep="${x.id}" title="${on?'Deployed — click to move to reserve':'In reserve — click to deploy'}">${on?'Deployed':'Reserve'}</button>`}</div></div>`;};
 const cls=Roster.classes(),full=R.length>=Roster.cap();
 const recr=cls.map(k=>{const cost=Roster.cost(k),fd=Math.ceil(cost/3),ok=save.gold>=cost&&c.eco.food>=fd&&!full;return `<button class="sr-ucard" data-recr="${k}" title="${esc(Ages.unitTip(k))}" ${ok?'':'disabled'}>${uPic(k,'sr-uth lg')}<b>${UNITS[k].name}</b><span>${cost}g · ${fd}🌾</span></button>`;}).join('');
 let det='<div class="sr-note" style="font-size:16px;text-align:center;margin-top:40px">Recruit a soldier to begin.</div>';
 if(s){const U=UNITS[s.kind],m=Roster.mods(s),k=(1+.08*fr('squadgear'))*(1+.06*fr('leader'));
  const sw=(arr,key,lab)=>`<div class="sr-sw"><span>${lab}</span>${arr.map((col,i)=>`<i data-look="${key}:${i}" class="${s.look[key]===i?'on':''}" style="background:${col}"></i>`).join('')}</div>`;
  const opt=(arr,key,lab,names)=>`<div class="sr-sw"><span>${lab}</span>${arr.map((v,i)=>`<button class="sr-chip ${s.look[key]===i?'on':''}" data-look="${key}:${i}">${names[i]}</button>`).join('')}</div>`;
  const nx=s.rank<5?RANKXP[s.rank+1]:null,hp=Math.round(U.hp*1.8*m.hp*k),dm=Math.round(U.dmg*1.18*m.dmg*k),as=U.cd*m.cd;
  const bar=(lab,v,max,txt)=>`<div class="sr-stb"><span>${lab}</span><div><i style="width:${Math.min(100,v/max*100)}%"></i></div><b>${txt}</b></div>`;
  det=`<div class="sr-sdet"><canvas id="solc" width="190" height="230"></canvas>
   <div class="sr-sinf"><div style="display:flex;gap:6px;align-items:center"><input id="solname" class="sr-in" value="${esc(s.name)}" maxlength="20" style="flex:1;font:600 19px Georgia,serif"><button class="sr-chip" data-sname="${s.id}">Rename</button><button class="sr-chip" data-srand="${s.id}" title="Random name">🎲</button></div>
   <div style="font-size:15px;color:#cfe3ff">${RANKS[s.rank]} ${U.name} · ${CLS[UCLS[s.kind]||'inf'].i} ${CLS[UCLS[s.kind]||'inf'].n} · ${s.missions} missions · ${s.kills} kills</div>
   <div class="sr-xp"><i style="width:${nx?Math.min(100,(s.xp-RANKXP[s.rank])/(nx-RANKXP[s.rank])*100):100}%"></i></div><div class="sr-note" style="margin:0">${s.xp} XP${nx?' · next rank at '+nx:' · max rank'}</div>
   ${bar('Health',hp,700,hp)}${bar('Damage',dm,80,dm)}${bar('Attack',1/as,1.4,as.toFixed(2)+'s')}${bar('Range',U.rng,280,U.rng>100?'Ranged':'Melee')}
   <div style="font-size:13px;color:#9fc8ee">${Ages.ctrTxt(UCLS[s.kind]||'inf')}${m.taken<.995?' · takes '+Math.round(m.taken*100)+'% damage':''}</div></div></div>
   ${s.pend?`<div class="sr-promo"><b>★ Promotion — choose a perk for ${RANKS[s.rank-s.pend+1]}</b>${PERKS[s.rank-s.pend+1].map(p=>`<button class="sr-btn gld" data-perk="${p.id}">${p.name}<small>${p.d}</small></button>`).join('')}</div>`:''}
   <div><div class="sr-lab">Promotion path <small>one perk per rank</small></div><div class="sr-ppath">${[1,2,3,4,5].map(r=>{const got=PERKS[r].find(p=>s.perks.includes(p.id)),pend=s.pend>0&&r===s.rank-s.pend+1;return `<div class="${got?'on':''} ${pend?'pend':''}"><b>${RANKS[r]}</b>${PERKS[r].map(p=>`<span class="${got&&got.id===p.id?'pk':got?'no':''}" title="${esc(p.d)}">${p.name}</span>`).join('')}</div>`;}).join('')}</div></div>
   <div><div class="sr-lab">Retrain as <small>60% of the recruit price</small></div><div class="sr-ugrid sm">${cls.map(c2=>`<button class="sr-ucard ${s.kind===c2?'on':''}" data-scls="${c2}" title="${esc(Ages.unitTip(c2))}">${uPic(c2,'sr-uth')}<b>${UNITS[c2].name}</b><span>${s.kind===c2?'Current':Math.round(Roster.cost(c2)*.6)+'g'}</span></button>`).join('')}</div></div>
   ${UFRAMES[s.kind]?'':`${sw(ARMC,'a','Armour')}${sw(CLOC,'c','Colours')}${sw(HAIRC,'h','Hair')}${opt(HSTY,'s','Style',['Short','Long','Shaved','Topknot'])}${opt(BEARD,'b','Beard',['None','Trim','Full'])}`}
   <div style="display:flex;align-items:center;gap:10px;margin-top:auto"><span class="sr-note" style="margin:0;flex:1">🛡️ Kit comes from the Barracks (Lv ${(save.camp&&save.camp.bld.barracks)||0}) and improves with each Age (${Ages.name()}).</span><button class="sr-chip" data-sdis="${s.id}" style="color:#e89a8a">Dismiss</button></div>`;}
 return `<div class="sr-two" style="grid-template-columns:minmax(330px,.95fr) minmax(440px,1.3fr)">
 <section class="sr-panel" style="padding:12px;display:flex;flex-direction:column;gap:8px;min-height:0"><h2 class="sr-h">The Squad<small>${dep.length}/${n} deployed · ${R.length}/${Roster.cap()} on the roster</small></h2>
  <div class="sr-scroll" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:5px">${R.map(card).join('')}</div>
  <div><div class="sr-lab">Recruit <small>${full?'roster full':'gold + 🌾 food from town stores ('+c.eco.food+')'}</small></div><div class="sr-ugrid">${recr}</div></div>
  <div class="sr-note" style="margin:0">Up to ${SQUAD_MAX} soldiers march with the hero (2 + Barracks level + Forge Muster). Slots past ${SQUAD_MAX} and any extra reinforcements guard your territory instead. Fallen soldiers are wounded for two missions.</div></section>
 <section class="sr-panel sr-detail sr-scroll" style="display:flex;flex-direction:column;gap:10px;min-height:0">${det}</section></div>`;}
function drawSolPreview(cv,s,tries){if(!s)return;const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);const rig=UNITS[s.kind].rig;
 const F=UFRAMES[s.kind];
 if(F&&!window.__norig){ // painted class: show its own art, standing facing the viewer
  const i=F.idle.f,im=IMG[F.img[i]],m=F.m[i];
  if(!(im&&im.ok)){if((tries||0)<40)setTimeout(()=>{if(cv.isConnected)drawSolPreview(cv,s,(tries||0)+1);},120);return;}
  const S=Math.min(196/m[1],176/m[0]),w=m[0]*S,h=m[1]*S,hx=Math.max(8,Math.min(cv.width-8-w,95-m[2]*S));
  x.fillStyle='rgba(0,0,0,.38)';x.beginPath();x.ellipse(hx+m[2]*S,214,Math.min(70,w*.32),10,0,0,TAU);x.fill();
  x.imageSmoothingQuality='high';x.drawImage(im,hx,214-h,w,h);return;}
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(95,212,38,10,0,0,TAU);x.fill();
 RIG.draw(x,rig,{x:0,y:0,vx:0,vy:0,_force:{yaw:.55,t:1.2}},95,212,190*(UNITS[s.kind].h||.9),1,{look:s.look,notrail:true});}
function rosterClick(t,d){const R=Roster.list(),s=R.find(x=>x.id===selSol);
 if(d.sol){selSol=+d.sol;solPick=null;return true;}
 if(d.dep){const x=R.find(q=>q.id===+d.dep);if(x){const on=Roster.deployed().includes(x);if(on){x.deploy=false;if(!R.some(q=>q.deploy))R.forEach(q=>q.deploy=false);}else{if(!R.some(q=>q.deploy))Roster.deployed().forEach(q=>q.deploy=true);if(R.filter(q=>q.deploy&&!q.wound).length>=Roster.size()){toast('Squad is full — move someone to reserve first');return true;}x.deploy=true;}writeSave();}return true;}
 if(d.recr){const cost=Roster.cost(d.recr),fd=Math.ceil(cost/3),c=ensureCamp();if(c.eco.food<fd){toast('Recruiting needs '+fd+' food — gather it on expeditions');return true;}if(save.gold>=cost&&R.length<Roster.cap()){save.gold-=cost;c.eco.food-=fd;const n=Roster.add(d.recr);selSol=n.id;writeSave();toast(n.name+' joins the squad');}return true;}
 if(!s)return false;
 if(d.look){const [k,v]=d.look.split(':');s.look[k]=+v;writeSave();return true;}
 if(d.scls){if(d.scls!==s.kind){const cost=Math.round(Roster.cost(d.scls)*.6);if(save.gold<cost){toast('Retraining costs '+cost+'g');return true;}save.gold-=cost;s.kind=d.scls;writeSave();toast(s.name+' retrained as '+UNITS[s.kind].name);}return true;}
 if(d.perk){const tier=s.rank-s.pend+1;if(s.pend>0&&PERKS[tier].some(p=>p.id===d.perk)){s.perks.push(d.perk);s.pend--;writeSave();}return true;}
 if(d.sname){const v=($('#solname').value||'').trim().slice(0,20);if(v){s.name=v;writeSave();}return true;}
 if(d.srand){s.name=pick(NAMES1)+' '+pick(NAMES2);writeSave();return true;}
 if(d.spick){solPick=solPick===d.spick?null:d.spick;return true;}
 if(d.sgear){const [k,id]=d.sgear.split(':'),i=save.stash.findIndex(x=>x.id==+id);if(i>=0){const it=save.stash.splice(i,1)[0];if(s.gear[k])save.stash.push(s.gear[k]);s.gear[k]=it;solPick=null;writeSave();}return true;}
 if(d.sunq){const it=s.gear[d.sunq];if(it){if(save.stash.length>=60){toast('Stash is full');return true;}save.stash.push(it);s.gear[d.sunq]=null;writeSave();}return true;}
 if(d.sdis){for(const k in s.gear)if(s.gear[k])save.stash.push(s.gear[k]);ensureCamp().roster=R.filter(x=>x!==s);selSol=null;writeSave();return true;}
 return false;}
