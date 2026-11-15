// injected into the game page: makes difficulty and player power controllable for headless bot runs
window.SIM={M:1,P:1,PD:null,k:.8,elite:1,dens:1,alpha:1,tsh:0};
(function(){
 const oh=hurtPlayer;hurtPlayer=function(d,src){const h0=G.p.hp;oh(d,src);if(SIM.imm){G.dmgT=(G.dmgT||0)+(h0-G.p.hp);G.p.hp=h0;}const k=src&&src.def?(src.def.boss?'boss':src.def.elite?'elite':src.alpha?'alpha':'mob'):(src&&src.kind)||'other';G.hl=G.hl||{};G.hl[k]=(G.hl[k]||0)+(h0-G.p.hp);};
 const oc=calcStats;calcStats=function(){const S=oc();S.maxhp*=SIM.Md||SIM.M;S.dmg*=SIM.Mo||SIM.M;S.taken*=(SIM.skill||1);return S;};
 zonePressure=function(){if(!G)return 1;return SIM.P;};
 // damage side of zone pressure uses zp^.7 in makeEnemy; allow an explicit damage pressure
 const mk=makeEnemy;makeEnemy=function(id,x,y,o){const e=mk(id,x,y,o);if(SIM.PD!=null){e.dmg*=SIM.PD/Math.pow(SIM.P,.7);}
  if(SIM.elite!==1&&(e.def.elite||e.alpha)){e.hp*=SIM.elite;e.maxhp*=SIM.elite;e.dmg*=Math.sqrt(SIM.elite);}return e;};
 threatMul=function(){if(!G||!G.S){if(G){G.thrO=G.thrD=1;}return 1;}if(G.thrAt!==undefined&&G.clk-G.thrAt<2&&G.thrW===G.weapons.length)return G.thr;
  const t=G.t||0,p=powerParts(),expO=30*(1+t/150)*(1+t/900),expD=220*(1+t/600),k=SIM.k;
  G.thrO=Math.max(.75,Math.min(28,Math.pow(p.o/expO,k)));G.thrD=Math.max(.75,Math.min(8,Math.pow(p.d/expD,k)));
  G.thr=Math.sqrt(G.thrO*G.thrD);G.thrAt=G.clk;G.thrW=G.weapons.length;return G.thr;};
})();
window.simRun=function(cfg){
 Object.assign(SIM,{M:1,Mo:null,Md:null,P:1,PD:null,k:.8,elite:1,dens:1,imm:false,skill:1},cfg.sim||{});const c=ensureCamp();c.unl=5;
 __game.startRun({seed:cfg.seed,keepSeed:true,mission:cfg.mission||'exped',zone:cfg.zone,role:'hero'});
 if(G.pm){G.pm.spawn*=SIM.dens;}if(cfg.tsh!=null)G.zoneT=cfg.tsh;
 G.p.hp=G.S.maxhp;
 const r=__game.bot(cfg.sec||330,{extract:cfg.extract!==false});
 const dead=G.p.hp<=0||(G.state==='ended'&&!G.extracted&&G.p.hp<=0);
 return {zone:cfg.zone,t:r.t,state:r.state,hp:G.p.hp/G.S.maxhp,kills:r.kills,level:r.level,thr:r.thr,dead:G.p.hp<=0,ext:!!G.extracted||r.state==='ended'&&G.p.hp>0,hl:G.hl,dmgT:G.dmgT||0,maxhp:G.S.maxhp,regen:G.S.regen,live:G.enemies.filter(e=>!e.dead&&!e.dormant).length,ehp:Math.round(G.mhS/(G.mhN||1)),gz:G.zone,boss:!!G.boss};
};
;0;
