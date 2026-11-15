/* ============================ champion levels ============================
   Every hero levels up permanently from the gold and experience of the runs they lead.
   Each level: +1.5% damage and +2% HP. Milestones unlock new tools:
    2  Signature Rank II     · ability +25% power, −10% cooldown
    4  Talent                · a passive for the hero's style (Strength / Agility / Intelligence)
    6  Second ability [R]    · Shockwave Charge / Rain of Arrows / Meteor Storm
    8  Weapon mastery        · start every run with the signature weapon one level higher
   10  Signature Rank III    · +25% power and an aftershock that repeats it at half strength
   12  Second weapon         · start every run with a second weapon of the hero's style
   14  Second ability Rank II· −25% cooldown, +30% power
   16  Greater talent
   18  Commander's aura      · soldiers near the hero deal +15% damage and take 10% less
   20  Ultimate [T]          · Avatar: 10s of +40% damage, +25% speed, 30% less damage taken */
const CH_MAX=20;
const CH_MS=[[2,'Signature Rank II','Ability +25% power, −10% cooldown'],[4,'Talent','A passive for this hero\'s style'],[6,'Second ability [R]','A new active ability'],[8,'Weapon mastery','Signature weapon starts one level higher'],
 [10,'Signature Rank III','+25% power and an aftershock at half strength'],[12,'Second weapon','Start each run with a second weapon'],[14,'Second ability Rank II','−25% cooldown, +30% power'],[16,'Greater talent','A stronger passive'],
 [18,'Commander\'s aura','Soldiers near you deal +15% damage and take 10% less'],[20,'Ultimate [T]','Avatar: 10s of +40% damage, +25% speed, 30% less damage taken']];
const CH_TAL={str:[['Iron Will','Below 35% HP you take 25% less damage'],['Juggernaut','+15% max HP and +2 armor']],
 agi:[['Fleetfoot','+8% move speed, +10% attack speed'],['Deadeye','+10% critical hit chance']],
 int:[['Arcane Surge','+12% magic damage'],['Spellweaver','Abilities and strategic spells recharge 15% faster']]};
const CH_AB2={str:{name:'Shockwave Charge',icon:'💥',cd:16,desc:'Charge forward, smashing and hurling back everything in your path.'},
 agi:{name:'Rain of Arrows',icon:'🏹',cd:18,desc:'Five volleys rain down on the thickest pack of foes nearby.'},
 int:{name:'Meteor Storm',icon:'☄️',cd:22,desc:'Six meteors fall on nearby foes.'}};
const CH_W2={str:['axe','slam','lance','blade'],agi:['knives','volley','lance'],int:['bolt','nova','meteor','thorn']};
const Champ={
 get(id){save.champ=save.champ||{};if(!save.champ[id]){const old=(save.hxp&&save.hxp[id])||0;save.champ[id]={lv:1,xp:0};if(old)this.gain(id,old,true);}return save.champ[id];},
 need(lv){return Math.round(400*Math.pow(lv,1.35));},
 gain(id,xp,quiet){const c=save.champ&&save.champ[id]||this.get(id);c.xp+=xp;let up=0;while(c.lv<CH_MAX&&c.xp>=this.need(c.lv)){c.xp-=this.need(c.lv);c.lv++;up++;}if(c.lv>=CH_MAX)c.xp=Math.min(c.xp,this.need(CH_MAX));
  if(up&&!quiet)setTimeout(()=>toast(`${HEROES[id].name} reached champion level ${c.lv}!`),600);return up;},
 lv(id){id=id||(G&&G.hero&&G.hero.id);return id?this.get(id).lv:1;},
 has(n,id){return this.lv(id)>=n;},
 sty(h){return Gear.pri(h||G.hero);},
 /* stat hooks */
 stats(S,h){const L=this.lv(h.id),st=this.sty(h);S.dmg+=.015*(L-1);S.maxhp*=1+.02*(L-1);
  if(L>=4){if(st==='agi'){S.speed*=1.08;S.haste+=.1;}else if(st==='int')S.magM=(S.magM||1)*1.12;}
  if(L>=16){if(st==='str'){S.maxhp*=1.15;S.armor+=2;}else if(st==='agi')S.crit+=.1;}
  if(G&&G.av>G.clk){S.dmg*=1.4;S.speed*=1.25;S.taken*=.7;}},
 abMul(){const L=this.lv();return (L>=2?1.25:1)*(L>=10?1.25:1)*(G&&G.abPow||1);},
 cdMul(){const L=this.lv(),st=this.sty();return (L>=2?.9:1)*(L>=16&&st==='int'?.85:1);},
 lowHpDR(){return this.has(4)&&this.sty()==='str'&&G.p.hp<G.S.maxhp*.35?.75:1;},
 /* run start: weapon mastery & second weapon */
 startRun(){if(G.role==='strat')return;const L=this.lv(),st=this.sty();const w0=G.weapons.find(w=>w.id===G.hero.weapon);if(L>=8&&w0)w0.lvl++;
  if(L>=12){const pool=CH_W2[st].filter(id=>WEAPONS[id]&&FIRE[id]&&!G.weapons.some(w=>w.id===id));if(pool.length)G.weapons.push({id:pick(pool),lvl:1,t:.6,a:0});}
  G.ab2T=0;G.ultT=0;G.av=0;},
 /* aftershock (Signature Rank III) */
 afterQ(A){if(!this.has(10))return;G.chq=G.chq||[];G.chq.push({t:G.clk+.9,f:()=>{G.abPow=.5;try{A.use();}finally{G.abPow=1;}}});},
 /* second ability */
 ab2(){return CH_AB2[this.sty()];},
 ab2Cd(){return this.ab2().cd*(this.has(14)?.75:1)*wisCD()*this.cdMul();},
 useAb2(){if(!G||G.state!=='play'||G.role==='strat'||G.p.down||!this.has(6))return;if(G.clk<(G.ab2T||0)&&!Admin.on('cd'))return;const st=this.sty(),pw=abilityPower()*(this.has(14)?1.3:1)*(st==='int'?intDmg():1),p=G.p;
  G.ab2T=G.clk+this.ab2Cd();banner(this.ab2().name+'!',1.2);
  if(st==='str'){const t=nearest(p.x,p.y,500),a=t?Math.atan2(t.y-p.y,t.x-p.x):(p.face>0?0:Math.PI),L=300;for(let i=1;i<=6;i++){const x=p.x+Math.cos(a)*L*i/6,y=p.y+Math.sin(a)*L*i/6;aoeHit(x,y,90,22*pw,{kb:3,col:'#ffb070'});}
   const nx=p.x+Math.cos(a)*L,ny=p.y+Math.sin(a)*L;if(G.zone!=='dg'||dgWalk(G.dg,nx,ny,14,8)){p.x=nx;p.y=ny;}p.inv=Math.max(p.inv,.5);G.shake=Math.max(G.shake,.25);}
  else if(st==='agi'){const t=this.densest(520);for(let i=0;i<5;i++){G.chq=G.chq||[];G.chq.push({t:G.clk+.12+i*.45,f:()=>{const x=t.x+rand(-60,60),y=t.y+rand(-45,45);aoeHit(x,y,120,16*pw,{col:'#ffe2a0'});for(let k=0;k<8;k++)G.fx.push({k:'tr',x:x+rand(-90,90),y:y-260,x2:x+rand(-90,90),y2:y+rand(-40,40),col:'#ffe2a0',t:.15,max:.15});}});}}
  else{const used=new Set();for(let i=0;i<6;i++){const t=nearest(p.x,p.y,560,used);if(!t)break;used.add(t);G.chq=G.chq||[];G.chq.push({t:G.clk+.2+i*.22,f:()=>{if(t.dead)return;aoeHit(t.x,t.y,110,30*pw,{col:'#ff9a4a',burn:1});G.fx.push({k:'ring2',x:t.x,y:t.y,r:110*AREA(),col:'#ff9a4a',t:.4,max:.4});spark(t.x,t.y,'#ffb05a',14,200);}});}}
  Party.fire=[++Party.fireN,0,G.hero.weapon];},
 densest(r){let b=null,bn=-1;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-G.p.x,e.y-G.p.y)>r)continue;let n=0;for(const o of G.enemies)if(!o.dead&&!o.dormant&&Math.hypot(o.x-e.x,o.y-e.y)<130)n++;if(n>bn){bn=n;b=e;}}return b||{x:G.p.x+120,y:G.p.y};},
 /* ultimate */
 useUlt(){if(!G||G.state!=='play'||G.role==='strat'||G.p.down||!this.has(20))return;if(G.clk<(G.ultT||0))return;G.ultT=G.clk+90*wisCD();G.av=G.clk+10;refreshStats();banner('⚜️ AVATAR!',2);G.shake=Math.max(G.shake,.3);
  G.fx.push({k:'ring2',x:G.p.x,y:G.p.y,r:220*AREA(),col:'#ffd98a',t:.6,max:.6});aoeHit(G.p.x,G.p.y,220,30*abilityPower(),{kb:4,col:'#ffd98a'});G.chq=G.chq||[];G.chq.push({t:G.clk+10.05,f:()=>refreshStats()});},
 update(dt){if(!G)return;if(G.chq&&G.chq.length){const now=G.clk;const due=G.chq.filter(q=>q.t<=now);G.chq=G.chq.filter(q=>q.t>now);for(const q of due)q.f();}
  // commander's aura
  if(this.has(18)&&G.role!=='strat'){G.auraT=(G.auraT||0)-dt;if(G.auraT<=0){G.auraT=.5;for(const a of G.allies||[]){const n=!a.dead&&Math.hypot(a.x-G.p.x,a.y-G.p.y)<260;a.aura=n;}}}},
 hud(c){if(!G||G.role==='strat'||!this.has(6))return;const b=Ability.btn;if(!b)return;const draw=(x,icon,key,left,cd)=>{const r=22,y=b.y+4;c.save();c.fillStyle='rgba(8,12,18,.8)';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle=left?'#4a5a6a':'#ffd98a';c.lineWidth=2.2;c.stroke();
   if(left){c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.moveTo(x,y);c.arc(x,y,r,-Math.PI/2,-Math.PI/2+TAU*left/cd);c.closePath();c.fill();}c.font='18px serif';c.textAlign='center';c.fillText(icon,x,y+7);c.font='bold 10px Georgia,serif';c.fillStyle=left?'#9aa':'#ffe9b0';c.fillText(left?Math.ceil(left)+'s':key,x,y+r+12);c.restore();return {x,y,r};};
  const A2=this.ab2();this.btn2=draw(b.x-62,A2.icon,'R',Math.max(0,(G.ab2T||0)-G.clk),this.ab2Cd());
  if(this.has(20))this.btn3=draw(b.x-116,'⚜️','T',Math.max(0,(G.ultT||0)-G.clk),90*wisCD());},
 /* hub panel */
 panel(h){if(!save.unlocked.includes(h.id))return '';const c=this.get(h.id),L=c.lv,st=this.sty(h),need=this.need(L),pct=L>=CH_MAX?100:Math.round(c.xp/need*100),T=CH_TAL[st],A2=CH_AB2[st];
  const dsc=([n,t,d])=>n===4?T[0][0]+': '+T[0][1]:n===16?T[1][0]+': '+T[1][1]:n===6?A2.icon+' '+A2.name+': '+A2.desc:d;
  const nx=CH_MS.find(m=>m[0]>L);
  const node=m=>`<span class="cn ${L>=m[0]?'on':''} ${nx===m?'nx':''}" title="Lv ${m[0]} — ${esc(m[1])}: ${esc(dsc(m))}">${m[0]}</span>`;
  const row=m=>`<div class="cl ${L>=m[0]?'on':''}"><b>${L>=m[0]?'✔':'Lv '+m[0]}</b><span><b>${m[1]}</b> — ${dsc(m)}</span></div>`;
  return `<div class="sr-champ"><div class="ch"><b>Champion Lv ${L}${L>=CH_MAX?' · max':''}</b><span>${L>=CH_MAX?'':c.xp+' / '+need+' XP · '}${ATTR[st].i} ${ATTR[st].n}</span></div>
   <div class="cb"><i style="width:${pct}%"></i></div>
   <div class="ctrack">${CH_MS.map(node).join('')}</div>
   ${nx?`<div class="cnext"><span>Next at Lv ${nx[0]}</span><b>${nx[1]}</b><p>${dsc(nx)}</p></div>`:'<div class="cnext"><b>Every unlock earned.</b></div>'}
   <div class="sr-note" style="margin:6px 0 0">Now +${((L-1)*1.5).toFixed(1)}% damage · +${(L-1)*2}% HP. Runs bank champion XP from the gold you bring home.</div>
   <details class="call"><summary>All unlocks</summary>${CH_MS.map(row).join('')}</details></div>`;}};
