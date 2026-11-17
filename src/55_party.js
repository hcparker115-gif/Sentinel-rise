/* ============================ party co-op (up to 4) ============================
   Presence-only design: every player simulates their own copy of the world from a shared seed and
   publishes position/state through the artifact `room`. Teammates are drawn as live ghosts; the
   difficulty each client faces scales with party size and party gear. Works solo when no room exists. */
const PCOL=['#7fd0ff','#ffd35a','#9aff8a','#ff9ad0'];
const Net={lobby:null,room:null,code:null,peers:[],unsub:null,err:'',
 init(){
  try{if(window.claude&&claude.use){claude.use('room').then(r=>{Net.lobby=r||null;if(window.__renderParty)__renderParty();}).catch(()=>{});}}catch(e){}
 },
 async join(code){
  if(!Net.lobby)return false;
  try{
   Net.room=await Net.lobby.join('hr-'+code);Net.code=code;Party.lastGo=null;Net.mine={};
   Net.unsub=Net.room.onPeers(ch=>Net.setPeers(ch.peers));
   Net.pres({n:Party.name(),hr:save.hero,gs:gearScore(),jt:Date.now(),st:0,go:null,rl:save.role==='strat'?'st':null});
   return true;
  }catch(e){const c=e&&e.code;Net.err=c==='not_permitted'||c==='not_granted'?'Party rooms are not open to this view: sign in to Claude and open the game from a link shared with you directly.':c==='limit_reached'?'Too many rooms open right now. Try again in a moment.':'Could not reach the party room ('+String(e&&(e.message||c)||e)+'). Try again.';Net.room=null;Net.code=null;return false;}
 },
 async leave(){try{if(Net.unsub)Net.unsub();if(Net.room)await Net.room.leave();}catch(e){}Net.room=null;Net.code=null;Net.peers=[];Net.unsub=null;Net.mine={};Party.ghosts.clear();if(G&&G.pm)G.pm=partyScale();if(window.__renderParty)__renderParty();},
 /* presence must fit the room's limits (4 KiB merged, 1 KiB per string), or the platform refuses the whole update
    and teammates see us freeze. Keep a copy of what we have sent and trim the bulkiest fields before sending. */
 mine:{},LIM:3900,perr:'',
 bytes(o){return new TextEncoder().encode(JSON.stringify(o)).length;},
 merged(o){const m=Object.assign({},Net.mine);for(const k in o){if(o[k]===null)delete m[k];else m[k]=o[k];}return m;},
 pres(o){if(!Net.room)return;let m=Net.merged(o);
  if(Net.bytes(m)>Net.LIM){for(const k of ['en','es','kl','hu','ht','tw','sq','cl','bq']){if(!(k in m))continue;let v=m[k];
    while(Array.isArray(v)&&v.length>1&&Net.bytes(m)>Net.LIM){v=v.slice(0,Math.ceil(v.length/2));o[k]=m[k]=v;}
    if(k==='en'&&v&&Array.isArray(v.s))while(v.s.length&&Net.bytes(m)>Net.LIM){v={k:v.k,s:v.s.slice(0,-1)};o[k]=m[k]=v;}
    if(Net.bytes(m)<=Net.LIM)break;o[k]=null;delete m[k];}}
  Net.mine=m;Net.room.presence(o).catch(e=>{Net.perr=String(e&&(e.code||e.message)||e);if(!Net.pwarn){Net.pwarn=1;console.warn('party update refused:',e);}Net.mine=Net.merged({});});},
 setPeers(list){Net.peers=list;Party.onPeers();}
};
function gearScore(){
 let s=0;for(const k of SLOTS){const it=save.equipped[k];if(it)s+=it.ilvl*(1+it.rarity*.35);}
 return Math.round(s);
}
const Party={ghosts:new Map(),lastGo:null,fire:null,fireN:0,tickT:0,
 name(){let n=(save.pname||'').replace(/[^\w \-']/g,'').slice(0,14).trim();if(!n){n=HEROES[save.hero].name;}return n;},
 members(){ // everyone in the party room (this tab only, not my other tabs), earliest joiner = host; max 4
  if(!Net.room)return [];
  return Net.peers.filter(p=>p.presence&&p.presence.jt&&!(p.isMe&&!p.sameTab)).map(p=>({id:p.peer,me:!!p.isMe,pr:p.presence})).sort((a,b)=>a.pr.jt-b.pr.jt||(a.id<b.id?-1:1)).slice(0,4);
 },
 active(){return !!Net.room&&this.members().length>1;},
 others(){return this.members().filter(m=>!m.me);},
 host(){const m=this.members();return m[0]||null;},
 isHost(){const h=this.host();return !h||h.me;},
 onPeers(){
  const ms=this.members();
  // party is full: the 5th joiner steps out
  if(Net.room&&Net.peers.length&&!ms.some(m=>m.me)&&Net.peers.some(p=>p.sameTab&&p.presence&&p.presence.jt)){toast('That party is full (4 players)');Net.leave();return;}
  // ghosts follow presence
  const ids=new Set();
  for(const m of ms){if(m.me)continue;ids.add(m.id);let g=this.ghosts.get(m.id);const pr=m.pr;
   if(!g){g={id:m.id,x:pr.x||0,y:pr.y||0,vx:0,vy:0,walk:0,face:1,dir:'f',seenFire:0};this.ghosts.set(m.id,g);}
   g.pr=pr;g.col=PCOL[ms.indexOf(m)%4];}
  for(const k of [...this.ghosts.keys()])if(!ids.has(k))this.ghosts.delete(k);
  // host started a run -> everyone in the lobby drops in
  const h=this.host();
  if(h&&!h.me&&h.pr.go&&h.pr.go.id!==this.lastGo&&(!G||G.state==='ended')&&$('#hub').classList.contains('show')){this.lastGo=h.pr.go.id;this.startRun(h.pr.go.seed,h.pr.go);}
  if(G&&G.state!=='ended'&&G.pm)G.pm=partyScale();
  if(G&&G.state!=='ended')this.processEvents();
  if(window.__renderParty)__renderParty();
 },
 startRun(seed,go){
  $('#summary').classList.remove('show');go=go||{};
  startRun({seed,keepSeed:true,zone:go.zn,mission:go.ms,role:save.role==='strat'?'strat':'hero',terr:go.terr,outposts:go.out,depots:go.dep,sect:go.sc});
  if(!this.ze||Date.now()-this.ze>2000)this.ze=Date.now();this.lastZk='w';this.prox.clear();G.fol=this.role('w')==='fol';if(G.fol){G.enemies=[];G.boss=null;}
  this.fire=null;Net.pres({st:1,ex:0,dn:0,hr:save.hero,gs:gearScore(),n:this.name()});
 },
 hostStart(){
  const seed=save.seed;this.lastGo={id:Date.now()}.id;this.ze=Date.now();
  const cp=ensureCamp(),tz=Terr.zoneState(cp.zone).slice(),to=(cp.outposts&&cp.outposts[cp.zone])||[],tdp=(cp.depots&&cp.depots[cp.zone])||[];Net.pres({go:{id:this.lastGo,seed,zn:cp.zone,ms:cp.mission,terr:tz,out:to,dep:tdp,sc:Sect.target()},st:1,z:'w',ze:this.ze,ex:0,dn:0,hr:save.hero,gs:gearScore(),n:this.name()});
  this.startRun(seed,{zn:cp.zone,ms:cp.mission,terr:tz,out:to});
 },
 runEnded(ok){this.fire=null;this.bq=null;this.ea=null;this.dep=null;if(Net.room){const o={st:0,ex:1,dn:0,ok:ok?1:0,sq:null,tw:null,ms:null};if(Party.isHost())o.go=null;Net.pres(o);}},
 /* teammates currently in the run and in the same zone */
 live(){return this.others().filter(m=>m.pr.st&&!m.pr.ex);},
 zoneKey(){return G.zone==='dg'&&G.stash?'d'+WRLD.entr.indexOf(G.stash.entr):'w';},
 near(){return this.live().filter(m=>m.pr.z===this.zoneKey());}
};
/* difficulty each client faces: players in the run + party gear level & rarity */
function partyScale(){
 const others=Party.live(),n=1+others.length;
 let gs=gearScore(),cnt=1;for(const m of others){gs+=m.pr.gs||0;cnt++;}
 const gf=clamp((gs/cnt)/40,0,1.5);
 // party size ramps up to the full bonus at 4 players: foes +20% health, +10% damage, spawns +30%, XP +30%
 const f=clamp((n-1)/3,0,1);
 return {n,gf,f,hp:(1+.2*f)*(1+.3*gf),dmg:(1+.1*f)*(1+.1*gf),spawn:1+.3*f,xp:1+.3*f,boost:.05*(n-1)+.07*gf,tAdd:0};
}
/* downed / revive */
function partyDown(){
 const p=G.p;p.down=true;p.hp=0;p.rvp=0;p.inv=99;G.shake=.3;banner('You are down! A teammate can revive you',3);
}
function partyUpdateDown(dt){
 const p=G.p;
 const mates=Party.near().filter(m=>!m.pr.dn&&Math.hypot((m.pr.x||0)-p.x,(m.pr.y||0)-p.y)<64);
 if(mates.length)p.rvp=Math.min(1,(p.rvp||0)+dt/3.2*Math.min(2,mates.length));else p.rvp=Math.max(0,(p.rvp||0)-dt*.4);
 if(p.rvp>=1){p.down=false;p.rvp=0;p.hp=G.S.maxhp*.5;p.inv=2;banner('Revived!',2);spark(p.x,p.y-22,'#9aff8a',16,160);return;}
 G.downT=(G.downT||0)+dt;
 if(Party.live().every(m=>m.pr.dn)){endRun(false);}
}
/* my revive progress on downed teammates, drawn over them */
function drawGhost(c,g){
 const pr=g.pr||{},h=HEROES[pr.hr]||G.hero;
 const p={x:g.x,y:g.y,vx:pr.dn?0:g.vx,vy:pr.dn?0:g.vy,face:g.face,dir:g.dir,walk:g.walk,inv:0,_rig:g._rig,down:!!(pr.dn&&h.rig),atkT:g.atkT,atkD:g.atkD,atkA:g.atkA};
 c.save();
 c.strokeStyle=g.col;c.lineWidth=2;c.globalAlpha=.8;c.beginPath();c.ellipse(g.x,g.y,h.h*.22,h.h*.07,0,0,TAU);c.stroke();c.globalAlpha=1;
 if(pr.dn&&!h.rig){c.translate(g.x,g.y);c.rotate(-1.3);c.translate(-g.x,-g.y);c.globalAlpha=.7;}
 drawHero(c,p,h);g._rig=p._rig;
 c.restore();
 const ds=dscale(g.y),top=g.y-h.h*ds-14;
 c.textAlign='center';c.font='bold 11px Georgia,serif';c.lineWidth=3;c.strokeStyle='#000c';c.strokeText(pr.n||'Ally',g.x,top-7);c.fillStyle=g.col;c.fillText(pr.n||'Ally',g.x,top-7);
 const w=34,f=pr.mh?clamp((pr.hp||0)/pr.mh,0,1):1;c.fillStyle='#000a';c.fillRect(g.x-w/2,top,w,4);c.fillStyle=pr.dn?'#777':'#5ad06a';c.fillRect(g.x-w/2,top,w*f,4);
 if(pr.dn){const k=(pr.rv||0)/100;c.strokeStyle='#9aff8a';c.lineWidth=3;c.beginPath();c.arc(g.x,g.y-h.h*.5,16,-Math.PI/2,-Math.PI/2+TAU*Math.max(.02,k));c.stroke();c.fillStyle='#9aff8a';c.fillText('REVIVE',g.x,top-20);}
}
function drawPartyHUD(c){
 const ms=Party.others();if(!ms.length)return;
 if(HudL.begin(c,'party')){let y=H-24-ms.length*34,x=14;c.textAlign='left';
 ms.forEach((m,i)=>{const pr=m.pr,col=PCOL[Party.members().indexOf(m)%4];
  hudPlate(c,x,y,170,28,{ticks:false});c.fillStyle=col;c.fillRect(x+1,y+1,4,26);
  c.fillStyle='#e9e2d0';c.font='bold 11px Georgia,serif';c.fillText((pr.n||'Ally')+(pr.st&&!pr.ex?'':pr.ex?' · extracted':' · in camp'),x+10,y+12);
  const f=pr.mh?clamp((pr.hp||0)/pr.mh,0,1):0;c.fillStyle='#000c';c.fillRect(x+10,y+17,150,6);c.fillStyle=pr.dn?'#777':'#5ad06a';c.fillRect(x+10,y+17,150*f,6);
  y+=34;});HudL.end(c);}
 for(const g of Party.ghosts.values()){if(g.pr&&g.pr.st&&!g.pr.ex&&g.pr.z===Party.zoneKey())edgeArrow(c,g.x,g.y,g.pr.dn?'#ff5a4a':g.col,g.pr.dn?(g.pr.n||'Ally')+' is down: revive':(g.pr.n||'Ally'));}
 const pm=G.pm;if(pm&&pm.n>1&&HudL.begin(c,'party')){c.fillStyle='#e2b857';c.font='bold 11px Georgia,serif';c.textAlign='left';c.fillText(`Party of ${pm.n} · foes +${Math.round(pm.f*20)}% HP, +${Math.round(pm.f*10)}% dmg, +${Math.round(pm.f*30)}% spawns · XP +${Math.round(pm.f*30)}% · loot +${Math.round(pm.boost*100)}%`,14,H-8);HudL.end(c);}
 if(G.p.down){c.fillStyle='rgba(120,0,0,.28)';c.fillRect(0,0,W,H);c.fillStyle='#ffd0c0';c.font='bold 22px Georgia,serif';c.textAlign='center';c.fillText('You are down',W/2,H*.3);c.font='14px Georgia,serif';c.fillText('Stay put — a teammate can revive you ('+Math.round((G.p.rvp||0)*100)+'%)',W/2,H*.3+26);if(Party.live().length){c.font='12px Georgia,serif';c.fillStyle='#e9c0b0';c.fillText('Your party can see where you fell.',W/2,H*.3+46);}}
}
