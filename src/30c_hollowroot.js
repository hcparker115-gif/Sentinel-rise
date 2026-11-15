/* ============================ Hollowroot Wilds kit (zone 3) ============================
   An ancient wood: painted oaks, beeches, yews and pines over moss, leaf litter, bare earth and stone, with roots,
   logs, standing stones, terrain set pieces and eight one-off landmarks. The ridges that are mountains elsewhere are
   hyper-dense woods here: a pile of small trees no one can walk through. The kit loads only when a run needs it. */
const HWMETA={"a":{"crownoak":[0,0,401,256,1.172,0.588,"t"],"beech":[0,259,397,248,1.21,0.504,"t"],"hornbeam":[593,510,280,222,1.306,0.479,"t"],"birch":[322,510,268,223,1.345,0.51,"t"],"leanoak":[1424,259,362,232,1.164,0.376,"t"],"pine":[932,259,251,235,1.404,0.474,"t"],"elder":[0,510,319,224,1.116,0.592,"t"],"hazel":[876,510,262,190,1.0,0.483,"t"],"rootoak":[812,0,354,255,1.137,0.488,"t"],"veteran":[404,0,405,256,1.25,0.478,"t"],"younghorn":[1169,0,157,255,1.098,0.456,"t"],"yew":[1329,0,378,254,1.024,0.502,"t"],"broadoak":[400,259,341,242,1.364,0.547,"t"],"tallcanopy":[744,259,185,238,1.387,0.401,"t"],"snag":[1186,259,235,235,1.149,0.464,"t"],"rootarch":[1631,510,283,150,1.0,0.5,"p"],"hollowlog":[1540,737,170,110,1.0,0.5,"p"],"rootcluster":[525,890,177,90,1.0,0.5,"p"],"standing":[0,737,141,150,1.0,0.5,"p"],"stones":[1353,737,184,125,1.0,0.5,"p"],"cliff":[1112,737,238,130,1.0,0.5,"p"],"boulder":[1713,737,170,110,1.0,0.5,"p"],"ledge":[0,890,177,105,1.0,0.5,"p"],"earthramp":[320,890,202,100,1.0,0.5,"p"],"sapling":[180,890,137,105,1.0,0.5,"u"],"grass":[863,890,120,80,1.0,0.5,"u"],"fern":[705,890,155,90,1.0,0.5,"u"],"bramble":[986,890,152,80,1.0,0.5,"u"],"broadleaf":[1141,890,121,65,1.0,0.5,"u"],"mush":[1265,890,94,55,1.0,0.5,"u"],"p_moss":[1141,510,234,154,1,0.5,"g"],"p_earth":[1378,510,250,152,1,0.5,"g"],"p_trans":[144,737,246,150,1,0.5,"g"],"p_gravel":[393,737,234,147,1,0.5,"g"],"p_roots":[630,737,234,147,1,0.5,"g"],"p_leaf":[867,737,242,146,1,0.5,"g"]},"b":{"rootsteps":[1576,341,347,190,1.0,0.5,"m"],"cliffcorner":[0,671,363,190,1.0,0.5,"m"],"overhang":[366,671,352,190,1.0,0.5,"m"],"gully":[721,671,342,190,1.0,0.5,"m"],"ravine":[1066,671,360,190,1.0,0.5,"m"],"scree":[1429,671,337,190,1.0,0.5,"m"],"rootbank":[0,864,332,190,1.0,0.5,"m"],"clearing":[335,864,364,190,1.0,0.5,"m"],"forestedge":[702,864,342,190,1.0,0.5,"m"],"eldergate":[847,0,451,330,1.152,0.5,"l"],"waystone":[806,341,335,313,1.214,0.5,"l"],"watchpost":[1144,341,429,289,1.315,0.5,"l"],"stag":[1301,0,415,330,1.152,0.5,"l"],"cathedral":[0,0,415,338,1.124,0.5,"l"],"shelter":[413,341,390,324,1.173,0.5,"l"],"splitstone":[0,341,410,327,1.162,0.5,"l"],"lantern":[418,0,426,334,1.138,0.5,"l"]}};
const F3T=['earth','moss','stone','litter'];
const HW={req:false,
 want(now){if(this.req)return;this.req=true;
  for(const s of ['a','b'])Load.get('hw:'+s,'assets/w/hw_'+s+'.webp',im=>{for(const n in HWMETA[s]){const [x,y,w,h,k,ax]=HWMETA[s][n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.k=k;c.ax=ax;PROP['hw_'+n]=c;}WORLD_VER++;},now);
  F3T.forEach(n=>Load.get('f3g:'+n,'assets/w/f3g_'+n+'.jpg',()=>{WORLD_VER++;},now));},
 /* per biome: glade (meadow), deep wood (forest), rootlands (marsh), stonebreak (ruins); [name, weight, scale] */
 lists:[
  [['crownoak',1.2],['beech',1],['birch',1.2],['hornbeam',1],['younghorn',1],['hazel',1.2],['elder',.5],['fern',2],['grass',2],['bramble',1.2],['broadleaf',1.5],['sapling',1.2],['mush',.6],['boulder',.8],['standing',.3],['stones',.5],['rootcluster',.4],['hollowlog',.3]],
  [['broadoak',1],['crownoak',1.2],['veteran',.8],['tallcanopy',1.2],['pine',1.4],['yew',1],['rootoak',.8],['leanoak',.8],['snag',.5],['fern',2],['bramble',1],['broadleaf',1],['mush',1],['rootarch',.4],['rootcluster',.6],['hollowlog',.5]],
  [['veteran',1],['rootoak',1.2],['snag',1],['elder',.8],['yew',.8],['leanoak',.6],['rootarch',.8],['rootcluster',1.4],['hollowlog',1],['fern',1.5],['mush',1.5],['broadleaf',1],['bramble',.8],['sapling',.6],['boulder',.5]],
  [['standing',1],['stones',1.4],['cliff',.8],['boulder',1.2],['ledge',.8],['earthramp',.5],['pine',1],['yew',.8],['hornbeam',.6],['snag',.5],['grass',1.5],['fern',1],['sapling',.6]]],
 dens:[.44,.64,.52,.46],
 patches:[['p_moss','p_trans','p_leaf'],['p_leaf','p_roots','p_moss'],['p_roots','p_leaf','p_moss'],['p_gravel','p_earth','p_moss']],
 under:['fern','grass','broadleaf','bramble','mush','fern'],
 woodTrees:['crownoak','beech','hornbeam','yew','pine','younghorn','birch','rootoak','broadoak','tallcanopy','veteran','leanoak','pine','yew','beech'],
 /* the small trees piled onto one ridge node (deterministic) */
 woods(m){if(m.tr)return m.tr;let s=m.sd||1;const rn=()=>((s=(s*16807)%2147483647)/2147483647),L=[],n=Math.round(5+m.r/17);
  for(let i=0;i<n;i++){const a=rn()*TAU,d=Math.sqrt(rn())*m.r*.95;L.push({x:m.x+Math.cos(a)*d,y:m.y+Math.sin(a)*d*.8,n:'hw_'+this.woodTrees[Math.floor(rn()*this.woodTrees.length)],sc:.42+rn()*.2,fl:rn()<.5,wd:1});}
  for(let i=0;i<3;i++){const a=rn()*TAU,d=m.r*(.75+rn()*.3);L.push({x:m.x+Math.cos(a)*d,y:m.y+Math.sin(a)*d*.8+6,n:'hw_'+['bramble','fern','sapling','broadleaf'][Math.floor(rn()*4)],sc:.7+rn()*.25,fl:rn()<.5,wd:1});}
  return m.tr=L;},
 pickList(bi,u){return f1Pick(this.lists[bi]||this.lists[0],u);},
 /* baked into each ground chunk: painted patches, flat undergrowth and deep shade under the woods */
 ground(x,cx,cy,pw,N){const ox=cx*CH,oy=cy*CH,s=WRLD.seed+91;
  // shade under the dense woods
  const seen=new Set();for(let gx=Math.floor((ox-300)/MT_CELL);gx<=Math.floor((ox+CH+300)/MT_CELL);gx++)for(let gy=Math.floor((oy-300)/MT_CELL);gy<=Math.floor((oy+CH+300)/MT_CELL);gy++){const l=WRLD.mtG&&WRLD.mtG.get(gx*8192+gy);if(!l)continue;
   for(const m of l){if(seen.has(m))continue;seen.add(m);const X=m.x-ox,Y=m.y-oy,R=m.r*1.45;if(X<-R||Y<-R||X>CH+R||Y>CH+R)continue;const g=x.createRadialGradient(X,Y,R*.2,X,Y,R);g.addColorStop(0,'rgba(10,22,8,.62)');g.addColorStop(.7,'rgba(10,22,8,.32)');g.addColorStop(1,'rgba(10,22,8,0)');x.fillStyle=g;x.beginPath();x.ellipse(X,Y,R,R*.85,0,0,TAU);x.fill();}}
  // flat undergrowth (never on the trail)
  // trail edges: ferns, grass and leafy cover crowd in from both sides
  const edge=[];for(let j=1;j<N-1;j+=2)for(let i=1;i<N-1;i+=2){const w=pw[j*N+i];if(w>.08&&w<.4)edge.push([i,j]);}
  const ne=Math.min(edge.length,Math.round(edge.length*.28));for(let k=0;k<ne;k++){const e=edge[Math.floor(hash2(cx,cy,s+300+k*3)*edge.length)],px=(e[0]+hash2(cx,cy,s+301+k*3))*CH/N,py=(e[1]+hash2(cx,cy,s+302+k*3))*CH/N;
   const im=PROP['hw_'+this.under[Math.floor(hash2(cx,cy,s+303+k*3)*this.under.length)]];if(!im)continue;const sc=(.32+hash2(cx,cy,s+304+k*3)*.22)*PS*(im.k||1),w=im.width*sc,h=im.height*sc;
   if(px<w/2+2||px>CH-w/2-2||py<h+2||py>CH-2||inClearing(ox+px,oy+py))continue;x.save();x.translate(px,py);if(hash2(cx,cy,s+305+k*3)<.5)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore();}
  const n=5+Math.floor(hash2(cx,cy,s+61)*5);for(let i=0;i<n;i++){const u=hash2(cx,cy,s+70+i*5),v=hash2(cx,cy,s+71+i*5),px=u*CH,py=v*CH,wx=ox+px,wy=oy+py;
   const pi=Math.min(N-1,Math.floor(v*N))*N+Math.min(N-1,Math.floor(u*N));if(pw[pi]>.08||inClearing(wx,wy))continue;
   const im=PROP['hw_'+this.under[Math.floor(hash2(cx,cy,s+72+i*5)*this.under.length)]];if(!im)continue;const sc=(.35+hash2(cx,cy,s+73+i*5)*.25)*PS*(im.k||1),w=im.width*sc,h=im.height*sc;
   if(px<w/2+2||px>CH-w/2-2||py<h+2||py>CH-2)continue;x.save();x.translate(px,py);if(hash2(cx,cy,s+74+i*5)<.5)x.scale(-1,1);x.drawImage(im,-w/2,-h,w,h);x.restore();}},
 /* one of each landmark, spread through the zone */
 landmarks(lms,r0){const names=['eldergate','waystone','watchpost','stag','cathedral','shelter','splitstone','lantern'];
  for(const n of names){for(let k=0;k<80;k++){const a=r0()*TAU,d=700+r0()*4300,x=Math.cos(a)*d,y=Math.sin(a)*d;
   if(Terrain.inMountain(x,y,190)||Math.hypot(x+240,y+170)<520||WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<320)||WRLD.camps.some(e=>Math.hypot(e.x-x,e.y-y)<320)||lms.some(l=>Math.hypot(l.x-x,l.y-y)<650))continue;
   lms.push({k:'hw_'+n,x,y,hw:1});break;}}},
 drawLm(c,lm){const im=PROP[lm.k];if(!im)return;const w=im.width*im.k*PS,h=im.height*im.k*PS;shadow(c,lm.x,lm.y+2,w*.42,h*.06,.28);
  c.save();c.globalAlpha=occFade(lm.x,lm.y,w,h);c.drawImage(im,lm.x-w/2,lm.y-h*.94,w,h);c.restore();}};
const HW_SOLID={crownoak:17,beech:17,hornbeam:15,birch:13,leanoak:15,pine:13,elder:15,hazel:14,rootoak:20,veteran:21,younghorn:12,yew:16,broadoak:20,tallcanopy:13,snag:15,
 hollowlog:22,standing:18,stones:26,cliff:40,boulder:26,ledge:30,cliffcorner:55,overhang:55,scree:40,rootbank:45};
for(const k in HW_SOLID)SOLID['hw_'+k]=HW_SOLID[k];
try{if(ensureCamp().zone===2)HW.want(false);}catch(e){}
