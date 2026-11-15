/* ============================ owner admin panel ============================
   Only the artifact's owner sees this. The page asks the platform `user` capability isOwner();
   for anyone else (or when the answer is unavailable) the button, hotkey and panel never appear.
   Cheats are flags kept on the save, so they persist between visits for the owner only. */
const Admin={ok:false,
 async init(){try{if(!window.claude||!claude.use)return;const u=await claude.use('user');if(u&&u.isOwner&&u.isOwner()){this.ok=true;this.show();}}catch(_){}},
 f(){return save.adm||(save.adm={});},
 on(k){return this.ok&&!!(save.adm&&save.adm[k]);},
 show(){const b=$('#admBtn');if(b)b.style.display='';},
 flag(k){const a=this.f();a[k]=!a[k];writeSave();toast((ADM_FLAGS.find(x=>x[0]===k)||[,k])[1]+(a[k]?' ON':' off'));this.render();},
 act(k){const c=ensureCamp(),G0=typeof G!=='undefined'&&G&&G.state&&G.state!=='ended'?G:null;
  switch(k){
   case 'gold':save.gold+=10000;break;
   case 'res':for(const r of ECO_K)c.eco[r]+=1000;for(const r of Object.keys(SPECIAL))c.res[r]=(c.res[r]||0)+50;break;
   case 'heroes':save.unlocked=Object.keys(HEROES);break;
   case 'zones':c.unl=ZONES.length;break;
   case 'sects':{Sect.st();for(let z=0;z<c.unl;z++){c.sec[z].fill(2);c.secT[z].fill(0);}Sect.sync();}break;
   case 'forge':for(const f of FORGE)save.forge[f.id]=f.max;break;
   case 'town':for(const b of Object.keys(BUILDINGS))c.bld[b]=5;break;
   case 'age':if(typeof AGES!=='undefined'){c.age=AGES.length-1;}break;
   case 'research':{const s=Research.st();for(const id of RSCH_K)s.lv[id]=RSCH_MAX;s.act=[];}break;
   case 'rstep':Research.finish(true);break;
   case 'bp':c.bp=BP_ORDER.slice();save.gbp=FAM_K.flatMap(f=>[f,f+'+']);break;
   case 'champ':for(const id of save.unlocked){const ch=Champ.get(id);ch.lv=CH_MAX;ch.xp=0;save.champ[id]=ch;}break;
   case 'tutreset':save.tourDone=0;save.tutDone={};break;
   /* roll the campaign back to its start: zones, sections, war effort, watchtowers, territory, outposts and the Hollow tide
      return to a new campaign's state. Heroes, gold, town, stores, research, forge, gear, champions and difficulty are kept. */
   case 'rollback':{if(G0){toast('Finish or abandon the run first');return;}if(!this.rbArm||Date.now()-this.rbArm>4000){this.rbArm=Date.now();toast('Click Roll back campaign again to confirm');this.render();return;}
    this.rbArm=0;for(const k of ['sec','secT','lib','secV','sect','tide','wt','depots'])delete c[k];
    Object.assign(c,{zone:0,unl:1,prog:[0,0,0,0,0],terr:{},outposts:{},wins:0,mission:'exped'});Sect.st();break;}
   // in a run
   case 'lvl':if(G0)addXp(Math.max(1,G0.xpNeed-G0.xp)+1);break;
   case 'kill':if(G0)for(const e of G0.enemies)if(!e.dead&&!e.def.boss){e.hp=0;hitEnemy(e,1e9,0,0,true,true);}break;
   case 'heal':if(G0){G0.p.hp=G0.S.maxhp;for(const a of G0.allies||[])if(!a.dead)a.hp=a.maxhp;}break;
   case 'portal':if(G0){G0.nextPortal=G0.t;}break;
   case 'time':if(G0){G0.t+=60;}break;
   case 'boss':if(G0&&!G0.boss&&!G0.bossDone&&G0.zone==='world'){G0.boss=spawnRing(WRLD.boss);if(G0.boss)banner(G0.boss.def.name+' awakens!',3);}break;
   case 'salv':if(G0&&G0.ms){G0.ms.salv=(G0.ms.salv||0)+500;}if(G0&&G0.eco){for(const r of ECO_K)G0.eco[r]=(G0.eco[r]||0)+500;}break;
   case 'cds':if(G0){G0.abT=-1e9;G0.spells={};if(G0.ab2T!==undefined)G0.ab2T=-1e9;}break;
  }
  writeSave();toast('Admin: done');if($('#hub').classList.contains('show'))renderHub();this.render();},
 close(){const o=$('#admin');if(o)o.classList.remove('show');if(this.paused&&G&&G.state==='paused')G.state='play';this.paused=false;},
 open(){if(!this.ok)return;const o=tutEl('admin','overlay');o.classList.add('show');if(typeof G!=='undefined'&&G&&G.state==='play'){G.state='paused';this.paused=true;}this.render();
  o.onclick=e=>{if(e.target===o){this.close();return;}const b=e.target.closest('[data-adm]');if(!b)return;const [t,k]=b.dataset.adm.split(':');if(t==='f')this.flag(k);else if(t==='a')this.act(k);else this.close();};},
 render(){const o=$('#admin');if(!o||!o.classList.contains('show'))return;const run=typeof G!=='undefined'&&G&&G.state&&G.state!=='ended';
  const btn=(k,l)=>`<button class="sm" data-adm="a:${k}">${l}</button>`;
  o.innerHTML=`<div class="box adm" style="max-width:640px;text-align:left"><h1 style="font-size:22px;color:#ff9a6a;letter-spacing:.12em">👑 ADMIN <small style="font-size:12px;color:#9fb0c0;letter-spacing:0">owner only · not visible to anyone else</small></h1>
   <div class="adm-h">Cheats (stay on until turned off)</div><div class="adm-g">${ADM_FLAGS.map(([k,l,d])=>`<label class="adm-t ${this.on(k)?'on':''}" data-adm="f:${k}" title="${d}"><i></i><b>${l}</b><span>${d}</span></label>`).join('')}</div>
   <div class="adm-h">Progress</div><div class="adm-b">${btn('gold','+10,000 gold')}${btn('res','+1,000 town stores')}${btn('heroes','Unlock all heroes')}${btn('zones','Open all zones')}${btn('sects','Capture open sections')}${btn('champ','Max champion levels')}${btn('forge','Max the Forge')}${btn('town','Max buildings')}${btn('age','Final Age')}${btn('research','Finish all research')}${btn('rstep','Advance research +1 mission')}${btn('bp','All blueprints')}${btn('tutreset','Reset tutorials')}${btn('rollback',this.rbArm&&Date.now()-this.rbArm<4000?'⚠ Click again to roll back':'Roll back campaign')}</div>
   <div class="adm-h">This run ${run?'':'<small>(start a run to use these)</small>'}</div><div class="adm-b ${run?'':'off'}">${btn('lvl','Level up')}${btn('kill','Kill all foes')}${btn('heal','Full heal')}${btn('cds','Reset cooldowns')}${btn('portal','Open recall now')}${btn('time','+1 minute')}${btn('boss','Wake the boss')}${btn('salv','+500 salvage & supplies')}</div>
   <div style="text-align:right;margin-top:12px"><span class="note" style="margin-right:10px">F9 toggles this panel</span><button class="sm" data-adm="x:close">Close</button></div></div>`;}};
const ADM_FLAGS=[['god','God mode','Hero and squad take no damage'],['ohk','One-hit kills','Every hit kills (bosses take 25% of max HP)'],['fast','Fast hero','+60% move speed'],['cd','No cooldowns','Abilities and spells recharge instantly'],['free','Free costs','Town and field buildings, towers, levies, recruits and research cost nothing'],['xp','Triple XP','Level up three times faster']];
$('#admBtn').onclick=()=>Admin.open();
addEventListener('keydown',e=>{if(e.key==='F9'&&Admin.ok){e.preventDefault();const o=$('#admin');if(o&&o.classList.contains('show'))Admin.close();else Admin.open();}});
setTimeout(()=>Admin.init(),0);
/* Sentinel buildings (one sheet): supply post, field buildings, farms, woodlots, waystones, delve gates, towers */
const BRECT={"watch":[0,0,300,385],"mage":[303,0,190,349],"post":[496,0,380,263],"grove":[879,0,300,254],"forge":[1182,0,280,236],"gate":[0,388,300,230],"hall":[303,388,330,225],"trees":[636,388,300,217],"range":[939,388,380,216],"depot":[1322,388,270,215],"arcanum":[0,621,120,207],"way":[123,621,170,205],"way0":[296,621,170,187],"verdant":[469,621,120,183],"warren":[592,621,330,173],"wheat":[925,621,230,163],"wheat1":[1158,621,230,132],"wheat0":[0,831,230,103],"crystal":[233,831,70,87],"stump":[306,831,170,79]},BSPR={};
Load.get('b:sheet','assets/w/bld.webp',im=>{for(const n in BRECT){const [x,y,w,h]=BRECT[n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);BSPR[n]=c;}WORLD_VER++;});
/* Veilfen Mire kit (one sheet): swamp trees, understory, ground patches, resource groves */
const VRECT={"v_hard":[0,0,345,330],"v_pine":[348,0,195,330],"v_grove":[546,0,381,300],"v_snag":[930,0,247,300],"v_grove2":[1180,0,397,280],"v_bank":[0,333,520,260],"v_mud":[523,333,420,239],"v_shelf":[946,333,300,223],"v_pool":[1249,333,380,215],"v_rock":[0,596,219,150],"v_sap":[222,596,113,140],"v_stump":[338,596,212,110],"v_reed":[553,596,72,95],"v_roots":[628,596,184,95],"v_fern":[815,596,135,80],"v_logs":[953,596,98,70]};
Load.get('v:sheet','assets/w/veil.webp',im=>{for(const n in VRECT){const [x,y,w,h]=VRECT[n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);PROP[n]=c;}WORLD_VER++;});
/* painted delve entrances (one sheet) */
const DGRECT={"crypt":[0,0,300,200],"den":[304,0,300,185],"foundry":[608,0,300,205]},DGSPR={};
Load.get('dg:sheet','assets/w/dungeons.webp',im=>{for(const n in DGRECT){const [x,y,w,h]=DGRECT[n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);DGSPR[n]=c;}});
/* palisade, stone wall and tower sprites ship as one sheet; slice it into one canvas per piece */
const DEFRECT={"d_watch":[0,0,154,192],"d_stonetower":[156,0,143,184],"d_pal":[301,0,148,151],"d_stonestair":[0,194,188,151],"d_palwalk":[190,194,187,148],"d_ballista":[379,194,173,140],"d_stone":[0,347,173,137],"d_shelter":[175,347,194,135],"d_spikes":[371,347,152,116]};
Load.get('d:sheet','assets/w/defs.webp',im=>{for(const n in DEFRECT){const [x,y,w,h]=DEFRECT[n],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.ok=true;IMG['d:'+n]=c;}});
