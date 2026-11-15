/* ============================ squad classes: healers, axemen, mage schools, cavalry ============================
   Every class can now do something the others can't:
   - melee classes CLEAVE (hit extra foes around the target) so a line of soldiers can hold a swarm
   - Clerics heal the most wounded soldier or hero nearby
   - Pyromancers splash fire, Frostcallers slow, Stormcallers chain lightning
   - Outriders are fast light cavalry; Knights-Errant are heavy cavalry, both trained at the Stable */
(function(){
 const clone=(src,id,body,pal,skin)=>{const d=RIG.defs[src];const sk=JSON.parse(JSON.stringify(d.skin));sk.pal=Object.assign({},sk.pal,pal||{});Object.assign(sk,skin||{});RIG.add(id,{body:Object.assign({},d.B,body||{}),skin:sk});};
 clone('u_footman','u_axe',{},{cloth:'#7a4a2a',clothDk:'#4a2c18',trim:'#c89a5a'},{weapon:'axe',offhand:undefined,shieldEmblem:undefined});
 clone('u_mage','u_cleric',{},{armor:'#d8d2c0',armorHi:'#f4efe0',armorDk:'#a8a090',cloth:'#e8e2d0',clothDk:'#b0a890',trim:'#d8b050',glow:'#ffe9a0'});
 clone('u_mage','u_pyro',{},{armor:'#7a2a1a',armorHi:'#b0503a',armorDk:'#4a1a10',cloth:'#8a3a1a',clothDk:'#5a2010',trim:'#ffb050',glow:'#ff8a3a'});
 clone('u_mage','u_frost',{},{armor:'#9ab8d0',armorHi:'#d8ecf8',armorDk:'#5a7890',cloth:'#b8d4e8',clothDk:'#7894a8',trim:'#e8f4ff',glow:'#bfefff'});
 clone('u_mage','u_storm',{},{armor:'#4a3a6a',armorHi:'#7a6aa0',armorDk:'#2a2040',cloth:'#5a4a7a',clothDk:'#3a2a50',trim:'#c8a8ff',glow:'#c8a0ff'});
 clone('u_knight','u_outrider',{stride:1.1},{armor:'#6a5a44',armorHi:'#9a8a6a',armorDk:'#4a3e2e',cloth:'#3a5a7a',clothDk:'#243a50'});
})();
Object.assign(UNITS,{
 axeman:{name:'Axeman',rig:'u_axe',hp:165,dmg:17,rng:40,cd:1.0,speed:146,h:.92,cleave:3},
 cleric:{name:'Cleric',rig:'u_cleric',hp:100,dmg:7,rng:230,cd:1.4,speed:146,h:.9,bolt:'#ffe9a0',heal:true},
 pyro:{name:'Pyromancer',rig:'u_pyro',hp:82,dmg:15,rng:240,cd:1.4,speed:146,h:.9,bolt:'#ff8a3a',splash:85},
 frost:{name:'Frostcaller',rig:'u_frost',hp:88,dmg:12,rng:250,cd:1.25,speed:146,h:.9,bolt:'#bfefff',slow:true,splash:60},
 storm:{name:'Stormcaller',rig:'u_storm',hp:80,dmg:14,rng:260,cd:1.35,speed:146,h:.9,bolt:'#c8a0ff',chain:3},
 outrider:{name:'Outrider',rig:'u_outrider',hp:190,dmg:15,rng:42,cd:.9,speed:200,h:1,cleave:1}});
// melee classes cleave
UNITS.militia.cleave=1;UNITS.footman.cleave=1;UNITS.spearman.cleave=2;UNITS.champion.cleave=2;UNITS.knight.cleave=2;
Object.assign(UCLS,{axeman:'inf',cleric:'mag',pyro:'mag',frost:'mag',storm:'mag',outrider:'cav'});
Object.assign(UNIT_AGE,{axeman:0,cleric:1,pyro:1,frost:1,storm:2,outrider:1});
Object.assign(LEVY,{axeman:{food:35,iron:12},cleric:{food:35,lore:18},pyro:{food:35,lore:22,iron:8},frost:{food:35,lore:22,iron:8},storm:{food:40,lore:28,iron:10},outrider:{food:45,iron:20}});
// military is cheaper to train
for(const k in LEVY)for(const r in LEVY[k])LEVY[k][r]=Math.max(5,Math.round(LEVY[k][r]*.7));
/* barracks level unlocks: 1 axeman · 2 cleric · 3 pyro + frost · 4 storm + outrider */
const EXTRA_CLS=[[1,'axeman'],[2,'cleric'],[3,'pyro'],[3,'frost'],[4,'storm'],[4,'outrider']];
const Units={
 extra(l){return EXTRA_CLS.filter(([n])=>l>=n).map(([,k])=>k);},
 /* after a soldier's attack lands */
 onHit(a,U,e,d){
  if(U.cleave){let n=U.cleave;for(const o of G.enemies){if(n<=0)break;if(o===e||o.dead||o.dormant)continue;if(Math.hypot(o.x-e.x,o.y-e.y)<75){hitEnemy(o,d*.6,0,0,true,true);n--;}}}
  if(U.splash){const SR=U.splash*Research.m('area',.06);for(const o of G.enemies){if(o===e||o.dead||o.dormant)continue;if(Math.hypot(o.x-e.x,(o.y-e.y)*1.3)<SR){hitEnemy(o,d*.55,0,0,true,true);if(U.slow)applyStatus(o,'c',1.4);else applyStatus(o,'b',Math.max(2,Math.round(d*.12*Research.m('fire',.12))));}}
   G.fx.push({k:'ring2',x:e.x,y:e.y,r:SR,col:U.bolt,t:.3,max:.3});}
  if(U.slow)applyStatus(e,'c',1.8);
  if(U.chain){let from=e,hit=new Set([e]);for(let i=0;i<U.chain;i++){let b=null,bd=170;for(const o of G.enemies){if(o.dead||o.dormant||hit.has(o))continue;const dd=Math.hypot(o.x-from.x,o.y-from.y);if(dd<bd){bd=dd;b=o;}}if(!b)break;hit.add(b);
    G.fx.push({k:'tr',x:from.x,y:from.y-from.h*.4,x2:b.x,y2:b.y-b.h*.4,col:U.bolt,t:.16,max:.16});hitEnemy(b,d*.7,0,0,true,true);from=b;}}},
 /* clerics: heal the most wounded ally or the hero in reach */
 heal(a,U,dt){a.hT=(a.hT||0)-dt;if(a.hT>0)return false;a.hT=1.6;let best=null,br=.92;const amt=a.dmg*3.2;
  for(const o of G.allies){if(o.dead)continue;const r=o.hp/o.maxhp;if(r<br&&Math.hypot(o.x-a.x,o.y-a.y)<280){br=r;best=o;}}
  const p=G.p;if(G.role!=='strat'&&!p.down&&p.hp/G.S.maxhp<br&&Math.hypot(p.x-a.x,p.y-a.y)<280){br=p.hp/G.S.maxhp;best='hero';}
  if(!best)return false;const tx=best==='hero'?p.x:best.x,ty=best==='hero'?p.y:best.y;
  if(best==='hero')p.hp=Math.min(G.S.maxhp,p.hp+Math.min(G.S.maxhp*.08,amt*.5));else best.hp=Math.min(best.maxhp,best.hp+Math.max(amt,best.maxhp*.12));
  G.fx.push({k:'tr',x:a.x,y:a.y-30,x2:tx,y2:ty-24,col:'#ffe9a0',t:.25,max:.25});spark(tx,ty-24,'#ffe9a0',6,70);a.atkT=a.atkD=.3;a.face=tx>a.x?1:-1;return true;}};
