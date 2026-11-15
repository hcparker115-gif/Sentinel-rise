/* ============================ campaign sections ============================
   The war map is the painted realm map (assets/w/camp_*): every zone is split into the sections its
   painted borders draw (7 · 5 · 6 · 3 · 4). Each successful mission captures the section it targets.
   A held section grants its benefit while it stays held; holding every section liberates the zone.
   After every mission the Hollow strikes back: a held section on the front can turn CONTESTED.
   A contested section gives no benefit and falls back to the Hollow after a few missions unless a
   mission secures it again (any success there; Horde and Tower Defense also hold the rest of the zone).
   Index 0 of each zone is its landing; the last index is its capital (double benefit). */
const SEC_FALL=3,MAPW=1267,MAPH=753;
const CMETA={"zn":[7,5,6,3,4],"pts":[[80,599],[211,662],[72,406],[463,636],[306,442],[431,521],[208,486],[569,456],[547,300],[442,378],[1014,438],[732,543],[359,285],[101,219],[376,90],[137,76],[526,46],[152,305],[510,152],[593,102],[855,78],[939,203],[1111,299],[1204,241],[970,88]],"adj":[[1,2,6],[0,3,6],[0,4,6,13,17],[1,5,6,7,10,11],[2,5,6,9,12,17],[3,4,6,7,9],[0,1,2,3,4,5],[3,5,8,9,11,19,20],[7,9,12,18],[4,5,7,8,12],[3,11,22],[3,7,10,20,21,22],[4,8,9,13,14,17,18],[2,12,14,15,17],[12,13,15,16,18,20],[13,14],[14,20],[2,4,12,13],[8,12,14,19,20],[7,18,20],[7,11,14,16,18,19,21,24],[11,20,22,24],[10,11,21,23,24],[22,24],[20,21,22,23]]};
const ZN=CMETA.zn,ZO=ZN.map((_,z)=>ZN.slice(0,z).reduce((a,b)=>a+b,0)),SEC_TOT=ZN.reduce((a,b)=>a+b,0);
const SGZ=[],SGI=[];for(let z=0;z<5;z++)for(let i=0;i<ZN[z];i++){SGZ.push(z);SGI.push(i);}
const isCap=(z,i)=>i===ZN[z]-1;
const SEC_NAMES=[
 ['Sentinel Rise','Millbrook Farms','Lantern Road','Kingsreach Strand','Thornwood Edge','Harrow Meadows','Old Beacon Hill'],
 ['Lantern Boardwalks','Witchlight Fen','Gallows Reach','Rotwater Delta','Drowned Causeway'],
 ['Rootgate','Elven Waystation','Briarheart','Moonwell Glade','Giant\'s Hollow','The Elder Stones'],
 ['Ashfall Pass','Slag Fields','The Crucible Throne'],
 ['Broken Causeway','Starless Plaza','Riven Sanctum','The Last Gate']];
const SEC_BEN={food:{i:'🌾',n:'Granary',d:v=>`+${v} food after every mission`},timber:{i:'🪵',n:'Lumber',d:v=>`+${v} timber after every mission`},iron:{i:'⛓',n:'Ironworks',d:v=>`+${v} iron after every mission`},lore:{i:'📜',n:'Archive',d:v=>`+${v} lore after every mission`},
 gold:{i:'🪙',n:'Tithes',d:v=>`+${Math.round(v*100)}% gold in runs`},xp:{i:'✨',n:'Shrine',d:v=>`+${Math.round(v*100)}% hero XP`},squad:{i:'🛡️',n:'Garrison',d:v=>`+${Math.round(v*100)}% squad HP & damage`},
 tower:{i:'🏰',n:'Masons',d:v=>`+${Math.round(v*100)}% tower damage & HP`},recall:{i:'⏳',n:'Waystones',d:v=>`Recall windows ${Math.round(v*100)}% sooner`},salv:{i:'⚙',n:'Salvage Yard',d:v=>`+${v} salvage at the start of every run`},pop:{i:'👷',n:'Camp',d:v=>`+${v} worker population`}};
const SEC_BK=[['salv','food','gold','timber','recall','xp','squad'],['lore','iron','xp','food','tower'],['timber','squad','lore','pop','xp','recall'],['iron','salv','tower'],['lore','recall','pop','gold']];
const SEC_BV={food:18,timber:18,iron:14,lore:8,gold:.06,xp:.06,squad:.05,tower:.05,recall:.06,salv:25,pop:1};
const ZCOL=['#c9b65a','#3f8a84','#52803f','#93503c','#6f4d8c'],ZCOL_D=['#8a7a32','#24564f','#2f5226','#5a2c22','#40285a'];
const tideMulOf=t=>Math.min(DF().tcap,Math.exp(DF().tstep*t));
const secFall=()=>DF().fall;
const Sect={
 geo(){return {adj:CMETA.adj,cen:CMETA.pts};},
 gid(z,i){return ZO[z]+i;},
 st(){const c=ensureCamp();
  if(!c.sec){c.sec={};c.secT={};c.lib=c.lib||{};
   for(let z=0;z<5;z++){const S=Array(ZN[z]).fill(0);if(z<c.unl-1||c.prog[z]>=100){S.fill(2);c.lib[z]=1;}else{let n=Math.round((c.prog[z]||0)/100*ZN[z]);if(z===0)n=Math.max(1,n);for(let k=0;k<Math.min(n,ZN[z]-1);k++)S[k]=2;}c.sec[z]=S;c.secT[z]=Array(ZN[z]).fill(0);}
   c.secV=2;this.sync();}
  else if(c.secV!==2){ // older saves kept six sections per zone: carry the share held over to the painted map
   for(let z=0;z<5;z++){const o=c.sec[z]||[],S=Array(ZN[z]).fill(0);if(c.lib[z])S.fill(2);else{const h=o.filter(v=>v>0).length;let n=Math.min(ZN[z]-1,Math.round(h/Math.max(1,o.length)*ZN[z]));if(z===0&&z<c.unl)n=Math.max(1,n);for(let k=0;k<n;k++)S[k]=2;}c.sec[z]=S;c.secT[z]=Array(ZN[z]).fill(0);}
   c.secV=2;if(c.sect!=null&&c.sect>=ZN[c.zone])c.sect=null;this.sync();}
  return c;},
 s(z,i){return this.st().sec[z][i];},
 sync(){const c=save.camp;for(let z=0;z<5;z++){const S=c.sec[z],held=S.filter(v=>v===2).length;c.prog[z]=Math.round(held/ZN[z]*100);if(held===ZN[z]&&!c.lib[z]){c.lib[z]=1;if(z+1<5){c.unl=Math.max(c.unl,z+2);if(c.zone===z){c.zone=z+1;c.sect=0;}}}if(c.lib[z])c.prog[z]=100;}},
 name(z,i){return SEC_NAMES[z][i];},
 key(z,i){return SEC_BK[z][i];},
 val(z,i){const k=this.key(z,i),v=SEC_BV[k]*(isCap(z,i)?2:1);return k==='food'||k==='timber'||k==='iron'||k==='lore'||k==='salv'?Math.round(v*(1+.3*z)):v;},
 ben(z,i){const k=this.key(z,i);return SEC_BEN[k].i+' '+SEC_BEN[k].d(this.val(z,i));},
 /* summed benefit of every held section */
 b(k){const c=save.camp;if(!c||!c.sec||c.secV!==2)return 0;let t=0;for(let z=0;z<5;z++)for(let i=0;i<ZN[z];i++)if(c.sec[z][i]===2&&SEC_BK[z][i]===k)t+=this.val(z,i);return t;},
 canTarget(z,i){const c=this.st();if(i==null||i<0||i>=ZN[z]||z>=c.unl)return false;const v=c.sec[z][i];if(v===1)return true;if(v===2)return false;if(i===0)return true;return CMETA.adj[ZO[z]+i].some(k=>c.sec[SGZ[k]][SGI[k]]===2&&SGZ[k]<c.unl);},
 defTarget(z){const c=this.st();for(let i=0;i<ZN[z];i++)if(c.sec[z][i]===1)return i;for(let i=0;i<ZN[z];i++)if(this.canTarget(z,i))return i;return -1;},
 target(){const c=this.st();let t=c.sect;if(t==null||!this.canTarget(c.zone,t))t=this.defTarget(c.zone);return t;},
 /* end of a mission: capture, contested timers, Hollow counter-attack */
 finish(success){const c=this.st(),z=G.campZone||0,t=G.campSect,rep={z,cap:null,held:[],lost:[],cont:[],secured:0};
  if(success&&t!=null&&t>=0&&t<ZN[z]&&c.sec[z][t]!==2){c.sec[z][t]=2;c.secT[z][t]=0;rep.cap=t;}
  if(success&&(G.mode==='horde'||G.mode==='td'))for(let i=0;i<ZN[z];i++)if(c.sec[z][i]===1){c.sec[z][i]=2;c.secT[z][i]=0;rep.secured++;}
  // contested sections everywhere tick down; at zero the Hollow retakes them
  for(let zz=0;zz<5;zz++)for(let i=0;i<ZN[zz];i++)if(c.sec[zz][i]===1){c.secT[zz][i]--;if(c.secT[zz][i]<=0){c.sec[zz][i]=0;c.secT[zz][i]=0;rep.lost.push([zz,i]);}}
  // counter-attack: one held front-line section of an unliberated zone may turn contested
  const nC=()=>{let n=0;for(let zz=0;zz<5;zz++)for(let i=0;i<ZN[zz];i++)if(c.sec[zz][i]===1)n++;return n;},cand=[];
  for(let zz=0;zz<c.unl&&zz<5;zz++){if(c.lib[zz])continue;for(let i=0;i<ZN[zz];i++){if(c.sec[zz][i]!==2||(zz===0&&i===0)||(zz===z&&i===rep.cap))continue;if(CMETA.adj[ZO[zz]+i].some(k=>c.sec[SGZ[k]][SGI[k]]===0&&SGZ[k]<c.unl))cand.push([zz,i]);}}
  const p=Math.min(.95,(success?.35:.6)*DF().counter)*(G.mode==='snd'&&success?0:1);
  if(cand.length&&nC()<2&&Math.random()<p){const [zz,i]=cand[Math.floor(Math.random()*cand.length)];c.sec[zz][i]=1;c.secT[zz][i]=secFall();rep.cont.push([zz,i]);}
  const libBefore={...c.lib};this.sync();rep.lib=Object.keys(c.lib).filter(k=>!libBefore[k]).map(Number);
  // the Hollow Tide: every defeat feeds it, every liberation drives it back
  const t0=c.tide||0;if(!success)c.tide=t0+1;if(rep.lib.length)c.tide=(c.tide||0)*Math.pow(DF().tback,rep.lib.length);rep.tide=[tideMulOf(t0),tideMulOf(c.tide||0)];
  c.ev=null;
  if(rep.lib.includes(4))rep.clear=recordClear();
  writeSave();return rep;},
 summary(r){if(!r)return '';const N=([z,i])=>`<b>${esc(this.name(z,i))}</b> (${ZONES[z].name})`;const L=[];
  if(r.cap!=null)L.push(`<span style="color:#8fe0a8">⚑ Captured ${N([r.z,r.cap])} — ${this.ben(r.z,r.cap)}</span>`);
  if(r.secured)L.push(`<span style="color:#8fe0a8">🛡️ ${r.secured} contested section${r.secured>1?'s':''} secured</span>`);
  for(const s of r.cont)L.push(`<span style="color:#ffd98a">⚔ The Hollow contests ${N(s)} — retake it within ${secFall()} missions</span>`);
  for(const s of r.lost)L.push(`<span style="color:#ff9a8a">✖ ${N(s)} fell to the Hollow</span>`);
  for(const z of r.lib)L.push(`<b style="color:#ffd98a">★ ${ZONES[z].name} LIBERATED${z<4?' — '+ZONES[z+1].name+' is open':''}</b>`);
  if(r.clear){const D=DIFFS[r.clear.k];L.push(`<b style="color:${D.col}">👑 THE REALM IS FREE — campaign beaten on ${D.i} ${D.n}</b>`);if(r.clear.nm)L.push(`<b style="color:#ff6a8a;text-shadow:0 0 10px rgba(255,60,100,.7)">💀 Something stirs beneath the Hollowroot… NIGHTMARE mode is unlocked. Start a new campaign from the difficulty menu on the war map.</b>`);}
  if(r.tide&&Math.abs(r.tide[1]-r.tide[0])>.005)L.push(`<span style="color:${r.tide[1]>r.tide[0]?'#ff9a8a':'#9fe8ee'}">🌊 Hollow Tide ×${r.tide[0].toFixed(2)} → ×${r.tide[1].toFixed(2)}${r.tide[1]>r.tide[0]?' — the defeat feeds the Hollow':' — the Hollow is driven back'}</span>`);return L.length?`<div class="note" style="text-align:left;display:inline-block;line-height:1.6">${L.join('<br>')}</div>`:'';}};
