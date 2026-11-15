/* ============================ gear overhaul: attribute gear built in the field ============================
   Gear no longer carries over between runs. Each run:
   - the hero drafts one PENDANT from three random ones; the pendant is the only piece with gear effects (burn, poison…)
     and may grant an extra skill.
   - the strategist raises a BLACKSMITH at the base and chooses which branches it grows into (Weaponsmith, Armorer,
     Arcane Forge), paying with base resources and the ore / crystal / relics the hero hauls back to the Supply Post.
   - the hero spends run gold at the Blacksmith on attribute gear: basic pieces (Tier I) always; family pieces (Tier II)
     and masterworks (Tier III) once their blueprint is known AND the matching branch is upgraded.
   Gear blueprints are found in delves, camps and on warlords; extract to keep them for good. */
const ATTR={str:{n:'Strength',s:'STR',i:'💪',col:'#f09a7a',d:'+3% physical damage, +3 HP'},agi:{n:'Agility',s:'AGI',i:'🏹',col:'#9ae08a',d:'+1.5% attack speed, +0.5% crit, +0.4% move speed'},
 int:{n:'Intelligence',s:'INT',i:'🔮',col:'#8ab8ff',d:'+3.5% magic damage, +3% ability & spell power'},wis:{n:'Wisdom',s:'WIS',i:'🦉',col:'#c8a8ff',d:'−1.2% ability & spell cooldowns (max 40%), +1% XP'},
 vit:{n:'Vitality',s:'VIT',i:'❤️',col:'#ff9aa8',d:'+10 HP, +0.06 HP/s'}};
const ATTR_K=Object.keys(ATTR);
for(const k of ATTR_K)AFFIX[k]={adj:ATTR[k].n,min:2,max:8,fmt:v=>`+${v} ${ATTR[k].n}`};
SLOTN.charm='Pendant';
const BUILD_SLOTS=['weapon','offhand','helm','armor','legs','boots'];
const SLOT_W={weapon:1.3,armor:1.2,helm:1,legs:1,offhand:.9,boots:.8};
const T1N={weapon:{str:'Iron Longsword',agi:'Ash Recurve',int:'Oak Wand',wis:'Sage Staff',vit:'Warhammer'},
 offhand:{str:'Kite Shield',agi:'Parrying Dagger',int:'Spell Tome',wis:'Prayer Beads',vit:'Tower Shield'},
 helm:{str:'Iron Helm',agi:'Ranger Hood',int:'Runed Circlet',wis:'Sage Cowl',vit:'Horned Greathelm'},
 armor:{str:'Plate Cuirass',agi:'Leather Jerkin',int:'Runed Robe',wis:'Pilgrim Vestment',vit:'Warden Mail'},
 legs:{str:'Plate Greaves',agi:'Ranger Leggings',int:'Runed Skirt',wis:'Sage Wraps',vit:'Mail Chausses'},
 boots:{str:'Iron Sabatons',agi:'Windstep Treads',int:'Silk Slippers',wis:'Pilgrim Sandals',vit:'Marsh Waders'}};
const BRANCH={weap:{n:'Weaponsmith',i:'🗡️',sp:'ore',d:'Reaver & Stalker gear'},arm:{n:'Armorer',i:'🛡️',sp:'ore',d:'Warden & Bulwark gear'},arc:{n:'Arcane Forge',i:'🔮',sp:'crystal',d:'Arcanist & Spellguard gear'}};
/* families: two attributes + one extra stat; 3 and 5 pieces give a family bonus */
const FAM={
 warden:{n:'Warden',a:['str','vit'],x:['armor',1.6],br:'arm',col:'#ffd98a',b3:[['armor',4]],b5:[['taken',10]],d3:'+4 armor',d5:'take 10% less damage'},
 bulwark:{n:'Bulwark',a:['vit','str'],x:['hp',16],br:'arm',col:'#c8b090',b3:[['regen',2]],b5:[['hpPct',20]],d3:'+2 HP/s',d5:'+20% max HP'},
 reaver:{n:'Reaver',a:['str','agi'],x:['crit',3],br:'weap',col:'#ff8a6a',b3:[['crit',6]],b5:[['dmg',15]],d3:'+6% crit',d5:'+15% damage'},
 stalker:{n:'Stalker',a:['agi','wis'],x:['speed',2],br:'weap',col:'#9ae08a',b3:[['speed',8]],b5:[['haste',20]],d3:'+8% move speed',d5:'+20% attack speed'},
 arcanist:{n:'Arcanist',a:['int','wis'],x:['haste',3],br:'arc',col:'#8ab8ff',b3:[['wis',8]],b5:[['int',14]],d3:'+8 Wisdom',d5:'+14 Intelligence'},
 spellguard:{n:'Spellguard',a:['int','vit'],x:['armor',1.2],br:'arc',col:'#a8c8e8',b3:[['hp',40]],b5:[['dmg',12],['armor',2]],d3:'+40 HP',d5:'+12% damage, +2 armor'}};
const FAM_K=Object.keys(FAM);
const GEAR_PRICE=[0,120,450,1200];
const PEND_NAMES=['Pendant','Amulet','Locket','Talisman','Sigil'];
const Gear={
 pri(h){h=h||(G&&G.hero);if(!h)return 'str';return MAGIC_W.has(h.weapon)?'int':['volley','knives'].includes(h.weapon)?'agi':'str';},
 gbp(){const c=ensureCamp();if(!c.gbp)c.gbp=['warden','reaver','arcanist'];return c.gbp;},
 knows(f,t){if(t<=1)return true;const k=t===3?f+'+':f;return this.gbp().includes(k)||(G&&G.carry&&G.carry.gbp&&G.carry.gbp.includes(k));},
 /* ---- the field Blacksmith ---- */
 /* missions without a base economy (horde, tower defense) get a ready field forge at the landing, levelled by the Town Smithy */
 forges(){if(!G||!G.ms)return [];if(!G.eco&&G.zone==='world'){const b=G.ms.beacon||{x:0,y:0},L=((save.camp&&save.camp.bld.smithy)||0)>=3?2:1;return [G.vForge||(G.vForge={x:b.x+120,y:b.y+60,br:{weap:L,arm:L,arc:L},virt:true})];}
  return G.ms.structs.filter(s=>s.type==='forge'&&s.built!==false&&!s.dead);},
 brLv(b){let l=0;for(const s of this.forges())l=Math.max(l,(s.br&&s.br[b])||0);return l;},
 brUsed(){let n=0;for(const b in BRANCH)n+=this.brLv(b);return n;},
 brCap(){return 1+((save.camp&&save.camp.bld.smithy)||0);},
 brCost(b,L){const o={iron:50*L,timber:40*L};if(b==='arc')o.lore=30*L;const sp={};sp[BRANCH[b].sp]=L;if(L>=3)sp.relic=1;return {o,sp};},
 canBr(b){const f=this.forges()[0];if(!f||!G.eco)return false;const L=this.brLv(b)+1;if(L>3||this.brUsed()>=this.brCap())return false;const c=this.brCost(b,L),sp=G.eco.sp||{};
  return Object.keys(c.o).every(k=>G.eco.stock[k]>=c.o[k])&&Object.keys(c.sp).every(k=>(sp[k]||0)>=c.sp[k]);},
 upBr(b){if(G.fol||!this.canBr(b))return false;const f=this.forges()[0],L=this.brLv(b)+1,c=this.brCost(b,L);for(const k in c.o)G.eco.stock[k]-=c.o[k];for(const k in c.sp)G.eco.sp[k]-=c.sp[k];
  f.br=f.br||{weap:0,arm:0,arc:0};f.br[b]=L;banner(`${BRANCH[b].i} ${BRANCH[b].n} upgraded to level ${L}`,2.6);spark(f.x,f.y-40,'#ffb060',20,180);return true;},
 brTxt(b){const L=this.brLv(b)+1;if(L>3)return 'max';const c=this.brCost(b,L);return Object.keys(c.o).map(k=>c.o[k]+RES[k].icon).concat(Object.keys(c.sp).map(k=>c.sp[k]+SPECIAL[k].icon)).join(' ');},
 /* ---- items ---- */
 make(slot,t,key,mw){const w=SLOT_W[slot],it={id:save.nextId++,slot,rarity:t+(mw?1:0),ilvl:t*10,base:{k:'hp',v:0},affixes:[],fxs:[],atk:null,value:GEAR_PRICE[t],set:null,t,cn:0};
  if(t===1){it.attr=key;it.affixes.push({k:key,v:Math.round(4*w)});it.name=T1N[slot][key];it.bn=it.name;return it;}
  const F=FAM[key],m=(t===3?1.75:1)*(mw?1.15:1);it.fam=key;
  it.affixes.push({k:F.a[0],v:Math.round(7*w*m)},{k:F.a[1],v:Math.round(5*w*m)});const xv=F.x[1]*w*m*(t===3?1.15:1);it.affixes.push({k:F.x[0],v:F.x[0]==='armor'?Math.round(xv*10)/10:Math.round(xv)});
  it.name=(t===3?(mw?'Masterwork ':'Exalted '):'')+F.n+' '+T1N[slot][F.a[0]].split(' ').slice(-1)[0];it.bn=it.name;return it;},
 options(slot){const out=[],cur=G.gear[slot];const credit=cur?Math.round(cur.value*.8):0;
  for(const a of ATTR_K)out.push({t:1,key:a,ok:true});
  for(const f of FAM_K){const b=FAM[f].br,L=this.brLv(b);out.push({t:2,key:f,ok:this.knows(f,2)&&L>=1,why:!this.knows(f,2)?'Blueprint not found':L<1?BRANCH[b].n+' level 1 needed':''});
   out.push({t:3,key:f,ok:this.knows(f,3)&&L>=2,mw:L>=3,why:!this.knows(f,3)?'Exalted blueprint not found':L<2?BRANCH[b].n+' level 2 needed':''});}
  for(const o of out){o.item=this.make(slot,o.t,o.key,o.mw);save.nextId--;o.cost=Math.max(0,GEAR_PRICE[o.t]-credit);}
  return out.sort((a,b)=>(b.ok-a.ok)||(a.t-b.t));},
 near(){if(!G||G.zone!=='world'||G.role==='strat')return null;for(const s of this.forges())if(Math.hypot(G.p.x-s.x,G.p.y-s.y)<200)return s;return null;},
 buy(slot,i){const o=this.options(slot)[i];if(!o||!o.ok)return false;if(!this.near()&&!window.__autoshop){toast('Walk to a Blacksmith to forge gear');return false;}
  if(G.gold<o.cost){toast('Not enough gold');return false;}G.gold-=o.cost;o.item.id=save.nextId++;G.gear[slot]=o.item;refreshStats();this.syncAtk();
  toast('Forged '+o.item.name);spark(G.p.x,G.p.y-30,'#ffc070',14,140);return true;},
 sell(slot){const it=G.gear[slot];if(!it||slot==='charm')return;G.gold+=Math.round(it.value*.6);G.gear[slot]=null;refreshStats();},
 /* ---- pendants ---- */
 rollPendant(){const r=Math.random(),rar=r<.05?4:r<.2?3:r<.5?2:1,ar=1+.1*((save.camp&&save.camp.bld.arcanum)||0);
  const ks=Object.keys(EFX).filter(k=>!EFX[k].fuse),fx=[];const n=rar>=3?3:2;
  for(let i=0;i<n;i++){const k=ks.splice(Math.floor(Math.random()*ks.length),1)[0];fx.push({k,p:Math.round((.8+Math.random()*.5)*[1,1,1.2,1.45,1.8][rar]*100)/100});}
  const it={id:save.nextId++,slot:'charm',rarity:rar,ilvl:1,base:{k:'hp',v:0},affixes:[],fxs:fx,atk:null,value:0,set:null,pend:true,cn:0};
  const bt=pick(['skill','skill','attr','vigor','scholar']);
  if(bt==='skill'){const own=G.weapons.map(w=>w.id);const pool=ATKPOOL.filter(id=>WEAPONS[id]&&!own.includes(id));if(pool.length)it.atk={id:pick(pool),lvl:1+Math.floor(rar/2)};else it.affixes.push({k:this.pri(),v:3+3*rar});}
  else if(bt==='attr')it.affixes.push({k:pick([this.pri(),this.pri(),pick(ATTR_K)]),v:3+3*rar});
  else if(bt==='vigor')it.affixes.push({k:'hp',v:18*rar},{k:'regen',v:Math.round(.3*rar*10)/10});
  else it.affixes.push({k:'xp',v:8*rar},{k:'luck',v:6*rar});
  it.name=EFX[fx[0].k].n+' '+pick(PEND_NAMES)+(rar>=3?' '+pick(SUFFIX):'');it.bn=it.name;void ar;return it;},
 pendTxt(it){return it.fxs.map(f=>`${EFX[f.k].icon} ${EFX[f.k].d(f.p*(1+.1*((save.camp&&save.camp.bld.arcanum)||0)))}`).join('<br>')+(it.atk&&WEAPONS[it.atk.id]?`<br>${WEAPONS[it.atk.id].icon} Extra skill: <b>${WEAPONS[it.atk.id].name}</b> (level ${it.atk.lvl})`:'')+(it.affixes.length?'<br>'+it.affixes.map(fmtAff).join(' · '):'');},
 draft(){if(G.role==='strat')return;const n=((save.camp&&save.camp.bld.arcanum)||0)>=3?4:3;G.pendOpts=Array.from({length:n},()=>this.rollPendant());G.state='levelup';
  $('#levelup h1').textContent='CHOOSE YOUR PENDANT';$('#levelup .note').textContent='Your pendant shapes this run: its effects, and maybe an extra skill (press 1–'+n+')';
  $('#lvcards').innerHTML=G.pendOpts.map((it,i)=>`<div class="card" data-i="${i}" style="border-color:${RC[it.rarity]}"><div class="ic">📿</div><h3 style="color:${RC[it.rarity]}">${it.name}</h3><div class="lv">${RN[it.rarity]} pendant</div><p style="font-size:13px;line-height:1.45">${this.pendTxt(it)}</p><div class="k">[${i+1}]</div></div>`).join('');
  $('#levelup').classList.add('show');},
 pickPendant(i){const it=G.pendOpts[i];if(!it)return;G.pendOpts=null;G.gear.charm=it;refreshStats();this.syncAtk();G.state='play';$('#levelup').classList.remove('show');
  $('#levelup h1').textContent='LEVEL UP';$('#levelup .note').textContent='Choose a boon (press 1, 2 or 3)';banner('📿 '+it.name,2.4);},
 /* weapons granted by gear (the pendant's extra skill) */
 syncAtk(){G.weapons=G.weapons.filter(w=>!w.fromItem||Object.values(G.gear).some(it=>it&&it.atk&&it.atk.id===w.id));
  for(const it of Object.values(G.gear)){if(!it||!it.atk||!FIRE[it.atk.id])continue;if(!G.weapons.some(w=>w.id===it.atk.id))G.weapons.push({id:it.atk.id,lvl:it.atk.lvl,t:.6,a:0,fromItem:true});}},
 /* family bonuses for calcStats */
 famCount(gear){const n={};for(const s of BUILD_SLOTS){const it=gear[s];if(it&&it.fam)n[it.fam]=(n[it.fam]||0)+1;}return n;},
 /* ---- per-frame ---- */
 update(dt){if(!G||G.zone!=='world')return;
  // the hero hauls ore, crystal and relics to the Supply Post (or a Blacksmith) for the strategist to spend
  const C=G.carry;if(C&&G.role!=='strat'&&(G.fol?(G.mode==='exped'||G.mode==='snd'):!!G.eco)){const near=Math.hypot(G.p.x-TC.x,G.p.y-TC.y)<260||this.near()||window.__autoshop,MK=SPC_K.concat(['iron','lore']);const has=MK.some(k=>C[k]>0);
   if(near&&has){const d={};for(const k of MK){d[k]=C[k]||0;C[k]=0;}if(G.fol)Party.dep=[(Party.depN=(Party.depN||0)+1),d.ore||0,d.crystal||0,d.relic||0,d.iron||0,d.lore||0];else this.deposit(d);
    toast('Delivered '+MK.filter(k=>d[k]).map(k=>d[k]+' '+(SPECIAL[k]||RES[k]).name).join(', ')+' to the base');}}
  const nf=this.near(),btn=$('#smithBtn');if(btn){const show=!!nf&&G.state==='play'&&!(G.smithOpen);btn.style.display=show?'block':'none';}
  if(G.smithOpen&&!nf&&!window.__autoshop)this.close();
  if(window.__autoshop&&!G.fol){G.asT=(G.asT||0)-dt;if(G.asT<=0){G.asT=6;this.autoBuy();}}
  // governor: lean the Blacksmith toward the hero's main attribute
  const E=G.eco;if(E&&E.auto&&!G.fol){E.smT=(E.smT||0)-dt;if(E.smT<=0){E.smT=4;const pri=this.pri(),want=pri==='int'?['arc','arm','weap']:pri==='agi'?['weap','arm','arc']:['arm','weap','arc'];
   if(!this.forges().length&&!G.ms.structs.some(s=>s.type==='forge')&&Base.canAfford(FIELD.forge.cost)){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=rand(140,260);if(Squad.build('forge',TC.x+Math.cos(a)*d,TC.y+Math.sin(a)*d*.8,true))break;}}
   else for(const b of want)if(this.canBr(b)&&this.brLv(b)<2){this.upBr(b);break;}}}},
 deposit(d){const E=G.eco;if(!E)return;E.sp=E.sp||{ore:0,crystal:0,relic:0};for(const k of SPC_K)E.sp[k]=(E.sp[k]||0)+(d[k]||0);for(const k of ['iron','lore'])E.stock[k]+=d[k]||0;},
 autoBuy(){const pri=this.pri(),fams=FAM_K.filter(f=>FAM[f].a.includes(pri));for(const s of BUILD_SLOTS){const cur=G.gear[s],opts=this.options(s);
   let best=-1,bt=cur?cur.t:0;opts.forEach((o,i)=>{if(!o.ok||o.t<=bt||G.gold<o.cost)return;if(o.t===1&&o.key!==pri)return;if(o.t>1&&!fams.includes(o.key))return;if(best<0||o.t>opts[best].t)best=i;});
   if(best>=0){this.buy(s,best);return;}}},
 /* ---- the forge panel ---- */
 open(){if(!this.near()&&!window.__autoshop)return;G.smithOpen=true;G.smSlot=G.smSlot||'weapon';if(!(Net.room&&Party.members().length>1))G.state='smith';this.render();$('#smith').classList.add('show');},
 close(){G.smithOpen=false;if(G.state==='smith')G.state='play';$('#smith').classList.remove('show');},
 render(){const el=$('#smithIn');if(!el||!G)return;const sl=G.smSlot,opts=this.options(sl),fc=this.famCount(G.gear),pri=this.pri();
  const stat=it=>it.affixes.map(fmtAff).join(' · ');
  el.innerHTML=`<div class="sm-h"><b>⚒ Blacksmith</b><span>● ${Math.floor(G.gold)} gold · your main attribute: <b style="color:${ATTR[pri].col}">${ATTR[pri].i} ${ATTR[pri].n}</b> (+1% damage per point)</span><button data-sm="x">Close [E]</button></div>
  <div class="sm-br">${Object.keys(BRANCH).map(b=>`<span>${BRANCH[b].i} ${BRANCH[b].n} <b>${this.brLv(b)}/3</b></span>`).join('')}<span style="color:#9fb0c0">The strategist upgrades branches at the base</span></div>
  <div class="sm-slots">${BUILD_SLOTS.map(s=>{const it=G.gear[s];return `<button data-sm="s:${s}" class="${s===sl?'on':''}"><small>${SLOTN[s]}</small><b style="color:${it?RC[it.rarity]:'#7a8590'}">${it?it.name:'— empty —'}</b></button>`;}).join('')}
   <div class="sm-pend"><small>Pendant</small>${G.gear.charm?`<b style="color:${RC[G.gear.charm.rarity]}">${G.gear.charm.name}</b>`:'—'}</div></div>
  <div class="sm-opts">${opts.map((o,i)=>{const it=o.item,F=o.t>1?FAM[o.key]:null,own=G.gear[sl]&&G.gear[sl].name===it.name;
   return `<div class="sm-o ${o.ok?'':'lock'}" style="border-color:${RC[it.rarity]}55"><div><b style="color:${RC[it.rarity]}">${it.name}</b> <small>Tier ${TIERN[o.t-1]}${F?` · <span style="color:${F.col}">${F.n}</span> (${fc[o.key]||0}/5: 3 → ${F.d3}, 5 → ${F.d5})`:''}</small></div><div class="st">${stat(it)}</div>
    ${o.ok?`<button data-sm="b:${i}" ${G.gold>=o.cost&&!own?'':'disabled'}>${own?'Equipped':'Forge · '+o.cost+'g'}</button>`:`<i>${o.why}</i>`}</div>`;}).join('')}</div>
  ${G.gear[sl]?`<div style="margin-top:8px"><button data-sm="sell">Sell ${G.gear[sl].name} for ${Math.round(G.gear[sl].value*.6)}g</button> <span style="color:#9fb0c0;font-size:12px">Upgrading credits 80% of the old piece</span></div>`:''}`;},
 click(c){if(c==='x')return this.close();if(c.startsWith('s:'))G.smSlot=c.slice(2);else if(c.startsWith('b:'))this.buy(G.smSlot,+c.slice(2));else if(c==='sell')this.sell(G.smSlot);this.render();},
 /* ---- end of run: salvage gear, bank deposits and found gear blueprints ---- */
 finish(success){const c=ensureCamp(),out={salv:0,gbp:[],sp:null};
  // materials still carried bank to the town on extraction (specials too, outside territory modes)
  if(success&&G.carry&&G.role!=='strat'){for(const k of ['iron','lore'])if(G.carry[k]){c.eco[k]=(c.eco[k]||0)+G.carry[k];G.carry[k]=0;}if(!G.terr)for(const k of SPC_K)if(G.carry[k]){c.res[k]+=G.carry[k];G.carry[k]=0;}}
  if(success){for(const s of BUILD_SLOTS){const it=G.gear[s];if(it)out.salv+=Math.round(it.value*.3);}G.gold+=out.salv;
   for(const b of (G.carry&&G.carry.gbp)||[])if(!this.gbp().includes(b)){this.gbp().push(b);out.gbp.push(b);}}
  if(G.eco&&G.eco.sp&&!G.fol){const k=success?1:.5;out.sp={};for(const q of SPC_K){const v=Math.floor((G.eco.sp[q]||0)*k);if(v){c.res[q]+=v;out.sp[q]=v;}}}
  return out;},
 summary(r){if(!r)return '';let h='';if(r.salv)h+=`<div class="note">Gear salvaged for ${r.salv} gold</div>`;if(r.gbp.length)h+=`<div class="note" style="color:#ffd98a">New gear blueprints: ${r.gbp.map(b=>this.bpName(b)).join(', ')}</div>`;
  if(r.sp&&Object.keys(r.sp).length)h+=`<div class="note">Base stores banked: ${Object.keys(r.sp).map(k=>r.sp[k]+SPECIAL[k].icon).join(' ')}</div>`;return h;},
 bpName(b){const t3=b.endsWith('+'),f=FAM[b.replace('+','')];return f?(t3?'Exalted ':'')+f.n:b;},
 /* a gear blueprint drop (carried — lost on death) */
 dropBP(ch){if(Math.random()>ch||!G.carry)return false;G.carry.gbp=G.carry.gbp||[];const have=new Set(this.gbp().concat(G.carry.gbp));
  const left=FAM_K.filter(f=>!have.has(f)).concat(FAM_K.filter(f=>have.has(f)&&!have.has(f+'+')).map(f=>f+'+'));if(!left.length){G.gold+=150;return false;}
  const b=pick(left);G.carry.gbp.push(b);banner('📜 Gear blueprint: '+this.bpName(b)+' — usable now, extract to keep it',3.4);return true;},
 /* one-time conversion of the old persistent stash into gold */
 migrate(){if(save.gear2)return 0;let g=0;for(const it of save.stash||[])g+=it.value||0;for(const s of SLOTS){const it=save.equipped&&save.equipped[s];if(it)g+=it.value||0;}
  const c=ensureCamp();for(const sd of c.roster||[])if(sd.gear)for(const k in sd.gear){const it=sd.gear[k];if(it){g+=it.value||0;sd.gear[k]=null;}}
  save.stash=[];for(const s of SLOTS)save.equipped[s]=null;save.gold+=Math.round(g);save.gear2=1;this.gbp();writeSave();return Math.round(g);}};

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sm]');if(b){Gear.click(b.dataset.sm);return;}if(e.target.id==='smithBtn')Gear.open();});
