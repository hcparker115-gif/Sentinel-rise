/* ============================ shared party XP ============================
   In a party run the whole party shares one XP pool and one level, like Spell Brigade.
   - Each player publishes the XP they have collected this run (presence `xc`, tagged with the run id `xr`).
     The party total is the sum, so every client works out the same level at the same moment.
   - XP orbs from a kill exist on every client; when anyone collects one, the others drop their copy
     (presence `oc`: the kill ids of recently collected orbs), so each orb counts once.
   - A level-up pauses the whole party. Once you have chosen you wait (up to 30 s) until every teammate has
     chosen too (presence `lc`: the level whose card you have taken). The world stays frozen for everyone.
   Strategists (role 'strat') do not level and are never waited on. Solo runs are unchanged. */
const LV_WAIT=30;
Object.assign(Party,{
 xcMax:{},ocQ:[],ocT:0,lvTarget:1,
 /* stable key per teammate: survives a reconnect, which changes the peer id */
 mateKey(m){return (m.pr.jt||0)+':'+(m.pr.n||'');},
 xpShared(){return !!(Net.room&&G&&G.prun&&G.role!=='strat'&&!G.tut);},
 partyXp(){let t=Math.floor(G.xc||0);for(const k in this.xcMax)t+=this.xcMax[k];return t;},
 addXp(v){G.xc=(G.xc||0)+v;this.xpCheck();},
 /* turn the party total into a level; start a level-up when the party has reached a new one */
 xpCheck(){
  let L=1,rem=this.partyXp();while(rem>=xpNeed(L)&&L<999){rem-=xpNeed(L);L++;}
  this.lvTarget=L;
  if(L>G.level){
   if(G.state==='play'||G.luWait){this.endWait();G.level++;G.xpNeed=xpNeed(G.level);G.xp=0;G.lvSync=true;showLevelUp();this.lvNote('Choose a boon (press 1, 2 or 3). The party levels together.');}
   else G.xp=G.xpNeed;
  }else{G.xpNeed=xpNeed(G.level);G.xp=rem;}
 },
 /* the card for this level is taken: go on to the next level, wait for teammates, or play on */
 afterPick(){
  this.xpCheck();if(G.state!=='play')return;
  if(this.pendingMates().length){G.state='levelup';G.lvSync=true;G.luWait=true;G.luWaitT=LV_WAIT;this.waitUI();}
  else G.lvSync=false;
 },
 pendingMates(){const L=this.lvTarget||G.level;return this.live().filter(m=>m.pr.xr===G.prun&&m.pr.rl!=='st'&&(m.pr.lc||0)<L);},
 endWait(){if(!G.luWait)return;G.luWait=false;G.lvSync=false;G.state='play';$('#levelup').classList.remove('show');},
 lvNote(t){const n=$('#levelup .note');if(n)n.textContent=t;},
 waitUI(){
  const pm=this.pendingMates(),names=pm.map(m=>m.pr.n||'a teammate').join(', ');
  this.lvNote('Your party levels together');
  $('#lvcards').innerHTML=`<div style="padding:26px 10px;font-size:17px;color:#e9e2d0;text-align:center">Waiting for <b style="color:var(--gold)">${names||'your party'}</b> to choose…<div style="margin-top:8px;font-size:13px;color:#9aa3b5">The battle resumes when everyone has picked (${Math.max(0,Math.ceil(G.luWaitT||0))} s)</div></div>`;
  $('#levelup').classList.add('show');
 },
 /* is the whole party frozen on a level-up? then only the network keeps running */
 lvPause(){return !!(G&&G.lvSync&&G.state==='levelup'&&this.xpShared());},
 /* runs every frame from Party.tick */
 lvTick(dt){
  if(!this.xpShared())return;
  for(const m of this.others()){if(m.pr.xr!==G.prun||m.pr.rl==='st')continue;const k=this.mateKey(m),v=Math.floor(m.pr.xc||0);if(v>(this.xcMax[k]||0))this.xcMax[k]=v;}
  this.xpCheck();
  if(G.luWait){G.luWaitT-=dt;if(!this.pendingMates().length||G.luWaitT<=0)this.endWait();else if((this.ocT=(this.ocT||0)-dt)<=0){this.ocT=.25;this.waitUI();}}
  // orbs a teammate in my zone has already collected
  const zk=this.zoneKey();
  for(const m of this.others()){const oc=m.pr.oc;if(!oc||oc.k!==zk||!oc.s)continue;
   const got=new Set();for(let i=0;i+2<=oc.s.length;i+=2)got.add(dec(oc.s,i,2));
   for(const o of G.orbs)if(o.kn!=null&&o.zk===zk&&got.has(o.kn))o.dead=true;}
 },
 orbTaken(o){if(this.xpShared()&&o.kn!=null)this.ocQ.push([o.kn,o.zk,performance.now()]);},
 /* presence fields for shared XP, merged into the regular update */
 xpPres(o){
  if(!this.xpShared()){o.xc=o.xr=o.lc=o.oc=null;return;}
  o.xc=Math.floor(G.xc||0);o.xr=G.prun;o.lc=G.state==='levelup'&&G.lvSync&&!G.luWait?G.level-1:G.level;
  const now=performance.now(),zk=this.zoneKey();this.ocQ=this.ocQ.filter(q=>now-q[2]<2500).slice(-60);
  const s=this.ocQ.filter(q=>q[1]===zk).map(q=>enc(q[0]&4095,2)).join('');o.oc=s?{k:zk,s}:null;
 },
});
/* a party run gets its run id from the host's start, so XP from an older run never counts */
{const _sr=Party.startRun.bind(Party);Party.startRun=function(seed,go){_sr(seed,go);this.xcMax={};this.ocQ=[];G.prun=this.lastGo||null;G.xc=0;G.lvSync=false;G.luWait=false;};}
{const _tk=Party.tick.bind(Party);Party.tick=function(dt){if(G&&G.state!=='ended'&&Net.room){this.lvTick(dt);if(this.lvPause())G.p.inv=Math.max(G.p.inv||0,.5);}_tk(dt);};}
{const _sl=showLevelUp;showLevelUp=function(){_sl();if(!Party.xpShared())Party.lvNote('Choose a boon (press 1, 2 or 3)');};}
