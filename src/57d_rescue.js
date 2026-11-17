/* ============================ finding downed teammates ============================
   A teammate who goes down where you are not (a delve you are not in, or the world while you are in a delve)
   can still be reached:
   - everyone gets a banner when a teammate goes down, naming where;
   - in the world, the entrance of the delve they fell in carries a pulsing marker, and an edge arrow points at it;
   - inside a different delve, an arrow points at your way out;
   - walking into that delve puts you in the room where they fell, beside them (delves are generated from the
     entrance seed, so every client has the same layout). Cleared delves stay enterable for this (40_game.js). */
Object.assign(Party,{
 dnSeen:new Set(),
 downMates(){return this.live().filter(m=>m.pr.dn&&m.pr.rl!=='st');},
 entrOf(z){return z&&z[0]==='d'?WRLD.entr[+z.slice(1)]||null:null;},
 placeName(z){const en=this.entrOf(z);return en?Threat.name(en):'the open field';},
 /* banner the first time each teammate goes down */
 rescueTick(){
  const now=new Set();
  for(const m of this.downMates()){const k=this.mateKey?this.mateKey(m):m.id;now.add(k);
   if(!this.dnSeen.has(k)){const here=m.pr.z===this.zoneKey();
    banner(`${m.pr.n||'A teammate'} is down${here?'':' in '+this.placeName(m.pr.z)}!`,3);
    if(!here)toast(G.zone==='world'&&this.entrOf(m.pr.z)?'Follow the red marker to their delve to revive them.':G.zone==='dg'?'Leave this delve to reach them.':'Head out to find them.');}}
  this.dnSeen=now;
 },
 /* world-space marker over the entrance of a delve where a teammate is down */
 rescueDraw(c){
  if(G.zone!=='world')return;const k=.5+.5*Math.sin(G.clk*5);
  for(const m of this.downMates()){const en=this.entrOf(m.pr.z);if(!en)continue;
   c.save();c.globalAlpha=.55+.35*k;c.strokeStyle='#ff5a4a';c.lineWidth=3;c.beginPath();c.ellipse(en.x,en.y,70+8*k,30+4*k,0,0,TAU);c.stroke();
   c.globalAlpha=1;c.textAlign='center';c.font='bold 13px Georgia,serif';c.lineWidth=3;c.strokeStyle='#000c';const t=`✚ ${m.pr.n||'Ally'} is down inside`;c.strokeText(t,en.x,en.y-118);c.fillStyle='#ff8a7a';c.fillText(t,en.x,en.y-118);c.restore();}
 },
 /* screen-space arrows (drawn with the party HUD) */
 rescueHud(c){
  const zk=this.zoneKey();
  for(const m of this.downMates()){if(m.pr.z===zk)continue;const n=m.pr.n||'Ally';
   if(G.zone==='world'){const en=this.entrOf(m.pr.z);if(en)edgeArrow(c,en.x,en.y,'#ff5a4a',`${n} is down in ${this.placeName(m.pr.z)}`);}
   else if(G.dg&&G.dg.exit)edgeArrow(c,G.dg.exit.x,G.dg.exit.y,'#ff5a4a',`${n} is down in ${this.placeName(m.pr.z)}: leave the delve`);}
 },
 /* entering the delve a teammate fell in: start beside them */
 rescueSpawn(D,zk){
  const m=this.downMates().find(q=>q.pr.z===zk);if(!m)return;const p=G.p,tx=m.pr.x||0,ty=m.pr.y||0;
  const spots=[[40,18],[-40,18],[0,40],[40,-20],[-40,-20],[0,0]];let s=null;
  for(const [dx,dy] of spots)if(dgWalk(D,tx+dx,ty+dy)){s=[tx+dx,ty+dy];break;}
  if(!s)return;p.x=s[0];p.y=s[1];G.cam.x=p.x-W/2/Z;G.cam.y=p.y-22-H/2/Z;G.curRoom=dgRoomAt(D,p.x,p.y);
  for(const a of G.allies||[])if(!a.dead){a.x=p.x+rand(-30,30);a.y=p.y+rand(10,40);}
  toast(`You find ${m.pr.n||'your teammate'} where they fell. Stand beside them to revive.`);
 },
});
{const _tk=Party.tick.bind(Party);Party.tick=function(dt){if(G&&G.state!=='ended'&&Net.room&&(this._rsT=(this._rsT||0)-dt)<=0){this._rsT=.25;this.rescueTick();}_tk(dt);};}
{const _d=Relic.draw.bind(Relic);Relic.draw=c=>{if(Net.room&&G)Party.rescueDraw(c);_d(c);};}
{const _h=drawPartyHUD;drawPartyHUD=function(c){_h(c);if(Net.room&&G)Party.rescueHud(c);};}
