/* ============================ the Grand Forge: 48 more shard fusions ============================
   The Shard Forge now takes two to six shards at once:
     · two of the SAME kind make a Pure fusion (6)
     · three, four, five or all six DIFFERENT kinds make a Triad (20), Quartet (15), Quintet (6) or the one Sunderheart.
   Together with the 15 original pairs that is 63 abilities. They are built from nine behaviours
   (orbit, nova, meteor, chain, rain, mine, wave, aura, field), each carrying the elements of its shards;
   bigger fusions weave two or three behaviours together and cycle between them.
   Physical shards shape the fusion: Aegis adds warding (less damage taken, blocking shots, healing),
   Blade adds cutting power, Arrow adds reach and extra projectiles. */
const FG_COST={2:[80,300],3:[160,600],4:[300,1000],5:[500,1600],6:[900,2500]};
const FG_TIER={2:'Pure',3:'Triad',4:'Quartet',5:'Quintet',6:'Sunderheart'};
const FG_COL={fire:'#ff8a3a',storm:'#9fd0ff',frost:'#c8f4ff',blade:'#e8eef8',arrow:'#e2c98a',aegis:'#ffd98a'};
const FG_PERSIST=new Set(['orbit','aura']);
const FG_NOTE={orbit:{3:'+1 orbiting edge.',4:'Wider orbit.',6:'+1 edge.'},nova:{2:'Wider ring.',4:'Ready sooner.',6:'The ring pulses twice.'},
 meteor:{2:'Bigger crater.',4:'Leaves a lingering field.',6:'A second meteor.'},chain:{2:'+1 jump.',4:'+1 jump.',6:'Forks into two chains.'},
 rain:{2:'More impacts.',4:'Wider volley.',6:'More impacts.'},mine:{3:'+1 trap at a time.',4:'Bigger blast.',6:'+1 trap.'},
 wave:{3:'+2 blades in the fan.',4:'They fly farther.',6:'+2 blades.'},aura:{2:'Wider circle.',4:'Ticks faster.',6:'Wider circle.'}};
/* kinds, id, name, icon, behaviours, elements, damage, cooldown, flags (b block shots · d damage ward · h heal · p push), description */
const FG_LIST=[
 // ---- Pure: two shards of one kind
 ['fire+fire','cinderfall','Cinderfall','☄️','meteor','fire',13.7,3,'','Burning meteors crash onto the thickest pack and leave the ground smouldering.'],
 ['storm+storm','thunderhead','Thunderhead','🌩️','chain','storm',34.3,1.4,'','Lightning leaps from you through a string of foes, stunning some of them.'],
 ['frost+frost','glacial','Glacial Nova','❄️','nova','frost',26,2.6,'','A ring of frost bursts outward from you, chilling everything it passes.'],
 ['blade+blade','whirl','Whirling Edges','🌀','orbit','',72,.3,'','Blades circle you, cutting anything that comes too close.'],
 ['arrow+arrow','arrowstorm','Arrowstorm','🎯','rain','',22.1,3,'','A volley of arrows rains down on the nearest pack.'],
 ['aegis+aegis','sanctuary','Sanctuary','✨','aura','',19.3,.3,'dhp','A warding circle surrounds you. You take less damage and slowly heal, and foes inside are pushed back.'],
 // ---- Triads: three different kinds
 ['aegis+arrow+blade','bladeguard','Bladeguard Ring','🛡️','orbit','',68.2,.3,'b','Orbiting blades cut nearby foes and knock incoming shots out of the air.'],
 ['aegis+arrow+fire','firetrap','Firetrap Ward','🔥','mine','fire',25.3,2,'d','Leave burning wards behind you. Each erupts when a foe steps close and steadies you for a moment.'],
 ['aegis+arrow+frost','hailvolley','Hailing Volley','🧊','rain','frost',22.1,2.8,'d','A volley of ice-tipped arrows falls on a pack, chilling all it strikes.'],
 ['aegis+arrow+storm','stakes','Lightning Stakes','⚡','mine','storm',33.8,2,'d','Plant storm stakes as you move; they discharge into any foe that comes near.'],
 ['aegis+blade+fire','pyremantle','Pyre Mantle','🕯️','aura','fire',22.2,.3,'d','A mantle of fire wraps you, burning nearby foes and softening the blows you take.'],
 ['aegis+blade+frost','frostring','Frostward Ring','💠','orbit','frost',39.3,.3,'b','Shards of ice circle you, chilling foes and blocking shots.'],
 ['aegis+blade+storm','thunderclap','Thunderclap','💥','nova','storm',22.4,2.4,'d','A thunderclap bursts from you, shocking everything near and steadying you.'],
 ['aegis+fire+frost','equinox','Equinox Pulse','☯️','nova','fire+frost',22.7,2.6,'d','A pulse of fire and frost rolls outward, burning and chilling, and briefly wards you.'],
 ['aegis+fire+storm','stormmantle','Storm Mantle','🌋','aura','fire+storm',24.6,.3,'d','Embers and sparks whirl around you, burning and shocking anything close.'],
 ['aegis+frost+storm','glacier','Glacier Bastion','🏔️','aura','frost+storm',21.7,.3,'d','A ring of sleet and static surrounds you: foes inside slow to a crawl.'],
 ['arrow+blade+fire','ashenfan','Ashen Fan','🪭','wave','fire',9.7,1.6,'','Fling a fan of burning blades that cut through every foe in their path.'],
 ['arrow+blade+frost','frostfan','Frostbite Fan','🥶','wave','frost',13.3,1.6,'','A fan of ice blades scythes through a crowd, chilling all it touches.'],
 ['arrow+blade+storm','voltfan','Voltaic Fan','🔱','wave','storm',13.5,1.6,'','A fan of charged blades shears through foes and shocks them.'],
 ['arrow+fire+frost','thermal','Thermal Snare','🪤','mine','fire+frost',25.3,1.8,'','Traps that flash with fire and then frost when a foe steps on them.'],
 ['arrow+fire+storm','firestorm','Firestorm Volley','🎇','rain','fire+storm',22,2.6,'','Burning, crackling arrows rain over a pack of foes.'],
 ['arrow+frost+storm','blizzard','Blizzard Volley','🌨️','rain','frost+storm',23.1,2.6,'','A blizzard of frozen bolts and lightning falls on your foes.'],
 ['blade+fire+frost','twinflame','Twin-Flame Halo','🔆','orbit','fire+frost',28,.3,'','A halo of fire and ice spins around you, burning and chilling.'],
 ['blade+fire+storm','stormfire','Stormfire Halo','🔅','orbit','fire+storm',39.5,.3,'','Embers and sparks orbit you, burning and shocking whatever they touch.'],
 ['blade+frost+storm','shatterbolt','Shatterbolt','🔷','chain','frost+storm',34.3,1.3,'','A freezing bolt jumps from foe to foe, chilling and shocking each.'],
 ['fire+frost+storm','comet','Tempest Comet','🌠','meteor','fire+frost+storm',17.3,3,'','A comet of all three elements strikes a pack and leaves a storm of embers and sleet.'],
 // ---- Quartets: four different kinds, two behaviours
 ['aegis+arrow+blade+fire','wardpyre',"Warden's Pyre",'🏮','orbit+mine','fire',23.3,1.8,'b','Guardian blades circle you while burning wards fall in your wake.'],
 ['aegis+arrow+blade+frost','garrison','Winter Garrison','🏰','orbit+rain','frost',19.7,2.2,'b','Frost blades guard you and ice arrows rain on the nearest pack.'],
 ['aegis+arrow+blade+storm','stormhost','Stormguard Host','⚔️','orbit+chain','storm',33,1.5,'b','Charged blades ring you and lightning leaps out to the crowd.'],
 ['aegis+arrow+fire+frost','emberrime','Ember-and-Rime Wards','🧿','mine+nova','fire+frost',25.1,2,'d','Fire-and-frost traps fall behind you and a pulse of both bursts from you in turn.'],
 ['aegis+arrow+fire+storm','sparksiege','Siege of Sparks','🎆','rain+aura','fire+storm',12.7,2.2,'d','A burning, sparking mantle surrounds you while flaming arrows rain on the pack.'],
 ['aegis+arrow+frost+storm','hoarfrost','Hoarfrost Battery','🔋','mine+chain','frost+storm',40,1.6,'d','Frozen storm stakes and chain lightning work the field together.'],
 ['aegis+blade+fire+frost','solstice','Solstice Aegis','🌗','aura+orbit','fire+frost',12.2,.3,'bd','Fire and frost circle you in two rings: one burns, one blocks.'],
 ['aegis+blade+fire+storm','forgemantle','Thunderforge Mantle','⚒️','aura+nova','fire+storm',12.6,2.2,'d','A forge-hot mantle shocks nearby foes, and a thunderclap of embers bursts out in turn.'],
 ['aegis+blade+frost+storm','warhost','Glacial Warhost','🗡️','orbit+nova','frost+storm',18,2.4,'bd','Ice blades guard you and a ring of sleet and lightning bursts out.'],
 ['aegis+fire+frost+storm','prism','Prism Bastion','🔮','aura+meteor','fire+frost+storm',11.3,2.8,'d','A prismatic ward surrounds you while comets of every element fall on the pack.'],
 ['arrow+blade+fire+frost','ashfrost','Ashfrost Barrage','🌫️','wave+rain','fire+frost',15.7,1.8,'','Fans of fire-and-ice blades, then a rain of the same.'],
 ['arrow+blade+fire+storm','skyfire','Skyfire Barrage','🌤️','wave+chain','fire+storm',19,1.5,'','Burning blade fans and forks of lightning in turn.'],
 ['arrow+blade+frost+storm','rimebolt','Rimebolt Barrage','🌬️','wave+chain','frost+storm',26,1.5,'','Ice blade fans and freezing chain lightning in turn.'],
 ['arrow+fire+frost+storm','cataclysm','Cataclysm Volley','💫','rain+meteor','fire+frost+storm',18.4,2.4,'','Elemental arrows rain down, and a tempest comet follows.'],
 ['blade+fire+frost+storm','tempestedge','Tempest Edge','🌪️','orbit+chain','fire+frost+storm',15.9,1.5,'','A whirl of elemental edges circles you while lightning leaps through the crowd.'],
 // ---- Quintets: five kinds, three behaviours
 ['arrow+blade+fire+frost+storm','wildwrath','Wrath of the Wilds','🌲','wave+meteor+chain','fire+frost+storm',20.7,1.5,'','Blade fans, comets and chain lightning, one after another.'],
 ['aegis+blade+fire+frost+storm','stormheart','Heart of the Storm','🌐','aura+orbit+nova','fire+frost+storm',13.5,2,'bd','An elemental mantle, a ring of blocking edges and a bursting nova: the storm walks with you.'],
 ['aegis+arrow+fire+frost+storm','judgement',"Sentinel's Judgement",'⚖️','rain+mine+nova','fire+frost+storm',27.3,1.8,'d','Arrows, wards and pulses of every element: the old Sentinel arsenal in one.'],
 ['aegis+arrow+blade+frost+storm','frozentempest','Frozen Tempest','🌁','orbit+chain+rain','frost+storm',14.5,1.6,'bd','Ice edges guard you while sleet and lightning batter the field.'],
 ['aegis+arrow+blade+fire+storm','crusade','Stormfire Crusade','🚩','orbit+rain+chain','fire+storm',11.9,1.6,'bd','Burning edges guard you while fire rains and lightning forks through the crowd.'],
 ['aegis+arrow+blade+fire+frost','emberwinter','Ember Winter','🍂','orbit+mine+nova','fire+frost',11.7,1.8,'bd','Fire-and-ice edges, traps and pulses: a winter that burns.'],
 // ---- the Sunderheart: all six
 ['aegis+arrow+blade+fire+frost+storm','sunderheart','Sunderheart','💔','orbit+aura+meteor+chain+wave','fire+frost+storm',11.6,1.4,'bdh','A splinter of what is coming. Every element, every edge and every ward at once. The Concord would call it forbidden.']];
const FG={};
for(const [kinds,id,name,icon,beh,els,dmg,cd,fl,desc] of FG_LIST){
 const B=beh.split('+'),E=els?els.split('+'):[],n=kinds.split('+').length,tier=n===2?'Pure':FG_TIER[n];
 FG[id]={kinds,beh:B,els:E,fl,n,tier,col:FG_COL[E[0]]||FG_COL[kinds.split('+')[0]]||'#ffd98a'};
 const notes={};for(const b of B)for(const k in FG_NOTE[b]||{})notes[k]=notes[k]?notes[k]+' '+FG_NOTE[b][k]:FG_NOTE[b][k];
 WEAPONS[id]={crafted:1,fg:1,name,icon,dmg,cd,desc,lesser:'Slightly weaker and smaller; levels and unlocks upgrades like the Greater one.',notes,tier};
 RECIPE[kinds]=id;}
const Forge={
 S(w){return Relic.S(w);},
 hasW(id){return Relic.has(id);},
 els(e,D,dmg,s){for(const el of D.els)Relic.elem(e,el,dmg,s);if(D.kinds.includes('blade')&&!D.els.length)e.flash=Math.max(e.flash||0,.08);},
 hit(e,dmg,D,s,kx,ky){hitEnemy(e,dmg*(D.kinds.includes('blade')?1.12:1),kx||0,ky||0,true,true);this.els(e,D,dmg,s);},
 ward(D,t){if(D.fl.includes('d'))G.fgDr=Math.max(G.fgDr||0,G.clk+(t||1.5));},
 /* the thickest nearby pack */
 pack(R){const p=G.p;let best=null,bn=0;const L=[];for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-p.x,e.y-p.y)<R)L.push(e);}
  for(let i=0;i<Math.min(8,L.length);i++){const c=L[Math.floor(Math.random()*L.length)];let n=0;for(const q of L)if(Math.hypot(q.x-c.x,q.y-c.y)<110)n++;if(n>bn){bn=n;best=c;}}return best;},
 keep(b,D,s,id){const have=G.rl&&G.rl.find(o=>o.k==='fg_'+b&&o.wid===id);if(have)return;
  if(b==='orbit')Relic.add({k:'fg_orbit',wid:id,a:Math.random()*TAU,life:1,cd:new Map()});
  else if(b==='aura')Relic.add({k:'fg_aura',wid:id,tt:.2,life:1});},
 cast(b,D,s,id){const p=G.p,L=s.lvl,g=s.g;
  if(b==='nova'){const pulses=L>=6?2:1;for(let i=0;i<pulses;i++)Relic.add({k:'fg_nova',wid:id,x:p.x,y:p.y-10,r:0,R:(130+10*L)*(g?1:.8)*AREA(),t:0,dl:i*.35,hit:new Set(),dmg:s.dmg,s,life:.45+i*.35+.05});this.ward(D,1.6);return true;}
  if(b==='meteor'){const t=this.pack(460);if(!t)return false;const n=L>=6?2:1;for(let i=0;i<n;i++){const tx=t.x+(i?rand(-90,90):0),ty=t.y+(i?rand(-60,60):0);Relic.add({k:'fg_meteor',wid:id,x:tx,y:ty,R:(70+6*L)*(g?1:.8)*AREA(),t:.65+i*.2,dmg:s.dmg*1.6,s,field:L>=4,life:.7+i*.2});}return true;}
  if(b==='chain'){const t=nearest(p.x,p.y-12,320);if(!t)return false;const forks=L>=6?2:1;for(let f=0;f<forks;f++){const hit=new Set();let cur=t,px_=p.x,py_=p.y-30,d=s.dmg,n=(g?4:3)+Math.floor(L/2);
   if(f)cur=nearest(p.x,p.y-12,320,new Set([t]))||t;for(let i=0;i<n&&cur;i++){hit.add(cur);this.hit(cur,d,D,s);Relic.zap(px_,py_,cur.x,cur.y-cur.h*.5,FG[id].col);px_=cur.x;py_=cur.y-cur.h*.5;d*=.9;cur=nearest(cur.x,cur.y,180,hit);}}return true;}
  if(b==='rain'){const t=this.pack(440);if(!t)return false;Relic.add({k:'fg_rain',wid:id,x:t.x,y:t.y,R:(70+6*L)*(g?1:.85)*(L>=4?1.2:1)*AREA(),n:(g?8:5)+L+(L>=6?3:0),tt:0,dmg:s.dmg*1.1,s,life:1.1});return true;}
  if(b==='mine'){const mx=(g?3:2)+(L>=3?1:0)+(L>=6?1:0),have=(G.rl||[]).filter(o=>o.k==='fg_mine'&&o.wid===id);if(have.length>=mx){have[0].life=0;}
   if(!nearest(p.x,p.y,520))return false;Relic.add({k:'fg_mine',wid:id,x:p.x+rand(-12,12),y:p.y+rand(-6,6),arm:.4,R:(60+5*L)*(L>=4?1.2:1)*AREA(),dmg:s.dmg*1.4,s,life:12});return true;}
  if(b==='wave'){const t=nearest(p.x,p.y-12,420);if(!t)return false;const n=(g?5:3)+(L>=3?2:0)+(L>=6?2:0),a0=Math.atan2(t.y-t.h*.4-(p.y-20),t.x-p.x),sp=.9,rng=L>=4?1.4:1;
   for(let i=0;i<n;i++){const a=a0+(n>1?(i/(n-1)-.5)*sp:0);Relic.add({k:'fg_wave',wid:id,x:p.x,y:p.y-20,vx:Math.cos(a)*540,vy:Math.sin(a)*540,a,hit:new Set(),dmg:s.dmg*.8,s,life:.7*rng});}return true;}
  return false;},
 fire(w){const D=FG[w.id],s=this.S(w);for(const b of D.beh)if(FG_PERSIST.has(b))this.keep(b,D,s,w.id);
  const act=D.beh.filter(b=>!FG_PERSIST.has(b));if(!act.length)return false;
  for(let k=0;k<act.length;k++){w.bi=((w.bi||0)+1)%act.length;if(this.cast(act[w.bi],D,s,w.id))return true;}return false;},
 update(dt){if(!G||!G.rl)return;const p=G.p;
  for(const o of G.rl){if(o.k.charCodeAt(0)!==102||o.k[1]!=='g')continue;const D=FG[o.wid];if(!D){o.life=0;continue;}
   if(o.k==='fg_orbit'||o.k==='fg_aura'){const w=this.hasW(o.wid);if(!w){o.life=0;continue;}o.life=1;o.s=this.S(w);}
   const s=o.s,L=s?s.lvl:1,g=s&&s.g;
   if(o.k==='fg_orbit'){const n=Math.min(4,(g?2:1)+(L>=3?1:0)+(L>=6?1:0)),R=(58+4*L)*(L>=4?1.15:1)*AREA();o.n=n;o.R=R;o.a+=dt*2.6;
    for(let i=0;i<n;i++){const a=o.a+i*TAU/n,x=p.x+Math.cos(a)*R,y=p.y-18+Math.sin(a)*R*.62;
     for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-x,e.y-e.h*.4-y)<e.r+16&&(o.cd.get(e)||0)<=G.clk){o.cd.set(e,G.clk+.35);this.hit(e,s.dmg,D,s,Math.cos(a)*60,Math.sin(a)*60);}}
     if(D.fl.includes('b'))for(const sh of G.eshots)if(sh.life>0&&Math.hypot(sh.x-x,sh.y-y)<18){sh.life=0;spark(sh.x,sh.y,D.col,4,90);}}
    if(o.cd.size>200)o.cd.clear();}
   else if(o.k==='fg_aura'){const R=(80+6*L)*(g?1:.85)*(L>=6?1.12:1)*AREA();o.R=R;o.tt-=dt;if(D.fl.includes('h'))p.hp=Math.min(G.S.maxhp,p.hp+G.S.maxhp*.006*dt);
    if(o.tt<=0){o.tt=L>=4?.38:.5;for(const e of G.enemies){if(e.dead||e.dormant)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy*1.3);if(d<R+e.r){this.hit(e,s.dmg*.5,D,s);if(D.fl.includes('p')&&d>1){e.kx=(e.kx||0)+dx/d*120;e.ky=(e.ky||0)+dy/d*120;}}}}}
   else if(o.k==='fg_nova'){if(o.dl>0){o.dl-=dt;continue;}o.t+=dt;o.r=o.R*Math.min(1,o.t/.4);for(const e of G.enemies){if(e.dead||e.dormant||o.hit.has(e))continue;if(Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<o.r+e.r){o.hit.add(e);const d=Math.hypot(e.x-o.x,e.y-o.y)||1;this.hit(e,o.dmg,D,s,(e.x-o.x)/d*90,(e.y-o.y)/d*90);}}}
   else if(o.k==='fg_meteor'){o.t-=dt;if(o.t<=0&&!o.boom){o.boom=true;aoeHit(o.x,o.y,o.R,o.dmg,{kb:2,raw:1});for(const e of G.enemies)if(!e.dead&&Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<o.R+e.r)this.els(e,D,o.dmg,s);
     spark(o.x,o.y-20,D.col,22,280);G.shake=Math.max(G.shake||0,.14);if(o.field)Relic.add({k:'fg_field',wid:o.wid,x:o.x,y:o.y,R:o.R*.85,tt:.3,dmg:o.dmg*.18,s,life:3});o.life=0;}}
   else if(o.k==='fg_field'){o.tt-=dt;if(o.tt<=0){o.tt=.5;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<o.R+e.r)this.hit(e,o.dmg,D,s);}}}
   else if(o.k==='fg_rain'){o.tt-=dt;const per=1/Math.max(1,o.n);while(o.tt<=0&&o.n>0){o.tt+=per*.9;o.n--;const a=Math.random()*TAU,r=Math.sqrt(Math.random())*o.R,x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r*.7;
     for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-x,(e.y-y)*1.3)<42*AREA()+e.r)this.hit(e,o.dmg,D,s);}spark(x,y-6,D.col,5,110);G.fx.push({k:'rlzap',x1:x+18,y1:y-150,x2:x,y2:y,col:D.col,t:.09,max:.09});}}
   else if(o.k==='fg_mine'){o.arm-=dt;if(o.arm<=0){let t=false;for(const e of G.enemies){if(e.dead||e.dormant)continue;if(Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<46+e.r){t=true;break;}}
     if(t){aoeHit(o.x,o.y,o.R,o.dmg,{kb:1.8,raw:1});for(const e of G.enemies)if(!e.dead&&Math.hypot(e.x-o.x,(e.y-o.y)*1.3)<o.R+e.r)this.els(e,D,o.dmg,s);spark(o.x,o.y-14,D.col,16,220);this.ward(D,1.2);o.life=0;}}}
   else if(o.k==='fg_wave'){o.x+=o.vx*dt;o.y+=o.vy*dt;for(const e of G.enemies){if(e.dead||e.dormant||o.hit.has(e))continue;if(Math.hypot(e.x-o.x,e.y-e.h*.45-o.y)<e.r+14){o.hit.add(e);this.hit(e,o.dmg,D,s,o.vx*.1,o.vy*.1);}}}
  }},
 draw(c){if(!G||!G.rl)return;const p=G.p,T=G.clk;
  for(const o of G.rl){if(o.k.charCodeAt(0)!==102||o.k[1]!=='g')continue;const D=FG[o.wid];if(!D)continue;const col=D.col;c.save();
   if(o.k==='fg_orbit'&&o.n){for(let i=0;i<o.n;i++){const a=o.a+i*TAU/o.n,x=p.x+Math.cos(a)*o.R,y=p.y-18+Math.sin(a)*o.R*.62;
     if(D.els.length){const d=glowDot(col,7);c.drawImage(d,x-d.width/2,y-d.height/2);}
     else{c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.shadowColor=col;c.shadowBlur=10;c.fillStyle='rgba(235,244,255,.95)';c.beginPath();c.moveTo(0,-14);c.lineTo(4,6);c.lineTo(-4,6);c.closePath();c.fill();c.restore();}}}
   else if(o.k==='fg_aura'&&o.R){c.globalAlpha=.22+Math.sin(T*4)*.05;c.strokeStyle=col;c.lineWidth=3;c.setLineDash([10,8]);c.lineDashOffset=-T*30;c.beginPath();c.ellipse(p.x,p.y,o.R,o.R*.62,0,0,TAU);c.stroke();c.globalAlpha=.08;c.fillStyle=col;c.fill();}
   else if(o.k==='fg_nova'&&o.dl<=0){c.globalAlpha=Math.max(0,1-o.t/.45);c.strokeStyle=col;c.lineWidth=6;c.shadowColor=col;c.shadowBlur=12;c.beginPath();c.ellipse(o.x,o.y,Math.max(1,o.r),Math.max(1,o.r*.62),0,0,TAU);c.stroke();}
   else if(o.k==='fg_meteor'&&!o.boom){c.strokeStyle=col;c.globalAlpha=.75;c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,o.R,o.R*.62,0,0,TAU);c.stroke();c.setLineDash([]);
    const k=Math.max(0,o.t/.65),mx=o.x+90*k,my=o.y-260*k-10;const d=glowDot(col,11);c.globalAlpha=1;c.drawImage(d,mx-d.width/2,my-d.height/2);}
   else if(o.k==='fg_field'){c.globalAlpha=Math.min(1,o.life)*.22;c.fillStyle=col;c.beginPath();c.ellipse(o.x,o.y,o.R,o.R*.62,0,0,TAU);c.fill();}
   else if(o.k==='fg_mine'){const on=o.arm<=0,pl=on?.6+Math.sin(T*6+o.x)*.3:.3;c.globalAlpha=pl;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,14,8,0,0,TAU);c.stroke();c.fillStyle=col;c.beginPath();c.arc(o.x,o.y-2,3,0,TAU);c.fill();}
   else if(o.k==='fg_wave'){c.translate(o.x,o.y);c.rotate(o.a);c.globalAlpha=Math.min(1,o.life*3);c.shadowColor=col;c.shadowBlur=10;c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.arc(-6,0,12,-1.1,1.1);c.stroke();}
   c.restore();}}};
for(const id in FG)FIRE[id]=w=>Forge.fire(w);
{const _u=Relic.update.bind(Relic);Relic.update=dt=>{_u(dt);Forge.update(dt);if(G&&G.rl)G.rl=G.rl.filter(o=>o.life>0);};
 const _d=Relic.draw.bind(Relic);Relic.draw=c=>{_d(c);Forge.draw(c);};
 const _h=hurtPlayer;hurtPlayer=function(d,src){if(G&&(G.fgDr||0)>G.clk)d*=.75;else if(G&&G.rl&&G.rl.some(o=>o.k==='fg_aura'&&FG[o.wid]&&FG[o.wid].fl.includes('d')))d*=.85;return _h(d,src);};}

/* ---------------- the forge itself: any 2–6 shards ---------------- */
Object.assign(Shards,{
 MAXPICK:6,
 keyOf(list){return list.map(o=>o.k).sort().join('+');},
 recipe(list){if(!list||list.length<2)return null;const k=this.keyOf(list),kinds=new Set(list.map(o=>o.k));if(list.length>2&&kinds.size<list.length)return null;return RECIPE[k]||null;},
 have(list){const r=this.st(),need={};for(const o of list){const q=o.k+(o.g?1:0);need[q]=(need[q]||0)+1;}for(const q in need)if((r.sh[q.slice(0,-1)][+q.slice(-1)]||0)<need[q])return false;return true;},
 canFuse(a,b){const list=Array.isArray(a)?a:[a,b];return !!(this.recipe(list)&&this.have(list));},
 cost(list){const c=FG_COST[list.length]||FG_COST[2],q=list.every(o=>o.g)?'g':'l';return [q,q==='g'?c[1]:c[0]];},
 fuse(a,b){const list=Array.isArray(a)?a:[a,b];if(!this.canFuse(list))return null;const r=this.st(),id=this.recipe(list),[q,cost]=this.cost(list);
  if(r.ab[id]==='g'||(r.ab[id]==='l'&&q==='l'))return {id,known:true};if(save.gold<cost)return {id,poor:true,cost};
  save.gold-=cost;for(const o of list)r.sh[o.k][o.g?1:0]--;const up=r.ab[id]==='l';r.ab[id]=q;if(!r.eq.includes(id)&&r.eq.length<this.slots())r.eq.push(id);writeSave();return {id,q,up};}});
