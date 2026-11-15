/* ============================ Sentinel Watchtowers ============================
   Old Sentinel towers stand in the far zones (Hollowroot Wilds onward). Each is held by a Hollow warband.
   Clear the guards and hold the tower's ring to reclaim it: it fights for you for the rest of the run,
   stays yours in every later run of that zone, and every tower reclaimed strengthens the defences
   you can raise back at the main base (Arcanum Spire at 1, Verdant Spire at 3, +4% tower damage and HP each). */
const WT_HOLD=6,WT_R=120;
const Watch={
 key(z,i){return z+':'+i;},
 owned(){const c=save.camp;return c&&c.wt?Object.keys(c.wt).length:0;},
 bonus(){return 1+.04*Math.min(8,this.owned());},
 has(z,i){const c=save.camp;return !!(c&&c.wt&&c.wt[this.key(z,i)]);},
 /* world generation: positions for this zone (none before zone 3) */
 gen(w,r){w.watch=[];const z=w.zone||0;if(z<2)return;const n=z===2?2:3,prev=WRLD;WRLD=w;
  try{for(let k=0,t=0;k<n&&t<400;t++){const a=r()*TAU,d=3800+r()*3600,x=Math.cos(a)*d,y=Math.sin(a)*d;
   if(Terrain.inMountain(x,y,160)||w.entr.some(e=>Math.hypot(e.x-x,e.y-y)<700)||w.camps.some(c=>Math.hypot(c.x-x,c.y-y)<700)||w.watch.some(q=>Math.hypot(q.x-x,q.y-y)<1800))continue;
   w.watch.push({i:k,x,y});k++;}}finally{WRLD=prev;}},
 start(){G.watch=[];if(!WRLD.watch||G.mode==='td'||G.mode==='horde')return;const z=G.campZone||0;
  for(const q of WRLD.watch){const o={i:q.i,x:q.x,y:q.y,cap:this.has(z,q.i),prog:0,sp:false};G.watch.push(o);if(o.cap)this.raise(o,true);}},
 raise(o,quiet){if(!G.ms)return;const T=TOWERS.watch,k=Math.pow(Squad.es(),.5)*this.bonus();o.s={sid:++G.ms.sid,type:'watch',x:o.x,y:o.y,hp:T.hp*k,maxhp:T.hp*k,t:.5,k,flash:0,watch:true};G.ms.structs.push(o.s);},
 guards(o){const r=mulberry(WRLD.seed^(o.i*977+31)),z=G.campZone||0,L=DUNGEONS.gate.mobs,E=['d_warlord','s_foreman','mino2','g_warboss'];o.g=[];
  for(let k=0;k<2;k++){const a=r()*TAU,e=makeEnemy(rpick(r,E),o.x+Math.cos(a)*110,o.y+Math.sin(a)*80,{elite:true,hsMul:1.6+.25*z});G.enemies.push(e);o.g.push(e);}
  for(let k=0;k<8+2*z;k++){const a=r()*TAU,d=80+r()*200,e=makeEnemy(rpick(r,L),o.x+Math.cos(a)*d,o.y+Math.sin(a)*d*.8,{hsMul:1.3+.15*z});G.enemies.push(e);o.g.push(e);}
  banner('A Hollow warband holds the Sentinel Watchtower',2.6);},
 who(o){const out=[];if(G.role!=='strat'&&!G.p.down)out.push(G.p);for(const a of G.allies||[])if(!a.dead)out.push(a);return out.filter(u=>Math.hypot(u.x-o.x,(u.y-o.y)*1.2)<WT_R);},
 update(dt){if(!G.watch||!G.watch.length||G.zone!=='world'||G.fol)return;
  for(const o of G.watch){if(o.cap)continue;
   const nearHero=Math.hypot(G.p.x-o.x,G.p.y-o.y)<1300||(G.allies||[]).some(a=>!a.dead&&Math.hypot(a.x-o.x,a.y-o.y)<1100);
   if(!o.sp&&nearHero){o.sp=true;this.guards(o);}
   const foes=G.enemies.some(e=>!e.dead&&!e.dormant&&Math.hypot(e.x-o.x,e.y-o.y)<380);
   if(this.who(o).length&&!foes){o.prog=Math.min(1,o.prog+dt/WT_HOLD);if(o.prog>=1)this.capture(o);}
   else o.prog=Math.max(0,o.prog-dt/(WT_HOLD*2));}},
 capture(o){const c=ensureCamp(),z=G.campZone||0,before=this.owned();c.wt=c.wt||{};c.wt[this.key(z,o.i)]=1;o.cap=true;writeSave();this.raise(o);
  const n=this.owned();let msg='Sentinel Watchtower reclaimed';if(before<1&&n>=1)msg+=' — Arcanum Spire unlocked at the base';else if(before<3&&n>=3)msg+=' — Verdant Spire unlocked at the base';
  banner(msg,4);toast('Base towers now +'+Math.round((this.bonus()-1)*100)+'% damage and HP');spark(o.x,o.y-120,'#ffe9a0',26,180);Squad.syncUI&&Squad.syncUI();},
 draw(c,o){const im=typeof BSPR!=='undefined'&&BSPR.watch;if(!im)return;const h=150,w=h*im.width/im.height;shadow(c,o.x,o.y+4,w*.4,10,.32);
  c.drawImage(greyed(im,'grayscale(.7) brightness(.75)'),o.x-w/2,o.y-h*.94,w,h);
  const t=G.clk;c.save();c.strokeStyle=o.prog>0?'#ffe58a':'rgba(255,233,160,.5)';c.lineWidth=2.5;c.setLineDash([8,8]);c.lineDashOffset=-t*20;c.beginPath();c.ellipse(o.x,o.y,WT_R,WT_R*.7,0,0,TAU);c.stroke();c.setLineDash([]);
  if(o.prog>0){c.strokeStyle='#ffe58a';c.lineWidth=6;c.beginPath();c.ellipse(o.x,o.y,WT_R+8,WT_R*.7+6,0,-Math.PI/2,-Math.PI/2+TAU*o.prog);c.stroke();}
  if(Math.hypot(G.p.x-o.x,G.p.y-o.y)<700||G.cmd){c.font='bold 12px Georgia,serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#000b';c.fillStyle='#ffe9b0';const s=o.prog>0?'Reclaiming… '+Math.round(o.prog*100)+'%':'Sentinel Watchtower — clear the guards, then hold the ring';c.strokeText(s,o.x,o.y+WT_R*.7+22);c.fillText(s,o.x,o.y+WT_R*.7+22);}
  c.restore();}};
TOWERS.watch={name:'Sentinel Watchtower',icon:'🗼',cost:0,hp:3000,rng:430,cd:.7,dmg:30,col:'#ffe9a0'};
TOWERS.arcanum={name:'Arcanum Spire',icon:'💠',cost:170,hp:700,rng:340,cd:1.15,dmg:46,chain:4,col:'#7ad8ff'};
TOWERS.verdant={name:'Verdant Spire',icon:'💚',cost:200,hp:760,rng:470,cd:1.0,dmg:64,aoe:55,col:'#8aff7a'};
TOWER_ALL.push('arcanum','verdant');
