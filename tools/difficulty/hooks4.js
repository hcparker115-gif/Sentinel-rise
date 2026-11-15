// tests the game's own Hollow code: only the hero's power, immortality and the campaign state are set from outside
window.SIM={Mo:1,Md:1,imm:true};
(function(){
 const oh=hurtPlayer;hurtPlayer=function(d,src){const h0=G.p.hp;oh(d,src);const lost=h0-G.p.hp;G.mxHit=Math.max(G.mxHit||0,lost/G.S.maxhp);if(G.p.down||G.p.hp<=0){G.oneShot=(G.oneShot||0)+1;G.p.down=false;}if(SIM.imm){G.dmgT=(G.dmgT||0)+lost;G.p.hp=h0;if(G.state==='ended')G.state='play';}};
 const oc=calcStats;calcStats=function(){const S=oc();S.maxhp*=SIM.Md;S.dmg*=SIM.Mo;return S;};
})();
window.simRun=function(cfg){
 Object.assign(SIM,{Mo:1,Md:1,imm:false},cfg.sim||{});const c=ensureCamp();c.unl=5;c.zone=cfg.zone;c.tide=cfg.tide||0;c.ev=null;c.mods=cfg.mods||{};c.diff=cfg.diff||"medium";
 __game.startRun({seed:cfg.seed,keepSeed:true,mission:'exped',zone:cfg.zone,sect:cfg.sect,role:'hero'});
 if(cfg.nodread)G.zoneT=cfg.zone*40;
 G.p.hp=G.S.maxhp;const zp=zonePressure(),zd=typeof zoneDmgP==='function'?zoneDmgP():null;
 const r=__game.bot(cfg.sec||300,{extract:false});
 return {t:r.t,state:r.state,kills:r.kills,level:r.level,thr:r.thr,dmgT:G.dmgT||0,maxhp:G.S.maxhp,zp,zd,ev:G.ev,zoneT:G.zoneT,mxHit:G.mxHit||0,oneShot:G.oneShot||0,live:G.enemies.filter(e=>!e.dead&&!e.dormant).length};
};
0;
