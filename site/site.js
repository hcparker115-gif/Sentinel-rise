/* Sentinel Verse site — shared by / and /hollowroot/.  Champion data mirrors HEROES in src/10_core.js. */
const CHAMPS=[
 ['knight','Aldric','Bastion Knight','#7fa6ff','A tower-and-wings crusader. Sweeps foes aside with his blade.',1],
 ['druid','Sylra','Thornwarden','#9be07a','A moonlit druid. Her thorns seek out the living.',1],
 ['paladin','Solenne','Sunblade','#ffd878','A sun-sworn elf whose blade casts crescents of light.',1],
 ['gem','Corvin','Gemguard Battlemage','#69c4ff','Armored arcanist drawing power from the crystal on his chest.',1],
 ['orc','Gorrak','Orc Warchief','#a6d65a','A scarred warchief who hurls his war-axes and catches them on the return.'],
 ['troll','Brakka','Hill Troll','#9ab0d8','Slow, enormous and very hard to put down. Shatters the ground around her.'],
 ['r_knight','Caelen','Emberguard Knight','#ff9a5a','A sun-crested elven knight. Drives a long, piercing thrust.'],
 ['r_archer','Ilyra','Ember Archer','#ff8a6a','Looses fans of arrows at anything that moves.'],
 ['r_rogue','Sera','Cinder Blade','#ff6a4a','Twin-bladed duelist. Throws knives in rapid streams.'],
 ['r_mage','Vaelor','Pyre Magus','#ffb04a','A robed pyromancer who calls down burning stars.'],
 ['r_warden','Aurelian','Ember Warden','#ffcf6a','A cloaked sword-lord who bursts rings of flame.'],
 ['b_archer','Thessaly','Moonlit Ranger','#7a90ff','A hooded drow ranger with a cutting draw.'],
 ['b_rogue','Vex','Shadow Duelist','#8a8aff','Silent and quick, with a curved blade to match.'],
 ['b_mage','Lunara','Star Sorceress','#b08aff','Violet lightning leaps from her staff.'],
 ['b_knight','Ser Orrin','Moonguard Knight','#6a8aff','Hammer and tower-shield. Every swing shakes the earth.'],
 ['b_queen','Maerith','Court Queen','#a0b0ff','A crowned polearm-mistress. Fortune follows her.'],
 ['b_dwarf','Dorin','Stonebeard Axeman','#e0a060','A red-bearded dwarf who keeps a return-throw axe at hand.'],
];
const IMG=document.documentElement.dataset.img||'img/';

/* fill every [data-roster] grid: "all", "start" (the four free champions) or "recruit" */
document.querySelectorAll('[data-roster]').forEach(el=>{
 const kind=el.dataset.roster;
 el.innerHTML=CHAMPS.filter(c=>kind==='all'||(kind==='start')===!!c[5]).map(([id,n,t,c,b])=>
  `<article class="pt" style="--c:${c}" title="${b}"><div class="im"><img src="${IMG}pt/${id}.webp" width="192" height="192" loading="lazy" alt="${n}, ${t}"></div><b>${n}</b><span>${t}</span></article>`).join('');
});

/* nav: phone menu and the Games dropdown */
const nav=document.querySelector('.nav');
nav.querySelector('.burger').onclick=e=>{const o=nav.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);};
const dd=nav.querySelector('.dd'),ddb=dd.querySelector('button');
ddb.onclick=e=>{e.stopPropagation();const o=dd.classList.toggle('open');ddb.setAttribute('aria-expanded',o);};
addEventListener('click',e=>{if(!dd.contains(e.target)){dd.classList.remove('open');ddb.setAttribute('aria-expanded',false);}});
addEventListener('keydown',e=>{if(e.key==='Escape'){dd.classList.remove('open');nav.classList.remove('open');}});
nav.querySelectorAll('.links a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));

/* highlight the link for the section in view */
const spy=[...document.querySelectorAll('[data-spy] a[href^="#"]')];
if(spy.length&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)spy.forEach(a=>a.classList.toggle('on',a.hash==='#'+en.target.id));}),{rootMargin:'-45% 0px -50% 0px'});
 spy.forEach(a=>{const s=document.querySelector(a.hash);s&&io.observe(s);});
}
