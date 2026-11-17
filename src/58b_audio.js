/* ============================ Audio: menu music ============================
   One looping track plays while the hub (menu) is open and fades out when a run starts.
   Volume starts at 50% on a first visit; the Settings slider changes it and the choice is saved.
   Browsers only allow sound after the player clicks or presses a key, so the music starts on the first input. */
const MUSIC={menu:['menu','menu_marsh','menu_hollow','menu_cinder','menu_concord'],z0:['bw_fight1','bw_fight2'],b0:['bw_boss'],z1:['vf_fight1','vf_fight2'],b1:['vf_boss'],z2:['hr_fight1','hr_fight2'],b2:['hr_boss'],z3:['cf_fight1','cf_fight2'],b3:['cf_boss'],z4:['sc_fight1','sc_fight2'],b4:['sc_boss']};
const Music={el:null,cur:0,ok:false,key:null,tracks:{},
 vol(){return save.musicVol==null?.5:save.musicVol;},
 track(n){let a=this.tracks[n];if(!a){a=new Audio('assets/music/'+n+'.mp3');a.preload='auto';a.volume=0;a.addEventListener('ended',()=>{if(a===this.el)this.next();else a.pause();});this.tracks[n]=a;}return a;},
 /* only one copy of the game plays music: the one the player last clicked in. Other open copies (another tab, a second view
    of the same page) fade out, and a hidden tab goes quiet until it is shown again */
 init(){if(this.inited)return;this.inited=true;this.id=Math.random().toString(36).slice(2);
  try{this.bc=new BroadcastChannel('hollowroot-music');this.bc.onmessage=e=>{const m=e.data||{};if(m.claim&&m.claim!==this.id)this.yielded=true;};}catch(e){}
  const go=()=>{this.ok=true;if(this.yielded||!this.claimed){this.yielded=false;this.claimed=true;try{this.bc&&this.bc.postMessage({claim:this.id});}catch(e){}}this.tick();};
  for(const ev of ['pointerdown','keydown','touchstart'])addEventListener(ev,go,{passive:true});
  document.addEventListener('visibilitychange',()=>this.tick());setInterval(()=>this.tick(),100);},
 /* what should be playing: the menu, the zone's fight music, or nothing */
 ctx(){const h=document.getElementById('hub'),inRun=typeof G!=='undefined'&&G&&G.state!=='ended'&&!(h&&h.classList.contains('show'));if(!inRun)return h&&h.classList.contains('show')?'menu':null;const z=G.campZone||0,k=(this.boss()?'b':'z')+z;return MUSIC[k]?k:MUSIC['z'+z]?'z'+z:null;},
 /* a boss fight: any awake boss (world, delve, gate or Council) close to the player. The music holds for a few seconds after it leaves range, so a step back does not flip it */
 boss(){const p=G.p;let on=false;if(p&&G.enemies)for(const e of G.enemies){if(e.dead||e.dormant||!e.def||!(e.def.boss||e.def.cboss))continue;if(Math.hypot(e.x-p.x,e.y-p.y)<(G.zone==='dg'?1300:950)){on=true;break;}}
  if(!on&&G.boss&&!G.boss.dead&&!G.boss.dormant&&p&&Math.hypot(G.boss.x-p.x,G.boss.y-p.y)<950)on=true;
  const t=performance.now();if(on)this.bT=t;return on||(this.bT&&t-this.bT<4000&&!(this.bDead&&this.bDead>this.bT));},
 NAMES:{menu:'Hollowroot Theme',menu_marsh:'Phrygian Marsh',menu_hollow:'Hollowroot Calm',menu_cinder:'Cinderforge Calm',menu_concord:'Concord Calm',bw_fight1:'Beaconward — Fight I',bw_fight2:'Beaconward — Fight II',bw_boss:'Beaconward — Boss',vf_fight1:'Veilfen — Fight I',vf_fight2:'Veilfen — Fight II',vf_boss:'Veilfen — Boss',hr_fight1:'Hollowroot — Fight I',hr_fight2:'Hollowroot — Fight II',hr_boss:'Hollowroot — Boss',cf_fight1:'Cinderforge — Fight I',cf_fight2:'Cinderforge — Fight II',cf_boss:'Cinderforge — Boss',sc_fight1:'Concord — Fight I',sc_fight2:'Concord — Fight II',sc_boss:'Concord — Boss'},
 name(){if(!this.el)return '';const n=this.el.src.split('/').pop().replace('.mp3','');return this.NAMES[n]||n;},
 /* skip: stop this track and fade the next one in */
 skip(){if(!this.el||!this.key)return;const L=this.list(this.key)||[];if(L.length<2){if(typeof toast==='function'&&this.key[0]==='b')toast('♪ The boss theme plays until the fight is over');return;}const old=this.el;old.pause();this.ok=true;this.next();this.tick();this.ui();if(typeof toast==='function'&&this.key!=='menu')setTimeout(()=>toast('♪ '+this.name()),30);},
 hud(){let b=document.getElementById('musBtn');if(!b){b=document.createElement('button');b.id='musBtn';b.textContent='⏭ Track (N)';b.onclick=e=>{e.stopPropagation();this.skip();b.blur();};document.body.appendChild(b);}
  const on=typeof G!=='undefined'&&G&&(G.state==='play'||G.state==='paused')&&!(document.getElementById('hub')||{classList:{contains:()=>0}}).classList.contains('show');if(b.style.display!==(on?'block':'none'))b.style.display=on?'block':'none';},
 ui(){const t=this.name(),b=document.getElementById('musSkip');if(b)b.title='Skip track'+(t?' · now playing: '+t:'');for(const e of document.querySelectorAll('[data-cwtool="musSkip"]'))e.title='Skip track'+(t?' · now playing: '+t:'');const n=document.getElementById('musNow');if(n)n.textContent=t||'—';const h=document.getElementById('musBtn');if(h)h.title='Next track (N)'+(t?' · now playing: '+t:'');const pb=document.getElementById('musSkipP');if(pb)pb.title=t?'Now playing: '+t:'';},
 /* when the player opts in (Settings), the menu and every zone's run music play every track in the game; boss fights keep their zone's boss theme */
 list(k){if(save.menuAll&&k&&(k==='menu'||k[0]==='z')){const A=MUSIC.menu.slice();for(const z of [0,1,2,3,4])for(const n of MUSIC['z'+z].concat(MUSIC['b'+z]))if(!A.includes(n))A.push(n);return A;}return MUSIC[k];},
 next(){const L=this.list(this.key);if(!L)return;const cur=this.el?this.el.src.split('/').pop().replace('.mp3',''):null,j=L.indexOf(cur);this.i=((j>=0?j:(this.i||0)%L.length)+1)%L.length;this.start(L[this.i]);},
 start(n){const L=this.list(this.key),a=this.track(n);if(this.el&&this.el!==a)this.el.pause();a.loop=L.length===1;try{a.currentTime=0;}catch(e){}this.el=a;this.cur=0;a.volume=0;setTimeout(()=>this.ui(),0);},
 tick(){this.hud();const k=this.ctx();
  if(k!==this.key){ // fade the old music out, then switch
   if(this.el&&this.cur>0){this.cur=Math.max(0,this.cur-Math.max(.02,this.cur*.12));this.el.volume=this.cur;return;}
   if(this.el)this.el.pause();this.key=k;this.el=null;if(k){const L=this.list(k);this.i=k==='menu'&&!this.menuSeen?0:Math.floor(Math.random()*L.length);if(k==='menu')this.menuSeen=1;this.start(L[this.i]);}}
  for(const n in this.tracks){const t=this.tracks[n];if(t!==this.el&&!t.paused)t.pause();}
  const a=this.el;if(!a)return;const want=this.yielded||document.hidden?0:this.vol(),d=want-this.cur;this.cur+=Math.sign(d)*Math.min(Math.abs(d),Math.max(.02,Math.abs(d)*.12));a.volume=Math.max(0,Math.min(1,this.cur));
  if(want>0&&a.paused&&this.ok){const p=a.play();if(p&&p.then)p.then(()=>{if(a!==this.el)a.pause();},()=>{});}else if(want<=0&&this.cur<=0&&!a.paused)a.pause();}};
/* Settings: a Music volume slider */
{const box=document.querySelector('#settings .box');if(box&&!document.getElementById('musicVol')){const row=document.createElement('div');row.className='sr-set';row.style.display='block';
  row.innerHTML='<b>Music volume</b> <span id="musicVolV" style="float:right;color:#ffd98a"></span><input type="range" id="musicVol" min="0" max="100" step="1" style="width:100%;margin-top:6px;accent-color:#d9b46a"><div style="display:flex;align-items:center;gap:8px;margin-top:6px"><small style="flex:1">Now playing: <span id="musNow" style="color:#ffd98a">—</span></small><button class="sm" id="musSkip2">Skip track ⏭</button></div><label style="display:flex;gap:8px;align-items:flex-start;margin-top:8px;cursor:pointer"><input type="checkbox" id="musAll" style="margin-top:3px"><span>Play all music everywhere <small style="display:block">The menu and every zone play the whole soundtrack in one playlist. Boss fights still play that zone\'s boss theme.</small></span></label>';
  box.insertBefore(row,box.querySelector('.sr-set'));
  const s=document.getElementById('musicVol'),v=document.getElementById('musicVolV'),show=()=>{const p=Math.round(Music.vol()*100);s.value=p;v.textContent=p+'%';};show();
  s.oninput=()=>{save.musicVol=s.value/100;v.textContent=s.value+'%';Music.cur=Math.min(Music.cur,save.musicVol);Music.tick();};s.onchange=()=>writeSave();
  document.getElementById('musSkip2').onclick=()=>Music.skip();
  const al=document.getElementById('musAll');al.checked=!!save.menuAll;al.onchange=()=>{save.menuAll=al.checked;writeSave();};
  const c=document.getElementById('cfg');if(c){const o=c.onclick;c.onclick=e=>{if(o)o(e);show();al.checked=!!save.menuAll;Music.ui();};}
  // a skip button beside the guide and settings buttons at the top of the menu
  if(c&&!document.getElementById('musSkip')){const b=document.createElement('button');b.className='sr-cfg';b.id='musSkip';b.setAttribute('aria-label','Skip track');b.title='Skip track';b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M6 5.5 15 12 6 18.5z"/><rect x="16" y="5.5" width="2.6" height="13" rx=".6"/></svg>';b.onclick=()=>Music.skip();c.parentNode.insertBefore(b,document.getElementById('gdBtn')||c);}}}
if(!new URLSearchParams(location.search).get('sim'))Music.init();
/* in a run: N skips to the next track; the pause screen has a button too */
addEventListener('keydown',e=>{if(typeof G==='undefined'||!G||(G.state!=='play'&&G.state!=='paused'))return;if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))return;if(e.key.toLowerCase()==='n'&&!e.repeat)Music.skip();});
{const r=document.getElementById('resume');if(r&&!document.getElementById('musSkipP')){const b=document.createElement('button');b.className='sm';b.id='musSkipP';b.textContent='Skip track ⏭';b.onclick=()=>Music.skip();r.parentNode.appendChild(b);}}
/* Pause menu (in a run): the same Music volume, so it can be changed without leaving the run */
{const box=document.querySelector('#pause .box');if(box&&!document.getElementById('pMusicVol')){const row=document.createElement('div');
  row.style.cssText='margin:4px 0 16px;text-align:left';
  row.innerHTML='<div style="display:flex;align-items:center;gap:10px"><b style="flex:1">Music volume</b><span id="pMusicVolV" style="color:#ffd98a;min-width:42px;text-align:right"></span></div><input type="range" id="pMusicVol" min="0" max="100" step="1" aria-label="Music volume" style="width:100%;margin-top:6px;accent-color:#d9b46a">';
  box.insertBefore(row,box.querySelector('div'));
  const s=document.getElementById('pMusicVol'),v=document.getElementById('pMusicVolV');
  const show=()=>{const p=Math.round(Music.vol()*100);s.value=p;v.textContent=p+'%';const h=document.getElementById('musicVol'),hv=document.getElementById('musicVolV');if(h){h.value=p;}if(hv)hv.textContent=p+'%';};show();
  s.oninput=()=>{save.musicVol=s.value/100;Music.cur=Math.min(Music.cur,save.musicVol);Music.tick();show();};s.onchange=()=>writeSave();
  s.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();}); // arrow keys adjust the slider instead of moving the hero
  new MutationObserver(()=>{if($('#pause').classList.contains('show'))show();}).observe($('#pause'),{attributes:true,attributeFilter:['class']});}}
