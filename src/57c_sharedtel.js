/* ============================ shared attack warnings ============================
   Only the zone owner runs enemy AI, so only the owner used to see the ground warnings that enemies and bosses
   show before an attack. Now the owner sends every new warning once (presence `tl`, short batches like enemy shots)
   and teammates in the same zone draw a copy. The copy is only a picture: the owner still decides the hits.
   Shared: every Wilds.tel warning (all zone kits: Wilds, Veilfen, Cinderforge, Concord), warlord kits
   (fan / ring / charge / mortar), Bulwark bash and mace wind-ups, Hollow Drifter swings and Thornbow aim lines.
   Wire format per warning: [kind, x, y, r, a*100, w*100, len, at*100, colour, q*100]. */
const TEL_K=['ring','arc','fan','line'];
Object.assign(Party,{
 telQ:[],telB:[],telSeq:0,telSeen:{},
 telOut(o){
  if(!Net.room||!G||G.fol||!o||TEL_K.indexOf(o.k)<0||this.telQ.length>=16)return;
  const r1=v=>Math.round(v||0);
  this.telQ.push([TEL_K.indexOf(o.k),r1(o.x),r1(o.y),r1(o.r),r1((o.a||0)*100),r1((o.w||0)*100),r1(o.len),r1(Math.max(0,(o.at||0)-(o.t||0))*100),(o.col||'').slice(0,9),r1((o.q||0)*100)]);
 },
 /* owner: wind-ups that live in enemy AI state rather than in Wilds.tel */
 telScan(){
  for(const e of G.enemies){if(e.dead||e.dormant)continue;let key=null,o=null;
   if(e.wkA){const A=e.wkA;key='k'+A.k+A.T;
    if(e._tsh!==key){const at=A.T-A.t,col='#ff5a3a';
     if(A.k==='fan')o=[{k:'arc',x:e.x,y:e.y,a:A.ang,r:440,w:1.04,at,col,q:1}];
     else if(A.k==='ring')o=[{k:'ring',x:e.x,y:e.y,r:A.R,at,col,q:1/1.3}];
     else if(A.k==='charge')o=[{k:'line',x:e.x,y:e.y,a:A.ang,len:A.L,w:60,at,col}];
     else if(A.pts)o=A.pts.map(q=>({k:'ring',x:q.x,y:q.y,r:92,at,col,q:.76}));}}
   else if(e.bw&&(e.bw.s==='bash'||e.bw.s==='mace')&&typeof BW!=='undefined'){const b=e.bw,A=BW.A[b.s];key='b'+b.s;
    if(e._tsh!==key&&b.t<A.wind)o=[{k:'arc',x:e.x,y:e.y,a:b.fa,r:A.reach,w:A.arc,at:A.wind-b.t,col:b.s==='mace'?'#ff5a3a':'#ffb04a',q:1}];}
   else if(e.hw&&typeof HOLLOW!=='undefined'){const b=e.hw;
    if(e.id==='h_drifter'&&b.s==='atk'){const A=HOLLOW.h_drifter.atk;key='ha';if(e._tsh!==key&&b.t<A.wind)o=[{k:'arc',x:e.x,y:e.y,a:b.fa,r:A.reach,w:A.arc,at:A.wind-b.t,col:'#b070ff',q:1}];}
    else if(e.id==='h_thornbow'&&b.s==='shot'&&b.aim){const A=HOLLOW.h_thornbow.shot;key='ts';
     if(e._tsh!==key&&b.t>=A.lock&&b.t<A.rel){const a=Math.atan2(b.aim.y-e.y,b.aim.x-e.x);o=[{k:'line',x:e.x,y:e.y,a,len:Math.hypot(b.aim.x-e.x,b.aim.y-e.y),w:6,at:A.rel-b.t,col:'#ffd08a'}];}
     else if(b.t<A.lock)key=null;}}
   if(o){for(const t of o)this.telOut(t);}
   e._tsh=key;}
 },
 /* called from the presence update every 0.1 s */
 telPres(o){
  const zk=this.zoneKey(),now=performance.now(),mates=this.live().filter(m=>m.pr.z===zk);
  if(!G.fol&&mates.length){this.telScan();if(this.telQ.length){this.telB.push([++this.telSeq,zk,this.telQ,now]);}}
  this.telQ=[];this.telB=this.telB.filter(b=>now-b[3]<450).slice(-3);
  o.tl=!G.fol&&this.telB.length?this.telB.map(b=>[b[0],b[1],b[2]]):null;
  if(!G.fol)return;
  for(const m of mates){const tl=m.pr.tl;if(!tl)continue;const last=this.telSeen[m.id]||0;let mx=last;
   const late=typeof Lag!=='undefined'?(Lag.rttM[this.mateKey(m)]||0)/2000:0; // it reached us this late: end the copy when the hit lands
   for(const b of tl){if(b[0]<=last||b[1]!==zk)continue;mx=Math.max(mx,b[0]);
    for(const t of b[2]){if((G.wtel||[]).length>80)break;
     (G.wtel=G.wtel||[]).push({k:TEL_K[t[0]],x:t[1],y:t[2],r:t[3],a:t[4]/100,w:t[5]/100,len:t[6],at:Math.max(.12,t[7]/100-late),col:t[8]||undefined,q:t[9]?t[9]/100:undefined,t:0});}}
   this.telSeen[m.id]=mx;}
 },
});
{const _t=Wilds.tel;Wilds.tel=function(o){_t.call(this,o);Party.telOut(o);};}
