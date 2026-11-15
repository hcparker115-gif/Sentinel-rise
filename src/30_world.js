/* ============================ world generation (seeded) ============================ */
const CH=512;
const REALM_A=['Ashen','Gloaming','Thorned','Sunken','Ember','Mistbound','Hollow','Withered','Silvered','Crowfall'];
const REALM_B=['Hollows','Reach','Wilds','Marches','Weald','Barrens','Vale','Deepwood'];
function realmName(seed){const r=mulberry(seed^0x9e37);return 'The '+rpick(r,REALM_A)+' '+rpick(r,REALM_B);}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const CAMP_TYPES=[
 {id:'goblin',name:'Goblin Camp',mobs:['g_scrapper','g_scrapper','g_slinger','g_pike','g_torch'],boss:'g_warboss'},
 {id:'brigand',name:'Brigand Camp',mobs:['brigand','brigand','brigand','g_slinger'],boss:'mino2'},
 {id:'drow',name:'Drow Outpost',mobs:['d_spear','d_archer','d_rogue','d_mage'],boss:'d_warlord'},
 {id:'cog',name:'Cog Outpost',mobs:['s_scrapper','s_tinker','s_bomb','s_guard'],boss:'s_foreman'}];
let WRLD=null,WID=0;
function segDist(px,py,a,b,c,d){const dx=c-a,dy=d-b,l=dx*dx+dy*dy;let t=l?((px-a)*dx+(py-b)*dy)/l:0;t=clamp(t,0,1);return Math.hypot(px-(a+dx*t),py-(b+dy*t));}
function genWorld(seed,zone){
 const r=mulberry(seed);
 const w={seed,zone:zone||0,id:++WID,name:realmName(seed),entr:[],camps:[],discs:[],paths:[],boss:rpick(r,WORLD_BOSSES)};
 const DGK=Object.keys(DUNGEONS).filter(k=>!DUNGEONS[k].adv&&!DUNGEONS[k].bf),nd=4,types=Array.from({length:nd},(_,i)=>shuffle(DGK.slice(),r)[i%DGK.length]),a0=r()*TAU;
 types.forEach((t,i)=>{const a=a0+i*TAU/nd+(r()-.5)*.7,d=1500+r()*1700;w.entr.push({id:i,type:t,x:Math.cos(a)*d,y:Math.sin(a)*d,cleared:false,prog:0,seed:Math.floor(r()*1e9),major:true});});
 // small themed delves scattered through every ring
 {const ns=12+Math.min(3,zone||0),ks=shuffle(DKIND_K.slice(),r);for(let k=0,tries=0;k<ns&&tries<700;tries++){const a=r()*TAU,d=900+r()*6800,x=Math.cos(a)*d,y=Math.sin(a)*d;if(Math.hypot(x+240,y+150)<760||w.entr.some(e=>Math.hypot(e.x-x,e.y-y)<560))continue;
  w.entr.push({id:w.entr.length,type:rpick(r,DGK),x,y,cleared:false,prog:0,seed:Math.floor(r()*1e9),small:true,kind:ks[k%ks.length],N:3});k++;}}
 // one Sealed Gateway per world, far out: the hardest delve and the richest hoard
 for(let tries=0;tries<200;tries++){const a=r()*TAU,d=5200+r()*2400,x=Math.cos(a)*d,y=Math.sin(a)*d;if(w.entr.some(e=>Math.hypot(e.x-x,e.y-y)<900))continue;
  w.entr.push({id:w.entr.length,type:'gate',x,y,cleared:false,prog:0,seed:Math.floor(r()*1e9),adv:true,N:5,boss:rpick(r,['boss_drow','boss_mino','boss_foreman','boss_goblin','boss_treant'])});break;}
 // ordinary camps in the contested ring, MAJOR camps out in the Hollow-held ring
 const nc=5+(r()<.55?1:0),nm=6;
 for(let i=0,tries=0;i<nc+nm&&tries<400;tries++){
  const major=i>=nc,a=r()*TAU,d=major?3800+r()*3800:1550+r()*2900,x=Math.cos(a)*d,y=Math.sin(a)*d;
  if(w.entr.some(e=>Math.hypot(e.x-x,e.y-y)<(zone===0||zone===3||zone===4?620:480))||w.camps.some(c=>Math.hypot(c.x-x,c.y-y)<(zone===0||zone===3||zone===4?960:700)))continue;
  const type=CAMP_TYPES[Math.floor(r()*CAMP_TYPES.length)];
  w.camps.push({x,y,type,seed:Math.floor(r()*1e9),cleared:false,major});i++;
 }
 if(typeof BCamps!=='undefined')BCamps.assign(w);if(typeof BDelve!=='undefined')BDelve.assign(w); // painted camps and delve layouts (zones that have them) // Beaconward: painted camps and delve layouts
 for(const e of w.entr)w.discs.push({x:e.x,y:e.y,r:e.small?190:250,b:3});
 for(const c of w.camps)w.discs.push({x:c.x,y:c.y,r:c.bc?(c.major?300:260):c.major?270:190,b:4});
 // winding dirt paths from the start to every point of interest
 for(const p of [...w.entr,...w.camps]){
  const L=Math.hypot(p.x,p.y),nx=-p.y/L,ny=p.x/L,off=(r()-.5)*L*.35;
  const P=[[0,0],[p.x*.5+nx*off,p.y*.5+ny*off],[p.x,p.y]];P.main=!!(p.major&&!p.small);w.paths.push(P);
 }
 Terrain.gen(w,r);
 Watch.gen(w,r);
 return w;
}
const _bw=[0,0,0,0,0];
function biomeW(x,y,o){
 o=o||_bw;const s=WRLD.seed,d0=Math.hypot(x,y),far=smooth(260,760,d0);
 const wet=fbm(x/1500+11.3,y/1500+4.7,s),wood=fbm(x/1200+3.1,y/1200+9.2,s+101),ru=fbm(x/950+7.7,y/950+1.9,s+202);
 let m=smooth(.55,.67,wet)*far,f=smooth(.5,.62,wood)*far*(1-m),q=smooth(.64,.74,ru)*far*(1-m)*(1-f*.6);
 // campaign zone: one biome dominates the map
 const zb=WRLD.zone||0;
 if(zb===0){f*=.4;m*=.35;q*=.25;}
 else if(zb===1){f=Math.min(1,f*1.4+.5*far);m*=.45;q*=.35;}
 else if(zb===2){m=Math.min(1,m*1.4+.48*far);f*=.5;q*=.35;}
 else{q=Math.min(1,q*1.4+.52*far);m*=zb===3?.15:.4;f*=zb===3?.15:.4;}
 {const sum=m+f+q;if(sum>1){m/=sum;f/=sum;q/=sum;}}
 let wf=f,wm=m,wr=q,wme=Math.max(0,1-f-m-q),wp=0;
 for(const dsc of WRLD.discs){const dd=Math.hypot(x-dsc.x,y-dsc.y);if(dd<dsc.r){const k=smooth(dsc.r,dsc.r*.6,dd);
   wf*=1-k;wm*=1-k;wme*=1-k;wr*=(dsc.b===3?1:1-k);if(dsc.b===3)wr=Math.max(wr,k);else wp=Math.max(wp,k);}}
 let pd=1e9;const z0=zb!==1;for(const P of WRLD.paths){if(z0&&!P.main)continue;for(let i=0;i<2;i++){const dd=segDist(x,y,P[i][0],P[i][1],P[i+1][0],P[i+1][1]);if(dd<pd)pd=dd;}}
 if(z0){if(pd<52)wp=Math.max(wp,smooth(52,22,pd));wp=Math.max(wp,smooth(230,150,d0));}
 else if(pd<70)wp=Math.max(wp,smooth(70,34,pd));
 o[0]=wme;o[1]=wf;o[2]=wm;o[3]=wr;o[4]=wp;return o;
}
function biomeAt(x,y){const b=biomeW(x,y);let bi=0;for(let i=1;i<4;i++)if(b[i]>b[bi])bi=i;return bi;}

/* ---- ground: 512px chunks cached, biome textures alpha-blended ---- */
const chunkCache=new Map();let frameNo=0;
/* Z01 Beaconward Fields grade: brighter sunlit grass (#7A8543 target) and pale limestone roads (#C7BC9E) */
const ZT={};
function zTex(n){
 if(WRLD.zone===1){const m={meadow:'mud',forest:'moss',path:'slate',ruins:'slate',marsh:'water'}[n],im=m&&IMG['f2g:'+m];if(im&&im.ok)return im;}
 if(WRLD.zone===2){const m={meadow:'moss',forest:'litter',path:'earth',ruins:'moss',marsh:'litter'}[n],im=m&&IMG['f3g:'+m];if(im&&im.ok)return im;}
 if(WRLD.zone!==1){const m={meadow:'meadow',forest:'forest',path:'dirt',ruins:'moss',marsh:'leaf'}[n],im=m&&IMG['f1g:'+m];if(im&&im.ok)return im;}
 if(n!=='meadow'&&n!=='path'&&n!=='forest'&&n!=='marsh'&&n!=='ruins')return IMG['g:'+n];
 const zk=n+(n==='ruins'&&WRLD.zone===3?'c':'')+(WRLD.zone===1?'h':'');if(ZT[zk])return ZT[zk];const im=IMG['g:'+n],c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
 /* Hollowroot Wilds: no green grass — wet dark mud, slate and pools */
 if(WRLD.zone===1){x.globalCompositeOperation='saturation';x.fillStyle='#808080';x.fillRect(0,0,c.width,c.height);
  const T={meadow:['#584c40','rgba(60,70,80,.2)'],forest:['#4e463c','rgba(40,60,70,.25)'],marsh:['#3e4a48','rgba(50,120,120,.4)'],ruins:['#4e535a','rgba(50,60,75,.2)'],path:['#5e5244','rgba(40,40,50,.12)']}[n];
  x.globalCompositeOperation='source-over';x.globalAlpha=.58;x.fillStyle=T[0];x.fillRect(0,0,c.width,c.height);x.globalAlpha=1;x.globalCompositeOperation='overlay';x.fillStyle=T[1];x.fillRect(0,0,c.width,c.height);
  x.globalCompositeOperation='source-over';return ZT[zk]=c;}
 if(n==='meadow'){x.globalCompositeOperation='overlay';x.fillStyle='rgba(170,170,60,.55)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,240,150,.35)';x.fillRect(0,0,c.width,c.height);}
 else if(n==='forest'){x.globalCompositeOperation='overlay';x.fillStyle='rgba(30,95,80,.6)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='soft-light';x.fillStyle='rgba(121,99,67,.35)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='multiply';x.fillStyle='rgba(140,170,160,.5)';x.fillRect(0,0,c.width,c.height);}
 else if(n==='marsh'){x.globalCompositeOperation='overlay';x.fillStyle='rgba(55,110,108,.62)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='soft-light';x.fillStyle='rgba(126,137,99,.4)';x.fillRect(0,0,c.width,c.height);}
 else if(n==='ruins'&&WRLD.zone===3){x.globalCompositeOperation='overlay';x.fillStyle='rgba(70,52,44,.75)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='soft-light';x.fillStyle='rgba(240,140,60,.22)';x.fillRect(0,0,c.width,c.height);}
 else if(n==='ruins'){x.globalCompositeOperation='overlay';x.fillStyle='rgba(104,111,120,.65)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='soft-light';x.fillStyle='rgba(176,180,177,.35)';x.fillRect(0,0,c.width,c.height);}
 else{x.globalCompositeOperation='source-over';x.fillStyle='rgba(205,194,160,.62)';x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='overlay';x.globalAlpha=.55;x.drawImage(im,0,0);x.globalAlpha=1;x.globalCompositeOperation='soft-light';x.fillStyle='rgba(255,250,225,.35)';x.fillRect(0,0,c.width,c.height);}
 x.globalCompositeOperation='source-over';return ZT[zk]=c;
}
function buildChunk(cx,cy){
 const c=document.createElement('canvas');c.width=c.height=CH;const x=c.getContext('2d');
 const Z0=WRLD.zone===0,Z2=WRLD.zone===2,N=64,cell=CH/N,ox=cx*CH,oy=cy*CH,ww=[new Float32Array(N*N),new Float32Array(N*N),new Float32Array(N*N),new Float32Array(N*N),new Float32Array(N*N)];
 const o=[0,0,0,0,0],mx=[0,0,0,0,0];
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const wx=ox+(i+.5)*cell,wy=oy+(j+.5)*cell;biomeW(wx,wy,o);const n=vnoise(wx/46,wy/46,WRLD.seed+5)-.5;
  if(Z0){const n2=vnoise(wx/15,wy/15,WRLD.seed+9)-.5,gv=f1Grove(wx,wy);o[1]=Math.max(o[1],smooth(.47,.6,gv)*.9*(1-o[4]),smooth(.56,.74,fbm(wx/420+3.3,wy/420+8.1,WRLD.seed+404))*.4);o[4]=o[4]>.02?clamp((o[4]+n2*.32-.5)*1.4+.5,0,1):0;}
  if(Z2){o[1]=Math.max(o[1],o[2]);o[2]=0;o[3]*=.5;}
  for(let b=0;b<5;b++){let v=o[b];if(b>0)v=clamp((v+n*(Z2?.16:.28)-.5)*(Z2?(b===4?2.2:1.15):Z0&&b===1?1.6:3.2)+.5,0,1)*(v>.02?1:0);ww[b][j*N+i]=v;if(v>mx[b])mx[b]=v;}
 }
 const names=['meadow','forest','marsh','ruins','path'];
 const pat=n=>x.createPattern(zTex(n),'repeat');
 x.fillStyle=pat('meadow');x.fillRect(0,0,CH,CH);
 const mc=document.createElement('canvas');mc.width=mc.height=N;const mxc=mc.getContext('2d');
 const tc=document.createElement('canvas');tc.width=tc.height=CH;const tx=tc.getContext('2d');
 const order=[2,1,3,4];
 for(const b of order){
  if(mx[b]<.02)continue;
  const id=mxc.createImageData(N,N);for(let k=0;k<N*N;k++){id.data[k*4]=255;id.data[k*4+1]=255;id.data[k*4+2]=255;id.data[k*4+3]=Math.round(ww[b][k]*255);}
  mxc.putImageData(id,0,0);
  tx.globalCompositeOperation='source-over';tx.clearRect(0,0,CH,CH);tx.imageSmoothingEnabled=true;tx.drawImage(mc,0,0,CH,CH);
  tx.globalCompositeOperation='source-in';tx.fillStyle=pat(names[b]);tx.fillRect(0,0,CH,CH);
  x.drawImage(tc,0,0);
 }
 if(Z0)f1Ground(x,cx,cy,ww[4],N,tc,tx,pat);
 if(WRLD.zone===2)HW.ground(x,cx,cy,ww[4],N);
 // Hollowroot Wilds: painted mud / slate / pool patches stamped into the ground
 if(WRLD.zone===1){const s=WRLD.seed+77,n=2+Math.floor(hash2(cx,cy,s)*2.6);for(let i=0;i<n;i++){const im=PROP[['v_mud','v_pool','v_mud','v_shelf','v_pool','v_bank'][Math.floor(hash2(cx,cy,s+i*7+1)*6)]]||PROP['g2_0'+Math.floor(hash2(cx,cy,s+i*7+1)*9)];if(!im)continue;
   const sc=.55+hash2(cx,cy,s+i*7+2)*.35,w=im.width*sc,h=im.height*sc,px=hash2(cx,cy,s+i*7+3)*Math.max(0,CH-w),py=hash2(cx,cy,s+i*7+4)*Math.max(0,CH-h);x.globalAlpha=.92;x.drawImage(im,px,py,w,h);x.globalAlpha=1;}}
 // warm dark-fantasy grade baked in (cooler in the Wilds)
 x.globalCompositeOperation='multiply';x.fillStyle=WRLD.zone===1?'#adb5b2':Z0?'#f1ead6':['','','#e6e8d6','#e4cdb0','#d2d4dc'][WRLD.zone]||'#e0d3b2';x.fillRect(0,0,CH,CH);
 x.globalCompositeOperation='soft-light';x.fillStyle=Z0?'rgba(60,40,20,.16)':'rgba(60,40,20,.35)';x.fillRect(0,0,CH,CH);x.globalCompositeOperation='source-over';
 return c;
}
let chunkBudget=1;
function chunkReady(cx,cy){const e=chunkCache.get(cx+','+cy);return !!(e&&e.ver===WORLD_VER&&e.wid===WRLD.id);}
function getChunk(cx,cy,force){
 const k=cx+','+cy;let e=chunkCache.get(k);
 if(e&&e.ver===WORLD_VER&&e.wid===WRLD.id){e.u=frameNo;return e.c;}
 if(!TEXN.every(n=>ok(IMG['g:'+n])))return null;
 if(WRLD.zone===1&&!F2T.every(n=>ok(IMG['f2g:'+n])))return null;
 if(WRLD.zone===2){if(!HW.req)HW.want(true);if(!F3T.every(n=>ok(IMG['f3g:'+n])))return null;}
 else if(WRLD.zone!==1&&!F1T.every(n=>ok(IMG['f1g:'+n])))return null;
 if(!force&&chunkBudget<=0)return e?e.c:null;   // time-slice: at most one rebuild per frame, stale chunk (or null) meanwhile
 chunkBudget--;
 e={c:buildChunk(cx,cy),ver:WORLD_VER,wid:WRLD.id,u:frameNo};chunkCache.set(k,e);
 if(chunkCache.size>72){let ok_=null,mn=1e12;for(const [kk,v] of chunkCache)if(v.u<mn){mn=v.u;ok_=kk;}chunkCache.delete(ok_);}
 return e.c;
}

/* ---- props (biome aware, deterministic per seed) ---- */
const PSPEC={
 cinder:[['z_basalt',3,.9],['z_slag',3,.9],['z_shrub',2,.9],['z_cart',.8,.9],['z_anvil',.8,.9],['z_rack',.8,.9],['z_pipe',1,.9],['z_orecrate',1,.9],['z_rubble',1,.9]],
 meadow:[['z_oak',3.2,1.15],['z_birch',2.6,1.15],['z_stone',2.4,1.05],['z_fence',1.1,.95],['z_wheat',1.3,1.0],['z_wagon',.3,.95],['z_crate',.5,.9],['z_lantern',.4,.95],['z_banner',.35,.95],['p_bush',3,.8],['p_rock2',1,.8],['p_stump',.5,.8],['p_log',.5,.8]],
 forest:[['z_oak2',3.4,.95],['z_conifer',4.2,.95],['z_fern',4,.95],['z_log',1.6,.95],['z_column',.9,.95],['z_rootarch',.8,.95],['z_marker',.7,.95],['z_lamp2',.4,.95],['p_mush2',1,.75],['p_mossrock',1.2,.8]],
 marsh:[['z_willow',2.6,.95],['z_reeds',5,.95],['z_stump',2.2,.95],['z_post',1.6,.95],['z_lamp',.5,.95],['z_rail',.5,.95],['z_basket',.5,.95],['z_culvert',.6,.95],['p_dead',1,.85],['p_mush2',1,.75]],
 hollow:[['h_oak',2.2,.85],['h_deadtree',1.5,.85],['h_pine',2.6,.85],['h_hollow',1,.85],['h_stump',1.2,.95],['h_log',1,.95],['h_roots',.9,.95],['h_boulder',1,.9],['h_rocks',1,.9],['h_thorn',1.2,.95],['h_fern',2.2,.95],['h_grass',2.4,.95],['h_mush',1.1,.95],['h_branches',1,.95]],
 ruins:[['z_rubble',3,.9],['z_buttress',2,.9],['z_crystal',1.5,.9],['z_pillar',2,.9],['z_barricade',1.5,.9],['z_case',1,.9],['z_relief',1.5,.9],['z_bnrpole',1,.9],['p_rock3',1,.8],['p_dead',.6,.8]]};
const PDENS=[.15,.5,.3,.32],PCELL=150;
/* Beaconward Fields: trees gather in groves with open meadow between them; paths and clearings stay open */
const F1_GROVE=[['f1_oak',3,1],['f1_pine',3.2,1],['f1_birch',2.2,1],['f1_apple',.5,.95],['f1_bush',1.5,.8],['f1_fern',1.1,.75],['f1_stump',.45,.75],['f1_log',.55,.8],['f1_roots',.45,.8],['f1_rock',.55,.72]];
const F1_MEADOW=[['f1_oak',1.1,1],['f1_birch',.9,1],['f1_apple',.8,.95],['f1_pine',.5,1],['f1_bush',2,.8],['f1_rock',1.1,.72],['f1_flowers',1.2,.7],['f1_tuft',.9,.8],['f1_stump',.35,.75],['f1_log',.3,.8]];
const F1_TREE=new Set(['f1_oak','f1_pine','f1_birch','f1_apple','v_hard','v_pine','v_snag','v_sap']);
const V_GROVE=[['v_hard',3,1],['v_pine',3.2,1],['v_snag',1.4,1],['v_fern',1.6,.85],['v_roots',1,.9],['v_reed',1.2,.9],['v_rock',.6,.8],['v_stump',.35,.8]];
const V_OPEN=[['v_snag',1.4,1],['v_hard',.7,.95],['v_pine',.5,.95],['v_reed',2.6,.9],['v_fern',1.4,.85],['v_rock',1.3,.85],['v_roots',1.1,.9],['v_sap',.7,.95],['v_logs',.4,.9]];
function f1Grove(x,y){const d=Math.hypot(x,y);return fbm(x/950+5.3,y/950+2.1,WRLD.seed+303)*smooth(300,900,d);}
function f1Pick(list,u){let tot=0;for(const o of list)tot+=o[1];let r=u*tot;for(const o of list){r-=o[1];if(r<=0)return o;}return list[0];}
/* ground detail baked into each chunk: leaf litter and shade under trees, grass tufts and flowers in the meadow */
function f1Ground(x,cx,cy,pw,N,tc,tx,pat){
 const ox=cx*CH,oy=cy*CH,s=WRLD.seed,c0=Math.floor(ox/PCELL)-2,c1=Math.floor((ox+CH)/PCELL)+2,r0=Math.floor(oy/PCELL)-2,r1=Math.floor((oy+CH)/PCELL)+2,trees=[];
 for(let i=c0;i<=c1;i++)for(let j=r0;j<=r1;j++){const p=cellProp(i,j);if(p&&F1_TREE.has(p.n))trees.push(p);}
 if(trees.length){
  tx.globalCompositeOperation='source-over';tx.clearRect(0,0,CH,CH);
  for(const p of trees){const R=(p.n==='f1_birch'?70:p.n==='f1_pine'?84:100)*p.sc,X=p.x-ox,Y=p.y-oy-6,g=tx.createRadialGradient(X,Y,R*.15,X,Y,R*1.15);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');tx.fillStyle=g;tx.beginPath();tx.ellipse(X,Y,R*1.15,R*.62,0,0,TAU);tx.fill();}
  tx.globalCompositeOperation='source-in';tx.fillStyle=pat('marsh');tx.fillRect(0,0,CH,CH);x.globalAlpha=.7;x.drawImage(tc,0,0);x.globalAlpha=1;
  for(const p of trees){const R=(p.n==='f1_birch'?46:p.n==='f1_pine'?58:70)*p.sc,X=p.x-ox+8,Y=p.y-oy,g=x.createRadialGradient(X,Y,2,X,Y,R*1.25);g.addColorStop(0,'rgba(18,34,10,.34)');g.addColorStop(1,'rgba(18,34,10,0)');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,R*1.25,R*.6,0,0,TAU);x.fill();}
 }
 // undergrowth: small tufts, flowers and ferns flat on the ground (never on the dirt paths)
 const K=['f1_tuft','f1_flowers','f1_fern','f1_tuft','f1_bush'],n=7+Math.floor(hash2(cx,cy,s+61)*6);
 for(let i=0;i<n;i++){const u=hash2(cx,cy,s+70+i*5),v=hash2(cx,cy,s+71+i*5),px=u*CH,py=v*CH,wx=ox+px,wy=oy+py;
  const pi=Math.min(N-1,Math.floor(v*N))*N+Math.min(N-1,Math.floor(u*N));if(pw[pi]>.15||inClearing(wx,wy)||Terrain.inMountain(wx,wy,30))continue;
  const gv=f1Grove(wx,wy),k=K[Math.floor(hash2(cx,cy,s+72+i*5)*(gv>.5?5:4))],im=PROP[k];if(!im)continue;
  const sc=(.3+hash2(cx,cy,s+73+i*5)*.2)*PS,w=im.width*sc,h=im.height*sc;if(px<w/2+2||px>CH-w/2-2||py<h+2||py>CH-2)continue;x.save();x.translate(px,py);if(hash2(cx,cy,s+74+i*5)<.5)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore();}
}
let propCache=new Map();
function cellProp(cx,cy){
 const k=cx+','+cy;let v=propCache.get(k);if(v!==undefined)return v;
 v=null;const s=WRLD.seed;
 if(hash2(cx,cy,s+1)<1){
  const x=(cx+.15+hash2(cx,cy,s+2)*.7)*PCELL,y=(cy+.15+hash2(cx,cy,s+3)*.7)*PCELL,bi=biomeAt(x,y);
  if(WRLD.zone===0||WRLD.zone===1){const Z1=WRLD.zone===1,gv=f1Grove(x,y),pr=gv>.6?.66:gv>.5?.42:Z1?.2:.13;
   if(hash2(cx,cy,s+4)<pr&&!inClearing(x,y)&&!Terrain.inMountain(x,y,40)&&biomeW(x,y)[4]<(Z1?.2:.3)){const pk=f1Pick(Z1?(gv>.5?V_GROVE:V_OPEN):gv>.5?F1_GROVE:F1_MEADOW,hash2(cx,cy,s+5));v={x,y,n:pk[0],sc:pk[2]*(.86+hash2(cx,cy,s+6)*.28),fl:hash2(cx,cy,s+7)<.5};if(v.n==='f1_oak'&&!Z1&&typeof Oaks!=='undefined'){v.ov=Oaks.pick(hash2(cx,cy,s+8));v.rv=Math.floor(hash2(cx,cy,s+9)*8);if(OAKS[v.ov].views)v.fl=false;}}}
  else if(WRLD.zone===2){if(hash2(cx,cy,s+4)<HW.dens[bi]&&!inClearing(x,y)&&!Terrain.inMountain(x,y,40)&&biomeW(x,y)[4]<.3){const pk=HW.pickList(bi,hash2(cx,cy,s+5));v={x,y,n:'hw_'+pk[0],sc:.86+hash2(cx,cy,s+6)*.28,fl:hash2(cx,cy,s+7)<.5};}}
  else if(hash2(cx,cy,s+4)<(WRLD.zone===1?Math.max(.42,PDENS[bi]):PDENS[bi])&&!inClearing(x,y)&&!Terrain.inMountain(x,y,40)){
   const bw=biomeW(x,y);if(bw[4]<.35){
    const list=WRLD.zone===1?PSPEC.hollow:(bi===3&&WRLD.zone===3)?PSPEC.cinder:PSPEC[BIOMES[bi]];let tot=0;for(const o of list)tot+=o[1];let r=hash2(cx,cy,s+5)*tot,pk=list[0];for(const o of list){r-=o[1];if(r<=0){pk=o;break;}}
    v={x,y,n:pk[0],sc:pk[2]*(.88+hash2(cx,cy,s+6)*.26),fl:hash2(cx,cy,s+7)<.5};}}
 }
 propCache.set(k,v);if(propCache.size>6000)propCache=new Map();return v;
}
function inClearing(x,y){
 if(x*x+y*y<170*170)return true;
 for(const e of WRLD.entr)if(Math.hypot(x-e.x,y-e.y)<170)return true;
 for(const c of WRLD.camps)if(c.bc?Math.hypot(x-c.x,(y-c.y)*1.3)<(c.major?350:310):Math.hypot(x-c.x,y-c.y)<140)return true;
 for(const q of WRLD.watch||[])if(Math.hypot(x-q.x,y-q.y)<170)return true;
 return false;
}

/* ============================ camps (world points of interest) ============================ */
function spawnCampEnemies(c){
 const r=mulberry(c.seed^0x77);
 const n=c.major?10+Math.floor(r()*4):4+Math.floor(r()*3);
 if(c.major){for(let k=0;k<2;k++){const a=r()*TAU;G.enemies.push(makeEnemy(rpick(r,BIOME_ELITE[BIOMES[Math.max(0,Math.min(3,biomeAt(c.x,c.y)))]]),c.x+Math.cos(a)*90,c.y+Math.sin(a)*60,{camp:c,dormant:true,wake:340,hsMul:1.6}));}}
 for(let i=0;i<n;i++){
  const a=r()*TAU,d=40+r()*(c.major?170:110),id=rpick(r,c.type.mobs);
  G.enemies.push(makeEnemy(id,c.x+Math.cos(a)*d,c.y+Math.sin(a)*d*.8,{camp:c,dormant:true,wake:300,hsMul:c.major?1.45:1.15}));
 }
 const bossE=makeEnemy(c.type.boss,c.x,c.y-10,{camp:c,dormant:true,wake:300,hsMul:c.major?2.2:1,elite:true});G.enemies.push(bossE);c.leader=bossE;
}
function placeCamps(){
 for(const c of WRLD.camps){
  const r=mulberry(c.seed);c.props=[];c.chestDone=false;
  const add=(n,dx,dy,sc)=>c.props.push({n,x:c.x+dx,y:c.y+dy,sc:sc||.85,fl:r()<.5});
  if(c.major){add('p_banner',110,-60,1);add('p_banner',-130,30,1);add('p_brazier',-40,90,.85);add('p_crate',130,60,.8);add('p_barrel',150,20,.75);add('p_bones',-90,-80,.8);}
  add('p_banner',-70,-40,.9);add('p_brazier',60,-30,.8);add('p_barrel',-100,20,.75);add('p_barrel',-78,38,.7);add('p_crate',90,40,.75);add('p_bones',20,60,.8);add('p_crate',-30,70,.7);
  spawnCampEnemies(c);
 }
}

/* ============================ instanced dungeons ============================ */
function rectsOverlap(a,b,m){return a.x-m<b.x+b.w&&a.x+a.w+m>b.x&&a.y-m<b.y+b.h&&a.y+a.h+m>b.y;}
function genDungeon(entr,tier){
 if(typeof Wilds!=='undefined')Wilds.inGate=!!(entr&&entr.adv);
 const def=DUNGEONS[entr.type],r=mulberry(entr.seed);
 const rooms=[],corr=[],N=entr.N||4,sm=entr.small?.85:1;
 for(let i=0;i<N;i++){
  const last=i===N-1,w=Math.round((last?1040:660+r()*320)*sm),h=Math.round((last?800:520+r()*260)*sm);
  if(i===0){rooms.push({x:-w/2,y:-h/2,w,h,i});continue;}
  const pv=rooms[i-1];let placed=false;
  const dirs=shuffle(i===1?['r','d','u']:['r','d','u','l'],r);
  for(const dir of dirs){
   const gap=210+Math.round(r()*110),cw=140;let room,cr;
   if(dir==='r'){room={x:pv.x+pv.w+gap,y:pv.y+pv.h/2-h/2+(r()-.5)*160,w,h,i};const y0=Math.max(pv.y+90,room.y+90),y1=Math.min(pv.y+pv.h-90,room.y+room.h-90),cy=(y0+y1)/2;cr={x:pv.x+pv.w-2,y:cy-cw/2,w:gap+4,h:cw};}
   else if(dir==='l'){room={x:pv.x-gap-w,y:pv.y+pv.h/2-h/2+(r()-.5)*160,w,h,i};const y0=Math.max(pv.y+90,room.y+90),y1=Math.min(pv.y+pv.h-90,room.y+room.h-90),cy=(y0+y1)/2;cr={x:room.x+room.w-2,y:cy-cw/2,w:gap+4,h:cw};}
   else if(dir==='d'){room={x:pv.x+pv.w/2-w/2+(r()-.5)*160,y:pv.y+pv.h+gap,w,h,i};const x0=Math.max(pv.x+90,room.x+90),x1=Math.min(pv.x+pv.w-90,room.x+room.w-90),cx=(x0+x1)/2;cr={x:cx-cw/2,y:pv.y+pv.h-2,w:cw,h:gap+4};}
   else{room={x:pv.x+pv.w/2-w/2+(r()-.5)*160,y:pv.y-gap-h,w,h,i};const x0=Math.max(pv.x+90,room.x+90),x1=Math.min(pv.x+pv.w-90,room.x+room.w-90),cx=(x0+x1)/2;cr={x:cx-cw/2,y:room.y+room.h-2,w:cw,h:gap+4};}
   if(rooms.some(o=>rectsOverlap(room,o,120))||corr.some(o=>rectsOverlap(room,o,60)))continue;
   rooms.push(room);corr.push(cr);placed=true;break;
  }
  if(!placed){const room={x:pv.x+pv.w+260,y:pv.y,w,h,i};rooms.push(room);corr.push({x:pv.x+pv.w-2,y:pv.y+pv.h/2-70,w:264,h:140});}
 }
 let xcorr=[];if(def.tpl&&typeof BDelve!=='undefined'){const T=BDelve.layout(def,entr,r);rooms.length=0;corr.length=0;rooms.push(...T.rooms);corr.push(...T.corr);xcorr=T.xcorr;}
 const floor=[...rooms,...corr,...xcorr];
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const f of floor){x0=Math.min(x0,f.x);y0=Math.min(y0,f.y);x1=Math.max(x1,f.x+f.w);y1=Math.max(y1,f.y+f.h);}
 const D={def,entr,rooms,corr,floor,bounds:{x0:x0-160,y0:y0-160,x1:x1+160,y1:y1+160},torches:[],props:[],chests:[],mobs:[],tier,bossDead:false,cleared:false,seed:entr.seed};
 const rr=rooms[0];D.start={x:rr.x+rr.w/2,y:rr.y+rr.h/2+30};D.exit={x:rr.x+rr.w/2,y:rr.y+rr.h/2-40,r:70,prog:0};
 rooms.forEach((rm,i)=>{
  for(let tx=rm.x+130;tx<rm.x+rm.w-60;tx+=230+r()*90)D.torches.push({x:tx,y:rm.y+4,ph:r()*TAU});
  const np=i===0?3:6+Math.floor(r()*4);
  for(let k=0;k<np;k++){const n=rpick(r,def.props);D.props.push({n,x:rm.x+80+r()*(rm.w-160),y:rm.y+110+r()*(rm.h-170),sc:(n==='p_web'?1:.8)+r()*.1,fl:r()<.5,room:i});}
  if(i===N-1){for(const px of [rm.x+70,rm.x+rm.w-70])D.props.push({n:'p_brazier',x:px,y:rm.y+90,sc:.85,room:i,light:def.torch});}
 });
 if(def.tpl&&typeof BDelve!=='undefined')BDelve.dress(D,r);
 Threat.genTraps(D,r);
 return D;
}
const dgIn=(D,x,y)=>{for(const f of D.floor)if(x>=f.x&&x<=f.x+f.w&&y>=f.y&&y<=f.y+f.h)return true;return false;};
/* water in painted delves blocks walking unless a bridge crosses it (swimmers, D._sw, may enter) */
function dgWet(D,x,y){for(const w of D.wat)if(x>w.x0&&x<w.x1&&y>w.y0&&y<w.y1){for(const b of D.brg)if(x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1)return false;return true;}return false;}
function dgWalk(D,x,y,rx,ry){rx=rx||12;ry=ry||7;if(D.wat&&!D._sw&&(dgWet(D,x,y)||dgWet(D,x-rx*.6,y)||dgWet(D,x+rx*.6,y)||dgWet(D,x,y+ry*.5)))return false;if(D.sol)for(const s of D.sol)if(Math.abs(x-s.x)<s.w/2+rx*.5&&Math.abs(y-s.y)<s.h/2+ry*.5)return false;return dgIn(D,x-rx,y)&&dgIn(D,x+rx,y)&&dgIn(D,x,y-ry)&&dgIn(D,x,y+ry*.6);}
function dgRoomAt(D,x,y){for(const r of D.rooms)if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)return r.i;return -1;}
function dgBake(D){
 // soft inner shadow mask, rendered at 1/4 scale
 const S=.25,b=D.bounds,w=Math.ceil((b.x1-b.x0)*S),h=Math.ceil((b.y1-b.y0)*S);
 const m=document.createElement('canvas');m.width=w;m.height=h;const x=m.getContext('2d');x.fillStyle='#fff';
 for(const f of D.floor)x.fillRect((f.x-b.x0)*S,(f.y-b.y0)*S,f.w*S,f.h*S);
 const bl=document.createElement('canvas');bl.width=w;bl.height=h;const y_=bl.getContext('2d');
 let hasF=('filter' in y_);
 if(hasF){y_.filter='blur(7px)';y_.drawImage(m,0,0);y_.filter='none';}
 else{for(let dx=-6;dx<=6;dx+=3)for(let dy=-6;dy<=6;dy+=3){y_.globalAlpha=.1;y_.drawImage(m,dx,dy);}y_.globalAlpha=1;}
 const ao=document.createElement('canvas');ao.width=w;ao.height=h;const a=ao.getContext('2d');
 a.fillStyle='#000';a.fillRect(0,0,w,h);a.globalCompositeOperation='destination-out';a.drawImage(bl,0,0);a.globalCompositeOperation='destination-in';a.drawImage(m,0,0);
 D.ao=ao;
}
function populateDungeon(D,noMobs){
 if(D.def.tpl&&typeof BDelve!=='undefined')return BDelve.populate(D,noMobs);
 const r=mulberry(D.seed^0x5bd1),def=D.def,G_=G;
 const effT=G.t+D.tier;
 const sm=D.entr.small,adv=!!D.entr.adv,nest=D.entr.kind==='nest',nMob=i=>Math.round(((adv?[0,10,12,13,11]:[0,7,10,8])[i]+Math.floor(G.t/150))*(nest?1.8:1)*(sm?.85:1)),AH=adv?1.7:1,AD=adv?1.6:1;
 D.rooms.forEach((rm,i)=>{
  if(i===0)return;
  const last=i===D.rooms.length-1,n=noMobs?0:nMob(i);
  for(let k=0;k<n;k++){
   const id=rpick(r,def.mobs);
   G.enemies.push(makeEnemy(id,rm.x+90+r()*(rm.w-180),rm.y+120+r()*(rm.h-200),{dg:true,room:i,dormant:true,wake:1,hsMul:1.35*AH,dmgMul:1.25*AD,tier:D.tier}));
  }
  if(adv&&!last&&!noMobs){for(let q=0;q<(i>=3?2:1);q++)G.enemies.push(makeEnemy(rpick(r,['d_warlord','s_foreman','mino2','g_warboss']),rm.x+rm.w*(.35+.3*q),rm.y+rm.h/2,{dg:true,room:i,dormant:true,wake:1,hsMul:1.6*AH,dmgMul:1.3*AD,tier:D.tier}));}
  if(i===2&&!noMobs&&!adv&&!(sm&&last)){G.enemies.push(makeEnemy(def.elite,rm.x+rm.w/2,rm.y+rm.h/2,{dg:true,room:i,dormant:true,wake:1,hsMul:1.35,dmgMul:1.25,tier:D.tier}));}
  if(last&&!noMobs&&sm){D.boss=makeEnemy(def.elite,rm.x+rm.w/2,rm.y+rm.h*.4,{dg:true,room:i,dormant:true,wake:1,dmgMul:1.25,tier:D.tier,isDgBoss:true,hsMul:2.6});D.boss.keeper=true;G.enemies.push(D.boss);}
  else if(last&&!noMobs){D.boss=makeEnemy(D.entr.boss||def.boss,rm.x+rm.w/2,rm.y+rm.h*.4,{dg:true,room:i,dormant:true,wake:1,dmgMul:1.15*(adv?1.6:1),tier:D.tier,isDgBoss:true,hsMul:.5*(adv?1.9:1)});G.enemies.push(D.boss);}
 });
 // chests: stronger the deeper you go
 const R=D.rooms;
 D.chests.push({x:R[1].x+R[1].w*.5+r()*80-40,y:R[1].y+R[1].h-90,kind:'chest',n:1,min:1,boost:.3,dg:true});
 D.chests.push({x:R[2].x+R[2].w*.7,y:R[2].y+R[2].h-90,kind:'chest',n:2,min:2,boost:.5,dg:true});
 D.chests.push({x:R[0].x+R[0].w-120,y:R[0].y+R[0].h-80,kind:'chest',n:1,min:0,boost:.2,dg:true});
 if(D.entr.adv)for(let i=1;i<R.length-1;i++)D.chests.push({x:R[i].x+R[i].w*.3,y:R[i].y+R[i].h-90,kind:'chest',n:2,min:2,boost:.9,dg:true});
}
