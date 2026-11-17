/* ============================ dodge ============================
   Alt / Option (or the small round button above the ability button on touch screens): a short dash in the direction you
   are moving (or facing, when standing still). About 0.3 s of invulnerability, 2.5 s cooldown. Roots still hold
   you in place, but the invulnerability still applies. Strategists and downed heroes can't dodge. */
const DODGE={cd:2.5,inv:.3,T:.18,dist:150};
const Dodge={
 ready(){return G&&G.clk>=(G.dgT||0);},
 use(){
  if(!G||G.state!=='play'||G.role==='strat'||G.cmd||G.p.down||G.trans||!this.ready())return;
  const p=G.p;let dx=p.vx||0,dy=p.vy||0,m=Math.hypot(dx,dy);
  if(m<5){dx=p.face>=0?1:-1;dy=0;m=1;}
  G.dodge={dx:dx/m,dy:dy/m,t:DODGE.T};G.dgT=G.clk+DODGE.cd;p.inv=Math.max(p.inv||0,DODGE.inv);
  spark(p.x,p.y-14,'#cfe6ff',8,120);
 },
 /* called from update() right after the hero's walking velocity is set */
 move(p,dt){const D=G.dodge;if(!D)return;D.t-=dt;
  if((p.rootT||0)>G.clk){G.dodge=null;return;}
  const sp=DODGE.dist/DODGE.T;p.vx=D.dx*sp;p.vy=D.dy*sp;
  if(!LowFx.on()&&G.fx.length<300)G.fx.push({k:'p',x:p.x+rand(-6,6),y:p.y-rand(6,30),vx:-D.dx*40,vy:-D.dy*40,t:.25,max:.25,col:'#9fc8ff',r:rand(2,3.5)});
  if(D.t<=0)G.dodge=null;},
 hud(c){if(!G||G.role==='strat'||!Ability.btn)return;const a=Ability.btn,r=18,x=a.x,y=a.y-a.r-r-18,left=Math.max(0,(G.dgT||0)-G.clk);
  c.save();c.fillStyle='#0b1422';c.globalAlpha=.95;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle=left?'#6d5a3a':'#9fc8ff';c.lineWidth=2;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
  if(left){c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*left/DODGE.cd);c.closePath();c.fill();}
  c.font='16px serif';c.textAlign='center';c.fillStyle='#e8f2ff';c.fillText('💨',x,y+6);c.font='bold 9px Georgia,serif';c.fillStyle=left?'#9aa':'#cfe6ff';c.fillText(left?left.toFixed(1)+'s':'Alt',x,y+r+11);c.restore();
  this.btn={x,y,r};},
};
/* Alt in a run: dodge, and keep the browser out of it. A lone Alt tap would move focus to the browser menu on
   Windows (prevented on keyup), and Alt+arrow / Alt+letter would go Back or open menus (prevented on keydown). */
const inField=()=>/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'');
addEventListener('keydown',e=>{if(!G||G.state==='ended'||inField())return;
  if(e.key==='Alt'){if(!e.repeat&&G.state==='play')Dodge.use();e.preventDefault();return;}
  if(e.altKey&&!e.ctrlKey&&!e.metaKey&&e.key!=='F4')e.preventDefault();},true);
addEventListener('keyup',e=>{if(e.key==='Alt'&&G&&G.state!=='ended'&&!inField())e.preventDefault();},true);
cv.addEventListener('pointerdown',e=>{const b=Dodge.btn;if(!G||G.state!=='play'||!b)return;if(Math.hypot(e.clientX-b.x,e.clientY-b.y)<b.r+8){e.stopImmediatePropagation();Dodge.use();}},true);
{const _h=Ability.hud.bind(Ability);Ability.hud=c=>{HudL.draw(c,'ability',()=>_h(c),()=>HudL.mapBtn('ability',Ability,'btn'));HudL.draw(c,'dodge',()=>Dodge.hud(c),()=>HudL.mapBtn('dodge',Dodge,'btn'));};}
