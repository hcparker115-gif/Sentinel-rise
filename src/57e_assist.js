/* ============================ warning-time assist ============================
   A setting ("Attack warning assist", on by default; Settings and the pause menu). While on, enemy and boss area
   attacks wait longer before they land when the game runs slowly or a party connection is poor, so players have
   time to see the warning and move. In a party the host's setting applies to everyone (presence `la`), because
   every zone owner has to time attacks the same way.
   - Performance: below 45 fps the wait grows, up to +30% at 20 fps or less.
   - Connection: the round trip to each teammate (an echoed time stamp), and how long we go without hearing
     from each teammate. About 120 ms of the round trip is the game's own update rhythm, so the wait only grows
     from 250 ms: up to +30% at 500 ms, and up to +50% at 900 ms or worse.
   Every player publishes their own numbers (presence `lq`); the zone owner, who runs the enemies, uses the worst
   of itself and its teammates in the zone. Covers every Wilds.tel warning (all zone kits), warlord kits, and the
   Bulwark, Hollow Drifter and Thornbow wind-ups. */
const Lag={
 fps:60,rtt:0,gap:{},m:1,_t:0,_last:0,
 pen(fps,rtt,gap){
  const pf=clamp((45-fps)/25,0,1)*.3;
  const net=Math.max(rtt||0,gap||0),pn=net<=250?0:net<=500?(net-250)/250*.3:Math.min(.5,.3+(net-500)/400*.2);
  return Math.max(pf,pn);},
 mine(){return this.pen(this.fps,this.rtt,0);},
 /* who decides: the host in a party run, otherwise this player */
 partyHost(){if(typeof Net==='undefined'||!Net.room||!G||!G.prun)return null;const h=Party.host();return h&&!h.me?h:null;},
 enabled(){const h=this.partyHost();if(h)return h.pr.la!==0;return save.lagAssist!==false;},
 mul(){return this.m;},
 /* once a second: recompute the multiplier and the wind-up constants */
 refresh(){
  let p=this.mine();
  if(typeof Net!=='undefined'&&Net.room&&G){const zk=Party.zoneKey();
   for(const m of Party.live()){if(m.pr.z!==zk)continue;const q=m.pr.lq;if(q)p=Math.max(p,this.pen(q[0],q[1],0));
    const g=this.gap[m.id];if(g)p=Math.max(p,this.pen(60,0,g.ema));}}
  const target=this.enabled()?1+p:1;this.m+=(target-this.m)*.5;if(Math.abs(target-this.m)<.01)this.m=target;
  this.applyConst();},
 base:null,
 applyConst(){
  if(typeof BW==='undefined'||typeof HOLLOW==='undefined')return;
  if(!this.base)this.base={bash:BW.A.bash.wind,mace:BW.A.mace.wind,dr:HOLLOW.h_drifter.atk.wind,rel:HOLLOW.h_thornbow.shot.rel,end:HOLLOW.h_thornbow.shot.end,lock:HOLLOW.h_thornbow.shot.lock};
  const B=this.base,m=this.m,S=HOLLOW.h_thornbow.shot;
  BW.A.bash.wind=B.bash*m;BW.A.mace.wind=B.mace*m;HOLLOW.h_drifter.atk.wind=B.dr*m;
  S.rel=B.lock+(B.rel-B.lock)*m*1.6;S.end=B.end+(S.rel-B.rel);},
 /* frame timing, measured on its own so it also sees menus and the hub */
 frame(ts){if(this._last){const d=ts-this._last;if(d>0&&d<500)this.fps+=(1000/d-this.fps)*.05;}this._last=ts;
  if(ts-this._t>1000){this._t=ts;this.refresh();}
  requestAnimationFrame(t=>this.frame(t));},
 /* how often each teammate's updates reach us (they send ten a second) */
 heard(list){const now=performance.now();
  for(const p of list||[]){if(p.isMe)continue;const g=this.gap[p.peer]||(this.gap[p.peer]={at:now,ema:100,pr:null});
   if(p.presence!==g.pr){g.pr=p.presence;const d=now-g.at;g.at=now;if(d<5000)g.ema+=(d-g.ema)*.2;}}},
};
requestAnimationFrame(t=>Lag.frame(t));
/* round trip to each teammate, the same on every host: we stamp our update (pt), each teammate echoes the stamp
   back with how long they held it (ec), and the difference is the time on the wire both ways */
Object.assign(Lag,{seenPt:{},rttM:{},
 echo(o){const now=performance.now();o.pt=Math.round(now)%1e8;const ec=[];
  for(const m of Party.others()){const pt=m.pr.pt;if(pt==null)continue;const k=Party.mateKey(m);let s=this.seenPt[k];
   if(!s||s.pt!==pt)s=this.seenPt[k]={pt,at:now};ec.push([k,pt,Math.round(now-s.at)]);
   const e=(m.pr.ec||[]).find(x=>x[0]===this.myKey());if(e){const d=(now-e[1]-e[2]+1e8)%1e8;if(d>=0&&d<5000){const r=this.rttM[k];this.rttM[k]=r==null?d:r+(d-r)*.2;}}}
  o.ec=ec.length?ec:null;
  let mx=0;const zk=Party.zoneKey();for(const m of Party.live())if(m.pr.z===zk){const r=this.rttM[Party.mateKey(m)];if(r>mx)mx=r;}this.rtt=mx;},
 myKey(){const me=Party.members().find(m=>m.me);return me?Party.mateKey(me):'';},
});
{const _sp=Net.setPeers.bind(Net);Net.setPeers=function(list){Lag.heard(list);return _sp(list);};}
/* publish our numbers with the regular presence update */
{const _xp=Party.xpPres;Party.xpPres=function(o){if(_xp)_xp.call(this,o);Lag.echo(o);o.lq=[Math.round(Lag.fps),Math.round(Lag.rtt)];o.la=save.lagAssist===false?0:1;};}
/* every Wilds.tel warning waits longer (wraps the sharing wrapper, so teammates get the longer time too) */
{const _t=Wilds.tel;Wilds.tel=function(o){if(o&&o.at&&!o._lq){o._lq=1;o.at*=Lag.mul();}return _t.call(this,o);};}
/* show it, so a slower attack doesn't feel like a bug */
{const _h=drawPartyHUD;drawPartyHUD=function(c){_h(c);if(G&&Lag.m>1.04&&G.state==='play'){c.save();c.font='bold 11px Georgia,serif';c.textAlign='right';c.fillStyle='#9fc8ff';
  c.fillText(`Attack warnings +${Math.round((Lag.m-1)*100)}% (${Lag.mine()>=(Lag.m-1)-.01?'performance':'connection'})`,W-14,H-8);c.restore();}};}
/* the setting: a checkbox in Settings and in the pause menu. In a party run only the host's checkbox counts. */
const LagUI={
 row(id){const l=document.createElement('label');l.className='sr-set';l.style.cssText='display:flex;gap:8px;align-items:flex-start;cursor:pointer;text-align:left;margin:0 0 12px';
  l.innerHTML=`<input type="checkbox" id="${id}" style="margin-top:3px"> <span>Attack warning assist <small style="display:block" id="${id}N">When the game runs slowly or a connection lags, enemy and boss attacks wait up to 50% longer before they land. In a party, the host's choice applies to everyone.</small></span>`;return l;},
 sync(){const h=Lag.partyHost();for(const id of ['lagA','pLagA']){const b=document.getElementById(id);if(!b)continue;
   b.checked=Lag.enabled();b.disabled=!!h;const n=document.getElementById(id+'N');
   if(n)n.textContent=h?`Set by the party host, ${h.pr.n||'your host'}: ${Lag.enabled()?'on':'off'} for everyone.`:'When the game runs slowly or a connection lags, enemy and boss attacks wait up to 50% longer before they land. In a party, the host\'s choice applies to everyone.';}},
 init(){
  const sb=document.querySelector('#settings .box'),lf=document.getElementById('lowfx');
  if(sb&&!document.getElementById('lagA')){const r=this.row('lagA');const after=lf&&lf.closest('label');if(after)after.after(r);else sb.appendChild(r);}
  const pb=document.querySelector('#pause .box');
  if(pb&&!document.getElementById('pLagA')){const r=this.row('pLagA');r.style.margin='0 0 14px';const btns=[...pb.children].find(e=>e.querySelector&&e.querySelector('#resume'));pb.insertBefore(r,btns||null);}
  for(const id of ['lagA','pLagA']){const b=document.getElementById(id);if(b)b.onchange=()=>{save.lagAssist=b.checked;writeSave();Lag.refresh();this.sync();};}
  for(const sel of ['#settings','#pause']){const el=$(sel);if(el)new MutationObserver(()=>{if(el.classList.contains('show'))this.sync();}).observe(el,{attributes:true,attributeFilter:['class']});}
  this.sync();},
};
LagUI.init();
