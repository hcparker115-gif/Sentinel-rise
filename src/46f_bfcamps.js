/* ============================ Beaconward Fields camps (zone 1) ============================
   Every camp in the Fields is one of six painted Red Sash sites. Minor camps: Hedgerow Hideout, Poacher's Lodge,
   Tollroad Blockade, Ruined Mill Redoubt. Major camps: Quarry Stronghold, Vane's War Camp.
   The painting is laid on the ground; tall parts (lodges, fences, cliffs, tents) are drawn again in depth order so
   people walk behind them. Buildings that hold archers (watchtowers, the mill loft) are GARRISONS: enemy structures
   like your own arrow towers. They shoot at whoever is nearest, can be destroyed, and leave a burnt ruin.
   Coordinates below are in the painting's pixels; the camp centre (c.x,c.y) sits on the painting's yard point. */
E('bf_tower',{name:'Red Sash Watchtower',h:120,hp:230,speed:0,dmg:9,r:26,xp:8,gold:2,col:'#7a5a3a',struct:true,nt:1});
ROSTERS[0].ids.push('bf_tower');
const BCG={"1":{"w":560,"h":375,"g":[]},"2":{"w":530,"h":375,"g":[{"x":378,"y":0,"w":119,"h":289,"base":280,"arch":[[432,160]]}]},"3":{"w":577,"h":375,"g":[{"x":89,"y":6,"w":113,"h":200,"base":208,"arch":[[140,146]]},{"x":372,"y":6,"w":113,"h":159,"base":215,"arch":[[425,146]]}]},"4":{"w":530,"h":425,"g":[{"x":265,"y":124,"w":185,"h":172,"base":292,"arch":[[312,228],[392,228]],"loft":1}]},"5":{"w":550,"h":425,"g":[{"x":347,"y":1,"w":136,"h":156,"base":152,"arch":[[410,96]]}]},"6":{"w":612,"h":425,"g":[{"x":92,"y":10,"w":91,"h":145,"base":158,"arch":[[135,92]]},{"x":439,"y":10,"w":96,"h":145,"base":158,"arch":[[487,92]]}]}};
const BCZ={0:{mi:[1,2,3,4],ma:[5,6]}}; // camp paintings per zone (minor, major)
const BCAMP={
 1:{name:'Hedgerow Hideout',yard:[300,268],lead:[265,255],spots:[[210,300],[380,295],[300,225],[455,325],[150,335],[330,335]],
   mobs:['bf_cut','bf_cut','bf_cut','bf_cut','bf_poach'],occ:[[60,25,545,175]],
   solid:[[110,160,38],[200,115,42],[300,95,45],[400,115,42],[490,165,38],[175,240,22],[455,255,22]]},
 2:{name:'Poacher\'s Lodge',yard:[310,312],lead:[300,308],boss:'bf_mara',spots:[[200,338],[460,322],[262,352],[392,342],[330,366],[520,330]],
   mobs:['bf_thug','bf_thug','bf_poach','bf_poach','bf_cut'],occ:[[20,80,420,302],[30,232,148,332]],
   solid:[[110,255,42],[200,265,42],[290,262,42],[375,250,38],[90,295,32],[445,262,22]]},
 3:{name:'Tollroad Blockade',yard:[290,275],lead:[285,255],boss:'bf_bram',spots:[[225,292],[350,296],[285,322],[120,312],[470,338],[290,218]],
   mobs:['bf_thug','bf_thug','bf_cut','bf_cut','bf_poach'],occ:[[185,108,378,180,238],[192,108,218,240],[348,108,372,240],[355,140,505,280,278],[15,170,195,285,282],[425,210,565,315,312]],
   solid:[[430,240,45],[145,205,26],[425,205,22],[70,250,30],[140,255,25],[470,285,30],[530,290,25]]},
 4:{name:'Ruined Mill Redoubt',yard:[300,335],lead:[300,328],spots:[[260,332],[335,330],[400,348],[470,352],[290,386],[205,305]],
   mobs:['bf_cut','bf_cut','bf_thug','bf_poach','bf_poach'],occ:[[65,8,278,292],[20,235,135,352,350],[130,240,250,378,376],[288,318,378,372,370],[338,238,508,345,343]],
   solid:[[205,270,52],[150,275,22],[350,270,35],[415,255,28],[425,320,38]]},
 5:{name:'Quarry Stronghold',yard:[330,315],lead:[330,308],spots:[[250,322],[420,322],[300,360],[380,286],[200,345],[270,286],[450,350],[350,376],[230,376],[410,376],[300,302]],
   mobs:['bf_cut','bf_cut','bf_cut','bf_thug','bf_thug','bf_thug','bf_poach','bf_poach','bf_poach','bf_cut'],
   occ:[[15,55,560,235],[262,120,430,268],[98,190,305,302],[10,200,112,372,370],[425,238,548,352,350],[45,325,185,395,393],[355,330,475,398,396]],
   solid:[[60,250,40],[120,175,45],[230,145,50],[350,175,45],[470,240,45],[520,320,32],[200,262,45],[110,360,30],[420,368,28],[480,330,30]]},
 6:{name:'Vane\'s War Camp',yard:[310,255],lead:[310,245],boss:'bf_bram',spots:[[250,252],[380,252],[200,300],[420,300],[310,322],[160,286],[470,286],[310,360],[245,346],[380,346],[310,205]],
   mobs:['bf_thug','bf_thug','bf_thug','bf_thug','bf_cut','bf_cut','bf_cut','bf_poach','bf_poach','bf_poach'],
   occ:[[15,40,612,205],[62,140,205,252,250],[435,160,565,258,256],[12,165,112,328,325],[110,210,202,372,368],[200,232,292,388,385],[338,232,432,388,385],[430,210,522,372,368],[520,165,614,328,325]],
   solid:[[310,190,58],[135,230,32],[90,215,22],[495,235,32]]}};
const BCamps={K:1.05,img:{},
 load(){const z=WRLD?WRLD.zone:0;if(this.ld===z+1)return;this.ld=z+1;for(const k of BCZ[z]?BCZ[z].mi.concat(BCZ[z].ma):[]){if(this.img[k])continue;Load.get('bc:'+k,'assets/sp/bc_camp'+k+'.webp',im=>{this.img[k]=im;},true);BCG[k].g.forEach((g,i)=>Load.get('bc:'+k+'g'+i,'assets/sp/bc_camp'+k+'_g'+i+'.webp',im=>{g.im=im;},true));}},
 on(){return !!(WRLD&&BCZ[WRLD.zone]);},
 /* world generation: pick each camp's painting (minor 1-4, major 5-6) and give it the painting's name */
 assign(w){const Z=BCZ[w.zone||0];if(!Z)return;const r=mulberry((w.seed||w.camps[0]&&w.camps[0].seed||1)^0xbca),mi=shuffle(Z.mi,r),ma=shuffle(Z.ma,r);let i=0,j=0;
  for(const c of w.camps){c.bc=c.major?ma[j++%ma.length]:mi[i++%mi.length];const A=BCAMP[c.bc];
   c.type=Object.assign({},c.type,{name:A.name,bc:c.bc,boss:A.boss||null,mobs:A.mobs,lt:A.lt});}},
 W(c,p){const A=BCAMP[c.bc],K=this.K;return {x:c.x+(p[0]-A.yard[0])*K,y:c.y+(p[1]-A.yard[1])*K};},
 spawn(c){this.load();const A=BCAMP[c.bc],r=mulberry(c.seed^0x77),sp=shuffle(A.spots,r);let si=0;
  const at=()=>{const p=this.W(c,sp[si++%sp.length]);return {x:p.x+(r()-.5)*24,y:p.y+(r()-.5)*16};};
  const mk=(id,p,o)=>{const e=makeEnemy(id,p.x,p.y,Object.assign({camp:c,dormant:true,wake:360},o));G.enemies.push(e);return e;};
  const extra=Math.floor((G.t||0)/240);
  for(const id of A.mobs.concat(extra?A.mobs.slice(0,extra):[]))mk(id,at(),{hsMul:c.major?1.45:1.15});
  for(const id of A.extra||[])mk(id,at(),{hsMul:1.3});
  if(c.major)for(const id of A.esc||['bf_mara','bf_bram'])mk(id,at(),{hsMul:1.6});
  c.leader=mk(A.boss||rpick(r,A.elites||['bf_mara','bf_bram']),this.W(c,A.lead),{hsMul:c.major?2.2:1,elite:true});
  c.gar=BCG[c.bc].g.map((g,i)=>{const b=this.W(c,[g.x+g.w/2,g.base]),G_={g,c,i,x:b.x,y:b.y,down:false};
   const e=mk(A.tower||'bf_tower',b,{hsMul:c.major?1.5:1.15});e.gar=G_;e.hx=b.x;e.hy=b.y;e.h=Math.min(g.h*this.K*.6,140);if(g.loft)e.dmg*=.8;G_.e=e;return G_;});},
 /* a garrison: shoots from each archer post at the nearest foe in range */
 structUpdate(e,dt,tg,d){if(e.hx!==undefined){e.x=e.hx;e.y=e.hy;}e.kx=e.ky=0;e.vx=e.vy=0;e.flash-=dt;const g=e.gar;
  e.sh=(e.sh===undefined?rand(.4,1.4):e.sh)-dt;if(!g||!tg||tg.none||tg.wp||d>560||e.sh>0)return;
  const posts=g.g.arch,j=(e.shn=(e.shn||0)+1)%posts.length,a=this.W(g.c,posts[j]),sy=a.y-26,ang=Math.atan2(tg.y-22-sy,tg.x-a.x),pr=PROJ.arrow;
  e.sh=rand(1.7,2.3)/posts.length;e.shT=G.clk;e.shA=ang;e.shJ=j;
  G.eshots.push({x:a.x,y:sy,vx:Math.cos(ang)*pr.sp*1.1,vy:Math.sin(ang)*pr.sp*1.1,r:pr.r,dmg:e.dmg,life:4,pj:'arrow',cls:eCls(e.def)});},
 /* teammates do not get e.gar: find the garrison under this structure */
 gOf(e){if(e.gar)return e.gar;if(e._g!==undefined)return e._g;let best=null,bd=40;for(const c of WRLD.camps)for(const g of c.gar||[]){const dd=Math.hypot(g.x-e.x,g.y-e.y);if(dd<bd){bd=dd;best=g;}}return e._g=best;},
 drawStruct(c,e){const g=this.gOf(e);if(!g)return;const G2=g.g,A=BCAMP[g.c.bc],K=this.K;if(!G2.im)return;g.seen=G.clk;
  const dx=g.c.x+(G2.x-A.yard[0])*K,dy=g.c.y+(G2.y-A.yard[1])*K,w=G2.w*K,h=G2.h*K;
  c.save();c.globalAlpha=occFade(g.x,g.y,w,h)*(e.dormant?.97:1);c.drawImage(G2.im,dx,dy,w,h);
  if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=.35;c.drawImage(G2.im,dx,dy,w,h);}c.restore();
  // archers on their posts
  const F=WFRAMES[A.archF||'bf_poach'],SQ=A.archS||FB;if(F&&Frames.ready(F))G2.arch.forEach((p,j)=>{const a=this.W(g.c,p),shot=e.shT&&G.clk-e.shT<.5&&e.shJ===j,
   i=shot?SQ[Math.min(SQ.length-1,Math.floor((G.clk-e.shT)/.5*SQ.length))]:F.idle!==undefined?F.idle:0,im=IMG[F.img[i]],m=F.m[i],S=(G2.loft?40:44)/F.body,fx=shot?(Math.cos(e.shA)<0?-1:1):(j%2?-1:1);
   if(!im)return;c.save();c.translate(a.x,a.y);c.scale(fx,1);c.drawImage(im,-m[2]*S,-m[1]*S,m[0]*S,m[1]*S);c.restore();});
  if(e.hp<e.maxhp&&!e.dormant){const bw=Math.max(50,w*.6),by=dy-8;c.fillStyle='#000a';c.fillRect(g.x-bw/2,by,bw,5);c.fillStyle='#e0903f';c.fillRect(g.x-bw/2,by,bw*e.hp/e.maxhp,5);}
  if(e.dormant){c.fillStyle='rgba(200,200,230,.65)';c.font='bold 10px Georgia,serif';c.textAlign='center';c.fillText('z',g.x+14,dy+20+Math.sin(G.clk*2)*2);}},
 /* a burnt stump of the garrison: the bottom of its painting, darkened, with fallen planks */
 ruin(G2){if(G2.ruinC)return G2.ruinC;const im=G2.im,w=im.width,h=Math.round(im.height*.34),cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');
  x.drawImage(im,0,im.height-h,w,h,0,0,w,h);x.globalCompositeOperation='destination-in';x.beginPath();x.moveTo(0,h);
  for(let i=0;i<=10;i++)x.lineTo(w*i/10,h*(.25+.45*((i*37)%7)/7));x.lineTo(w,h);x.closePath();x.fill();
  x.globalCompositeOperation='source-atop';x.fillStyle='rgba(20,12,6,.62)';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
  x.strokeStyle='#2a1a0e';x.lineCap='round';for(let i=0;i<6;i++){x.lineWidth=4+i%3;const px=w*(.15+.13*i),py=h*(.55+.08*(i%3));x.beginPath();x.moveTo(px-14,py+6-i%2*8);x.lineTo(px+16,py-4+i%2*8);x.stroke();}
  return G2.ruinC=cv;},
 /* ground pass: the painting itself, under everything */
 ground(c){if(!this.on()||G.zone!=='world')return;this.load();const cam=G.cam,vw=W/Z,vh=H/Z,K=this.K;
  for(const cp of WRLD.camps){if(!cp.bc)continue;const im=this.img[cp.bc],A=BCAMP[cp.bc],B=BCG[cp.bc];if(!im)continue;const dx=cp.x-A.yard[0]*K,dy=cp.y-A.yard[1]*K;
   if(dx>cam.x+vw||dx+B.w*K<cam.x||dy>cam.y+vh||dy+B.h*K<cam.y)continue;c.drawImage(im,dx,dy,B.w*K,B.h*K);}},
 /* depth pass: tall parts of the painting, and ruins */
 parts(cp,list,c){const im=this.img[cp.bc];if(!im)return;const A=BCAMP[cp.bc],K=this.K,ox=cp.x-A.yard[0]*K,oy=cp.y-A.yard[1]*K;
  for(const o of A.occ){const [x0,y0,x1,y1]=o,an=o[4]||y1,X=ox+x0*K,Y=oy+y0*K,w=(x1-x0)*K,h=(y1-y0)*K,ay=oy+an*K;
   list.push({x:X+w/2,y:ay,d:()=>{c.save();c.globalAlpha=occFade(X+w/2,ay,w,h);c.drawImage(im,x0,y0,x1-x0,y1-y0,X,Y,w,h);c.restore();}});}
  for(const g of cp.gar||[]){const was=g.down;if(g.e&&!G.fol)g.down=g.e.dead;
   else if(!g.down&&Math.hypot(G.p.x-g.x,G.p.y-g.y)<800){if(G.enemies.some(e=>!e.dead&&e.def.struct&&Math.abs(e.x-g.x)<40&&Math.abs(e.y-g.y)<40))g.gone=0;else if((g.gone=(g.gone||0)+1)>45)g.down=true;}
   if(g.down&&!was){spark(g.x,g.y-40,'#8a6a40',26,220);spark(g.x,g.y-60,'#ffb060',14,160);G.shake=Math.max(G.shake||0,.18);g.dT=G.clk;if(!G.fol)banner((g.g.nm||(g.g.loft?'Mill loft':'Watchtower'))+' destroyed',1.4);}
   if(!g.down||!g.g.im)continue;const R=this.ruin(g.g),w=g.g.w*K,h=R.height*w/R.width,X=ox+g.g.x*K,Y=oy+(g.g.y+g.g.h)*K-h;
   list.push({x:g.x,y:g.y,d:()=>{c.drawImage(R,X,Y,w,h);if(G.clk-g.dT<9&&Math.random()<.25)spark(g.x+rand(-20,20),Y+rand(0,10),'rgba(70,60,55,.6)',1,30);}});}},
 /* solid parts of each painting */
 collide(o,rad){if(!this.on()||G.zone!=='world')return;const K=this.K;
  for(const cp of WRLD.camps){if(!cp.bc||Math.abs(o.x-cp.x)>420||Math.abs(o.y-cp.y)>340)continue;const A=BCAMP[cp.bc];
   for(const s of A.solid){const sx=cp.x+(s[0]-A.yard[0])*K,sy=cp.y+(s[1]-A.yard[1])*K,r=s[2]*K+rad*.6,dx=o.x-sx,dy=(o.y-sy)*1.5,dd=Math.hypot(dx,dy);
    if(dd<r&&dd>.01){o.x=sx+dx/dd*r;o.y=sy+dy/dd*r/1.5;}}}}};
/* hook the world: terrain collision, camp placement and names */
{const _c=Terrain.collide.bind(Terrain);Terrain.collide=function(o,rad,ai,dt,noProps){const h=_c(o,rad,ai,dt,noProps);if(!o.def||!o.def.struct)BCamps.collide(o,rad||12);return h;};}
{const _p=placeCamps;placeCamps=function(){if(!BCamps.on())return _p();BCamps.load();for(const c of WRLD.camps){if(!c.bc)BCamps.assign({camps:[c]});c.props=[];c.chestDone=false;BCamps.spawn(c);}};}
{const _n=campName,_l=campLeader;campName=(t,w)=>t&&t.bc?BCAMP[t.bc].name:_n(t,w);campLeader=(t,w)=>t&&t.bc?(t.boss?ENEMIES[t.boss].name:t.lt||'Mara Reed or Bram Kettle'):_l(t,w);}
