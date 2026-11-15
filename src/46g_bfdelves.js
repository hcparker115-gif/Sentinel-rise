/* ============================ Beaconward Fields delves (zone 1) ============================
   Three painted floor plans become real layouts, with their room names, encounters and set dressing:
   BRIAR SNARE DEN (3 rooms): every small delve in the Fields. Watch Cellar → Trapper Workshop (rope snares you can cut)
     → Mara's Hideout (Mara Reed keeps the hoard).
   BROKEN SAIL CELLARS (5 rooms, branching): under a ruined windmill. Mill Descent → Grinding Hall → either the
     optional Smuggler Cache (two poachers, a rich chest, a shortcut door) or straight on → Barricade Chamber (poachers
     behind a barricade, a wide route round it) → Bram's Redoubt (Bram Kettle).
   VANE'S UNDERHILL HOLD (10 rooms): one per Fields map. Entry Watch → Muster Hall, then either the side wing
     (Stores, Captive Holding, Paymaster Vault, Guard Barracks) or the Bow Gallery → Armoury → Captain's Antechamber →
     Vane's Command Hall (Captain Aldric Vane).
   GREYMANE DEN: the fourth major delve keeps the old generated layout: prowlers, boars and Ashmaw.
   The Sealed Gateway is untouched. Room numbers and names follow the floor plans. */
DUNGEONS.bf_den={name:'Briar Snare Den',bf:1,tpl:'den',floor:'dungeon',wall:'#1d140c',torch:'#ffb04a',mobs:['bf_cut','bf_poach'],elite:'bf_mara',boss:'bf_mara',props:['p_crate','p_barrel'],
 desc:'A trapper\'s cellar under a forest hut. Rope snares across the workshop floor, and Mara Reed keeps her takings in the last room.'};
DUNGEONS.bf_cellar={name:'Broken Sail Cellars',bf:1,tpl:'cellar',floor:'dungeon',wall:'#1d140c',torch:'#ffb04a',mobs:['bf_cut','bf_thug','bf_poach'],elite:'bf_bram',boss:'bf_bram',props:['p_crate','p_barrel'],
 desc:'Five rooms under a ruined windmill. A side cache for the bold, a barricade to get round, and Bram Kettle holding the redoubt.'};
DUNGEONS.bf_hold={name:'Vane\'s Underhill Hold',bf:1,tpl:'hold',floor:'dungeon',wall:'#1a120c',torch:'#ffa040',mobs:['bf_cut','bf_thug','bf_poach'],elite:'bf_bram',boss:'bf_vane',props:['p_crate','p_barrel'],
 desc:'The Red Sash fortress: ten rooms dug into the hill. Barracks, an armoury, the paymaster\'s vault, and Captain Aldric Vane in his command hall.'};
DUNGEONS.bf_lair={name:'Greymane Den',bf:1,entr:'e_den',floor:'ruins',wall:'#150f0a',torch:'#ff9a4a',mobs:['bf_wolf','bf_wolf','bf_boar','bf_wolf','bf_cut'],elite:'bf_mara',boss:'bf_ash',
 props:['p_bones','p_boulder','p_log','p_rock3'],desc:'Cellars and caves the wolves have taken. Prowlers and bristlebacks hold the passages, and Ashmaw, the Grey Matriarch, waits in the last room.'};
/* floor plans: rooms in walking order (x,y,w,h in world units); extra doors in xl. m: [id,fx,fy] foes; aw: awake on
   arrival; boss: [id,fx,fy,hsMul]; ch: chests [fx,fy,quality 0-2]; sn: snares; pr: props [name,fx,fy,sc,flip,solidW,solidH];
   dc: floor decals [kind,fx,fy,fw,fh] */
const BDT={
 den:{rooms:[
  {n:'Watch Cellar',x:0,y:0,w:620,h:480,aw:1,m:[['bf_cut',.7,.4],['bf_cut',.78,.62]],pr:[['p_crate',.2,.3,.85],['p_crate',.27,.36,.75,1],['p_crate',.62,.88,.7]]},
  {n:'Trapper Workshop',x:860,y:-60,w:780,h:580,m:[['bf_cut',.55,.45],['bf_poach',.8,.35],['bf_cut',.4,.7]],sn:[[.22,.5],[.3,.32],[.34,.72]],ch:[[.82,.82,0]],
   pr:[['bx_bench',.3,.18,1,0,110,40],['bx_cage',.52,.17,1,0,70,36],['bx_cage',.62,.15,.95,1,70,36],['bx_bench',.75,.62,.9,1,100,36],['bx_sacks',.88,.2,.9]]},
  {n:'Mara\'s Hideout',x:1880,y:-120,w:840,h:660,boss:['bf_mara',.55,.45,2.6],ch:[[.62,.2,2]],dc:[['rug',.62,.24,.3,.18]],
   pr:[['p_crate',.25,.55,.95],['p_crate',.31,.6,.85,1],['p_crate',.78,.65,.9],['p_crate',.84,.6,.8,1],['bx_sacks',.2,.25,.9],['p_barrel',.9,.25,.8]]}]},
 cellar:{rooms:[
  {n:'Mill Descent',x:0,y:600,w:600,h:500,aw:1,m:[['bf_cut',.72,.55]],pr:[['bx_sacks',.25,.3,1],['bx_sacks',.33,.38,.9,1],['p_barrel',.8,.25,.8]]},
  {n:'Grinding Hall',x:840,y:440,w:920,h:780,m:[['bf_thug',.3,.62],['bf_thug',.72,.62],['bf_cut',.5,.85],['bf_cut',.2,.35]],ch:[[.15,.85,0]],
   pr:[['bx_mill',.5,.52,1,0,190,70],['p_barrel',.12,.2,.8],['p_barrel',.17,.25,.75],['bx_sacks',.85,.25,.9],['p_crate',.9,.8,.8]]},
  {n:'Smuggler Cache',x:880,y:-380,w:860,h:560,m:[['bf_poach',.3,.45],['bf_poach',.65,.6]],ch:[[.6,.3,2]],
   pr:[['p_barrel',.15,.25,.85],['p_barrel',.2,.32,.8],['p_barrel',.12,.38,.8,1],['p_crate',.35,.25,.85],['p_barrel',.8,.25,.85],['p_barrel',.86,.3,.8],['p_barrel',.25,.75,.8],['p_barrel',.31,.8,.75,1]]},
  {n:'Barricade Chamber',x:2020,y:-320,w:920,h:1320,m:[['bf_poach',.3,.3],['bf_poach',.55,.27],['bf_poach',.42,.22],['bf_thug',.45,.52],['bf_cut',.75,.7]],
   pr:[['bx_barricade',.18,.42,1,0,130,34],['bx_barricade',.34,.43,1,1,130,34],['bx_barricade',.5,.42,1,0,130,34],['bx_barricade',.66,.43,1,1,130,34],['p_barrel',.9,.15,.8],['p_crate',.1,.85,.8]]},
  {n:'Bram\'s Redoubt',x:1960,y:1260,w:1080,h:820,boss:['bf_bram',.5,.45,4.2],ch:[[.22,.3,2]],
   pr:[['p_crate',.15,.25,.9],['p_crate',.2,.3,.8,1],['p_barrel',.85,.25,.85],['p_barrel',.9,.3,.8],['p_crate',.88,.8,.85],['bx_sacks',.12,.8,.9]]}],xl:[[1,3]]},
 hold:{rooms:[
  {n:'01 · Entry Watch',x:150,y:2990,w:600,h:480,aw:1,m:[['bf_cut',.78,.3]],pr:[['bx_rack',.82,.2,.85],['p_barrel',.15,.25,.8]]},
  {n:'02 · Muster Hall',x:10,y:1950,w:880,h:640,m:[['bf_thug',.35,.45],['bf_thug',.65,.45],['bf_cut',.5,.7],['bf_cut',.2,.6]],dc:[['rug',.5,.55,.32,.24]],pr:[['p_crate',.88,.8,.8]]},
  {n:'03 · Stores',x:100,y:1030,w:700,h:560,m:[['bf_cut',.6,.5],['bf_poach',.35,.65]],ch:[[.25,.3,0]],
   pr:[['p_barrel',.12,.22,.85],['p_barrel',.18,.27,.8],['p_barrel',.1,.32,.8,1],['p_barrel',.25,.22,.8],['bx_sacks',.8,.25,.9],['p_crate',.85,.75,.85],['p_crate',.78,.8,.75,1]]},
  {n:'05 · Captive Holding',x:70,y:50,w:760,h:600,m:[['bf_thug',.5,.6]],ch:[[.82,.78,1]],
   pr:[['bx_cage',.2,.2,1.1,0,74,36],['bx_cage',.42,.18,1.1,1,74,36],['bx_cage',.64,.2,1.1,0,74,36],['bx_cage',.86,.22,1.1,1,74,36]]},
  {n:'08 · Paymaster Vault',x:1310,y:90,w:640,h:520,m:[['bf_thug',.4,.6],['bf_cut',.65,.55]],ch:[[.5,.28,2],[.3,.3,1]],pr:[['bx_sacks',.7,.25,.9],['bx_sacks',.78,.3,.8,1],['bx_bench',.2,.7,.9]]},
  {n:'07 · Guard Barracks',x:1180,y:960,w:900,h:700,m:[['bf_thug',.5,.5],['bf_cut',.3,.6],['bf_cut',.7,.4],['bf_poach',.6,.75]],
   pr:[['bx_bed',.15,.25,1,0,80,30],['bx_bed',.15,.5,1,0,80,30],['bx_bed',.15,.75,1,0,80,30],['bx_bed',.85,.25,1,1,80,30],['bx_bed',.85,.5,1,1,80,30],['bx_bed',.85,.75,1,1,80,30]]},
  {n:'04 · Bow Gallery',x:1180,y:1990,w:900,h:560,m:[['bf_poach',.25,.25],['bf_poach',.5,.22],['bf_poach',.75,.25],['bf_thug',.5,.6]],
   pr:[['bx_barricade',.25,.4,.9,0,120,30],['bx_barricade',.5,.38,.9,1,120,30],['bx_barricade',.75,.4,.9,0,120,30]]},
  {n:'06 · Armoury',x:2450,y:1990,w:720,h:560,m:[['bf_thug',.4,.55],['bf_thug',.65,.6],['bf_cut',.5,.35]],ch:[[.8,.75,1]],
   pr:[['bx_rack',.2,.2,1],['bx_rack',.4,.18,1,1],['bx_rack',.62,.2,1],['bx_rack',.84,.22,1,1],['p_crate',.12,.8,.8]]},
  {n:'09 · Captain\'s Antechamber',x:2430,y:1000,w:760,h:620,m:[['bf_thug',.35,.45],['bf_thug',.65,.45],['bf_bram',.5,.62]],dc:[['rug',.5,.55,.36,.3]],pr:[['p_pillar',.15,.3,.8],['p_pillar',.85,.3,.8]]},
  {n:'10 · Vane\'s Command Hall',x:3540,y:860,w:1100,h:900,boss:['bf_vane',.5,.5,.62],ch:[[.5,.17,2]],dc:[['dais',.5,.16,.3,.12],['rug',.5,.52,.3,.5]],
   pr:[['p_pillar',.18,.25,.9],['p_pillar',.82,.25,.9],['p_pillar',.18,.72,.9],['p_pillar',.82,.72,.9],['p_crate',.08,.85,.8],['p_barrel',.92,.85,.8]]}],xl:[[1,6],[5,8]]}};
/* set pieces that block movement unless a floor plan says otherwise: [width, depth] at scale 1 */
const BSOL={p_crate:[54,24],p_barrel:[36,20],bx_sacks:[60,24],bx_rack:[78,22],bx_bench:[100,32],p_pillar:[40,24],p_rock3:[56,24],p_rock2:[50,22],p_boulder:[70,30],p_log:[90,26],p_stump:[40,24]};
const BDelve={
 /* world generation: majors become Underhill Hold ×1, Broken Sail Cellars ×2, Greymane Den ×1; smalls become Snare Dens */
 ZK:{0:{maj:['bf_hold','bf_cellar','bf_cellar','bf_lair'],sm:'bf_den'}},
 assign(w){const Z=this.ZK[w.zone||0];if(!Z)return;const r=mulberry(w.seed^0xbde1),M=w.entr.filter(e=>e.major&&!e.adv),kinds=shuffle(Z.maj,r);
  M.forEach((e,i)=>{e.type=kinds[i%kinds.length];const T=BDT[DUNGEONS[e.type].tpl];e.N=T?T.rooms.length:4;});
  for(const e of w.entr)if(e.small){e.type=Z.sm;e.N=BDT[DUNGEONS[Z.sm].tpl].rooms.length;}},
 layout(def,entr,r){const T=BDT[def.tpl],rooms=T.rooms.map((q,i)=>({x:q.x,y:q.y,w:q.w,h:q.h,i,nm:q.n})),cor=(a,b)=>{const A=rooms[a],B=rooms[b],cw=140;
   if(B.x>=A.x+A.w||A.x>=B.x+B.w){const [L,R]=B.x>=A.x+A.w?[A,B]:[B,A],y0=Math.max(L.y,R.y)+60,y1=Math.min(L.y+L.h,R.y+R.h)-60,cy=(y0+y1)/2;return {x:L.x+L.w-2,y:cy-cw/2,w:R.x-(L.x+L.w)+4,h:cw};}
   const [U,D]=B.y>=A.y+A.h?[A,B]:[B,A],x0=Math.max(U.x,D.x)+60,x1=Math.min(U.x+U.w,D.x+D.w)-60,cx=(x0+x1)/2;return {x:cx-cw/2,y:U.y+U.h-2,w:cw,h:D.y-(U.y+U.h)+4};};
  const corr=[];for(let i=1;i<rooms.length;i++)corr.push(cor(i-1,i));return {rooms,corr,xcorr:(T.xl||[]).map(([a,b])=>Object.assign(cor(a,b),{ra:a,rb:b}))};},
 /* set dressing: drop the random clutter, place the floor plan's props, wall banners, decals and solid blocks */
 dress(D,r){const T=BDT[D.def.tpl];D.props=D.props.filter(p=>p.light);D.sol=[];D.dc=[];D.snares=[];
  D.rooms.forEach((rm,i)=>{const q=T.rooms[i],P=(fx,fy)=>({x:rm.x+rm.w*fx,y:rm.y+rm.h*fy});
   for(let [n,fx,fy,sc,fl,sw,sh] of q.pr||[]){const p=P(fx,fy);D.props.push({n,x:p.x,y:p.y,sc:sc||1,fl:!!fl,room:i});if(!sw&&BSOL[n])[sw,sh]=BSOL[n];if(sw)D.sol.push({x:p.x,y:p.y-sh*.3,w:sw*(sc||1),h:sh});}
   for(const [k,fx,fy,fw,fh] of q.dc||[]){const p=P(fx,fy);D.dc.push({k,x:p.x,y:p.y,w:rm.w*fw,h:rm.h*fh});}
   for(const [fx,fy] of q.sn||[]){const p=P(fx,fy);D.snares.push(p);}
   for(let bx=rm.x+90;bx<rm.x+rm.w-60;bx+=170)if(!D.torches.some(t=>Math.abs(t.x-bx)<70&&Math.abs(t.y-rm.y)<20)&&r()<.55)D.props.push({n:'bx_banner',x:bx,y:rm.y+1,sc:1,room:i});});
  // merge solid pieces that touch into blocks for path-finding
  const B=D.sol.map(o=>({x0:o.x-o.w/2,x1:o.x+o.w/2,y0:o.y-o.h/2,y1:o.y+o.h/2}));let merged=true;
  while(merged){merged=false;for(let i=0;i<B.length&&!merged;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.x0-130<b.x1&&b.x0-130<a.x1&&a.y0-40<b.y1&&b.y0-40<a.y1){a.x0=Math.min(a.x0,b.x0);a.x1=Math.max(a.x1,b.x1);a.y0=Math.min(a.y0,b.y0);a.y1=Math.max(a.y1,b.y1);B.splice(j,1);merged=true;break;}}}
  D.solG=B;},
 populate(D,noMobs){const T=BDT[D.def.tpl],sm=D.entr.small,extra=Math.floor((G.t||0)/150);
  D.rooms.forEach((rm,i)=>{const q=T.rooms[i],P=(fx,fy)=>({x:rm.x+rm.w*fx,y:rm.y+rm.h*fy});
   for(const [fx,fy,k] of q.ch||[]){let p=P(fx,fy);for(let t=0;t<8&&!dgWalk(D,p.x,p.y,16,9);t++)p={x:p.x+(t%2?-1:1)*(18+t*12),y:p.y+14};D.chests.push({x:p.x,y:p.y,kind:'chest',n:k===2?2:1,min:k,boost:[.2,.5,.9][k],dg:true});}
   if(noMobs)return;
   const mk=(id,p,o)=>{for(const b of D.solG||[])if(p.x>b.x0-20&&p.x<b.x1+20&&p.y>b.y0-12&&p.y<b.y1+12)p={x:p.x,y:b.y1+26};const e=makeEnemy(id,p.x,p.y,Object.assign({dg:true,room:i,dormant:!q.aw,wake:1,hsMul:sm?1.15:1.35,dmgMul:1.25,tier:D.tier},o));G.enemies.push(e);return e;};
   for(const [id,fx,fy] of q.m||[])mk(id,P(fx,fy),{});
   if(!q.aw&&!q.boss)for(let k=0;k<extra;k++){const id=D.def.mobs[k%D.def.mobs.length];for(let t=0;t<12;t++){const p=P(.15+Math.random()*.7,.25+Math.random()*.6);if(!ENEMIES[id].swim&&!dgWalk(D,p.x,p.y,14,8))continue;mk(id,p,{});break;}}
   if(q.boss){const [id,fx,fy,hs]=q.boss;D.boss=mk(id,P(fx,fy),{dmgMul:1.15,isDgBoss:true,hsMul:hs});if(sm)D.boss.keeper=true;}});
  // the floor plan's rope snares: armed from the start, last until sprung or cut
  for(const p of D.snares||[]){(G.wtrap=G.wtrap||[]).push({x:p.x,y:p.y,r:30,t:1,arm:0,life:1e9,D,cut:0});}},
 /* room names as you walk in */
 roomTick(){const D=G&&G.zone==='dg'?G.dg:null;if(!D||!D.def.tpl){this.lr=null;return;}const cr=G.curRoom;if(cr===this.lr)return;this.lr=cr;D.seenR=D.seenR||{};
  if(cr>=0&&!D.seenR[cr]){D.seenR[cr]=1;const nm=BDT[D.def.tpl].rooms[cr].n;banner(nm,1.6);}},
 /* ground pass in templated delves: timber bracing on the walls and the floor decals */
 ground(c){const D=G.dg;if(!D||!D.def.tpl)return;const cam=G.cam,vw=W/Z,vh=H/Z;
  for(const f of D.floor){if(f.x>cam.x+vw||f.x+f.w<cam.x||f.y-80>cam.y+vh||f.y<cam.y-20)continue;const by=f.y-72;
   c.fillStyle='#3a2616';c.fillRect(f.x,by+10,f.w,7);c.fillStyle='rgba(255,200,140,.12)';c.fillRect(f.x,by+10,f.w,2);
   for(let x=f.x+40;x<f.x+f.w-20;x+=260){c.fillStyle='#34210f';c.fillRect(x,by+10,12,62);c.fillStyle='rgba(255,200,140,.10)';c.fillRect(x,by+10,3,62);
    c.strokeStyle='#2a1a0c';c.lineWidth=5;c.beginPath();c.moveTo(x+12,by+40);c.lineTo(x+46,by+14);c.stroke();}}
  for(const d of D.dc||[]){if(d.x+d.w/2<cam.x||d.x-d.w/2>cam.x+vw||d.y+d.h/2<cam.y||d.y-d.h/2>cam.y+vh)continue;const x=d.x-d.w/2,y=d.y-d.h/2;
   if(d.k==='rug'){c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+4,y+5,d.w,d.h);c.fillStyle='#7e2620';c.fillRect(x,y,d.w,d.h);c.strokeStyle='#c89a4a';c.lineWidth=4;c.strokeRect(x+10,y+8,d.w-20,d.h-16);
    c.strokeStyle='rgba(200,154,74,.5)';c.lineWidth=2;c.strokeRect(x+20,y+16,d.w-40,d.h-32);c.strokeStyle='#e8d8b8';c.lineWidth=5;c.lineCap='round';
    for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(d.x-10+k*12,d.y-16);c.lineTo(d.x+8+k*12,d.y+14);c.stroke();}c.lineCap='butt';}
   else{c.fillStyle='#4a4038';c.fillRect(x,y,d.w,d.h);c.fillStyle='#6a5e50';c.fillRect(x+8,y+6,d.w-16,d.h-18);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,y+d.h-8,d.w,8);}}},
 /* delve entrances on the map */
 entrSpr(t){if(t==='bf_cellar')return this.mill||(IMG['bd:mill']&&ok(IMG['bd:mill'])?this.mill=IMG['bd:mill']:(Load.get('bd:mill','assets/sp/bd_mill.webp',()=>{},true),null));
  if(t==='bf_den')return this.hatch||(this.hatch=BXP.hatch());
  if(t==='bf_hold'){if(this.hold)return this.hold;if(typeof DGSPR==='undefined'||!DGSPR.den)return null;return this.hold=BXP.hold(DGSPR.den);}
  if(t==='bf_lair')return typeof DGSPR!=='undefined'&&DGSPR.den||null;return null;}};
/* ---------- painted-to-match props (drawn once at load into canvases at 2× resolution) ---------- */
const BXP={
 mk(w,h,f){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const x=c.getContext('2d');x.scale(2,2);x.translate(w/2,h);x.lineJoin='round';f(x,w,h);c.k=.5/PS;return c;},
 claw(x,cx,cy,s,col){x.strokeStyle=col||'#efe2c8';x.lineCap='round';for(let k=-1;k<=1;k++){x.lineWidth=2.6*s;x.beginPath();x.moveTo(cx+(k*5-5)*s,cy-9*s);x.quadraticCurveTo(cx+(k*5+1)*s,cy,cx+(k*5+4)*s,cy+9*s);x.stroke();}x.lineCap='butt';},
 wood(x,a,b,c,d,col){x.fillStyle=col||'#6b4a2c';x.beginPath();x.moveTo(...a);x.lineTo(...b);x.lineTo(...c);x.lineTo(...d);x.closePath();x.fill();x.strokeStyle='rgba(30,18,8,.7)';x.lineWidth=1.2;x.stroke();},
 hatch(){const c=document.createElement('canvas');c.width=300;c.height=200;const x=c.getContext('2d');x.lineJoin='round';
  x.fillStyle='rgba(0,0,0,.28)';x.beginPath();x.ellipse(150,170,130,26,0,0,TAU);x.fill();
  let g=x.createRadialGradient(150,150,10,150,150,130);g.addColorStop(0,'#7a6a3a');g.addColorStop(.7,'#5e6a2e');g.addColorStop(1,'rgba(70,90,40,0)');x.fillStyle=g;x.beginPath();x.ellipse(150,150,135,42,0,0,TAU);x.fill();
  this.wood(x,[92,150],[208,150],[196,118],[104,118],'#4a3220');x.fillStyle='#120a05';x.beginPath();x.moveTo(104,146);x.lineTo(196,146);x.lineTo(188,122);x.lineTo(112,122);x.closePath();x.fill();
  for(let i=0;i<4;i++)this.wood(x,[112+i*19,121],[130+i*19,121],[128+i*19,58],[110+i*19,60],i%2?'#7a5434':'#6b4a2c');x.fillStyle='#2a1c10';x.fillRect(110,74,78,5);x.fillRect(110,104,78,5);
  x.strokeStyle='#c8a468';x.lineWidth=3;for(let k=0;k<3;k++){x.beginPath();x.ellipse(232,150-k*3,18-k*2,7-k,0,0,TAU);x.stroke();}
  this.wood(x,[52,150],[84,150],[84,128],[52,128],'#7a5434');this.wood(x,[52,128],[84,128],[90,122],[58,122],'#8a6440');
  x.fillStyle='#3a2616';x.fillRect(262,48,5,104);x.fillStyle='#8e2a22';x.beginPath();x.moveTo(267,52);x.lineTo(296,60);x.lineTo(288,70);x.lineTo(296,80);x.lineTo(267,86);x.closePath();x.fill();this.claw(x,279,68,.55);
  x.strokeStyle='#4f6a2a';x.lineWidth=2;for(let i=0;i<26;i++){const gx=30+i*9.5+(i*37)%7,gy=158+(i*13)%14;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx+(i%3-1)*3,gy-8-(i%4)*2);x.stroke();}return c;},
 hold(den){const c=document.createElement('canvas');c.width=den.width;c.height=den.height;const x=c.getContext('2d');x.drawImage(den,0,0);const W2=den.width;
  const ban=(bx,by,w,h)=>{x.fillStyle='#2a1a0e';x.fillRect(bx-w/2-3,by-3,w+6,4);x.fillStyle='#8e2a22';x.beginPath();x.moveTo(bx-w/2,by);x.lineTo(bx+w/2,by);x.lineTo(bx+w/2,by+h);x.lineTo(bx,by+h-8);x.lineTo(bx-w/2,by+h);x.closePath();x.fill();
   x.fillStyle='rgba(0,0,0,.25)';x.fillRect(bx+w/2-4,by,4,h-2);this.claw(x,bx,by+h*.45,w/26);};
  ban(W2*.5,20,40,40);ban(W2*.28,62,24,52);ban(W2*.72,62,24,52);return c;}};
PROP.bx_banner=BXP.mk(40,80,(x)=>{x.fillStyle='#2a1a0e';x.fillRect(-19,-78,38,5);x.beginPath();x.arc(-19,-75.5,3.5,0,TAU);x.arc(19,-75.5,3.5,0,TAU);x.fill();
 const g=x.createLinearGradient(-15,0,15,0);g.addColorStop(0,'#6a1e18');g.addColorStop(.5,'#9a2e24');g.addColorStop(1,'#5a1a14');x.fillStyle=g;x.beginPath();x.moveTo(-15,-73);x.lineTo(15,-73);x.lineTo(15,-8);x.lineTo(7,-14);x.lineTo(0,-4);x.lineTo(-7,-14);x.lineTo(-15,-8);x.closePath();x.fill();BXP.claw(x,0,-44,.95);});
PROP.bx_barricade=BXP.mk(140,64,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,-4,66,9,0,0,TAU);x.fill();
 for(const px of [-56,-10,40]){BXP.wood(x,[px-4,-2],[px+4,-2],[px+18,-58],[px+10,-58],'#4a3220');BXP.wood(x,[px+14,-2],[px+22,-2],[px+8,-56],[px,-56],'#3e2a1a');}
 for(let i=0;i<5;i++){const y=-14-i*9;BXP.wood(x,[-66,y+4],[64,y+1],[66,y-6],[-64,y-3],i%2?'#7a5434':'#6b4a2c');x.fillStyle='rgba(255,220,170,.12)';x.fillRect(-64,y-4,128,1.5);}
 x.strokeStyle='#c8a468';x.lineWidth=2;for(const px of [-50,0,48]){x.beginPath();x.moveTo(px,-20);x.lineTo(px+6,-40);x.stroke();}});
PROP.bx_cage=BXP.mk(78,88,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(2,-4,40,8,0,0,TAU);x.fill();x.fillStyle='rgba(20,12,6,.55)';x.fillRect(-30,-74,62,66);
 BXP.wood(x,[-36,-2],[30,-2],[38,-10],[-28,-10],'#4a3220');BXP.wood(x,[-36,-70],[30,-70],[38,-80],[-28,-80],'#6b4a2c');
 x.fillStyle='#3e2a1a';for(let i=0;i<7;i++)x.fillRect(-34+i*10.5,-72,3.5,68);x.fillStyle='rgba(255,220,170,.14)';for(let i=0;i<7;i++)x.fillRect(-34+i*10.5,-72,1,68);
 x.fillStyle='#2a1c10';x.fillRect(-36,-40,68,4);});
PROP.bx_mill=BXP.mk(220,210,(x)=>{x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(0,-14,104,26,0,0,TAU);x.fill();
 for(const [ry,rx,h,c1] of [[-14,98,22,'#6a6058'],[-36,74,18,'#7c7268']]){x.fillStyle=c1;x.beginPath();x.ellipse(0,ry,rx,rx*.3,0,0,Math.PI);x.lineTo(-rx,ry-h);x.ellipse(0,ry-h,rx,rx*.3,0,Math.PI,0,true);x.closePath();x.fill();
  x.fillStyle='#8e857a';x.beginPath();x.ellipse(0,ry-h,rx,rx*.3,0,0,TAU);x.fill();x.strokeStyle='rgba(40,34,30,.6)';x.lineWidth=1.2;for(let a=0;a<TAU;a+=.5){x.beginPath();x.moveTo(Math.cos(a)*rx*.45,ry-h+Math.sin(a)*rx*.13);x.lineTo(Math.cos(a)*rx*.95,ry-h+Math.sin(a)*rx*.28);x.stroke();}}
 BXP.wood(x,[-10,-56],[10,-56],[10,-178],[-10,-178],'#5a3c22');x.fillStyle='rgba(255,220,170,.15)';x.fillRect(-10,-178,4,122);
 x.fillStyle='#4a3220';x.beginPath();x.ellipse(0,-158,92,26,0,0,TAU);x.fill();x.fillStyle='#6b4a2c';x.beginPath();x.ellipse(0,-164,92,26,0,0,TAU);x.fill();x.fillStyle='#4a3220';x.beginPath();x.ellipse(0,-164,70,19,0,0,TAU);x.fill();
 x.fillStyle='#6b4a2c';x.beginPath();x.ellipse(0,-166,60,16,0,0,TAU);x.fill();x.strokeStyle='#3a2616';x.lineWidth=5;for(let a=0;a<TAU;a+=Math.PI/3){x.beginPath();x.moveTo(0,-166);x.lineTo(Math.cos(a)*62,-166+Math.sin(a)*17);x.stroke();}
 x.fillStyle='#3a2616';for(let a=0;a<TAU;a+=TAU/26){const px=Math.cos(a)*94,py=-162+Math.sin(a)*27;x.fillRect(px-3,py-6,6,8);}});
PROP.bx_bed=BXP.mk(92,48,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,-4,46,8,0,0,TAU);x.fill();BXP.wood(x,[-42,-2],[38,-2],[44,-14],[-36,-14],'#4a3220');
 BXP.wood(x,[-38,-14],[40,-14],[34,-36],[-44,-36],'#c8b080');x.fillStyle='#8e2a22';x.beginPath();x.moveTo(-14,-14);x.lineTo(40,-14);x.lineTo(35,-33);x.lineTo(-20,-33);x.closePath();x.fill();
 x.fillStyle='#e0d4b4';x.beginPath();x.ellipse(-30,-26,9,5,0,0,TAU);x.fill();BXP.wood(x,[-46,-2],[-40,-2],[-46,-42],[-52,-42],'#3e2a1a');});
PROP.bx_rack=BXP.mk(96,92,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,-4,44,8,0,0,TAU);x.fill();x.fillStyle='#3e2a1a';x.fillRect(-42,-80,6,78);x.fillRect(36,-80,6,78);
 x.fillStyle='#5a3c22';x.fillRect(-42,-74,84,6);x.fillRect(-42,-26,84,6);
 for(let i=0;i<4;i++){const px=-30+i*12;x.strokeStyle='#6b4a2c';x.lineWidth=2.5;x.beginPath();x.moveTo(px,-6);x.lineTo(px+2,-84);x.stroke();x.fillStyle='#b8bcc0';x.beginPath();x.moveTo(px+2,-92);x.lineTo(px+5,-82);x.lineTo(px-1,-82);x.closePath();x.fill();}
 for(let i=0;i<2;i++){const px=20+i*9;x.fillStyle='#c8ccd0';x.fillRect(px-1.5,-70,3,46);x.fillStyle='#5a3c22';x.fillRect(px-5,-24,10,3);x.fillRect(px-1.5,-21,3,9);}
 x.fillStyle='#8e2a22';x.beginPath();x.arc(-36,-36,11,0,TAU);x.fill();x.strokeStyle='#5a3c22';x.lineWidth=2;x.stroke();BXP.claw(x,-36,-36,.42);});
PROP.bx_sacks=BXP.mk(78,46,(x)=>{x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(0,-4,38,8,0,0,TAU);x.fill();
 for(const [sx,sy,s] of [[-18,-4,1],[16,-3,.95],[0,-14,.9]]){x.fillStyle='#c8b48a';x.beginPath();x.ellipse(sx,sy-14*s,15*s,15*s,0,0,TAU);x.fill();x.fillStyle='#a8946a';x.beginPath();x.ellipse(sx+4*s,sy-10*s,9*s,10*s,0,0,TAU);x.fill();
  x.fillStyle='#d8c49a';x.beginPath();x.ellipse(sx-4*s,sy-18*s,7*s,6*s,0,0,TAU);x.fill();x.fillStyle='#8a7450';x.fillRect(sx-3*s,sy-31*s,6*s,5*s);}});
PROP.bx_bench=BXP.mk(116,62,(x)=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(0,-4,56,9,0,0,TAU);x.fill();for(const px of [-46,40])BXP.wood(x,[px,-2],[px+6,-2],[px+6,-34],[px,-34],'#3e2a1a');
 BXP.wood(x,[-54,-32],[50,-32],[58,-44],[-46,-44],'#6b4a2c');x.fillStyle='rgba(255,220,170,.15)';x.fillRect(-46,-44,104,2);
 x.strokeStyle='#c8a468';x.lineWidth=2.5;for(const [cx,cy] of [[-26,-48],[-8,-50],[22,-48]])for(let k=0;k<3;k++){x.beginPath();x.ellipse(cx,cy+k,10-k*2,4-k*.6,0,0,TAU);x.stroke();}
 x.fillStyle='#9a9ea2';x.fillRect(36,-50,14,3);x.fillStyle='#4a3220';x.fillRect(46,-51,8,5);});
/* side doors (extra corridors) count as part of the nearer room, so foes and allies path through them sensibly */
{const _r=dgRegion;dgRegion=function(D,x,y){const g=_r(D,x,y);if(g>=0||!D.def.tpl)return g;for(const c of D.floor){if(c.ra===undefined||x<c.x||x>c.x+c.w||y<c.y||y>c.y+c.h)continue;const A=D.rooms[c.ra],B=D.rooms[c.rb];
  return Math.hypot(x-(A.x+A.w/2),y-(A.y+A.h/2))<Math.hypot(x-(B.x+B.w/2),y-(B.y+B.h/2))?c.ra*2:c.rb*2;}return g;};}
/* walk round barricades, the mill wheel and other solid set pieces instead of into them */
/* ---------- nav grid for painted delves: a 40-unit walk grid with cached flow fields toward each target ----------
   Enemies (and the bot) follow it so they find bridges, doors, side doors and the way round set pieces. Swimmers skip it. */
const DNav={CW:40,
 grid(D){if(D.ng)return D.ng;const b=D.bounds,cw=this.CW,nx=Math.ceil((b.x1-b.x0)/cw),ny=Math.ceil((b.y1-b.y0)/cw),ok=new Uint8Array(nx*ny);const sw=D._sw;D._sw=false;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=b.x0+(i+.5)*cw,y=b.y0+(j+.5)*cw;ok[j*nx+i]=dgWalk(D,x,y,12,7)?1:0;}D._sw=sw;return D.ng={x0:b.x0,y0:b.y0,cw,nx,ny,ok,F:new Map()};},
 cell(g,x,y){const i=Math.floor((x-g.x0)/g.cw),j=Math.floor((y-g.y0)/g.cw);if(i<0||j<0||i>=g.nx||j>=g.ny)return -1;return j*g.nx+i;},
 near(g,c){if(c>=0&&g.ok[c])return c;if(c<0)return -1;const i0=c%g.nx,j0=(c/g.nx)|0;for(let r=1;r<4;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=i0+di,j=j0+dj;if(i<0||j<0||i>=g.nx||j>=g.ny)continue;const k=j*g.nx+i;if(g.ok[k])return k;}return -1;},
 flow(g,t){let f=g.F.get(t);if(f){f.t=G.clk;return f.d;}const N=g.nx*g.ny,d=new Int32Array(N).fill(1e9),q=new Int32Array(N);let h=0,tl=0;d[t]=0;q[tl++]=t;
  while(h<tl){const c=q[h++],i=c%g.nx,j=(c/g.nx)|0,dc=d[c];
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=g.nx||jj>=g.ny)continue;const k=jj*g.nx+ii;if(!g.ok[k])continue;
    if(di&&dj&&(!g.ok[j*g.nx+ii]||!g.ok[jj*g.nx+i]))continue;const nd=dc+(di&&dj?14:10);if(nd<d[k]){d[k]=nd;q[tl++]=k;}}}
  if(g.F.size>10){let ok=null,ot=1e9;for(const [k,v] of g.F)if(v.t<ot){ot=v.t;ok=k;}g.F.delete(ok);}g.F.set(t,{d,t:G.clk});return d;},
 los(D,a,b){const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(L/26);for(let s=1;s<n;s++){const u=s/n;if(!dgWalk(D,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,10,6))return false;}return true;},
 to(D,from,to){const g=this.grid(D),tc=this.near(g,this.cell(g,to.x,to.y)),fc=this.near(g,this.cell(g,from.x,from.y));if(tc<0||fc<0)return null;
  const C=from._nv;if(C&&C.tc===tc&&G.clk-C.t<.22)return C.w;
  let w;if(tc===fc||this.los(D,from,to))w=to;else{const d=this.flow(g,tc);if(d[fc]>=1e9)return null;let c=fc,best=null;
   for(let s=0;s<7;s++){const i=c%g.nx,j=(c/g.nx)|0;let nb=-1,nd=d[c];for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=g.nx||jj>=g.ny)continue;const k=jj*g.nx+ii;if(d[k]<nd){nd=d[k];nb=k;}}
    if(nb<0)break;c=nb;const p={x:g.x0+(c%g.nx+.5)*g.cw,y:g.y0+(((c/g.nx)|0)+.5)*g.cw};if(s===0||this.los(D,from,p))best=p;else break;}
   w=best||to;}
  from._nv={tc,t:G.clk,w};return w;}};
{const _t0=dgTarget;dgTarget=function(D,from,to){if(D.def.tpl&&!(from.def&&from.def.swim)){const w=DNav.to(D,from,to);if(w)return w;}return _t0(D,from,to);};}
{const _t=dgTarget;dgTarget=function(D,from,to){const w=_t(D,from,to);if(D.ng||!D.solG||!D.solG.length)return w;
  for(const b of D.solG){const x0=b.x0-22,x1=b.x1+22,y0=b.y0-16,y1=b.y1+16;
   // does the straight line from->w pass through this block?
   let t0=0,t1=1;const dx=w.x-from.x,dy=w.y-from.y;let hit=true;
   for(const [p,q] of [[-dx,from.x-x0],[dx,x1-from.x],[-dy,from.y-y0],[dy,y1-from.y]]){if(p===0){if(q<0){hit=false;break;}}else{const r=q/p;if(p<0){if(r>t1){hit=false;break;}if(r>t0)t0=r;}else{if(r<t0){hit=false;break;}if(r<t1)t1=r;}}}
   if(!hit||t0>=t1)continue;
   const wide=(b.x1-b.x0)>=(b.y1-b.y0),cy=(b.y0+b.y1)/2,cx=(b.x0+b.x1)/2;
   const opts=wide?[{x:x0-26,y:cy},{x:x1+26,y:cy}]:[{x:cx,y:y0-22},{x:cx,y:y1+22}];
   const ok=opts.filter(o=>dgWalk(D,o.x,o.y,14,7));const L=ok.length?ok:opts;let best=L[0],bd=1e12;
   for(const o of L){const d=Math.hypot(o.x-from.x,o.y-from.y)+Math.hypot(w.x-o.x,w.y-o.y);if(d<bd){bd=d;best=o;}}
   // already level with the end: step past it toward the goal side
   if(wide&&Math.abs(from.x-best.x)<20)return {x:best.x,y:w.y>cy?y1+24:y0-24};if(!wide&&Math.abs(from.y-best.y)<16)return {x:w.x>cx?x1+26:x0-26,y:best.y};
   return best;}
  return w;};}
/* ---- perf: a delve's static backdrop (walls, wall faces, floors, ambient occlusion) is painted once into 512-unit
   chunks at screen resolution and then copied; it used to be repainted, pattern fills and brick lines included, every frame ---- */
const DgBake={CS:512,
 draw(c,base){const D=G.dg;if(window.__nodgbake||!D||!D.ao||!ok(IMG['g:dungeon'])||!ok(IMG['g:'+D.def.floor]))return base(c);
  const sc=Math.max(.3,Math.min(1.5,Math.round(Z*DPR*20)/20)),CS=this.CS;let K=D._bk;if(!K||K.s!==sc){K=D._bk={s:sc,m:new Map()};}
  const cam=G.cam,vw=W/Z,vh=H/Z,x0=Math.floor((cam.x-80)/CS),x1=Math.floor((cam.x+vw)/CS),y0=Math.floor((cam.y-80)/CS),y1=Math.floor((cam.y+vh+80)/CS);
  c.fillStyle=D.def.wall;c.fillRect(cam.x-4,cam.y-4,vw+8,vh+8);let built=0;
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const k=cx+','+cy;let ch=K.m.get(k);
   if(!ch){if(built>=3&&K.m.size)continue;ch=this.build(D,base,cx,cy,sc);K.m.set(k,ch);built++;if(K.m.size>60){const it=K.m.keys();for(let i=0;i<12;i++)K.m.delete(it.next().value);}}
   if(ch.e)continue;c.drawImage(ch,cx*CS,cy*CS,CS+.5,CS+.5);}
  // chunks still waiting for their turn are drawn directly this frame
  if(built>=3)for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++)if(!K.m.has(cx+','+cy)){c.save();c.beginPath();c.rect(cx*CS,cy*CS,CS,CS);c.clip();base(c);c.restore();}},
 build(D,base,cx,cy,sc){const CS=this.CS,b=D.bounds;
  // nothing but wall in this chunk: skip the canvas
  if(cx*CS>b.x1+80||(cx+1)*CS<b.x0-80||cy*CS>b.y1+80||(cy+1)*CS<b.y0-120||!D.floor.some(f=>f.x<(cx+1)*CS&&f.x+f.w>cx*CS&&f.y-80<(cy+1)*CS&&f.y+f.h>cy*CS))return {e:1};
  const cv=document.createElement('canvas');cv.width=cv.height=Math.ceil(CS*sc);const x=cv.getContext('2d');x.setTransform(sc,0,0,sc,-cx*CS*sc,-cy*CS*sc);
  const sv={W,H,Z,cam:G.cam};try{W=CS;H=CS;Z=1;G.cam={x:cx*CS,y:cy*CS};base(x);}finally{W=sv.W;H=sv.H;Z=sv.Z;G.cam=sv.cam;}return cv;}};
{const _g=drawDungeonBase;drawDungeonBase=function(c){DgBake.draw(c,_g);BDelve.ground(c);};}
{const _u=Relic.update.bind(Relic);Relic.update=dt=>{_u(dt);if(G)BDelve.roomTick();};}
