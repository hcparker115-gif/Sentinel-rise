def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
# squad holds at most four; slots past four become extra zone guards per frontier region
ed('56_roster.js'," size(){return Math.min(9,2+((save.camp&&save.camp.bld.barracks)||0)+fr('squadsz'));},",
 " raw(){return 2+((save.camp&&save.camp.bld.barracks)||0)+fr('squadsz');},\n size(){return Math.min(SQUAD_MAX,this.raw());},\n extra(){return Math.max(0,Math.min(3,this.raw()-SQUAD_MAX));},")
ed('56_roster.js',"const RANKS=","const SQUAD_MAX=4;\nconst RANKS=")
ed('56_roster.js',"Squad size: 2 + Barracks level + Forge Muster. Fallen soldiers are wounded for two missions.","Up to ${SQUAD_MAX} soldiers march with the hero (2 + Barracks level + Forge Muster). Slots past ${SQUAD_MAX} and any extra reinforcements guard your territory instead. Fallen soldiers are wounded for two missions.")
ed('20_items.js',"{id:'squadsz',name:'Muster',icon:'🎖️',desc:'+1 squad slot per rank'","{id:'squadsz',name:'Muster',icon:'🎖️',desc:'+1 squad slot per rank (the squad caps at 4 — slots past that add a zone guard to every frontier garrison)'")
ed('23_territory.js',"n=Math.min(28-have,2+(G.terrOut&&G.terrOut.includes(r)?2:0)+(((save.camp&&save.camp.bld.barracks)||0)>=4?1:0))","n=Math.min(28-have,2+Roster.extra()+(G.terrOut&&G.terrOut.includes(r)?2:0)+(((save.camp&&save.camp.bld.barracks)||0)>=4?1:0))")
# overflow helper
ed('54_squad.js'," reinforce(){if(!this.leadsSquad())return;",""" /* the field squad (soldiers that follow and take orders) caps at four; anyone past that helps hold territory */
 fieldN(){let n=0;for(const a of G.allies||[])if(!a.dead&&a.garr===undefined&&!a.zg)n++;return n;},
 overflow(a,hint){if(this.fieldN()<=SQUAD_MAX)return false;
  if(G.terr&&G.zone==='world'){let best=-1,bs=1e12;const fr2=[];for(let r=0;r<T_N;r++)if(G.terr[r]===2&&Terr.neighbors(r).some(n=>G.terr[n]<2))fr2.push(r);
   const pool=fr2.length?fr2:[...Array(T_N).keys()].filter(r=>G.terr[r]===2);const hx=hint?hint.x:a.x,hy=hint?hint.y:a.y;
   for(const r of pool){const g=G.allies.filter(o=>!o.dead&&o.garr===r).length,c=Terr.center(r),sc=g*900+Math.hypot(c.x-hx,c.y-hy)*(hint?1:.25)+(G.asl&&G.asl.r===r?-4000:0);if(sc<bs){bs=sc;best=r;}}
   if(best>=0){const c=Terr.center(best);a.garr=best;a.ord={k:'hold',x:c.x+rand(-70,70),y:c.y+rand(-50,50)};a.name='Zone guard '+UNITS[a.kind].name;if(!G.ovT||G.clk-G.ovT>8){G.ovT=G.clk;toast('Squad is full ('+SQUAD_MAX+') — extra troops march out to hold your territory');}this.sel&&this.sel.delete(a);return true;}}
  // no territory here (dungeons, wave defence): extras guard the base
  const b=G.ms&&G.ms.beacon?G.ms.beacon:(typeof TC!=='undefined'?TC:{x:0,y:0});a.zg=true;a.ord={k:'hold',x:b.x+rand(-110,110),y:b.y+rand(-60,80)};a.name='Base guard '+UNITS[a.kind].name;return true;},
 reinforce(){if(!this.leadsSquad())return;""")
# levies
ed('54f_base.js',"spawnLevy(kind,s){const a=Squad.spawn(kind,s.x+rand(-30,30),s.y+rand(30,50));a.levy=true;","spawnLevy(kind,s){const a=Squad.spawn(kind,s.x+rand(-30,30),s.y+rand(30,50));a.levy=true;Squad.overflow(a);")
# Reinforce spell: join the squad while there is room, otherwise reinforce the region at the target
ed('47_abilities.js',"for(let i=0;i<3;i++){const a=Squad.spawn('militia',x+rand(-40,40),y+rand(-30,30));a.temp=G.clk+40*wisDur();a.ord={k:'hold',x:a.x,y:a.y};}",
 "for(let i=0;i<3;i++){const a=Squad.spawn('militia',x+rand(-40,40),y+rand(-30,30));a.temp=G.clk+40*wisDur();a.ord={k:'hold',x:a.x,y:a.y};Squad.overflow(a,{x,y});}")
print('ok')
