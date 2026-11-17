/* ============================ tutorials ============================
   Tour   — a spotlight walk through the hub, shown the first time the game opens (skippable, replayable).
   Tut    — guided training missions for the two roles. A safe run: no ambient spawns, no assaults,
            the hero cannot fall, and nothing counts toward the campaign. Each step says what to do,
            why it matters, and checks itself off. */
const TUT_SEED=771234;
function tutEl(id,cls){let e=$('#'+id);if(!e){e=document.createElement('div');e.id=id;if(cls)e.className=cls;document.body.appendChild(e);}return e;}

/* ---------------- hub tour ---------------- */
const TOUR=[
 {t:'Welcome to Sentinel Rise',d:'Lead expeditions into the Hollow, bring what you find home, and grow the town until all five zones are free. This tour takes about a minute.',why:'You can replay it, or jump into a training mission, from the 🎓 button at the top.'},
 {sel:'.cw-tabbox',t:'Five sections',d:'Heroes, Squad, Campaign, Town and Party. Gold badges mark things you can act on right now.'},
 {tab:'heroes',sel:'.sr-rgrid',t:'Choose a hero',d:'Each hero has a signature weapon, a passive and a special ability. Champion levels, earned from the gold you bring home, unlock a second ability and more.',why:'Heroes → Shard Forge fuses the ability shards you win into 63 extra abilities to carry into a run.'},
 {tab:'squad',sel:'#hubBody .sr-two>section:first-child',t:'Your squad',d:'Up to four soldiers march with the hero. Recruit and retrain them here; they rank up and pick perks as they survive missions.',why:'Extra troops beyond four are sent to hold your territory.'},
 {tab:'campaign',sel:'#hubBody .cw-panel',t:'Pick where to fight',d:'Each zone is split into the sections painted on the war map. Click one next to your land, choose a mission and Deploy: a victory captures it and grants its benefit. Hold every section to liberate the zone.',why:'The Hollow strikes back: a gold section is contested and falls if you don\'t retake it within 3 missions. Pick Normal, Medium or Hard on the war map.'},
 {tab:'town',sel:'.bd-sub',t:'Grow the town',d:'Buildings unlock units and upgrades. Research advances after each mission. The Forge gives permanent boosts to every hero.',why:'Half the gold you extract becomes food, timber, iron and lore for the town. Town → Library is where you study the Hollow: research a foe once you have killed enough of them to deal more damage to it.'},
 {tab:'party',sel:'.sr-role',t:'Two ways to play',d:'The Hero fights on the ground. The Strategist commands the squad, builds defences and casts spells from above. Solo, press Tab in a run to switch.',why:'Up to four can play together. Friends need the game shared with them directly and must be signed in to join a party.'},
 {sel:'.cw-barbox',t:'Ready to go',d:'Your champions, gold, squad and destination at a glance. Press Enter the Hollow (or Deploy on the war map) to begin.',why:'Falling in the Hollow loses what you carry. Extract at a Recall Anchor to keep it.'},
 {t:'Learn by doing',d:'The First Watch teaches both sides of the game in one easy mission. The shorter drills focus on one role each. All are replayable from 🎓.',end:true}];
const Tour={i:0,on:false,
 start(){if(typeof goTab!=='function')return;this.on=true;this.i=0;this.prevTab=tab;$('#guide').classList.remove('show');this.show();},
 close(done){this.on=false;save.tourDone=1;save.seenGuide=1;writeSave();const o=$('#tour');if(o)o.style.display='none';tab=done?'heroes':(this.prevTab||'heroes');if($('#hub').classList.contains('show'))renderHub();},
 show(){const S=TOUR[this.i],o=tutEl('tour');o.style.display='block';
  if(S.tab){goTab(S.tab);}
  o.innerHTML=`<div class="tour-hole"></div><div class="tour-card"><div class="tc-k">Tour · ${this.i+1}/${TOUR.length}</div><h3>${S.t}</h3><p>${S.d}</p>${S.why?`<div class="tc-why">${S.why}</div>`:''}
   <div class="tc-b">${S.end?`${save.tutDone&&save.tutDone.first?'':'<button class="sr-btn gld" data-tour="first">🛡 The First Watch</button>'}<button class="sr-btn" data-tour="hero">⚔ Hero drill</button><button class="sr-btn" data-tour="strat">⚑ Strategist drill</button><button class="sr-btn" data-tour="done">Explore on my own</button>`
   :`${this.i?'<button class="sr-btn" data-tour="back">Back</button>':''}<button class="sr-btn gld" data-tour="next">${this.i===0?'Show me':'Next'}</button><span style="flex:1"></span><button class="sr-chip" data-tour="skip">Skip tour</button>`}</div></div>`;
  o.onclick=e=>{const b=e.target.closest('[data-tour]');if(!b)return;const k=b.dataset.tour;
   if(k==='next'){this.i++;this.show();}else if(k==='back'){this.i--;this.show();}else if(k==='skip'||k==='done')this.close(k==='done');
   else{this.close(true);Tut.start(k);}};
  requestAnimationFrame(()=>this.place(S));},
 place(S){const o=$('#tour');if(!o)return;const hole=o.querySelector('.tour-hole'),card=o.querySelector('.tour-card'),el=S.sel&&document.querySelector(S.sel);
  if(!el){hole.style.cssText='left:50%;top:45%;width:0;height:0';card.style.left=Math.max(12,innerWidth/2-230)+'px';card.style.top=Math.max(12,innerHeight*.32)+'px';return;}
  const r=el.getBoundingClientRect(),p=8;hole.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px`;
  const cw=Math.min(440,innerWidth-24);card.style.width=cw+'px';const ch=card.offsetHeight||190,g=18;let x,y;
  // below, above, right of, left of the highlight — whichever fits; inside it as a last resort
  if(r.bottom+g+ch<innerHeight-8){x=r.left+r.width/2-cw/2;y=r.bottom+g;}
  else if(r.top-g-ch>8){x=r.left+r.width/2-cw/2;y=r.top-g-ch;}
  else if(r.right+g+cw<innerWidth-8){x=r.right+g;y=r.top+Math.min(40,r.height/4);}
  else if(r.left-g-cw>8){x=r.left-g-cw;y=r.top+Math.min(40,r.height/4);}
  else{x=r.right-cw-24;y=r.top+24;}
  card.style.left=Math.max(12,Math.min(innerWidth-cw-12,x))+'px';card.style.top=Math.max(10,Math.min(innerHeight-ch-10,y))+'px';}};
addEventListener('resize',()=>{if(Tour.on)Tour.place(TOUR[Tour.i]);});

/* ---------------- training missions ---------------- */
const TUT_STEPS={
 hero:[
  {t:'Pick a pendant',d:'Every run begins with a choice of three pendants. Click one, or press 1, 2 or 3.',why:'Pendants are the only gear with special effects — burn, poison, even an extra skill. They shape your whole run.',done:()=>G.state==='play'},
  {t:'Move',d:'Move with WASD or the arrow keys (on touch, drag anywhere). Walk to the glowing marker.',why:'You never press attack. Where you stand is the whole skill: stay close enough to hit, far enough not to be swarmed.',
   start(s){s.m=Tut.spot(260,-170);},done:s=>Tut.near(s.m,60)},
  {t:'Fight',d:'Cutpurses are coming out of the hedgerows. Your weapon fires on its own — keep moving and let them walk into it.',why:'Kiting (moving while you attack) beats standing still against every enemy in the Hollow.',
   start(s){s.foes=Tut.spawn('g_scrapper',6,G.p.x+380,G.p.y-40,120,.6);},done:s=>Tut.cleared(s.foes)},
  {t:'Level up',d:'Foes drop green XP gems — walk over them. When the bar fills, pick a boon.',why:'Boons stack into your build. Some weapons fuse into stronger ones when both are levelled.',
   start(s){s.t0=G.clk;},tick(s){if(G.level<2&&G.clk-s.t0>5&&G.state==='play'){addXp(Math.max(1,G.xpNeed-G.xp));}},done:()=>G.level>=2&&G.state==='play'},
  {t:'Use your ability',d:'A tight pack is closing in. Press Q or Space (or tap the round button) to unleash your signature ability.',why:'Abilities hit hard but recharge slowly. Save them for groups or emergencies.',
   start(s){s.t0=G.clk;s.foes=Tut.spawn('g_scrapper',7,G.p.x+190,G.p.y+40,55,.7);},done:s=>(G.abT||0)>s.t0&&Tut.cleared(s.foes)},
  {t:'Dodge',d:'Press Alt (Option on a Mac), or tap the small 💨 button, to dash. For a moment nothing can hit you, so dodge through the red warnings before an attack lands.',why:'Big attacks always show a warning on the ground first. Dodge has a short cooldown, so save it for the hits that matter.',
   start(s){s.t0=G.clk;},done:s=>(G.dgT||0)>s.t0},
  {t:'Grab the loot',d:'Walk over the chest to open it. Gold and loot ride in your backpack.',why:'Anything you carry is lost if you fall. Only extracting banks it.',
   start(s){const c={x:G.p.x-230,y:G.p.y+120,kind:'chest',n:1,min:1};G.chests.push(c);s.c=c;s.m=c;},done:s=>s.c.open},
  {t:'Your squad',d:'Your soldiers follow and fight beside you — up to four. Press Tab at any time to take command: select them and give orders from above.',why:'A healthy squad holds the line while you handle warlords. Extra troops guard your territory.',info:1},
  {t:'Extract',d:'In a real run the Recall Anchor opens at 5:00. Here it is open now — stand inside until the ring fills.',why:'Extracting banks your gold and materials, trains your champion and advances town research.',
   start(s){const pt={x:G.p.x+300,y:G.p.y+160,r:78,life:99999,prog:0,perma:true};G.portals.push(pt);s.m=pt;},done:()=>G.recallT>0}],
 strat:[
  {t:'Command from above',d:'As Strategist you have no hero. You lead the squad, build defences and cast spells while the hero fights.',why:'The hero wins fights; the strategist wins the war.',info:1},
  {t:'Move the camera',d:'Pan with WASD or the arrow keys, or drag with the right mouse button. Look over to the marker.',why:'You can watch the whole front, not just one fight.',
   start(s){s.m=Tut.spot(820,-260);},done:s=>Math.hypot(G.ccx-s.m.x,G.ccy-s.m.y)<260},
  {t:'Select your soldiers',d:'Press Q or click Select all, or drag a box around your soldiers.',why:'Orders go only to the units you have selected.',done:()=>Squad.sel&&Squad.sel.size>0},
  {t:'Give a move order',d:'Right-click the ground near the marker to send them there.',why:'Position your squad where the fight will be — on a pass, a road or a region under attack.',
   start(s){s.m=Tut.spot(520,180);},done:s=>Tut.allies().filter(a=>Math.hypot(a.x-s.m.x,a.y-s.m.y)<150).length>=Math.min(2,Tut.allies().length)},
  {t:'Win a skirmish',d:'Outlaws! Click one to focus fire, or press X and click to attack-move. Selected soldiers obey.',why:'Focus fire drops threats one at a time; spread-out damage loses fights.',
   start(s){const m=TUT.prev.m||{x:520,y:180};s.foes=Tut.spawn('g_scrapper',6,m.x+260,m.y-30,90,.55);},done:s=>Tut.cleared(s.foes)},
  {t:'Build a tower',d:'Open ⚒ Build in the command bar, pick the Arrow Tower, then click near the marker by the Supply Post.',why:'Towers hold ground on their own. Salvage ⚙ pays for them — it comes from fights and waves.',
   start(s){if(G.ms){G.ms.salv=Math.max(G.ms.salv||0,140);}s.n0=Tut.towers();const b=typeof TC!=='undefined'?TC:{x:0,y:0};s.m=Tut.spot(b.x+190,b.y+120);Squad.tabC='build';Squad.syncUI();},done:s=>Tut.towers()>s.n0},
  {t:'Cast a spell',d:'A raid is coming at your tower. Open ✨ Spells, choose Firestorm or Frost Field, then click on the enemies.',why:'Spells turn a losing fight. They have long cooldowns, so pick the moment.',
   start(s){s.t0=G.clk;const m=TUT.prev.m;s.m={x:m.x+520,y:m.y+40};s.foes=Tut.spawn('g_scrapper',8,s.m.x,s.m.y,80,.8);Squad.tabC='spells';Squad.syncUI();},
   tick(s){if(Tut.cleared(s.foes))s.foes=Tut.spawn('g_scrapper',8,s.m.x,s.m.y,80,.8);},done:s=>Object.keys(G.spells||{}).some(k=>G.spells[k]-SPELLS[k].cd*.5>s.t0)},
  {t:'Grow the base',d:'Workers gather food, timber, iron and lore. In 🏰 Base you train levies and raise buildings — everything gathered is banked for the Town.',why:'A strong base keeps the hero supplied and the frontier held, and it builds the Town between runs.',info:1,last:1}]};
/* The First Watch: the opening mission, offered the first time the game opens. Both sides of the game in one easy run:
   fight as the hero, press Tab to command the squad from above (orders, a tower, a spell), then return and extract.
   Foes are weakened, the hero cannot fall and nothing counts toward the campaign. Skippable at any point. */
{const H=TUT_STEPS.hero,S=TUT_STEPS.strat,soft=(st,hp)=>Object.assign({},st,st.start?{start(s){const sp=Tut.spawn;Tut.spawn=(id,n,x,y,r,k)=>sp.call(Tut,id,Math.max(3,n-2),x,y,r,(k||1)*hp);try{st.start(s);}finally{Tut.spawn=sp;}}}:{});
 TUT_STEPS.first=[
  {t:'The First Watch',d:'The temporal faults are opening. Things are crawling out of them, and Sentinel Rise is the last watch between them and the Concord. Hold the fields, then bring your people home.',why:'This first mission is gentle: you cannot fall here and nothing is lost. Skip it any time with ✕.',info:1},
  H[0],H[1],soft(H[2],.6),
  Object.assign({},H[3],{why:'Boons stack into your build. Skills keep levelling for the whole run: past level 6 every level rolls a Common to Legendary upgrade.'}),
  soft(H[4],.6),H[5],H[6],
  {t:'The other side: take command',d:'Press Tab (or the ⚑ button) to rise above the field. Time slows while you command.',why:'Every run has two sides. The hero fights; the commander moves soldiers, builds towers and casts spells. Solo you swap between them, in a party one player can be the Strategist.',
   start(s){if(Tut.allies().length<3){for(const k of ['footman','bowman']){if(UNITS[k])Squad.spawn(k,G.p.x+rand(-60,60),G.p.y+rand(30,80));}}},done:()=>G.cmd},
  S[2],S[3],soft(S[4],.6),S[5],soft(S[6],.5),
  {t:'Back to the hero',d:'Press Tab again to drop back into your hero.',why:'Swap whenever the fight needs it: command to set up, hero to finish.',done:()=>!G.cmd&&G.state==='play'},
  {t:'Something from the fault',d:'A Drifter, one of the Hollow, has slipped through. Cut it down.',why:'Hollow foes come from the temporal faults. Each one you kill goes in the Library (Town → Library); study them there to hit them harder.',
   start(s){s.foes=Tut.spawn('h_drifter',1,G.p.x+300,G.p.y-60,10,.3);s.m=s.foes[0];},tick(s){if(s.foes&&s.foes[0]&&!s.foes[0].dead)s.m=s.foes[0];},done:s=>Tut.cleared(s.foes)},
  H[8]];} // H[8] is Extract (H[5] is Dodge)
let TUT=null;
const Tut={
 start(role){if(!TUT_STEPS[role])return;$('#tutmenu')&&$('#tutmenu').classList.remove('show');$('#settings').classList.remove('show');$('#guide').classList.remove('show');
  this.role=role;save.introDone=1;writeSave();startRun({seed:TUT_SEED,keepSeed:true,zone:0,mission:'exped',role:role==='strat'?'strat':'hero',tut:role});
  G.tut=role;G.chestT=1e9;G.nextPortal=1e9;G.aslT=1e9;TUT={i:-1,role,prev:{},s:{}};this.next();},
 spot(dx,dy){const x=(G.role==='strat'?0:G.p.x)+dx,y=(G.role==='strat'?0:G.p.y)+dy;return {x,y};},
 near(m,r){return m&&Math.hypot(G.p.x-m.x,G.p.y-m.y)<r;},
 allies(){return (G.allies||[]).filter(a=>!a.dead&&a.garr===undefined&&!a.zg);},
 towers(){return G.ms&&G.ms.structs?G.ms.structs.filter(s=>TOWER_ORDER.includes(s.type)).length:0;},
 spawn(id,n,x,y,spread,hpK){const out=[];for(let i=0;i<n;i++){const a=i/n*TAU,e=makeEnemy(id,x+Math.cos(a)*spread*(.6+Math.random()*.5),y+Math.sin(a)*spread*.7,{});e.maxhp*=hpK||1;e.hp=e.maxhp;e.tut=1;G.enemies.push(e);out.push(e);}return out;},
 cleared(L){return !L||L.every(e=>e.dead);},
 next(){if(!TUT)return;TUT.prev=TUT.s;TUT.i++;const S=TUT_STEPS[TUT.role][TUT.i];if(!S){this.complete();return;}TUT.s={};if(S.start)S.start(TUT.s);TUT.t0=G.clk;this.ui();},
 update(){if(!TUT||!G||!G.tut||G.state==='ended')return;const S=TUT_STEPS[TUT.role][TUT.i];if(!S)return;if(S.tick)S.tick(TUT.s);
  if(!S.info&&S.done&&S.done(TUT.s)){if(!TUT.ok){TUT.ok=G.clk;this.ui(true);}else if(G.clk-TUT.ok>.9){TUT.ok=0;this.next();}}},
 ui(ok){const el=tutEl('tutbox');if(!TUT){el.style.display='none';return;}const L=TUT_STEPS[TUT.role],S=L[TUT.i];if(!S){el.style.display='none';return;}
  el.style.display='block';el.className=ok?'ok':'';
  el.innerHTML=`<div class="tb-h"><span>${TUT.role==='first'?'🛡 The First Watch':'🎓 '+(TUT.role==='strat'?'Strategist':'Hero')+' training'} · ${TUT.i+1}/${L.length}</span><button data-t="end" title="${TUT.role==='first'?'Skip the first mission':'Leave training'}">✕</button></div>
   <div class="tb-pips">${L.map((_,i)=>`<i class="${i<TUT.i?'on':i===TUT.i?'cur':''}"></i>`).join('')}</div>
   <h3>${ok?'✔ ':''}${S.t}</h3><p>${S.d}</p><div class="tb-why"><b>Why it matters</b>${S.why}</div>
   <div class="tb-b">${S.info?`<button class="sr-btn gld" data-t="next">${S.last?'Finish training':'Got it →'}</button>`:`<button class="sr-chip" data-t="skip">Skip step</button>`}</div>`;
  el.onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;e.stopPropagation();const k=b.dataset.t;if(k==='next'||k==='skip')this.next();else if(k==='end')this.quit();};},
 quit(){if(!G)return;const first=TUT&&TUT.role==='first';G.state='ended';TUT=null;this.ui();Squad.syncUI();showHub();toast(first?'Skipped. Replay The First Watch any time from 🎓':'Training ended — replay it any time from 🎓');if(first&&!save.tourDone)setTimeout(()=>Tour.start(),500);},
 complete(){const role=TUT.role;G.state='ended';TUT=null;this.ui();Squad.syncUI();save.tutDone=save.tutDone||{};const first=!save.tutDone[role];save.tutDone[role]=1;if(role==='first'){save.tutDone.hero=save.tutDone.strat=1;}if(first)save.gold+=role==='first'?300:150;writeSave();
  const o=tutEl('tutdone','overlay');o.classList.add('show');const other=role==='strat'?'hero':'strat';
  if(role==='first')return this.firstDone(first);
  const keys=role==='strat'?['Select, then right-click to move; click a foe to focus fire.','Towers and spells hold ground while the hero fights warlords.','Workers and the base feed the Town between runs.']:['Keep moving — your weapons fire on their own.','Use your ability on packs or in emergencies.','Extract to keep your loot; falling loses what you carry.'];
  o.innerHTML=`<div class="box" style="max-width:520px"><h1 style="font-size:26px;color:var(--gold);letter-spacing:.1em">TRAINING COMPLETE</h1><p style="margin:6px 0 12px;color:#d8d0bc">${role==='strat'?'Strategist':'Hero'} basics learned.${first?' <b style="color:#ffd98a">+150 gold</b> for finishing.':''}</p>
   <div style="text-align:left;display:flex;flex-direction:column;gap:6px;margin:0 auto 16px;max-width:420px">${keys.map(k=>`<div style="font-size:15px;color:#e8e0c8">✔ ${k}</div>`).join('')}</div>
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="sr-btn gld" data-d="hub">Back to Sentinel Rise</button><button class="sr-btn" data-d="${other}">Try ${other==='strat'?'Strategist':'Hero'} training</button></div></div>`;
  o.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;o.classList.remove('show');if(b.dataset.d==='hub')showHub();else Tut.start(b.dataset.d);};},
 firstDone(first){const o=tutEl('tutdone','overlay');o.classList.add('show');
  const keys=['Keep moving: your weapons fire on their own.','Use your ability on packs; loot rides in your backpack until you extract.','Tab to command: select, right-click to move, click a foe to focus fire.','Towers and spells hold ground while the hero fights.','Extract to keep everything; falling loses what you carry.'];
  o.innerHTML=`<div class="box" style="max-width:540px"><h1 style="font-size:26px;color:var(--gold);letter-spacing:.1em">THE FIRST WATCH HOLDS</h1><p style="margin:6px 0 12px;color:#d8d0bc">You have fought on the ground and commanded from above.${first?' <b style="color:#ffd98a">+300 gold</b> to start the town.':''}</p>
   <div style="text-align:left;display:flex;flex-direction:column;gap:6px;margin:0 auto 16px;max-width:440px">${keys.map(k=>`<div style="font-size:15px;color:#e8e0c8">✔ ${k}</div>`).join('')}</div>
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="sr-btn gld" data-d="hub">Enter Sentinel Rise</button></div></div>`;
  o.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;o.classList.remove('show');showHub();if(!save.tourDone)setTimeout(()=>Tour.start(),500);};},
 /* first open: offer the First Watch before anything else */
 intro(){const o=tutEl('tutintro','overlay');o.classList.add('show');
  o.innerHTML=`<div class="box" style="max-width:560px"><div style="font-size:13px;letter-spacing:.2em;color:#c9b27a;text-transform:uppercase">Before the Sundering</div><h1 style="font-size:30px;color:var(--gold);letter-spacing:.08em;margin:4px 0 10px">THE FIRST WATCH</h1>
   <p style="color:#e2dac6;line-height:1.55;margin:0 0 10px">Cracks in time are opening across the land, and the Hollow pours through them. Sentinel Rise is the watch that stands between them and the Concord.</p>
   <p style="color:#b9c2cc;font-size:14.5px;margin:0 0 16px">A short, easy first mission teaches both sides of the game: fighting as the hero, and commanding your squad from above. About five minutes. You cannot fall, and nothing is lost.</p>
   <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="sr-btn gld" data-i="go">Begin the First Watch</button><button class="sr-btn" data-i="skip">Skip to Sentinel Rise</button></div></div>`;
  o.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;o.classList.remove('show');save.introDone=1;writeSave();if(b.dataset.i==='go')Tut.start('first');else Tour.start();};},
 /* world markers and edge arrows */
 drawWorld(c){if(!TUT||!G.tut)return;const s=TUT.s;const m=s.m;if(!m||(s.c&&s.c.open))return;const t=G.clk;c.save();c.strokeStyle='#ffd98a';c.lineWidth=3;c.globalAlpha=.55+.35*Math.sin(t*4);
  c.beginPath();c.ellipse(m.x,m.y,46+6*Math.sin(t*3),22+3*Math.sin(t*3),0,0,TAU);c.stroke();c.globalAlpha=.9;c.fillStyle='#ffd98a';c.beginPath();c.moveTo(m.x,m.y-34-6*Math.abs(Math.sin(t*3)));c.lineTo(m.x-10,m.y-54);c.lineTo(m.x+10,m.y-54);c.closePath();c.fill();c.restore();},
 hud(c){if(!TUT||!G.tut)return;const m=TUT.s.m;if(m&&!(TUT.s.c&&TUT.s.c.open))edgeArrow(c,m.x,m.y,'#ffd98a','Objective');}};
/* hub entry points: the 🎓 button, settings and the guide */
$('#tutBtn').onclick=()=>tutMenu();
$('#setTour').onclick=()=>{$('#settings').classList.remove('show');Tour.start();};$('#setTutH').onclick=()=>Tut.start('hero');$('#setTutS').onclick=()=>Tut.start('strat');
$('#gdTut').onclick=e=>{e.preventDefault();$('#guide').classList.remove('show');tutMenu();};
function tutMenu(){const o=tutEl('tutmenu','overlay');const d=save.tutDone||{};
 o.innerHTML=`<div class="box" style="max-width:460px;text-align:left"><h1 style="font-size:24px;color:var(--gold);letter-spacing:.12em">TRAINING</h1>
  <div class="tm-opt" data-m="tour"><b>🗺️ Hub tour</b><span>One-minute walk through the menus.</span></div>
  <div class="tm-opt" data-m="first"><b>🛡 The First Watch ${d.first?'<em>✔ done</em>':''}</b><span>The full starting mission: hero and commander, gently. About 5 minutes.</span></div>
  <div class="tm-opt" data-m="hero"><b>⚔ Hero training ${d.hero?'<em>✔ done</em>':''}</b><span>Move, fight, level up, loot and extract. About 3 minutes.</span></div>
  <div class="tm-opt" data-m="strat"><b>⚑ Strategist training ${d.strat?'<em>✔ done</em>':''}</b><span>Command the squad, build a tower and cast a spell. About 3 minutes.</span></div>
  <div style="text-align:right;margin-top:12px"><button class="sm" data-m="close">Close</button></div></div>`;
 o.classList.add('show');o.onclick=e=>{if(e.target===o){o.classList.remove('show');return;}const b=e.target.closest('[data-m]');if(!b)return;const k=b.dataset.m;o.classList.remove('show');if(k==='tour')Tour.start();else if(k!=='close')Tut.start(k);};}
