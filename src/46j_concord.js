/* ============================ Shattered Concord: roster, the void, codex cores, fractures, camps and delves (zone index 4) ============================
   Built only from the Shattered Concord sheets. Every realm the Sentinels crossed collides here, held together by Concord stone.
   AMALGAMS   Reedpike Revenant · Cindermaw · Thornmark Arbalist · Gloomglass Spitter · Leech of Hours · Ashroot Dragwarden ·
              Lantern Weaver · Bram's Afterimage · Bell of the Last Shift · Mudward Bulwark · Rootslag Colossus · Brood Memory Matriarch
   HIVE       Echofragment Drone · Harvester · Screamer · Synapse Node · Brood Titan · World Mind
   HORRORS    Hour-Eater · Cradle of Voices · Palimpsest Stalker · Yesterday's Mouth · Chronal Widow · Procession of One · The Absent Sun ·
              Unborn Avenue (the City That Walks: a delve on legs)
   COUNCIL    The Manyfaced Council: the First Mourner, the Hollow Queen, the Last Witness, the Forgotten King (the Fractured Heart)
   Nothing else walks the zone. The Sealed Gateway here is the Fractured Heart: the Council, then the World Mind. */
const SC_AT={"port":{"sc_ash":[0,0,128,128],"sc_bell":[130,0,128,128],"sc_bram":[260,0,128,128],"sc_brood":[390,0,128,128],"sc_colo":[520,0,128,128],"sc_core":[650,0,128,128],"sc_crab":[780,0,128,128],"sc_cradle":[0,130,128,128],"sc_curator":[130,130,128,128],"sc_drone":[260,130,128,128],"sc_gloom":[390,130,128,128],"sc_harv":[520,130,128,128],"sc_hour":[650,130,128,128],"sc_hourb":[780,130,128,128],"sc_king":[0,260,128,128],"sc_leech":[130,260,128,128],"sc_matri":[260,260,128,128],"sc_maw":[390,260,128,128],"sc_mind":[520,260,128,128],"sc_mourn":[650,260,128,128],"sc_mouth":[780,260,128,128],"sc_proc":[0,390,128,128],"sc_queen":[130,390,128,128],"sc_reed":[260,390,128,128],"sc_regent":[390,390,128,128],"sc_scream":[520,390,128,128],"sc_stalk":[650,390,128,128],"sc_sun":[780,390,128,128],"sc_syn":[0,520,128,128],"sc_thorn":[130,520,128,128],"sc_titan":[260,520,128,128],"sc_unborn":[390,520,128,128],"sc_weav":[520,520,128,128],"sc_widow":[650,520,128,128],"sc_wit":[780,520,128,128]},"art":{"sc_ash":[0,0,174,236],"sc_bell":[176,0,210,227],"sc_bram":[388,0,188,218],"sc_brood":[578,0,256,175],"sc_colo":[836,0,215,208],"sc_core":[1053,0,249,214],"sc_crab":[1304,0,227,185],"sc_cradle":[1533,0,197,213],"sc_curator":[1732,0,197,213],"sc_drone":[1931,0,252,180],"sc_gloom":[2185,0,198,165],"sc_harv":[2385,0,254,169],"sc_hour":[2641,0,221,242],"sc_hourb":[0,244,221,242],"sc_king":[223,244,324,400],"sc_leech":[549,244,216,163],"sc_matri":[767,244,234,174],"sc_maw":[1003,244,228,192],"sc_mind":[1233,244,250,213],"sc_mourn":[1485,244,275,400],"sc_mouth":[1762,244,218,223],"sc_proc":[1982,244,205,257],"sc_queen":[2189,244,306,400],"sc_reed":[2497,244,192,217],"sc_regent":[0,646,333,242],"sc_scream":[335,646,184,233],"sc_stalk":[521,646,213,245],"sc_sun":[736,646,235,214],"sc_syn":[973,646,249,214],"sc_thorn":[1224,646,202,241],"sc_titan":[1428,646,256,175],"sc_unborn":[1686,646,265,180],"sc_weav":[1953,646,199,223],"sc_widow":[2154,646,261,236],"sc_wit":[2417,646,257,400]},"rel":{"bridge":[0,0,316,132],"clockplaza":[318,0,313,144],"glassnode":[633,0,268,133],"island":[903,0,270,139],"lavaarc":[0,146,322,118],"pine":[324,146,224,142],"ringseg":[550,146,374,135],"rootpocket":[926,146,264,144],"splitoak":[0,292,274,144],"stair":[276,292,283,142],"synapse":[561,292,282,139],"townhouse":[845,292,277,134]},"pane":{"era0":[0,0,120,130],"era1":[122,0,120,130],"era2":[244,0,120,130],"era3":[366,0,120,130],"pane0":[488,0,240,160],"pane1":[730,0,240,160],"pane2":[0,162,240,160],"pane3":[242,162,240,160],"pane4":[484,162,240,160],"pane5":[726,162,240,160],"pane6":[0,324,240,160],"pane7":[242,324,240,160]},"tex":["stone","paving","obsidian","moss","bone","seam","frozen","void"]};
/* a piece of an atlas as a canvas that passes ok() */
function scSlice(im,[x,y,w,h]){const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.complete=true;c.naturalWidth=w;c.naturalHeight=h;c.ok=true;return c;}
const SCA=[12,13,14,15,16,17],SGOLD='#ffd890',SVIO='#b88cff',SCY='#8ff0ff',SHOT='#ff9ad8';
const SCE=(id,o)=>E(id,Object.assign({wai:'sc',wf:id,nt:1,col:'#8a70b0'},o));
// grunts
SCE('sc_reed',{name:'Reedpike Revenant',h:116,hp:40,speed:60,dmg:9,r:16,xp:2,gold:.45,guard:.5,tank:true});
SCE('sc_maw',{name:'Cindermaw',h:74,hp:28,speed:102,dmg:8,r:18,xp:1,gold:.35,sty:'flank'});
SCE('sc_drone',{name:'Echofragment Drone',h:84,hp:24,speed:108,dmg:7,r:17,xp:1,gold:.3,sty:'flank'});
SCE('sc_thorn',{name:'Thornmark Arbalist',h:114,hp:24,speed:60,dmg:9,r:15,xp:2,gold:.4,sty:'range',rng:[220,400]});
SCE('sc_gloom',{name:'Gloomglass Spitter',h:84,hp:36,speed:52,dmg:8,r:19,xp:2,gold:.4,sty:'range',rng:[200,360]});
SCE('sc_leech',{name:'Leech of Hours',h:80,hp:34,speed:70,dmg:9,r:17,xp:2,gold:.4});
SCE('sc_ash',{name:'Ashroot Dragwarden',h:122,hp:44,speed:62,dmg:10,r:16,xp:2,gold:.45});
SCE('sc_weav',{name:'Lantern Weaver',h:112,hp:30,speed:56,dmg:9,r:15,xp:2,gold:.45,sty:'range',rng:[220,420]});
SCE('sc_stalk',{name:'Palimpsest Stalker',h:126,hp:38,speed:84,dmg:10,r:16,xp:2,gold:.45});
// elites
SCE('sc_bram',{name:'Bram\'s Afterimage',h:146,hp:560,speed:48,dmg:16,r:28,xp:30,gold:7,elite:true,guard:.45});
SCE('sc_bell',{name:'Bell of the Last Shift',h:150,hp:620,speed:46,dmg:17,r:30,xp:32,gold:7,elite:true});
SCE('sc_crab',{name:'Mudward Bulwark',h:126,hp:720,speed:40,dmg:15,r:34,xp:32,gold:7,elite:true,guard:.4});
SCE('sc_colo',{name:'Rootslag Colossus',h:164,hp:680,speed:44,dmg:18,r:32,xp:32,gold:7,elite:true});
SCE('sc_matri',{name:'Brood Memory Matriarch',h:116,hp:600,speed:52,dmg:15,r:34,xp:30,gold:7,elite:true});
SCE('sc_harv',{name:'Harvester',h:120,hp:560,speed:50,dmg:14,r:34,xp:30,gold:7,elite:true,sty:'range',rng:[150,320]});
SCE('sc_scream',{name:'Screamer',h:148,hp:460,speed:58,dmg:14,r:22,xp:28,gold:7,elite:true,sty:'range',rng:[160,320]});
SCE('sc_hour',{name:'Hour-Eater',h:150,hp:600,speed:60,dmg:16,r:32,xp:32,gold:7,elite:true});
SCE('sc_widow',{name:'Chronal Widow',h:128,hp:540,speed:54,dmg:14,r:32,xp:30,gold:7,elite:true,sty:'range',rng:[180,340]});
SCE('sc_cradle',{name:'Cradle of Voices',h:132,hp:500,speed:46,dmg:14,r:28,xp:30,gold:7,elite:true,fly:true,sty:'range',rng:[220,420]});
SCE('sc_proc',{name:'Procession of One',h:156,hp:520,speed:56,dmg:15,r:22,xp:30,gold:7,elite:true,sty:'range',rng:[220,420]});
SCE('sc_syn',{name:'Synapse Node',h:170,hp:700,speed:0,dmg:12,r:40,xp:30,gold:7,elite:true,sty:'static',heavy:true});
SCE('sc_mouth',{name:'Yesterday\'s Mouth',h:210,hp:900,speed:0,dmg:18,r:50,xp:40,gold:9,elite:true,sty:'static',heavy:true});
SCE('sc_brood',{name:'Cradled Brood Titan',wf:'sc_titan',h:176,hp:900,speed:40,dmg:18,r:44,xp:40,gold:9,elite:true,heavy:true});
// bosses
SCE('sc_titan',{name:'Brood Titan',h:232,hp:7200,speed:44,dmg:30,r:58,xp:230,gold:64,boss:true,summon:'sc_drone'});
SCE('sc_sun',{name:'The Absent Sun',h:206,hp:6800,speed:42,dmg:28,r:46,xp:240,gold:66,boss:true,fly:true,sty:'range',rng:[260,460],summon:'sc_weav'});
SCE('sc_mind',{name:'World Mind',h:250,hp:9000,speed:0,dmg:30,r:64,xp:300,gold:90,boss:true,sty:'static',summon:'sc_drone'});
SCE('sc_core',{name:'The City\'s Heart',wf:'sc_syn',h:210,hp:6400,speed:0,dmg:26,r:52,xp:230,gold:64,boss:true,sty:'static',summon:'sc_stalk'});
SCE('sc_regent',{name:'The Unlived Regent',h:220,hp:7000,speed:40,dmg:30,r:34,xp:240,gold:66,boss:true,summon:'sc_reed'});
SCE('sc_hourb',{name:'The Stationmaster',wf:'sc_hour',h:196,hp:6200,speed:58,dmg:28,r:44,xp:220,gold:60,boss:true,summon:'sc_drone'});
SCE('sc_curator',{name:'The Drowned Curator',wf:'sc_cradle',h:188,hp:6000,speed:40,dmg:26,r:40,xp:220,gold:60,boss:true,fly:true,sty:'range',rng:[240,440],summon:'sc_leech'});
SCE('sc_mourn',{name:'The First Mourner',h:196,hp:3200,speed:50,dmg:24,r:28,xp:120,gold:30,elite:true,cboss:true,sty:'range',rng:[220,420]});
SCE('sc_queen',{name:'The Hollow Queen',h:200,hp:3400,speed:50,dmg:25,r:30,xp:120,gold:30,elite:true,cboss:true,sty:'range',rng:[200,400]});
SCE('sc_wit',{name:'The Last Witness',h:196,hp:3200,speed:54,dmg:24,r:28,xp:120,gold:30,elite:true,cboss:true,sty:'range',rng:[220,420]});
SCE('sc_king',{name:'The Forgotten King',h:204,hp:4200,speed:52,dmg:28,r:30,xp:160,gold:40,elite:true,cboss:true});
E('sc_pylon',{name:'Memory Pylon',h:150,hp:420,speed:0,dmg:10,r:28,xp:10,gold:2,col:'#8a70b0',struct:true,nt:1});
const SC_IDS=['sc_reed','sc_maw','sc_drone','sc_thorn','sc_gloom','sc_leech','sc_ash','sc_weav','sc_stalk','sc_bram','sc_bell','sc_crab','sc_colo','sc_matri','sc_harv','sc_scream','sc_hour','sc_widow','sc_cradle','sc_proc','sc_syn','sc_mouth','sc_brood','sc_titan','sc_sun','sc_mind','sc_core','sc_regent','sc_hourb','sc_curator','sc_mourn','sc_queen','sc_wit','sc_king','sc_pylon'];
for(const k of SC_IDS)ENEMIES[k].gl=['rgba(200,150,255,.6)','rgba(180,140,255,.4)'];
const SC_EL=['sc_bram','sc_bell','sc_crab','sc_colo','sc_matri','sc_harv','sc_scream','sc_hour','sc_widow','sc_cradle','sc_proc'];
ROSTERS[4]={ids:SC_IDS,pool:[['sc_reed',8,0],['sc_drone',8,0],['sc_maw',6,15],['sc_thorn',5,30],['sc_gloom',5,45],['sc_leech',4,60],['sc_ash',4,75],['sc_weav',4,90],['sc_stalk',3,120]],
 keep:()=>false,
 sub(id,d,o){if(d.boss)return o.gate?'sc_king':o.dg||o.isDgBoss?(G.dg&&G.dg.def.boss)||'sc_titan':Wilds.capital()?'sc_sun':'sc_titan';
  if(d.elite)return SC_EL[Math.floor(Math.random()*SC_EL.length)];
  if(d.ai==='ranged'||d.ai==='thornbow'||d.proj)return Math.random()<.6?'sc_thorn':'sc_weav';
  if(d.tank||d.heavy||d.hp>=45)return Math.random()<.6?'sc_reed':'sc_ash';
  if(d.speed>=90||d.ai==='charge')return Math.random()<.5?'sc_maw':'sc_drone';
  return ['sc_reed','sc_drone','sc_leech','sc_gloom','sc_stalk'][Math.floor(Math.random()*5)];},
 gate(id,d,o){if(d.efr||d.wf)return id;return this.sub(id,d,Object.assign({},o,{gate:1}));},
 boss:cap=>cap?'sc_sun':'sc_titan'};
/* in the Fractured Heart (the Sealed Gateway) anything spawned that is not frame-animated is swapped for Concord foes */
{const _mk=makeEnemy;makeEnemy=function(id,x,y,o){if(typeof G!=='undefined'&&G&&!G.fol&&G.campZone===4&&G.zone==='dg'&&G.dg&&G.dg.entr&&G.dg.entr.adv&&ENEMIES[id]){const d=ENEMIES[id];if(!d.efr&&!d.wf&&!d.struct)id=ROSTERS[4].gate(id,d,o||{});}return _mk(id,x,y,o);};}

/* ---------- behaviour: one engine, each unit a list of moves ---------- */
const SCM={
 sc_reed:[{k:'line',len:115,w:26,m:1.5,at:.42,cd:[1.8,2.4],max:130}],
 sc_maw:[{k:'leap',len:260,m:1.5,at:.42,cd:[2.6,3.4],min:100,max:260,fr:[12,13],fr2:[14,15,16]},{k:'arc',r:38,w:1.4,m:1.2,at:.2,cd:[1.1,1.3],max:40,fr:[14,15]}],
 sc_drone:[{k:'leap',len:210,m:1.3,at:.36,cd:[3,4],min:90,max:220,fr:[12,13],fr2:[14,15]},{k:'arc',r:42,w:1.6,m:1.1,at:.3,cd:[1,1.3],max:46}],
 sc_thorn:[{k:'shot',n:1,pj:'arrow',sp:460,m:1.6,at:.7,cd:[2.2,2.8],max:580,tl:'line'}],
 sc_gloom:[{k:'lob',r:72,m:1.1,at:.9,cloud:[4,.35,'#e0c050'],cd:[3,4],max:480},{k:'shot',n:1,pj:'bile',sp:260,m:1.2,at:.55,cd:[2.4,3],max:500,tl:'line'}],
 sc_leech:[{k:'burrow',dt:1.1,r:72,m:1.4,cd:[5,7],min:160,max:420},{k:'line',len:80,w:30,m:1.3,at:.35,drain:.5,cd:[1.6,2],max:96}],
 sc_ash:[{k:'pull',len:210,w:30,m:1.1,pull:110,at:.55,cd:[4,5],min:110,max:220},{k:'arc',r:72,w:1.8,m:1.3,at:.45,cd:[1.8,2.3],max:80}],
 sc_weav:[{k:'shot',n:3,sp:240,spr:.22,pj:'lantern',m:1,at:.6,cd:[2.4,3],max:560,tl:'fan'},{k:'lob',r:84,m:.9,slow:2,at:.85,cd:[7,9],max:420,col:SVIO}],
 sc_stalk:[{k:'blink',cd:[4,6],min:150,max:480},{k:'arc',r:52,w:1.5,m:1.3,at:.35,cd:[1.2,1.5],max:60}],
 sc_bram:[{k:'charge',len:300,w:50,m:1.5,kb:130,at:.8,cd:[3.4,4.2],min:130,max:380,fr:[12,13,14],fr2:[15]},{k:'arc',r:72,w:1.8,m:1.2,kb:100,at:.45,cd:[1.8,2.3],max:80}],
 sc_bell:[{k:'nova',r:150,m:1.4,kb:90,root:.5,at:.8,cd:[3,3.6],max:200},{k:'rings',n:3,r:60,m:.9,at:.8,cd:[5,6],max:450,col:SGOLD},{k:'arc',r:80,w:1.6,m:1.3,at:.45,cd:[1.8,2.2],max:90}],
 sc_crab:[{k:'arc',r:74,w:1.6,m:1.5,kb:120,at:.5,cd:[2,2.5],max:84},{k:'line',len:150,w:44,m:1.3,at:.6,cd:[3,3.8],max:160}],
 sc_colo:[{k:'nova',r:160,m:1.5,kb:110,at:.9,cd:[3,3.8],max:220},{k:'spokes',n:3,len:420,cone:.8,m:1.1,at:.8,cd:[5,6],max:420},{k:'arc',r:82,w:1.6,m:1.3,at:.5,cd:[1.8,2.2],max:90}],
 sc_matri:[{k:'summon',id:'sc_drone',n:2,hp:.65,cd:[14,16]},{k:'arc',r:100,w:2.6,m:1.4,kb:90,at:.5,cd:[2.2,2.8],max:110},{k:'leap',len:240,m:1.3,at:.5,cd:[4,5],min:140,max:300,fr:[12,13],fr2:[14,15,16]}],
 sc_harv:[{k:'beam',len:360,w:36,m:1.2,slow:1.6,drain:.6,at:.7,cd:[3,3.8],max:380},{k:'arc',r:60,w:1.4,m:1.2,at:.4,cd:[2,2.4],max:70}],
 sc_scream:[{k:'cone',r:260,w:1.1,m:1.1,root:.7,at:.7,cd:[4,5],max:280},{k:'shot',n:5,sp:280,spr:.15,pj:'orb',m:.9,at:.6,cd:[2.6,3.2],max:520,tl:'fan'}],
 sc_hour:[{k:'rings',n:4,r:56,m:1,slow:1.5,at:.8,cd:[4,5],max:460,col:SCY},{k:'arc',r:90,w:1.8,m:1.4,at:.5,cd:[1.8,2.4],max:100},{k:'shot',n:2,sp:220,spr:.6,pj:'teal',home:1,m:1,at:.5,cd:[3,4],max:520}],
 sc_widow:[{k:'lob',r:96,m:1.1,root:1.1,at:.9,cd:[4.5,5.5],max:460,col:SCY},{k:'shot',n:3,sp:250,spr:.2,pj:'teal',m:1,at:.55,cd:[2.4,3],max:520,tl:'fan'},{k:'arc',r:60,w:1.4,m:1.2,at:.4,cd:[2,2.4],max:70}],
 sc_cradle:[{k:'rings',n:5,r:58,m:.9,at:.8,cd:[3.6,4.4],max:480,col:SVIO},{k:'nova',r:170,m:1.1,kb:80,at:.8,cd:[5,6],max:200},{k:'shot',n:6,sp:240,spr:.3,pj:'orb',m:.9,at:.6,cd:[3,3.6],max:520,tl:'fan'}],
 sc_proc:[{k:'beam',len:440,w:40,m:1.3,slow:1.2,at:.75,cd:[2.6,3.2],max:460},{k:'shot',n:3,sp:200,spr:.5,pj:'orb',home:1,m:1,at:.6,cd:[4,5],max:560},{k:'blink',cd:[6,8],min:260,max:520,noHit:1}],
 sc_syn:[{k:'summon',id:'sc_drone',n:2,cd:[12,14],max:600},{k:'shot',n:3,sp:210,spr:.5,pj:'orb',home:1,m:.9,at:.6,cd:[2.6,3.2],max:560},{k:'nova',r:140,m:1.2,kb:80,at:.8,cd:[4,5],max:160}],
 sc_mouth:[{k:'vortex',r:380,m:1.8,at:1.4,cd:[6,7],max:380},{k:'shot',n:5,sp:260,spr:.25,pj:'stone',m:1,at:.6,cd:[2.8,3.4],max:560,tl:'fan'},{k:'nova',r:130,m:1.5,kb:120,at:.6,cd:[3,3.6],max:150}],
 sc_brood:[{k:'summon',id:'sc_drone',n:2,hp:.7,cd:[15,18]},{k:'charge',len:320,w:80,m:1.5,kb:140,at:.9,cd:[4,5],min:180,max:480},{k:'nova',r:170,m:1.4,kb:110,at:.9,cd:[3,3.6],max:220}],
 sc_titan:[{k:'summon',id:'sc_drone',n:3,hp:.85,cd:[14,17]},{k:'charge',len:380,w:110,m:1.6,kb:140,at:.95,cd:[4,5],min:200,max:520,fr:[12,13],fr2:[14,15]},{k:'spokes',n:4,len:480,cone:1.2,m:1.2,at:.9,cd:[5,6],max:500},{k:'nova',r:190,m:1.4,kb:110,at:.9,cd:[3,3.6],max:240}],
 sc_sun:[{k:'summon',id:'sc_weav',n:2,hp:.6,cd:[16,18]},{k:'rings',n:6,r:64,m:1,at:.9,cd:[3.4,4],max:520,col:SGOLD},{k:'spokes',n:6,len:440,cone:TAU,m:1.2,at:1,cd:[5,6],max:480},{k:'shot',n:8,sp:240,spr:.4,pj:'lantern',m:1,at:.7,cd:[2.6,3.2],max:560,tl:'fan'}],
 sc_mind:[{k:'summon',id:'sc_drone',n:3,hp:.9,cd:[12,14]},{k:'beam',len:640,w:54,m:1.5,slow:1.5,at:.95,cd:[5,6],max:640},{k:'spokes',n:8,len:540,cone:TAU,m:1.2,at:1,cd:[4,5],max:560},{k:'rings',n:6,r:64,m:1,at:.85,cd:[3.2,3.8],max:600,col:SVIO},{k:'radial',n:12,sp:220,pj:'orb',m:.9,at:.7,cd:[3,3.6],max:600}],
 sc_core:[{k:'summon',id:'sc_stalk',n:2,hp:.85,cd:[13,15]},{k:'shot',n:3,sp:210,spr:.5,pj:'orb',home:1,m:1,at:.6,cd:[2.6,3.2],max:600},{k:'nova',r:180,m:1.3,kb:100,at:.85,cd:[4,5],max:220},{k:'rings',n:4,r:60,m:1,at:.85,cd:[4,4.6],max:560,col:SVIO}],
 sc_regent:[{k:'summon',id:'sc_reed',n:2,hp:.7,cd:[16,18]},{k:'arc',r:110,w:1.9,m:1.5,kb:110,at:.6,cd:[2,2.6],max:120},{k:'rings',n:5,r:62,m:1.1,at:.85,cd:[3.6,4.2],max:480,col:SGOLD},{k:'spokes',n:4,len:460,cone:1.1,m:1.2,at:.9,cd:[5,6],max:480}],
 sc_hourb:[{k:'summon',id:'sc_drone',n:2,hp:.8,cd:[14,16]},{k:'rings',n:6,r:60,m:1,slow:1.6,at:.85,cd:[3.4,4],max:520,col:SCY},{k:'arc',r:110,w:2,m:1.5,kb:110,at:.55,cd:[1.8,2.3],max:120},{k:'shot',n:4,sp:230,spr:.5,pj:'teal',home:1,m:1,at:.6,cd:[3,3.6],max:560}],
 sc_curator:[{k:'summon',id:'sc_leech',n:2,hp:.8,cd:[13,15]},{k:'rings',n:6,r:62,m:1,at:.85,cd:[3.4,4],max:520,col:SVIO},{k:'nova',r:190,m:1.2,kb:100,at:.85,cd:[4.5,5.5],max:220},{k:'shot',n:7,sp:240,spr:.3,pj:'teal',m:1,at:.65,cd:[2.8,3.3],max:560,tl:'fan'}],
 sc_mourn:[{k:'summon',id:'sc_weav',n:1,cd:[14,16]},{k:'rings',n:5,r:60,m:.95,slow:1.5,at:.85,cd:[3.4,4],max:500,col:SCY},{k:'shot',n:7,sp:250,spr:.2,pj:'teal',m:1,at:.6,cd:[2.4,3],max:540,tl:'fan'},{k:'nova',r:160,m:1,kb:90,at:.7,cd:[5,6],max:190}],
 sc_queen:[{k:'summon',id:'sc_stalk',n:2,cd:[15,17]},{k:'beam',len:460,w:46,m:1.3,slow:1.2,at:.8,cd:[3,3.6],max:480},{k:'rings',n:4,r:70,m:1.1,root:.8,at:.9,cd:[4,4.8],max:480,col:SVIO},{k:'shot',n:5,sp:220,spr:.3,pj:'orb',home:1,m:.9,at:.6,cd:[3.4,4],max:560}],
 sc_wit:[{k:'shot',n:3,sp:200,spr:.4,pj:'lantern',home:1,m:1,at:.6,cd:[2.6,3.2],max:560},{k:'lob',r:100,m:1.2,slow:2,at:.9,cd:[4,5],max:480,col:SGOLD},{k:'blink',cd:[6,7],min:200,max:520},{k:'spokes',n:6,len:420,cone:TAU,m:1.1,at:.9,cd:[6,7],max:440}],
 sc_king:[{k:'summon',id:'sc_bram',n:1,hp:.6,cd:[18,20]},{k:'charge',len:360,w:60,m:1.5,kb:140,at:.85,cd:[4.5,5.5],min:180,max:420},{k:'arc',r:110,w:2,m:1.6,kb:120,at:.55,cd:[2,2.5],max:120},{k:'rings',n:6,r:66,m:1.1,at:.9,cd:[4,5],max:500,col:SGOLD},{k:'spokes',n:8,len:460,cone:TAU,m:1.2,at:1,cd:[6,7],max:480}]};
Object.assign(Wilds.AI,{
 sc(e,b,dt,tg,d,ux,uy,go,stay,side){const D=e.def,L=SCM[e.id]||[],sp0=D.speed,W=this;b.c=b.c||L.map(()=>rand(.6,2.4));for(let i=0;i<b.c.length;i++)b.c[i]-=dt;
  if(D.sty==='static'){e.vx=e.vy=0;}
  SC.unitTick(e,b,dt);
  // in-flight dashes
  if(b.s==='dash'){const A=b.A;e.fast=true;b.dT-=dt;if(A.k==='charge'&&!b.hit&&this.strike(e,Math.atan2(b.dy,b.dx),e.r+26,2.2,e.dmg*A.m,A.kb||0)){b.hit=1;G.shake=Math.max(G.shake||0,.2);}
   if(b.dT<=0){b.s='go';if(A.k==='leap'){this.play(e,A.fr2||[15,16,17],.45);this.strike(e,Math.atan2(b.dy,b.dx),e.r+38,2.4,e.dmg*A.m,A.kb||0);}else this.play(e,[16,17],.45);b.lock=.45;b.lockMv=stay;}
   return {mx:b.dx,my:b.dy,sp:b.dsp};}
  if(b.s==='bur'){b.dT-=dt;e.fast=true;if(b.dT<=0||d<e.r+30){b.s='go';e.hid=false;const A=b.A;spark(e.x,e.y,SVIO,16,160);this.play(e,SCA,.6);this.tel({k:'ring',x:e.x,y:e.y,r:A.r,at:.18,col:SVIO,fire:o=>this.hitR(e,o.x,o.y,o.r,e.dmg*A.m,A)});b.lock=.6;b.lockMv=stay;return stay;}return {mx:ux,my:uy,sp:sp0*2.2};}
  if(tg.none||(tg.obj&&D.sty!=='static'))return D.sty==='static'?stay:this.objMv(e,b,dt,tg,d,ux,go,stay);
  if(b.cd<=0&&!e.tut)for(let i=0;i<L.length;i++){const A=L[i];if(b.c[i]>0)continue;if(A.hp&&e.hp>e.maxhp*A.hp)continue;if(A.max&&d>A.max)continue;if(A.min&&d<A.min)continue;
   if(A.k==='blink'&&tg.obj)continue;b.c[i]=rand(A.cd[0],A.cd[1]);b.cd=A.gap||.5;const r=this.scDo(e,b,A,tg,d,ux,uy,stay);if(r)return r;}
  return SC.move(e,b,tg,d,ux,uy,go,stay,sp0);}});
Object.assign(Wilds,{
 /* everyone in a circle */
 hitR(e,x,y,r,dm,A){let n=0;for(const q of this.near(x,y,r)){this.hurt(q,dm,e);n++;this.fx(e,q,A);if(A&&A.kb&&q.me)this.shove(x,y,A.kb);}if(n&&A&&A.drain)e.hp=Math.min(e.maxhp,e.hp+dm*A.drain*n);return n;},
 /* everyone along a line from (x,y) at angle a */
 hitL(e,x,y,a,len,w,dm,A){let n=0;const ca=Math.cos(a),sa=Math.sin(a);for(const q of this.near(x,y,len+20)){const px=q.x-x,py=(q.y-y),t=px*ca+py*sa;if(t<-10||t>len+10)continue;if(Math.abs(-px*sa+py*ca)<w/2+12){this.hurt(q,dm,e);n++;this.fx(e,q,A);if(A&&A.kb&&q.me)this.shove(x,y,A.kb);}}if(n&&A&&A.drain)e.hp=Math.min(e.maxhp,e.hp+dm*A.drain*n);return n;},
 fx(e,q,A){if(!q.me||!A)return;if(A.slow)G.p.slowT=Math.max(G.p.slowT||0,G.clk+A.slow);if(A.root){G.p.rootT=Math.max(G.p.rootT||0,G.clk+A.root);}},
 scDo(e,b,A,tg,d,ux,uy,stay){const a=Math.atan2(uy,ux),dm=e.dmg*(A.m||1),at=A.at||.5,dur=A.dur||Math.max(at+.35,.8),fr=A.fr||SCA,col=A.col||SGOLD;
  const go=()=>{this.fc(e,ux,dur);this.play(e,fr,dur);b.lock=dur;b.lockMv=stay;return stay;};
  switch(A.k){
   case 'arc':{const R=e.r+A.r;this.tel({k:'arc',x:e.x,y:e.y,a,r:R,w:A.w,at,col,fire:()=>{for(const q of this.near(e.x,e.y,R+14)){const qa=Math.atan2(q.y-e.y,q.x-e.x),da=Math.abs(((qa-a+Math.PI*3)%TAU)-Math.PI);if(da<A.w/2+.15){this.hurt(q,dm,e);this.fx(e,q,A);if(A.kb&&q.me)this.shove(e.x,e.y,A.kb);if(A.drain)e.hp=Math.min(e.maxhp,e.hp+dm*A.drain);}}spark(e.x+ux*R*.6,e.y+uy*R*.4,col,8,120);}});return go();}
   case 'cone':{this.tel({k:'fan',x:e.x,y:e.y,a,r:A.r,w:A.w,at,col:SHOT,fire:()=>{for(const q of this.near(e.x,e.y,A.r)){const qa=Math.atan2(q.y-e.y,q.x-e.x),da=Math.abs(((qa-a+Math.PI*3)%TAU)-Math.PI);if(da<A.w/2+.1){this.hurt(q,dm,e);this.fx(e,q,A);}}spark(e.x+ux*80,e.y+uy*50,SHOT,14,220);G.shake=Math.max(G.shake||0,.12);}});return go();}
   case 'line':case 'beam':{const len=A.k==='beam'?A.len:e.r+A.len;this.tel({k:'line',x:e.x,y:e.y,a,len,w:A.w,at,col:A.k==='beam'?SVIO:col,fire:()=>{this.hitL(e,e.x,e.y,a,len,A.w,dm,A);if(A.k==='beam')SC.beams.push({x:e.x,y:e.y-e.h*.5,a,len,w:A.w,t:0});}});return go();}
   case 'pull':{this.tel({k:'line',x:e.x,y:e.y,a,len:A.len,w:A.w,at,col:SVIO,fire:()=>{if(this.hitL(e,e.x,e.y,a,A.len,A.w,dm,null)&&Math.hypot(G.p.x-e.x,G.p.y-e.y)<A.len+30){this.shove(e.x,e.y,-A.pull);banner('Dragged in!',.8);}}});return go();}
   case 'leap':case 'charge':{const len=Math.min(A.len,A.k==='leap'?d+20:A.len),T=A.k==='leap'?.4:.6;this.fc(e,ux,at+T);this.play(e,A.fr||[12,13,14],at);b.lock=at;b.lockMv=stay;
    this.tel({k:'line',x:e.x,y:e.y,a,len,w:A.w||30,at,col:SHOT,fire:()=>{b.s='dash';b.A=A;b.dx=ux;b.dy=uy;b.dT=T;b.dsp=len/T;b.hit=0;this.play(e,A.k==='leap'?[14,14,15]:(A.fr2||[15]),T);}});return stay;}
   case 'shot':{const n=A.n||1,aa0=Math.atan2(tg.y-22-(e.y-e.h*.55),tg.x-e.x);this.tel(A.tl==='line'?{k:'line',x:e.x,y:e.y,a,len:520,w:12,at,col}:{k:'fan',x:e.x,y:e.y,a,r:170,w:Math.max(.5,(n-1)*(A.spr||.2)+.3),at,col,fire(){}});
    this.tel({k:'none',at,fire:()=>{for(let i=0;i<n;i++)this.shoot(e,aa0+(i-(n-1)/2)*(A.spr||.2),A.sp||300,A.pj||'orb',dm,A.home?{home:true,life:5}:null);}});return go();}
   case 'radial':{const n=A.n||10;this.tel({k:'ring',x:e.x,y:e.y,r:e.r+40,at,col:SVIO,fire:()=>{const o=rand(0,TAU);for(let i=0;i<n;i++)this.shoot(e,o+i/n*TAU,A.sp||220,A.pj||'orb',dm);}});return go();}
   case 'lob':{const tx=tg.x,ty=tg.y;this.tel({k:'ring',x:tx,y:ty,r:A.r,at,col:A.col||'#e0c050',fire:o=>{this.hitR(e,o.x,o.y,o.r,dm,A);if(A.cloud)this.cloud(o.x,o.y,A.r,e.dmg*A.cloud[1],A.cloud[0],A.cloud[2],e.id);spark(o.x,o.y-10,A.col||'#e0c050',14,150);}});return go();}
   case 'rings':{const tx=tg.x,ty=tg.y,n=A.n||4;for(let i=0;i<n;i++){const aa=i/n*TAU+rand(0,.6),rr=i?A.r*1.9:0;this.tel({k:'ring',x:tx+Math.cos(aa)*rr,y:ty+Math.sin(aa)*rr*.7,r:A.r,at:at+i*.08,col,fire:o=>{this.hitR(e,o.x,o.y,o.r,dm,A);spark(o.x,o.y-10,col,8,140);}});}return go();}
   case 'nova':{this.tel({k:'ring',x:e.x,y:e.y,r:A.r,at,col,fire:o=>{this.hitR(e,o.x,o.y,o.r,dm,A);G.shake=Math.max(G.shake||0,.2);spark(o.x,o.y,col,22,240);}});return go();}
   case 'spokes':{const n=A.n||4,cone=A.cone||1;for(let i=0;i<n;i++){const aa=cone>=TAU-.01?a+i/n*TAU:a+(n>1?(i/(n-1)-.5)*cone:0);this.tel({k:'line',x:e.x,y:e.y,a:aa,len:A.len,w:44,at:at+i*.05,col:SVIO,fire:()=>{this.hitL(e,e.x,e.y,aa,A.len,44,dm,A);for(let k=1;k<=3;k++)spark(e.x+Math.cos(aa)*A.len*k/3,e.y+Math.sin(aa)*A.len*k/3*.8,SVIO,4,100);}});}G.shake=Math.max(G.shake||0,.1);return go();}
   case 'vortex':{banner(e.def.name+' draws everything in…',1.4);this.tel({k:'ring',x:e.x,y:e.y,r:A.r,at,col:SVIO,fire:()=>{if(Math.hypot(G.p.x-e.x,(G.p.y-e.y)*1.25)<A.r){this.shove(e.x,e.y,-Math.min(240,Math.hypot(G.p.x-e.x,G.p.y-e.y)-e.r-30));}
     this.tel({k:'ring',x:e.x,y:e.y,r:e.r+90,at:.45,col:SHOT,fire:o=>{this.hitR(e,o.x,o.y,o.r,dm,null);G.shake=Math.max(G.shake||0,.3);spark(e.x,e.y-30,SHOT,26,260);}});}});b.vx=G.clk+at;return go();}
   case 'burrow':{e.hid=true;b.s='bur';b.A=A;b.dT=A.dt||1;spark(e.x,e.y,SVIO,10,120);return stay;}
   case 'blink':{const bx=tg.x-ux*80,by=tg.y-uy*60,okp=G.zone==='dg'?dgWalk(G.dg,bx,by,16,8):!(Terrain.inMountain&&Terrain.inMountain(bx,by,20));if(!okp)return null;
    spark(e.x,e.y-40,'#e0d0ff',16,180);e.x=bx;e.y=by;spark(e.x,e.y-40,'#e0d0ff',16,180);this.fc(e,-ux,.6);
    if(!A.noHit){const a2=Math.atan2(-uy,-ux);this.play(e,SCA,.7);this.tel({k:'arc',x:e.x,y:e.y,a:a2,r:e.r+56,w:1.6,at:.32,col:SHOT,fire:()=>this.strike(e,a2,e.r+56,1.6,e.dmg*1.4)});b.lock=.7;b.lockMv=stay;return stay;}return null;}
   case 'summon':{const n=A.n||2;let k=0;for(let i=0;i<n*3&&k<n;i++){const aa=rand(0,TAU),x=e.x+Math.cos(aa)*rand(110,170),y=e.y+Math.sin(aa)*rand(80,120);if(G.zone==='dg'?!dgWalk(G.dg,x,y,16,8):(Terrain.inMountain&&Terrain.inMountain(x,y,20)))continue;G.enemies.push(makeEnemy(A.id,x,y,{dg:e.dg,room:e.room,tier:e.tier}));spark(x,y-30,SVIO,12,140);k++;}
    if(k){banner(e.def.name+' calls '+ENEMIES[A.id].name+(k>1?'s':'')+'!',1.3);this.play(e,[12,13,14],.8);b.lock=.8;b.lockMv=stay;return stay;}return null;}}
  return null;}});

/* ---------- Library ---------- */
{const CL=(id,o)=>Object.assign({zone:4,src:'sheet',art:'assets/sp/'+id+'_art.webp',port:'assets/sp/'+id+'_portrait.webp'},o);const G1={kills:12,lore:24,gold:70},G2={kills:2,lore:70,gold:200},G3={kills:1,lore:150,gold:380};
 const U=(id,cls,tag,q,p,notes,data,where,res)=>CL(id,{research:res||G1,cls,tag,q,p,notes,data,where});
 Object.assign(LORE,{
 sc_reed:U('sc_reed','Shattered Concord • Cross-zone amalgam','Amalgam 01','Veilfen reed, an echo pike\'s discipline, and a shield that shows a home that drowned.',['A reedstalker fused with the memory of a Concord pikeman. The shield turns frontal blows; the spear reaches far down a line.'],[['Role','Line guard'],['Tell','A long line before the lunge'],['Counter','Come at it from the side']],[['Health','40 (scales with the zone)'],['Shield','Frontal hits deal 50% less'],['Spear lunge','1.5× damage']],'The Collision Front; the Hourless Station.'),
 sc_maw:U('sc_maw','Shattered Concord • Cross-zone amalgam','Amalgam 02','A kiln hound with a remembered hearth burning in its flank.',['Cindermaws circle wide and leap jaws-first, the chimney on their back trailing old smoke.'],[['Role','Flanker'],['Tell','A crouch and a marked line'],['Counter','Sidestep the leap and punish the landing']],[['Health','28 (scales with the zone)'],['Leaping bite','1.5× damage']],'Everywhere in the Concord; the Rooftop Approach.'),
 sc_drone:U('sc_drone','Shattered Concord • Hive caste','Hive 01','It does not kill you. It takes the part of you that remembers why you came.',['Echofragment Drones are the hive\'s recon: quick, many-legged, faces pressed into their chitin. They skitter round you and spring.'],[['Role','Swarm flanker'],['Tell','A short marked line before the spring'],['Counter','Wide swings; keep moving']],[['Health','24 (scales with the zone)'],['Spring','1.3× damage']],'Everywhere; called in by Synapse Nodes, Titans and the World Mind.'),
 sc_thorn:U('sc_thorn','Shattered Concord • Cross-zone amalgam','Amalgam 03','Hollowroot wood grown round a crossbow it never put down.',['Thornmark Arbalists keep their distance and fire a fast bolt down the line they mark.'],[['Role','Ranged'],['Tell','A long aiming line'],['Counter','Step off the line; close in']],[['Health','24 (scales with the zone)'],['Aimed bolt','1.6× damage']],'Behind the front lines across the zone.'),
 sc_gloom:U('sc_gloom','Shattered Concord • Cross-zone amalgam','Amalgam 04','The faces in its bubbles are the people it swallowed. They are still smiling.',['A Veilfen toad carrying memory bubbles. It spits bile and lobs pods that leave a burning pool.'],[['Role','Area denial'],['Tell','A ring where the pod will land'],['Counter','Leave the ring; do not fight in the pools']],[['Health','36 (scales with the zone)'],['Bile pod','Pool for 4 s']],'The Collision Nest; the Hanging Reservoir.'),
 sc_leech:U('sc_leech','Shattered Concord • Cross-zone amalgam','Amalgam 05','Its mouth is a clock face. Every bite takes an hour.',['The Leech of Hours burrows under the stones and erupts beneath you. Its bite drinks time and heals it.'],[['Role','Ambusher'],['Tell','A ripple in the ground, then a ring'],['Counter','Keep moving while it is under']],[['Health','34 (scales with the zone)'],['Eruption','1.4× damage'],['Bite','Heals it']],'The Leech Cistern and the Drowned Tomorrow.'),
 sc_ash:U('sc_ash','Shattered Concord • Cross-zone amalgam','Amalgam 06','A charred tree that learned to carry a bell-hook.',['Ashroot Dragwardens hook you from a distance and drag you into a wide sweep.'],[['Role','Puller'],['Tell','A violet line for the hook'],['Counter','Step off the line, then strike']],[['Health','44 (scales with the zone)'],['Hook','Pulls you in'],['Sweep','1.3× damage']],'The Collision Front.'),
 sc_weav:U('sc_weav','Shattered Concord • Cross-zone amalgam','Amalgam 07','Its lantern holds the candlelight of rooms no one will enter again.',['Lantern Weavers throw fans of lantern-fire and lay hexes that slow.'],[['Role','Caster'],['Tell','A fan; a violet ring for the hex'],['Counter','Leave the ring; close in fast']],[['Health','30 (scales with the zone)'],['Fan','3 lanterns'],['Hex','Slows for 2 s']],'The Reversed Stacks; called by the Absent Sun.'),
 sc_stalk:U('sc_stalk','Shattered Concord • New horror','Horror 01','Written over so many times it no longer has a face of its own.',['The Palimpsest Stalker follows you and steps out of the air behind you.'],[['Role','Persistent pursuer'],['Tell','A flash of pale light where it was'],['Counter','Turn as soon as it vanishes']],[['Health','38 (scales with the zone)'],['Ambush','1.4× damage from behind']],'The Market of Masks, Lost Luggage, called by the Hollow Queen.'),
 sc_bram:U('sc_bram','Shattered Concord • Elite amalgam','Afterimage','The face on its chest-plate is the old Captain\'s. The body is only what is left of his oath.',['Bram\'s Afterimage carries a door-sized shield of cracked slate. It lowers it and charges, throwing you back.'],[['Role','Tank'],['Tell','A wide line before the charge'],['Counter','Get round the shield']],[['Health','560 (scales with the zone)'],['Shield','Frontal hits deal 55% less'],['Charge','1.5× damage · knockback']],'Camps and the Oath Armoury; called by the Forgotten King.',G2),
 sc_bell:U('sc_bell','Shattered Concord • Elite amalgam','Forge giant','It still rings the end of a shift that never ended.',['The Bell of the Last Shift slams its hammer down: the toll knocks you back and holds you in place, and echoes ring out around you.'],[['Role','Bruiser'],['Tell','A gold ring at its feet; smaller rings around you'],['Counter','Leave the ring before the toll']],[['Health','620 (scales with the zone)'],['Toll','1.4× damage · holds you'],['Echoes','3 rings']],'Camps and the Cinder Ballroom.',G2),
 sc_crab:U('sc_crab','Shattered Concord • Elite amalgam','Fortress crab','A fortress that learned to walk and never put its shield down.',['The Mudward Bulwark carries a keep on its back and a memory-glass shield. Its pincers crush and throw.'],[['Role','Tank'],['Tell','Pincers drawn back'],['Counter','Its rear is soft']],[['Health','720 (scales with the zone)'],['Shield','Frontal hits deal 60% less'],['Crush','1.5× damage']],'Camps across the Collision Front.',G2),
 sc_colo:U('sc_colo','Shattered Concord • Elite amalgam','Toothback-furnace','Root and slag and a stained-glass chest that still shows a chapel.',['The Rootslag Colossus brings both fists down. The ground breaks in lines toward you.'],[['Role','Bruiser'],['Tell','Both fists raised; violet lines on the ground'],['Counter','Step between the lines']],[['Health','680 (scales with the zone)'],['Slam','1.5× damage ring'],['Fault lines','3 lines']],'Camps and the Ash Treasury.',G2),
 sc_matri:U('sc_matri','Shattered Concord • Elite amalgam','Salamander queen','Her back is a garden of memory glass. Her brood hatch from it.',['The Brood Memory Matriarch sweeps her tail in a wide arc and calls drones out of the glass on her back.'],[['Role','Brood mother'],['Tell','The tail curls back'],['Counter','Kill her before the brood swarms']],[['Health','600 (scales with the zone)'],['Tail sweep','1.4× damage · wide'],['Brood','2 drones']],'The Collision Nest.',G2),
 sc_harv:U('sc_harv','Shattered Concord • Hive caste','Harvester','It collects. It distils. It does not stop.',['Harvesters carry tanks of drawn-out memory. A violet beam pulls the strength out of you and into them.'],[['Role','Drainer'],['Tell','A long violet line'],['Counter','Step off the line; break the tanks']],[['Health','560 (scales with the zone)'],['Harvest beam','Slows and heals it']],'The Harvester Dock and the Harvest Gallery.',G2),
 sc_scream:U('sc_scream','Shattered Concord • Hive caste','Screamer','Contained voices replay the last moments of lives the hive consumed.',['The Screamer opens its ribs. The sound holds you in place; then a volley follows.'],[['Role','Disruptor'],['Tell','A pink cone'],['Counter','Get out of the cone before it opens']],[['Health','460 (scales with the zone)'],['Scream','Holds you'],['Volley','5 orbs']],'The Screaming Archive; the Choir of Rain.',G2),
 sc_hour:U('sc_hour','Shattered Concord • New horror','Memory consumer','It eats the hour you are in. You feel the minutes go.',['The Hour-Eater drops rings of stopped time around you, cuts with its scythe arms, and sends seeking orbs.'],[['Role','Elite hunter'],['Tell','Cyan rings; scythes drawn back'],['Counter','Keep moving through the rings']],[['Health','600 (scales with the zone)'],['Stopped time','Slows'],['Scythe','1.4× damage']],'The Repeating Concourse; the Stationmaster is the oldest.',G2),
 sc_widow:U('sc_widow','Shattered Concord • New horror','Time entrapment','An hourglass for a body; a city falling through it, grain by grain.',['The Chronal Widow throws webs of frozen time that pin you, then fans of shard.'],[['Role','Trapper'],['Tell','A cyan ring where the web lands'],['Counter','Leave the ring before it closes']],[['Health','540 (scales with the zone)'],['Web','Pins for 1 s']],'The Unlived City.',G2),
 sc_cradle:U('sc_cradle','Shattered Concord • New horror','Psychic overwhelm','Adult faces sleep inside it like children.',['The Cradle of Voices floats and sings: rings of voices fall around you, a wave pushes you away, then a fan of shards.'],[['Role','Caster'],['Tell','Violet rings; a ring at its body'],['Counter','Fight it up close between the waves']],[['Health','500 (scales with the zone)'],['Voices','5 rings'],['Wave','Knockback']],'The Unlived City; the Drowned Curator is the largest.',G2),
 sc_proc:U('sc_proc','Shattered Concord • New horror','Isolation enforcer','One cloak. Many masks. None of them are its own.',['The Procession of One fires long beams through its masks, sends seeking orbs and steps away when pressed.'],[['Role','Elite caster'],['Tell','A long violet line'],['Counter','Close in; stay off its lines']],[['Health','520 (scales with the zone)'],['Mask beam','1.3× damage · slows']],'The Procession Hall.',G2),
 sc_syn:U('sc_syn','Shattered Concord • Hive caste','Synapse Node','A tree of nerves. Every face in it is still thinking.',['Synapse Nodes root in place. They throw seeking orbs, burst when you close, and keep calling drones.'],[['Role','Hive anchor'],['Tell','A ring at its roots'],['Counter','Kill it first and the drones stop']],[['Health','700 (scales with the zone)'],['Calls','2 drones']],'The Synapse Garden and the Synapse Well.',G2),
 sc_mouth:U('sc_mouth','Shattered Concord • New horror','Spatial devourer','A gatehouse that opened its mouth and kept opening it.',['Yesterday\'s Mouth does not move. It draws everything near it inward, then bites.'],[['Role','Fortress'],['Tell','A huge violet ring, then a pink one at its teeth'],['Counter','Run out of the big ring before it closes']],[['Health','900 (scales with the zone)'],['Draw','Pulls you in'],['Bite','1.8× damage']],'The Chorus Threshold.',G2),
 sc_brood:U('sc_brood','Shattered Concord • Hive caste','Titan in the cradle','Young, for a Titan. Still larger than a house.',['A Brood Titan still in its cradle. It charges, crushes and calls drones.'],[['Role','Camp leader'],['Tell','A wide line before the charge'],['Counter','Stay to its side']],[['Health','900 (scales with the zone)']],'The Titan Cradle.',G2),
 sc_titan:U('sc_titan','Shattered Concord • Boss','Siege platform','An aqueduct grows on its back. Inside the bubbles, people are still walking.',['The Brood Titan is the hive\'s siege engine. It charges through anything, sends fault lines through the ground, and calls drones.'],[['Role','World boss'],['Tell','A wide line for the charge; violet lines for the faults'],['Counter','Stay to its side; kill the drones']],[['Health','7,200 (scales with the zone)'],['Charge','1.6× damage'],['Calls','3 drones']],'The world boss of the Concord, and the Brood Cradle.',G3),
 sc_sun:U('sc_sun','Shattered Concord • Boss','Elite siege entity','Where the Beacon\'s light should be, there is this.',['The Absent Sun hangs over the Last Gate on its chains. It drops rings of light, sweeps the ground with spokes, and calls the Weavers.'],[['Role','Capital boss'],['Tell','Gold rings; violet spokes from its body'],['Counter','Stand between the spokes; break its Weavers']],[['Health','6,800 (scales with the zone)'],['Spokes','6 beams'],['Lanterns','8 shots']],'The Last Gate.',G3),
 sc_mind:U('sc_mind','Shattered Concord • Final boss','World Mind','A trapped city, ringed in chitin, holding the whole Concord\'s memory.',['The World Mind hangs over the Beacon Wound. While its pylons stand it mends itself. Spokes, rings and a great beam come from it, and drones answer it.','Break the pylons, then break the Mind.'],[['Role','Final boss'],['Tell','Violet beam, spokes and rings'],['Counter','Pylons first']],[['Health','9,000 (scales with the zone)'],['Mends','While pylons stand'],['Calls','Drones']],'The Beacon Wound, at the end of the Fractured Heart.',G3),
 sc_core:U('sc_core','Shattered Concord • Boss','The City\'s Heart','The synapse core that makes Unborn Avenue walk.',['Deep in the City That Walks, a synapse core rooted in masonry. Three pylons feed it; while they stand it heals.'],[['Role','Delve boss'],['Tell','Rings and a burst at its roots'],['Counter','Break the pylons first']],[['Health','6,400 (scales with the zone)'],['Calls','Palimpsest Stalkers']],'The City That Walks.',G3),
 sc_regent:U('sc_regent','Shattered Concord • Boss','Memory construct','A cracked statue of a king who never was crowned.',['The Unlived Regent rules the palace of what might have been. Its sceptre sweeps, verdicts ring around you, and the floor cracks toward you.'],[['Role','Delve boss'],['Tell','Gold rings; violet lines'],['Counter','Keep moving between the rings']],[['Health','7,000 (scales with the zone)'],['Calls','Reedpike guards']],'The Palace of the Unlived Crown.',G3),
 sc_hourb:U('sc_hourb','Shattered Concord • Boss','The Stationmaster','The oldest Hour-Eater, wearing the station clock as a crown.',['Beneath the shattered station clock, the Stationmaster stops time in rings and cuts with its scythes.'],[['Role','Delve boss'],['Tell','Cyan rings'],['Counter','Move through the rings']],[['Health','6,200 (scales with the zone)']],'The Hourless Station.',G3),
 sc_curator:U('sc_curator','Shattered Concord • Boss','The Drowned Curator','It keeps the memory of a monastery that drowned before it was built.',['A great Cradle of Voices before a suspended wall of water. It sings rings, pushes you back and calls the Leeches.'],[['Role','Delve boss'],['Tell','Violet rings; a ring at its body'],['Counter','Fight close between the waves']],[['Health','6,000 (scales with the zone)']],'The Drowned Tomorrow.',G3),
 sc_mourn:U('sc_mourn','Shattered Concord • The Manyfaced Council','First seat','She mourned the Concord before it fell, and has not stopped.',['The First Mourner wakes first. Tears fall in slowing rings, shards fan from her veil and a wave pushes you back.'],[['Role','Council'],['Tell','Cyan rings; a fan'],['Counter','Keep moving']],[['Health','3,200 (scales with the zone)']],'The Chorus Threshold in the Fractured Heart.',G3),
 sc_queen:U('sc_queen','Shattered Concord • The Manyfaced Council','Second seat','A bridge collapses in her gown, over and over.',['The Hollow Queen rises when the Mourner falls. Her beam slows, rings pin you, and Stalkers answer her.'],[['Role','Council'],['Tell','A long violet line; violet rings'],['Counter','Off the line; out of the rings']],[['Health','3,400 (scales with the zone)']],'The Chorus Threshold in the Fractured Heart.',G3),
 sc_wit:U('sc_wit','Shattered Concord • The Manyfaced Council','Third seat','He keeps the testimony of everyone who ever crossed the Concord.',['The Last Witness reads you your own memories: seeking pages, panes that slow and spokes of judgement. He steps out of reach.'],[['Role','Council'],['Tell','A gold ring; violet spokes'],['Counter','Between the spokes']],[['Health','3,200 (scales with the zone)']],'The Chorus Threshold in the Fractured Heart.',G3),
 sc_king:U('sc_king','Shattered Concord • The Manyfaced Council','Last seat','He was forgotten so completely that even the Concord forgot it had a king.',['The Forgotten King wakes last. He charges, cuts in wide arcs, rings the floor with verdicts and sends spokes in every direction. Wounded, he calls Bram\'s Afterimage.'],[['Role','Council'],['Tell','A wide line; gold rings; violet spokes'],['Counter','Keep him in front of you']],[['Health','4,200 (scales with the zone)']],'The Chorus Threshold in the Fractured Heart.',G3)});}

/* Library pictures come from two atlases (portraits, full art), cut into data URLs once loaded */
{const px='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';for(const k in SC_AT.port)if(LORE[k]){LORE[k].port=px;LORE[k].art=px;}
 const cut=(im,r)=>{const c=scSlice(im,r);try{return c.toDataURL('image/webp',.9);}catch(e){return px;}};
 Load.get('scat:port','assets/sp/sc_lib_port.webp',im=>{for(const k in SC_AT.port)if(LORE[k])LORE[k].port=cut(im,SC_AT.port[k]);},false);
 Load.get('scat:art','assets/sp/sc_lib_art.webp',im=>{for(const k in SC_AT.art)if(LORE[k])LORE[k].art=cut(im,SC_AT.art[k]);},false);}

/* ---------- the world: Concord stone, the void where other zones have mountains, codex cores, memory fractures ---------- */
/* ---------- ground: the twelve Concord materials, blended with irregular interlocking edges ----------
   Each material's mask is its weight field plus the material's own height (stone faces high, joints low), cut sharp:
   as a material thins out its joints open first, so ash fills the joints and single stones break away at the edge.
   Over that: rubble chips along every boundary, roots that cross several materials, glowing fractures that run on
   across them. All textures share one world-aligned scale, so stone sizes match on both sides of a join. */
const SCG={N:['ash','stone','scree','glass','avenue','flag','mosaic','scar','ashstone','stoneglass','roots','heart'],h:{},
 L:['stone','flag','mosaic','scree','roots','avenue','scar','glass','heart'],ROCK:{stone:1,flag:1,mosaic:1,avenue:1,scar:1,heart:1},
 w(x,y,o){const s=WRLD.seed,d=Math.hypot(x,y),b0=1-smooth(2300,3600,d),b2=smooth(4600,5900,d),b1=Math.max(0,1-b0-b2),f=(a,k)=>fbm(x/a+k*1.7,y/a+k*3.1,s+k*97);
  o[0]=smooth(.45,.58,f(820,1))*(b0+b1*.7);o[1]=smooth(.5,.62,f(700,2))*(b0*.4+b1);o[2]=smooth(.62,.72,f(900,3))*(b1+b2*.3);o[3]=smooth(.57,.68,f(600,4))*(.45+b2*.5);
  o[4]=smooth(.58,.7,f(760,5))*(b0+b1*.5);o[5]=Math.max(clamp(biomeW(x,y)[4]*1.6,0,1),smooth(.63,.71,f(520,9))*(b0*.5+b1))*(1-b2*.6);o[6]=smooth(.52,.64,f(650,6))*(b1*.5+b2);o[7]=smooth(.5,.62,f(800,7))*b2;o[8]=Math.min(1,smooth(.6,.7,f(700,8))*b2+smooth(6000,7000,d)*.7);
  // one material leads at each spot: the others fade out under it, so the leader's edge meets ash and rubble, not a soup of textures
  let m1=0,m2=0;for(let k=0;k<9;k++){const v=k===5?o[k]*1.4:o[k];if(v>m1){m2=m1;m1=v;}else if(v>m2)m2=v;}
  for(let k=0;k<9;k++){const v=k===5?o[k]*1.4:o[k],other=v>=m1?m2:m1,t=clamp((v-other+.18)/.36,0,1);o[k]*=t*t*(3-2*t);}
  o.b=[b0,b1,b2];return o;},
 pat(x,n,ox,oy){const p=x.createPattern(SC.img[n],'repeat');try{p.setTransform(new DOMMatrix([1,0,0,1,-(((ox%384)+384)%384),-(((oy%256)+256)%256)]));}catch(e){}return p;},
 build(x,cx,cy){const ox=cx*CH,oy=cy*CH,M=16,SZ=CH+M*2,N=34,cl=SZ/N,L=this.L,W=L.map(()=>new Float32Array((N+1)*(N+1))),mx=L.map(()=>0),o=[];
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){this.w(ox-M+i*cl,oy-M+j*cl,o);for(let k=0;k<L.length;k++){W[k][j*(N+1)+i]=o[k];if(o[k]>mx[k])mx[k]=o[k];}}
  x.fillStyle=this.pat(x,'ash',ox,oy);x.fillRect(0,0,CH,CH);
  const R=SZ/2,mc=document.createElement('canvas');mc.width=mc.height=R;const mq=mc.getContext('2d'),id=mq.createImageData(R,R),D=id.data,tc=document.createElement('canvas');tc.width=tc.height=SZ;const tq=tc.getContext('2d'),bx=(ox-M)>>1,by=(oy-M)>>1;
  const D32=new Uint32Array(D.buffer),ON=0xffffffff,CPX=R/N;
  for(let k=0;k<L.length;k++){if(mx[k]<.2)continue;const n=L[k],H=this.h[n],Wk=W[k],rock=this.ROCK[n],hk=rock?.8:.6;let c0=N,c1=-1,r0=N,r1=-1;
   // per grid cell: skip empty cells, fill solid ones, threshold only along edges; keep the bounding box of what is drawn
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*(N+1)+i,a0=Wk[q],a1=Wk[q+1],a2=Wk[q+N+1],a3=Wk[q+N+2],lo=Math.min(a0,a1,a2,a3),hi=Math.max(a0,a1,a2,a3),x0=i*CPX,y0=j*CPX;
    if(hi<.12||lo>.94){const v=hi<.12?0:ON;for(let py=y0;py<y0+CPX;py++){const r=py*R;for(let px=x0;px<x0+CPX;px++)D32[r+px]=v;}if(v){if(i<c0)c0=i;if(i>c1)c1=i;if(j<r0)r0=j;if(j>r1)r1=j;}continue;}
    if(i<c0)c0=i;if(i>c1)c1=i;if(j<r0)r0=j;if(j>r1)r1=j;
    for(let py=y0;py<y0+CPX;py++){const fy=(py-y0)/CPX,wl=a0+(a2-a0)*fy,wr=a1+(a3-a1)*fy,hy=(((by+py)%128)+128)%128*192,r=py*R;
     for(let px=x0;px<x0+CPX;px++){const w=wl+(wr-wl)*(px-x0)/CPX,h=H[hy+(((bx+px)%192)+192)%192]/255,v=w*1.25+(h-.5)*hk-.55;D32[r+px]=v<=0?0:v>=.17?ON:(((v*1500)&255)<<24)|0xffffff;}}}
   if(c1<0)continue;const K=SZ/N,X0=Math.max(0,c0*K-8),Y0=Math.max(0,r0*K-8),BW=Math.min(SZ,(c1+1)*K+8)-X0,BH=Math.min(SZ,(r1+1)*K+8)-Y0,k2=R/SZ;
   mq.putImageData(id,0,0);tq.globalCompositeOperation='source-over';tq.clearRect(X0,Y0,BW,BH);tq.drawImage(mc,X0*k2,Y0*k2,BW*k2,BH*k2,X0,Y0,BW,BH);tq.globalCompositeOperation='source-in';
   // contact shadow under the raised stone edge, then the material (the margin keeps both continuous across chunk edges)
   if(rock){tq.fillStyle='rgba(8,4,12,.55)';tq.fillRect(X0,Y0,BW,BH);x.drawImage(tc,X0,Y0,BW,BH,X0-M+1,Y0-M+3,BW,BH);}
   tq.fillStyle=this.pat(tq,n,ox-M,oy-M);tq.fillRect(X0,Y0,BW,BH);x.drawImage(tc,X0,Y0,BW,BH,X0-M,Y0-M,BW,BH);}
  this.rubble(x,ox,oy);this.roots(x,ox,oy);this.cracks(x,ox,oy);
  SC.voidLayer(x,cx,cy);},
 /* chips of stone and glass scattered along every boundary (and a few in the open ash) */
 rubble(x,ox,oy){const C=44,s=WRLD.seed+511,o=[];
  for(let gx=Math.floor((ox-30)/C);gx<=Math.floor((ox+CH+30)/C);gx++)for(let gy=Math.floor((oy-30)/C);gy<=Math.floor((oy+CH+30)/C);gy++){
   const u=hash2(gx,gy,s);if(u>.85)continue;const wx=(gx+hash2(gx,gy,s+1))*C,wy=(gy+hash2(gx,gy,s+2))*C;this.w(wx,wy,o);
   let e=0,best=0;for(let k=0;k<this.L.length;k++){const t=1-Math.abs(o[k]-.42)*3.2;if(t>e){e=t;best=k;}}
   if(u>.85*Math.max(.1,e))continue;const n=hash2(gx,gy,s+3)<.18+o.b[2]*.4?'scree':this.L[best],X=wx-ox,Y=wy-oy,r=(5+hash2(gx,gy,s+4)*11)*(.6+e*.5),a0=hash2(gx,gy,s+5)*TAU,m=5+Math.floor(hash2(gx,gy,s+6)*3);
   x.beginPath();for(let i=0;i<m;i++){const a=a0+i/m*TAU,rr=r*(.6+hash2(gx*7+i,gy,s+7)*.5);i?x.lineTo(X+Math.cos(a)*rr,Y+Math.sin(a)*rr*.7):x.moveTo(X+Math.cos(a)*rr,Y+Math.sin(a)*rr*.7);}x.closePath();
   x.save();x.translate(1.5,2.5);x.fillStyle='rgba(6,3,10,.55)';x.fill();x.restore();x.fillStyle=this.pat(x,n,ox,oy);x.fill();x.strokeStyle='rgba(255,240,225,.18)';x.lineWidth=1;x.stroke();}},
 /* roots: from root-held ground out across whatever lies next to it */
 roots(x,ox,oy){const C=300,s=WRLD.seed+733,o=[];x.save();x.lineCap='round';x.lineJoin='round';
  for(let gx=Math.floor((ox-420)/C);gx<=Math.floor((ox+CH+420)/C);gx++)for(let gy=Math.floor((oy-420)/C);gy<=Math.floor((oy+CH+420)/C);gy++){
   const wx=(gx+hash2(gx,gy,s))*C,wy=(gy+hash2(gx,gy,s+1))*C;this.w(wx,wy,o);if(hash2(gx,gy,s+2)>o[4]*1.4+o.b[0]*.25)continue;
   const nb=1+Math.floor(hash2(gx,gy,s+3)*3);
   for(let b=0;b<nb;b++){let X=wx-ox,Y=wy-oy,a=hash2(gx*3+b,gy,s+4)*TAU,len=220+hash2(gx,gy*3+b,s+5)*280,wd=10-b*2.2;const P=[[X,Y]];
    for(let t=0;t<len;t+=18){a+=(hash2(gx+t,gy+b,s+6)-.5)*.7;X+=Math.cos(a)*18;Y+=Math.sin(a)*12;P.push([X,Y]);}
    if(P.every(p=>p[0]<-20||p[1]<-20||p[0]>CH+20||p[1]>CH+20))continue;
    // two or three twisted strands per root, thick at the base, with rootlets
    const ns=wd>6?3:2;for(const [col,dw,dy] of [['rgba(6,3,10,.5)',1.5,3],['#1c1020',0,0],['#3e2448',-.5,-.8],['rgba(150,110,170,.55)',-.85,-1.4]]){x.strokeStyle=col;
     for(let k=0;k<ns;k++){const ph=k*2.1;x.lineWidth=Math.max(.7,(wd/ns*1.1+dw*(dw<0?wd/ns*.5:1))*(dw<-.6?.35:1));x.beginPath();
      for(let i=0;i<P.length;i++){const f=1-i/P.length,tw=Math.sin(i*.75+ph)*wd*.6*f,nx=i<P.length-1?P[i+1][0]-P[i][0]:1,ny=i<P.length-1?P[i+1][1]-P[i][1]:0,L=Math.hypot(nx,ny)||1,px=P[i][0]-ny/L*tw,py=P[i][1]+nx/L*tw+dy;i?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();}}
    x.strokeStyle='#2a1832';for(let i=3;i<P.length-2;i+=3){if(hash2(gx+i,gy*5+b,s+8)>.5)continue;const a2=Math.atan2(P[i+1][1]-P[i][1],P[i+1][0]-P[i][0])+(hash2(i,gx,s+9)<.5?1:-1)*(.7+hash2(gy,i,s+10)*.6);x.lineWidth=1.4;x.beginPath();x.moveTo(P[i][0],P[i][1]);x.quadraticCurveTo(P[i][0]+Math.cos(a2)*18,P[i][1]+Math.sin(a2)*12,P[i][0]+Math.cos(a2+.4)*34,P[i][1]+Math.sin(a2+.4)*22);x.stroke();}}}
  x.restore();},
 /* glowing fractures: they start in the beacon-scarred ground and keep running through stone, glass and ash */
 cracks(x,ox,oy){const C=340,s=WRLD.seed+919,o=[];x.save();x.lineCap='round';x.lineJoin='round';
  for(let gx=Math.floor((ox-380)/C);gx<=Math.floor((ox+CH+380)/C);gx++)for(let gy=Math.floor((oy-380)/C);gy<=Math.floor((oy+CH+380)/C);gy++){
   const wx=(gx+hash2(gx,gy,s))*C,wy=(gy+hash2(gx,gy,s+1))*C;this.w(wx,wy,o);if(hash2(gx,gy,s+2)>o.b[1]*.28+o.b[2]*.8+o[6]*.6+o[8]*.6)continue;
   const gold=hash2(gx,gy,s+3)<.3*o.b[1]+.15,cy=hash2(gx,gy,s+4)<.5,core=gold?'rgba(255,214,140,.9)':cy?'rgba(184,244,255,.95)':'rgba(214,170,255,.95)',glow=gold?'rgba(255,190,90,.22)':cy?'rgba(120,230,255,.25)':'rgba(170,110,255,.25)';
   const segs=[];const walk=(X,Y,a,n,dep)=>{for(let i=0;i<n;i++){a+=(hash2(gx*13+i+dep*31,gy,s+5)-.5)*1.1;const nx=X+Math.cos(a)*(16+hash2(gx,gy+i,s+6)*14),ny=Y+Math.sin(a)*(10+hash2(gx+i,gy,s+7)*9);segs.push([X,Y,nx,ny,dep]);X=nx;Y=ny;if(dep<2&&hash2(gx+i,gy+dep,s+8)<.14)walk(X,Y,a+(hash2(i,gx,s+9)<.5?.9:-.9),Math.floor(n*.45),dep+1);}};
   const a0=hash2(gx,gy,s+10)*TAU;walk(wx-ox,wy-oy,a0,10+Math.floor(hash2(gx,gy,s+11)*8),0);walk(wx-ox,wy-oy,a0+Math.PI,6+Math.floor(hash2(gx,gy,s+12)*6),0);
   if(segs.every(q=>q[2]<-30||q[3]<-30||q[2]>CH+30||q[3]>CH+30))continue;
   const st=(col,w,op)=>{x.globalCompositeOperation=op;x.strokeStyle=col;for(const q of segs){x.lineWidth=w/(1+q[4]*.6);x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3]);x.stroke();}};
   st('rgba(8,4,14,.85)',3.4,'source-over');st(glow,9,'lighter');st(core,1.4,'lighter');}
  x.globalCompositeOperation='source-over';x.restore();},
 /* the void between islands, made once */
 voidTex(){const N=512,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d');q.fillStyle='#080414';q.fillRect(0,0,N,N);
  for(let i=0;i<40;i++){const X=hash2(i,1,5)*N,Y=hash2(i,2,5)*N,R=40+hash2(i,3,5)*140;for(const dx of [-N,0,N])for(const dy of [-N,0,N]){const g=q.createRadialGradient(X+dx,Y+dy,0,X+dx,Y+dy,R);g.addColorStop(0,i%3?'rgba(90,40,160,.22)':'rgba(40,80,160,.18)');g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(X+dx-R,Y+dy-R,R*2,R*2);}}
  for(let i=0;i<260;i++){q.fillStyle=i%7?'rgba(230,220,255,.8)':'rgba(180,240,255,1)';const z=hash2(i,4,5)<.9?1:2;q.fillRect(hash2(i,5,5)*N,hash2(i,6,5)*N,z,z);}
  c.complete=true;c.naturalWidth=N;c.naturalHeight=N;return c;}};


const SC={req:false,img:{},beams:[],fr:[],
 want(now){if(this.req)return;this.req=true;
  Load.get('scat:tex','assets/w/scg_atlas.jpg',im=>{SCG.N.forEach((n,i)=>{this.img[n]=scSlice(im,[(i%4)*384,Math.floor(i/4)*256,384,256]);});this.img.void=SCG.voidTex();this.img.paving=this.img.avenue;IMG['g:sc_paving']=this.img.avenue;IMG['g:sc_stone']=this.img.mosaic;IMG['g:sc_bone']=this.img.stone;WORLD_VER++;},now);
  Load.get('scat:h','assets/w/scg_height.webp',im=>{const c=scSlice(im,[0,0,im.naturalWidth,im.naturalHeight]),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;SCG.N.forEach((n,i)=>{const H=new Uint8Array(192*128),X=(i%4)*192,Y=Math.floor(i/4)*128;for(let y=0;y<128;y++)for(let x=0;x<192;x++)H[y*192+x]=d[((Y+y)*c.width+X+x)*4];SCG.h[n]=H;});WORLD_VER++;},now);
  const K={island:.9,bridge:.9,splitoak:.5,rootpocket:.5,pine:.5,townhouse:.95,lavaarc:.9,clockplaza:1.05,glassnode:.46,synapse:.5,ringseg:.95,stair:.9};
  Load.get('scat:rel','assets/sp/scr_atlas.webp',im=>{for(const n in SC_AT.rel){const c=scSlice(im,SC_AT.rel[n]);c.k=K[n]||.6;c.ax=.5;PROP['scr_'+n]=c;}WORLD_VER++;},now);
  Load.get('scat:pane','assets/sp/scm_atlas.webp',im=>{for(const n in SC_AT.pane)this.img[n.replace('pane','p').replace('era','e')]=scSlice(im,SC_AT.pane[n]);},now);
  if(WFRAMES.sc_unborn&&WFRAMES.sc_unborn.want&&!WFRAMES.sc_unborn.asked){WFRAMES.sc_unborn.asked=1;WFRAMES.sc_unborn.want(now);}},
 ok(){return SCG.N.every(n=>ok(this.img[n]))&&!!SCG.h.ash;},
 band(x,y){const d=Math.hypot(x,y);return d<3000?0:d<5300?1:2;},
 tex(n){return {meadow:'ash',forest:'roots',marsh:'scree',ruins:'stone',path:'avenue'}[n]||'ash';},
 patch(x,t,X,Y,R,al){return CF.patch.call(this,x,t,X,Y,R,al);},
 ground(x,cx,cy){SCG.build(x,cx,cy);},
 /* the void where other zones have mountains: a rim of scree, a beacon-scar lip with its glowing seams, the starry drop */
 voidLayer(x,cx,cy){const ox=cx*CH,oy=cy*CH,L=[],seen=new Set();
  for(let gx=Math.floor((ox-260)/MT_CELL);gx<=Math.floor((ox+CH+260)/MT_CELL);gx++)for(let gy=Math.floor((oy-260)/MT_CELL);gy<=Math.floor((oy+CH+260)/MT_CELL);gy++){const l=WRLD.mtG&&WRLD.mtG.get(gx*8192+gy);if(!l)continue;for(const m of l){if(seen.has(m))continue;seen.add(m);const X=m.x-ox,Y=m.y-oy;if(X<-m.r*2||Y<-m.r*2||X>CH+m.r*2||Y>CH+m.r*2)continue;L.push({X,Y,r:m.r,sd:m.sd||0});}}
  if(!L.length)return;
  const M=32,S=CH+M*2,cv=()=>{const c=document.createElement('canvas');c.width=c.height=S;return c;};
  const lay=(n,k,ry,al,jag)=>{const c=cv(),q=c.getContext('2d');q.fillStyle='#fff';
   for(const m of L){q.beginPath();const K=28;for(let i=0;i<=K;i++){const a=i/K*TAU,j=1+(jag?(hash2(Math.round(m.X+ox+i*13),Math.round(m.Y+oy),71)-.5)*jag:0);const px=M+m.X+Math.cos(a)*m.r*k*j,py=M+m.Y+Math.sin(a)*m.r*k*ry*j;i?q.lineTo(px,py):q.moveTo(px,py);}q.fill();}
   q.globalCompositeOperation='source-in';if(n==='void'){const p=q.createPattern(this.img.void,'repeat');try{p.setTransform(new DOMMatrix([1,0,0,1,-((((ox-M)%512)+512)%512),-((((oy-M)%512)+512)%512)]));}catch(e){}q.fillStyle=p;}else q.fillStyle=SCG.pat(q,n,ox-M,oy-M);q.fillRect(0,0,S,S);x.save();x.globalAlpha=al;x.drawImage(c,-M,-M);x.restore();return c;};
  lay('scree',1.42,.8,1,.22);lay('scar',1.2,.8,1,.16);const V=lay('void',1.0,.8,1,.1);
  // one glowing lip round the whole drop (not a ring per node), and depth toward its far side
  const rc=cv(),rq=rc.getContext('2d');rq.drawImage(V,0,0);rq.globalCompositeOperation='source-in';rq.fillStyle='rgba(190,140,255,1)';rq.fillRect(0,0,S,S);
  rq.globalCompositeOperation='destination-out';rq.drawImage(V,0,5);rq.drawImage(V,3,3);rq.drawImage(V,-3,3);
  x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.55;x.drawImage(rc,-M,-M);x.globalAlpha=.25;x.filter='blur(4px)';x.drawImage(rc,-M,-M);x.restore();
  const dc=cv(),dq=dc.getContext('2d');dq.drawImage(V,0,0);dq.globalCompositeOperation='source-in';dq.fillStyle='rgba(0,0,0,.3)';dq.fillRect(0,0,S,S);
  dq.globalCompositeOperation='destination-out';dq.drawImage(V,0,26);x.drawImage(dc,-M,-M);},
 lists:[[['scr_splitoak',1],['scr_pine',1.2],['scr_rootpocket',.5],['scr_glassnode',.3]],[['scr_glassnode',1],['scr_pine',.5],['scr_splitoak',.5]],[['scr_synapse',1],['scr_glassnode',.8],['scr_pine',.3]]],
 dens:[.12,.1,.1],
 /* landmarks: relic set pieces, the codex cores, the Beacon Wound's great core, and the memory fractures */
 landmarks(lms,r0){const free=(x,y,cl)=>!(Terrain.inMountain(x,y,300)||Math.hypot(x+240,y+170)<700||WRLD.entr.some(e=>Math.hypot(e.x-x,e.y-y)<560)||WRLD.camps.some(e=>Math.hypot(e.x-x,e.y-y)<640)||lms.some(l=>Math.hypot(l.x-x,l.y-y)<(cl||800)));
  const put=(o,dm,dx)=>{for(let k=0;k<120;k++){const a=r0()*TAU,d=dm+r0()*dx,x=Math.cos(a)*d,y=Math.sin(a)*d;if(!free(x,y))continue;lms.push(Object.assign({x,y,hw:1},o));return true;}return false;};
  for(const [n,sol] of [['townhouse',90],['clockplaza',0],['ringseg',70],['stair',50],['lavaarc',60],['townhouse',90]])put({k:'scr_'+n,sol},1100,4600);
  for(let i=0;i<5;i++)put({k:'core',core:1,s:1,sol:46},900+i*900,900);
  put({k:'core',core:1,s:2.3,sol:100,great:1},6200,1000)||put({k:'core',core:1,s:2.3,sol:100,great:1},5200,2000);
  this.fr=[];for(let i=0;i<9;i++){for(let k=0;k<80;k++){const a=r0()*TAU,d=1000+r0()*5600,x=Math.cos(a)*d,y=Math.sin(a)*d;if(!free(x,y,500)||this.fr.some(f=>Math.hypot(f.x-x,f.y-y)<900))continue;
   this.fr.push({x,y,r:150+r0()*60,img:i<4?'e'+i:'p'+((i*3)%8),rot:(r0()-.5)*.5,kind:['ash','rain','still'][i%3],sd:r0()*100,w:180+r0()*60});break;}}},
 /* codex core: a plinth, a floating core, glyph rings turning at different tilts, a spiral of shards and a beam of light */
 drawCore(c,lm){const x=lm.x,y=lm.y,S=lm.s||1,t=G.clk+(lm.x%97),cy=y-150*S-Math.sin(t*1.1)*6*S;
  shadow(c,x,y+4,90*S,22*S,.35);
  c.save();c.fillStyle='#14101e';c.beginPath();c.ellipse(x,y+10*S,74*S,26*S,0,0,TAU);c.fill();c.fillRect(x-74*S,y-14*S,148*S,24*S);c.fillStyle='#2a2238';c.beginPath();c.ellipse(x,y-14*S,74*S,26*S,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,214,140,.85)';c.lineWidth=2*S;c.beginPath();c.ellipse(x,y-14*S,74*S,26*S,0,0,TAU);c.stroke();c.strokeStyle='rgba(150,240,255,.6)';c.setLineDash([5*S,9*S]);c.lineDashOffset=-t*20;c.beginPath();c.ellipse(x,y-14*S,52*S,18*S,0,0,TAU);c.stroke();c.setLineDash([]);
  c.globalCompositeOperation='lighter';
  const sh=c.createLinearGradient(x,y-(lm.great?1400:620)*S,x,y);sh.addColorStop(0,'rgba(255,230,170,0)');sh.addColorStop(.7,'rgba(255,220,160,.16)');sh.addColorStop(1,'rgba(200,170,255,.28)');c.fillStyle=sh;c.fillRect(x-(lm.great?34:16)*S,y-(lm.great?1400:620)*S,(lm.great?68:32)*S,(lm.great?1400:620)*S);
  const D=glowDot('#ffcf80',70*S);c.globalAlpha=.55+.15*Math.sin(t*2);c.drawImage(D,x-D.width/2,cy-D.height/2);c.globalAlpha=1;
  for(let i=0;i<4;i++){const R=(48+i*24)*S,ry=R*(.26+.09*i),rot=.35*Math.sin(t*.3+i*1.7);c.strokeStyle=i===2?'rgba(150,240,255,.75)':'rgba(255,214,140,.8)';c.lineWidth=(i===0?3:2)*S;c.setLineDash([(6+i*2)*S,(8+i*3)*S]);c.lineDashOffset=t*(30-i*6)*(i%2?1:-1);c.beginPath();c.ellipse(x,cy,R,ry,rot,0,TAU);c.stroke();}
  c.setLineDash([]);
  for(let k=0;k<22;k++){const u=(k/22+t*.07)%1,ang=u*TAU*2.6+t*.6,r=(28+u*100)*S,px=x+Math.cos(ang)*r,py=cy+70*S-u*300*S+Math.sin(ang)*r*.3,z=(6-u*3)*S;c.globalAlpha=(1-u)*.9;c.fillStyle=k%3?'#ffe6b0':'#b8f4ff';c.beginPath();c.moveTo(px,py-z);c.lineTo(px+z*.6,py);c.lineTo(px,py+z);c.lineTo(px-z*.6,py);c.fill();}
  c.globalAlpha=1;c.fillStyle='#fff8e8';c.beginPath();c.arc(x,cy,12*S,0,TAU);c.fill();c.restore();
  if(lm.great&&G.p&&Math.hypot(G.p.x-x,G.p.y-y)<520&&!lm.seen){lm.seen=1;banner('The Beacon Wound — the heart of the Concord, shattered',3);}},
 /* memory fractures: a floating pane of another era over a pocket of stopped time */
 drawFr(c,f){const t=G.clk,im=this.img[f.img];c.save();
  c.strokeStyle='rgba(150,240,255,.35)';c.setLineDash([10,12]);c.lineDashOffset=-t*12;c.lineWidth=2;c.beginPath();c.ellipse(f.x,f.y,f.r,f.r*.55,0,0,TAU);c.stroke();c.setLineDash([]);
  // the stopped weather of the pocket
  for(let i=0;i<34;i++){const a=hash2(i,f.sd|0,7)*TAU,rr=Math.sqrt(hash2(i,f.sd|0,8))*f.r,px=f.x+Math.cos(a)*rr,py=f.y+Math.sin(a)*rr*.55-hash2(i,f.sd|0,9)*170;
   if(f.kind==='rain'){c.strokeStyle='rgba(180,220,255,.55)';c.lineWidth=1.5;c.beginPath();c.moveTo(px,py+Math.sin(t*.4+i)*.6);c.lineTo(px-2,py+12);c.stroke();}
   else if(f.kind==='ash'){c.fillStyle='rgba(220,210,230,.7)';c.fillRect(px+Math.sin(t*.2+i)*.8,py,3,2);}
   else{c.fillStyle='rgba(255,220,150,.75)';c.beginPath();c.arc(px,py,1.6,0,TAU);c.fill();}}
  const bob=Math.sin(t*.7+f.sd)*6,w=f.w*1.35,h=w*.62;c.translate(f.x,f.y-130+bob);c.rotate(f.rot+Math.sin(t*.25+f.sd)*.03);c.transform(1,0,-.18,1,0,0);
  c.globalCompositeOperation='lighter';c.globalAlpha=.25;const D=glowDot('#9a80ff',w*.7);c.drawImage(D,-D.width/2,-D.height/2);c.globalCompositeOperation='source-over';
  c.beginPath();c.moveTo(-w/2,-h/2);c.lineTo(w/2,-h/2+8);c.lineTo(w/2-6,h/2);c.lineTo(-w/2+10,h/2-6);c.closePath();c.save();c.clip();
  if(ok(im)){c.globalAlpha=.82;c.drawImage(im,-w/2,-h/2,w,h);}else{c.fillStyle='rgba(120,100,180,.5)';c.fillRect(-w/2,-h/2,w,h);}
  const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2),u=(t*.15+f.sd)%1;g.addColorStop(Math.max(0,u-.1),'rgba(255,255,255,0)');g.addColorStop(u,'rgba(255,255,255,.28)');g.addColorStop(Math.min(1,u+.1),'rgba(255,255,255,0)');c.globalAlpha=1;c.fillStyle=g;c.fillRect(-w/2,-h/2,w,h);c.restore();
  c.strokeStyle='rgba(190,250,255,.9)';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(140,220,255,.3)';c.lineWidth=6;c.stroke();c.restore();},
 /* per-frame: time pockets slow you; beams fade */
 tick(dt){for(const b of this.beams)b.t+=dt;this.beams=this.beams.filter(b=>b.t<.5);if(!G||!G.p||G.campZone!==4)return;
  if(G.zone==='world'){for(const f of this.fr){if(Math.hypot(G.p.x-f.x,(G.p.y-f.y)/.55)<f.r){G.p.slowT=Math.max(G.p.slowT||0,G.clk+.25);if(!f.seen){f.seen=1;banner('A memory fracture — time runs slow here',2);}}}}
  const D=G.zone==='dg'?G.dg:null;if(D&&D.pend){for(const p of D.pend){p.t=(p.t||0)+dt;const bx=p.x+Math.sin(p.t*p.sp+p.ph)*p.amp;p.bx=bx;if(Math.abs(G.p.x-bx)<46&&Math.abs(G.p.y-p.y)<40&&G.clk>(p.hit||0)){p.hit=G.clk+.8;hurtPlayer(14+G.campZone*5,{id:'sc_hourb'});Wilds.shove(bx,p.y,90);G.shake=Math.max(G.shake||0,.2);}}}
  if(D&&D.cq&&!G.fol){const Q=D.cq;if(Q.cur&&Q.cur.dead&&!Q.done){Q.k++;if(Q.k<Q.ord.length){const s=Q.seats[Q.k%Q.seats.length];Q.cur=makeEnemy(Q.ord[Q.k],s.x,s.y,{dg:true,room:Q.room,tier:D.tier,hsMul:Q.hs,dmgMul:Q.dm});G.enemies.push(Q.cur);D.boss=Q.cur;spark(s.x,s.y-60,SVIO,30,260);G.shake=Math.max(G.shake||0,.3);banner(Q.cur.def.name+' takes the seat!',3);}else{Q.done=1;if(D.mindB)D.boss=D.mindB;banner('The Manyfaced Council is silenced. The Beacon Wound opens.',4);}}}},
 /* while pylons stand, a boss mends */
 unitTick(e,b,dt){if(e.id==='sc_mind'||e.id==='sc_core'){const P=G.enemies.filter(q=>q.id==='sc_pylon'&&!q.dead&&q.room===e.room);e.pyl=P;if(P.length&&!e.dormant){e.hp=Math.min(e.maxhp,e.hp+e.maxhp*.008*P.length*dt);if(!b.pw){b.pw=1;banner('The pylons feed it — break them!',2.5);}}}
  if(e.id==='sc_syn'&&!e.dormant){b.hl=(b.hl||0)-dt;if(b.hl<=0){b.hl=2;for(const q of G.enemies)if(!q.dead&&q!==e&&q.def.wai==='sc'&&Math.hypot(q.x-e.x,q.y-e.y)<300)q.hp=Math.min(q.maxhp,q.hp+q.maxhp*.04);}}},
 move(e,b,tg,d,ux,uy,go,stay,sp0){const D=e.def,s=D.sty||'chase';if(s==='static')return stay;
  if(s==='range'){const [a,z]=D.rng||[200,380];if(Math.random()<.004)b.dir=-(b.dir||1);return d<a?{mx:-ux*.75,my:-uy*.75,sp:sp0}:d>z?go:{mx:-uy*.4*(b.dir||1),my:ux*.4*(b.dir||1),sp:sp0*.5};}
  if(s==='flank'&&d>e.r+40&&d<320){b.off=b.off||(Math.random()<.5?1:-1)*rand(.7,1.2);const ta=Math.atan2(-uy,-ux)+b.off,px=tg.x+Math.cos(ta)*Math.max(60,d*.55),py=tg.y+Math.sin(ta)*Math.max(60,d*.55)*.8,L=Math.hypot(px-e.x,py-e.y)||1;return {mx:(px-e.x)/L,my:(py-e.y)/L,sp:sp0*1.05};}
  if(d<e.r+30)return stay;e.fast=d>300;return {mx:ux,my:uy,sp:sp0*(e.fast?1.3:1)};},
 /* effects drawn with the telegraphs: beams, pylon tethers, pendulums */
 drawFx(c){const t=G.clk;c.save();c.globalCompositeOperation='lighter';
  for(const b of this.beams){const k=1-b.t/.5;c.strokeStyle=`rgba(190,150,255,${.7*k})`;c.lineWidth=b.w*.6*k;c.lineCap='round';c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x+Math.cos(b.a)*b.len,b.y+Math.sin(b.a)*b.len*.8);c.stroke();c.strokeStyle=`rgba(255,255,255,${.8*k})`;c.lineWidth=4*k;c.stroke();}
  for(const e of G.enemies)if(e.pyl&&!e.dead&&!e.dormant)for(const p of e.pyl){const w=3+Math.sin(t*8+p.x)*1.5;c.strokeStyle='rgba(180,140,255,.6)';c.lineWidth=w;c.beginPath();c.moveTo(p.x,p.y-110);c.quadraticCurveTo((p.x+e.x)/2,Math.min(p.y,e.y)-260,e.x,e.y-e.h*.5);c.stroke();}
  c.restore();
  const D=G.zone==='dg'?G.dg:null;if(D&&D.pend)for(const p of D.pend){const bx=p.bx||p.x,ang=Math.atan2(bx-p.x,p.len);c.save();c.strokeStyle='#5a4a3a';c.lineWidth=8;c.beginPath();c.moveTo(p.x,p.y-p.len);c.lineTo(bx,p.y-20);c.stroke();c.strokeStyle='#c9a85a';c.lineWidth=2;c.stroke();
   c.translate(bx,p.y-10);c.rotate(-ang);c.fillStyle='#8a8076';c.beginPath();c.moveTo(-70,-14);c.quadraticCurveTo(0,40,70,-14);c.quadraticCurveTo(0,14,-70,-14);c.fill();c.strokeStyle='#e8d8a8';c.lineWidth=3;c.beginPath();c.moveTo(-70,-14);c.quadraticCurveTo(0,40,70,-14);c.stroke();c.fillStyle='#c9a85a';c.beginPath();c.arc(0,-4,10,0,TAU);c.fill();c.restore();
   c.save();c.globalAlpha=.25;c.fillStyle='#000';c.beginPath();c.ellipse(bx,p.y+8,60,12,0,0,TAU);c.fill();c.restore();}},
 /* a memory pylon (delve objective): an obsidian shard pierced with violet light */
 drawPylon(c,e){const x=e.x,y=e.y,t=G.clk;shadow(c,x,y+2,34,10,.4);c.save();if(e.flash>0)c.filter='brightness(1.8)';
  c.fillStyle='#1a1424';c.beginPath();c.moveTo(x-26,y);c.lineTo(x-14,y-120);c.lineTo(x,y-160);c.lineTo(x+14,y-120);c.lineTo(x+26,y);c.closePath();c.fill();c.strokeStyle='rgba(255,214,140,.8)';c.lineWidth=2;c.stroke();
  c.globalCompositeOperation='lighter';c.fillStyle=`rgba(180,140,255,${.55+.2*Math.sin(t*4+x)})`;c.beginPath();c.moveTo(x-5,y-20);c.lineTo(x,y-140);c.lineTo(x+5,y-20);c.fill();const D=glowDot('#b88cff',40);c.drawImage(D,x-D.width/2,y-110-D.height/2);c.restore();
  const f=e.hp/e.maxhp;c.fillStyle='#000a';c.fillRect(x-30,y-178,60,6);c.fillStyle='#b88cff';c.fillRect(x-30,y-178,60*f,6);}};
for(const [n,r] of [['scr_splitoak',18],['scr_pine',12],['scr_rootpocket',16],['scr_glassnode',20],['scr_synapse',22]])SOLID[n]=r;
/* hooks into the world */
{const _z=zTex;zTex=function(n){if(WRLD&&WRLD.zone===4&&SC.ok()){const im=SC.img[SC.tex(n)];if(ok(im))return im;}return _z(n);};}
{const _b=buildChunk;buildChunk=function(cx,cy){if(WRLD.zone!==4||!SC.ok())return _b(cx,cy);const c=document.createElement('canvas');c.width=c.height=CH;const x=c.getContext('2d');SC.ground(x,cx,cy);return c;};}
{const _g=getChunk;getChunk=function(cx,cy,f){if(WRLD&&WRLD.zone===4){if(!SC.req)SC.want(true);if(!SC.ok())return null;}return _g(cx,cy,f);};}
{const _p=cellProp;cellProp=function(cx,cy){if(!WRLD||WRLD.zone!==4)return _p(cx,cy);const k=cx+','+cy;let v=propCache.get(k);if(v!==undefined)return v;v=null;const s=WRLD.seed,x=(cx+.15+hash2(cx,cy,s+2)*.7)*PCELL,y=(cy+.15+hash2(cx,cy,s+3)*.7)*PCELL,bd=SC.band(x,y);
  if(hash2(cx,cy,s+4)<SC.dens[bd]&&!inClearing(x,y)&&!Terrain.inMountain(x,y,90)&&biomeW(x,y)[4]<.3){const pk=f1Pick(SC.lists[bd],hash2(cx,cy,s+5));v={x,y,n:pk[0],sc:.8+hash2(cx,cy,s+6)*.3,fl:hash2(cx,cy,s+7)<.5};}
  propCache.set(k,v);if(propCache.size>6000)propCache=new Map();return v;};}
{const _s=Terrain.sprites.bind(Terrain);Terrain.sprites=function(list,c,inV){const W=WRLD;if(!W||W.zone!==4||G.zone!=='world')return _s(list,c,inV);const cam=G.cam,vw=W_()/Z,vh=H/Z;
  if(W.mts)for(let gx=Math.floor((cam.x-300)/MT_CELL);gx<=Math.floor((cam.x+vw+300)/MT_CELL);gx++)for(let gy=Math.floor((cam.y-300)/MT_CELL);gy<=Math.floor((cam.y+vh+400)/MT_CELL);gy++){const l=W.mtG.get(gx*8192+gy);if(!l)continue;
   for(const m of l){if(Math.floor(m.x/MT_CELL)!==gx||Math.floor(m.y/MT_CELL)!==gy||!inV(m.x,m.y,m.r*2.4))continue;
    // islands adrift in the void, rocks and motes drifting
    list.push({x:m.x,y:m.y-600,low:true,d:()=>{const t=G.clk;c.save();for(let i=0;i<3;i++){const a=m.sd*3+i*2.1,px=m.x+Math.cos(a)*m.r*.5,py=m.y+Math.sin(a)*m.r*.35+Math.sin(t*.8+i+m.sd)*5,z=8+((m.sd*7+i*5)%10);c.fillStyle='#1c1628';c.beginPath();c.moveTo(px-z,py);c.lineTo(px-z*.4,py-z*.7);c.lineTo(px+z*.6,py-z*.5);c.lineTo(px+z,py+z*.3);c.lineTo(px,py+z*1.2);c.closePath();c.fill();c.strokeStyle='rgba(180,140,255,.55)';c.lineWidth=1.5;c.stroke();}
     c.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const u=(t*.05+i/5+m.sd)%1;c.globalAlpha=Math.sin(u*Math.PI)*.8;c.fillStyle=i%2?'#b8f4ff':'#d0b0ff';c.fillRect(m.x+Math.cos(m.sd+i*1.3)*m.r*.7,m.y+m.r*.3-u*m.r*1.1,2,2);}c.restore();
     if(hash2(Math.round(m.x),Math.round(m.y),77)<.16&&PROP.scr_island){const im=PROP.scr_island,sc=m.r/230,w=im.width*sc,h=im.height*sc;c.drawImage(im,m.x-w/2,m.y-h*.7+Math.sin(G.clk*.6+m.sd)*8,w,h);}}});}}
  for(const f of SC.fr)if(inV(f.x,f.y,f.r+260))list.push({x:f.x,y:f.y,big:1,d:()=>SC.drawFr(c,f)});};}
{const _r=Terrain.radar.bind(Terrain);Terrain.radar=function(c,x0,y0,sc){const W=WRLD;if(!W||W.zone!==4||!W.mtSeg)return _r(c,x0,y0,sc);c.save();c.strokeStyle='rgba(170,120,255,.95)';c.lineCap='round';for(const [R,a0,a1] of W.mtSeg){c.lineWidth=3;c.beginPath();c.arc(x0,y0,R*sc,a0,a1);c.stroke();}c.restore();};}
{const _l=HW.drawLm.bind(HW);HW.drawLm=function(c,lm){if(lm.core)return SC.drawCore(c,lm);return _l(c,lm);};}
{const _c=Terrain.collide.bind(Terrain);Terrain.collide=function(o,rad,ai,dt,noProps){const h=_c(o,rad,ai,dt,noProps);if(WRLD&&WRLD.zone===4&&G&&G.zone==='world'&&WRLD.lms){for(const l of WRLD.lms){if(!l.sol||Math.abs(o.x-l.x)>l.sol+80||Math.abs(o.y-l.y)>l.sol+60)continue;const r=l.sol+(rad||12)*.6,dx=o.x-l.x,dy=(o.y-l.y)*1.6,dd=Math.hypot(dx,dy);if(dd<r&&dd>.01){o.x=l.x+dx/dd*r;o.y=l.y+dy/dd*r/1.6;}}}return h;};}
{const _t=Wilds.tick.bind(Wilds);Wilds.tick=function(dt){_t(dt);try{SC.tick(dt);}catch(err){}};}
{const _d=Wilds.drawTele.bind(Wilds);Wilds.drawTele=function(c){_d(c);if(G&&G.campZone===4)SC.drawFx(c);};}
{const _s=BCamps.drawStruct.bind(BCamps);BCamps.drawStruct=function(c,e){if(e.id==='sc_pylon'&&!this.gOf(e))return SC.drawPylon(c,e);return _s(c,e);};}
/* resource nodes: charred pine, memory glass, a hovering water pocket, memory shards */
{const _d=drawNode;drawNode=function(c,q){if(!WRLD||WRLD.zone!==4)return _d(c,q);const f=q.amt/q.max,n={timber:'scr_pine',iron:'scr_glassnode',food:'scr_rootpocket',lore:'scr_glassnode'}[q.kind]||'scr_glassnode';let im=PROP[n];if(!im)return _d(c,q);
  if(q.kind==='lore')im=greyed(im,'hue-rotate(60deg) saturate(1.3)');if(f<=.15)im=greyed(im,'grayscale(.85) brightness(.7)');const k=n==='scr_pine'?.32:n==='scr_rootpocket'?.34:.36,w=im.width*k*PS*1.25,h=im.height*k*PS*1.25;shadow(c,q.x,q.y+4,w*.42,h*.1,.28);c.drawImage(im,q.x-w/2,q.y-h*.82,w,h);
  if(G.cmd||q.risk){c.save();c.font='bold 11px Georgia,serif';c.textAlign='center';c.fillStyle=q.risk?'#ffb090':'#f0e4c0';c.lineWidth=3;c.strokeStyle='#000a';const t=`${RES[q.kind].icon} ${Math.ceil(q.amt)}${q.risk?' ⚠':''}`;c.strokeText(t,q.x,q.y+38);c.fillText(t,q.x,q.y+38);c.restore();}};}
try{if(ensureCamp().zone===4)SC.want(false);}catch(e){}

/* ---------- camps: six breach strongholds, built from the relic sheet (painting px at 1.3x) ---------- */
BCZ[4]={mi:[19,20,21,22],ma:[23,24]};
{const J={"19":{"w":760,"h":470,"g":[],"yard":[380,330],"occ":[[220,86,539,240,234],[478,96,742,240,234],[13,116,287,260,254],[0,242,171,370,364],[543,314,757,420,414]],"solid":[[260,224,33],[340,224,33],[419,224,33],[499,224,33],[522,226,37],[610,226,37],[698,226,37],[59,246,38],[150,246,38],[241,246,38],[20,357,42],[120,357,42],[596,409,45],[704,409,45]],"spots":[[545,330],[519,366],[449,390],[357,395],[272,380],[222,349],[222,311],[272,280],[357,265],[449,270],[519,294]]},"20":{"w":780,"h":470,"g":[{"x":0,"y":319,"w":280,"h":101,"base":420,"arch":[[140,349]],"nm":"Beacon ring post"}],"yard":[390,335],"occ":[[176,47,603,225,219],[515,155,780,290,284],[6,187,234,300,294],[606,327,780,420,414]],"solid":[[219,206,36],[304,206,36],[390,206,36],[475,206,36],[560,206,36],[560,277,38],[650,277,38],[739,277,38],[44,288,32],[120,288,32],[196,288,32],[653,410,39],[747,410,39]],"spots":[[560,335],[533,370],[461,394],[366,399],[278,384],[226,353],[226,317],[278,286],[366,271],[461,276],[533,300]]},"21":{"w":780,"h":470,"g":[{"x":539,"y":335,"w":201,"h":100,"base":435,"arch":[[640,365]],"nm":"Resonating vault"}],"yard":[390,330],"occ":[[317,83,622,230,224],[8,118,291,260,254],[576,207,780,320,314],[0,317,184,410,404]],"solid":[[368,215,43],[470,215,43],[571,215,43],[55,246,40],[150,246,40],[244,246,40],[614,308,32],[690,308,32],[766,308,32],[43,400,39],[137,400,39]],"spots":[[560,330],[533,366],[461,390],[366,395],[278,380],[226,349],[226,311],[278,280],[366,265],[461,270],[533,294]]},"22":{"w":760,"h":470,"g":[{"x":487,"y":309,"w":226,"h":111,"base":420,"arch":[[600,342]],"nm":"Synapse growth"},{"x":111,"y":323,"w":197,"h":97,"base":420,"arch":[[210,352]],"nm":"Synapse growth"}],"yard":[380,335],"occ":[[241,79,518,230,224],[3,116,277,260,254],[533,135,746,270,264],[3,334,177,420,414]],"solid":[[287,215,39],[380,215,39],[472,215,39],[49,246,38],[140,246,38],[231,246,38],[586,257,45],[693,257,45],[46,411,37],[134,411,37]],"spots":[[545,335],[519,370],[449,394],[357,399],[272,384],[222,353],[222,317],[272,286],[357,271],[449,276],[519,300]]},"23":{"w":820,"h":490,"g":[{"x":547,"y":349,"w":226,"h":111,"base":460,"arch":[[660,382]],"nm":"Brood growth"},{"x":71,"y":363,"w":197,"h":97,"base":460,"arch":[[170,392]],"nm":"Brood growth"}],"yard":[410,350],"occ":[[271,76,548,210,204],[0,74,443,250,244],[407,113,793,255,249],[0,286,186,390,384],[650,276,820,390,384]],"solid":[[317,196,39],[410,196,39],[502,196,39],[6,232,41],[103,232,41],[200,232,41],[297,232,41],[394,232,41],[455,238,41],[552,238,41],[648,238,41],[745,238,41],[27,380,45],[133,380,45],[695,379,38],[784,379,38]],"spots":[[592,350],[563,387],[485,413],[384,418],[291,402],[236,369],[236,331],[291,298],[384,282],[485,287],[563,313]]},"24":{"w":820,"h":490,"g":[{"x":613,"y":344,"w":214,"h":106,"base":450,"arch":[[720,375]],"nm":"Chorus pane"},{"x":169,"y":370,"w":161,"h":80,"base":450,"arch":[[250,394]],"nm":"Chorus pane"}],"yard":[410,345],"occ":[[588,133,820,260,254],[0,135,297,270,264],[183,81,637,290,284],[0,327,184,420,414]],"solid":[[632,247,37],[720,247,37],[807,247,37],[-30,256,39],[63,256,39],[157,256,39],[250,256,39],[228,270,38],[319,270,38],[410,270,38],[501,270,38],[592,270,38],[43,410,39],[137,410,39]],"spots":[[592,345],[563,382],[485,408],[384,413],[291,397],[236,364],[236,326],[291,293],[384,277],[485,282],[563,308]]}},V={
 19:{name:'Collision Nest',boss:'sc_matri',mobs:['sc_reed','sc_reed','sc_gloom','sc_gloom','sc_drone']},
 20:{name:'Harvester Dock',boss:'sc_harv',mobs:['sc_drone','sc_drone','sc_drone','sc_thorn','sc_reed']},
 21:{name:'Screaming Archive',boss:'sc_scream',mobs:['sc_weav','sc_weav','sc_stalk','sc_thorn','sc_drone']},
 22:{name:'Synapse Garden',boss:'sc_syn',mobs:['sc_drone','sc_drone','sc_leech','sc_leech','sc_ash']},
 23:{name:'Titan Cradle',boss:'sc_brood',esc:['sc_colo','sc_bell'],mobs:['sc_drone','sc_drone','sc_drone','sc_maw','sc_maw','sc_reed','sc_reed','sc_thorn','sc_thorn','sc_ash']},
 24:{name:'Chorus Threshold',boss:'sc_mouth',esc:['sc_proc','sc_cradle'],mobs:['sc_reed','sc_reed','sc_stalk','sc_stalk','sc_weav','sc_weav','sc_thorn','sc_thorn','sc_bram','sc_ash']}};
 const S=1.3;for(const k in V){const j=J[k],A=V[k],P=p=>[Math.round(p[0]*S),Math.round(p[1]*S)];BCG[k]={w:j.w,h:j.h,g:j.g};
  A.yard=P(j.yard);A.lead=P([j.yard[0],j.yard[1]-10]);A.spots=j.spots.map(P);A.occ=j.occ.map(o=>[o[0]*S,o[1]*S,o[2]*S,o[3]*S,o[4]*S]);A.solid=j.solid.map(s=>[s[0]*S,s[1]*S,s[2]*S]);
  A.tower='sc_pylon';A.archF='sc_thorn';A.archS=[19,20,21];A.elites=['sc_bram','sc_colo','sc_hour','sc_widow'];A.lt='a Concord elite';BCAMP[k]=A;}}

/* ---------- delves ---------- */
const SCD=(id,o)=>{DUNGEONS[id]=Object.assign({bf:1,floor:'sc_paving',wall:'#0e0a16',torch:'#b89cff',props:[],nobanner:1,void:1,amb:.62,glowE:1},o);};
SCD('sc_heart',{name:'The Fractured Heart',tpl:'heart',mobs:['sc_drone','sc_reed','sc_harv'],elite:'sc_scream',boss:'sc_mind',torch:'#c8a0ff',
 desc:'The Sealed Gateway of the Concord: ten chambers over the breach. The Collision Gate, the Echo Muster, the Harvest Gallery, the Screaming Archive, the Synapse Well, the Lost Garden, the Brood Cradle, the Witness Walk, the Chorus Threshold where the Manyfaced Council waits, and the Beacon Wound around the World Mind.'});
SCD('sc_palace',{name:'Palace of the Unlived Crown',tpl:'palace',floor:'sc_stone',mobs:['sc_reed','sc_weav','sc_stalk'],elite:'sc_colo',boss:'sc_regent',torch:'#ffd890',
 desc:'A three-era memory palace of what was, what burned and what might be: twelve chambers, and the Unlived Regent on its throne.'});
SCD('sc_city',{name:'The City That Walks',tpl:'city',mobs:['sc_reed','sc_stalk','sc_maw'],elite:'sc_proc',boss:'sc_core',torch:'#d0a0ff',
 desc:'A delve on legs. Unborn Avenue carries a living street on its back: eight chambers down to the City\'s Heart. Catch it as it walks.'});
SCD('sc_drowned',{name:'The Drowned Tomorrow',tpl:'drowned',floor:'sc_bone',mobs:['sc_gloom','sc_leech','sc_weav'],elite:'sc_scream',boss:'sc_curator',torch:'#8ff0ff',void:0,
 desc:'An archive monastery under suspended water: seven chambers down to the Drowned Curator.'});
SCD('sc_station',{name:'The Hourless Station',tpl:'station',mobs:['sc_reed','sc_hour','sc_stalk'],elite:'sc_hour',boss:'sc_hourb',torch:'#ffd890',
 desc:'A waystation where a moment repeats: five chambers, a pendulum blade across the crossing, and the Stationmaster under the broken clock.'});
SCD('sc_platform',{name:'Hourless Platform',tpl:'platform',mobs:['sc_reed','sc_drone'],elite:'sc_hour',boss:'sc_hour',torch:'#ffd890',
 desc:'Three chambers of a broken waystation, held by an Hour-Eater.'});
{const _a=BDelve.assign.bind(BDelve);BDelve.ZK[4]={maj:['sc_palace','sc_city','sc_drowned','sc_station'],sm:'sc_platform'};
 BDelve.assign=function(w){_a(w);if((w.zone||0)!==4)return;for(const e of w.entr){if(e.adv){e.type='sc_heart';e.N=BDT.heart.rooms.length;e.boss='sc_mind';}
  if(e.type==='sc_city'){const r=mulberry(e.seed^0x77);let R=460;for(;R>0;R-=60){let okp=true;for(let i=0;i<24;i++){const a=i/24*TAU,x=e.x+Math.cos(a)*R,y=e.y+Math.sin(a)*R*.7;if(w.camps.some(c=>Math.hypot(c.x-x,c.y-y)<520)||w.entr.some(o=>o!==e&&Math.hypot(o.x-x,o.y-y)<420)){okp=false;break;}}if(okp)break;}
   e.walk={hx:e.x,hy:e.y,R:Math.max(0,R),sp:18,ph:r()*TAU};}}};}
/* the City That Walks: Unborn Avenue paces a slow loop; its entrance goes with it */
const SCW={pos(e){const W=e.walk,t=Date.now()/1000;if(!W.R)return {x:W.hx,y:W.hy,vx:Math.sin(t)*.01,vy:0};const a=W.ph+t*W.sp/W.R;return {x:W.hx+Math.cos(a)*W.R,y:W.hy+Math.sin(a)*W.R*.7,vx:-Math.sin(a),vy:Math.cos(a)*.7};},
 tick(){if(!WRLD||WRLD.zone!==4)return;for(const e of WRLD.entr)if(e.walk){const W=e.walk;if(!W.chk&&Terrain.inMountain){W.chk=1;while(W.R>0){let bad=false;for(let i=0;i<24;i++){const a=i/24*TAU;if(Terrain.inMountain(W.hx+Math.cos(a)*W.R,W.hy+Math.sin(a)*W.R*.7,170)){bad=true;break;}}if(!bad)break;W.R-=60;}W.R=Math.max(0,W.R);}const p=this.pos(e);e.x=p.x;e.y=p.y;e.wvx=p.vx;}},
 draw(c,en){const F=WFRAMES.sc_unborn;if(!F||!Frames.ready(F))return false;const W=en.walk,mv=!!W.R,i=mv?F.walk[Math.floor(G.clk*4)%6]:F.idle,im=IMG[F.img[i]],m=F.m[i],eh=300,S=eh/F.body,w=m[0]*S,h=m[1]*S;
  shadow(c,en.x,en.y+4,w*.42,26,.45);c.save();c.globalAlpha=en.cleared?.6:1;c.translate(en.x,en.y);if((en.wvx||0)<0)c.scale(-1,1);drawFB(c,F.img[i],im,-m[2]*S,-h,w,h,{g:en.cleared?null:'rgba(200,150,255,.5)',gb:18});c.restore();
  if(mv&&Math.random()<.2)spark(en.x+rand(-w*.35,w*.35),en.y+rand(-4,6),'rgba(150,130,170,.5)',1,40);
  const k=.5+.5*Math.sin(G.clk*3);c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25+.2*k;const D=glowDot('#c8a0ff',60);c.drawImage(D,en.x-D.width/2,en.y-h*.45-D.height/2);c.restore();return true;}};
{const _t=Wilds.tick.bind(Wilds);Wilds.tick=function(dt){_t(dt);SCW.tick();};}
{const _d=drawEntrance;drawEntrance=function(c,en){if(en.walk&&SCW.draw(c,en))return;return _d(c,en);};}
/* rooms: 'wt' is the void (or water in the Drowned Tomorrow), 'br' stone bridges; pr: [prop,fx,fy,scale,flip,solidW,solidH]
   ext: pyl (memory pylons), council (the Manyfaced Council's seats), pend (pendulum blade) */
Object.assign(BDT,{
 heart:{cn:[[0,1],[1,2],[2,3],[3,4],[4,5],[4,6],[6,7],[7,8],[8,9]],rooms:[
  {n:'01 · Collision Gate',x:0,y:3600,w:800,h:520,aw:1,m:[['sc_reed',.6,.35],['sc_reed',.7,.65]],pr:[['scr_splitoak',.18,.3,.8,0,40,24],['scr_rootpocket',.8,.22,.7,1,30,20],['p_pillar',.35,.15,.9,0,40,24]]},
  {n:'02 · Echo Muster',x:1100,y:3560,w:900,h:600,m:[['sc_reed',.3,.4],['sc_reed',.5,.6],['sc_bram',.7,.45],['sc_thorn',.8,.25]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.85,.2,.9,0,40,24],['p_pillar',.15,.8,.9,0,40,24],['p_pillar',.85,.8,.9,0,40,24]]},
  {n:'03 · Harvest Gallery',x:2300,y:3560,w:900,h:600,m:[['sc_harv',.5,.45],['sc_drone',.25,.7],['sc_drone',.75,.7]],ch:[[.85,.2,1]],pr:[['scr_glassnode',.15,.25,.7,0,50,22],['scr_glassnode',.85,.75,.65,1,50,22]]},
  {n:'04 · Screaming Archive',x:2300,y:2600,w:900,h:640,m:[['sc_scream',.5,.4],['sc_weav',.25,.65],['sc_weav',.75,.65]],pr:[['scr_stair',.2,.22,.6,0,60,24],['scr_glassnode',.8,.22,.6,1,50,22]]},
  {n:'05 · Synapse Well',x:1100,y:2500,w:1000,h:760,m:[['sc_syn',.5,.4],['sc_drone',.25,.65],['sc_drone',.75,.65],['sc_leech',.5,.8]],wt:[[0,0,.14,.35],[.86,0,1,.35]],pr:[['scr_synapse',.2,.75,.6,0,50,24],['scr_synapse',.8,.75,.6,1,50,24]]},
  {n:'06 · Lost Garden',x:-200,y:2500,w:900,h:700,m:[['sc_cradle',.5,.45]],ch:[[.5,.25,2],[.25,.7,1],[.75,.7,1]],pr:[['scr_splitoak',.18,.3,.75,0,40,24],['scr_splitoak',.82,.3,.75,1,40,24],['scr_rootpocket',.5,.82,.7,0,30,20]]},
  {n:'07 · Brood Cradle',x:1000,y:1300,w:1200,h:860,m:[['sc_brood',.5,.42],['sc_drone',.2,.7],['sc_drone',.8,.7],['sc_matri',.3,.3]],wt:[[0,0,.1,.3],[.9,0,1,.3]],ch:[[.5,.15,2]],pr:[['scr_synapse',.15,.75,.7,0,50,24],['scr_synapse',.85,.75,.7,1,50,24]]},
  {n:'08 · Witness Walk',x:2500,y:1300,w:900,h:700,m:[['sc_proc',.5,.45],['sc_stalk',.25,.7],['sc_stalk',.75,.3]],pr:[['scr_glassnode',.15,.3,.6,0,50,22],['scr_glassnode',.85,.3,.6,1,50,22],['scr_glassnode',.5,.85,.55,0,50,22]]},
  {n:'09 · Chorus Threshold',x:2500,y:200,w:1000,h:760,council:[[.2,.3],[.4,.22],[.6,.22],[.8,.3]],ch:[[.5,.85,2]],dc:[['dais',.5,.28,.7,.18]],pr:[['p_pillar',.1,.2,.9,0,40,24],['p_pillar',.9,.2,.9,0,40,24],['p_pillar',.1,.75,.9,0,40,24],['p_pillar',.9,.75,.9,0,40,24]]},
  {n:'10 · Beacon Wound',x:900,y:-200,w:1300,h:1000,boss:['sc_mind',.5,.36,.62],pyl:[[.18,.3],[.82,.3],[.5,.8]],wt:[[0,0,.12,.25],[.88,0,1,.25],[0,.8,.1,1],[.9,.8,1,1]],ch:[[.5,.12,2]]}]},
 palace:{cn:[[0,1],[1,2],[1,3],[1,9],[9,5],[9,6],[9,10],[10,4],[10,7],[7,8],[10,11]],rooms:[
  {n:'01 · Severed Gate',x:1500,y:4300,w:800,h:480,aw:1,m:[['sc_reed',.3,.35],['sc_reed',.7,.35]],pr:[['p_pillar',.12,.2,.9,0,40,24],['p_pillar',.88,.2,.9,0,40,24]]},
  {n:'02 · Threefold Atrium',x:1300,y:3300,w:1200,h:700,m:[['sc_reed',.3,.5],['sc_weav',.7,.3],['sc_stalk',.5,.75],['sc_thorn',.2,.3]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.85,.2,.9,0,40,24],['p_pillar',.15,.8,.9,0,40,24],['p_pillar',.85,.8,.9,0,40,24]]},
  {n:'03 · Spring Gallery',x:-100,y:3300,w:900,h:700,m:[['sc_cradle',.5,.45],['sc_ash',.3,.7]],ch:[[.2,.3,1]],pr:[['scr_splitoak',.2,.3,.75,0,40,24],['scr_splitoak',.8,.3,.75,1,40,24],['scr_rootpocket',.5,.82,.65,0,30,20]]},
  {n:'04 · Cinder Ballroom',x:3000,y:3300,w:900,h:700,m:[['sc_bell',.5,.45],['sc_maw',.3,.7],['sc_maw',.7,.7]],pr:[['scr_lavaarc',.5,.15,.6,0],['p_pillar',.12,.5,.9,0,40,24],['p_pillar',.88,.5,.9,0,40,24]]},
  {n:'05 · Silent Observatory',x:-100,y:1100,w:900,h:680,m:[['sc_widow',.5,.45],['sc_drone',.3,.7],['sc_drone',.7,.7]],ch:[[.8,.25,1]],pr:[['scr_ringseg',.5,.2,.55,0,70,24]]},
  {n:'06 · Oath Armoury',x:-100,y:2200,w:900,h:680,m:[['sc_bram',.5,.4],['sc_reed',.25,.65],['sc_reed',.5,.7],['sc_reed',.75,.65]],pr:[['bx_rack',.15,.2,1],['bx_rack',.85,.2,1,1],['bx_rack',.15,.8,1],['bx_rack',.85,.8,1,1]]},
  {n:'07 · Ash Treasury',x:3000,y:2200,w:900,h:680,m:[['sc_colo',.5,.45]],ch:[[.25,.25,2],[.75,.25,2]],pr:[['cfp_crucible',.15,.75,.9,0,90,34],['cfp_crucible',.85,.75,.9,1,90,34]]},
  {n:'08 · Mirror Archive',x:3000,y:1100,w:900,h:680,m:[['sc_weav',.5,.4],['sc_weav',.3,.65],['sc_stalk',.7,.65]],pr:[['scr_glassnode',.15,.3,.6,0,50,22],['scr_glassnode',.85,.3,.6,1,50,22],['scr_glassnode',.5,.85,.55,0,50,22]]},
  {n:'09 · Crownless Chapel',x:4300,y:1100,w:700,h:600,m:[],ch:[[.5,.3,2],[.3,.7,1]],pr:[['p_pillar',.15,.25,.9,0,40,24],['p_pillar',.85,.25,.9,0,40,24],['scr_rootpocket',.5,.78,.55,0,30,20]]},
  {n:'10 · Convergence Court',x:1300,y:2150,w:1200,h:780,m:[['sc_hour',.5,.4],['sc_reed',.25,.6],['sc_gloom',.75,.6],['sc_maw',.35,.8],['sc_drone',.65,.8]],pr:[['scr_clockplaza',.5,.48,.55,0],['p_pillar',.1,.2,.9,0,40,24],['p_pillar',.9,.2,.9,0,40,24]]},
  {n:'11 · Empty Audience',x:1400,y:1050,w:1000,h:700,m:[['sc_proc',.5,.45]],dc:[['dais',.5,.22,.7,.16]],pr:[['p_pillar',.12,.25,.9,0,40,24],['p_pillar',.88,.25,.9,0,40,24],['p_pillar',.12,.75,.9,0,40,24],['p_pillar',.88,.75,.9,0,40,24]]},
  {n:'12 · The Unlived Regent',x:1100,y:-300,w:1600,h:1000,boss:['sc_regent',.5,.4,.62],ch:[[.5,.12,2]],wt:[[0,.75,.1,1],[.9,.75,1,1]],dc:[['dais',.5,.36,.32,.2]],pr:[['p_pillar',.18,.25,.9,0,40,24],['p_pillar',.82,.25,.9,0,40,24],['p_pillar',.18,.7,.9,0,40,24],['p_pillar',.82,.7,.9,0,40,24]]}]},
 city:{cn:[[0,1],[1,2],[1,3],[3,4],[4,5],[5,6],[6,7]],rooms:[
  {n:'01 · Rib Gate',x:0,y:2400,w:700,h:500,aw:1,m:[['sc_reed',.65,.35],['sc_reed',.7,.65]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.15,.8,.9,0,40,24]]},
  {n:'02 · Street of Footsteps',x:1000,y:2300,w:1200,h:600,m:[['sc_reed',.3,.4],['sc_reed',.5,.6],['sc_reed',.7,.4],['sc_thorn',.85,.25]],pr:[['scr_townhouse',.25,.12,.45,0],['scr_townhouse',.75,.12,.45,1]]},
  {n:'03 · Tenant Archive',x:1000,y:3200,w:700,h:520,m:[['sc_stalk',.5,.5]],ch:[[.5,.3,2],[.2,.7,1]],pr:[['bx_bench',.25,.25,1],['bx_bench',.75,.25,1,1]]},
  {n:'04 · Market of Masks',x:2500,y:2200,w:1000,h:800,m:[['sc_stalk',.3,.4],['sc_stalk',.7,.4],['sc_stalk',.5,.7],['sc_weav',.2,.75]],pr:[['bx_bench',.25,.2,1],['bx_bench',.75,.2,1,1],['bx_sacks',.2,.55,1],['bx_sacks',.8,.55,1,1],['bx_bench',.5,.85,.9]]},
  {n:'05 · Loadbearing Heart',x:2500,y:1100,w:1000,h:760,m:[['sc_syn',.5,.4],['sc_drone',.25,.7],['sc_drone',.75,.7]],pr:[['p_pillar',.12,.25,1,0,40,24],['p_pillar',.88,.25,1,0,40,24],['p_pillar',.12,.75,1,0,40,24],['p_pillar',.88,.75,1,0,40,24]]},
  {n:'06 · Rooftop Approach',x:1000,y:1100,w:1100,h:700,m:[['sc_maw',.3,.4],['sc_maw',.6,.5],['sc_maw',.75,.3],['sc_thorn',.2,.75]],wt:[[0,0,1,.12]],pr:[['scr_stair',.8,.8,.5,1,60,24]]},
  {n:'07 · Procession Hall',x:1000,y:0,w:1100,h:760,m:[['sc_proc',.5,.4],['sc_stalk',.3,.7],['sc_stalk',.7,.7]],dc:[['rug',.5,.5,.2,.7]],pr:[['p_pillar',.15,.25,.9,0,40,24],['p_pillar',.85,.25,.9,0,40,24],['p_pillar',.15,.75,.9,0,40,24],['p_pillar',.85,.75,.9,0,40,24]]},
  {n:'08 · The City\'s Heart',x:2400,y:-200,w:1300,h:1000,boss:['sc_core',.5,.36,.62],pyl:[[.2,.3],[.8,.3],[.5,.78]],ch:[[.9,.15,2]],wt:[[0,0,.1,.22],[.9,0,1,.22]]}]},
 drowned:{cn:[[0,1],[1,2],[2,4],[2,3],[3,5],[5,6]],rooms:[
  {n:'01 · Dry Vestibule',x:0,y:2600,w:700,h:500,aw:1,m:[['sc_gloom',.6,.35],['sc_leech',.7,.65]],pr:[['p_pillar',.15,.2,.9,0,40,24],['p_pillar',.15,.8,.9,0,40,24]]},
  {n:'02 · Hanging Reservoir',x:1000,y:2400,w:1100,h:800,m:[['sc_gloom',.2,.3],['sc_gloom',.8,.3],['sc_gloom',.2,.8],['sc_widow',.8,.8]],wt:[[.34,.32,.66,.68]],pr:[['scr_rootpocket',.5,.36,.7,0]]},
  {n:'03 · Reversed Stacks',x:1000,y:1300,w:1000,h:700,m:[['sc_weav',.5,.4],['sc_weav',.3,.65],['sc_weav',.7,.65]],pr:[['bx_rack',.15,.2,1],['bx_rack',.35,.18,1,1],['bx_rack',.65,.18,1],['bx_rack',.85,.2,1,1]]},
  {n:'04 · Leech Cistern',x:2400,y:1300,w:1000,h:700,m:[['sc_leech',.3,.3],['sc_leech',.6,.3],['sc_leech',.45,.75]],wt:[[.08,.52,.92,.86]],br:[[.46,.52,.56,.86]]},
  {n:'05 · Unwritten Vault',x:-300,y:1300,w:900,h:620,m:[['sc_crab',.5,.5]],ch:[[.3,.25,2],[.7,.25,2]],pr:[['bx_rack',.12,.6,1],['bx_rack',.88,.6,1,1]]},
  {n:'06 · Choir of Rain',x:2400,y:200,w:1000,h:760,m:[['sc_scream',.5,.4],['sc_drone',.3,.7],['sc_drone',.7,.7]],pr:[['scr_glassnode',.15,.3,.55,0,50,22],['scr_glassnode',.85,.3,.55,1,50,22]]},
  {n:'07 · The Drowned Curator',x:900,y:-100,w:1300,h:1000,boss:['sc_curator',.5,.38,.62],ch:[[.15,.85,2]],wt:[[0,0,1,.12],[0,.12,.08,.5],[.92,.12,1,.5]]}]},
 station:{cn:[[0,1],[1,2],[1,3],[3,4]],rooms:[
  {n:'01 · Arrival Court',x:0,y:1800,w:800,h:560,aw:1,m:[['sc_reed',.6,.3],['sc_reed',.7,.7],['sc_reed',.85,.5]],pr:[['scr_stair',.15,.3,.55,0,60,24],['p_pillar',.4,.15,.9,0,40,24]]},
  {n:'02 · Repeating Concourse',x:1100,y:1700,w:1200,h:700,m:[['sc_hour',.5,.45],['sc_reed',.25,.7],['sc_reed',.75,.3]],pr:[['bx_bench',.2,.2,1],['bx_bench',.8,.2,1,1],['bx_bench',.2,.8,1],['bx_bench',.8,.8,1,1],['p_crate',.5,.85,.9]]},
  {n:'03 · Lost Luggage',x:1100,y:2700,w:800,h:560,m:[['sc_stalk',.5,.5]],ch:[[.25,.3,2],[.75,.3,2],[.5,.75,1]],pr:[['p_crate',.15,.7,.9],['p_crate',.85,.7,.9],['p_barrel',.2,.25,.8]]},
  {n:'04 · Pendulum Crossing',x:2600,y:1650,w:1300,h:800,m:[['sc_reed',.2,.5],['sc_reed',.8,.5],['sc_thorn',.5,.25]],wt:[[0,0,.4,.16],[.6,0,1,.16],[0,.84,.4,1],[.6,.84,1,1]],pend:[[.5,.55,520,300,1.1]]},
  {n:'05 · The Stationmaster',x:2700,y:400,w:1200,h:900,boss:['sc_hourb',.5,.42,.62],ch:[[.15,.15,2]],dc:[['dais',.5,.3,.36,.2]],pr:[['scr_clockplaza',.5,.12,.55,0],['p_pillar',.1,.5,.9,0,40,24],['p_pillar',.9,.5,.9,0,40,24]]}]},
 platform:{rooms:[
  {n:'Arrival Platform',x:0,y:0,w:640,h:480,aw:1,m:[['sc_reed',.7,.4],['sc_reed',.75,.65]],pr:[['p_pillar',.2,.2,.9,0,40,24]]},
  {n:'Repeating Concourse',x:880,y:-60,w:900,h:600,m:[['sc_drone',.3,.4],['sc_drone',.6,.6],['sc_thorn',.8,.35]],pr:[['bx_bench',.25,.2,1],['bx_bench',.75,.8,1,1]]},
  {n:'Clock Gate',x:2020,y:-140,w:900,h:700,boss:['sc_hour',.5,.45,2.4],ch:[[.8,.2,2]],wt:[[0,0,.12,.25],[.88,0,1,.25]],pr:[['scr_clockplaza',.5,.12,.45,0]]}]}});
/* extras after the floor plan is populated: pylons, the Council's seats, the pendulum, and a harder Sealed Gateway */
{const _p=BDelve.populate.bind(BDelve);BDelve.populate=function(D,noMobs){_p(D,noMobs);const T=BDT[D.def.tpl];if(!T||!['heart','palace','city','drowned','station','platform'].includes(D.def.tpl))return;
  D.rooms.forEach((rm,i)=>{const q=T.rooms[i],P=(fx,fy)=>({x:rm.x+rm.w*fx,y:rm.y+rm.h*fy});
   if(q.pend){D.pend=q.pend.map(([fx,fy,len,amp,sp])=>{const p=P(fx,fy);return {x:p.x,y:p.y,len,amp,sp,ph:0};});}
   if(noMobs)return;
   for(const [fx,fy] of q.pyl||[]){const p=P(fx,fy);G.enemies.push(makeEnemy('sc_pylon',p.x,p.y,{dg:true,room:i,dormant:true,wake:1,tier:D.tier,hsMul:1.2}));}
   if(q.council){const seats=q.council.map(([fx,fy])=>P(fx,fy)),ord=['sc_mourn','sc_queen','sc_wit','sc_king'];const hs=1.1*(D.entr.adv?1.4:1),dm=1.2*(D.entr.adv?1.3:1);const e=makeEnemy(ord[0],seats[0].x,seats[0].y,{dg:true,room:i,dormant:true,wake:1,tier:D.tier,hsMul:hs,dmgMul:dm});G.enemies.push(e);D.cq={room:i,ord,k:0,cur:e,seats,hs,dm};D.mindB=D.boss;D.boss=e;}});
  if(D.entr.adv){for(const e of G.enemies)if(e.dg&&!e.dead&&!e.def.struct){e.maxhp*=1.45;e.hp=e.maxhp;e.dmg*=1.3;}}};}
/* void instead of water in the Concord delves: a starry drop with a violet rim, Concord paving bridges */
{const _w=BDelve.water.bind(BDelve);BDelve.water=function(c,D){if(!D.def.void)return _w(c,D);const im=SC.img.void,bs=SC.img.paving,t=G.clk;if(!SC.req)SC.want(true);
  for(const w of D.wat){if(!this.vis(w))continue;const ww=w.x1-w.x0,hh=w.y1-w.y0;
   if(ok(im)){c.save();c.fillStyle=c.createPattern(im,'repeat');c.translate(t*3%512,t*1.5%512);c.fillRect(w.x0-t*3%512,w.y0-t*1.5%512,ww,hh);c.restore();}else{c.fillStyle='#0a0618';c.fillRect(w.x0,w.y0,ww,hh);}
   const g=c.createLinearGradient(w.x0,w.y0,w.x0,w.y1);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(40,10,80,.25)');c.fillStyle=g;c.fillRect(w.x0,w.y0,ww,hh);
   c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(180,130,255,${.4+.15*Math.sin(t*2+w.x0)})`;c.lineWidth=4;c.strokeRect(w.x0+2,w.y0+2,ww-4,hh-4);c.strokeStyle='rgba(150,240,255,.3)';c.lineWidth=1.5;c.strokeRect(w.x0+7,w.y0+7,ww-14,hh-14);c.restore();}
  for(const b of D.brg){if(!this.vis(b))continue;const bw=b.x1-b.x0,bh=b.y1-b.y0;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(b.x0+4,b.y0+8,bw,bh);
   if(ok(bs)){c.fillStyle=c.createPattern(bs,'repeat');c.fillRect(b.x0,b.y0,bw,bh);}else{c.fillStyle='#4a4656';c.fillRect(b.x0,b.y0,bw,bh);}c.strokeStyle='rgba(255,214,140,.6)';c.lineWidth=2;c.strokeRect(b.x0,b.y0,bw,bh);}};}
/* entrances: the Beacon ring for the Fractured Heart, the three-era townhouse for the Palace, the broken stair for the Drowned Tomorrow, the clock plaza for the stations */
{const _e=BDelve.entrSpr.bind(BDelve);BDelve.entrSpr=t=>t==='sc_heart'?PROP.scr_ringseg||null:t==='sc_palace'?PROP.scr_townhouse||null:t==='sc_drowned'?PROP.scr_stair||null:t==='sc_station'||t==='sc_platform'?PROP.scr_clockplaza||null:_e(t);}
{const _dd=delveDesc;delveDesc=(type,w)=>(w||WRLD)&&(w||WRLD).zone===4&&DUNGEONS[type]&&DUNGEONS[type].bf?DUNGEONS[type].desc:_dd(type,w);}
/* Concord delve floors: an inlaid memory ring in every chamber, cyan seams, hive veins at the walls, motes drifting up */
{const _g=BDelve.ground.bind(BDelve);BDelve.ground=function(c){_g(c);const D=G.dg;if(!D||!D.def.void&&D.def.tpl!=='drowned')return;if(!['heart','palace','city','drowned','station','platform'].includes(D.def.tpl))return;const cam=G.cam,vw=W/Z,vh=H/Z,t=G.clk;
  D.rooms.forEach((rm,i)=>{if(rm.x>cam.x+vw||rm.x+rm.w<cam.x||rm.y>cam.y+vh||rm.y+rm.h<cam.y)return;const cx=rm.x+rm.w/2,cy=rm.y+rm.h*.55,R=Math.min(rm.w,rm.h*1.6)*.32;c.save();
   c.strokeStyle='rgba(255,214,140,.38)';c.lineWidth=3;c.beginPath();c.ellipse(cx,cy,R,R*.55,0,0,TAU);c.stroke();c.lineWidth=2;c.setLineDash([10,16]);c.lineDashOffset=t*(i%2?14:-14);c.beginPath();c.ellipse(cx,cy,R*.72,R*.4,0,0,TAU);c.stroke();c.setLineDash([]);
   for(let k=0;k<12;k++){const a=k/12*TAU;c.beginPath();c.moveTo(cx+Math.cos(a)*R*.72,cy+Math.sin(a)*R*.4);c.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R*.55);c.stroke();}
   c.strokeStyle='rgba(150,235,250,.35)';c.lineWidth=2;for(let k=0;k<6;k++){let x=rm.x+hash2(i,k,11)*rm.w,y=rm.y+90+hash2(i,k,12)*(rm.h-120),a=hash2(i,k,13)*TAU;c.beginPath();c.moveTo(x,y);for(let s=0;s<5;s++){a+=(hash2(i,k*7+s,14)-.5)*1.4;x+=Math.cos(a)*22;y+=Math.sin(a)*14;c.lineTo(x,y);}c.stroke();}
   c.strokeStyle='rgba(120,50,170,.55)';c.lineWidth=4;for(let k=0;k<4;k++){const side=k%2,x0=side?rm.x+rm.w-6:rm.x+6;let x=x0,y=rm.y+120+hash2(i,k,15)*(rm.h-160),a=side?Math.PI:0;c.beginPath();c.moveTo(x,y);for(let s=0;s<7;s++){a+=(hash2(i,k*9+s,16)-.5)*.9;x+=Math.cos(a)*18;y+=Math.sin(a)*12;c.lineTo(x,y);}c.stroke();}
   c.globalCompositeOperation='lighter';for(let k=0;k<10;k++){const u=(t*.06+hash2(i,k,17))%1;c.globalAlpha=Math.sin(u*Math.PI)*.7;c.fillStyle=k%2?'#ffe0a0':'#b8f4ff';c.fillRect(rm.x+hash2(i,k,18)*rm.w,rm.y+rm.h-u*rm.h,2,2);}c.restore();});};}
