/* ============================ terrain: mountains, passes & solid props ============================
   MOUNTAINS: rocky ridges run along the territory ring boundaries. Each ridge is broken by a few PASSES, so armies
   (yours and the Hollow's) funnel through choke points. A continuous range rings the edge of the map.
   Units that walk into a ridge slide along it toward the nearest pass instead of getting stuck.
   SOLID PROPS: trees, boulders, wagons, pillars and the like now block movement; grass, reeds and ferns do not. */
const MT_BOUND=[2300,3600,5000,6500],MT_COVER=[.5,.65,.75,.8],MT_PASS=[3,4,5,6],MT_EDGE=8400,MT_CELL=260;
const SOLID={v_hard:18,v_pine:14,v_snag:14,v_rock:22,v_stump:16,v_logs:14,f1_oak:18,f1_pine:15,f1_birch:12,f1_apple:14,f1_rock:24,f1_log:20,f1_stump:17,f1_roots:12,z_oak:16,z_oak2:16,z_birch:13,z_conifer:14,z_willow:16,z_stone:20,p_rock2:15,p_rock3:15,z_basalt:22,z_slag:16,z_cart:20,z_wagon:24,z_anvil:12,z_rack:12,z_pipe:14,z_orecrate:14,z_crate:13,
 z_rubble:16,z_column:14,z_rootarch:18,z_buttress:20,z_pillar:14,z_barricade:18,z_case:12,z_relief:14,z_log:18,p_log:14,z_stump:12,p_stump:10,p_mossrock:15,z_culvert:16,p_dead:12,z_crystal:14,z_fence:0,
 h_oak:18,h_deadtree:14,h_pine:14,h_hollow:18,h_stump:16,h_log:20,h_roots:12,h_boulder:22,h_rocks:20,h_thorn:14};
const Terrain={
 gen(w,r){const M=[];w.mts=M;w.mtSeg=[];
  const sites=[...w.entr.map(e=>({x:e.x,y:e.y,r:e.small?260:330})),...w.camps.map(c=>({x:c.x,y:c.y,r:(c.major?380:300)+(w.zone===0?90:w.zone===3||w.zone===4?160:0)})),{x:-240,y:-150,r:1000}];
  const add=(R,bi,full)=>{const step=78/R,P=full?0:MT_PASS[bi],cover=full?1:MT_COVER[bi];
   // passes, then extra open arcs so the ridge covers about `cover` of the ring
   const gaps=[];for(let i=0;i<P;i++){const a=(i+.2+r()*.6)*TAU/P;gaps.push([a,170/R]);}
   if(!full){let open=(1-cover)*TAU-P*2*170/R;while(open>0){const a=r()*TAU,h=Math.min(open/2,(.2+r()*.5));gaps.push([a,h]);open-=h*2;}}
   const inGap=a=>gaps.some(([g,h])=>Math.abs(((a-g+Math.PI*3)%TAU)-Math.PI)<h);
   const row=[];for(let a=0;a<TAU;a+=step){if(inGap(a))continue;const rr=R+(r()-.5)*70,x=Math.cos(a)*rr,y=Math.sin(a)*rr,rad=(full?95:70)+r()*(full?45:35);
    if(sites.some(s=>Math.hypot(s.x-x,s.y-y)<s.r+rad))continue;row.push({x,y,r:rad,a,b:full?-1:bi,sd:Math.floor(r()*1e6)});}
   // which way along the ridge is the nearest opening?
   const n=row.length,gi=[];for(let i=0;i<n;i++){const da=((row[(i+1)%n].a-row[i].a)+TAU)%TAU;if(da>step*1.8)gi.push(i);}
   for(let i=0;i<n;i++){let fw=1e9,bw=1e9;for(const g of gi){fw=Math.min(fw,(g-i+n)%n);bw=Math.min(bw,(i-(g+1)+n)%n);}row[i].dir=full||!gi.length?0:(fw<=bw?1:-1);}
   M.push(...row);
   // arcs for the radar
   let s0=null,prev=null;for(const m of row){if(prev&&m.a-prev.a>step*1.8){w.mtSeg.push([R,s0,prev.a]);s0=null;}if(s0===null)s0=m.a;prev=m;}if(prev)w.mtSeg.push([R,s0,prev.a]);};
  MT_BOUND.forEach((R,i)=>add(R,i,false));add(MT_EDGE,0,true);
  // spatial grid
  w.mtG=new Map();for(const m of M){const gx=Math.floor(m.x/MT_CELL),gy=Math.floor(m.y/MT_CELL);for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const k=(gx+ox)*8192+(gy+oy);let l=w.mtG.get(k);if(!l)w.mtG.set(k,l=[]);l.push(m);}}},
 near(x,y){const W=WRLD;if(!W||!W.mtG)return null;return W.mtG.get(Math.floor(x/MT_CELL)*8192+Math.floor(y/MT_CELL))||null;},
 inMountain(x,y,pad){const l=this.near(x,y);if(l)for(const m of l)if(Math.hypot(x-m.x,y-m.y)<m.r+(pad||0))return true;return Math.hypot(x,y)>MT_EDGE-40;},
 /* push a moving body out of ridges and solid props; AI bodies slide toward the nearest pass */
 collide(o,rad,ai,dt,noProps){if(!WRLD||G.zone!=='world'||window.__noTerr)return false;let hit=false;const l=this.near(o.x,o.y);
  if(l)for(const m of l){const dx=o.x-m.x,dy=o.y-m.y,d=Math.hypot(dx,dy),mn=m.r+rad;if(d<mn&&d>.01){o.x=m.x+dx/d*mn;o.y=m.y+dy/d*mn;hit=true;
    if(ai&&m.dir){const ta=m.a+Math.PI/2*m.dir,s=150*(dt||.016);o.x+=Math.cos(ta)*s;o.y+=Math.sin(ta)*s;}}}
  const d0=Math.hypot(o.x,o.y);if(d0>MT_EDGE-60){o.x*=(MT_EDGE-60)/d0;o.y*=(MT_EDGE-60)/d0;hit=true;}
  if(noProps)return hit;
  const cx=Math.floor(o.x/PCELL),cy=Math.floor(o.y/PCELL);
  for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const p=this.solidAt(cx+ox,cy+oy);if(!p)continue;const pr=p.r,dx=o.x-p.x,dy=(o.y-p.y)*1.6,d=Math.hypot(dx,dy),mn=pr+rad*.7;
   if(d<mn&&d>.01){o.x=p.x+dx/d*mn;o.y=p.y+dy/d*mn/1.6;if(ai){const sgn=((o.nid||o.uid||0)%2)?1:-1;o.x+=-dy/d*sgn*1.5;o.y+=dx/d*sgn*1.5;}}}
  return hit;},
 /* solid props, cached by numeric cell key */
 solidAt(cx,cy){if(this.sw!==WRLD){this.sw=WRLD;this.sc=new Map();}const k=(cx+40000)*80000+(cy+40000);let v=this.sc.get(k);if(v!==undefined)return v;const p=cellProp(cx,cy);v=p&&SOLID[p.n]?{x:p.x,y:p.y,r:SOLID[p.n]*p.sc}:0;if(this.sc.size>20000)this.sc=new Map();this.sc.set(k,v);return v;},
 /* drawing */
 sprites(list,c,inV){const W=WRLD;if(!W||!W.mts||G.zone!=='world')return;const cam=G.cam,vw=W_()/Z,vh=H/Z;
  for(let gx=Math.floor((cam.x-200)/MT_CELL);gx<=Math.floor((cam.x+vw+200)/MT_CELL);gx++)for(let gy=Math.floor((cam.y-200)/MT_CELL);gy<=Math.floor((cam.y+vh+400)/MT_CELL);gy++){
   const l=W.mtG.get(gx*8192+gy);if(!l)continue;for(const m of l){if(Math.floor(m.x/MT_CELL)!==gx||Math.floor(m.y/MT_CELL)!==gy)continue;if(!inV(m.x,m.y,m.r*2.4))continue;if(WRLD.zone===2){for(const t of HW.woods(m))list.push({x:t.x,y:t.y,pr:t,d:()=>drawProp(c,t)});continue;}list.push({x:m.x,y:m.y+m.r*.3,mt:m,d:()=>this.peak(c,m)});}}},
 peak(c,m){
  /* painted mountain kit: snowy peaks for the outer edge and some outer ridges; crags, cliffs and spires elsewhere */
  {const outer=m.b<0||m.b>=2,pool=outer?(m.b<0?[0,1,2,0,1,2,3]:[0,1,2,3,4,5,6,7]):[3,4,5,6,7,8,9,4,6],im=PROP['m_0'+pool[m.sd%pool.length]];
   if(im){const w=m.r*(m.b<0?3.1:2.7),h=im.height*w/im.width;c.save();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(m.x,m.y+m.r*.3,w*.45,m.r*.4,0,0,TAU);c.fill();
    if(m.sd&1){c.translate(m.x,0);c.scale(-1,1);c.translate(-m.x,0);}c.drawImage(im,m.x-w/2,m.y+m.r*.42-h,w,h);c.restore();return;}}
  const x=m.x,y=m.y,r=m.r,bi=biomeAt(x,y),cin=bi===3&&WRLD.zone===3;const pal=cin?['#2a2224','#3e3234','#56464a']:bi===2?['#3a3e34','#4e5446','#6a705e']:bi===1?['#3a3a30','#525040','#6e6a56']:['#4a4640','#635c54','#857c70'];
  let s=m.sd;const rn=()=>((s=(s*16807)%2147483647)/2147483647);c.save();c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(x,y+r*.25,r*1.15,r*.45,0,0,TAU);c.fill();
  const peaks=2+Math.floor(rn()*2);for(let i=0;i<peaks;i++){const px=x+(rn()-.5)*r*1.1,h=r*(1.3+rn()*.9),w=r*(.7+rn()*.4),by=y+r*.2;
   c.fillStyle=pal[0];c.beginPath();c.moveTo(px-w,by);c.lineTo(px-w*.15,by-h);c.lineTo(px+w,by);c.closePath();c.fill();
   c.fillStyle=pal[1];c.beginPath();c.moveTo(px-w*.15,by-h);c.lineTo(px+w,by);c.lineTo(px+w*.25,by);c.closePath();c.fill();
   c.strokeStyle=pal[2];c.lineWidth=2;c.beginPath();c.moveTo(px-w*.15,by-h);c.lineTo(px-w*.5,by-h*.45);c.stroke();
   if(h>r*1.7&&!cin){c.fillStyle='#e8eef2';c.beginPath();c.moveTo(px-w*.15,by-h);c.lineTo(px-w*.32,by-h*.78);c.lineTo(px-w*.05,by-h*.82);c.lineTo(px+w*.12,by-h*.74);c.closePath();c.fill();}}
  c.restore();},
 radar(c,x0,y0,sc){const W=WRLD;if(!W||!W.mtSeg)return;c.save();c.strokeStyle=W.zone===2?'rgba(28,60,26,.95)':'rgba(60,50,40,.9)';c.lineCap='round';
  for(const [R,a0,a1] of W.mtSeg){c.lineWidth=3;c.beginPath();c.arc(x0,y0,R*sc,a0,a1);c.stroke();}c.restore();}};
const W_=()=>W;
