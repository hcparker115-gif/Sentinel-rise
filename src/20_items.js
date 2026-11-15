const RN=['Common','Uncommon','Rare','Epic','Legendary'];
const RC=['#b8b8b8','#5fd35f','#4aa3ff','#b56bff','#ff9a3c'];
const SLOTS=['weapon','offhand','helm','armor','legs','boots','charm','ring','relic'];
const SLOTN={weapon:'Main Hand',offhand:'Off Hand',helm:'Helm / Hood',armor:'Chest',legs:'Legs',boots:'Boots',charm:'Trinket',ring:'Ring',relic:'Relic'};
const BASES={weapon:['Longsword','Runed Staff','Sunsteel Blade','Oak Wand','Warhammer','Crystal Scepter'],
 helm:['Warden Helm','Hooded Cowl','Sunsteel Circlet','Mossweave Hood','Horned Greathelm'],
 armor:['Plate Cuirass','Warden Mail','Mossweave Vest','Gilded Hauberk','Runed Robe'],
 legs:['Plate Greaves','Mail Chausses','Mossweave Leggings','Gilded Cuisses','Runed Skirt'],
 boots:['Iron Sabatons','Ranger Boots','Windstep Treads','Emberhide Boots','Marsh Waders'],
 charm:['Ember Charm','Moon Amulet','Gem Ring','Druid Totem','Sun Sigil'],
 ring:['Signet Ring','Band of Oaths','Ember Loop','Moonsilver Ring','Warden\'s Seal'],
 relic:['Beacon Shard','Mire Lantern','Root Idol','Crucible Heart','Concord Fragment']};
/* off hand: shields, spell tomes, and warding tools (ward-stone, warding lantern, sigil plate) */
const OFFS=[{n:'Kite Shield',t:'shield'},{n:'Tower Shield',t:'shield'},{n:'Ward-stone',t:'ward'},{n:'Warding Lantern',t:'aura'},{n:'Sigil Plate',t:'deflect'},{n:'Spell Tome',t:'focus'},{n:'Crystal Orb',t:'focus'}];
const AFFIX={
 dmg:{adj:'Mighty',min:3,max:8,fmt:v=>`+${v}% Damage`},
 hp:{adj:'Sturdy',min:10,max:26,fmt:v=>`+${v} Max HP`},
 armor:{adj:'Warded',min:1,max:3,dec:1,fmt:v=>`+${v} Armor`},
 speed:{adj:'Swift',min:3,max:7,fmt:v=>`+${v}% Move Speed`},
 haste:{adj:'Quickened',min:3,max:8,fmt:v=>`+${v}% Attack Speed`},
 crit:{adj:'Keen',min:3,max:8,fmt:v=>`+${v}% Crit Chance`},
 xp:{adj:'Learned',min:4,max:10,fmt:v=>`+${v}% XP Gain`},
 magnet:{adj:'Magnetic',min:8,max:20,fmt:v=>`+${v}% Pickup Range`},
 regen:{adj:'Mending',min:.2,max:.6,dec:1,fmt:v=>`+${v} HP/s`},
 luck:{adj:'Lucky',min:4,max:10,fmt:v=>`+${v}% Loot Luck`}
};
const SLOTPREF={weapon:['dmg','haste','crit'],offhand:['armor','hp','regen','haste'],helm:['hp','armor','xp'],armor:['hp','armor','regen'],legs:['hp','armor','speed'],boots:['speed','haste','magnet'],charm:['xp','magnet','luck','speed'],ring:['crit','dmg','haste'],relic:['dmg','hp','regen']};
const SUFFIX=['of the Hollow','of Embers','of the Oak','of the Dawn','of Ruin','of the Wolf','of Stars','of the Warden'];
const RMULT=[1,1.15,1.35,1.7,2.2];
const FORGE=[
 {id:'vit',name:'Vitality',icon:'❤️',desc:'+12 max HP per rank',max:5,base:40},
 {id:'might',name:'Might',icon:'⚔️',desc:'+4% damage per rank',max:5,base:60},
 {id:'swift',name:'Swiftness',icon:'👟',desc:'+3% move speed per rank',max:5,base:50},
 {id:'magnet',name:'Magnetism',icon:'🧲',desc:'+8% pickup range per rank',max:5,base:35},
 {id:'scholar',name:'Scholarship',icon:'📖',desc:'+5% XP per rank',max:5,base:55},
 {id:'greed',name:'Greed',icon:'💰',desc:'+5% gold per rank',max:5,base:60},
 {id:'satchel',name:'Satchel',icon:'🎒',desc:'+1 backpack slot per rank',max:6,base:70},
 {id:'fort',name:'Fortitude',icon:'🧱',desc:'+0.8 armor per rank',max:5,base:55},
 {id:'prec',name:'Precision',icon:'🎯',desc:'+2% critical hit chance per rank',max:5,base:60},
 {id:'wisdom',name:'Wisdom',icon:'🦉',desc:'Hero abilities & strategic spells: −7% cooldown and +10% duration / healing per rank',max:5,base:75,grp:'Magic'},
 {id:'intel',name:'Intellect',icon:'🔮',desc:'+6% spell damage per rank: magic weapons, abilities, strategic spells and Earth Mages',max:5,base:75,grp:'Magic'},
 {id:'squadsz',name:'Muster',icon:'🎖️',desc:'+1 squad slot per rank (the squad caps at 4 — slots past that add a zone guard to every frontier garrison)',max:3,base:180,grp:'Command'},
 {id:'squadgear',name:'Quartermaster',icon:'🛡️',desc:'Squad +8% HP & damage per rank, and their gear counts for +10% more',max:5,base:85,grp:'Command'},
 {id:'leader',name:'Leadership',icon:'🚩',desc:'Squad +6% damage and +4% move speed per rank',max:5,base:70,grp:'Command'},
 {id:'engineer',name:'Engineering',icon:'🏗️',desc:'Structures +10% HP & damage, +10% salvage per rank',max:5,base:65,grp:'Command'},
 {id:'logistics',name:'Logistics',icon:'🧭',desc:'Recall windows open 5% sooner per rank; caches hold +1 at ranks 3 and 5',max:5,base:75,grp:'Command'}
];
/* Forge: every scaling upgrade has 20 extra ranks, each worth 35% of an old rank, so power grows slowly and steadily */
const FORGE_K=.35,FORGE_DISC=new Set(['satchel','squadsz']);
for(const f of FORGE){if(FORGE_DISC.has(f.id))continue;f.max+=20;
 f.desc=f.id==='logistics'?'Recall windows open 1.75% sooner per rank; caches hold +1 at ranks 9 and 15':f.desc.replace(/([+−-]?)(\d+(?:\.\d+)?)(%| max| armor)/g,(m,sg,n,u)=>sg+(Math.round(parseFloat(n)*FORGE_K*100)/100)+u);}
function forgeView(){const o={};for(const f of FORGE)o[f.id]=fr(f.id);return o;}
function forgeMigrate(){if(save.forgeV2)return;for(const f of FORGE){if(FORGE_DISC.has(f.id))continue;const r=save.forge[f.id]||0;save.forge[f.id]=Math.min(f.max,Math.round(r/FORGE_K));}save.forgeV2=1;}
function forgeCost(f,rank){return FORGE_DISC.has(f.id)?Math.floor(f.base*Math.pow(rank+1,1.55)):Math.floor(f.base*.45*Math.pow(rank+1,1.45));}

/* ============================ items ============================ */
function fmtAff(a){const d=AFFIX[a.k];return d.fmt(a.v);}
function rollRarity(luck,t,boost,min){
 const k=(1+luck)*(1+t/500)*(1+boost*2);
 const w=[Math.max(12,60-t/18-boost*35-luck*20),26*k,10.5*k,3*k,.5*k];
 let tot=w.reduce((a,b)=>a+b,0),r=Math.random()*tot,i=0;for(;i<5;i++){r-=w[i];if(r<=0)break;}
 return Math.max(Math.min(i,4),min||0);
}
/* ---- on-hit / defensive effects and bonus attacks that gear can carry ---- */
const EFX={
 burn:{n:'Searing',icon:'🔥',col:'#ff8a3a',sl:['weapon','charm','offhand','ring'],d:p=>`Hits ignite foes (${Math.round(30*p)}% of the hit per second, 3s)`},
 psn:{n:'Venomous',icon:'☠️',col:'#7aff5a',sl:['weapon','armor','legs'],d:p=>`Hits poison, stacking to 5 (${Math.round(5*p)}% per stack per second)`},
 chill:{n:'Frosted',icon:'❄️',col:'#8fd8ff',sl:['charm','armor','weapon','boots'],d:p=>`Hits slow foes by ${Math.min(65,Math.round(22+10*p))}%`},
 shock:{n:'Stormbound',icon:'⚡',col:'#fff07a',sl:['weapon','charm','helm','ring'],d:p=>`${Math.min(45,Math.round(15*p))}% chance to arc to 2 nearby foes`},
 vamp:{n:'Vampiric',icon:'🩸',col:'#ff5a7a',sl:['weapon','armor','helm','ring'],d:p=>`Heal ${(3*p).toFixed(1)}% of damage dealt`},
 stun:{n:'Crushing',icon:'💫',col:'#ffd35a',sl:['weapon','charm','boots'],d:p=>`${Math.min(25,Math.round(8*p))}% chance to stun for 0.8s`},
 blast:{n:'Volatile',icon:'💥',col:'#ff9a5a',sl:['weapon','charm'],d:p=>`Slain foes explode (${Math.round(30*p)}% of their HP)`},
 thorns:{n:'Thorned',icon:'🌵',col:'#9ad05a',sl:['armor','legs','offhand'],d:p=>`Reflect ${Math.round(60*p)}% of melee damage taken`},
 aura:{n:'Lantern-lit',icon:'🏮',col:'#ffd98a',sl:['offhand'],d:p=>`Foes near you are slowed ${Math.min(50,Math.round(20+8*p))}% (ward radius ${Math.round(110+18*p)})`},
 deflect:{n:'Deflecting',icon:'🔰',col:'#bfe4ff',sl:['offhand'],d:p=>`Destroys up to ${Math.round(2+p)} enemy shots in your ward, recharging`},
 /* fusion effects: only created by the Combiner */
 steam:{n:'Steam-wreathed',icon:'♨️',col:'#d8e8f0',sl:[],fuse:1,d:p=>`${Math.min(50,Math.round(15*p))}% of hits burst into scalding steam (50% damage, area)`},
 plague:{n:'Plaguebearing',icon:'🦠',col:'#a8e060',sl:[],fuse:1,d:p=>`Slain foes spread ${Math.round(2+p)} poison stacks to nearby enemies`},
 leech:{n:'Bloodthorned',icon:'🩸',col:'#ff7a9a',sl:[],fuse:1,d:p=>`Thorn damage heals you for ${Math.round(40*p)}% of it`},
 ward:{n:'Warding',icon:'🛡️',col:'#9ac8ff',sl:['armor','charm','offhand','helm'],d:p=>`Shield of ${Math.round(10*p)}% max HP every ${Math.max(6,Math.round(16-2*p))}s`}
};
const ATKPOOL=['blade','thorn','sun','nova','bolt','meteor','volley','knives','slam','lance','axe'];

/* ============================ gear sets ============================
   Rare+ drops can belong to a set. Wearing 2 / 4 / 6 pieces of one set unlocks bonuses. Fusing keeps the stronger piece's set. */
const SETS={
 warden:{n:'Warden of the Dawn',col:'#ffd98a',nm:{weapon:'Dawnblade',offhand:'Dawnward Shield',helm:'Dawn Helm',armor:'Dawnplate',legs:'Dawn Greaves',boots:'Dawn Sabatons',charm:'Dawn Sigil'},
  b:[[2,[['hp',25]],[],'+25 Max HP'],[4,[['armor',3]],[['ward',1]],'+3 Armor, Warding shield'],[6,[['dmg',10],['regen',1]],[],'+10% Damage, +1 HP/s']]},
 bramble:{n:'Hollow Bramble',col:'#9ad05a',nm:{weapon:'Bramble Staff',offhand:'Briar Ward',helm:'Bramble Hood',armor:'Barkweave Vest',legs:'Barkweave Leggings',boots:'Rootstep Boots',charm:'Bramble Totem'},
  b:[[2,[['regen',1]],[],'+1 HP/s'],[4,[['speed',8]],[['thorns',1.2]],'+8% Move Speed, Thorned'],[6,[['hp',30]],[['aura',1]],'+30 Max HP, Lantern-lit field']]},
 cinder:{n:'Cinderforge Regalia',col:'#ff9a4a',nm:{weapon:'Cinderforged Hammer',offhand:'Slag Buckler',helm:'Cinder Greathelm',armor:'Cinder Cuirass',legs:'Cinder Cuisses',boots:'Ashwalker Boots',charm:'Ember Core'},
  b:[[2,[['dmg',8]],[],'+8% Damage'],[4,[['haste',8]],[['burn',1]],'+8% Attack Speed, Searing hits'],[6,[['crit',10]],[['steam',1]],'+10% Crit, Steam bursts']]},
 veilfen:{n:'Veilfen Shroud',col:'#7ad8c0',nm:{weapon:'Mirewand',offhand:'Reedwoven Orb',helm:'Fen Cowl',armor:'Fen Shroud',legs:'Reedcloth Leggings',boots:'Marsh Treads',charm:'Wisp Lantern'},
  b:[[2,[['speed',10]],[],'+10% Move Speed'],[4,[['magnet',10]],[['psn',1]],'+10% Pickup Range, Venomous hits'],[6,[['hp',20]],[['chill',1],['plague',1]],'+20 Max HP, Frost + Plaguebearing']]},
 concord:{n:'Concord Aegis',col:'#b890f0',nm:{weapon:'Concord Lance',offhand:'Aegis Sigil Plate',helm:'Concord Visor',armor:'Concord Hauberk',legs:'Concord Cuisses',boots:'Concord Greaves',charm:'Shard of Concord'},
  b:[[2,[['armor',2]],[],'+2 Armor'],[4,[['xp',8]],[['deflect',1]],'+8% XP, Deflecting ward'],[6,[['dmg',12]],[['shock',1.2]],'+12% Damage, Stormbound arcs']]}
};
function setCount(gear,id){let n=0;for(const k of SLOTS){const it=gear[k];if(it&&it.set===id)n++;}return n;}
function setBonuses(gear){const out=[];for(const id in SETS){const n=setCount(gear,id);if(!n)continue;out.push({id,n,act:SETS[id].b.filter(b=>n>=b[0])});}return out;}
function setHtml(it,gear){
 if(!it||!it.set||!SETS[it.set])return '';const D=SETS[it.set];let n=setCount(gear||{},it.set);if(!(gear&&Object.values(gear).some(x=>x&&x.id===it.id)))n++;
 return `<div style="margin-top:8px;padding:6px 8px;border:1px solid ${D.col}66;border-radius:5px;background:${D.col}12"><div style="color:${D.col};font-size:14px;font-weight:bold">${D.n} (${Math.min(n,7)}/7)</div>${D.b.map(b=>`<div style="font-size:13px;color:${n>=b[0]?D.col:'#8a8570'}">${n>=b[0]?'✔':'○'} ${b[0]}pc: ${b[3]}</div>`).join('')}</div>`;
}
function rollFx(slot,rar,ilvl){
 const n=[0,Math.random()<.35?1:0,1,1,2][rar],keys=Object.keys(EFX).filter(k=>EFX[k].sl.includes(slot)),out=[];
 for(let i=0;i<n&&keys.length;i++){const k=keys.splice(Math.floor(Math.random()*keys.length),1)[0];out.push({k,p:Math.round((.7+Math.random()*.4)*[1,1,1.1,1.35,1.7][rar]*(1+ilvl*.03)*100)/100});}
 return out;
}
function rollItem(t,luck,boost,min){
 const rar=rollRarity(luck,t,boost||0,min||0);
 const slot=pick(['weapon','weapon','weapon','offhand','offhand','helm','helm','armor','armor','legs','legs','boots','boots','charm','charm','ring','ring','relic'].filter(slotOpen));
 const gt=gearTier(),ilvl=1+Math.floor(t/90)+gt*2+(G&&G.campZone?G.campZone*2:0);
 const rm=RMULT[rar]*(1+ilvl*.04);
 const keys=Object.keys(AFFIX);
 const n=[1,2,3,4,4][rar];
 const pool=keys.map(k=>({k,w:SLOTPREF[slot].includes(k)?3:1}));
 const affixes=[];
 for(let i=0;i<n&&pool.length;i++){
  const o=wpick(pool);pool.splice(pool.indexOf(o),1);
  const d=AFFIX[o.k];let v=(d.min+Math.random()*(d.max-d.min))*rm;
  v=d.dec?Math.round(v*10)/10:Math.max(1,Math.round(v));
  affixes.push({k:o.k,v});
 }
 let base,off=null;
 if(slot==='weapon')base={k:'dmg',v:Math.round(5*RMULT[rar])};
 else if(slot==='armor')base={k:'armor',v:Math.round(2*RMULT[rar]*10)/10};
 else if(slot==='helm')base={k:'hp',v:Math.round(8*RMULT[rar])};
 else if(slot==='legs')base={k:'armor',v:Math.round(1.4*RMULT[rar]*10)/10};
 else if(slot==='boots')base={k:'speed',v:Math.round(3*RMULT[rar])};
 else if(slot==='offhand'){off=pick(OFFS);base=off.t==='focus'?{k:'haste',v:Math.round(4*RMULT[rar])}:off.t==='shield'?{k:'armor',v:Math.round(2.2*RMULT[rar]*10)/10}:{k:'hp',v:Math.round(10*RMULT[rar])};}
 else base={k:'xp',v:Math.round(5*RMULT[rar])};
 const bn=off?off.n:pick(BASES[slot]);
 let name=AFFIX[affixes[0].k].adj+' '+bn;
 if(rar>=2)name+=' '+pick(SUFFIX);
 const fxs=rollFx(slot,rar,ilvl);if(slot==='relic'&&!fxs.length){const ks=Object.keys(EFX).filter(k=>!EFX[k].fuse&&EFX[k].sl.length);const k=pick(ks);fxs.push({k,p:Math.round((.8+Math.random()*.4)*[1,1.1,1.25,1.5,1.9][rar]*100)/100});}
 if(off&&(off.t==='ward'||off.t==='aura'||off.t==='deflect')&&!fxs.some(f=>f.k===(off.t==='ward'?'ward':off.t))){fxs.unshift({k:off.t==='ward'?'ward':off.t,p:Math.round((.8+Math.random()*.4)*[1,1.15,1.4,1.7,2.1][rar]*(1+ilvl*.03)*100)/100});}
 let atk=null;if(slot==='weapon'&&Math.random()<[0,0,.5,.85,1][rar])atk={id:pick(ATKPOOL),lvl:Math.min(6,1+rar)};
 if(fxs.length)name=EFX[fxs[0].k].n+' '+bn+(rar>=2?' '+pick(SUFFIX):'');
 const value=Math.round([6,18,45,120,320][rar]*(1+ilvl*.08)*(1+.3*fxs.length+(atk?.4:0)));
 let set=null;if(rar>=2&&Math.random()<[0,0,.3,.5,.65][rar]){set=pick(Object.keys(SETS));name=SETS[set].nm[slot]+(rar>=3?' '+pick(SUFFIX):'');}
 return {id:save.nextId++,slot,rarity:rar,ilvl,name,base,affixes,fxs,atk,value:Math.round(value*(set?1.25:1)*(1+gt*.15)),bn,wt:off?off.t:null,cn:0,set,tier:gt};
}
function itemCard(it,actions){
 return `<div class="item r${it.rarity}"><div class="iv">${it.value}g</div><div class="in">${it.name}</div><div class="is">${SLOTN[it.slot]} · ilvl ${it.ilvl}${it.tier?' · Tier '+TIERN[it.tier-1]:''} · ${RN[it.rarity]}${it.set&&SETS[it.set]?` · <span style="color:${SETS[it.set].col}">${SETS[it.set].n}</span>`:''}</div><div class="ib">${fmtAff(it.base)}</div>${it.affixes.map(a=>`<div class="ia">${fmtAff(a)}</div>`).join('')}${(it.fxs||[]).map(f=>`<div class="ia" style="color:${EFX[f.k].col}">${EFX[f.k].icon} ${EFX[f.k].d(f.p)}</div>`).join('')}${it.atk?`<div class="ia" style="color:#ffd9a0">⚔ Grants ${WEAPONS[it.atk.id].name} (Lv ${it.atk.lvl})</div>`:''}${it.atk2?`<div class="ia" style="color:#ffd9a0">⚔ Grants ${WEAPONS[it.atk2.id].name} (Lv ${it.atk2.lvl})</div>`:''}${actions?`<div class="act">${actions}</div>`:''}</div>`;
}

/* ============================ combiner ============================
   Two pieces of the same slot are fused into one: stats merge, effects stack, and certain pairs form fusion effects.
   Each piece can be fused at most 3 times (cn). */
const FUSE={'burn+chill':'steam','blast+psn':'plague','psn+shock':'plague','thorns+vamp':'leech'};
const FXCAP=[1,1,2,3,3];
function canCombine(a,b){return a&&b&&a!==b&&a.id!==b.id&&a.slot===b.slot&&(a.cn||0)<3&&(b.cn||0)<3;}
function combineCost(a,b){return Math.round((a.value+b.value)*.35+20);}
function combineItems(a,b,rollUp){
 const hi=(a.rarity>b.rarity||(a.rarity===b.rarity&&a.ilvl>=b.ilvl))?a:b,lo=hi===a?b:a;
 let rar=hi.rarity;if(a.rarity===b.rarity&&rollUp&&rar<4)rar++;
 const ilvl=Math.max(a.ilvl,b.ilvl);
 const base={k:hi.base.k,v:Math.round((hi.base.v+(lo.base.k===hi.base.k?lo.base.v*.35:0))*1.08*10)/10};
 // affixes: merge by key, keep the strongest few
 const m={};for(const it of [a,b])for(const x of it.affixes){const mx=AFFIX[x.k].max;(m[x.k]=m[x.k]||{k:x.k,v:0,sc:0});m[x.k].v+=x.v*(m[x.k].v?.8:1);m[x.k].sc+=x.v/mx;}
 const n=[1,2,3,4,4][rar]+(a.rarity!==b.rarity?0:0);
 const aff=Object.values(m).sort((p,q)=>q.sc-p.sc).slice(0,n).map(x=>({k:x.k,v:AFFIX[x.k].dec?Math.round(x.v*10)/10:Math.max(1,Math.round(x.v))}));
 // effects: stack same keys, then look for fusions
 const f={};for(const it of [a,b])for(const x of it.fxs||[])f[x.k]=(f[x.k]||0)+x.p*(f[x.k]?.85:1);
 const keys=Object.keys(f),syn=[];
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){const key=[keys[i],keys[j]].sort().join('+');if(FUSE[key]&&!f[FUSE[key]]&&!syn.some(q=>q.k===FUSE[key]))syn.push({k:FUSE[key],p:Math.round((f[keys[i]]+f[keys[j]])/2*1.1*100)/100});}
 let fxs=keys.map(k=>({k,p:Math.round(f[k]*100)/100})).sort((p,q)=>q.p-p.p).slice(0,FXCAP[rar]);
 for(const q of syn)fxs.unshift(q);
 fxs=fxs.slice(0,FXCAP[rar]+(syn.length?1:0));
 // attacks (weapons / off hands that grant one)
 let atk=null,atk2=null;const as=[a.atk,a.atk2,b.atk,b.atk2].filter(Boolean);
 if(as.length){as.sort((p,q)=>q.lvl-p.lvl);atk={id:as[0].id,lvl:as[0].lvl};const same=as.filter(q=>q.id===atk.id);if(same.length>1)atk.lvl=Math.min(6,atk.lvl+1);const other=as.find(q=>q.id!==atk.id);if(other)atk2={id:other.id,lvl:Math.max(1,other.lvl-1)};}
 const bn=hi.bn||(hi.name.split(' ').slice(-1)[0]);
 let name=(fxs.length?EFX[fxs[0].k].n:'Twinforged')+' '+bn;if(rar>=2)name+=' '+pick(SUFFIX);name='Fused '+name;const set=hi.set||lo.set||null;
 const value=Math.round((a.value+b.value)*.8*(1+.08*fxs.length));
 return {id:save.nextId++,slot:a.slot,rarity:rar,ilvl,name,base,affixes:aff,fxs,atk,atk2,value,bn,wt:hi.wt||null,cn:Math.max(a.cn||0,b.cn||0)+1,set};
}

/* ============================ stats ============================ */
function addStat(S,k,v){
 switch(k){case 'dmg':S.dmg+=v/100;break;case 'hp':S.maxhp+=v;break;case 'armor':S.armor+=v;break;case 'speed':S.speed*=1+v/100;break;case 'haste':S.haste+=v/100;break;case 'crit':S.crit+=v/100;break;case 'xp':S.xp+=v/100;break;case 'magnet':S.magnet+=v/100;break;case 'regen':S.regen+=v;break;case 'luck':S.luck+=v/100;break;case 'taken':S.taken*=1-v/100;break;case 'hpPct':S.hpPct=(S.hpPct||0)+v/100;break;default:if(ATTR[k])S.at[k]=(S.at[k]||0)+v;}
}
function calcStats(){
 const h=G.hero,f=forgeView();
 const S={efx:{},at:{},maxhp:h.hp,speed:h.speed,armor:h.armor,dmg:1,haste:1,crit:.05,xp:1,magnet:1,regen:0,luck:0,gold:1,taken:1};
 S.maxhp+=f.vit*12;S.dmg+=f.might*.04;S.speed*=1+f.swift*.03;S.gold+=f.greed*.05;S.xp+=f.scholar*.05;S.magnet+=f.magnet*.08;
 h.trait(S);S.armor+=.8*(f.fort||0);S.crit+=.02*(f.prec||0);
 for(const slot of SLOTS){const it=G.gear[slot];if(!it)continue;addStat(S,it.base.k,it.base.v);for(const a of it.affixes)addStat(S,a.k,a.v);for(const f of it.fxs||[])S.efx[f.k]=(S.efx[f.k]||0)+f.p*(1+.1*((save.camp&&save.camp.bld.arcanum)||0));}
 for(const sb of setBonuses(G.gear))for(const b of sb.act){for(const [k,v] of b[1])addStat(S,k,v);for(const [k,p] of b[2])S.efx[k]=(S.efx[k]||0)+p;}
 const P=G.passives;
 S.dmg+=.10*(P.might||0);S.haste+=.08*(P.haste||0);S.maxhp+=20*(P.vigor||0);S.speed*=1+.06*(P.swift||0);S.magnet+=.25*(P.magnet||0);S.xp+=.10*(P.wisdom||0);S.luck+=.10*(P.fortune||0);S.gold+=.08*(P.fortune||0);S.armor+=1.5*(P.ward||0);S.area=1+.10*(P.area||0);
 // gear families: 3 and 5 pieces
 {const fc=Gear.famCount(G.gear);for(const f in fc){const F=FAM[f];if(fc[f]>=3)for(const [k,v] of F.b3)addStat(S,k,v);if(fc[f]>=5)for(const [k,v] of F.b5)addStat(S,k,v);}}
 // attributes (+ shrine blessings for this run)
 if(G&&G.runAt)for(const k in G.runAt)S.at[k]=(S.at[k]||0)+G.runAt[k];
 {const A=S.at,a=k=>A[k]||0,pri=Gear.pri(h);S.physM=1+.03*a('str');S.magM=1+.035*a('int');S.maxhp+=3*a('str')+10*a('vit');S.regen+=.06*a('vit');
  S.haste+=.015*a('agi');S.crit+=.005*a('agi');S.speed*=1+.004*a('agi');S.wisCD=1-Math.min(.4,.012*a('wis'));S.xp+=.01*a('wis');S.dmg+=.01*a(pri);S.pri=pri;
  if(S.hpPct)S.maxhp*=1+S.hpPct;}
 Champ.stats(S,h);
 if(typeof Research!=='undefined'){S.physM=(S.physM||1)*Research.m('edge',.04);S.magM=(S.magM||1)*Research.m('arcane',.04);S.regen+=.15*Research.lv('medicine');S.luck+=.06*Research.lv('prospect');}
 if(Admin.on('fast'))S.speed*=1.6;
 S.gold+=Sect.b('gold');S.xp+=Sect.b('xp');
 /* soft caps keep late-run gear from trivialising every mob */
 /* gear effects stack with diminishing returns: full value to 2, then 35%, hard cap 3.5 */
 if(!window.__old)for(const k in S.efx){const p=S.efx[k];if(p>2)S.efx[k]=Math.min(3.5,2+(p-2)*.35);}
 S.crit=Math.min(.6,S.crit);S.haste=Math.min(2,S.haste);S.speed=Math.min(h.speed*1.45,S.speed);S.regen=Math.min(6,S.regen);
 if(S.dmg>2)S.dmg=2+(S.dmg-2)*.5;
 return S;
}
function refreshStats(){const old=G.S?G.S.maxhp:0;G.S=calcStats();if(G.p){if(old&&G.S.maxhp>old)G.p.hp+=G.S.maxhp-old;G.p.hp=Math.min(G.p.hp,G.S.maxhp);}}
