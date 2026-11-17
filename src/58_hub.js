/* ============================ hub: Sentinel Rise ============================ */
let tab='heroes',selHero=save.hero,heroFilter='all',selItem=null,selMark=null,bubbleT=null;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* phones: a "phone" class switches the board to larger type and bigger touch targets */
function phoneCheck(){const q=new URLSearchParams(location.search).get('phone');const ph=q==='1'||(q!=='0'&&matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<620);document.documentElement.classList.toggle('phone',ph);return ph;}
phoneCheck();addEventListener('resize',()=>{const was=document.documentElement.classList.contains('phone');if(phoneCheck()!==was&&$('#hub').classList.contains('show'))renderHub();});
function goFull(){const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f)return;Promise.resolve(f.call(d)).then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{});}catch(_){}}).catch(()=>{});}
function showHub(){$('#hub').classList.add('show');renderHub();if(window.Squad)Squad.syncUI();}
function realmReport(seed){
 const prev=WRLD;WRLD=genWorld(seed);const w=WRLD,cnt=[0,0,0,0];
 for(let i=-14;i<=14;i++)for(let j=-14;j<=14;j++){const x=i*110,y=j*110;if(Math.hypot(x,y)>1600)continue;cnt[biomeAt(x,y)]++;}
 const tot=cnt.reduce((a,b)=>a+b,0)||1;WRLD=prev;
 const dir=(x,y)=>['E','SE','S','SW','W','NW','N','NE'][Math.round(((Math.atan2(y,x)+TAU)%TAU)/(TAU/8))%8];
 return {w,mix:cnt.map(c=>c/tot),dir};
}

const BCOL=['#8aa655','#3d6a3b','#5a7060','#9a8c6e'];
let realmC=null;const realm=()=>{if(!realmC||realmC.seed!==save.seed)realmC={seed:save.seed,R:realmReport(save.seed)};return realmC.R;};
/* icons: inline SVG silhouettes; any PNG dropped into assets/ui/icons/<id>.png replaces the fallback automatically */
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||20}" height="${w||20}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICON={
 heart:SV('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.4A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
 speed:SV('<path d="M3 17c6 0 10-3 14-9 .5 3-.5 6-4 9 3 0 5-1 8-3-2 4-6 6-10 6H3z"/>'),
 shield:SV('<path d="M12 3l7 3v6c0 4.5-3 7.4-7 9-4-1.6-7-4.5-7-9V6z"/>'),
 weapon:SV('<path d="M14.5 3.5l6-.5-.5 6-9.5 9.5-3-3z"/><path d="M8 15l-3.5 3.5M4 17l3 3M6.5 12.5l5 5"/>',44),
 armor:SV('<path d="M8 3L3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0z"/>',44),
 charm:SV('<path d="M7 3c0 6 2 8 5 8s5-2 5-8"/><circle cx="12" cy="16" r="4.4"/><path d="M12 13.5l1.4 2.5-1.4 2.5-1.4-2.5z"/>',44),
 coin:SV('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5h4a1.8 1.8 0 0 1 0 3.6h-3a1.8 1.8 0 0 0 0 3.6h4"/>'),
 gate:SV('<path d="M4 21V9a8 8 0 0 1 16 0v12M9 21v-7a3 3 0 0 1 6 0v7"/>',30),
 party:SV('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.4 2.7-6 6-6s6 2.6 6 6"/><circle cx="17.5" cy="9" r="2.4"/><path d="M16 14.3c2.9.2 5 2.4 5 5.7"/>',26),
 lock:SV('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',18),
 camp:SV('<path d="M3 20L12 5l9 15zM12 20v-6"/>',18),
 star:SV('<path d="M12 3l2.6 6.2L21 10l-5 4.2 1.6 6.4L12 17l-5.6 3.6L8 14.2 3 10l6.4-.8z"/>',18)
};
ICON.helm=SV('<path d="M5 14a7 7 0 0 1 14 0v5h-4v-4h-6v4H5z"/><path d="M12 7v4"/>',44);
ICON.legs=SV('<path d="M7 3h10l-1 9-1 9h-3l-1-9-1 9H7l-1-9z"/>',44);
ICON.boots=SV('<path d="M8 3h6v8l5 3v5H5v-4l3-2z"/><path d="M5 17h14"/>',44);
ICON.offhand=SV('<path d="M12 3l7 3v6c0 4.5-3 7.4-7 9-4-1.6-7-4.5-7-9V6z"/><path d="M12 8v8M8.5 11h7"/>',44);
const SLOT_ICON={weapon:ICON.weapon,offhand:ICON.offhand,helm:ICON.helm,armor:ICON.armor,legs:ICON.legs,boots:ICON.boots,charm:ICON.charm,ring:ICON.charm,relic:ICON.charm};
let combA=null,combB=null;
const ICON_PNG=new Set([]); // ids with a PNG in assets/ui/icons/ — add an id here when its file is dropped in
function icoBox(id,emoji,cls,size){return `<div class="sr-ico ${cls||''}" ${size?`style="width:${size}px;height:${size}px"`:''}>${ICON_PNG.has(id)?`<img src="assets/ui/icons/${id}.png" alt="" onload="this.nextElementSibling.style.display='none'" onerror="this.remove()">`:''}<span>${emoji}</span></div>`;}
const STATN={dmg:['Damage','%'],hp:['Max HP',''],armor:['Armor',''],speed:['Move speed','%'],haste:['Attack speed','%'],crit:['Crit chance','%'],xp:['XP gain','%'],magnet:['Pickup range','%'],regen:['HP/s',''],luck:['Loot luck','%']};
function statMap(it){const m={};if(!it)return m;for(const a of [it.base].concat(it.affixes))m[a.k]=(m[a.k]||0)+a.v;return m;}
function fmtStat(k,v){const n=STATN[k];return (v>0?'+':'')+(Math.round(v*10)/10)+n[1]+' '+n[0];}
const NPC_AT={relics:'n_smith',heroes:'n_inn',armory:'n_guard',forge:'n_smith',scout:'n_scout',party:'n_miner',campaign:'n_scout',town:'n_smith',squad:'n_guard'};
function station(style){
 const n=NPCS.find(x=>x.id===NPC_AT[tab]);if(!n)return '';
 return `<div class="sr-st" style="${style}"><div style="position:relative"><div class="sr-bubble" id="bubble"></div><img data-npc="${n.id}" src="assets/sp/${n.id}.webp" alt="${n.name}"></div><div class="pl"><b>${n.name}</b>${n.role.replace(/^.*— /,'')}</div></div>`;
}
function npcSay(id){
 const n=NPCS.find(x=>x.id===id);if(!n)return;const b=$('#bubble');if(!b)return;
 b.innerHTML=`<b>${n.name}</b><br>“${pick(n.lines)}”`;b.style.display='block';
 clearTimeout(bubbleT);bubbleT=setTimeout(()=>{b.style.display='none';},6500);
}
function partySlots(){
 if(Net.room){const ms=Party.members();return ms.length?ms:[{me:true,pr:{hr:save.hero,n:Party.name(),gs:gearScore()}}];}
 return [{me:true,pr:{hr:save.hero,n:Party.name(),gs:gearScore()}}];
}
/* ---------- navigation: five sections, each with its own pages ---------- */
const NAV=[
 {id:'heroes',n:'Heroes',i:'⚔️',subs:[['heroes','Champions'],['armory','Gear Codex'],['relics','Shard Forge']]},
 {id:'squad',n:'Squad',i:'🛡️',subs:[['squad','Squad']]},
 {id:'campaign',n:'Campaign',i:'🗺️',subs:[['campaign','War Map'],['scout','Route Scout']]},
 {id:'town',n:'Town',i:'🏰',subs:[['town','Buildings'],['research','Research'],['forge','Forge'],['archive','Archives'],['library','Library']]},
 {id:'party',n:'Party',i:'👥',subs:[['party','Party']]}];
const navOf=t=>NAV.find(g=>g.subs.some(s=>s[0]===t))||NAV[0];
const lastSub={};
/* painted portrait for a squad class (front idle frame), or null when the class still uses the rig */
/* painted portrait for a squad class: its front idle frame, cut straight from the class's sheet with CSS (no canvas copy) */
const UTH_BOX={'sr-uth':[38,46],'sr-uth lg':[46,58],'sr-uth sm':[30,36],'sr-bth':[26,34]};
function uPic(k,cls,bust){cls=cls||'sr-uth';const F=typeof UFRAMES!=='undefined'&&UFRAMES[k];if(bust&&F&&F.port)return `<img class="bust" src="${F.port}" alt="">`;if(F&&F.want&&!F.asked){F.asked=1;F.want(true);}const sh=F&&IMG['a:sheet:'+F.pre],R=F&&FATLAS[F.pre];
 if(sh&&sh.ok&&R){const [x,y,w,h]=R[F.idle.f],[BW,BH]=UTH_BOX[cls]||[38,46],sc=Math.min(BW/w,BH/h);
  return `<span class="${cls} uth-s"><i style="width:${(w*sc).toFixed(1)}px;height:${(h*sc).toFixed(1)}px;background-image:url('${sh.src}');background-size:${(sh.naturalWidth*sc).toFixed(1)}px ${(sh.naturalHeight*sc).toFixed(1)}px;background-position:${(-x*sc).toFixed(1)}px ${(-y*sc).toFixed(1)}px"></i></span>`;}
 return `<span class="${cls} ph">${CLS[UCLS[k]||'inf'].i}</span>`;}
/* attention counts shown as badges */
function badges(){const b={};const c=ensureCamp(),tier=campTier();
 b.heroes=Object.keys(HEROES).filter(id=>!save.unlocked.includes(id)&&save.gold>=HEROES[id].cost).length;
 try{b.squad=Roster.list().reduce((n,s)=>n+(s.pend>0?1:0),0);}catch(_){b.squad=0;}
 b.town=Object.keys(BUILDINGS).filter(id=>{const l=c.bld[id]+1;return l<=5&&tier>=bldNeed(id,l)&&Ages.cur()>=Ages.bldAgeNeed(l)&&canPay(bldCost(id,l));}).length+(Ages.next()&&Ages.canTown()?1:0);
 b.research=Research.idle()?1:0;b.forge=FORGE.filter(f=>{const r=save.forge[f.id];return r<f.max&&save.gold>=forgeCost(f,r);}).length;
 return b;}
function renderNav(){const B=badges(),g=navOf(tab);lastSub[g.id]=tab;
 $('#tabs').innerHTML=NAV.map(G2=>{const n=G2.id==='town'?B.town+B.research:B[G2.id]||0;return `<button data-tab="${G2.id}" class="${G2===g?'on':''}"><span class="ic">${G2.i}</span>${G2.n}${n?`<span class="sr-badge">${n}</span>`:''}</button>`;}).join('');
 const sub=$('#subtabs');const has=g.subs.length>1;$('#hub').classList.toggle('has-sub',has);
 sub.innerHTML=has?g.subs.map(([id,nm])=>{const n=id==='town'?B.town:id==='research'?B.research:id==='library'?Object.keys(LORE).filter(k=>Codex.can(k)).length:0;return `<button data-sub="${id}" class="${id===tab?'on':''}">${nm}${n?`<em>${n}</em>`:''}</button>`;}).join(''):'';
 const c=ensureCamp();
 $('#goldv').innerHTML=`<span class="sr-res g" title="Gold">${ICON.coin}${save.gold.toLocaleString()}</span>${ECO_K.map(k=>`<span class="sr-res" title="${RES[k].name} (town stores)">${RES[k].icon}${c.eco[k]}</span>`).join('')}`;}
function renderBar(){const b=$('#srBar');if(b)b.innerHTML='';}
function goClick(){if(Net.room&&Party.members().length>1){if(Party.isHost())Party.hostStart();else{const h=Party.host();if(h&&h.pr.go){Party.lastGo=h.pr.go.id;Party.startRun(h.pr.go.seed,h.pr.go);}else toast('Waiting for the host to start…');}}else startRun();}

/* ---------- campaign: the painted war map ----------
   The whole screen is the painted campaign board (assets/w/camp_bg.webp, 1671×941). Live parts sit on top of it:
   the map canvas (section states tinted into the painted land), the side panel text, mission rows, DEPLOY,
   the header tabs and the commander cards along the bottom. The stage is scaled to fit the window. */
let selZone=null,selSec=null,cwHover=-1,cwPop=false,cwDiff=false;
/* the difficulty menu on the war map: switch this campaign's mode, or start a new campaign on any unlocked mode */
function diffPanel(){const c=ensureCamp(),cur=diffK(),lo=c.dlow||cur,ks=DIFF_K.filter(k=>k!=='nightmare'||nmOpen()),cl=save.clears||{};
 if(cwDiff&&cwDiff.nc){const D=DIFFS[cwDiff.nc];return `<div class="cw-diff"><h4>Start a new ${D.i} ${D.n} campaign?</h4><p>The war map, Town buildings, supplies and the Hollow Tide start again from Beaconward Fields. Your heroes, gold, gear, ability shards, crafted abilities and Heartforged armour carry over.</p><div class="dfa"><button class="sr-btn gld" data-dfgo="${cwDiff.nc}">Start the campaign</button><button class="sr-btn" data-cwdiff="1">Back</button></div></div>`;}
 const row=k=>{const D=DIFFS[k],on=k===cur;return `<div class="dfr ${on?'on':''} ${k==='nightmare'?'nm':''}" style="--dc:${D.col}"><div class="dfn"><b>${D.i} ${D.n}</b>${on?'<em>Current</em>':''}${cl[k]?`<em class="cl">👑 ×${cl[k]}</em>`:''}</div><p>${D.d}</p><div class="dfa">${on?'':`<button class="sr-btn" data-dfset="${k}">Switch to ${D.n}</button>`}<button class="sr-btn" data-dfnew="${k}">New campaign</button></div></div>`;};
 return `<div class="cw-diff"><button class="sr-btn dfx" data-cwdiff="1" title="Close">✕</button><h4>Difficulty <small>· this campaign counts as a <b style="color:${DIFFS[lo].col}">${DIFFS[lo].n}</b> clear</small></h4>${ks.map(row).join('')}<p class="dfnote">You can switch modes at any time. A beaten campaign counts at the lowest mode it was played on${nmOpen()?'.':', so play all of it on Hard to earn that clear.'}</p></div>`;}
const ZICON=['🌾','🕯️','🌳','🔥','🏛️'];
const CW={id:null,pl:null,px:null,Ds:null,Dz:null,cv:null,key:'',raf:0,last:0};
const CW_SPR={"sel":[0,0,377,76],"flagB":[0,78,31,60],"flagR":[33,78,28,60],"flagG":[63,78,28,60],"squad":[93,78,41,38],"badge":[136,78,24,34],"ic0":[162,78,64,46],"ic1":[228,78,64,48],"ic2":[294,78,64,51],"ic3":[0,140,64,49],"fill":[66,140,227,18]};
const CW_ROWS=[[405,51],[466,50],[525,53],[587,51]],CW_MS=['exped','horde','snd','td'];
const CW_MD={exped:'Advance and capture the target section.',horde:'Repel a great host · secures contested land.',snd:'Hunt key assets · halts the counter-attack.',td:'Hold against waves · secures contested land.'};
const CW_PLQ=[[268,556],[768,323],[286,187],[720,140],[1106,152]];
loadImg('cw:bg','assets/w/camp_bg.webp',()=>cwKick());loadImg('cw:ids','assets/w/camp_ids.png',()=>cwKick());loadImg('cw:spr','assets/w/camp_spr.webp',()=>cwKick());
function cwKick(){CW.key='';const e=document.getElementById('cmap');if(e&&e.isConnected)drawCampMap(e);}
/* one-time pass: painted pixels, section ids, plaque mask and distances to section / zone borders */
function cwPrep(){if(CW.id)return true;if(CW.fail)return false;const B=IMG['cw:bg'],I=IMG['cw:ids'];if(!B||!B.ok||!I||!I.ok)return false;try{return cwPrep2(B,I);}catch(e){CW.fail=true;return false;}}
function cwPrep2(B,I){
 const W=MAPW,H=MAPH,N=W*H,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});
 x.drawImage(B,12,64,W,H,0,0,W,H);const px=x.getImageData(0,0,W,H).data;x.clearRect(0,0,W,H);x.drawImage(I,0,0);const d=x.getImageData(0,0,W,H).data;
 const id=new Int8Array(N),pl=new Uint8Array(N),ln=new Float32Array(N);for(let k=0;k<N;k++){id[k]=Math.round(d[k*4]/9)-1;pl[k]=d[k*4+1]>127?1:0;ln[k]=d[k*4+2]/255;}
 // soft halo around the painted border lines (two box-blur passes)
 const box=(S,R)=>{const T=new Float32Array(N),O=new Float32Array(N);for(let j=0;j<H;j++){let a=0;const o=j*W;for(let i=-R;i<W;i++){if(i+R<W)a+=S[o+i+R];if(i-R-1>=0)a-=S[o+i-R-1];if(i>=0)T[o+i]=a/(2*R+1);}}
  for(let i=0;i<W;i++){let a=0;for(let j=-R;j<H;j++){if(j+R<H)a+=T[(j+R)*W+i];if(j-R-1>=0)a-=T[(j-R-1)*W+i];if(j>=0)O[j*W+i]=a/(2*R+1);}}return O;};
 let gl=box(box(ln,3),3);for(let k=0;k<N;k++)gl[k]=Math.min(1,gl[k]*2.6);CW.ln=ln;CW.gl=gl;
 const dist=(same)=>{const D=new Uint8Array(N).fill(9);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,v=id[k];if(v<0)continue;if((i>0&&!same(v,id[k-1]))||(i<W-1&&!same(v,id[k+1]))||(j>0&&!same(v,id[k-W]))||(j<H-1&&!same(v,id[k+W])))D[k]=0;}
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let m=D[k];if(i>0&&D[k-1]+1<m)m=D[k-1]+1;if(j>0&&D[k-W]+1<m)m=D[k-W]+1;D[k]=m;}
  for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;let m=D[k];if(i<W-1&&D[k+1]+1<m)m=D[k+1]+1;if(j<H-1&&D[k+W]+1<m)m=D[k+W]+1;D[k]=m;}return D;};
 CW.Dz=dist((a,b)=>b>=0&&SGZ[a]===SGZ[b]);CW.id=id;CW.pl=pl;CW.px=px;return true;}
/* state pass: the painted land tinted by who holds each section (Sentinel teal, Hollow red, contested gold, locked fog) */
function cwBase(){const c=Sect.st(),key=JSON.stringify([c.sec,c.unl,selZone,selSec,cwHover]);if(CW.cv&&CW.key===key)return CW.cv;
 const W=MAPW,H=MAPH,cv=CW.cv||document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H),D=im.data,{id,pl,px,ln,gl,Dz}=CW;
 const ST=new Int8Array(SEC_TOT),SD=new Float32Array(SEC_TOT);for(let g=0;g<SEC_TOT;g++){ST[g]=SGZ[g]>=c.unl?3:c.sec[SGZ[g]][SGI[g]];SD[g]=secDist(SGZ[g],SGI[g]);}
 const sel=Sect.gid(selZone,selSec),SC=[[240,78,62],[255,206,92],[96,226,236]],SL=SC.map(C=>C.map(q=>q*.55+255*.45));
 for(let k=0,N=W*H;k<N;k++){const o=k*4,v=id[k];let r=px[o],g=px[o+1],b=px[o+2];
  if(v>=0&&!pl[k]){const s=ST[v],z=SGZ[v],la=ln[k],ga=gl[k];
   if(s===3){const l=(r+g+b)/3;r=(r*.3+l*.7)*.42+6;g=(g*.3+l*.7)*.42+8;b=(b*.3+l*.7)*.42+15;}
   else{if(s===0){const dd=SD[v];r=r*(.84-.12*dd)+6+46*dd;g*=.8-.38*dd;b*=.8-.34*dd;}else if(s===1){const i=k%W,j=(k/W)|0;if(((i+j)>>2)%4===0){r=r*.7+77;g=g*.7+60;b=b*.7+22;}}else{r*=1.05;g*=1.07;b*=1.07;}
    const on=v===sel,zs=z===selZone&&Dz[k]<8,C=on?[255,246,214]:zs?[255,212,100]:SC[s],L=on?[255,252,240]:zs?[255,226,140]:SL[s];
    if(v===cwHover&&!on){r*=1.1;g*=1.1;b*=1.1;}else if(on){r=r*1.12+8;g=g*1.12+8;b=b*1.12+6;}
    if(ga>0){const a=ga*(on||zs?.75:.5)*(1-la);r+=(C[0]-r)*a;g+=(C[1]-g)*a;b+=(C[2]-b)*a;}
    if(la>0){const a=la*.9;r+=(L[0]-r)*a;g+=(L[1]-g)*a;b+=(L[2]-b)*a;}}}
  D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=255;}
 x.putImageData(im,0,0);CW.key=key;CW.cv=cv;return cv;}
function cwSpr(x,n,dx,dy,s){const S=IMG['cw:spr'];if(!S||!S.ok)return;const r=CW_SPR[n];s=s||1;x.drawImage(S,r[0],r[1],r[2],r[3],dx,dy,r[2]*s,r[3]*s);}
function drawCampMap(cv){const x=cv.getContext('2d');if(!cwPrep()){const B=IMG['cw:bg'];x.clearRect(0,0,cv.width,cv.height);if(CW.fail&&B&&B.ok){cwMarks(x,Sect.st(),performance.now()/1000);}return;}
 const c=Sect.st(),t=performance.now()/1000;x.drawImage(cwBase(),0,0);cwMarks(x,c,t);}
function cwMarks(x,c,t){
 for(let g=0;g<SEC_TOT;g++){const z=SGZ[g],i=SGI[g];if(z>=c.unl)continue;const [px,py]=CMETA.pts[g],st=c.sec[z][i],sel=z===selZone&&i===selSec,tg=Sect.canTarget(z,i),cap=isCap(z,i);
  x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(px+1,py+14,9,3,0,0,TAU);x.fill();
  if(tg&&st!==2){x.save();x.globalAlpha=.45+.35*Math.sin(t*3.2+g);x.strokeStyle=st===1?'#ffd98a':'#ff9a70';x.lineWidth=2;x.beginPath();x.ellipse(px+1,py+14,17,6,0,0,TAU);x.stroke();x.restore();}
  cwSpr(x,st===2?'flagB':st===1?'flagG':'flagR',px-5,py-44,.95);
  if(cap){x.save();x.font='bold 15px Georgia,serif';x.textAlign='center';x.fillStyle='#ffd98a';x.strokeStyle='#1a1208';x.lineWidth=3;x.strokeText('♛',px+9,py-46);x.fillText('♛',px+9,py-46);x.restore();}
  if(st===1){x.save();x.fillStyle='#1a1208';x.strokeStyle='#ffd98a';x.lineWidth=1.6;x.beginPath();x.arc(px+26,py-32,10,0,TAU);x.fill();x.stroke();x.fillStyle='#ffd98a';x.font='bold 12px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText(c.secT[z][i],px+26,py-31);x.restore();}
  if(sel){x.save();x.strokeStyle='rgba(255,246,214,.95)';x.lineWidth=2.4;x.setLineDash([6,5]);x.lineDashOffset=-t*12;x.beginPath();x.ellipse(px+1,py+14,27,10,0,0,TAU);x.stroke();x.restore();if(tg)cwSpr(x,'squad',px+16,py-30,.8);}}
 // lock / liberated seals on the painted zone plaques
 for(let z=0;z<5;z++){const lock=z>=c.unl,lib=c.lib[z];if(!lock&&!lib)continue;const [qx,qy]=CW_PLQ[z];x.save();x.fillStyle=lock?'#151a22':'#132a1c';x.strokeStyle=lock?'#8a8f98':'#8fe0a8';x.lineWidth=2;x.beginPath();x.arc(qx,qy-34,13,0,TAU);x.fill();x.stroke();x.font='14px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=lock?'#cfd4dc':'#8fe0a8';x.fillText(lock?'🔒':'✔',qx,qy-33);x.restore();}}
function cwLoop(){const cv=document.getElementById('cmap');if(!cv||!cv.isConnected||tab!=='campaign'||document.hidden){CW.raf=0;return;}const n=performance.now();if(n-CW.last>60){CW.last=n;drawCampMap(cv);}CW.raf=requestAnimationFrame(cwLoop);}
function cwFit(){const s=document.getElementById('cwStage');if(!s)return;const k=Math.min(innerWidth/1671,innerHeight/941);s.style.transform=`translate(-50%,-50%) scale(${k})`;s.dataset.k=k;}
addEventListener('resize',cwFit);
function cwHeroes(){const ms=partySlots();
 if(Net.room&&ms.length>1)return ms.slice(0,3).map(m=>{const id=m.pr.hr in HEROES?m.pr.hr:'knight';return {id,n:m.pr.n||HEROES[id].name,sub:m.pr.rl==='st'?'⚑ Strategist':'⚔ Gear '+(m.pr.gs||0),on:!!m.me};});
 const lv=id=>(typeof Champ!=='undefined'?Champ.get(id).lv:1),un=save.unlocked.filter(id=>HEROES[id]);
 const L=[save.hero,...un.filter(id=>id!==save.hero).sort((a,b)=>lv(b)-lv(a))].filter(id=>HEROES[id]).slice(0,3);
 return L.map(id=>({id,n:HEROES[id].name,sub:`⚔ Lv ${lv(id)}`,on:id===save.hero,pick:1}));}
function viewCampaign(){const c=Sect.st(),tier=campTier();if(selZone===null){selZone=c.zone;selSec=Sect.target();}if(selSec==null||selSec<0||selSec>=ZN[selZone])selSec=0;
 const z=selZone,i=selSec,open=z<c.unl,st=c.sec[z][i],tg=Sect.canTarget(z,i),cap=isCap(z,i),held=c.sec[z].filter(v=>v===2).length;
 const pill=!open?'<b class="lk">🔒 Locked</b>':st===2?'<b class="ok">✦ Held by the Sentinels</b>':st===1?`<b class="ct">⚔ Contested · falls in ${c.secT[z][i]}</b>`:`<b class="en">☠ Hollow-held${tg?'':' · out of reach'}</b>`;
 const name=ZONES[z].name.toUpperCase(),fs=31;
 const gain=Math.round(100/ZN[z]);
 const reward=!open?`🔒 Liberate ${esc(ZONES[z-1].name)}`:tg?`+${gain}% War Effort <small>· ${Sect.ben(z,i)}</small>`:st===2?'<small>Held — pick a red or gold section</small>':'<small>Capture a neighbouring section first</small>';
 const dep=open&&tg,dl=dep?'DEPLOY':!open?'LOCKED':st===2?'SECTION HELD':'OUT OF REACH';
 const agg={};for(let zz=0;zz<5;zz++)for(let k=0;k<ZN[zz];k++)if(c.sec[zz][k]===2){const q=Sect.key(zz,k);agg[q]=(agg[q]||0)+Sect.val(zz,k);}
 const chips=Object.keys(agg).map(k=>`<span>${SEC_BEN[k].i} <b>${SEC_BEN[k].n}</b> ${SEC_BEN[k].d(Math.round(agg[k]*100)/100)}</span>`).join('');
  return ` <canvas id="cmap" width="${MAPW}" height="${MAPH}"></canvas>
 <div class="cw-tip" id="cwTip"></div>
 ${cwPop?`<div class="cw-pop"><h4>Realm Tier ${TIERN[tier-1]} <small>· ${c.wins||0} victories · ${Ages.name()}</small></h4>${chips||'<p>Capture sections to earn their benefits.</p>'}</div>`:''}
 ${(()=>{const tm=tideMul(),sel=trialsSel(),h=heatOf(sel);const D=DF();return `<div class="cw-trials"><button class="dfb" data-cwdiff="1" style="--dc:${D.col}" title="Difficulty — switch mode or start a new campaign">${D.i}<span>${D.n}</span></button><b>Hollow Trials</b>${TRIAL_K.map(k=>{const T=TRIALS[k];return `<button class="${sel.includes(k)?'on':''}" data-trial="${k}" title="${T.n} (heat ${T.heat}) — ${T.d}. Reward: ${T.r}.">${T.i}<span>${T.n}</span><i>${T.heat}</i></button>`;}).join('')}<span class="ht ${h>=HEAT_MAX?'max':''}" title="Shard chance on a win ${Math.round(shardChance(h)*100)}%${h>=HEAT_MAX?' (two rolls)':''} · ${h>=D.greater?'Greater':'Lesser'} shards${h>=HEAT_MAX?' · Heartforged armour '+Math.round(D.armor*100)+'%':''}">Heat ${h}/${HEAT_MAX} · ${h>=D.greater?'💎':'🔹'} ${Math.round(shardChance(h)*100)}%${h>=HEAT_MAX?' ×2 · 🛡️ '+Math.round(D.armor*100)+'%':''}</span>${tm>1.005?`<span class="tide" title="Every lost mission feeds the Hollow (+${Math.round(D.tstep*100)}%, up to ×${D.tcap}). Liberating a zone drives it back.">🌊 Tide ×${tm.toFixed(2)}</span>`:''}</div>`;})()}
 ${cwDiff?diffPanel():''}
 <div class="cw-panel"></div>
 <div class="cw-title" style="font-size:${fs}px">${esc(name)}</div>
 <div class="cw-pic" style="background-position:0 -${z*129}px"><div class="cw-rib">${pill}<span>${Sect.ben(z,i)}${cap?' <small>capital ×2</small>':''}</span></div></div>
 <div class="cw-sn" title="${i===0?'Landing section':cap?'Capital — double benefit':''}">${esc(Sect.name(z,i))}</div>
 <div class="cw-pips">${c.sec[z].map((v,k)=>`<i class="${open?['en','ct','ok'][v]:'lk'} ${k===i?'sel':''} ${isCap(z,k)?'cap':''}" data-sec="${z}:${k}" title="${esc(Sect.name(z,k))}"></i>`).join('')}</div>
 <div class="cw-bar"><i style="width:${c.prog[z]}%"></i></div><div class="cw-pct">${c.prog[z]}%</div>
 ${CW_MS.map((k,r)=>{const M=MISSIONS[k],on=c.mission===k,[top,h]=CW_ROWS[r],ic=CW_SPR['ic'+r];return `<button class="cw-ms ${on?'on':''}" data-mission="${k}" style="top:${top}px;height:${h}px"><i class="ic" style="width:${ic[2]}px;height:${ic[3]}px;background-position:-${ic[0]}px -${ic[1]}px;top:${Math.round((h-ic[3])/2)}px"></i><b>${M.name}</b><em>${CW_MD[k]}</em></button>`;}).join('')}
 <div class="cw-rw">${reward}</div>
 <button class="cw-dep ${dep?'':'off'}" data-deploy="1" ${dep?'':'disabled'}><span>${dl}</span></button>
 `;}
/* ---------- the painted board every hub page sits in (header plate, tab bar, frame, bottom bar) ---------- */
const BD_SPR={"tabon":[0,0,208,49],"btn":[0,51,356,84],"i_heroes":[358,51,32,32],"i_squad":[0,137,36,32],"i_campaign":[38,137,38,36],"i_town":[78,137,36,32]};
const HUB_TABS=[['heroes','Heroes','i_heroes'],['squad','Squad','i_squad'],['campaign','Campaign','i_campaign'],['town','Town','i_town'],['party','Party',null]];
const PARTY_SVG='<svg viewBox="0 0 34 32" width="34" height="30"><g fill="#d6c9a8"><circle cx="10" cy="9" r="4.2"/><circle cx="24" cy="9" r="4.2"/><circle cx="17" cy="12" r="4.6"/><path d="M2 27c0-5.5 3.4-9.5 8-9.5 2 0 3.6.6 5 1.8-2.6 2-4 4.6-4.4 7.7z"/><path d="M32 27c0-5.5-3.4-9.5-8-9.5-2 0-3.6.6-5 1.8 2.6 2 4 4.6 4.4 7.7z"/><path d="M8 29c0-6 4-10.5 9-10.5s9 4.5 9 10.5z"/></g></svg>';
function bdIcon(n){if(!n)return `<i class="bd-ic">${PARTY_SVG}</i>`;const r=BD_SPR[n];return `<i class="bd-ic" style="width:${r[2]}px;height:${r[3]}px;background-position:-${r[0]}px -${r[1]}px"></i>`;}
function hubHead(){const g=navOf(tab),B=badges(),camp=tab==='campaign';
 return `<div class="cw-title0"><span class="pfx">SENTINEL — </span>${g.n.toUpperCase()}</div><div class="cw-tabbox"></div>
 ${HUB_TABS.map(([id,nm,ic],k)=>{const on=g.id===id,b=id==='town'?(B.town||0)+(B.research||0):B[id]||0;return `<button class="cw-tab ${on?'on':''}" ${on&&tab===g.subs[0][0]?'':`data-cwtab="${id}"`} style="left:${802+k*160}px">${bdIcon(ic)}<span>${nm}</span>${b?`<em>${b}</em>`:''}</button>`;}).join('')}
 <div class="cw-tools">${camp?'<button data-cwsub="scout" title="Route Scout">🔭</button>'+`<button data-cwpop="1" class="${cwPop?'on':''}" title="Realm benefits">✦</button>`:''}${matchMedia('(pointer:coarse)').matches&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)&&!document.fullscreenElement?'<button data-cwfs="1" title="Full screen">⛶</button>':''}<button data-cwtool="musSkip" title="Skip track${typeof Music!=='undefined'&&Music.name()?' · now playing: '+Music.name():''}">⏭</button><button data-cwtool="tutBtn" title="Training &amp; tour">🎓</button><button data-cwtool="gdBtn" title="Controls &amp; guide">❔</button><button data-cwtool="cfg" title="Settings">⚙</button>${typeof Admin!=='undefined'&&Admin.ok?'<button data-cwtool="admBtn" title="Admin">👑</button>':''}</div>`;}
function hubSub(){const g=navOf(tab),B=badges(),c=ensureCamp();
 const res=`<span title="Gold">${ICON.coin}${save.gold.toLocaleString()}</span>`+ECO_K.map(k=>`<span title="${RES[k].name} (town stores)">${RES[k].icon}${c.eco[k]}</span>`).join('');
 return `<div class="bd-sub">${g.subs.length>1?g.subs.map(([id,nm])=>{const n=id==='town'?B.town:id==='research'?B.research:id==='library'?Object.keys(LORE).filter(k=>Codex.can(k)).length:0;return `<button class="${id===tab?'on':''}" ${id===tab?'':`data-cwsub="${id}"`}>${nm}${n?`<em>${n}</em>`:''}</button>`;}).join(''):`<span class="bd-st">${g.n}</span>`}</div><div class="bd-res">${res}</div>`;}
function hubFoot(){const camp=tab==='campaign',hs=cwHeroes().filter(h=>h.on).slice(0,1),c=ensureCamp(),M=MISSIONS[c.mission];
 const card=(k)=>{const h=hs[k],[cx,cy]=[[123,882],[330,883],[534,882]][k];if(!h)return `<button class="cw-hc empty" data-cwtab="heroes" style="left:${cx-40}px;top:${cy-40}px" title="Recruit more champions"><span class="pt"></span><span class="tx"><b>Open slot</b><i>Recruit in Heroes</i></span></button>`;
  return `<button class="cw-hc ${h.on?'on':''}" data-cwtab="heroes" style="left:${cx-40}px;top:${cy-40}px" title="${esc(h.n)} — change champion in Heroes"><img class="pt" src="${portraitUrl(h.id)}" alt=""><img class="bd" src="assets/w/camp_spr.webp" alt="" style="object-position:-136px -78px"><span class="tx"><b>${esc(h.n)}</b><i>${h.sub}</i></span></button>`;};
 let sq=0,sqm=SQUAD_MAX;try{sq=Roster.deployed().length;sqm=Roster.size()||SQUAD_MAX;}catch(_){}
 const ms=partySlots(),t=Sect.target(),go=Net.room&&ms.length>1&&!Party.isHost()?'JOIN':'ENTER THE HOLLOW';
 /* the squad marching with the selected champion: deployed soldiers, then open slots */
 let sqS='';try{const dep=Roster.deployed(),n=Roster.size();
  const chip=x=>`<button class="cw-sqc" data-cwtab="squad" title="${esc(x.name)} — ${RANKS[x.rank]} ${UNITS[x.kind].name}${x.wound?' (wounded)':''}"><span class="rg">${uPic(x.kind,'sr-uth sm',1)}</span><b>${esc(x.name.split(' ')[0])}</b></button>`;
  const open=`<button class="cw-sqc op" data-cwtab="squad" title="Open squad slot — deploy or recruit in Squad"><span class="rg">＋</span><b>Open</b></button>`;
  sqS=`<div class="cw-sq"><div class="lb"><small>SQUAD</small><b>${dep.length} / ${n}</b></div>${n?dep.map(chip).join('')+Array(Math.max(0,n-dep.length)).fill(open).join(''):'<button class="cw-sqc none" data-cwtab="town" title="The Barracks trains your squad"><em>Raise a Barracks in Town to field a squad</em></button>'}</div>`;}catch(_){}
 return `<div class="cw-barbox"></div>${card(0)}${sqS}
 <div class="cw-num" style="left:858px" title="Gold">${save.gold.toLocaleString()}</div>
 <div class="cw-num" style="left:1080px" title="Squad deployed / squad size">${sq} / ${sqm}</div>
 ${camp?'':`<button class="bd-dest" data-cwtab="campaign" title="Change destination"><small>DESTINATION</small><b>${esc(ZONES[c.zone].name)}</b><i>${M.name} · ${t>=0?esc(Sect.name(c.zone,t)):'zone held'}${save.role==='strat'?' · Strategist':''}</i></button>
 <button id="go" class="bd-go" title="Falling in the Hollow loses carried loot · the first recall window opens at 5:00"><span>${go}</span></button>`}`;}
function hubStage(inner){const camp=tab==='campaign';
 return `<div class="cw-wrap"><div class="cw-stage ${camp?'camp':'board'}" id="cwStage"><img class="cw-bg" src="assets/w/${camp?'camp_bg':'board_bg'}.webp" alt="" draggable="false">${hubHead()}${camp?inner:`${hubSub()}<div class="bd-body">${inner}</div>`}${hubFoot()}<img class="cw-over" src="assets/w/board_over.webp" alt="" draggable="false"></div></div>`;}
/* ---------- Shard Forge: fuse ability shards, equip crafted abilities, wear Heartforged armour ---------- */
let rlP=[];
function rlClick(a,v){const r=Shards.st();
 if(a==='pick'){const [k,g]=v.split(':');if(rlP.length<Shards.MAXPICK)rlP.push({k,g:g==='1'});}
 else if(a==='unpick'){rlP.splice(+v,1);}
 else if(a==='clear'){rlP=[];}
 else if(a==='fuse'){const res=Shards.fuse(rlP);if(res){if(res.known)toast('You already know that ability at this quality');else if(res.poor)toast(`Fusing needs ${res.cost} gold`);else{toast(`${WEAPONS[res.id].icon} ${WEAPONS[res.id].name} ${res.up?'upgraded to Greater':'forged'}${res.q==='l'?' (Lesser)':''}!`);rlP=[];}}}
 else if(a==='eq'){const i=r.eq.indexOf(v);if(i>=0)r.eq.splice(i,1);else{if(r.eq.length>=Shards.slots())r.eq.shift();r.eq.push(v);}writeSave();}
 else if(a==='wear'){const i=r.stash.findIndex(x=>x.id==+v);if(i>=0){const it=r.stash.splice(i,1)[0];if(r.arm[it.slot])r.stash.push(r.arm[it.slot]);r.arm[it.slot]=it;writeSave();}}
 else if(a==='off'){const it=r.arm[v];if(it){r.stash.push(it);r.arm[v]=null;writeSave();}}
 else if(a==='salv'){const i=r.stash.findIndex(x=>x.id==+v);if(i>=0){const it=r.stash.splice(i,1)[0];save.gold+=150+80*it.z;writeSave();toast(`Salvaged for ${150+80*it.z} gold`);}}
 renderHub();}
function hfLine(it){const F=AFFIX[it.fx]||{},fx=it.fx==='regen'?`+${(1.5*it.fp).toFixed(1)} HP/s`:(EFX[it.fx]?`${EFX[it.fx].icon} ${EFX[it.fx].n} ${it.fp}`:it.fx);return `+${it.armor} armour · +${it.hp} HP · ${fx}`;}
function viewRelics(){const r=Shards.st(),slots=Shards.slots();
 const used=(k,g)=>rlP.filter(o=>o.k===k&&o.g===g).length;
 const shardCard=k=>{const S=SHARDS[k],[l,g]=r.sh[k],ul=used(k,false),ug=used(k,true);return `<div class="rf-sh" style="--sc:${S.col}"><div class="ic">${S.i}</div><b>${S.n}</b>
  <button class="rf-q ${ul?'on':''}" data-rl="pick" data-v="${k}:0" ${l-ul>0&&rlP.length<Shards.MAXPICK?'':'disabled'}>Lesser <em>${l-ul}</em></button>
  <button class="rf-q g ${ug?'on':''}" data-rl="pick" data-v="${k}:1" ${g-ug>0&&rlP.length<Shards.MAXPICK?'':'disabled'}>Greater <em>${g-ug}</em></button></div>`;};
 const chips=rlP.map((o,i)=>`<button class="rf-chip ${o.g?'g':''}" data-rl="unpick" data-v="${i}" title="Take this shard back out" style="--sc:${SHARDS[o.k].col}">${SHARDS[o.k].i} ${o.g?'Greater':'Lesser'} ${SHARDS[o.k].n} ✕</button>`).join('');
 let prev='<p class="rf-hint">Put 2 to 6 shards in the crucible. Two of one kind make a Pure fusion. Three to six must all be different kinds.</p>';
 if(rlP.length){const id=Shards.recipe(rlP),W=id&&WEAPONS[id];
  if(rlP.length<2)prev=`<p class="rf-hint">Add at least one more shard.</p>`;
  else if(!W)prev=`<p class="rf-hint" style="color:#e09a7a">${rlP.length>2?'Three or more shards must all be different kinds.':'No fusion takes these.'}</p>`;
  else{const [q,cost]=Shards.cost(rlP),have=r.ab[id],dis=have==='g'||(have==='l'&&q==='l'),tier=W.tier||'Pair';
   prev=`<div class="rf-prev"><div class="ic">${W.icon}</div><div><b>${W.name} <small>${tier} · ${q==='g'?'Greater':'Lesser'}</small></b><p>${W.desc}</p><p class="ls">${q==='g'?'Full version · levels to 6 in a run.':'Lesser version · 20% less damage and a little smaller, but it levels to 6 and unlocks the same upgrades. Greater shards make the full-strength ability.'}</p></div>
   <button class="sr-btn pri" data-rl="fuse" ${dis||save.gold<cost?'disabled':''}>${dis?'Known':`Fuse · ${cost}g`}</button></div>`;}}
 const crucible=`<div class="rf-cru"><small>Crucible ${rlP.length}/${Shards.MAXPICK}</small>${chips||'<i>empty</i>'}${rlP.length?'<button class="sr-btn" data-rl="clear">Clear</button>':''}</div>`;
 const GROUPS=[['Pairs',2,false],['Pure',2,true],['Triads',3],['Quartets',4],['Quintets',5],['Sunderheart',6]];
 const ent=Object.entries(RECIPE),grpOf=key=>{const ks=key.split('+');return ks.length===2?(ks[0]===ks[1]?'Pure':'Pairs'):GROUPS.find(g=>g[1]===ks.length)[0];};
 const card=([key,id])=>{const W=WEAPONS[id],q=r.ab[id],eq=r.eq.includes(id),ks=key.split('+'),ic=ks.map(k=>SHARDS[k].i).join('');
  return q?`<button class="rf-ab ${eq?'eq':''} ${q}" data-rl="eq" data-v="${id}" title="${esc(W.desc)}${q==='l'?' (Lesser)':''}"><span class="ic">${W.icon}</span><b>${W.name}</b><i>${q==='g'?'Greater':'Lesser'}${eq?' · equipped':''}</i></button>`
   :`<div class="rf-ab un" title="Fuse ${ks.map(k=>SHARDS[k].n).join(' + ')} to discover"><span class="ic sm">${ic}</span><b>Undiscovered</b><i>${ks.map(k=>SHARDS[k].n).join(' + ')}</i></div>`;};
 const rec=GROUPS.map(([g])=>{const L=ent.filter(([k])=>grpOf(k)===g);const nk=L.filter(([,id])=>r.ab[id]).length;return `<div class="rf-grp">${g} <small>${nk}/${L.length}</small></div>`+L.map(card).join('');}).join('');
 const nKnown=Object.keys(r.ab).filter(id=>WEAPONS[id]).length,nAll=Object.keys(RECIPE).length;
 const slot=s=>{const it=r.arm[s];return `<div class="rf-slot ${it?'on':''}"><small>${HF_N[s]}</small>${it?`<b>${it.name}</b><i>${hfLine(it)}</i><button class="sr-btn" data-rl="off" data-v="${s}">Remove</button>`:'<i>Empty</i>'}</div>`;};
 const stash=r.stash.map(it=>`<div class="rf-it"><div><b>${it.name}</b><small>${it.zn}</small><i>${hfLine(it)}</i></div><button class="sr-btn" data-rl="wear" data-v="${it.id}">Wear</button><button class="sr-btn" data-rl="salv" data-v="${it.id}" title="${150+80*it.z} gold">Salvage</button></div>`).join('');
 const heatRows=[0,3,5,8].map(h=>`<tr><td>Heat ${h}${h===HEAT_MAX?' (all four)':''}</td><td>${Math.round(shardChance(h)*100)}%${h>=HEAT_MAX?' ×2':''}</td><td>${h>=DF().greater?'Greater':'Lesser'}</td><td>${h>=HEAT_MAX?Math.round(DF().armor*100)+'%':'—'}</td></tr>`).join('');
 return `<div class="rf-wrap">
 <section class="sr-panel rf-col"><h2 class="sr-h">Ability shards<small>Won from Hollow Trials on the war map</small></h2><div class="rf-shs">${SHARD_K.map(shardCard).join('')}</div>${crucible}${prev}
  <table class="rf-tb"><tr><th>Trials</th><th>Shard on a win</th><th>Quality</th><th>Armour</th></tr>${heatRows}</table></section>
 <section class="sr-panel rf-col"><h2 class="sr-h">Fused abilities<small>${nKnown}/${nAll} discovered · ${r.eq.length}/${slots} equipped${slots<2?' · a second slot opens at Realm Tier III':''} · click to equip</small></h2><div class="rf-abs">${rec}</div></section>
 <section class="sr-panel rf-col"><h2 class="sr-h">Heartforged armour<small>Only from heat ${HEAT_MAX} victories — ${Math.round(DF().armor*100)}% of the time</small></h2><div class="rf-slots">${HF_SLOTS.map(slot).join('')}</div><div class="rf-stash">${stash||'<p class="rf-hint">No armour yet. Win a mission with all four Hollow Trials active.</p>'}</div></section></div>`;}
function cwAt(e){const r=e.target.getBoundingClientRect(),X=Math.floor((e.clientX-r.left)/r.width*MAPW),Y=Math.floor((e.clientY-r.top)/r.height*MAPH);if(!CW.id||X<0||Y<0||X>=MAPW||Y>=MAPH)return -1;return CW.id[Y*MAPW+X];}

/* ---------- town: buildings & ages ---------- */
function viewTown(){const c=ensureCamp(),tier=campTier();
 const card=id=>{const B=BUILDINGS[id],l=c.bld[id],nx=l+1,max=nx>5,cost=max?null:bldCost(id,nx),need=bldNeed(id,nx),an=Ages.bldAgeNeed(nx),aok=Ages.cur()>=an,can=!max&&tier>=need&&aok&&canPay(cost);
  const why=max?'':tier<need?`Needs Realm Tier ${TIERN[need-1]}`:!aok?`Needs the ${AGES[an].name}`:'';
  return `<div class="sr-bld ${can?'can':''}"><div class="bh"><span class="bi">${B.icon}</span><div><b>${B.name}</b><div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</div></div>${l?`<span class="lv">Lv ${l}</span>`:'<span class="lv" style="color:#7f8b98">Not built</span>'}</div><p>${B.desc}</p><div class="be">${esc(B.eff(l))}</div>
   <div style="margin-top:auto">${max?'<div class="be" style="color:#7fe0a0">✔ Fully built</div>':`<button class="sr-btn ${can?'gld':''}" style="width:100%" data-build="${id}" ${can?'':'disabled'}>${l?'Upgrade':'Build'} → Lv ${nx} · ${costTxt(cost)}</button>${why?`<div class="be" style="color:#e09a7a;margin-top:4px">${why}</div>`:''}`}</div></div>`;};
 const ageNow=Ages.cur(),nA=Ages.next(),ab=Ages.blocker();
 const ages=`<div class="sr-agel">${AGES.map((A,i)=>`<div class="sr-agn ${i<ageNow?'done':''} ${i===ageNow?'cur':''}" title="${esc(A.d)}"><span class="dot">${A.icon}</span><b>${A.name}</b><small>${esc(A.d)}</small></div>`).join('')}</div>`;
 return `<div class="sr-col">
 <section class="sr-panel" style="padding:14px 16px"><div class="sr-row"><h2 class="sr-h" style="text-align:left;margin:0">Ages of the Realm<small>${Ages.name()} · Realm Tier ${TIERN[tier-1]}</small></h2>
  <div style="margin-left:auto;text-align:right">${nA?`<button class="sr-btn ${Ages.canTown()?'gld':''}" data-age="1" ${Ages.canTown()?'':'disabled'}>Advance to the ${nA.name} · ${costTxt(nA.cost)}</button>${ab?`<div class="be" style="color:#e09a7a;font-size:13px;margin-top:3px">${ab}</div>`:''}`:'<span style="color:#7fe0a0">The realm stands in its final age.</span>'}</div></div>
  ${ages}<div class="sr-note">Each age: soldiers +12% HP &amp; damage · walls +15% HP · towers +10% damage · gathering +10% · +3 population. You can also advance mid-expedition from the Base tab.</div></section>
 <section class="sr-panel sr-scroll" style="padding:14px 16px;flex:0 1 auto"><h2 class="sr-h" style="text-align:left">Buildings<small>Built with the food, timber, iron and lore your expeditions bank</small></h2><div class="sr-blds">${Object.keys(BUILDINGS).map(card).join('')}</div></section></div>`;}
/* ---------- town: archives (blueprints, research, veterans) ---------- */
function viewArchive(){const c=ensureCamp();
 return `<div class="sr-two" style="grid-template-columns:1.2fr 1fr .8fr">
 <section class="sr-panel sr-scroll" style="padding:14px"><h2 class="sr-h">Blueprints<small>${c.bp.length}/${BP_ORDER.length} recovered from delves, camps, warlords and bosses</small></h2>
  <div class="sr-bps">${BP_ORDER.map(b=>{const B=BLUEPRINTS[b],k=c.bp.includes(b);return `<div class="sr-bp ${k?'on':''}"><b>${k?'📜':'❔'} ${k?B.name:'Unknown '+B.kind.toLowerCase()}</b><span>${k?B.kind+' — '+B.desc:'Not found yet'}</span></div>`;}).join('')}</div></section>
 <section class="sr-panel sr-scroll" style="padding:14px"><h2 class="sr-h">Field studies<small>${(c.tech||[]).length}/${TECH_K.length} — learned at a field Library during expeditions</small></h2>
  <div class="sr-bps" style="grid-template-columns:1fr">${TECH_K.map(t=>{const k=(c.tech||[]).includes(t),T=TECH[t];return `<div class="sr-bp ${k?'on':''}"><b>${T.icon} ${T.name}${k?' ✔':''}</b><span>${T.d}${Ages.techOK(t)?'':' · needs the '+AGES[TECH_AGE[t]].name}</span></div>`;}).join('')}</div></section>
 <section class="sr-panel sr-scroll" style="padding:14px"><h2 class="sr-h">Veterans<small>${c.vets.length}/4 rescued — they march with your squad</small></h2>
  <div style="display:flex;flex-direction:column;gap:6px">${c.vets.length?c.vets.map((v,i)=>`<div class="sr-bp on" style="flex-direction:row;align-items:center;gap:8px">${uPic(v,'sr-uth sm')}<div style="flex:1"><b>Veteran ${UNITS[v].name}</b><span>+35% HP and damage</span></div><a href="#" data-vet="${i}" style="color:#e89a8a;font-size:13px">dismiss</a></div>`).join(''):'<div class="sr-note">Break enemy camps to free prisoners. Heroes must extract to bring them home.</div>'}</div>
  <h2 class="sr-h" style="margin-top:16px">Sentinel Watchtowers<small>${Watch.owned()} reclaimed in the far zones</small></h2>
  <div class="sr-kv"><span>🗼 Tower bonus</span><b>+${Math.round((Watch.bonus()-1)*100)}%</b><span>💠 Arcanum Spire</span><b>${Watch.owned()>=1?'✔ unlocked':'1 tower'}</b><span>💚 Verdant Spire</span><b>${Watch.owned()>=3?'✔ unlocked':'3 towers'}</b></div>
  <div class="sr-note">Found from Hollowroot Wilds onward. A reclaimed tower stays yours in every later run of its zone.</div>
  <h2 class="sr-h" style="margin-top:16px">Stores<small>Banked from expeditions</small></h2>
  <div class="sr-kv">${ECO_K.map(k=>`<span>${RES[k].icon} ${RES[k].name}</span><b>${c.eco[k]}</b>`).join('')}${Object.keys(SPECIAL).map(k=>`<span>${SPECIAL[k].icon} ${SPECIAL[k].name}</span><b>${c.res[k]}</b>`).join('')}</div></section></div>`;}
/* ---------- heroes ---------- */
function viewHeroes(){
 if(!HEROES[selHero])selHero=save.hero;
 const h=HEROES[selHero],un=save.unlocked.includes(h.id),w=WEAPONS[h.weapon];
 const list=Object.keys(HEROES).filter(id=>heroFilter==='all'||(heroFilter==='avail'?save.unlocked.includes(id):!save.unlocked.includes(id)));
 const pas=h.passive.split(' — ');
 return `<div class="sr-heroes">
 <section class="sr-panel sr-roster"><h2 class="sr-h">Choose your hero<small>${save.unlocked.length}/${Object.keys(HEROES).length} recruited</small></h2>
  <div class="sr-chips">${[['all','All'],['avail','Recruited'],['lock','Locked']].map(([k,l])=>`<button class="sr-chip ${heroFilter===k?'on':''}" data-filter="${k}">${l}</button>`).join('')}</div>
  <div class="sr-rgrid">${list.map(id=>{const x=HEROES[id],u=save.unlocked.includes(id),lv=u&&typeof Champ!=='undefined'?Champ.get(id).lv:0;return `<div class="sr-hc ${id===selHero?'sel':''} ${u?'':'lock'}" data-hero="${id}"><img src="${portraitUrl(id)}" alt=""><div class="nm"><b>${esc(x.name)}</b><i>${esc(x.title)}</i></div>${id===save.hero?`<span class="tick">✔</span>`:(u?'':`<span class="lk">${save.gold>=x.cost?'<em class="sr-afford">'+x.cost+'g</em>':ICON.lock}</span>`)}${lv?`<span class="clv">Lv ${lv}</span>`:''}</div>`;}).join('')||'<p style="color:var(--sr-dim);text-align:center">No heroes here.</p>'}</div>
 </section>
 <section class="sr-stage"><div class="sr-arch"></div><div class="sr-rune"></div><img class="sr-hero ${un?'':'lock'}" src="${stageUrl(h.id)}" alt="${esc(h.name)}">${station('right:0;bottom:0')}</section>
 <section class="sr-panel sr-detail">
  <div class="sr-dn">${esc(h.name).toUpperCase()}</div><div class="sr-dt">${esc(h.title)}</div>
  <div class="sr-bl" style="border-top:none;padding-top:0;font-size:15px">${esc(h.blurb)}</div>
  <div class="sr-stats"><div><span>${ICON.heart} Health</span><b>${h.hp}</b></div><div><span>${ICON.speed} Speed</span><b>${h.speed}</b></div><div><span>${ICON.shield} Armor</span><b>${h.armor}</b></div></div>
  <div class="sr-ab">${icoBox('w_'+h.weapon,w.icon,'',48)}<div><h4>${esc(w.name)}</h4><p>${esc(w.desc)}</p></div></div>
  <div class="sr-ab">${icoBox('p_'+h.id,'✦','blue',48)}<div><h4>${esc(pas[0])}</h4><p>${esc(pas.slice(1).join(' — ')||'')}</p></div></div>
  ${typeof MELEE_W!=='undefined'&&MELEE_W.includes(h.weapon)?`<div class="sr-ab">${icoBox('melee','🛡️','blue',48)}<div><h4>Frontline fighter</h4><p>Takes 20% less damage with foes close by (up to 35% in a crowd), and close hits heal 5% of their damage.</p></div></div>`:''}
  <div style="margin:6px 0 10px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">${!un?`<button class="sr-btn gld" data-recruit="${h.id}" ${save.gold<h.cost?'disabled':''}>Recruit for ${h.cost}g</button><span class="sr-lockline">${ICON.lock} Locked</span>`:h.id===save.hero?`<span style="color:#7fe0a0">✔ Leading the next expedition</span>`:`<button class="sr-btn pri" data-pick="${h.id}">Choose ${esc(h.name)}</button>`}<span class="sr-note" style="margin:0">${(save.runs&&save.runs[h.id])||0} expeditions led</span></div>
  ${Champ.panel(h)}
 </section></div>`;
}
function itemRow(it){return `<div class="sr-dl"><span>${esc(it.name)}</span></div>`;}
function itemById(id){if(id==null)return null;if(String(id).startsWith('eq:'))return save.equipped[String(id).slice(3)];return save.stash.find(x=>x.id==id)||null;}
function fxLines(it){return setHtml(it,save.equipped)?_fx(it)+setHtml(it,save.equipped):_fx(it);}
function _fx(it){return (it.fxs||[]).map(f=>`<div style="color:${EFX[f.k].col};font-size:15px;margin:3px 0">${EFX[f.k].icon} ${EFX[f.k].d(f.p)}</div>`).join('')+[it.atk,it.atk2].filter(Boolean).map(a=>`<div style="color:#ffd9a0;font-size:15px;margin:3px 0">⚔ Grants ${WEAPONS[a.id].name} (Lv ${a.lvl})</div>`).join('');}
/* ---------- gear codex ---------- */
function viewArmory(){const known=Gear.gbp(),mig=save.gearMigNote;
 const famCard=f=>{const F=FAM[f],k2=known.includes(f),k3=known.includes(f+'+');return `<div class="sr-fam ${k2?'on':''}" style="--fc:${F.col}"><div class="bh"><span class="bi">${BRANCH[F.br].i}</span><div><b>${F.n}</b><small>${BRANCH[F.br].n} branch</small></div><span class="tiers"><i class="${k2?'on':''}" title="Tier II blueprint">II</i><i class="${k3?'on':''}" title="Exalted blueprint">III</i></span></div>
  <div class="at">${ATTR[F.a[0]].i} ${ATTR[F.a[0]].n} + ${ATTR[F.a[1]].i} ${ATTR[F.a[1]].n} · bonus ${AFFIX[F.x[0]]?AFFIX[F.x[0]].fmt('').replace('+',''):F.x[0]}</div><div class="st"><span>3 pieces</span>${F.d3}</div><div class="st"><span>5 pieces</span>${F.d5}</div></div>`;};
 const step=(n,i,t,d)=>`<div class="sr-step"><span class="n">${n}</span><span class="i">${i}</span><div><b>${t}</b><p>${d}</p></div></div>`;
 return `<div class="sr-col">
 <section class="sr-panel" style="padding:14px 16px">${mig?`<div style="color:#ffd98a;font-size:14px;margin-bottom:8px">${mig}</div>`:''}<div class="sr-steps">
  ${step(1,'💠','Pick a pendant','Choose 1 of 3 random pendants as a run starts. Pendants are the only gear with effects — burn, poison, even an extra skill.')}
  ${step(2,'⚒','Build the Blacksmith','The strategist raises a field Blacksmith and upgrades its branches with the materials the hero hauls back.')}
  ${step(3,'🛡️','Forge attribute gear','The hero spends run gold there. Gear lasts one run; unspent gold is banked, worn gear is salvaged for 30%.')}</div>
  <div class="sr-attrs">${ATTR_K.map(k=>`<div title="${esc(ATTR[k].d)}"><b style="color:${ATTR[k].col}">${ATTR[k].i} ${ATTR[k].n}</b><span>${ATTR[k].d}</span></div>`).join('')}</div></section>
 <section class="sr-panel sr-scroll" style="padding:14px 16px;flex:1"><h2 class="sr-h">Gear families<small>${known.length}/${FAM_K.length*2} blueprints known · found in delves, camps and on warlords — extract to keep them</small></h2><div class="sr-fams">${FAM_K.map(famCard).join('')}</div>
  <div class="sr-note">A hero's main attribute adds +1% damage per point. Each Town Smithy level allows one more Blacksmith upgrade per run; the Arcanum strengthens pendants and at level 3 offers a fourth.</div></section></div>`;}
/* ---------- forge ---------- */
const FORGE_GRP={vit:'Body',might:'Body',swift:'Body',fort:'Body',prec:'Body',magnet:'Fortune',scholar:'Fortune',greed:'Fortune',satchel:'Fortune',wisdom:'Magic',intel:'Magic',squadsz:'Command',squadgear:'Command',leader:'Command',engineer:'Command',logistics:'Command'};
function forgeBuyN(f,n){let k=0;while(k<n&&save.forge[f.id]<f.max){const c=forgeCost(f,save.forge[f.id]);if(save.gold<c)break;save.gold-=c;save.forge[f.id]++;k++;}if(k)writeSave();return k;}
function viewForge(){
 const embers=Array.from({length:14},(_,i)=>`<i style="left:${6+i*6.6}%;animation-delay:${(i*.37)%5}s;animation-duration:${4+(i%4)}s"></i>`).join('');
 const tot=FORGE.reduce((a,f)=>a+save.forge[f.id],0),mx=FORGE.reduce((a,f)=>a+f.max,0);
 const row=f=>{const r=save.forge[f.id],cost=forgeCost(f,r),maxed=r>=f.max,can=!maxed&&save.gold>=cost;let c5=0,g=0,rr=r;while(c5<5&&rr<f.max){g+=forgeCost(f,rr);rr++;c5++;}
  return `<div class="sr-frow ${can?'can':''}">${icoBox('f_'+f.id,f.icon,'',40)}<div class="fm"><div class="ft"><b>${f.name}</b><span>${r}/${f.max}</span></div><div class="fb"><i style="width:${r/f.max*100}%"></i></div><p>${f.desc}</p></div>
   <div class="fx">${maxed?'<span style="color:#7fe0a0">Max</span>':`<button class="sr-btn ${can?'gld':''}" data-buy="${f.id}" ${can?'':'disabled'}>${cost}g</button>${f.max-r>1&&!FORGE_DISC.has(f.id)?`<button class="sr-chip" data-buy5="${f.id}" ${save.gold>=forgeCost(f,r)?'':'disabled'} title="Buy up to 5 ranks (${g}g for all 5)">×5</button>`:''}`}</div></div>`;};
 const grp=['Body','Fortune','Magic','Command'],GI={Body:'💪',Fortune:'💰',Magic:'🔮',Command:'🚩'};
 return `<div class="sr-col">
  <section class="sr-panel sr-fhead"><div class="sr-embers">${embers}</div><div style="font-size:40px;filter:drop-shadow(0 0 12px #ff7a2a);color:#ffb070">${SV('<path d="M3 10h13a4 4 0 0 0 4-4H9M7 10v4h10v-4M9 14v4h6v-4M6 18h12"/>',52)}</div>
   <div style="position:relative;z-index:1;flex:1"><h2 class="sr-h" style="text-align:left;margin:0">The Forge<small>Permanent upgrades for every hero you own · ${tot}/${mx} ranks forged</small></h2></div><div class="fbig"><i style="width:${tot/mx*100}%"></i></div></section>
  <div class="sr-fcols sr-scroll">${grp.map(gn=>`<section class="sr-panel sr-fcol"><h3>${GI[gn]} ${gn}</h3>${FORGE.filter(f=>FORGE_GRP[f.id]===gn).map(row).join('')}</section>`).join('')}</div></div>`;
}
/* ---------- route scout ---------- */
const MAP_R=8400,mapCache={};
function drawMapCanvas(cv){
 const N=150,c=cv.getContext('2d');cv.width=N;cv.height=N;const key=save.seed;
 if(!mapCache[key]){const id=c.createImageData(N,N);const prev=WRLD;WRLD=realm().w;
  const col=BCOL.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i/N*2-1)*MAP_R,y=(j/N*2-1)*MAP_R,b=biomeAt(x,y),k=(j*N+i)*4,n=.9+.2*vnoise(x/90,y/90,7),cc=col[b];id.data[k]=cc[0]*n;id.data[k+1]=cc[1]*n;id.data[k+2]=cc[2]*n;id.data[k+3]=255;}
  WRLD=prev;for(const k in mapCache)delete mapCache[k];mapCache[key]=id;}
 c.putImageData(mapCache[key],0,0);
 // territory rings and mountain ridges
 const s=N/(2*MAP_R),cx=N/2;c.save();c.lineWidth=.6;c.strokeStyle='rgba(255,246,208,.18)';for(const r of T_RINGS){c.beginPath();c.arc(cx,cx,r*s,0,TAU);c.stroke();}
 c.lineWidth=2.4;c.strokeStyle='rgba(78,58,40,.85)';for(const r of MT_BOUND){c.beginPath();c.arc(cx,cx,r*s,0,TAU);c.stroke();}c.restore();
}
function viewScout(){
 const R=realm(),w=R.w,c=ensureCamp(),pct=(x,y)=>`left:${(x+MAP_R)/(2*MAP_R)*100}%;top:${(y+MAP_R)/(2*MAP_R)*100}%`;
 const dist=(x,y)=>Math.round(Math.hypot(x,y)/10)+'m '+R.dir(x,y);
 const marks=[{k:'st',e:'🏰',x:0,y:0,t:'Sentinel Rise landing',d:'Where the expedition sets foot in the wood. The Beacon\'s last light fades behind you.',m:'Start'}]
  .concat(w.entr.map((e,i)=>({k:'dg',e:'⛏',x:e.x,y:e.y,t:DUNGEONS[e.type].name,d:delveDesc(e.type,w),m:'Delve · '+dist(e.x,e.y),x2:'Tougher foes, richer chests and a boss at the end. Clear it for the operation.'})))
  .concat((w.watch||[]).map(q=>{const own=Watch.has(c.zone,q.i);return {k:own?'st':'cp',e:'🗼',x:q.x,y:q.y,t:'Sentinel Watchtower'+(own?' (reclaimed)':''),d:own?'Yours: it fights for you whenever you return to this zone.':'Held by a Hollow warband. Clear the guards and hold its ring to reclaim it.',m:'Watchtower · '+dist(q.x,q.y),x2:'Each tower reclaimed: +4% damage and HP for every tower at the base. 1 unlocks the Arcanum Spire, 3 the Verdant Spire.'};}))
  .concat(w.camps.map((cp,i)=>({k:'cp',e:'⚔',x:cp.x,y:cp.y,t:campName(cp.type,w),d:'A fortified camp led by '+campLeader(cp.type,w)+'. Break it for a chest and operation progress.',m:'Camp · '+dist(cp.x,cp.y)})));
 const sm=marks[selMark];
 const det=sm?`<div style="display:flex;gap:12px;align-items:center"><div class="sr-ico blue" style="width:54px;height:54px;font-size:26px">${sm.e}</div><div><div class="sr-dn" style="font-size:24px">${esc(sm.t)}</div><div class="sr-dt" style="margin:0;font-size:15px">${esc(sm.m)}</div></div></div><div class="sr-bl" style="margin-top:10px;font-size:15px">${esc(sm.d)}${sm.x2?`<br><br>${esc(sm.x2)}`:''}</div>`
  :`<div class="sr-note" style="font-size:15px">Select a marker on the map for details. The land rearranges itself every run — this is the route scouted for seed <b style="color:#ffe9b0">${save.seed.toString(36)}</b>.</div>`;
 return `<div class="sr-two" style="grid-template-columns:minmax(380px,1.35fr) minmax(320px,.9fr)">
 <section class="sr-panel" style="padding:12px;display:flex;flex-direction:column;min-height:0"><div class="sr-map" style="flex:1;min-height:0;aspect-ratio:1/1;max-height:100%;margin:0 auto;width:auto"><canvas id="mapc"></canvas><div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(10,8,4,.55));pointer-events:none"></div><div style="position:absolute;right:12px;top:8px;color:#fff6d0;font-size:18px;text-shadow:0 1px 4px #000">N ↑</div>${marks.map((m,i)=>`<button class="sr-mk ${m.k} ${selMark===i?'sel':''}" style="${pct(m.x,m.y)}" data-mark="${i}" title="${esc(m.t)}">${m.e}</button>`).join('')}</div></section>
 <section class="sr-panel sr-detail" style="display:flex;flex-direction:column;gap:10px"><h2 class="sr-h">${esc(ZONES[c.zone].name)}<small>Scouted route · ${esc(w.name)}</small></h2>
  <div class="sr-kv"><span>⛏ Delves</span><b>${w.entr.length}</b><span>⚔ Camps</span><b>${w.camps.length}</b><span>☠ Wakes at 7:00</span><b>${esc(ENEMIES[w.boss].name)}</b></div>
  ${det}
  <div><div class="sr-lab">Terrain</div><div style="display:flex;height:8px;border-radius:5px;overflow:hidden">${R.mix.map((m,i)=>`<i style="display:block;width:${m*100}%;background:${BCOL[i]}"></i>`).join('')}</div><div class="sr-note">${R.mix.map((m,i)=>m>.005?`${BIOME_NAME[['meadow','forest','marsh','ruins'][i]]} ${Math.round(m*100)}%`:'').filter(Boolean).join(' · ')} · brown rings are mountain ridges</div></div>
  <div style="margin-top:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="sr-btn" data-rescout="1" ${save.gold<25?'disabled':''}>🎲 Scout another route — 25g</button><input id="seedin" class="sr-in" placeholder="seed code" size="9"><button class="sr-btn" data-useseed="1">Use seed</button></div></section></div>`;
}
/* ---------- party ---------- */
/* the rules panel on the party screen: what a party changes, with the numbers for the current party size */
function partyRules(n,inRoom){n=Math.max(1,Math.min(4,n||1));const f=(n-1)/3,pc=v=>Math.round(v*f);
 const host=inRoom&&Party.isHost(),la=save.lagAssist!==false,h=inRoom&&!host?Party.host():null,hostLa=h?h.pr.la!==0:la;
 const li=(t,d)=>`<li style="margin:0 0 6px"><b style="color:#e8d9b0">${t}</b> ${d}</li>`;
 return `<h2 class="sr-h" style="text-align:left;font-size:19px;margin-bottom:6px">How a party plays</h2>
 <div class="sr-note" style="font-size:13.5px;line-height:1.45;margin-bottom:8px">Party of <b>${n}</b>${n>1?`: foes <b>+${pc(20)}% HP</b>, <b>+${pc(10)}% damage</b>, <b>+${pc(30)}% spawns</b>, and <b>+${pc(30)}% XP</b>.`:'. Bring friends: the bonuses build up to the full amount at 4 players.'}</div>
 <ul style="margin:0;padding-left:18px;font-size:13.5px;line-height:1.45;color:#d8d2c2">
 ${li('Scaling.','Foes grow with the party, up to <b>+20% HP, +10% damage and +30% spawns</b> at 4 players (a third of that with 2, two thirds with 3). Richer party gear pushes foes harder and improves drops.')}
 ${li('One XP pool.','Every orb anyone picks up counts for the whole party (<b>+30% XP</b> at 4). You level together: the battle pauses for everyone until all have chosen a card (at most 30 s).')}
 ${li('Shared warnings.','Everyone sees the ground warnings enemies and bosses show before an attack.')}
 ${li('Down, not out.','A downed hero is revived by a teammate standing close. A red marker and arrow show where they fell, even inside a delve, and entering that delve puts you beside them. Cleared delves can be entered again (they stay empty).')}
 ${li('Loot.','Rolled per hero, so everyone has their own drops.')}
 ${li('Attack warning assist.',`${host||!inRoom?'Your':'The host\'s'} choice applies to the whole party: when anyone's game runs slowly or lags, attacks wait up to 50% longer. Currently <b>${hostLa?'on':'off'}</b>.${host||!inRoom?` <button class="sr-btn" data-lagassist="1" style="padding:2px 10px;margin-left:4px">${la?'Turn off':'Turn on'}</button>`:''}`)}
 </ul>`;}
function viewParty(){
 const ms=partySlots(),inRoom=!!Net.room,full=ms.length>=4;
 const st=m=>m.pr.st?['run','In the Hollow']:['ok',inRoom?'Ready in the hall':'Ready'];
 const slot=i=>{const m=ms[i];if(!m)return `<div class="sr-pm empty"><div style="font-size:34px;opacity:.5">${ICON.party}</div><div style="font-size:16px;margin-top:6px">Open position</div><div style="font-size:13px">${inRoom?'Share the code to invite':'Create a party to invite friends'}</div></div>`;
  const hh=HEROES[m.pr.hr]||HEROES.knight,s=st(m);
  return `<div class="sr-pm" style="${i===0?'border-color:#6d5a2b':''}"><img class="art" src="${stageUrl(hh.id)}" alt=""><div class="inf"><b>${esc(m.pr.n||hh.name)}${i===0&&inRoom?' ★':''}${m.me?' <small style="font-weight:400;color:var(--sr-dim)">(you)</small>':''}</b><span>${m.pr.rl==='st'?'⚑ Strategist':esc(hh.name)} · gear rating ${m.pr.gs||0}</span><br><span><i class="sr-dot ${s[0]}"></i>${s[1]}</span></div></div>`;};
 const ctrl=!Net.lobby?`<p style="margin:0;font-size:15px;line-height:1.5;color:var(--sr-dim)">Party play isn't available in this view. Everyone in a party has to be signed in to Claude and have the game shared with them directly (invited by name, or in the owner's organization). Opened from a public link, the game plays solo only.</p>`
  :!inRoom?`<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span style="font-size:15px;color:var(--sr-dim)">Name</span><input id="pname" class="sr-in" value="${esc(save.pname||'')}" maxlength="14" placeholder="${esc(Party.name())}" style="width:150px"><button class="sr-btn pri" data-pcreate="1">Create party</button><span style="color:var(--sr-dim)">or</span><input id="pcode" class="sr-in" placeholder="party code" size="8" style="text-transform:lowercase"><button class="sr-btn" data-pjoin="1">Join</button></div>${Net.err?`<p style="color:#e07a6a;margin:8px 0 0">${esc(Net.err)}</p>`:''}`
  :`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="font-size:15px;color:var(--sr-dim)">Invitation code</span><code style="font-size:26px;letter-spacing:.18em;color:#fff;background:#0c1117;border:1px solid #3b4a5c;border-radius:6px;padding:2px 14px">${esc(Net.code)}</code><button class="sr-btn" data-copy="${esc(Net.code)}">Copy</button><button class="sr-btn" data-pleave="1">Leave party</button></div><div style="font-size:15px;color:#e8e2d2;margin-top:8px">${full?'The party is full.':'Waiting for up to '+(4-ms.length)+' more.'} ${Party.isHost()?'You are the host — press <b>Enter the Hollow</b> to launch everyone.':'The host launches the expedition, or you can drop in once it has started.'}</div>`;
 return `<div class="sr-col"><div style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${[0,1,2,3].map(slot).join('')}</div>
 <div style="display:grid;grid-template-columns:1.3fr 1fr;gap:14px"><section class="sr-panel" style="padding:14px 16px">${ctrl}<div class="sr-role"><span>Your role</span><button class="sr-btn ${save.role!=='strat'?'gld':''}" data-role="hero">⚔ Hero</button><button class="sr-btn ${save.role==='strat'?'gld':''}" data-role="strat">⚑ Strategist</button><small>The Strategist has no hero: they command the squad, raise towers and direct the battle from above. Solo, press Tab in a run to swap.</small></div></section>
 <section class="sr-panel" style="padding:14px 16px;overflow:auto">${partyRules(ms.length,inRoom)}</section></div></div>`;
}
const VIEWS={codex:()=>viewCodex(),library:()=>viewCodex(),relics:()=>viewRelics(),heroes:()=>viewHeroes(),armory:()=>viewArmory(),forge:()=>viewForge(),scout:()=>viewScout(),campaign:()=>viewCampaign(),town:()=>viewTown(),archive:()=>viewArchive(),research:()=>viewResearch(),squad:()=>viewSquad(),party:()=>viewParty()};
let lastTab=null;
function renderHub(){if(tab==='codex')tab='library';
 const hub=$('#hub');if(!VIEWS[tab])tab='heroes';hub.dataset.tab=tab;
 const body=$('#hubBody'),same=lastTab===tab;
 // keep each scroll area where it was when the page re-renders after a click
 const keep=same?[...body.querySelectorAll('.sr-scroll,.sr-detail,.sr-rgrid')].map(e=>e.scrollTop):null;
 renderNav();
 body.innerHTML=hubStage(VIEWS[tab]());
 if(keep){const els=[...body.querySelectorAll('.sr-scroll,.sr-detail,.sr-rgrid')];els.forEach((e,i)=>{if(keep[i])e.scrollTop=keep[i];});}
 else{body.classList.remove('sr-in');void body.offsetWidth;body.classList.add('sr-in');}
 lastTab=tab;
 if(tab==='scout'){const cv=$('#mapc');if(cv)drawMapCanvas(cv);}
 cwFit();
 if(tab==='campaign'){const tt=$('.cw-title');if(tt){let f=31;while(tt.scrollWidth>tt.clientWidth+1&&f>15){f--;tt.style.fontSize=f+'px';}}const cv=$('#cmap');if(cv){drawCampMap(cv);if(!CW.raf)CW.raf=requestAnimationFrame(cwLoop);}}
 if(tab==='squad'){const cv=$('#solc');if(cv)drawSolPreview(cv,Roster.list().find(x=>x.id===selSol));}
 renderBar();
}
function goTab(t){const g=NAV.find(x=>x.id===t);tab=g?(lastSub[g.id]||g.subs[0][0]):t;renderHub();}
let cwPT='mouse',cwTap=-1;$('#hubBody').addEventListener('pointerdown',e=>{cwPT=e.pointerType;},true);
$('#hubBody').addEventListener('click',e=>{if(e.target.id!=='cmap')return;const v=cwAt(e);if(v==null||v<0)return;
 // touch: the first tap on a section shows its card, a second tap (or a tap on the selected one) picks it
 if(cwPT==='touch'&&cwTap!==v&&!(SGZ[v]===selZone&&SGI[v]===selSec)){cwTap=v;e.target.dispatchEvent(new MouseEvent('mousemove',{clientX:e.clientX,clientY:e.clientY,bubbles:true}));return;}cwTap=-1;
 selZone=SGZ[v];selSec=SGI[v];cwHover=-1;renderHub();});
$('#hubBody').addEventListener('mousemove',e=>{if(e.target.id!=='cmap')return;const v=cwAt(e),tip=$('#cwTip');e.target.style.cursor=v>=0?'pointer':'default';cwHover=v;
 if(!tip)return;if(v<0){tip.style.display='none';return;}
 const s=$('#cwStage'),k=+s.dataset.k||1,r=s.getBoundingClientRect(),c=Sect.st(),z=SGZ[v],i=SGI[v],st=z>=c.unl?3:c.sec[z][i];
 tip.innerHTML=`<b>${esc(Sect.name(z,i))}</b><span>${ZONES[z].name}${isCap(z,i)?' · capital':i===0?' · landing':''}</span><span class="s${st}">${['☠ Hollow-held','⚔ Contested — falls in '+c.secT[z][i],'✦ Sentinel-held','🔒 Locked'][st]}</span><span>${Sect.ben(z,i)}</span>${st===2?'':`<span class="s0">☠ Hollow strength ×${hollowAt(z,i).toFixed(1)}${z===4&&i===ZN[4]-1?' · dread clock':''}</span>`}`;
 tip.style.display='block';let X=(e.clientX-r.left)/k+18,Y=(e.clientY-r.top)/k+16;if(X>1060)X-=250;if(Y>760)Y-=110;tip.style.left=X+'px';tip.style.top=Y+'px';});
$('#hubBody').addEventListener('mouseout',e=>{if(e.target.id!=='cmap')return;cwHover=-1;const tip=$('#cwTip');if(tip)tip.style.display='none';});
$('#hubBody').addEventListener('click',e=>{if(e.target.closest('#go')){goClick();return;}const t=e.target.closest('[data-cwtab],[data-cwsub],[data-cwpop],[data-cwtool],[data-cwhero],[data-cwfs],[data-trial],[data-rl],[data-cwdiff],[data-dfset],[data-dfnew],[data-dfgo],[data-cx],[data-arsub],[data-cxr]');if(!t)return;const d=t.dataset;
 if(d.cx){codexSel=d.cx;renderHub();return;}
 if(d.cxr){if(Codex.research(d.cxr)){toast('Researched: '+ENEMIES[d.cxr].name+' — +'+Math.round(CODEX_BONUS*100)+'% damage against them');}renderHub();return;}
 if(d.cwdiff){cwDiff=cwDiff&&!cwDiff.nc?false:'pick';renderHub();return;}if(d.dfset){setDiff(d.dfset);cwDiff=false;renderHub();toast&&toast(DIFFS[d.dfset].i+' '+DIFFS[d.dfset].n+' difficulty');return;}
 if(d.dfnew){cwDiff={nc:d.dfnew};renderHub();return;}if(d.dfgo){if(newCampaign(d.dfgo)){cwDiff=false;selZone=null;selSec=null;renderHub();toast&&toast('A new '+DIFFS[d.dfgo].n+' campaign begins');}return;}if(d.trial){const c=ensureCamp();c.mods=c.mods||{};c.mods[d.trial]=!c.mods[d.trial];writeSave();renderHub();return;}if(d.rl){rlClick(d.rl,t.dataset.v);return;}if(d.cwfs){goFull();setTimeout(renderHub,600);return;}
 if(d.cwtab)goTab(d.cwtab);else if(d.cwsub){tab=d.cwsub;renderHub();}else if(d.cwpop){cwPop=!cwPop;renderHub();}
 else if(d.cwtool){const b=document.getElementById(d.cwtool);if(b)b.click();}
 else if(d.cwhero){if(save.unlocked.includes(d.cwhero)){save.hero=d.cwhero;selHero=d.cwhero;writeSave();renderHub();}}});
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)goTab(b.dataset.tab);});
$('#subtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.sub;renderHub();}});
$('#srBar').addEventListener('click',e=>{const j=e.target.closest('[data-jump]');if(j)goTab(j.dataset.jump);});
$('#hubBody').addEventListener('click',e=>{
 const npc=e.target.closest('[data-npc]');if(npc){npcSay(npc.dataset.npc);return;}
 const t=e.target.closest('[data-hero],[data-pick],[data-recruit],[data-filter],[data-go],[data-item],[data-equip],[data-unequip],[data-sell],[data-sellall],[data-buy],[data-mark],[data-rescout],[data-useseed],[data-pcreate],[data-pjoin],[data-pleave],[data-lagassist],[data-copy],[data-comb],[data-uncomb],[data-combine],[data-zone],[data-mission],[data-build],[data-shop],[data-role],[data-vet],[data-sol],[data-dep],[data-recr],[data-look],[data-scls],[data-perk],[data-sname],[data-srand],[data-spick],[data-sgear],[data-sunq],[data-sdis],[data-age],[data-buy5],[data-sec],[data-deploy],[data-rstart],[data-rcancel]');if(!t)return;
 const d=t.dataset;
 if(tab==='squad'&&rosterClick(t,d)){renderHub();return;}
 if(d.hero){selHero=d.hero;if(save.unlocked.includes(d.hero)){save.hero=d.hero;writeSave();}}
 else if(d.pick){save.hero=d.pick;writeSave();}
 else if(d.filter){heroFilter=d.filter;}
 else if(d.go){tab=d.go;if(d.slotsel)selItem='eq:'+d.slotsel;}
 else if(d.recruit){const h=HEROES[d.recruit];if(!save.unlocked.includes(h.id)&&save.gold>=h.cost){save.gold-=h.cost;save.unlocked.push(h.id);save.hero=h.id;writeSave();toast(h.name+' joins your company!');}}
 else if(d.item){selItem=isNaN(+d.item)?d.item:+d.item;}
 else if(d.equip){const i=save.stash.findIndex(x=>x.id==+d.equip);if(i>=0){const it=save.stash.splice(i,1)[0];if(save.equipped[it.slot])save.stash.push(save.equipped[it.slot]);save.equipped[it.slot]=it;writeSave();selItem='eq:'+it.slot;}}
 else if(d.unequip){const it=save.equipped[d.unequip];if(it){save.stash.push(it);save.equipped[d.unequip]=null;writeSave();selItem=it.id;}}
 else if(d.sell){const i=save.stash.findIndex(x=>x.id==+d.sell);if(i>=0){save.gold+=save.stash[i].value;save.stash.splice(i,1);writeSave();selItem=null;}}
 else if(d.sellall){let g=0;save.stash=save.stash.filter(x=>{if(x.rarity===0){g+=x.value;return false;}return true;});save.gold+=g;writeSave();selItem=null;toast('Sold common gear for '+g+'g');}
 else if(d.rstart){if(Research.start(d.rstart))toast('Study begun: '+RSCH[d.rstart].n+' — it advances after each mission');}
 else if(d.rcancel){Research.cancel(d.rcancel);toast('Study cancelled — half the cost recovered');}
 else if(d.buy5){const f=FORGE.find(x=>x.id===d.buy5);const n=forgeBuyN(f,5);if(n)toast(f.name+' +'+n+' ranks');}
 else if(d.buy){const f=FORGE.find(x=>x.id===d.buy),r=save.forge[f.id],cost=forgeCost(f,r);if(r<f.max&&save.gold>=cost){save.gold-=cost;save.forge[f.id]++;writeSave();}}
 else if(d.comb){const id=+d.comb;if(combA===id)combA=null;else if(combB===id)combB=null;else if(!combA)combA=id;else if(!combB)combB=id;else combB=id;}
 else if(d.uncomb){if(d.uncomb==='a')combA=null;else combB=null;}
 else if(d.combine){const a=itemById(combA),b=itemById(combB);if(canCombine(a,b)){const cost=combineCost(a,b);if(save.gold>=cost){save.gold-=cost;const r=combineItems(a,b,Math.random()<.35);save.stash=save.stash.filter(x=>x.id!==a.id&&x.id!==b.id);save.stash.push(r);combA=combB=null;selItem=r.id;writeSave();toast('Fused: '+r.name);}}}
 else if(d.zone!==undefined){const z=+d.zone;selZone=z;selSec=Sect.defTarget(z);if(selSec<0)selSec=0;}
 else if(d.sec){const [zz,ii]=d.sec.split(':').map(Number);selZone=zz;selSec=ii;}
 else if(d.deploy){const c=ensureCamp();if(selZone<c.unl&&Sect.canTarget(selZone,selSec)){c.zone=selZone;c.sect=selSec;writeSave();goClick();}}
 else if(d.mission){const c=ensureCamp();c.mission=d.mission;if(selZone<c.unl&&Sect.canTarget(selZone,selSec)){c.zone=selZone;c.sect=selSec;}writeSave();}
 else if(d.vet!==undefined){e.preventDefault();const c=ensureCamp();c.vets.splice(+d.vet,1);writeSave();}
 else if(d.age){Ages.advanceTown();}
 else if(d.build){const c=ensureCamp(),l=c.bld[d.build]+1,cost=bldCost(d.build,l);if(l<=5&&campTier()>=bldNeed(d.build,l)&&Ages.cur()>=Ages.bldAgeNeed(l)&&canPay(cost)){pay(cost);c.bld[d.build]=l;writeSave();toast(BUILDINGS[d.build].name+' raised to level '+l);}}
 else if(d.shop!==undefined){const it=smithyShop()[+d.shop];if(it&&!it.sold&&save.gold>=it.price){if(save.stash.length>=60){toast('Stash is full');return;}save.gold-=it.price;it.sold=true;const cp=Object.assign({},it);delete cp.price;delete cp.sold;cp.id=save.nextId++;save.stash.push(cp);writeSave();toast('Bought '+it.name);}}
 else if(d.role){save.role=d.role;writeSave();if(Net.room)Net.pres({rl:d.role==='strat'?'st':null});}
 else if(d.mark!==undefined){selMark=selMark===+d.mark?null:+d.mark;}
 else if(d.pcreate||d.pjoin){const nm=$('#pname');if(nm){save.pname=nm.value.slice(0,14);writeSave();}const code=d.pcreate?Math.random().toString(36).slice(2,6):($('#pcode').value||'').trim().toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,12);if(!code){toast('Enter a party code');return;}Net.err='';Net.join(code).then(()=>renderHub());return;}
 else if(d.pleave){Net.leave();return;}
 else if(d.lagassist){save.lagAssist=save.lagAssist===false;writeSave();if(typeof Lag!=='undefined')Lag.refresh();renderHub();return;}
 else if(d.copy){try{navigator.clipboard.writeText(d.copy).then(()=>toast('Code copied'),()=>toast('Code: '+d.copy));}catch(_){toast('Code: '+d.copy);}return;}
 else if(d.rescout){if(save.gold>=25){save.gold-=25;save.seed=newSeed();writeSave();selMark=null;}}
 else if(d.useseed){const v=parseInt(($('#seedin').value||'').trim(),36);if(v>0){save.seed=v;writeSave();selMark=null;}else toast('Enter a valid seed code');}
 renderHub();
});
/* settings */
function applyCalm(){document.body.classList.toggle('calm',!!save.calm);}
$('#cfg').onclick=()=>{$('#calm').checked=!!save.calm;$('#lowfx').checked=!!save.lowfx;$('#resetRow').innerHTML='<button class="sm" id="reset1">Reset all progress…</button>';$('#settings').classList.add('show');};
$('#cfgClose').onclick=()=>$('#settings').classList.remove('show');
$('#gdBtn').onclick=()=>$('#guide').classList.add('show');$('#guideClose').onclick=()=>$('#guide').classList.remove('show');$('#pGuide').onclick=()=>$('#guide').classList.add('show');
$('#guide').addEventListener('click',e=>{if(e.target.id==='guide')$('#guide').classList.remove('show');});
forgeMigrate();{const g=Gear.migrate();if(g){save.gearMigNote='Your old gear was melted down for '+g+' gold — gear is now forged in the field during each run.';writeSave();setTimeout(()=>toast('Old gear converted to '+g+' gold'),800);}}
if(!save.tourDone){setTimeout(()=>{const q=new URLSearchParams(location.search);if(!$('#hub').classList.contains('show')||q.get('sim')||q.get('noguide'))return;if(!save.introDone&&!(save.tutDone&&save.tutDone.first))Tut.intro();else Tour.start();},700);}
$('#calm').onchange=e=>{save.calm=e.target.checked;writeSave();applyCalm();};
$('#lowfx').onchange=e=>{save.lowfx=e.target.checked;writeSave();resize();};
$('#settings').addEventListener('click',e=>{
 if(e.target.id==='settings')$('#settings').classList.remove('show');
 if(e.target.id==='reset1')$('#resetRow').innerHTML='<span style="font-size:14px">Really erase everything?</span> <button class="sm" id="reset2" style="border-color:#c0584a">Yes, erase</button> <button class="sm" id="reset0">Cancel</button>';
 if(e.target.id==='reset0')$('#resetRow').innerHTML='<button class="sm" id="reset1">Reset all progress…</button>';
 if(e.target.id==='reset2'){save=defaultSave();writeSave();selHero=save.hero;selItem=null;$('#settings').classList.remove('show');renderHub();toast('Progress reset');}
});
applyCalm();
window.__renderParty=()=>{if($('#hub').classList.contains('show')&&!document.activeElement.matches('input'))renderHub();};
Net.init();
setTimeout(()=>{try{drawMapCanvas(document.createElement('canvas'));}catch(_){}},1800);
setTimeout(()=>{try{cwPrep();}catch(_){}},2600);

function drawTerrMap(cv,z){const x=cv.getContext('2d'),t=Terr.zoneState(z),R=cv.width/2-8,cx=cv.width/2,cy=cv.height/2,ops=(ensureCamp().outposts||{})[z]||[],NR=T_RINGS.length-1;x.clearRect(0,0,cv.width,cv.height);
 // rings drawn at even widths so the inner regions stay readable
 const rr=k=>k===0?R*.14:R*(.14+.86*k/NR),mapD=d=>{for(let k=0;k<NR;k++)if(d<=T_RINGS[k+1])return rr(k)+(rr(k+1)-rr(k))*Math.max(0,(d-T_RINGS[k])/(T_RINGS[k+1]-T_RINGS[k]));return R;};
 x.fillStyle='#0a0e14';x.beginPath();x.arc(cx,cy,R+5,0,TAU);x.fill();
 for(let r=0;r<T_N;r++){const ring=Math.floor(r/T_SEC),s=r%T_SEC,a0=s*TAU/T_SEC;x.fillStyle=TCOL[t[r]]+(t[r]===2?'dd':t[r]===1?'aa':'88');x.beginPath();x.arc(cx,cy,rr(ring+1),a0,a0+TAU/T_SEC);x.arc(cx,cy,rr(ring),a0+TAU/T_SEC,a0,true);x.closePath();x.fill();x.strokeStyle='#0a0e14';x.lineWidth=1.2;x.stroke();}
 x.save();x.strokeStyle='rgba(222,190,130,.85)';x.lineWidth=2.6;x.setLineDash([6,4]);for(const b of MT_BOUND){const k=T_RINGS.indexOf(b);if(k<0)continue;x.beginPath();x.arc(cx,cy,rr(k),0,TAU);x.stroke();}x.restore();
 x.fillStyle='#e8f2ff';x.beginPath();x.arc(cx,cy,rr(0),0,TAU);x.fill();x.fillStyle='#0a0e14';x.font='15px serif';x.textAlign='center';x.fillText('🏰',cx,cy+5);
 for(const r of ops){const ring=Math.floor(r/T_SEC),s=r%T_SEC,a=(s+.5)*TAU/T_SEC,d=(rr(ring)+rr(ring+1))/2;x.font='13px serif';x.fillText('🚩',cx+Math.cos(a)*d,cy+Math.sin(a)*d+4);}}
