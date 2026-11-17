/* ============================ level-up ============================ */
/* Skills never stop levelling (the Spell Brigade way). Levels 1 to the design cap (6, for every ability including fusions) are
   the authored steps. Every level after that is a rolled upgrade for that one skill: Damage, Haste (shorter cooldown)
   or Echo (a chance to cast it twice), at Common, Rare, Epic or Legendary strength. Luck tilts the roll toward the
   rarer tiers, and every 5th level past the cap is a Mastery: a guaranteed Epic or better, with a little of everything. */
const WUP0={dm:1,cd:1,ec:0};
const WRAR=[['Common','#cfd6de',60],['Rare','#6fb6ff',28],['Epic','#c58cff',10],['Legendary','#ffb648',2]];
const WUPK={dm:{n:'Damage',v:[.08,.14,.22,.35],t:v=>`+${Math.round(v*100)}% damage`},
 cd:{n:'Haste',v:[.04,.07,.11,.16],t:v=>`${Math.round(v*100)}% shorter cooldown`},
 ec:{n:'Echo',v:[.04,.07,.11,.16],t:v=>`+${Math.round(v*100)}% chance to cast twice`}};
function rollUp(w){const nl=w.lvl+1,past=nl-wcap(w),mastery=past>0&&past%5===0,luck=(G.S&&G.S.luck)||0;
 let r;if(mastery)r=Math.random()<.25+luck*.3?3:2;else{const W=WRAR.map((x,i)=>x[2]*(i?1+luck*2*i:1)),T=W.reduce((a,b)=>a+b,0);let u=Math.random()*T;r=0;while(r<3&&(u-=W[r])>0)r++;}
 const U=w.up||WUP0,keys=Object.keys(WUPK).filter(k=>!(k==='cd'&&U.cd<=.42)&&!(k==='ec'&&U.ec>=.74)),k=keys[Math.floor(Math.random()*keys.length)]||'dm';
 return {k,r,mastery,v:WUPK[k].v[r]};}
function applyUp(w,u){const U=w.up=Object.assign({},w.up||WUP0);const add=(k,v)=>{if(k==='dm')U.dm*=1+v;else if(k==='cd')U.cd*=1-v;else U.ec=Math.min(.75,U.ec+v);};
 add(u.k,u.v);if(u.mastery)for(const k of Object.keys(WUPK))if(k!==u.k)add(k,WUPK[k].v[1]*.5);}
function upText(u){let t=WUPK[u.k].t(u.v);if(u.mastery)t+='. Mastery: a little more of everything else too.';return t;}
function genOptions(){
 const pool=[];
 for(const w of G.weapons)pool.push({type:'wup',id:w.id,w:(w.craft?3:2.4)*(w.lvl>=wcap(w)?.85:1)});
 if(G.weapons.filter(w=>!w.fromItem&&!w.craft).length<4)for(const id in WEAPONS){if(WEAPONS[id].fused||WEAPONS[id].crafted||G.weapons.some(w=>w.id===id))continue;
  // a weapon that completes a fusion with one you hold turns up far more often
  const partner=FUSIONS.some(F=>(F.a===id&&G.weapons.some(w=>w.id===F.b))||(F.b===id&&G.weapons.some(w=>w.id===F.a)));pool.push({type:'wnew',id,w:partner?4.5:1.6});}
 const pc=Object.keys(G.passives).length;
 for(const id in G.passives)if(G.passives[id]<5)pool.push({type:'pup',id,w:1.9});
 if(pc<4)for(const id in PASS)if(!G.passives[id])pool.push({type:'pnew',id,w:1.2});
 const out=[];
 while(out.length<3&&pool.length){const o=wpick(pool);pool.splice(pool.indexOf(o),1);out.push(o);}
 while(out.length<3)out.push({type:out.length%2?'gold':'heal',id:'x'});
 for(const o of out)if(o.type==='wup'){const w=G.weapons.find(w=>w.id===o.id);if(w&&w.lvl>=wcap(w))o.up=rollUp(w);}
 return out;
}
function optInfo(o){
 if(o.type==='wup'||o.type==='wnew'){const d=WEAPONS[o.id],w=G.weapons.find(w=>w.id===o.id),nl=w?w.lvl+1:1,nm=d.name+(w&&w.craft?(w.q==='l'?' (Lesser)':' (Greater)'):'');
  if(o.up){const R=WRAR[o.up.r];return {icon:d.icon,name:nm,lv:`Level ${w.lvl} → ${nl} · <b style="color:${R[1]}">${o.up.mastery?'Mastery · ':''}${R[0]} ${WUPK[o.up.k].n}</b>`,desc:upText(o.up),rc:R[1]};}
  const note=d.notes&&d.notes[nl];return {icon:d.icon,name:nm,lv:w?`Level ${w.lvl} → ${nl}`:'New weapon',desc:(w?'+20% damage, faster attacks.':d.desc)+(note?' '+note:'')+(w&&nl===wcap(w)?' Past this level it keeps growing with rolled upgrades.':'')};}
 if(o.type==='pup'||o.type==='pnew'){const d=PASS[o.id],l=G.passives[o.id]||0;return {icon:d.icon,name:d.name,lv:l?`Level ${l} → ${l+1}`:'New passive',desc:d.desc};}
 if(o.type==='heal')return {icon:'🍖',name:'Hearty Meal',lv:'Boon',desc:'Restore 40% of your max HP.'};
 return {icon:'💰',name:'Purse of Coins',lv:'Boon',desc:'Gain '+Math.round(30*(1+G.t/120))+' gold.'};
}
function showLevelUp(){
 G.state='levelup';G.opts=genOptions();
 $('#lvcards').innerHTML=G.opts.map((o,i)=>{const n=optInfo(o);return `<div class="card" data-i="${i}"${n.rc?` style="border-color:${n.rc};box-shadow:0 0 14px ${n.rc}55"`:''}><div class="ic">${n.icon}</div><h3>${n.name}</h3><div class="lv">${n.lv}</div><p>${n.desc}</p><div class="k">[${i+1}]</div></div>`;}).join('');
 $('#levelup').classList.add('show');
}
function chooseOption(i){
 if(G&&G.state==='levelup'&&G.pendOpts){Gear.pickPendant(i);return;}
 if(!G||G.state!=='levelup'||G.luWait||!G.opts[i])return;
 const o=G.opts[i];
 if(o.type==='wup'){const w=G.weapons.find(w=>w.id===o.id);if(w){if(o.up)applyUp(w,o.up);w.lvl++;}}
 else if(o.type==='wnew')G.weapons.push({id:o.id,lvl:1,t:.2,a:0});
 else if(o.type==='pup'||o.type==='pnew')G.passives[o.id]=(G.passives[o.id]||0)+1;
 else if(o.type==='heal')G.p.hp=Math.min(G.S.maxhp,G.p.hp+G.S.maxhp*.4);
 else G.gold+=Math.round(30*(1+G.t/120));
 refreshStats();
 G.state='play';$('#levelup').classList.remove('show');
 if(Party.xpShared&&Party.xpShared()){Party.afterPick();return;}
 if(G.xp>=G.xpNeed){G.xp-=G.xpNeed;G.level++;G.xpNeed=xpNeed(G.level);showLevelUp();}
}
$('#lvcards').addEventListener('click',e=>{const c=e.target.closest('.card');if(c)chooseOption(+c.dataset.i);});
