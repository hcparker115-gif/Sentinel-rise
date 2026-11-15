
window.QA={errs:[],warn:[]};
(function(){const oh=hurtPlayer;hurtPlayer=function(d,s){const h0=G.p.hp;oh(d,s);QA.dmg=(QA.dmg||0)+(h0-G.p.hp);if(QA.god){G.p.hp=G.S.maxhp;G.p.down=false;if(G.state==='ended'&&!QA.allowEnd)G.state='play';}};})();
window.QA.check=function(){const o={},bad=[];const fin=v=>typeof v==='number'&&isFinite(v);
 const p=G.p;if(!fin(p.x)||!fin(p.y)||!fin(p.hp))bad.push('player NaN');
 let en=0,nan=0,stuck=0,offf=0;const D=G.zone==='dg'?G.dg:null;
 for(const e of G.enemies){if(e.dead)continue;en++;if(!fin(e.x)||!fin(e.y)||!fin(e.hp)||!fin(e.maxhp))nan++;
  if(D&&!e.dormant&&!dgWalk(D,e.x,e.y,4,2))offf++;if(!D&&G.zone==='world'&&Terrain.inMountain(e.x,e.y,0))stuck++;}
 let al=0,anan=0,afield=0,aoff=0;for(const a of G.allies||[]){if(a.dead)continue;al++;if(!fin(a.x)||!fin(a.y)||!fin(a.hp))anan++;if(a.garr===undefined&&!a.zg)afield++;if(D&&!dgWalk(D,a.x,a.y,4,2))aoff++;}
 if(nan)bad.push(nan+' enemy NaN');if(anan)bad.push(anan+' ally NaN');if(D&&afield>SQUAD_MAX)bad.push('delve party '+afield);
 Object.assign(o,{t:Math.round(G.t),zone:G.zone,lvl:G.level,kills:G.kills,en,stuckMtn:stuck,offFloor:offf,allies:al,field:afield,aoff,es:G.eshots.length,shots:G.shots.length,fx:(G.fx||[]).length,texts:(G.texts||[]).length,coins:G.coins.length,orbs:G.orbs.length,corpses:(G.corpses||[]).length,
  hollow:G.enemies.filter(e=>!e.dead&&e.def.efr).length,wpn:G.weapons.length,state:G.state,ms:G.ms?G.ms.mode+':'+(G.ms.wave||'')+':'+(G.ms.phase||''):null,bad});return o;};
0;