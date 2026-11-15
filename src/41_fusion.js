/* ============================ Flame Nova, Blade Spin & weapon fusion ============================
   FLAME NOVA  — a ring of fire bursts outward, burning everything it touches (Aurelian's signature).
   BLADE SPIN  — the hero whirls their blade, cutting everything close around them several times a second.
   FUSION      — hold Flame Nova and Blade Spin together, both at level 3+, and they fuse into FLAME TORNADO:
                 a roaring firestorm that circles the hero, drags foes in and burns them. */
Object.assign(WEAPONS,{
 fnova:{name:'Flame Nova',icon:'🔥',dmg:17,cd:3,desc:'A ring of fire bursts outward, setting every foe it touches ablaze.',notes:{3:'Larger ring. Fuses with Blade Spin.',5:'Fiercer burns.',6:'Bursts twice.'}},
 spin:{name:'Blade Spin',icon:'🌀',dmg:9,cd:.55,desc:'Whirl your blade, cutting every foe close around you.',notes:{3:'Wider reach. Fuses with Flame Nova.',5:'Knocks foes back.',6:'Spins faster.'}},
 ftornado:{fused:true,name:'Flame Tornado',icon:'🌪️',dmg:14,cd:.25,desc:'FUSION — a roaring firestorm circles you, dragging foes in and burning them.',notes:{2:'Bigger storm.',4:'Second tornado.',6:'Scorching core.'}}});
ATKPOOL.push('fnova','spin');
const FUSIONS=[{a:'fnova',b:'spin',into:'ftornado',lv:3}];
Object.assign(FIRE,{
 fnova(w){const s=wstat(w),p=G.p;const ring=()=>G.fx.push({k:'ring',fire:true,x:p.x,y:p.y-10,r:10,max:(125+15*s.lvl+(s.lvl>=3?25:0))*AREA(),sp:500,dmg:s.dmg*(s.lvl>=5?1.2:1),hit:new Set(),t:1});
  ring();if(s.lvl>=6)G.timers.push({t:.45,fn:ring});spark(p.x,p.y-20,'#ffb050',10,160);return true;},
 spin(w){const s=wstat(w),p=G.p,R=(78+(s.lvl>=3?22:0)+4*s.lvl)*AREA();if(!nearest(p.x,p.y-10,R+30))return false;
  aoeHit(p.x,p.y-8,R,s.dmg,{kb:s.lvl>=5?2.2:.6,col:'#e8eef8',raw:1});G.fx.push({k:'spinfx',x:p.x,y:p.y-10,r:R,t:.22,max:.22,a0:Math.random()*TAU});if(s.lvl>=6)w.t=Math.min(w.t,.38);return true;},
 ftornado(w){const s=wstat(w),p=G.p;G.ftT=(G.ftT||0)+(w.t0?0:.25);const n=s.lvl>=4?2:1,R=(s.lvl>=2?150:120)*AREA(),size=(s.lvl>=2?95:80)*AREA();
  for(let k=0;k<n;k++){const a=G.clk*1.6+k*Math.PI,x=p.x+Math.cos(a)*R,y=p.y+Math.sin(a)*R*.7;
   for(const e of G.enemies){if(e.dead||e.dormant)continue;const dx=x-e.x,dy=y-e.y,d=Math.hypot(dx,dy);if(d>size*1.9)continue;if(d>8&&!Threat.heavy(e)){e.x+=dx/d*Math.min(d,90*.25);e.y+=dy/d*Math.min(d,90*.25);}
    if(d<size){hitEnemy(e,s.dmg*(s.lvl>=6?1.35:1),0,0,true,true);applyStatus(e,'b',Math.max(2,Math.round(s.dmg*.3)));}}
   G.fx.push({k:'torn',x,y,r:size,t:.26,max:.26,ph:G.clk*9+k*3});if(Math.random()<.6)spark(x+rand(-30,30),y-rand(10,80),'#ffb050',2,110);}
  return true;}});
const Fusion={
 check(){if(!G||!G.weapons)return;for(const F of FUSIONS){const A=G.weapons.find(w=>w.id===F.a),B=G.weapons.find(w=>w.id===F.b);if(!A||!B||A.lvl<F.lv||B.lvl<F.lv||G.weapons.some(w=>w.id===F.into))continue;
  const lvl=Math.max(1,Math.min(6,Math.floor((A.lvl+B.lvl)/2)-1));G.weapons=G.weapons.filter(w=>w!==A&&w!==B);G.weapons.push({id:F.into,lvl,t:.5,a:0});
  banner(`${WEAPONS[F.a].icon} ${WEAPONS[F.a].name} + ${WEAPONS[F.b].icon} ${WEAPONS[F.b].name} → ${WEAPONS[F.into].icon} ${WEAPONS[F.into].name}!`,3.6);G.shake=Math.max(G.shake,.3);
  G.fx.push({k:'ring2',x:G.p.x,y:G.p.y,r:200,col:'#ff9a3a',t:.6,max:.6});spark(G.p.x,G.p.y-30,'#ffb050',40,260);}},
 draw(c,f,a){if(f.k==='spinfx'){const k=1-a;c.save();c.globalAlpha=a*.85;c.strokeStyle='#eef4ff';c.lineWidth=4;c.lineCap='round';for(let i=0;i<3;i++){const s=f.a0+i*TAU/3+k*5;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.62,0,s,s+1.1);c.stroke();}
   c.strokeStyle='rgba(200,220,255,.3)';c.lineWidth=12;c.beginPath();c.ellipse(f.x,f.y,f.r*.9,f.r*.56,0,0,TAU);c.stroke();c.restore();return true;}
  if(f.k==='torn'){c.save();for(let i=0;i<5;i++){const t=i/5,rr=f.r*(.35+.65*t),y=f.y-f.r*1.6*(1-t),g=c.createRadialGradient(f.x,y,2,f.x,y,rr);g.addColorStop(0,`rgba(255,${200-i*25},90,${.5*a})`);g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;
    c.beginPath();c.ellipse(f.x+Math.sin(f.ph+i)*10,y,rr,rr*.38,0,0,TAU);c.fill();}
   c.strokeStyle=`rgba(255,220,140,${.6*a})`;c.lineWidth=2.5;for(let i=0;i<3;i++){const s=f.ph+i*2.1;c.beginPath();c.ellipse(f.x,f.y-f.r*.5,f.r*.8,f.r*.3,0,s,s+1.6);c.stroke();}c.restore();return true;}
  return false;}};
