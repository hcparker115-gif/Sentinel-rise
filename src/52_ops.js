/* ============================ operation (Helldivers-style objectives) ============================
   Clear every delve, break every camp and fell the wood's boss: progress is shared across the party and
   every extraction pays out for it, with a big Liberation bonus when the whole map is taken back. */
function opsStatus(){
 const MJ=WRLD.entr.filter(e=>!e.small&&!e.adv),dgT=MJ.length,cT=WRLD.camps.length,dgD=MJ.filter(e=>e.cleared).length,cD=WRLD.camps.filter(c=>c.cleared).length,boss=!!G.bossDone;
 return {dgT,dgD,cT,cD,boss,all:dgD===dgT&&cD===cT&&boss,pct:(dgD+cD+(boss?1:0))/(dgT+cT+1)};
}
function opsReward(){
 const o=opsStatus(),n=(G.pm&&G.pm.n)||1,share=1+.1*(n-1),T=effT()+60;
 let gold=o.dgD*70+o.cD*40+(o.boss?120:0);const items=[];
 for(let i=0;i<o.dgD;i++)items.push(rollItem(T,G.S.luck,.45,2));
 for(let i=0;i<Math.floor(o.cD/2);i++)items.push(rollItem(T,G.S.luck,.25,1));
 if(o.boss)items.push(rollItem(T,G.S.luck,.6,3));
 if(o.all){gold+=450;items.push(rollItem(T+120,G.S.luck,1,4),rollItem(T,G.S.luck,.8,3),rollItem(T,G.S.luck,.8,3));}
 gold=Math.round(gold*share*G.S.gold);
 return {o,gold,items,share};
}
function opsSummary(r){
 const o=r.o;if(!o.dgD&&!o.cD&&!o.boss)return '';
 return `<h2 style="margin-top:6px">${o.all?'★ OPERATION COMPLETE — LIBERATION ★':'Operation progress'}</h2><div class="note">Delves ${o.dgD}/${o.dgT} · Camps ${o.cD}/${o.cT} · Boss ${o.boss?'✓':'✗'}${r.share>1?` · party bonus +${Math.round((r.share-1)*100)}%`:''}<br>Reward: <b style="color:var(--gold)">+${r.gold} gold</b> and ${r.items.length} item${r.items.length===1?'':'s'}${r.items.length?` (best: ${RN[Math.max(...r.items.map(i=>i.rarity))]})`:''}</div>`;
}
function checkOps(){
 if(!G||G.zone!=='world'&&!G.stash)return;
 const o=opsStatus();
 if(G.opSeen===undefined){G.opSeen={dg:o.dgD,c:o.cD,b:o.boss};}
 else{
  if(o.dgD>G.opSeen.dg){banner('Delve cleared — operation '+Math.round(o.pct*100)+'%',3);}
  if(o.cD>G.opSeen.c){toast('Camp broken — operation '+Math.round(o.pct*100)+'%');}
  G.opSeen={dg:o.dgD,c:o.cD,b:o.boss};
 }
 if(o.all&&!G.opsDone){G.opsDone=true;banner('OPERATION COMPLETE — the wood is liberated! Extract to claim the Liberation bonus.',5);
  if(G.zone==='world'&&!G.portals.some(p=>p.perma)){const a=Math.random()*TAU;G.portals.push({x:G.p.x+Math.cos(a)*240,y:G.p.y+Math.sin(a)*240,r:78,life:9999,prog:0,perma:true});}}
}
function drawOpsHUD(c){
 const o=opsStatus();c.textAlign='center';c.font='bold 12px Georgia,serif';
 const txt=`OPERATION   Delves ${o.dgD}/${o.dgT}   ·   Camps ${o.cD}/${o.cT}   ·   Boss ${o.boss?'✓':'—'}`;
 const w=c.measureText(txt).width+30,x=W/2-w/2,y=66;
 hudPlate(c,x,y,w,24,{ticks:false});c.fillStyle=o.all?'#ffd35a':'#e2c170';c.fillRect(x+2,y+20,(w-4)*o.pct,2);
 c.fillStyle=o.all?'#ffe58a':'#f0e8d4';c.fillText(txt,W/2,y+15);
}
