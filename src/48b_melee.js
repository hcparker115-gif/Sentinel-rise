/* ============================ melee rework ============================
   For champions who fight in the thick of it. A champion is "melee" when their signature weapon is a close-range
   one (MELEE_W). Their weapons' swings are also larger for everyone (see FIRE.blade / slam / lance in 40_game.js).
   - Life steal: hits landed within MELEE_R of a melee champion heal 5% of the damage (at most 3% of max HP a
     second), and the Vampiric gear effect heals twice as much on those hits.
   - Frontline: while enemies are within MELEE_R, a melee champion takes 20% less damage, +3% for each extra
     enemy close by, up to 35%. A gold ring under the hero shows when it is active. */
const MELEE_W=['blade','slam','lance','fnova','axe'],MELEE_R=170;
const Melee={
 on(){return !!(G&&G.hero&&MELEE_W.includes(G.hero.weapon)&&G.role!=='strat');},
 near(){ // enemies close to the hero, counted once per frame
  if(this._at===G.clk)return this._n;this._at=G.clk;let n=0;const p=G.p;
  for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-p.x,(e.y-p.y)*1.25)<MELEE_R+(e.r||0))n++;}
  return this._n=n;},
 front(){return this.on()&&!G.p.down&&this.near()>0;},
 dr(){if(!this.on())return 1;const n=this.near();return n?1-Math.min(.35,.2+.03*(n-1)):1;},
 close(e){return this.on()&&Math.hypot(e.x-G.p.x,(e.y-G.p.y)*1.25)<MELEE_R+(e.r||0)+40;},
 leech(d){const p=G.p;if(p.down)return;
  if(this._lt!==Math.floor(G.clk)){this._lt=Math.floor(G.clk);this._lb=G.S.maxhp*.03;}
  const h=Math.min(d*.05,this._lb||0);if(h<=0)return;this._lb-=h;p.hp=Math.min(G.S.maxhp,p.hp+h);},
};
/* life steal on close hits */
{const _h=hitEnemy;hitEnemy=function(e,d,kx,ky,noCrit,noFx){const was=e&&!e.dead,hp0=e?e.hp:0;G._melHit=was&&Melee.close(e);
  try{_h(e,d,kx,ky,noCrit,noFx);}finally{const m=G._melHit;G._melHit=false;if(m){const dealt=G.fol?d:Math.max(0,hp0-e.hp);if(dealt>0)Melee.leech(dealt);}}};}
/* frontline damage resist */
{const _hp=hurtPlayer;hurtPlayer=function(d,src){return _hp(d*Melee.dr(),src);};}
/* show it: a gold ring under the hero while Frontline is up */
{const _dw=drawWards;drawWards=function(c,p){if(p===G.p&&Melee.front()){const k=.5+.5*Math.sin(G.clk*5);c.save();c.globalAlpha=.35+.2*k;c.strokeStyle='#e8c46a';c.lineWidth=2.5;c.beginPath();c.ellipse(p.x,p.y+2,30,12,0,0,TAU);c.stroke();c.restore();}_dw(c,p);};}
