/* ============================ pass 4: ages, unit counters & zone pressure ============================
   AGES — the realm advances through five ages (kept with the campaign). Each age strengthens every soldier, levy,
   worker and fortification, raises the population cap and unlocks units, defences, technologies and Town upgrades.
   Advance in the Town (paid from the banked stockpile) or mid-expedition from the Base tab (paid from the field stockpile).
   COUNTERS — every unit and every foe has a class. A class deals +50% to the classes it beats and -30% to the ones that beat it.
   ZONE PRESSURE — each zone hits harder than the last, and a zone where you hold little ground (your beachhead) hits harder still.
   Pressure eases as your territory grows, so a strong hero arriving in a new zone has to dig in before they can push. */
const AGES=[
 {name:'Hearth Age',icon:'🔥',d:'Militia, footmen and spearmen · palisades and arrow towers'},
 {name:'Iron Age',icon:'⚒️',tier:1,cost:{gold:350,food:90,timber:110,iron:60,lore:20},d:'Rangers and earth mages · parapets and wall towers · Mage Tower'},
 {name:'Castle Age',icon:'🏰',tier:2,cost:{gold:1100,food:220,timber:240,iron:170,lore:70,ore:2},d:'Champions and crossbowmen · stone walls · wall catapults'},
 {name:'Crown Age',icon:'👑',tier:3,cost:{gold:2800,food:420,timber:400,iron:360,lore:150,crystal:3},d:'Knights-errant · royal techs · Town buildings to level 5'},
 {name:'Starfire Age',icon:'✨',tier:4,cost:{gold:6000,food:700,timber:650,iron:600,lore:300,relic:1},d:'The realm at its height: every bonus at its peak'}];
const UNIT_AGE={militia:0,footman:0,spearman:0,ranger:1,mage:1,champion:2,xbow:2,knight:3};
const DEF_AGE={wall:0,parapet:1,walltower:1,catapult:2},FIELD_AGE={fbarracks:0,range:0,market:0,library:0,magetower:1,forge:0,stable:1};
Object.assign(TECH,{
 ballistics:{name:'Ballistics',icon:'🎯',cost:{timber:120,iron:90,lore:60},d:'Towers, parapets and catapults +30% damage'},
 heraldry:{name:'Heraldry',icon:'🛡️',cost:{food:160,iron:120,lore:80},d:'Every soldier and levy +15% HP'},
 arcforge:{name:'Arcforge',icon:'💫',cost:{iron:160,lore:180},d:'Casters and archers +25% damage'}});
TECH_K.push('ballistics','heraldry','arcforge');
const TECH_AGE={agri:0,forestry:0,mining:0,scribes:0,levydrill:1,conscript:1,stonework:2,caravans:2,ballistics:2,heraldry:3,arcforge:4};

/* ---- classes & counters ---- */
const CLS={inf:{n:'Infantry',i:'⚔️'},pike:{n:'Spear',i:'🔱'},rng:{n:'Archer',i:'🏹'},mag:{n:'Caster',i:'🔮'},hvy:{n:'Heavy',i:'🛡️'},cav:{n:'Beast / Cavalry',i:'🐎'},sie:{n:'Siege',i:'🪨'}};
const BEATS={pike:['cav'],cav:['rng','mag'],rng:['inf','pike'],inf:['pike'],hvy:['inf'],mag:['hvy'],sie:['hvy','inf']};
const UCLS={militia:'inf',footman:'inf',spearman:'pike',mage:'mag',ranger:'rng',xbow:'rng',champion:'hvy',knight:'cav'};
function eCls(d){if(d.cls)return d.cls;let c='inf';
 if(d.boss||d.elite)c='hvy';else if(d.ai==='ranged')c=['orb','teal','fire'].includes(d.proj)?'mag':'rng';
 else if(d.ai==='charge'||d.speed>=90)c='cav';else if(/pike|spear/.test(d.id)||/Spear/.test(d.name))c='pike';else if(d.hp>=70)c='hvy';
 return d.cls=c;}
function ctrM(a,d){if(!a||!d)return 1;if(BEATS[a]&&BEATS[a].includes(d))return 1.5;if(BEATS[d]&&BEATS[d].includes(a))return .7;return 1;}
function towerCls(type){const T=TOWERS[type];return T&&T.cata?'sie':T&&T.chain?'mag':'rng';}
const Ages={
 cur(){const c=ensureCamp();return Math.max(0,Math.min(AGES.length-1,c.age|0));},
 name(a){a=a===undefined?this.cur():a;return AGES[a].icon+' '+AGES[a].name;},
 unitOK(k){return (UNIT_AGE[k]||0)<=this.cur();},
 defOK(k){return (DEF_AGE[k]||0)<=this.cur();},
 fieldOK(k){return (FIELD_AGE[k]||0)<=this.cur();},
 techOK(k){return (TECH_AGE[k]||0)<=this.cur();},
 /* stat bonuses */
 unitMul(){return 1+.12*this.cur();},
 structMul(){return 1+.15*this.cur();},
 gatherMul(){return 1+.1*this.cur();},
 popBonus(){return 3*this.cur();},
 towerMul(){return (1+Sect.b('tower'))*(typeof Watch!=='undefined'?Watch.bonus():1)*Research.m('siege',.06)*(1+.1*this.cur())*(hasTech('ballistics')?1.3:1);},
 bldAgeNeed(l){return Math.max(0,l-2);},
 next(){const a=this.cur();return a+1<AGES.length?AGES[a+1]:null;},
 blocker(){const n=this.next();if(!n)return 'The realm is at its height';if(campTier()<n.tier)return 'Needs Realm Tier '+TIERN[n.tier-1];return '';},
 /* town advance: banked stockpile */
 canTown(){const n=this.next();return n&&!this.blocker()&&canPay(n.cost);},
 advanceTown(){if(!this.canTown())return false;const c=ensureCamp(),n=this.next();pay(n.cost);this.set(this.cur()+1);toast('The realm enters the '+n.name+'!');return true;},
 /* field advance: field stockpile (x1.25) + gold and rare materials from the vault, 40s at the Supply Post */
 fieldCost(){const n=this.next();if(!n)return null;const o={};for(const k in n.cost)o[k]=ECO_K.includes(k)?Math.round(n.cost[k]*1.25):n.cost[k];return o;},
 canField(){const n=this.next();if(!n||this.blocker()||!G.eco||G.eco.ageRes)return false;const o=this.fieldCost(),c=ensureCamp();
  return save.gold>=(o.gold||0)&&ECO_K.every(k=>G.eco.stock[k]>=(o[k]||0))&&SPC_K.every(k=>(c.res[k]||0)>=(o[k]||0));},
 advanceField(){if(G.fol||!this.canField())return false;const o=this.fieldCost(),c=ensureCamp();save.gold-=o.gold||0;for(const k of ECO_K)if(o[k])G.eco.stock[k]-=o[k];for(const k of SPC_K)if(o[k])c.res[k]-=o[k];
  G.eco.ageRes={to:this.cur()+1,t:40,max:40};banner('The Supply Post begins advancing to the '+AGES[this.cur()+1].name,3);writeSave();return true;},
 set(a){const c=ensureCamp(),old=this.cur();c.age=a;writeSave();
  if(G&&G.allies){const k=(1+.12*a)/(1+.12*old);for(const u of G.allies){if(u.dead||!u.bh)continue;u.bh*=k;u.bd*=k;Squad.apply(u);}}
  if(G&&G.ms&&a>=2&&old<2)for(const s of G.ms.structs)if(s.type==='wall'&&!s.stone){s.stone=true;s.maxhp*=1.6;s.hp*=1.6;}},
 update(dt){const E=G.eco;if(!E||!E.ageRes||G.fol)return;E.ageRes.t-=dt;if(E.ageRes.t<=0){const to=E.ageRes.to;E.ageRes=null;this.set(to);banner(AGES[to].icon+' The realm enters the '+AGES[to].name+'!',4);
  G.fx.push({k:'ring2',x:TC.x,y:TC.y,r:260,col:'#ffd98a',t:1.2,max:1.2});spark(TC.x,TC.y-60,'#ffe9a0',40,240);}},
 /* command-bar row (Base tab) */
 bar(){const n=this.next(),E=G.eco;let h=`<span class="cb-grp"><span class="cb-n">${this.name()}</span>`;
  if(E&&E.ageRes)h+=`<span class="cb-n">→ ${AGES[E.ageRes.to].name} ${Math.ceil(E.ageRes.t)}s</span>`;
  else if(n){const o=this.fieldCost(),b=this.blocker();h+=`<button data-c="age" ${this.canField()?'':'disabled'} title="${n.d}${b?' — '+b:''}">${n.icon} Advance to ${n.name} <small>${costTxt(o)}</small></button>`;}
  return h+'</span>';},
 /* counters as text, for tooltips */
 ctrTxt(cls){const C=CLS[cls];if(!C)return '';const beats=(BEATS[cls]||[]).map(k=>CLS[k].n),weak=Object.keys(BEATS).filter(k=>BEATS[k].includes(cls)).map(k=>CLS[k].n);
  return `${C.i} ${C.n}${beats.length?' · strong vs '+beats.join(', '):''}${weak.length?' · weak vs '+weak.join(', '):''}`;},
 unitTip(k){return this.ctrTxt(UCLS[k]||'inf')+(this.unitOK(k)?'':' · needs the '+AGES[UNIT_AGE[k]].name);},
 /* class tag over foes while commanding */
 tag(c,e){if(e.dormant)return;const C=CLS[eCls(e.def)];c.font='12px serif';c.textAlign='center';c.fillText(C.i,e.x,e.y-e.h-14);}};

/* ---- Hollow strength (combo of the Heartward Gradient, the Hollow Tide and Legion Doctrine) ----
   d = how far along the war map's capture order a section sits: 0 at the first landing, 1 at the Last Gate.
   Health  = e^(A·d^P) × tide        damage = health^0.62
   Elites  = a further e^(B·d^P) tougher and they arrive more often as d rises
   Tide    = +4% after every lost mission, capped at ×1.35, knocked back 40% whenever a zone is liberated
   Trials  = optional Blood Moon, Hollow Frenzy, Dread Clock and High Tide, picked before a deploy (41b_shards.js)
   Last Gate: the run clock starts 4 minutes in (the dread clock). Landing beachheads are gentler (×1.4 at most, was ×1.9). */
const HOL={A:1.4,B:.5,P:1.2,DEXP:.62,TSTEP:.04,TCAP:1.35,TBACK:.6,MOON:.12,FRENZY:.06,DREAD:240,BEACH:.4};
const secDist=(z,i)=>Math.max(0,Math.min(1,(ZO[z]+Math.max(0,i||0))/(SEC_TOT-1)));
/* ---- campaign difficulty: Normal, Medium (the tuned default), Hard, and the hidden Nightmare (unlocked by beating the game on Hard) ----
   Each mode reshapes the same Hollow curve: flat = health at the first landing, A = how steeply it climbs to the Last Gate,
   dmg = extra Hollow damage, B/elite/spawn = elite toughness, elite rate and crowd size, tide = how hard defeats feed the Hollow,
   counter/fall = Hollow counter-attacks and how long a contested section holds, cap = the most one hit can take,
   rew = gold/XP/supplies, shard/armor/greater = the Shard Forge drops. A clear counts at the lowest mode the campaign was played on. */
const DIFFS={
 normal:{n:'Normal',i:'🌿',col:'#9fe0a0',flat:.8,A:1.05,dmg:.78,B:.4,elite:.8,spawn:.9,tstep:.025,tcap:1.2,tback:.5,counter:.6,fall:4,dread:180,beach:.25,cap:.3,capBig:.5,rew:.85,shard:0,armor:.3,greater:5,
  d:'A gentler Hollow. Enemies hit softer, the Last Gate is less than half as tough, defeats barely feed the Tide and no hit takes more than 30% of your health.'},
 medium:{n:'Medium',i:'⚔️',col:'#9fd0ff',flat:1,A:1.4,dmg:1,B:.5,elite:1,spawn:1,tstep:.04,tcap:1.35,tback:.6,counter:1,fall:3,dread:240,beach:.4,cap:.4,capBig:.6,rew:1,shard:0,armor:.3,greater:5,
  d:'The war as intended. The Hollow grows steadily stronger toward its stronghold and every defeat feeds the Tide.'},
 hard:{n:'Hard',i:'🔥',col:'#ffb07a',flat:1.064,A:1.54,dmg:1.064,B:.55,elite:1.1,spawn:1.05,tstep:.045,tcap:1.45,tback:.65,counter:1.2,fall:3,dread:255,beach:.45,cap:.43,capBig:.63,rew:1.25,shard:.05,armor:.3,greater:5,
  d:'A Hollow that pushes back. Tougher at every step, more elites, a fiercer Tide and more counter-attacks. +25% gold, XP and supplies, +5% shard chance. Beat the game here to unlock something else.'},
 nightmare:{n:'Nightmare',i:'💀',col:'#ff6a8a',flat:1.143,A:1.7,dmg:1.143,B:.62,elite:1.22,spawn:1.12,tstep:.05,tcap:1.6,tback:.75,counter:1.4,fall:2,dread:275,beach:.52,cap:.46,capBig:.69,rew:1.6,shard:.1,armor:.45,greater:3,
  d:'The Hollow at full strength. Contested sections fall in 2 missions, the Tide climbs to ×1.6, counter-attacks come often and the Last Gate is a wall. +60% gold, XP and supplies, +10% shard chance, Greater shards from heat 3 and a 45% Heartforged chance at heat 8.'}};
const DIFF_K=['normal','medium','hard','nightmare'];
function diffK(){const c=save.camp;return c&&DIFFS[c.diff]?c.diff:'medium';}
function DF(){return DIFFS[diffK()];}
function nmOpen(){return !!(save.nmUnl||(typeof Admin!=='undefined'&&Admin.on&&Admin.on('free')));}
const diffR=k=>DIFF_K.indexOf(k);
function setDiff(k){if(!DIFFS[k]||(k==='nightmare'&&!nmOpen()))return false;const c=ensureCamp(),lo=c.dlow||diffK();c.diff=k;c.dlow=diffR(k)<diffR(lo)?k:lo;writeSave();return true;}
/* a fresh war map on a chosen mode: heroes, gold, gear, shards and armour carry over; the map, buildings, supplies and Tide start again */
function newCampaign(k){if(!DIFFS[k]||(k==='nightmare'&&!nmOpen()))return false;save.camp=null;const c=ensureCamp();Sect.st();c.diff=k;c.dlow=k;writeSave();return true;}
/* the whole realm liberated: record the clear at the lowest mode used; a Hard (or Nightmare) clear opens Nightmare */
function recordClear(){const c=ensureCamp();if(c.cleared)return null;c.cleared=1;const k=c.dlow||diffK();save.clears=save.clears||{};save.clears[k]=(save.clears[k]||0)+1;save.clears.n=(save.clears.n||0)+1;
 const fresh=!save.nmUnl&&diffR(k)>=diffR('hard');if(fresh)save.nmUnl=1;writeSave();return {k,nm:fresh};}
const hollowBase=d=>DF().flat*Math.exp(DF().A*Math.pow(d,HOL.P));
const eliteMul=d=>Math.exp(DF().B*Math.pow(d,HOL.P));
function tideMul(run){const D=DF();if(run&&hasTrial('tide'))return D.tcap;const c=ensureCamp();return Math.min(D.tcap,Math.exp(D.tstep*(c.tide||0)));}
/* the run's Hollow Trials (picked on the war map) scale the Hollow; see 41b_shards.js */
function runEv(){const t=runTrials();if(!t.length)return null;const m=t.includes('moon'),f=t.includes('frenzy');return {hp:(m?1.6:1)*(f?.85:1),dmg:(m?1.3:1)*(f?1.2:1),spawn:f?1.5:1,xp:f?1.5:1};}
function hollowD(){if(!G||G.campZone===undefined)return 0;return secDist(G.campZone||0,G.campSect);}
function beachMul(){const z=G&&G.campZone||0;if(!z||!G.terr||G.zone!=='world')return 1;return 1+DF().beach*Math.max(0,1-Terr.share()/.55);}
function zonePressure(){if(!G)return 1;if(G.zpAt!==undefined&&G.clk-G.zpAt<2)return G.zpV;G.zpAt=G.clk;
 if(G.mode==='hub'||G.campZone===undefined)return G.zpV=1;const e=runEv();return G.zpV=hollowBase(hollowD())*(G.tut?1:tideMul(true))*beachMul()*(e?e.hp:1);}
function zoneDmgP(){const e=runEv();return Math.pow(zonePressure()/(e?e.hp:1),HOL.DEXP)*(e?e.dmg:1)*DF().dmg;}
/* what the war map shows: the Hollow's strength at a section, tide included */
function hollowAt(z,i){return hollowBase(secDist(z,i))*tideMul();}
