/* ============================ campaign ============================
   Five zones, fought in order. Every mission victory pushes the current zone's War Effort bar forward;
   a full bar liberates the zone, opens the next one and raises the realm's Tier (I-V).
   Tiers gate the Town buildings the strategist raises at Sentinel Rise; buildings unlock gear tiers, gear slots,
   squad units and the field structures used in missions. */
const ZONES=[
 {name:'Beaconward Fields',bias:0,col:'#9ab860',lvl:0,desc:'Sunlit farmland around the old beacon road. The first temporal faults have opened here, and the Hollow raid the hamlets.'},
 {name:'Veilfen Mire',bias:1,col:'#4e8a86',lvl:1,desc:'Drowned watchtowers and lantern-lit boardwalks. Something breathes under the water.'},
 {name:'Hollowroot Wilds',bias:2,col:'#4f8a5a',lvl:2,desc:'An ancient wood where the roots move. Elven waystations stand abandoned among the giants.'},
 {name:'Cinderforge Approach',bias:3,col:'#c07a42',lvl:3,cinder:true,desc:'Basalt slopes and slag-fields below the great crucible. The forge-clans have turned on the realm.'},
 {name:'Shattered Concord',bias:4,col:'#9a80c8',lvl:4,desc:'The broken seat of the old Concord, where the temporal faults converge in violet rifts. The Last Gate is the end of the march.'}];
const MISSIONS={
 exped:{name:'Expedition',icon:'🧭',prog:22,desc:'Explore the zone, clear delves and camps, then extract at a Recall Anchor.'},
 horde:{name:'Horde',icon:'🌊',prog:25,desc:'Hold the landing through 8 waves. Build defences between waves.'},
 snd:{name:'Search & Destroy',icon:'🎯',prog:25,desc:'Hunt down the marked warlords across the zone, then extract.'},
 td:{name:'Tower Defense',icon:'🏰',prog:30,desc:'Protect the Beacon through 10 waves. Raise towers on the build pads with salvage.'}};
const TIERN=['I','II','III','IV','V'];
const BUILDINGS={
 smithy:{name:'Smithy',icon:'⚒️',desc:'Trains the smiths who run your field Blacksmith: each level allows one more Blacksmith branch upgrade per expedition.',eff:l=>`${1+l} Blacksmith upgrade${l?'s':''} per run`},
 barracks:{name:'Barracks',icon:'🛡️',desc:'Trains the squad that marches with your hero. Each level adds a squad slot and a new unit type.',eff:l=>l?`Squad of ${l} · ${UNIT_ORDER.slice(0,l).map(u=>UNITS[u].name).join(', ')}`:'Not built'},
 workshop:{name:'Siege Workshop',icon:'🏗️',desc:'Designs the field structures the strategist raises in missions: towers, barricades and wards.',eff:l=>l?`Field structures: ${TOWER_ORDER.slice(0,l).map(t=>TOWERS[t].name).join(', ')}`:'Arrow Tower only'},
 arcanum:{name:'Arcanum',icon:'🔮',desc:'Deepens pendant magic: +10% pendant effect power per level; at level 3 you choose from four pendants instead of three.',eff:l=>l?`Pendants +${l*10}%${l>=3?' · 4 choices':''}`:'Not built'}};
function ensureCamp(){if(!save.camp)save.camp={zone:0,unl:1,prog:[0,0,0,0,0],mats:20,bld:{smithy:0,barracks:0,workshop:0,arcanum:0},mission:'exped',shop:null,wins:0};
 const c=save.camp;c.bld=Object.assign({smithy:0,barracks:0,workshop:0,arcanum:0},c.bld||{});c.res=Object.assign({ore:0,crystal:0,relic:0},c.res||{});if(!c.eco){c.eco={food:30,timber:40,iron:30,lore:10};if(c.mats){c.eco.timber+=Math.round(c.mats*.5);c.eco.iron+=Math.round(c.mats*.4);c.eco.food+=Math.round(c.mats*.3);c.mats=0;}}c.bp=c.bp||[];c.vets=c.vets||[];c.terr=c.terr||{};c.outposts=c.outposts||{};if(!c.prog||c.prog.length<5)c.prog=[0,0,0,0,0];if(!MISSIONS[c.mission])c.mission='exped';return c;}
ensureCamp();
function campTier(){const c=ensureCamp();let n=0;for(const p of c.prog)if(p>=100)n++;return Math.min(5,n+1);}
const BLDRES={smithy:{iron:14,timber:6},barracks:{timber:12,food:10},workshop:{timber:12,iron:8},arcanum:{lore:6,iron:6}};
function bldCost(id,l){const o={gold:Math.round(90*Math.pow(l,1.7))};for(const k in BLDRES[id])o[k]=Math.round(BLDRES[id][k]*l*l);if(l>=3){if(id==='smithy'||id==='barracks')o.ore=(l-2)*2;else o.crystal=(l-2)*2;}if(l>=5)o.relic=1;return o;}
const ECO_K=['food','timber','iron','lore'],SPC_K=['ore','crystal','relic'];
function canPay(o){if(Admin.on('free'))return true;const c=ensureCamp(),r=c.res||{},e=c.eco||{};return save.gold>=(o.gold||0)&&ECO_K.every(k=>(e[k]||0)>=(o[k]||0))&&SPC_K.every(k=>(r[k]||0)>=(o[k]||0));}
function pay(o){if(Admin.on('free'))return;const c=ensureCamp();save.gold-=o.gold||0;for(const k of ECO_K)if(o[k])c.eco[k]-=o[k];for(const k of SPC_K)if(o[k])c.res[k]-=o[k];}
function costTxt(o){return `${o.gold}g`+ECO_K.filter(k=>o[k]).map(k=>` + ${o[k]}${RES[k].icon}`).join('')+SPC_K.filter(k=>o[k]).map(k=>` + ${o[k]}${SPECIAL[k].icon}`).join('');} // cost of building level l
function bldNeed(id,l){return l;} // tier required for level l
function slotOpen(s){const a=(save.camp&&save.camp.bld.arcanum)||0;if(s==='ring')return a>=1;if(s==='relic')return a>=3;return true;}
function gearTier(){return (save.camp&&save.camp.bld.smithy)||0;}
function curZone(){return G&&G.campZone!==undefined?G.campZone:ensureCamp().zone;}
/* campaign result of a run: progress, materials, liberation */
function campaignResult(success){
 const c=ensureCamp(),z=G.campZone||0,M=MISSIONS[G.mode]||MISSIONS.exped;
 const mats=Math.round((success?14+G.kills/7+(G.mode==='exped'?0:12):G.kills/25)*(1+z*.25)*(hasBP('smelting')?1.25:1)*(success?trialRewards(G.heat||0,G.trials).sup:1));
 let gain=0,lib=false;
 const before=c.prog[z],sec=Sect.finish(success);if(success&&hasTrial('tide')&&c.tide){const t0=c.tide;c.tide=Math.max(0,c.tide-2);sec.tide=[tideMulOf(t0),tideMulOf(c.tide)];}gain=c.prog[z]-before;lib=sec.lib.includes(z);if(success){c.wins=(c.wins||0)+1;c.shop=null;}
 const sp={food:Math.round(mats*.4),timber:Math.round(mats*.5),iron:Math.round(mats*.35),lore:Math.round(mats*.12)};
 for(const k of ['food','timber','iron','lore'])sp[k]+=Sect.b(k);for(const k in sp)c.eco[k]+=sp[k];return {z,gain,lib,mats,sp,prog:c.prog[z],tier:campTier(),sec};}
function campaignSummary(r){return `${Sect.summary(r.sec)}<div class="note" style="color:#ffd98a">${ZONES[r.z].name} — War Effort ${r.gain>0?'+'+r.gain+'% → ':r.gain<0?r.gain+'% → ':''}${r.prog}%${r.lib?' · Realm Tier '+TIERN[r.tier-1]:''} · supplies ${ECO_K.filter(k=>r.sp[k]).map(k=>'+'+r.sp[k]+RES[k].icon).join(' ')}</div>`;}
/* the Smithy shop: four pieces of the current gear tier, restocked after every victory */
function smithyShop(){const c=ensureCamp(),l=c.bld.smithy;if(!l)return [];if(!c.shop||c.shop.l!==l){c.shop={l,items:[0,1,2,3].map(i=>{const it=rollItem(200+l*160+i*30,.2,.3+l*.12,Math.min(4,1+Math.floor(l/2)));it.price=it.value*3;return it;})};writeSave();}return c.shop.items;}
