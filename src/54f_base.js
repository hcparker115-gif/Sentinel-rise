/* ============================ base building (pass 3) ============================
   Field buildings are placed near the Supply Post or in friendly land and paid for from the base stockpile.
   They start as foundations: workers walk over and construct them. Production buildings queue LEVIES — units trained
   for this run only, who fight beside your squad and count toward population. The LIBRARY researches technologies
   that are kept for good (stored with the campaign). The MARKET trades surplus for scarce resources. */
const FIELD={
 fbarracks:{name:'Field Barracks',icon:'⚔️',cost:{timber:80,iron:20},hp:900,buildT:15,trains:['militia','footman','axeman','spearman','champion'],desc:'Trains infantry levies'},
 range:{name:'Archery Range',icon:'🏹',cost:{timber:90,food:10},hp:700,buildT:13,trains:['ranger','xbow'],desc:'Trains ranged levies'},
 stable:{name:'Stable',icon:'🐎',cost:{timber:90,food:30,iron:15},hp:800,buildT:15,trains:['outrider','knight'],desc:'Trains cavalry: Outriders and Knights-Errant'},
 magetower:{name:'Mage Tower',icon:'🔮',cost:{timber:70,iron:40,lore:25},hp:650,buildT:20,trains:['mage','cleric','pyro','frost','storm'],desc:'Trains Earth Mages, Clerics, Pyromancers, Frostcallers and Stormcallers'},
 library:{name:'Library',icon:'📚',cost:{timber:100,lore:30},hp:600,buildT:20,research:true,desc:'Researches permanent technologies'},
 market:{name:'Market',icon:'⚖️',cost:{timber:90,food:40},hp:600,buildT:16,market:true,desc:'Trades surplus for scarce resources'},
 depot:{name:'Sentinel Depot',icon:'🏕️',cost:{timber:120,food:40,iron:30},hp:1500,buildT:22,depot:true,desc:'Forward base: build it in friendly land far from the Supply Post. Workers drop off here, you can raise buildings around it, and it stays in this zone between runs'},
 forge:{name:'Blacksmith',icon:'⚒️',cost:{timber:110,iron:60},hp:900,buildT:18,smith:true,desc:'Heroes forge gear here. Upgrade its branches to unlock gear families'}};
const LEVY={militia:{food:30},footman:{food:45,iron:20},spearman:{food:45,timber:20,iron:10},champion:{food:90,iron:60},knight:{food:80,iron:70},ranger:{food:40,timber:30},xbow:{food:40,timber:30,iron:20},mage:{food:50,lore:30,iron:20}};
/* ---- defences: palisade walls block foes; parapets and catapults mount on wall sections; wall towers stand alone ---- */
const DEF={wall:{name:'Palisade',icon:'🪵',cost:{timber:12},hp:620,wall:true,desc:'Click a start and an end point to raise a wall line. Foes must break through it.'},
 parapet:{name:'Parapet',icon:'🏹',cost:{timber:20,iron:15},hp:900,wall:true,rng:330,cd:.8,dmg:14,col:'#ffe9a0',mount:true,desc:'Archers on a wall section'},
 catapult:{name:'Wall Catapult',icon:'🪨',cost:{timber:50,iron:40},hp:900,wall:true,rng:580,minR:140,cd:3.4,dmg:52,aoe:95,cata:true,mount:true,desc:'Hurls stones from a wall section'},
 walltower:{name:'Wall Tower',icon:'🏰',cost:{timber:50,iron:30},hp:1300,wall:true,rng:360,cd:.75,dmg:20,col:'#ffe9a0',desc:'Stone tower that blocks and shoots'}};
for(const k in DEF){const D=DEF[k];TOWERS[k]={name:D.name,icon:D.icon,cost:0,eco:D.cost,hp:D.hp,wall:true,def:true,rng:D.rng,cd:D.cd,dmg:D.dmg,aoe:D.aoe,cata:D.cata,minR:D.minR,mount:D.mount,col:D.col||'#d8c890'};}
TOWER_ALL.push(...Object.keys(DEF));
const TECH={
 agri:{name:'Crop Rotation',icon:'🌾',cost:{food:60,lore:20},d:'+25% food gathered'},
 forestry:{name:'Sawmills',icon:'🪓',cost:{timber:60,lore:20},d:'+25% timber gathered'},
 mining:{name:'Deep Shafts',icon:'⛏️',cost:{iron:50,lore:30},d:'+25% iron gathered'},
 scribes:{name:'Scriptorium',icon:'🖋️',cost:{lore:50,food:30},d:'+25% lore gathered'},
 levydrill:{name:'Levy Drill',icon:'🎖️',cost:{food:80,iron:40,lore:30},d:'Field-trained levies +20% HP and damage'},
 conscript:{name:'Conscription',icon:'📯',cost:{food:100,lore:30},d:'Levies train 30% faster and cost 20% less'},
 stonework:{name:'Stonework',icon:'🧱',cost:{timber:80,iron:40,lore:30},d:'Field buildings and houses +40% HP; construction 25% faster'},
 caravans:{name:'Caravans',icon:'🐫',cost:{food:60,timber:60,lore:40},d:'+20% of everything the base gathers is banked'}};
const TECH_K=Object.keys(TECH);
for(const k in FIELD){const F=FIELD[k];TOWERS[k]={name:F.name,icon:F.icon,cost:0,eco:F.cost,hp:F.hp,field:true,depot:!!F.depot,col:'#d8c890'};}
TOWER_ALL.push(...Object.keys(FIELD));
const hasTech=id=>!!(save.camp&&save.camp.tech&&save.camp.tech.includes(id));
const Base={
 sites(){return G.ms?G.ms.structs.filter(s=>FIELD[s.type]):[];},
 levies(){return (G.allies||[]).filter(a=>a.levy&&!a.dead).length;},
 pop(){return Eco.pop()+this.levies();},
 needBuilders(){return this.sites().find(s=>!s.built&&!s.dead)||null;},
 /* called when a field building is placed */
 placed(s){s.maxhp*=2.6;s.built=false;s.prog=0;s.queue=[];s.hp=s.maxhp*.25;if(hasTech('stonework')){s.maxhp*=1.4;s.hp*=1.4;}},
 levyCost(kind){const c=Object.assign({},LEVY[kind]||{food:40});if(hasTech('conscript'))for(const k in c)c[k]=Math.round(c[k]*.8);return c;},
 canAfford(c){if(Admin.on('free'))return true;return Object.keys(c).every(k=>G.eco.stock[k]>=c[k]);},
 spend(c){if(Admin.on('free'))return;for(const k in c)G.eco.stock[k]-=c[k];},
 train(s,kind){if(!s.built||s.queue.length>=5||!Ages.unitOK(kind))return false;const F=FIELD[s.type];if(!F.trains||!F.trains.includes(kind)||!Roster.classes().concat(['militia']).includes(kind))return false;const c=this.levyCost(kind);if(!this.canAfford(c))return false;
  this.spend(c);s.queue.push({kind,t:(8+UNITS[kind].hp/40)*(hasTech('conscript')?.7:1)});return true;},
 research(s,id){const E=G.eco;if(!s.built||s.res||hasTech(id)||!Ages.techOK(id))return false;const c=TECH[id].cost;if(!this.canAfford(c))return false;this.spend(c);s.res={id,t:25};return true;},
 trade(){const st=G.eco.stock,ks=RES_K.slice().sort((a,b)=>st[b]-st[a]),hi=ks[0],lo=ks[ks.length-1];if(st[hi]<100||hi===lo)return false;st[hi]-=100;st[lo]+=60;toast(`Traded 100 ${RES[hi].name} for 60 ${RES[lo].name}`);return true;},
 /* wall pieces as a coarse grid for enemy collision */
 walls(){if(!G.ms||G.zone!=='world')return [];const W2=G.ms.structs.filter(s=>TOWERS[s.type]&&TOWERS[s.type].wall&&!s.dead);G.walls=W2;const g=new Map();for(const s of W2){const k=Math.floor(s.x/120)+','+Math.floor(s.y/120);let a=g.get(k);if(!a)g.set(k,a=[]);a.push(s);}G.wgrid=g;return W2;},
 collide(e){if(!G.wgrid||!G.walls.length)return;const cx=Math.floor(e.x/120),cy=Math.floor(e.y/120);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const a=G.wgrid.get((cx+ox)+','+(cy+oy));if(!a)continue;
  for(const s of a){const rr=e.r*.8+(s.type==='walltower'?26:19),dx=e.x-s.x,dy=(e.y-s.y)*1.3,d=Math.hypot(dx,dy);if(d<rr&&d>.01){e.x=s.x+dx/d*rr;e.y=s.y+dy/d*rr/1.3;e.wallHit=s;e.wallT=G.clk+1.2;}}}},
 /* place a wall line from a to b */
 wallLine(a,b){Squad._dir=Math.atan2(b.y-a.y,b.x-a.x);try{return this._wl(a,b);}finally{Squad._dir=null;}},
 _wl(a,b){const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.round(L/34));let k=0;for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(Squad.build('wall',x,y,true))k++;else if(!this.canAfford(DEF.wall.cost))break;}toast(k?`Raised ${k} wall section${k>1?'s':''}`:'Cannot build a wall there');return k;},
 mount(type,x,y,quiet){const ms=G.ms;let best=null,bd=46;for(const s of ms.structs){if(s.type!=='wall')continue;const d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=s;}}
  if(!Ages.defOK(type)){if(!quiet)toast(DEF[type].name+'s need the '+AGES[DEF_AGE[type]].name);return false;}if(!best){if(!quiet)toast(DEF[type].name+'s mount on a palisade section');return false;}if(!this.canAfford(DEF[type].cost)){if(!quiet)toast('Not enough resources');return false;}this.spend(DEF[type].cost);
  const r=best.hp/best.maxhp;best.type=type;best.maxhp=DEF[type].hp*Math.pow(Squad.es(),.5)*Research.m('fort',.08)*(hasTech('stonework')?1.4:1);best.hp=best.maxhp*Math.max(r,.6);best.t=1;spark(best.x,best.y-20,'#ffe0a0',12,120);if(!quiet)toast(DEF[type].name+' mounted');return true;},
 update(dt){this.walls();if(!G.eco||G.zone!=='world')return;const ms=G.ms;Ages.update(dt);
  // the Supply Post's garrison shoots at anything that comes close
  G.eco.tcT=(G.eco.tcT||0)-dt;if(G.eco.tcT<=0&&!G.fol){const e=Squad.nearestEnemy(TC.x,TC.y-30,310);if(e){G.eco.tcT=.6;const d=18*Math.pow(Squad.es(),.9)*(1+.1*fr('engineer'))*(1+.2*Ages.cur());G.fx.push({k:'tr',x:TC.x+rand(-30,30),y:TC.y-70,x2:e.x,y2:e.y-e.h*.45,col:'#ffe9a0',t:.16,max:.16,w:2});hitEnemy(e,d,0,0,true,true);}else G.eco.tcT=.3;}
  for(const s of this.sites()){if(s.dead)continue;
   if(!s.built){const bs=(G.workers||[]).filter(w=>!w.dead&&w.job==='build'&&w.site===s&&w.st==='gather').length;s.prog+=dt*bs/(FIELD[s.type].buildT*(hasTech('stonework')?.75:1));s.hp=Math.min(s.maxhp,s.maxhp*(.25+.75*s.prog));
    if(s.prog>=1){s.built=true;s.prog=1;s.hp=s.maxhp;banner(FIELD[s.type].name+' complete',2.4);}continue;}
   if(s.queue.length){const q=s.queue[0];if(this.pop()>=Eco.cap()&&q.t<=0)continue;q.t-=dt;if(q.t<=0&&this.pop()<Eco.cap()){s.queue.shift();this.spawnLevy(q.kind,s);}}
   if(s.res){s.res.t-=dt;if(s.res.t<=0){const c=ensureCamp();c.tech=c.tech||[];if(!c.tech.includes(s.res.id))c.tech.push(s.res.id);writeSave();banner('Research complete: '+TECH[s.res.id].name,3);s.res=null;}}}
  if(G.__base){for(const s of this.sites()){if(!s.built)continue;if(FIELD[s.type].research&&!s.res){const t=TECH_K.find(t=>!hasTech(t)&&Ages.techOK(t));if(t)this.research(s,t);}if(s.type==='range'&&s.queue.length<1)this.train(s,'ranger');if(s.type==='market'&&Math.random()<.01)this.trade();}}
  // governor: one Field Barracks once the base is established, then a trickle of levies
  const E=G.eco;if(E.auto){E.bT=(E.bT||0)-dt;if(E.bT<=0){E.bT=3;const has=t=>this.sites().some(s=>s.type===t);
   if(!has('fbarracks')&&has('forge')&&Eco.pop()>=7&&this.canAfford(FIELD.fbarracks.cost)){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=rand(150,300);if(Squad.build('fbarracks',TC.x+Math.cos(a)*d,TC.y+Math.sin(a)*d*.8,true))break;}}
   // then the rest of the military district: range, stable (Iron Age), mage tower (Iron Age)
   if(has('fbarracks')){for(const t of ['range','stable','magetower'])if(!has(t)&&Ages.fieldOK(t)&&Eco.pop()>=8&&this.canAfford(FIELD[t].cost)){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=rand(170,320);if(Squad.build(t,TC.x+Math.cos(a)*d,TC.y+Math.sin(a)*d*.8,true))break;}break;}}
   if(this.sites().some(s=>s.type==='fbarracks'&&s.built)){const ring=E.ring||(E.ring={i:0,n:56,R:360});const wallsNow=G.ms.structs.filter(s=>DEF[s.type]),open=towersOpen();
    const towers=G.ms.structs.filter(s=>TOWERS[s.type]&&!DEF[s.type]&&!FIELD[s.type]&&s.type!=='house').length;
    // walls and defences go up together: every 8 palisade sections, a tower
    if(ring.i<ring.n&&E.stock.timber>=70){for(let j=0;j<4&&ring.i<ring.n;j++){const a=ring.i/ring.n*TAU;ring.i++;const x=TC.x+Math.cos(a)*ring.R,y=TC.y+30+Math.sin(a)*ring.R*.8;
      if(ring.i%8===0&&Ages.defOK('walltower')&&this.canAfford(DEF.walltower.cost))Squad.build('walltower',x,y,true);else Squad.build('wall',x,y,true);
      if(ring.i%8===4&&open.length&&towers<10){const ta=a,tr=ring.R-70;Squad.build(open[Math.min(open.length-1,Math.floor(ring.i/16))],TC.x+Math.cos(ta)*tr,TC.y+30+Math.sin(ta)*tr*.8,true);}}}
    else if(ring.i>=ring.n){const plain=wallsNow.filter(s=>s.type==='wall'),par=wallsNow.filter(s=>s.type==='parapet').length,cat=wallsNow.filter(s=>s.type==='catapult').length;
     if(par<12&&plain.length&&Ages.defOK('parapet')&&this.canAfford(DEF.parapet.cost)){const w=plain[Math.floor(plain.length*((par*0.37)%1))];this.mount('parapet',w.x,w.y,true);}
     else if(cat<5&&plain.length&&Ages.defOK('catapult')&&this.canAfford(DEF.catapult.cost)){const w=plain[Math.floor(plain.length*((cat*0.29+.5)%1))];this.mount('catapult',w.x,w.y,true);}
     else if(open.length&&towers<14){const a=Math.random()*TAU,r=rand(220,300);Squad.build(open[Math.floor(Math.random()*open.length)],TC.x+Math.cos(a)*r,TC.y+30+Math.sin(a)*r*.8,true);}}}
   // a mixed army: every finished military building keeps a levy in training
   if(this.levies()<12&&E.stock.food>=25&&this.pop()<Eco.cap()-1)for(const b of this.sites()){if(!b.built||b.queue.length||!FIELD[b.type].trains)continue;const ok=FIELD[b.type].trains.filter(k=>(Roster.classes().includes(k)||k==='militia')&&Ages.unitOK(k));if(!ok.length)continue;
    const kind=ok.length>1&&ok[0]==='militia'?pick(ok.slice(1)):pick(ok);if(this.canAfford(this.levyCost(kind))){this.train(b,kind);break;}}}}},
 spawnLevy(kind,s){const a=Squad.spawn(kind,s.x+rand(-30,30),s.y+rand(30,50));a.levy=true;Squad.overflow(a);if(hasTech('levydrill')){a.bh*=1.2;a.bd*=1.2;Squad.apply(a);}a.name='Levy '+UNITS[kind].name;toast(UNITS[kind].name+' levy ready');return a;},
 bankMul(){return hasTech('caravans')?1.2:1;},
 gatherMul(k){return Ages.gatherMul()*(k==='food'||k==='timber'?Research.m('forage',.08):Research.m('delving',.08))*(({food:'agri',timber:'forestry',iron:'mining',lore:'scribes'})[k]&&hasTech(({food:'agri',timber:'forestry',iron:'mining',lore:'scribes'})[k])?1.25:1);},
 /* the Base tab in the command bar */
 bar(){const E=G.eco;if(!E)return '';const sites=this.sites();const cost=c=>Object.keys(c).map(k=>c[k]+RES[k].icon).join(' ');
  let h=Ages.bar()+`<span class="cb-grp">${Object.keys(FIELD).map(k=>{const F=FIELD[k],n=sites.filter(s=>s.type===k).length;const ag=Ages.fieldOK(k);return `<button data-c="b:${k}" class="${Squad.arm===k?'on':''}" ${this.canAfford(F.cost)&&ag?'':'disabled'} title="${F.desc}${ag?'':' — needs the '+AGES[FIELD_AGE[k]].name}">${F.icon} ${F.name}${n?' ×'+n:''} <small>${cost(F.cost)}</small></button>`;}).join('')}<span class="cb-n">pop ${this.pop()}/${Eco.cap()}</span></span>`;
  const dn=t=>G.ms.structs.filter(s=>s.type===t).length;
  h+=`<span class="cb-grp">${Object.keys(DEF).map(k=>{const D=DEF[k];const ag=Ages.defOK(k);return `<button data-c="b:${k}" class="${Squad.arm===k?'on':''}" ${this.canAfford(D.cost)&&ag?'':'disabled'} title="${D.desc}${ag?'':' — needs the '+AGES[DEF_AGE[k]].name}">${D.icon} ${k==='wall'&&Ages.cur()>=2?'Stone Wall':D.name}${dn(k)?' ×'+dn(k):''} <small>${cost(D.cost)}</small></button>`;}).join('')}${Squad.wallA?'<span class="cb-n">click the wall\'s end point</span>':''}</span>`;
  for(const s of sites){const F=FIELD[s.type];if(!s.built){h+=`<span class="cb-grp"><span class="cb-n">${F.icon} ${F.name}: under construction ${Math.round(s.prog*100)}%</span></span>`;continue;}
   if(F.trains){const ok=F.trains.filter(k=>Roster.classes().concat(['militia']).includes(k)&&Ages.unitOK(k));h+=`<span class="cb-grp"><span class="cb-n">${F.icon}${s.queue.length?' queue '+s.queue.length+' · '+Math.max(0,Math.ceil(s.queue[0].t))+'s':''}</span>${ok.map(k=>`<button data-c="t:${s.sid}:${k}" title="${Ages.unitTip(k)}" ${this.canAfford(this.levyCost(k))&&s.queue.length<5?'':'disabled'}>${CLS[UCLS[k]].i} ${UNITS[k].name} <small>${cost(this.levyCost(k))}</small></button>`).join('')}</span>`;}
   if(F.research){h+=`<span class="cb-grp"><span class="cb-n">📚 ${s.res?TECH[s.res.id].name+' '+Math.ceil(s.res.t)+'s':'Research'}</span>${s.res?'':TECH_K.filter(t=>!hasTech(t)&&Ages.techOK(t)).map(t=>`<button data-c="r:${s.sid}:${t}" ${this.canAfford(TECH[t].cost)?'':'disabled'} title="${TECH[t].d}">${TECH[t].icon} ${TECH[t].name} <small>${cost(TECH[t].cost)}</small></button>`).join('')||'<span class="cb-n">All known</span>'}</span>`;}
   if(F.smith){const sp=(G.eco.sp)||{};h+=`<span class="cb-grp"><span class="cb-n">⚒ Blacksmith ${Gear.brUsed()}/${Gear.brCap()} upgrades · stores ${SPC_K.map(k=>(sp[k]||0)+SPECIAL[k].icon).join(' ')}</span>${Object.keys(BRANCH).map(b=>`<button data-c="fb:${b}" ${Gear.canBr(b)?'':'disabled'} title="${BRANCH[b].d}">${BRANCH[b].i} ${BRANCH[b].n} ${Gear.brLv(b)}/3 <small>${Gear.brTxt(b)}</small></button>`).join('')}</span>`;}
   if(F.market)h+=`<span class="cb-grp"><button data-c="mtrade" title="Trade 100 of your most plentiful resource for 60 of your scarcest">⚖️ Trade surplus</button></span>`;}
  return h;},
 ui(c){if(!G.eco)return false;const sid=p=>G.ms.structs.find(s=>s.sid===+p);
  if(c.startsWith('t:')){const [,id,k]=c.split(':');const s=sid(id);if(s&&!this.train(s,k))toast('Cannot train that yet');return true;}
  if(c.startsWith('r:')){const [,id,t]=c.split(':');const s=sid(id);if(s&&!this.research(s,t))toast('Cannot research that yet');return true;}
  if(c==='age'){if(!Ages.advanceField())toast(Ages.blocker()||'Not enough resources to advance');return true;}
  if(c.startsWith('fb:')){if(!Gear.upBr(c.slice(3)))toast(Gear.brUsed()>=Gear.brCap()?'Upgrade the Smithy in town for more Blacksmith upgrades':'Not enough resources — the hero must haul ore and crystal to the base');return true;}
  if(c==='mtrade'){if(!this.sites().some(s=>s.type==='market'&&s.built)||!this.trade())toast('Nothing to trade yet');return true;}
  return false;}};
function drawField(c,s){const x=s.x,y=s.y,T=s.type,done=s.built!==false;c.save();shadow(c,x,y+4,48,15,.4);c.strokeStyle='#141018';c.lineWidth=1.6;
 if(!done){c.globalAlpha=.55+.45*s.prog;}
 const FSPR={fbarracks:['hall',150],range:['range',176],magetower:['mage',74],forge:['forge',138],depot:['depot',150]}[T];
 if(FSPR&&typeof BSPR!=='undefined'&&BSPR[FSPR[0]]){bspr(c,FSPR[0],x,y+6,FSPR[1],.9);if(T==='forge'&&done&&Math.random()<.06)spark(x+18,y-108,'#ffb060',2,40);if(T==='magetower'&&done){const gg=c.createRadialGradient(x,y-128,1,x,y-128,18+3*Math.sin(G.clk*3));gg.addColorStop(0,'rgba(170,220,255,.55)');gg.addColorStop(1,'rgba(120,190,255,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=gg;c.fillRect(x-24,y-152,48,48);c.restore();}}
 else if(T==='fbarracks'){c.fillStyle='#8a6a44';c.fillRect(x-46,y-34,92,34);c.strokeRect(x-46,y-34,92,34);c.fillStyle='#6a3a2a';c.beginPath();c.moveTo(x-52,y-32);c.lineTo(x-40,y-56);c.lineTo(x+40,y-56);c.lineTo(x+52,y-32);c.closePath();c.fill();c.stroke();
  c.fillStyle='#2a1a10';c.fillRect(x-8,y-22,16,22);for(const dx of [-30,22])c.fillRect(x+dx,y-26,10,8);c.fillStyle='#5a4028';c.fillRect(x+40,y-84,3,50);c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x+43,y-82);c.lineTo(x+62,y-76);c.lineTo(x+43,y-70);c.closePath();c.fill();c.stroke();}
 else if(T==='range'){c.strokeStyle='#6a4a2c';c.lineWidth=3;c.beginPath();c.moveTo(x-50,y);c.lineTo(x+50,y);c.moveTo(x-50,y-14);c.lineTo(x+50,y-14);c.stroke();for(const dx of [-50,-16,16,50]){c.fillStyle='#7a5530';c.fillRect(x+dx-2,y-20,4,22);}
  for(const dx of [-26,10,40]){c.fillStyle='#e8dcc0';c.strokeStyle='#141018';c.lineWidth=1.2;c.beginPath();c.arc(x+dx,y-40,10,0,TAU);c.fill();c.stroke();c.fillStyle='#c0503f';c.beginPath();c.arc(x+dx,y-40,6,0,TAU);c.fill();c.fillStyle='#e8dcc0';c.beginPath();c.arc(x+dx,y-40,2.5,0,TAU);c.fill();c.fillStyle='#5a4028';c.fillRect(x+dx-1.5,y-30,3,30);}}
 else if(T==='magetower'){c.fillStyle='#6a6e80';c.beginPath();c.moveTo(x-18,y);c.lineTo(x-12,y-80);c.lineTo(x+12,y-80);c.lineTo(x+18,y);c.closePath();c.fill();c.stroke();c.fillStyle='#3a4a7a';c.beginPath();c.moveTo(x-18,y-80);c.lineTo(x,y-108);c.lineTo(x+18,y-80);c.closePath();c.fill();c.stroke();
  const g=c.createRadialGradient(x,y-116,1,x,y-116,20+3*Math.sin(G.clk*3));g.addColorStop(0,'#ffffff');g.addColorStop(.4,'#8ac8ff');g.addColorStop(1,'rgba(138,200,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-116,22,0,TAU);c.fill();c.fillStyle='#ffd88a';for(const dy of [-30,-56])c.fillRect(x-3,y+dy,6,9);}
 else if(T==='library'){c.fillStyle='#b8b0a0';c.fillRect(x-40,y-36,80,36);c.strokeRect(x-40,y-36,80,36);for(const dx of [-30,-12,6,24]){c.fillStyle='#d8d0c0';c.fillRect(x+dx,y-34,6,32);c.strokeRect(x+dx,y-34,6,32);}
  c.fillStyle='#8a8070';c.beginPath();c.moveTo(x-46,y-36);c.lineTo(x,y-58);c.lineTo(x+46,y-36);c.closePath();c.fill();c.stroke();c.fillStyle='#c8a0ff';c.beginPath();c.arc(x,y-46,5,0,TAU);c.fill();}
 else if(T==='forge'){c.fillStyle='#6a5a4a';c.fillRect(x-40,y-30,80,30);c.strokeRect(x-40,y-30,80,30);c.fillStyle='#4a3a2e';c.beginPath();c.moveTo(x-46,y-28);c.lineTo(x-30,y-50);c.lineTo(x+30,y-50);c.lineTo(x+46,y-28);c.closePath();c.fill();c.stroke();
  c.fillStyle='#5a5a60';c.fillRect(x+18,y-74,14,30);c.strokeRect(x+18,y-74,14,30);const gl=.6+.4*Math.sin(G.clk*5);c.fillStyle=`rgba(255,140,50,${gl})`;c.fillRect(x-14,y-22,28,14);
  c.fillStyle='#3a3a40';c.fillRect(x-30,y+2,22,7);c.fillRect(x-24,y-4,10,6);if(Math.random()<.08&&done)spark(x+25,y-78,'#ffb060',2,40);}
 else if(T==='stable'){c.fillStyle='#7a5a3a';c.fillRect(x-48,y-28,96,28);c.strokeRect(x-48,y-28,96,28);c.fillStyle='#5a3a24';c.beginPath();c.moveTo(x-54,y-26);c.lineTo(x,y-54);c.lineTo(x+54,y-26);c.closePath();c.fill();c.stroke();
  c.fillStyle='#2a1a10';c.fillRect(x-30,y-22,18,22);c.fillRect(x+12,y-22,18,22);c.fillStyle='#c8b070';c.fillRect(x-48,y-4,96,4);c.fillStyle='#d8c890';c.fillRect(x-6,y-48,12,10);}
 else if(T==='market'){for(const [dx,col] of [[-30,'#c0503f'],[0,'#e8c860'],[30,'#3a6a9a']]){c.fillStyle='#7a5530';c.fillRect(x+dx-12,y-18,24,18);c.strokeRect(x+dx-12,y-18,24,18);c.fillStyle=col;c.beginPath();c.moveTo(x+dx-16,y-18);c.lineTo(x+dx,y-36);c.lineTo(x+dx+16,y-18);c.closePath();c.fill();c.stroke();}
  c.fillStyle='#e8c860';for(const dx of [-34,-26,28])c.fillRect(x+dx,y-10,5,5);}
 c.globalAlpha=1;
 if(!done){c.strokeStyle='#c8a070';c.lineWidth=2;c.setLineDash([5,4]);c.strokeRect(x-50,y-60,100,60);c.setLineDash([]);c.fillStyle='#000a';c.fillRect(x-30,y+8,60,6);c.fillStyle='#ffd98a';c.fillRect(x-30,y+8,60*s.prog,6);
  c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#ffe9b0';c.fillText('Under construction',x,y-66);}
 else if(s.queue&&s.queue.length){c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#c8f0d0';c.fillText('Training '+UNITS[s.queue[0].kind].name+' ('+s.queue.length+')',x,y-66);}
 else if(s.res){c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle='#e0c8ff';c.fillText('Researching '+TECH[s.res.id].name,x,y-66);}
 if(s.hp<s.maxhp&&done){c.fillStyle='#000a';c.fillRect(x-30,y+8,60,4);c.fillStyle='#e8c060';c.fillRect(x-30,y+8,60*s.hp/s.maxhp,4);}
 c.restore();}
