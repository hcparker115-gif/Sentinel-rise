/* ============================ economy (pass 2) ============================
   On expeditions and Search & Destroy the Sentinel Supply Post is your Town Center. Workers gather four resources
   from nodes around the landing: 🌾 food (farms), 🪵 timber (woodlots), ⛓ iron (veins) and 📜 lore (ancient stones).
   Workers carry loads back to the Supply Post or any Outpost. Food trains new workers; timber raises Houses
   (+5 population each). Iron and lore are banked for the Town at Sentinel Rise.
   A GOVERNOR runs the base on its own (solo players fighting as the hero); the strategist can take manual control.
   Whatever the base has gathered is banked when the run ends — all of it on a victory, half on a defeat. */
const RES={food:{name:'Food',icon:'🌾',col:'#e8c860'},timber:{name:'Timber',icon:'🪵',col:'#a87848'},iron:{name:'Iron',icon:'⛓️',col:'#a8b4c0'},lore:{name:'Lore',icon:'📜',col:'#c8a0ff'}};
const RES_K=Object.keys(RES);
const TC={x:-240,y:-150};
TOWERS.house={name:'House',icon:'🏠',cost:0,eco:{timber:60},hp:300,house:true,col:'#d8b878'};
UNITS.worker={name:'Worker',rig:'u_worker',hp:95,dmg:4,rng:30,cd:1,speed:122,h:.82};
const Eco={
 on(){return !!G.eco;},
 init(){G.eco=null;G.workers=[];G.nodes=[];if(!(G.mode==='exped'||G.mode==='snd'))return;if(Net.room&&Party.members().length>1&&!Squad.leadsSquad())return;
  G.eco={stock:{food:60,timber:40,iron:0,lore:0},got:{food:0,timber:0,iron:0,lore:0},cap:5,train:0,auto:true,manual:false,alloc:{food:2,timber:2,iron:1,lore:0},gT:0,wid:0};
  this.placeNodes();for(let i=0;i<3;i++)this.spawnWorker();},
 placeNodes(){const r=mulberry(WRLD.seed^0xec0),N=G.nodes;
  const ok=(x,y,gap)=>!N.some(n=>Math.hypot(n.x-x,n.y-y)<gap)&&Math.hypot(x-TC.x,y-TC.y)>130&&!WRLD.camps.some(c=>Math.hypot(c.x-x,c.y-y)<220)&&!WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<220)&&Math.hypot(x,y)>110;
  const put=(kind,n,dmin,dmax,amt)=>{for(let i=0,t=0;i<n&&t<300;t++){const a=r()*TAU,d=dmin+r()*(dmax-dmin),x=TC.x*.4+Math.cos(a)*d,y=TC.y*.4+Math.sin(a)*d;if(!ok(x,y,150))continue;const st=Terr.stateAt(x,y);
    N.push({kind,x,y,amt:Math.round(amt*(st<2?1.6:1)),max:Math.round(amt*(st<2?1.6:1)),risk:st<2});i++;}};
  put('food',3,180,520,700);put('timber',4,260,820,600);put('iron',3,380,1000,450);put('lore',2,500,1150,260);},
 dropOffs(){const o=[TC];for(const s of G.ms.structs)if(s.type==='outpost'||(s.type==='depot'&&s.built!==false&&s.hp>0))o.push({x:s.x,y:s.y+30});return o;},
 pop(){return G.workers.filter(w=>!w.dead).length;},
 cap(){return 5+Sect.b('pop')+Ages.popBonus()+5*G.ms.structs.filter(s=>s.type==='house').length+4*depots().length;},
 spawnWorker(){const U=UNITS.worker,k=Math.pow(Squad.es(),.6);const w={uid:'w'+(++G.eco.wid),wid:G.eco.wid,kind:'worker',x:TC.x+rand(-30,30),y:TC.y+rand(30,60),vx:0,vy:0,hp:U.hp*k,maxhp:U.hp*k,carry:0,ck:null,job:null,st:'idle',t:0,atkT:0,atkD:.3,atkA:0,flash:0,face:1,perks:[],taken:1};G.workers.push(w);return w;},
 counts(){const c={food:0,timber:0,iron:0,lore:0};for(const w of G.workers)if(!w.dead&&w.job)c[w.job]++;return c;},
 /* assign idle workers to the resource furthest below its target share */
 assign(w){const site=Base.needBuilders();if(site&&G.workers.filter(q=>!q.dead&&q.job==='build').length<3){w.job='build';w.site=site;w.node=null;return;}const al=G.eco.alloc,tot=RES_K.reduce((s,k)=>s+al[k],0)||1,cnt=this.counts(),n=this.pop();let best=null,bs=-1e9;
  for(const k of RES_K){if(!G.nodes.some(q=>q.kind===k&&q.amt>0))continue;const sc=al[k]/tot*n-cnt[k];if(al[k]>0&&sc>bs){bs=sc;best=k;}}
  w.job=best;w.node=null;},
 nodeFor(w){let b=null,bd=1e12;for(const q of G.nodes){if(q.kind!==w.job||q.amt<=0)continue;const d=Math.hypot(q.x-w.x,q.y-w.y)+(q.risk?250:0);if(d<bd){bd=d;b=q;}}return b;},
 update(dt){const E=G.eco;if(!E||G.zone!=='world')return;
  // training & governor
  if(E.train>0){E.train-=dt;if(E.train<=0){this.spawnWorker();toast('A worker joins the base');}}
  E.gT-=dt;if(E.gT<=0){E.gT=2;if(E.auto){if(!(E.train>0)&&Base.pop()<this.cap()&&E.stock.food>=50&&this.pop()<14)this.train();
    if(Base.pop()>=this.cap()-1&&E.stock.timber>=60&&G.ms.structs.filter(s=>s.type==='house').length<6){for(let i=0;i<12;i++){const a=Math.random()*TAU,d=rand(90,260),x=TC.x+Math.cos(a)*d,y=TC.y+Math.sin(a)*d*.8;if(Squad.build('house',x,y,true))break;}}
    if(!E.manual){const lowF=E.stock.food<40,wantB=!Base.sites().some(s=>s.type==='fbarracks')&&this.pop()>=5;E.alloc={food:lowF?3:2,timber:2,iron:wantB&&E.stock.iron<40?2.6:1.4,lore:.6};}}}
  const drops=this.dropOffs();
  for(const w of G.workers){if(w.dead){w.dt=(w.dt||0)+dt;continue;}w.atkT=Math.max(0,w.atkT-dt);w.flash=Math.max(0,w.flash-dt);
   if(w.job==='build'&&(!w.site||w.site.built||w.site.dead||!G.ms.structs.includes(w.site)))w.job=null;
   if(!w.job||(w.job!=='build'&&!G.nodes.some(q=>q.kind===w.job&&q.amt>0))||(w.job!=='build'&&!w.carry&&Base.needBuilders()&&G.workers.filter(q=>!q.dead&&q.job==='build').length<2))this.assign(w);
   // flee from nearby foes
   const th=Squad.nearestEnemy(w.x,w.y,140);let gx=w.x,gy=w.y;
   if(th){const d=drops.reduce((b,q)=>Math.hypot(q.x-w.x,q.y-w.y)<Math.hypot(b.x-w.x,b.y-w.y)?q:b,drops[0]);gx=d.x;gy=d.y;w.st='flee';}
   else if(w.carry>=10||(w.carry>0&&(!w.node||w.node.amt<=0))){const d=drops.reduce((b,q)=>Math.hypot(q.x-w.x,q.y-w.y)<Math.hypot(b.x-w.x,b.y-w.y)?q:b,drops[0]);gx=d.x;gy=d.y;w.st='return';
    if(Math.hypot(d.x-w.x,d.y-w.y)<34){E.stock[w.ck]+=w.carry;E.got[w.ck]+=w.carry;w.carry=0;w.st='idle';}}
   else if(w.job==='build'&&w.site){const s=w.site;gx=s.x+((w.wid*29)%60-30);gy=s.y+22;if(Math.hypot(gx-w.x,gy-w.y)<22){w.st='gather';gx=w.x;gy=w.y;w.t-=dt;if(w.t<=0){w.t=.7;w.atkT=w.atkD=.3;w.atkA=Math.atan2(s.y-w.y,s.x-w.x);w.face=s.x>w.x?1:-1;}}else w.st='walk';}
   else if(w.job){if(!w.node||w.node.amt<=0||w.node.kind!==w.job)w.node=this.nodeFor(w);const q=w.node;if(q){gx=q.x+((w.wid*37)%40-20);gy=q.y+16;
     if(Math.hypot(gx-w.x,gy-w.y)<20){w.st='gather';w.t-=dt;gx=w.x;gy=w.y;if(w.t<=0){w.t=.9;const n=Math.min(Base.gatherMul(q.kind),q.amt);q.amt-=n;w.carry+=n;w.ck=q.kind;w.atkT=w.atkD=.3;w.atkA=Math.atan2(q.y-w.y,q.x-w.x);w.face=q.x>w.x?1:-1;}}
     else w.st='walk';}}
   // villager look follows the job; a short pick-up beat when a full load leaves the work spot
   if(RES_K.includes(w.job))w.vr=w.job;else if(!w.vr)w.vr=RES_K[w.wid%4];
   if(w.st==='return'&&w.pst==='gather'){const F=VFRAMES[w.ck||w.vr];w.pk=w.pkD=F?F.pick.length*.22:0;}
   w.pst=w.st;if(w.pk>0){w.pk-=dt;if(w.st!=='flee'){gx=w.x;gy=w.y;}else w.pk=0;}
   const dx=gx-w.x,dy=gy-w.y,d=Math.hypot(dx,dy);if(d>3){const sp=UNITS.worker.speed*(w.st==='flee'?1.25:1);w.vx=dx/d*sp;w.vy=dy/d*sp;w.x+=w.vx*dt;w.y+=w.vy*dt;if(Math.abs(dx)>4)w.face=dx>0?1:-1;}else{w.vx=w.vy=0;}}
  G.workers=G.workers.filter(w=>!w.dead||w.dt<1.4);},
 train(){const E=G.eco;if(E.train>0||Base.pop()>=this.cap()||E.stock.food<50)return false;E.stock.food-=50;E.train=5;return true;},
 /* banking at the end of the run */
 finish(success){const E=G.eco;if(!E)return null;const c=ensureCamp();c.eco=Object.assign({food:0,timber:0,iron:0,lore:0},c.eco||{});const k=(success?1:.5)*Base.bankMul(),out={};
  for(const r of RES_K){const v=Math.floor(E.got[r]*k*(1+.25*(G.campZone||0)));c.eco[r]+=v;out[r]=v;}return out;},
 summary(o){if(!o)return '';const parts=RES_K.filter(k=>o[k]).map(k=>`${RES[k].icon} ${o[k]} ${RES[k].name}`);return parts.length?`<div class="note" style="color:#e8d8a0">The base gathered and banked: ${parts.join(' · ')}</div>`:'';},
 /* ---- drawing ---- */
 draw(list,c,inV){if(G.zone!=='world')return;
  for(const q of G.nodes||[]){if(!inV(q.x,q.y,160))continue;list.push({x:q.x,y:q.y,big:1,d:()=>drawNode(c,q)});}
  for(const w of G.workers||[]){if(!inV(w.x,w.y,80))continue;list.push({x:w.x,y:w.y,d:()=>{shadow(c,w.x,w.y,10,3.5,.3);w.down=!!w.dead;const R=RIG.u_worker;const wal=w.dead?Math.max(0,1-(w.dt||0)/1.4):1,wh=Squad.unitH('worker')*dscale(w.y);if(drawVillager(c,w,wh,wal))return;R(c,w,null,w.x,w.y,wh,wal,{notrail:true});
   if(w.carry>0){const col=RES[w.ck].col;c.fillStyle=col;c.strokeStyle='#141018';c.lineWidth=1;c.beginPath();c.arc(w.x-w.face*6,w.y-Squad.unitH('worker')*.62,4+w.carry*.25,0,TAU);c.fill();c.stroke();}}});}},
 hud(c){const E=G.eco;if(!E||G.zone!=='world')return;const txt=RES_K.map(k=>RES[k].icon+' '+Math.floor(E.stock[k])).join('   ')+`    👷 ${this.pop()}${Base.levies()?' ⚔'+Base.levies():''} · pop ${Base.pop()}/${this.cap()}${E.train>0?' (+1)':''}`;
  c.save();c.font='bold 12px Georgia,serif';c.textAlign='left';const w=c.measureText(txt).width+18;hudPlate(c,14,H-36-(G.cmd&&Squad.uiH?Squad.uiH+14:0),w,25,{ticks:false});c.fillStyle='#f0e4c0';c.fillText(txt,23,H-19-(G.cmd&&Squad.uiH?Squad.uiH+14:0));c.restore();},
 /* command-bar group (strategist) */
 bar(){const E=G.eco;if(!E)return '';const cnt=this.counts();
  return `<span class="cb-grp">${RES_K.map(k=>`<span class="cb-n" title="${RES[k].name}">${RES[k].icon}${Math.floor(E.stock[k])} <small>👷${cnt[k]}</small></span><button data-c="e+:${k}" title="More workers on ${RES[k].name}">+</button><button data-c="e-:${k}" title="Fewer workers on ${RES[k].name}">−</button>`).join('')}
   <button data-c="etrain" ${E.stock.food>=50&&Base.pop()<this.cap()&&!(E.train>0)?'':'disabled'}>👷 Train <small>50🌾</small></button><button data-c="b:house" class="${Squad.arm==='house'?'on':''}" ${E.stock.timber>=60?'':'disabled'}>🏠 House <small>60🪵</small></button>
   <span class="cb-n">pop ${Base.pop()}/${this.cap()}</span><button data-c="egov" class="${E.auto?'on':''}" title="The governor trains workers, builds houses and balances jobs">Governor ${E.auto?'on':'off'}</button></span>`;},
 ui(c){const E=G.eco;if(!E)return false;
  if(c.startsWith('e+:')||c.startsWith('e-:')){const k=c.slice(3);E.manual=true;E.alloc[k]=Math.max(0,(E.alloc[k]||0)+(c[1]==='+'?1:-1));for(const w of G.workers)w.job=null;return true;}
  if(c==='etrain'){this.train();return true;}
  if(c==='egov'){E.auto=!E.auto;if(E.auto)E.manual=false;return true;}
  return false;}};
/* painted villagers: walk, work at the node, a pick-up beat, then carry the load home */
function drawVillager(c,w,dh,alpha){const F=typeof VFRAMES!=='undefined'&&VFRAMES[(w.carry>0&&w.ck)||w.vr];if(!F||window.__norig||!Frames.ready(F))return false;
 const mv=Math.hypot(w.vx||0,w.vy||0)>8,ph=(w.wid||0)*.37;let i,bob=0,tilt=0;
 if(w.dead)i=F.stand;
 else if(w.pk>0){const u=Math.min(.999,1-w.pk/(w.pkD||.5));i=F.pick[Math.floor(u*F.pick.length)];}
 else if(w.st==='gather'&&!mv){const per=w.job==='build'?.7:.9,u=Math.min(.999,Math.max(0,1-(w.t||0)/per));i=F.work[Math.floor(u*F.work.length)];}
 else if(mv&&w.carry>0){const L=F.carry,sp=w.st==='flee'?11:8;if(L.length>1)i=L[Math.floor(G.clk*sp*.5+ph)%L.length];else{i=L[0];const t=G.clk*sp+ph*4;bob=-Math.abs(Math.sin(t))*dh*.025;tilt=Math.sin(t)*.035;}}
 else if(mv){i=F.walk[Math.floor(G.clk*(w.st==='flee'?11:8)+ph)%F.walk.length];}
 else i=F.stand;
 const im=IMG[F.img[i]],m=F.m[i],S=dh/F.body,ww=m[0]*S,hh=m[1]*S;c.save();c.globalAlpha=alpha;c.translate(w.x,w.y+1);if((w.face||1)<0)c.scale(-1,1);if(tilt)c.rotate(tilt);
 drawFB(c,F.img[i],im,-m[2]*S,-hh+bob,ww,hh,{f:w.flash>0});c.restore();return true;}
function drawNode(c,q){const k=Math.max(.25,q.amt/q.max),x=q.x,y=q.y;c.save();const BS=typeof BSPR!=='undefined'?BSPR:{},f=q.amt/q.max;
 if(q.kind==='food'&&BS.wheat){shadow(c,x,y+4,70,14,.22);bspr(c,f>.6?'wheat':f>.2?'wheat1':'wheat0',x,y+20,150,.86);}
 else if(q.kind==='timber'&&WRLD.zone===1&&PROP.v_grove){const P=(n,dx,dy,w)=>{const im=PROP[n];if(im)c.drawImage(im,x+dx-w/2,y+dy-w*im.height/im.width*.92,w,w*im.height/im.width);};
  if(f>.5){shadow(c,x+6,y+6,90,16,.3);P('v_grove',0,18,210);}else if(f>0){shadow(c,x,y+6,60,12,.3);P('v_hard',-10,14,140);P('v_stump',56,18,70);}else{P('v_stump',0,12,100);P('v_logs',40,22,46);}}
 else if(q.kind==='timber'&&BS.trees){if(q.amt>0){shadow(c,x+6,y+6,80,16,.25);bspr(c,'trees',x,y+16,190,.9);}else bspr(c,'stump',x,y+10,90,.8);}
 else if(q.kind==='lore'&&BS.crystal){for(const [dx,dy,s] of [[-24,4,.85],[18,-6,1],[2,14,.7]])bspr(c,'crystal',x+dx,y+dy,46*s*(f>0?1:.6),.9);const g=c.createRadialGradient(x,y-30,2,x,y-30,40+3*Math.sin(G.clk*2));g.addColorStop(0,'rgba(200,160,255,.45)');g.addColorStop(1,'rgba(200,160,255,0)');c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-44,y-74,88,88);c.restore();}
 else if(q.kind==='food'){c.fillStyle='#6a5a30';c.strokeStyle='#3a2e18';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,62,26,0,0,TAU);c.fill();c.stroke();c.strokeStyle='rgba(40,30,14,.5)';for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(x-50+Math.abs(i)*4,y+i*6);c.lineTo(x+50-Math.abs(i)*4,y+i*6);c.stroke();}
  const im=PROP.z_wheat;if(im&&q.amt>0)for(const [dx,dy] of [[-30,-4],[0,4],[28,-2]]){const sc=.42*k+.12;c.drawImage(im,x+dx-im.width*sc/2,y+dy-im.height*sc,im.width*sc,im.height*sc);}}
 else if(q.kind==='timber'){const im=PROP.z_oak||PROP.p_oak;const n=Math.max(1,Math.ceil(3*k));for(let i=0;i<n;i++){const dx=[-34,30,0][i],dy=[-6,-2,10][i],sc=[.42,.38,.46][i];if(im)c.drawImage(im,x+dx-im.width*sc/2,y+dy-im.height*sc,im.width*sc,im.height*sc);}
  c.fillStyle='#7a5530';c.strokeStyle='#141018';for(const [dx,dy] of [[-12,22],[6,26],[20,20]]){c.beginPath();c.ellipse(x+dx,y+dy,8,4,0,0,TAU);c.fill();c.stroke();}}
 else if(q.kind==='iron'){const im=PROP.z_basalt||PROP.z_stone;if(im){const sc=.55;c.drawImage(im,x-im.width*sc/2,y-im.height*sc,im.width*sc,im.height*sc);}c.fillStyle='#d88a40';c.shadowColor='#ffb060';c.shadowBlur=6;for(const [dx,dy] of [[-10,-24],[8,-34],[14,-16]]){c.fillRect(x+dx,y+dy,5,3);}c.shadowBlur=0;}
 else{const im=PROP.z_relief||PROP.z_column;if(im){const sc=.5;c.drawImage(im,x-im.width*sc/2,y-im.height*sc,im.width*sc,im.height*sc);}const g=c.createRadialGradient(x,y-40,2,x,y-40,26+3*Math.sin(G.clk*2));g.addColorStop(0,'rgba(200,160,255,.55)');g.addColorStop(1,'rgba(200,160,255,0)');c.fillStyle=g;c.beginPath();c.arc(x,y-40,28,0,TAU);c.fill();}
 if(G.cmd||q.risk){c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle=q.risk?'#ffb090':'#f0e4c0';c.lineWidth=3;c.strokeStyle='#000a';const t=`${RES[q.kind].icon} ${Math.ceil(q.amt)}${q.risk?' ⚠':''}`;c.strokeText(t,x,y+38);c.fillText(t,x,y+38);}
 c.restore();}
