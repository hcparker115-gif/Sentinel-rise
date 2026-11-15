/* ============================ helpers ============================ */
const $=s=>document.querySelector(s);
const rand=(a,b)=>a+Math.random()*(b-a), ri=(a,b)=>Math.floor(rand(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function mmss(t){t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function wpick(list){let tot=0;for(const o of list)tot+=o.w;let r=Math.random()*tot;for(const o of list){r-=o.w;if(r<=0)return o;}return list[list.length-1];}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash2(ix,iy,s){let h=Math.imul(ix|0,374761393)^Math.imul(iy|0,668265263)^Math.imul(s|0,2246822519);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}
function vnoise(x,y,s){const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=hash2(ix,iy,s),b=hash2(ix+1,iy,s),c=hash2(ix,iy+1,s),d=hash2(ix+1,iy+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,y,s){return vnoise(x,y,s)*.58+vnoise(x*2.07,y*2.07,s+7)*.29+vnoise(x*4.3,y*4.3,s+13)*.13;}
const rpick=(r,a)=>a[Math.floor(r()*a.length)];

/* ============================ save ============================ */
const SAVE_KEY='hollowroot_v1';
let memSave=null;
const FREE_HEROES=['knight','druid','paladin','gem'];
function newSeed(){return (Math.random()*1e9|0)+1;}
function defaultSave(){return {gold:40,hero:'knight',unlocked:FREE_HEROES.slice(),seed:newSeed(),stash:[],equipped:{weapon:null,offhand:null,helm:null,armor:null,legs:null,boots:null,charm:null,ring:null,relic:null},forge:{vit:0,might:0,swift:0,greed:0,scholar:0,satchel:0,magnet:0,fort:0,prec:0,wisdom:0,intel:0,squadsz:0,squadgear:0,leader:0,engineer:0,logistics:0},stats:{runs:0,extracts:0,deaths:0,kills:0,best:0,dungeons:0},nextId:1};}
function loadSave(){let s=null;try{s=localStorage.getItem(SAVE_KEY);}catch(e){}if(!s)s=memSave;if(s){try{const o=JSON.parse(s);const d=defaultSave();const r=Object.assign(d,o,{forge:Object.assign(d.forge,o.forge||{}),equipped:Object.assign(d.equipped,o.equipped||{}),stats:Object.assign(d.stats,o.stats||{})});if(!Array.isArray(r.unlocked))r.unlocked=FREE_HEROES.slice();return r;}catch(e){}}return defaultSave();}
function writeSave(){const s=JSON.stringify(save);memSave=s;try{localStorage.setItem(SAVE_KEY,s);}catch(e){}}
let save=loadSave();

const WS=.5,WR=.62,PS=.74; // world scale: sprites half size, hit radii and props shrink with them
/* ============================ assets ============================ */
const IMG={};
function loadImg(key,src,cb){const im=new Image();im.onload=()=>{im.ok=true;if(cb)cb(im);if(im.decode)im.decode().catch(()=>{});};im.onerror=()=>{im.ok=false;};im.src=src;IMG[key]=im;return im;}
const ok=im=>im&&im.complete&&im.naturalWidth>0;
/* Loading: the hub comes up first. World art waits in a queue that streams in behind it (a few files at a time),
   and art only some runs need (other heroes, squad units, old single sprites) loads the first time it is drawn.
   Load.get(key,src,cb,now) asks for one file; now=true jumps the queue. */
const Load={q:[],busy:0,seen:new Set(),go:false,done:false,MAX:6,
 get(key,src,cb,now){if(this.seen.has(key))return IMG[key];this.seen.add(key);if(now||this.done){const im=loadImg(key,src,cb);return im;}this.q.push([key,src,cb]);if(this.go)this.pump();return undefined;},
 pump(){while(this.go&&this.busy<this.MAX&&this.q.length){const [k,s,cb]=this.q.shift();this.busy++;const im=loadImg(k,s,cb),fin=()=>{this.busy--;if(!this.q.length&&!this.busy&&!this.done){this.done=true;WORLD_VER++;}this.pump();};im.addEventListener('load',fin,{once:true});im.addEventListener('error',fin,{once:true});}},
 start(){if(this.go)return;this.go=true;if(!this.q.length){this.done=true;return;}this.pump();},
 now(){this.MAX=12;this.start();}};
addEventListener('load',()=>setTimeout(()=>Load.start(),60));
/* single-image sprites load when first drawn (callers already wait for ok()) */
const spr=n=>IMG['s:'+n]||(SP[n]?Load.get('s:'+n,'assets/sp/'+n+'.webp',null,true):undefined);
const BIOMES=['meadow','forest','marsh','ruins'];
const TEXN=['meadow','forest','marsh','ruins','dungeon','path'];
const TEX={};
TEXN.forEach(n=>Load.get('g:'+n,'assets/w/g_'+n+'.jpg',()=>{WORLD_VER++;}));
/* Beaconward Fields painted ground (seamless, built from the zone reference tiles) */
const F2T=['mud','slate','moss','water'];F2T.forEach(n=>Load.get('f2g:'+n,'assets/w/f2g_'+n+'.jpg',()=>{WORLD_VER++;}));
const F1T=['meadow','forest','dirt','moss','leaf'];F1T.forEach(n=>Load.get('f1g:'+n,'assets/w/f1g_'+n+'.jpg',()=>{WORLD_VER++;}));
let WORLD_VER=0;
/* graded props: colour-graded once on load so they sit in the same warm dark palette as the ground */
/* props nothing draws any more (old Hollowroot kit, old oaks, entrance sprites, fallback patches) are left out: see the asset audit doc */
const PROPN=['p_dead','p_rock2','p_rock3','p_mossrock','p_boulder','p_bush','p_fern','p_mush1','p_mush2','p_stump','p_log','p_pillar','p_pillar_b','p_barrel','p_crate','p_grave','p_bones','p_crystal','p_crystal2','p_brazier','p_banner','p_web','m_00','m_01','m_02','m_03','m_04','m_05','m_06','m_07','m_08','m_09','f1_birch','f1_pine','f1_apple','f1_bush','f1_fern','f1_tuft','f1_flowers','f1_rock','f1_log','f1_stump','f1_roots'];
const PROP={};
PROPN.forEach(n=>Load.get('w:'+n,'assets/w/'+n+'.webp',im=>{
 const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');x.drawImage(im,0,0);
 if(!/^(h_|m_|g2_|f1_)/.test(n)){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(70,50,32,.16)';x.fillRect(0,0,c.width,c.height);}
 PROP[n]=c;}));

/* ============================ data ============================ */
const HEROES={
 knight:{name:'Aldric',title:'Bastion Knight',rig:'aldric',v:{f:'knight_front',s:'knight_side',b:'knight_back'},sf:-1,glow:'#7fa6ff',hp:140,speed:160,armor:3,weapon:'blade',
  passive:'Shield Wall — takes 10% less damage.',blurb:'A tower-and-wings crusader. Sweeps foes aside with his blade.',trait:S=>{S.taken*=.9;}},
 druid:{rig:'sylra',name:'Sylra',title:'Thornwarden',v:{f:'druid_front',s:'druid_side',b:'druid_back'},sf:-1,glow:'#9be07a',hp:92,speed:178,armor:0,weapon:'thorn',
  passive:'Verdant Soul — regenerates 0.6 HP per second.',blurb:'A moonlit druid. Her thorns seek out the living.',trait:S=>{S.regen+=.6;}},
 paladin:{rig:'solenne',name:'Solenne',title:'Sunblade',v:{f:'paladin_front',s:'paladin_side',b:'paladin_back'},sf:1,glow:'#ffd878',hp:112,speed:170,armor:2,weapon:'sun',
  passive:'Radiant Mind — gains 12% more experience.',blurb:'A sun-sworn elf whose blade casts crescents of light.',trait:S=>{S.xp+=.12;}},
 gem:{rig:'corvin',name:'Corvin',title:'Gemguard Battlemage',v:{f:'gem_front',s:'gem_side',b:'gem_back'},sf:1,glow:'#69c4ff',hp:104,speed:165,armor:1,weapon:'shard',
  passive:'Gem-Sight — pickup range +35%.',blurb:'Armored arcanist drawing power from the crystal on his chest.',trait:S=>{S.magnet+=.35;}},
 orc:{rig:'gorrak',name:'Gorrak',title:'Orc Warchief',v:{f:'orc_front',s:'orc_side',b:'orc_back'},sf:-1,glow:'#a6d65a',hp:170,speed:150,armor:2,weapon:'axe',cost:300,
  passive:'Bloodlust — +12% damage.',blurb:'A scarred warchief who hurls his war-axes and catches them on the return.',trait:S=>{S.dmg+=.12;}},
 troll:{rig:'brakka',name:'Brakka',title:'Hill Troll',v:{f:'troll_front',s:'troll_side',b:'troll_back'},sf:-1,glow:'#9ab0d8',hp:210,speed:138,armor:1,weapon:'slam',cost:450,
  passive:'Regeneration — recovers 1.2 HP per second.',blurb:'Slow, enormous and very hard to put down. Shatters the ground around her.',trait:S=>{S.regen+=1.2;}},
 r_knight:{name:'Caelen',title:'Emberguard Knight',one:'r_knight',glow:'#ff9a5a',hp:130,speed:160,armor:3,weapon:'lance',cost:150,
  passive:'Emberguard — +1.5 armor.',blurb:'A sun-crested elven knight. Drives a long, piercing thrust.',trait:S=>{S.armor+=1.5;}},
 r_archer:{name:'Ilyra',title:'Ember Archer',one:'r_archer',glow:'#ff8a6a',hp:92,speed:172,armor:0,weapon:'volley',cost:150,
  passive:'Fleet Shot — +6% speed, +6% attack speed.',blurb:'Looses fans of arrows at anything that moves.',trait:S=>{S.speed*=1.06;S.haste+=.06;}},
 r_rogue:{name:'Sera',title:'Cinder Blade',one:'r_rogue',glow:'#ff6a4a',hp:90,speed:184,armor:0,weapon:'knives',cost:180,
  passive:'Cinder Edge — +10% crit chance.',blurb:'Twin-bladed duelist. Throws knives in rapid streams.',trait:S=>{S.crit+=.10;}},
 r_mage:{name:'Vaelor',title:'Pyre Magus',one:'r_mage',glow:'#ffb04a',hp:88,speed:160,armor:0,weapon:'meteor',cost:220,
  passive:'Pyre Focus — +8% damage, +20% pickup range.',blurb:'A robed pyromancer who calls down burning stars.',trait:S=>{S.dmg+=.08;S.magnet+=.2;}},
 r_warden:{name:'Aurelian',title:'Ember Warden',one:'r_warden',glow:'#ffcf6a',hp:132,speed:158,armor:2,weapon:'fnova',cost:260,
  passive:'Warden’s Vigil — +20 max HP, 5% less damage taken.',blurb:'A cloaked sword-lord who bursts rings of flame. Pair his Flame Nova with Blade Spin to unleash a Flame Tornado.',trait:S=>{S.maxhp+=20;S.taken*=.95;}},
 b_archer:{name:'Thessaly',title:'Moonlit Ranger',one:'b_archer',glow:'#7a90ff',hp:94,speed:172,armor:0,weapon:'volley',cost:150,
  passive:'Moonlit Quiver — +10% attack speed.',blurb:'A hooded drow ranger with a cutting draw.',trait:S=>{S.haste+=.10;}},
 b_rogue:{name:'Vex',title:'Shadow Duelist',one:'b_rogue',glow:'#8a8aff',hp:92,speed:184,armor:0,weapon:'knives',cost:180,
  passive:'Shadowstep — +8% movement speed.',blurb:'Silent and quick, with a curved blade to match.',trait:S=>{S.speed*=1.08;}},
 b_mage:{name:'Lunara',title:'Star Sorceress',one:'b_mage',glow:'#b08aff',hp:90,speed:160,armor:0,weapon:'bolt',cost:220,
  passive:'Arcane Study — +10% experience.',blurb:'Violet lightning leaps from her staff.',trait:S=>{S.xp+=.10;}},
 b_knight:{name:'Ser Orrin',title:'Moonguard Knight',one:'b_knight',glow:'#6a8aff',hp:138,speed:154,armor:3,weapon:'slam',cost:260,
  passive:'Bulwark — takes 12% less damage.',blurb:'Hammer and tower-shield. Every swing shakes the earth.',trait:S=>{S.taken*=.88;}},
 b_queen:{name:'Maerith',title:'Court Queen',one:'b_queen',glow:'#a0b0ff',hp:108,speed:164,armor:1,weapon:'lance',cost:400,
  passive:'Court of Stars — +15% loot luck, +15% pickup range.',blurb:'A crowned polearm-mistress. Fortune follows her.',trait:S=>{S.luck+=.15;S.magnet+=.15;}},
 b_dwarf:{name:'Dorin',title:'Stonebeard Axeman',one:'b_dwarf',glow:'#e0a060',hp:150,speed:146,armor:2,weapon:'axe',cost:200,
  passive:'Stoneblood — +40 max HP.',blurb:'A red-bearded dwarf who keeps a return-throw axe at hand.',trait:S=>{S.maxhp+=40;}}
};
for(const id in HEROES){const h=HEROES[id];h.id=id;if(h.one){h.v={f:h.one,s:h.one,b:h.one};h.sf=1;h.single=true;}h.h=SP[h.v.f].dh*WS;}
const ART_V='?v=56';
const portraitUrl=id=>(FREE_HEROES.includes(id)?`assets/${id}_portrait.webp`:`assets/sp/${id}_portrait.webp`)+ART_V;
const stageUrl=id=>`assets/sp/${id}_stage.webp`+ART_V;

const WEAPONS={
 blade:{name:'Bastion Blade',icon:'⚔️',dmg:20,cd:.95,desc:'Sweeps a wide arc toward the nearest foe.',notes:{3:'Slashes twice per swing.',5:'Wider, longer arc.',6:'Second slash becomes a full spin.'}},
 thorn:{name:'Thornbolt',icon:'🌿',dmg:12,cd:.75,desc:'Fires seeking thorns at nearby enemies.',notes:{2:'+1 thorn.',4:'+1 thorn.',6:'+1 thorn, thorns pierce.'}},
 sun:{name:'Sunbrand',icon:'☀️',dmg:18,cd:1.1,desc:'Hurls a piercing crescent of sunlight.',notes:{3:'Pierces more foes.',4:'Also fires backward.',6:'Crescent doubles in size.'}},
 shard:{name:'Arcane Shards',icon:'🔷',dmg:9,cd:0,desc:'Crystal shards orbit you and cut what they touch.',notes:{2:'+1 shard.',4:'+1 shard.',6:'+1 shard, wider orbit.'}},
 nova:{name:'Frost Nova',icon:'❄️',dmg:16,cd:3.2,desc:'A freezing ring that slows everything it hits.',notes:{3:'Larger ring.',5:'Slows harder.',6:'Casts twice.'}},
 bolt:{name:'Chain Lightning',icon:'⚡',dmg:15,cd:1.6,desc:'Lightning leaps between nearby enemies.',notes:{2:'+1 chain.',4:'+1 chain.',6:'+2 chains.'}},
 meteor:{name:'Meteor Rain',icon:'☄️',dmg:34,cd:2.6,desc:'Calls meteors down on your foes.',notes:{2:'+1 meteor.',4:'+1 meteor.',6:'Bigger blasts.'}},
 volley:{name:'Arrow Volley',icon:'🏹',dmg:11,cd:1.15,desc:'Looses a fan of arrows at the nearest foe.',notes:{2:'+1 arrow.',4:'Arrows pierce.',6:'+2 arrows.'}},
 knives:{name:'Throwing Knives',icon:'🗡️',dmg:8,cd:.5,desc:'Rapid knives streak toward nearby enemies.',notes:{3:'+1 knife per throw.',5:'+1 knife, knives pierce.'}},
 slam:{name:'Earthshatter',icon:'🔨',dmg:26,cd:2.2,desc:'Slam the ground, striking everything around you.',notes:{3:'Larger shockwave.',4:'Aftershock follows.',6:'Huge radius.'}},
 lance:{name:'Piercing Lance',icon:'🔱',dmg:24,cd:1.3,desc:'A long thrust that pierces a line of foes.',notes:{3:'Thrusts both ways.',5:'Longer, wider thrust.'}},
 axe:{name:'Returning Axe',icon:'🪓',dmg:19,cd:1.5,desc:'Hurl an axe that spins out and flies back to you.',notes:{3:'+1 axe.',5:'Bigger axes.',6:'+1 axe.'}}
};
const PASS={
 might:{name:'Tome of Might',icon:'💪',desc:'+10% damage.'},
 haste:{name:'Sands of Haste',icon:'⏳',desc:'+8% attack speed.'},
 vigor:{name:'Heartwood Vial',icon:'❤️',desc:'+20 max HP.'},
 swift:{name:'Windstep Boots',icon:'👟',desc:'+6% move speed.'},
 magnet:{name:'Loadstone',icon:'🧲',desc:'+25% pickup range.'},
 wisdom:{name:'Scholar’s Sigil',icon:'📖',desc:'+10% experience.'},
 fortune:{name:'Four-Leaf Clover',icon:'🍀',desc:'+10% loot luck, +8% gold.'},
 ward:{name:'Aegis Shard',icon:'🛡️',desc:'+1.5 armor.'},
 area:{name:'Magnifier',icon:'🔍',desc:'+10% area: every skill reaches wider (arcs, rings, blasts, orbits and projectiles).'}
};
/* area multiplier from the Magnifier (1 outside a run) */
function AREA(){return (typeof G!=='undefined'&&G&&G.S&&G.S.area)||1;}

/* ---- enemies: all use the user's reference art. ai: chase | charge | ranged | dash ---- */
const PROJ={
 stone:{col:'#c9c0aa',r:7,sp:230,glow:'#fff0c0'},arrow:{col:'#efe2b8',r:6,sp:330,glow:'#ffe9a0'},
 orb:{col:'#d9a0ff',r:9,sp:210,glow:'#c06cff'},fire:{col:'#ffb35a',r:8,sp:220,glow:'#ff7a2a'},
 gadget:{col:'#ffe08a',r:7,sp:260,glow:'#ffcf3a'},teal:{col:'#8af7e4',r:8,sp:220,glow:'#3ad7c0'},bile:{col:'#d8c050',r:9,sp:200,glow:'#a89020'},lantern:{col:'#ffd27a',r:9,sp:170,glow:'#ff9a30'}};
const ENEMIES={};
function E(id,o){const d=Object.assign({id,name:id,spr:id,hp:20,speed:60,dmg:6,r:14,xp:1,gold:.2,col:'#aaa',ai:'chase',nf:1},o);d.h=(o.h||SP[d.spr].dh)*WS;d.r=Math.max(7,d.r*WR);ENEMIES[id]=d;}
E('bramble',{name:'Bramble Imp',hp:14,speed:80,dmg:5,r:13,xp:1,gold:.15,col:'#7a9a3a'});
E('scavenger',{name:'Hyena Scavenger',hp:22,speed:94,dmg:6,r:14,xp:1,gold:.25,col:'#b08a58'});
E('toadling',{name:'Bog Brute',hp:34,speed:52,dmg:8,r:19,xp:2,gold:.3,col:'#7a9a4a',ai:'hop'});
E('boar',{name:'Thorn Boar',hp:42,speed:70,dmg:10,r:19,xp:2,gold:.35,col:'#a05a3a',ai:'charge'});
E('brigand',{name:'Roadside Brigand',hp:48,speed:64,dmg:11,r:15,xp:2,gold:.5,col:'#8a7a60'});
E('g_scrapper',{name:'Goblin Scrapper',hp:18,speed:86,dmg:6,r:14,xp:1,gold:.3,col:'#8aa04a'});
E('g_slinger',{name:'Goblin Slinger',hp:20,speed:62,dmg:7,r:14,xp:2,gold:.35,col:'#8aa04a',ai:'ranged',proj:'stone'});
E('g_pike',{name:'Goblin Pikeman',hp:36,speed:64,dmg:11,r:16,xp:2,gold:.4,col:'#8aa04a'});
E('g_torch',{name:'Goblin Torchbearer',hp:46,speed:60,dmg:11,r:17,xp:3,gold:.45,col:'#c98a3a'});
E('d_archer',{name:'Drow Archer',hp:30,speed:60,dmg:10,r:14,xp:3,gold:.5,col:'#8a6ad0',ai:'ranged',proj:'arrow'});
E('d_spear',{name:'Drow Spear Guard',hp:58,speed:70,dmg:12,r:16,xp:3,gold:.5,col:'#8a6ad0'});
E('d_mage',{name:'Drow Spellweaver',hp:34,speed:54,dmg:13,r:15,xp:3,gold:.55,col:'#b070ff',ai:'ranged',proj:'orb'});
E('d_rogue',{name:'Drow Shade',hp:28,speed:120,dmg:9,r:14,xp:2,gold:.4,col:'#8a6ad0'});
E('s_scrapper',{name:'Clockwork Scrapper',hp:28,speed:76,dmg:8,r:14,xp:2,gold:.4,col:'#c0885a'});
E('s_tinker',{name:'Dwarf Tinker',hp:30,speed:56,dmg:9,r:15,xp:3,gold:.5,col:'#c0885a',ai:'ranged',proj:'gadget'});
E('s_bomb',{name:'Flame Bombardier',hp:42,speed:54,dmg:12,r:17,xp:3,gold:.55,col:'#e07a3a',ai:'ranged',proj:'fire'});
E('s_guard',{name:'Steel Guardian',hp:96,speed:52,dmg:12,r:19,xp:4,gold:.6,col:'#9a9aa0'});
E('mino1',{name:'Minotaur Spearman',hp:72,speed:70,dmg:14,r:20,xp:4,gold:.6,col:'#a0704a'});
/* the Hollow — fallen Sentinels bound by memory-glass (lore and data in 25_lore.js / 46b_bulwark.js) */
E('h_drifter',{name:'Hollow Drifter',hp:100,speed:88,dmg:11,r:16,xp:10,gold:.6,col:'#8b57c7',ai:'drifter',efr:'h_drifter'});
E('h_thornbow',{name:'Hollow Thornbow',hp:70,speed:84,dmg:9,r:14,xp:12,gold:.6,col:'#8b57c7',ai:'thornbow',efr:'h_thornbow',proj:'arrow'});
E('h_bulwark',{name:'Hollow Bulwark',hp:240,speed:56,dmg:22,r:22,xp:25,gold:1.2,col:'#9a7ad8',ai:'bulwark',efr:'h_bulwark',heavy:true,tank:true});
E('mino3',{name:'Minotaur Shaman',hp:56,speed:50,dmg:14,r:19,xp:4,gold:.7,col:'#40c0b0',ai:'ranged',proj:'teal'});
/* elites */
E('sapling',{name:'Elder Sapling',hp:280,speed:40,dmg:16,r:28,xp:25,gold:6,col:'#9ab040',elite:true});
E('mino2',{name:'Minotaur Hammerer',hp:540,speed:52,dmg:22,r:30,xp:30,gold:7,col:'#a0704a',elite:true});
E('g_warboss',{name:'Goblin Warboss',hp:480,speed:58,dmg:20,r:28,xp:28,gold:7,col:'#8aa04a',elite:true});
E('s_foreman',{name:'Cog-Foreman',hp:520,speed:52,dmg:22,r:28,xp:30,gold:7,col:'#c0885a',elite:true});
E('d_warlord',{name:'Drow Warlord',hp:540,speed:64,dmg:21,r:28,xp:30,gold:7,col:'#8a6ad0',elite:true});
/* bosses (world boss is chosen per seed; each dungeon has its own) */
E('boss_mino',{spr:'mino4',name:'Horned Warlord',hp:5200,speed:56,dmg:30,r:52,xp:220,gold:60,col:'#c4402f',boss:true,summon:'mino1'});
E('boss_goblin',{spr:'g_warboss',name:'Goblin King Skrag',h:190,hp:4600,speed:62,dmg:28,r:48,xp:200,gold:55,col:'#8aa04a',boss:true,summon:'g_scrapper',nf:1});
E('boss_drow',{spr:'d_warlord',name:'Drow Lord Vhaeris',h:190,hp:4800,speed:66,dmg:30,r:46,xp:210,gold:58,col:'#8a6ad0',boss:true,summon:'d_rogue'});
E('boss_foreman',{spr:'s_foreman',name:'Grand Foreman Brask',h:170,hp:5000,speed:54,dmg:30,r:46,xp:210,gold:58,col:'#c0885a',boss:true,summon:'s_scrapper'});
E('boss_treant',{spr:'sapling',name:'Elder Thornfather',h:210,hp:5400,speed:44,dmg:30,r:52,xp:210,gold:58,col:'#9ab040',boss:true,summon:'bramble'});

const WORLD_BOSSES=['boss_mino','boss_goblin','boss_drow'];
const BIOME_NAME={meadow:'Beaconward Fields',forest:'Veilfen Mire',marsh:'Hollowroot Wilds',ruins:'Shattered Concord'};
const BIOME_POOL={ /* [enemy, weight, minimum run-time (s)] */
 meadow:[['h_drifter',9,0,2],['h_thornbow',3,45,2],['bramble',10,0],['scavenger',6,25],['g_scrapper',5,55],['boar',4,80],['brigand',3,140],['g_slinger',2,170]],
 forest:[['h_drifter',9,0,2],['h_thornbow',3,45,2],['h_bulwark',.6,140,3],['bramble',8,0],['g_scrapper',6,15],['scavenger',5,35],['boar',5,50],['g_slinger',4,90],['sapling',1.5,110],['g_pike',3,120],['mino1',2,230]],
 marsh:[['h_drifter',9,0,2],['h_thornbow',3,45,2],['h_bulwark',.5,150,3],['toadling',10,0],['scavenger',5,25],['bramble',5,0],['d_archer',3,120],['d_rogue',2,170],['d_mage',2,230]],
 ruins:[['h_drifter',9,0,2],['h_thornbow',3,45,2],['h_bulwark',.8,120,3],['brigand',6,0],['g_scrapper',4,0],['s_scrapper',4,60],['d_spear',4,80],['g_torch',3,120],['d_archer',3,130],['mino1',2,200],['s_tinker',2,170]]};
const BIOME_ELITE={meadow:['g_warboss','sapling'],forest:['sapling','mino2','g_warboss'],marsh:['sapling','d_warlord'],ruins:['s_foreman','d_warlord','mino2']};
const DUNGEONS={
 warren:{name:'Underwall Warrens',entr:'e_warren',floor:'path',wall:'#1a120a',torch:'#ffb04a',mobs:['g_scrapper','g_scrapper','g_slinger','g_pike','g_torch'],elite:'g_warboss',boss:'boss_goblin',
  props:['p_barrel','p_crate','p_bones','p_web','p_stump'],desc:'Cramped tunnels thick with goblins and stolen goods.'},
 crypt:{name:'Concord Undercroft',entr:'e_crypt',floor:'dungeon',wall:'#0e0e14',torch:'#9a80ff',mobs:['d_spear','d_archer','d_rogue','d_mage','d_spear'],elite:'d_warlord',boss:'boss_drow',
  props:['p_grave','p_bones','p_web','p_crystal2','p_pillar_b'],desc:'A cold vault guarded by drow blades and spellweavers.'},
 foundry:{name:'Cinderforge Crucible',entr:'e_foundry',floor:'dungeon',wall:'#140f0c',torch:'#ff8a3a',mobs:['s_scrapper','s_tinker','s_bomb','s_guard','s_scrapper'],elite:'s_foreman',boss:'boss_foreman',
  props:['p_barrel','p_crate','p_brazier','p_pillar'],desc:'Steam, pistons and bombardiers in a forgotten forge.'},
 den:{name:'Horned Den',entr:'e_den',floor:'ruins',wall:'#150f0a',torch:'#ff9a4a',mobs:['mino1','mino1','mino3','scavenger','boar'],elite:'mino2',boss:'boss_mino',
  props:['p_bones','p_boulder','p_banner','p_log','p_rock3'],desc:'Minotaur war-lodge. Big hits, bigger rewards.'},
 gate:{name:'Sealed Gateway',entr:'e_gate',floor:'ruins',wall:'#0c1016',torch:'#6fe8ff',mobs:['d_spear','h_drifter','h_bulwark','h_thornbow','d_mage','h_drifter','h_bulwark','h_drifter'],elite:'d_warlord',boss:'boss_drow',adv:true,
  props:['p_bones','p_crate','p_barrel','p_web','p_crystal'],desc:'A Sentinel vault sealed since the Fall. Its wardens never stopped fighting, and the richest hoard in the zone waits at the bottom.'},
 grove:{name:'Rootbound Sanctum',entr:'e_grove',floor:'forest',wall:'#08120a',torch:'#7aff9a',mobs:['bramble','bramble','boar','scavenger','toadling'],elite:'sapling',boss:'boss_treant',
  props:['p_mush1','p_mush2','p_fern','p_stump','p_crystal'],desc:'A living maze of briars. The Elder Thornfather sleeps at its heart.'}
};
const NPCS=[
 {id:'n_miner',name:'Brogan',role:'Miner',tab:'heroes',lines:['The deep roots hum tonight. Something stirs below the Hollow.','Dungeons hold richer veins than the open wood — if you can clear them.','I\'ve seen nothing but green and trouble out there. Bring back ore.']},
 {id:'n_woman',name:'Hilde',role:'Orchardkeeper',tab:'heroes',lines:['Fresh apples! Eat well before you march, hero.','Back in my mother\'s day you could walk the wood and sing. Not now.','Eleven heroes passed through this village. I\'d wager you outlast them.']},
 {id:'n_smith',name:'Durnik',role:'Smith — the Forge',tab:'forge',lines:['Gold on the anvil, strength in your arm. That\'s the bargain.','Every rank hammered in stays with every hero you own.','Bring me coin, not excuses.']},
 {id:'n_guard',name:'Captain Thrain',role:'Quartermaster — the Armory',tab:'armory',lines:['Gear you carry out of the Hollow is yours. Gear you don\'t… isn\'t.','Dungeons drop finer steel. Worth the risk, if your heart holds.','Fall in the wood and one equipped piece may stay behind. Mind your armor.']},
 {id:'n_inn',name:'Old Barley',role:'Innkeeper — Recruits',tab:'heroes',lines:['Sellswords, rangers, a queen or two — all drink here for a price.','Unlock a new face and they fight for you from the next run.','Rest easy. The Hollow will still be there in the morning.']},
 {id:'n_scout',name:'Wren',role:'Scout — the Realm',tab:'scout',lines:['The wood rearranges itself between runs. Ask me what I\'ve mapped.','Three delves are marked this time. Pick your fights.','Don\'t like the lay of the land? I can scout another route — for a fee.']}
];
