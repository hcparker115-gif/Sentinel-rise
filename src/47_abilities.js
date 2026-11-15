/* ============================ hero abilities & strategic spells ============================
   Every hero has one special ability (Q / Space, or the on-screen button).
   The strategist (command mode) has four strategic spells on the command bar.
   Forge WISDOM shortens cooldowns and lengthens effects of both; INTELLECT raises spell damage
   (abilities, strategic spells, magic weapons and Battlemages). */
const MAGIC_W=new Set(['thorn','sun','shard','meteor','nova','bolt']);
const fr=k=>{const r=(save.forge&&save.forge[k])||0;return typeof FORGE_DISC!=='undefined'&&!FORGE_DISC.has(k)?r*FORGE_K:r;};
const wisCD=()=>(1-.03*Research.lv('focus'))*(1-.07*fr('wisdom'))*((G&&G.S&&G.S.wisCD)||1),wisDur=()=>1+.1*fr('wisdom'),intDmg=()=>(1+.06*fr('intel'))*(G&&G.S&&G.S.at?1+.03*(G.S.at.int||0):1);
function abilityPower(){return Research.m('potency',.06)*(typeof Champ!=='undefined'?Champ.abMul():1)*(G.S?G.S.dmg:1)*(1+G.level*.07)*(1+G.t/420)*(1+.25*(G.campZone||0));}
function aoeHit(x,y,r,dmg,o){o=o||{};r*=Research.m('area',.06)*(o.raw?1:AREA());let n=0;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-x,(e.y-y)*1.3)<r+e.r){hitEnemy(e,dmg,(e.x-x)*(o.kb||1.5),(e.y-y)*(o.kb||1.5),false,true);if(o.stun)e.stun=Math.max(e.stun||0,o.stun);if(o.slow){e.slow=Math.max(e.slow||0,o.slow);e.slowAmt=Math.max(e.slowAmt||0,o.slowAmt||.5);}if(o.psn&&!G.fol)applyStatus(e,'p',Math.round(dmg*.12));n++;}}
 G.fx.push({k:'ring2',x,y,r,col:o.col||'#fff',t:.45,max:.45});spark(x,y-20,o.col||'#fff',18,r*1.4);return n;}
const HABIL={
 knight:{name:'Bulwark',icon:'🛡️',cd:20,desc:'Raise the shield: 60% less damage for 5s, and a shockwave hurls foes back.',use(){G.buf.dr=G.clk+5*wisDur();aoeHit(G.p.x,G.p.y,150,40*abilityPower(),{kb:4,col:'#bfd4ff'});}},
 paladin:{name:'Solar Flare',icon:'☀️',cd:22,magic:1,desc:'A burst of sunlight scorches foes around you and heals you and nearby allies.',use(){aoeHit(G.p.x,G.p.y,175,62*abilityPower()*intDmg(),{col:'#ffe08a'});const h=.18*wisDur();G.p.hp=Math.min(G.S.maxhp,G.p.hp+G.S.maxhp*h);for(const a of G.allies||[])if(!a.dead&&Math.hypot(a.x-G.p.x,a.y-G.p.y)<220)a.hp=Math.min(a.maxhp,a.hp+a.maxhp*h*1.5);}},
 gem:{name:'Crystal Barrage',icon:'💠',cd:18,magic:1,desc:'Eight crystal lances strike the nearest foes.',use(){const used=new Set();for(let i=0;i<8;i++){const t=nearest(G.p.x,G.p.y,460,used);if(!t)break;used.add(t);G.fx.push({k:'tr',x:G.p.x,y:G.p.y-30,x2:t.x,y2:t.y-t.h*.45,col:'#7ad8ff',t:.22,max:.22,w:4});hitEnemy(t,32*abilityPower()*intDmg(),0,0,false,true);}}},
 druid:{name:'Entangle',icon:'🌿',cd:20,magic:1,desc:'Roots burst from the ground, binding and poisoning everything nearby.',use(){aoeHit(G.p.x,G.p.y,195,26*abilityPower()*intDmg(),{stun:2.2*wisDur(),psn:1,kb:.2,col:'#9be07a'});}},
 orc:{name:'War Cry',icon:'📣',cd:24,desc:'Roar: +30% damage and +20% attack speed for you and your squad for 6s.',use(){G.buf.rage=G.clk+6*wisDur();aoeHit(G.p.x,G.p.y,130,18*abilityPower(),{kb:3,col:'#ff9a5a'});for(const a of G.allies||[])a.rage=G.clk+6*wisDur();}},
 troll:{name:'Earthshatter',icon:'⛰️',cd:22,desc:'Smash the earth: heavy damage and a stun in a wide ring.',use(){G.shake=Math.max(G.shake,.35);aoeHit(G.p.x,G.p.y,215,72*abilityPower(),{stun:1.2*wisDur(),kb:3,col:'#c8b090'});}},
 _melee:{name:'Whirlwind',icon:'🌀',cd:18,desc:'Spin through the crowd, striking everything around you.',use(){aoeHit(G.p.x,G.p.y,155,50*abilityPower(),{kb:3,col:'#e8e8ff'});}},
 _ranged:{name:'Fan of Blades',icon:'🗡️',cd:16,desc:'Unleash a storm of missiles at up to ten nearby foes.',use(){const used=new Set();for(let i=0;i<10;i++){const t=nearest(G.p.x,G.p.y,420,used);if(!t)break;used.add(t);G.fx.push({k:'tr',x:G.p.x,y:G.p.y-26,x2:t.x,y2:t.y-t.h*.45,col:'#ffe2a0',t:.18,max:.18,w:2});hitEnemy(t,22*abilityPower(),0,0,false,true);}}},
 _magic:{name:'Arcane Nova',icon:'✨',cd:20,magic:1,desc:'A wave of raw magic that damages and slows everything nearby.',use(){aoeHit(G.p.x,G.p.y,185,55*abilityPower()*intDmg(),{slow:3*wisDur(),slowAmt:.5,col:'#c8a0ff'});}}};
function heroAbility(h){h=h||G.hero;if(HABIL[h.id])return HABIL[h.id];const w=h.weapon;return MAGIC_W.has(w)?HABIL._magic:(w==='volley'||w==='knives')?HABIL._ranged:HABIL._melee;}
const Ability={
 ready(){if(Admin.on('cd'))return true;return G&&G.abT!==undefined?G.clk>=G.abT:true;},
 use(){if(!G||G.state!=='play'||G.role==='strat'||G.p.down)return;if(!this.ready())return;const A=heroAbility();G.buf=G.buf||{};A.use();Champ.afterQ(A);G.abT=G.clk+A.cd*wisCD()*Champ.cdMul();banner(A.name+'!',1.2);G.p.atkT=G.p.atkD=.3;Party.fire=[++Party.fireN,0,G.hero.weapon];},
 hud(c){if(!G||G.role==='strat')return;const A=heroAbility(),r=26,x=G.zone==='dg'?W-Math.min(190,W*.3)-70:G.terr?W-178:W-r-24,y=H-r-30;const left=Math.max(0,(G.abT||0)-G.clk),cd=A.cd*wisCD()*Champ.cdMul();
  c.save();c.globalAlpha=.97;{const g=c.createRadialGradient(x,y-r*.4,2,x,y,r);g.addColorStop(0,'#24406a');g.addColorStop(1,'#0b1422');c.fillStyle=g;}c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='#000a';c.lineWidth=5;c.beginPath();c.arc(x,y,r+2,0,TAU);c.stroke();c.strokeStyle=left?'#6d5a3a':'#e2c170';c.lineWidth=2.5;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();if(!left){c.strokeStyle='rgba(150,210,255,.55)';c.lineWidth=1;c.beginPath();c.arc(x,y,r-4,0,TAU);c.stroke();}
  if(left){c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*left/cd);c.closePath();c.fill();}
  c.font='22px serif';c.textAlign='center';c.fillText(A.icon,x,y+8);c.font='bold 10px Georgia,serif';c.fillStyle=left?'#9aa':'#ffe9b0';c.fillText(left?Math.ceil(left)+'s':'Q',x,y+r+12);c.restore();
  this.btn={x,y,r};}};
/* ---- strategic spells ---- */
const SPELLS={
 rally:{name:'Rally',icon:'📯',cd:35,desc:'Heal the squad 35% and hasten it for 6s.',target:false},
 firestorm:{name:'Firestorm',icon:'☄️',cd:30,desc:'Three meteors strike the target area.',target:true,r:150},
 frost:{name:'Frost Field',icon:'❄️',cd:28,desc:'Freezing ground slows foes in the area for 8s.',target:true,r:180},
 reinforce:{name:'Reinforce',icon:'🛡️',cd:60,desc:'Three militia arrive at the target for 40s.',target:true,r:60}};
const Spell={
 left(id){if(Admin.on('cd'))return 0;return Math.max(0,((G.spells||{})[id]||0)-G.clk);},
 cast(id,x,y){const S=SPELLS[id];if(!S||this.left(id)>0)return false;G.spells=G.spells||{};const pw=abilityPower()*intDmg();
  if(id==='rally'){for(const a of G.allies||[])if(!a.dead){a.hp=Math.min(a.maxhp,a.hp+a.maxhp*.35*wisDur());a.haste=G.clk+6*wisDur();}if(G.role!=='strat')G.p.hp=Math.min(G.S.maxhp,G.p.hp+G.S.maxhp*.12);G.fx.push({k:'ring2',x:Squad.anchor().x,y:Squad.anchor().y,r:220,col:'#ffe08a',t:.6,max:.6});}
  else if(id==='firestorm'){for(let i=0;i<3;i++)G.fx.push({k:'meteor',x:x+rand(-60,60),y:y+rand(-40,40),t:.7+i*.35,max:.7+i*.35,rad:85,dmg:70*pw});}
  else if(id==='frost'){(G.fields=G.fields||[]).push({x,y,r:S.r,t:8*wisDur(),dmg:6*pw});}
  else if(id==='reinforce'){for(let i=0;i<3;i++){const a=Squad.spawn('militia',x+rand(-40,40),y+rand(-30,30));a.temp=G.clk+40*wisDur();a.ord={k:'hold',x:a.x,y:a.y};Squad.overflow(a,{x,y});}}
  G.spells[id]=G.clk+S.cd*wisCD();spark(x||G.p.x,(y||G.p.y)-20,'#ffe9a0',14,140);banner(S.name+'!',1.4);return true;},
 update(dt){if(window.__autoab&&G.role!=='strat'&&Ability.ready()&&nearest(G.p.x,G.p.y,200)){Ability.use();G.abUses=(G.abUses||0)+1;}
  if(window.__autosp){const e=nearest(G.p.x,G.p.y,500);for(const id in SPELLS)if(this.left(id)<=0&&(e||!SPELLS[id].target)){if(this.cast(id,e?e.x:G.p.x,e?e.y:G.p.y))G.spUses=(G.spUses||0)+1;}}
  if(G.fields){for(const f of G.fields){f.t-=dt;f.tick=(f.tick||0)-dt;if(f.tick<=0){f.tick=.5;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-f.x,(e.y-f.y)*1.3)<f.r){e.slow=Math.max(e.slow||0,.7);e.slowAmt=Math.max(e.slowAmt||0,.6);if(!G.fol)hitEnemy(e,f.dmg,0,0,true,true);}}}}G.fields=G.fields.filter(f=>f.t>0);}
  if(G.allies)for(const a of G.allies)if(a.temp&&G.clk>a.temp&&!a.dead){a.dead=true;a.dt=0;}},
 draw(list,c){for(const f of G.fields||[])list.push({low:true,y:f.y,d:()=>{c.save();const g=c.createRadialGradient(f.x,f.y,10,f.x,f.y,f.r);g.addColorStop(0,'rgba(170,225,255,.32)');g.addColorStop(1,'rgba(170,225,255,0)');c.fillStyle=g;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.7,0,0,TAU);c.fill();c.strokeStyle='rgba(200,240,255,.5)';c.lineWidth=2;c.stroke();c.restore();}});}};
/* input: Q / Space for the hero ability; tap the ability button on touch */
addEventListener('keydown',e=>{if(!G||G.state!=='play')return;const k=e.key.toLowerCase();if((k==='q'||k===' ')&&!G.cmd)Ability.use();else if(k==='r'&&!G.cmd)Champ.useAb2();else if(k==='t'&&!G.cmd)Champ.useUlt();});
cv.addEventListener('pointerdown',e=>{if(!G||G.state!=='play'||G.cmd||!Ability.btn)return;for(const [bb,f] of [[Champ.btn2,'useAb2'],[Champ.btn3,'useUlt']])if(bb&&Champ.has(f==='useAb2'?6:20)&&Math.hypot(e.clientX-bb.x,e.clientY-bb.y)<bb.r+6){e.stopImmediatePropagation();Champ[f]();return;}const b=Ability.btn;if(Math.hypot(e.clientX-b.x,e.clientY-b.y)<b.r+8){e.stopImmediatePropagation();Ability.use();}},true);
