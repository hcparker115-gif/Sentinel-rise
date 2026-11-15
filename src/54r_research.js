/* ============================ town research ============================
   Long-term studies run at the town Academy. Pick a project and pay its cost from the town
   stores; it advances one step for every mission played (two for a successful one), so a rank
   is earned over several expeditions rather than bought outright. Each line has five ranks. */
const RSCH_GRP=[['eco','Economy','🌾'],['dmg','Damage types','⚔️'],['spell','Spellcraft','🔮'],['ctl','Control','🌀'],['war','Warcraft','🏰']];
const RSCH={
 forage:{g:'eco',i:'🌾',n:'Foraging Rites',per:'+8% food & timber gathered',sec:'food'},
 delving:{g:'eco',i:'⛏️',n:'Deep Delving',per:'+8% iron & lore gathered',sec:'timber'},
 tithes:{g:'eco',i:'🪙',n:'Royal Tithes',per:'+6% town supplies from run gold',sec:'food'},
 prospect:{g:'eco',i:'💠',n:'Prospecting',per:'+6% loot luck — better chests and drops',sec:'iron'},
 edge:{g:'dmg',i:'🗡️',n:'Tempered Steel',per:'+4% physical damage',sec:'iron'},
 arcane:{g:'dmg',i:'✨',n:'Arcane Theory',per:'+4% magic damage',sec:'lore'},
 fire:{g:'dmg',i:'🔥',n:'Pyromancy',per:'Burns +12% damage and +0.3s; Pyromancer splash burns harder',sec:'timber'},
 frost:{g:'dmg',i:'❄️',n:'Cryomancy',per:'Chill slows +3% more and lasts 12% longer',sec:'lore'},
 storm:{g:'dmg',i:'⚡',n:'Stormcraft',per:'Shock arcs +3% more often and hit 10% harder',sec:'iron'},
 venom:{g:'dmg',i:'☠️',n:'Toxicology',per:'Poison +12% damage; +1 max stack at ranks 3 and 5',sec:'food'},
 potency:{g:'spell',i:'🔮',n:'Spellweaving',per:'Abilities & strategic spells +6% power',sec:'lore'},
 focus:{g:'spell',i:'⏳',n:'Focused Casting',per:'Ability & spell cooldowns −3%',sec:'lore'},
 area:{g:'spell',i:'💥',n:'Wide Casting',per:'Area effects +6% radius (abilities, spells, caster splash)',sec:'timber'},
 control:{g:'ctl',i:'🌀',n:'Crowd Control',per:'Stuns, slows and knockback +10% stronger; +1% stun chance',sec:'iron'},
 binding:{g:'ctl',i:'⛓️',n:'Binding Wards',per:'Stagger-proof foes take +4% damage from you and your squad',sec:'lore'},
 fort:{g:'war',i:'🧱',n:'Masonry',per:'Walls, towers and field buildings +8% HP',sec:'timber'},
 siege:{g:'war',i:'🏹',n:'Siegecraft',per:'Towers +6% damage',sec:'iron'},
 drill:{g:'war',i:'🎖️',n:'Drill Yards',per:'Squad and levies +5% HP and damage',sec:'food'},
 medicine:{g:'war',i:'⚕️',n:'Field Medicine',per:'Soldiers regenerate 0.4% HP/s; hero +0.15 HP/s',sec:'food'},
 wayfind:{g:'war',i:'🧭',n:'Wayfinding',per:'Delve traps deal 8% less damage',sec:'timber'}};
const RSCH_K=Object.keys(RSCH),RSCH_MAX=5;
const Research={
 st(){const c=ensureCamp();if(!c.rsch)c.rsch={lv:{},act:[]};return c.rsch;},
 lv(id){const c=save.camp;return (c&&c.rsch&&c.rsch.lv[id])||0;},
 m(id,per){return 1+(per||0)*this.lv(id);},
 slots(){return 1+(typeof Ages!=='undefined'&&Ages.cur()>=2?1:0)+(campTier()>=4?1:0);},
 need(r){return 2*r;},                       // progress points for rank r (a successful mission gives 2, any other mission 1)
 cost(id,r){const R=RSCH[id],o={gold:Math.round(40*Math.pow(r,1.3)),lore:Math.round(12*Math.pow(r,1.5))};o[R.sec]=(o[R.sec]||0)+Math.round(16*Math.pow(r,1.45));return o;},
 active(id){return this.st().act.find(a=>a.id===id);},
 can(id){const s=this.st(),r=this.lv(id)+1;if(r>RSCH_MAX||this.active(id))return false;return s.act.length<this.slots()&&canPay(this.cost(id,r));},
 start(id){if(!this.can(id))return false;const r=this.lv(id)+1;pay(this.cost(id,r));this.st().act.push({id,r,p:0,need:this.need(r)});writeSave();return true;},
 cancel(id){const s=this.st(),a=this.active(id);if(!a)return;const c=this.cost(id,a.r),e=ensureCamp().eco;for(const k in c)e[k]=(e[k]||0)+Math.floor(c[k]*.5);s.act=s.act.filter(x=>x!==a);writeSave();},
 idle(){const s=this.st();return s.act.length<this.slots()&&RSCH_K.some(id=>this.can(id));},
 /* called once per finished mission */
 finish(success){const s=this.st(),done=[],step=success?2:1;
  for(const a of s.act){a.p+=step;if(a.p>=a.need){s.lv[a.id]=a.r;done.push(a);}}
  s.act=s.act.filter(a=>a.p<a.need);return {done,step,act:s.act.map(a=>({id:a.id,r:a.r,p:a.p,need:a.need}))};},
 summary(rep){if(!rep||(!rep.done.length&&!rep.act.length))return '';
  return `<div class="note" style="text-align:left;display:inline-block;line-height:1.5"><b style="color:#c8d8ff">Academy research</b> (+${rep.step} progress)<br>${rep.done.map(a=>`<b style="color:#ffd98a">✔ ${RSCH[a.id].i} ${RSCH[a.id].n} ${TIERN[a.r-1]} complete</b> — ${RSCH[a.id].per}`).join('<br>')}${rep.done.length&&rep.act.length?'<br>':''}${rep.act.map(a=>`${RSCH[a.id].i} ${RSCH[a.id].n} ${TIERN[a.r-1]}: ${a.p}/${a.need}`).join('<br>')}</div>`;}};
/* view: Town → Research */
function viewResearch(){const s=Research.st(),sl=Research.slots();
 const act=s.act.map(a=>{const R=RSCH[a.id],left=a.need-a.p;return `<div class="sr-ract"><span class="ri">${R.i}</span><div class="rm"><div class="rt"><b>${R.n} ${TIERN[a.r-1]}</b><span>${a.p}/${a.need}</span></div><div class="rb"><i style="width:${a.p/a.need*100}%"></i></div><small>${R.per} · about ${Math.ceil(left/2)} more successful mission${Math.ceil(left/2)>1?'s':''} (a failed run counts half)</small></div><button class="sr-chip" data-rcancel="${a.id}" title="Stop this study and recover half its cost">Cancel</button></div>`;}).join('');
 const empty=Array.from({length:Math.max(0,sl-s.act.length)},()=>`<div class="sr-ract empty"><span class="ri">📖</span><div class="rm"><b>Free study slot</b><small>Choose a project below — it advances after every mission.</small></div></div>`).join('');
 const card=id=>{const R=RSCH[id],l=Research.lv(id),a=Research.active(id),nx=l+1,max=l>=RSCH_MAX,cost=max?null:Research.cost(id,nx),ok=Research.can(id);
  return `<div class="sr-rcard ${a?'run':''} ${max?'max':''}"><div class="rh"><span class="ri">${R.i}</span><b>${R.n}</b><span class="rp">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'on':a&&i===a.r?'go':''}"></i>`).join('')}</span></div><p>${R.per} <em>per rank</em></p>
   ${max?'<div class="rs ok">✔ Mastered</div>':a?`<div class="rs go">Studying rank ${TIERN[a.r-1]} · ${a.p}/${a.need}</div>`:`<button class="sr-btn ${ok?'gld':''}" data-rstart="${id}" ${ok?'':'disabled'}>Study ${TIERN[nx-1]} · ${costTxt(cost)} · ${Research.need(nx)/2} mission${nx>1?'s':''}</button>`}</div>`;};
 return `<div class="sr-col">
 <section class="sr-panel" style="padding:12px 16px"><div class="sr-row"><h2 class="sr-h" style="text-align:left;margin:0">The Academy<small>${s.act.length}/${sl} studies running · progress comes from missions, not gold</small></h2><span class="sr-note" style="margin:0 0 0 auto;max-width:430px">A successful mission advances every study by 2, any other mission by 1. More study slots open in the Castle Age and at Realm Tier IV.</span></div>
  <div class="sr-racts">${act}${empty}</div></section>
 <div class="sr-rcols sr-scroll">${RSCH_GRP.map(([g,n,ic])=>`<section class="sr-panel sr-rcol"><h3>${ic} ${n}</h3>${RSCH_K.filter(id=>RSCH[id].g===g).map(card).join('')}</section>`).join('')}</div></div>`;}
