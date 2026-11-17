/* ============================ HUD layout editor ============================
   Every HUD piece can be moved and resized. Pause the run → "Edit HUD": drag a piece to move it, use its slider to
   resize it (50–200%), reset one piece or all of them. The layout is saved per player (save.hud) as offsets in
   fractions of the screen, so it carries across screen sizes.
   Canvas pieces draw through HudL.begin/end or HudL.draw, which apply the offset and size; buttons drawn on the
   canvas move their tap areas with them (HudL.mapBtn). The Command and Track buttons are page elements and get
   the same offset and size as a CSS transform. */
const HUD_ITEMS=[
 // id, label, scale pivot (natural corner of the piece)
 ['vitals','Health, XP and skills',()=>[0,0]],
 ['timer','Run timer',()=>[W/2,0]],
 ['loot','Gold and backpack',()=>[W,0]],
 ['ops','Operation bar',()=>[W/2,70]],
 ['minimap','Delve map',()=>[W,0]],
 ['party','Party panel',()=>[0,H]],
 ['eco','Base resources',()=>[0,H]],
 ['radar','Radar',()=>[W,H]],
 ['ability','Ability button',()=>[W,H]],
 ['dodge','Dodge button',()=>[W,H]],
 ['talents','Talent buttons',()=>[W,H]],
 ['cmdBtn','Command button',null,'dom'],
 ['musBtn','Track button',null,'dom'],
];
const HudL={
 only:null,
 get(id){const h=save.hud&&save.hud[id];return h||null;},
 set(id,o){save.hud=save.hud||{};const h=Object.assign({dx:0,dy:0,s:1},save.hud[id]||{},o);if(!h.dx&&!h.dy&&h.s===1)delete save.hud[id];else save.hud[id]=h;},
 pivot(id){const it=HUD_ITEMS.find(i=>i[0]===id);return it&&it[2]?it[2]():[0,0];},
 /* begin a piece: returns false when measuring a different piece (then the caller skips drawing it) */
 begin(c,id){if(this.only&&this.only!==id)return false;c.save();if(!this.only){const h=this.get(id);if(h){const [ax,ay]=this.pivot(id);c.translate(ax+h.dx*W,ay+h.dy*H);c.scale(h.s,h.s);c.translate(-ax,-ay);}}return true;},
 end(c){c.restore();},
 draw(c,id,fn,after){if(this.begin(c,id)){try{fn();}finally{this.end(c);}}if(after&&!this.only)after();},
 map(id,x,y){const h=this.get(id);if(!h)return [x,y];const [ax,ay]=this.pivot(id);return [ax+(x-ax)*h.s+h.dx*W,ay+(y-ay)*h.s+h.dy*H];},
 mapBtn(id,obj,key){const b=obj[key];if(!b||b._m)return;const [x,y]=this.map(id,b.x,b.y),h=this.get(id);obj[key]={x,y,r:b.r*(h?h.s:1),_m:1};},
 /* page buttons: the same offset and size as a CSS transform */
 dom(){for(const [id,,,k] of HUD_ITEMS){if(k!=='dom')continue;const el=document.getElementById(id);if(!el)continue;const h=this.get(id);
   const t=h?`translate(${(h.dx*W).toFixed(1)}px,${(h.dy*H).toFixed(1)}px) scale(${h.s})`:'';if(el.style.transform!==t){el.style.transform=t;el.style.transformOrigin='center';}}},
};
/* the remaining canvas pieces are whole functions */
{const _o=drawOpsHUD;drawOpsHUD=function(c){HudL.draw(c,'ops',()=>_o(c));};}
{const _m=Mission.hud.bind(Mission);Mission.hud=c=>HudL.draw(c,'ops',()=>_m(c));}
{const _t=Terr.hud.bind(Terr);Terr.hud=c=>HudL.draw(c,'radar',()=>_t(c));}
{const _e=Eco.hud.bind(Eco);Eco.hud=c=>HudL.draw(c,'eco',()=>_e(c));}
{const _c=Champ.hud.bind(Champ);Champ.hud=c=>HudL.draw(c,'talents',()=>_c(c),()=>{HudL.mapBtn('talents',Champ,'btn2');HudL.mapBtn('talents',Champ,'btn3');});}
{const _r=render;render=function(){_r();if(G)HudL.dom();};}

/* ---------- the editor ---------- */
const HudEd={
 on:false,box:null,
 /* natural bounds of each piece: draw it alone on a spare canvas and find its pixels */
 measure(){const cv2=document.createElement('canvas');cv2.width=W;cv2.height=H;const c2=cv2.getContext('2d',{willReadFrequently:true}),out={};
  const fns={vitals:()=>drawHUD(c2),timer:()=>drawHUD(c2),loot:()=>drawHUD(c2),ops:()=>{if(!G.ms||G.ms.mode==='exped')drawOpsHUD(c2);else Mission.hud(c2);},minimap:()=>{if(G.zone==='dg')drawMinimap(c2);},
   party:()=>drawPartyHUD(c2),eco:()=>Eco.hud(c2),radar:()=>Terr.hud(c2),ability:()=>Ability.hud(c2),dodge:()=>Ability.hud(c2),talents:()=>Champ.hud(c2)};
  const keep={ab:Ability.btn,dg:Dodge.btn,b2:Champ.btn2,b3:Champ.btn3};
  for(const [id,,,k] of HUD_ITEMS){
   if(k==='dom'){const el=document.getElementById(id);if(!el||getComputedStyle(el).display==='none')continue;const t=el.style.transform;el.style.transform='';const r=el.getBoundingClientRect();el.style.transform=t;out[id]=[r.left,r.top,r.width,r.height];continue;}
   c2.setTransform(1,0,0,1,0,0);c2.clearRect(0,0,W,H);HudL.only=id;try{fns[id]&&fns[id]();}catch(e){}HudL.only=null;
   const d=c2.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
   for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>16){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
   if(x1>=0)out[id]=[x0,y0,x1-x0+2,y1-y0+2];}
  Ability.btn=keep.ab;Dodge.btn=keep.dg;Champ.btn2=keep.b2;Champ.btn3=keep.b3;
  return out;},
 open(){if(!G||G.state==='ended')return;this.on=true;$('#pause').classList.remove('show');G.state='paused';this.nat=this.measure();this.ui();},
 close(){this.on=false;if(this.box)this.box.remove();this.box=null;writeSave();if(G&&G.state==='paused')setPause(true);},
 rect(id){const n=this.nat[id];if(!n)return null;const h=HudL.get(id);if(id==='cmdBtn'||id==='musBtn'){if(!h)return n;const cx=n[0]+n[2]/2,cy=n[1]+n[3]/2,w=n[2]*h.s,hh=n[3]*h.s;return [cx-w/2+h.dx*W,cy-hh/2+h.dy*H,w,hh];}
  const [x,y]=HudL.map(id,n[0],n[1]),s=h?h.s:1;return [x,y,n[2]*s,n[3]*s];},
 ui(){if(this.box)this.box.remove();const b=this.box=document.createElement('div');b.id='hudEdit';
  b.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(5,8,14,.25)';
  const items=HUD_ITEMS.filter(i=>this.nat[i[0]]);
  b.innerHTML=items.map(([id,lb])=>`<div class="he-box" data-id="${id}" style="position:absolute;border:2px dashed #e2c170;background:rgba(226,193,112,.12);border-radius:4px;cursor:move;touch-action:none"><span style="position:absolute;left:0;top:-18px;font:bold 11px Georgia,serif;color:#ffe9b0;background:#0b1422e0;padding:1px 6px;border-radius:3px;white-space:nowrap;pointer-events:none">${lb}</span></div>`).join('')+
   `<div id="hePanel" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(380px,92vw);max-height:70vh;overflow:auto;background:#0b1422f2;border:1px solid #e2c170;border-radius:8px;padding:12px 14px;font:13px Georgia,serif;color:#e9e2d0;box-shadow:0 10px 40px #000a">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="flex:1;font-size:16px;color:var(--gold);letter-spacing:.08em;cursor:move" id="heGrip">EDIT HUD ✥</b><button class="sm" id="heReset">Reset all</button><button class="sm" id="heDone">Done</button></div>
    <div style="color:#9aa3b5;font-size:12px;margin-bottom:8px">Drag any outlined piece to move it. Sliders set the size. Drag this panel's title to move it out of the way.</div>
    ${items.map(([id,lb])=>{const h=HudL.get(id),s=Math.round((h?h.s:1)*100);return `<div style="display:flex;align-items:center;gap:8px;margin:5px 0"><span style="flex:1">${lb}</span><input type="range" min="50" max="200" step="5" value="${s}" data-sz="${id}" style="width:120px;accent-color:#d9b46a"><span data-szv="${id}" style="width:40px;text-align:right;color:#ffd98a">${s}%</span><button class="sm" data-rs="${id}" title="Reset" style="padding:2px 8px">↺</button></div>`;}).join('')}
   </div>`;
  document.body.appendChild(b);this.place();
  // drag pieces
  for(const el of b.querySelectorAll('.he-box')){el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);const id=el.dataset.id,h0=Object.assign({dx:0,dy:0,s:1},HudL.get(id)),sx=e.clientX,sy=e.clientY;
    el.onpointermove=ev=>{let dx=h0.dx+(ev.clientX-sx)/W,dy=h0.dy+(ev.clientY-sy)/H;HudL.set(id,{dx,dy});const r=this.rect(id);if(r){const fx=Math.min(0,W-(r[0]+r[2]))+Math.max(0,-r[0]),fy=Math.min(0,H-(r[1]+r[3]))+Math.max(0,-r[1]);if(fx||fy)HudL.set(id,{dx:dx+fx/W,dy:dy+fy/H});}this.place();};
    el.onpointerup=()=>{el.onpointermove=null;};};}
  // move the panel itself
  {const P=b.querySelector('#hePanel'),g=b.querySelector('#heGrip');g.onpointerdown=e=>{e.preventDefault();g.setPointerCapture(e.pointerId);const r=P.getBoundingClientRect(),ox=e.clientX-r.left,oy=e.clientY-r.top;
    g.onpointermove=ev=>{P.style.transform='none';P.style.left=clamp(ev.clientX-ox,0,W-r.width)+'px';P.style.top=clamp(ev.clientY-oy,0,H-40)+'px';};g.onpointerup=()=>{g.onpointermove=null;};};}
  for(const r of b.querySelectorAll('[data-sz]'))r.oninput=()=>{const id=r.dataset.sz;HudL.set(id,{s:r.value/100});b.querySelector(`[data-szv="${id}"]`).textContent=r.value+'%';this.place();};
  for(const r of b.querySelectorAll('[data-rs]'))r.onclick=()=>{const id=r.dataset.rs;if(save.hud)delete save.hud[id];b.querySelector(`[data-sz="${id}"]`).value=100;b.querySelector(`[data-szv="${id}"]`).textContent='100%';this.place();};
  b.querySelector('#heReset').onclick=()=>{save.hud={};this.ui();};
  b.querySelector('#heDone').onclick=()=>this.close();
  for(const el of b.querySelectorAll('input,button'))el.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});},
 place(){if(!this.box)return;for(const el of this.box.querySelectorAll('.he-box')){const r=this.rect(el.dataset.id);if(!r)continue;el.style.left=r[0]-3+'px';el.style.top=r[1]-3+'px';el.style.width=r[2]+6+'px';el.style.height=r[3]+6+'px';}},
};
addEventListener('keydown',e=>{if(HudEd.on&&e.key==='Escape'){e.stopImmediatePropagation();HudEd.close();}},true);
addEventListener('resize',()=>{if(HudEd.on){HudEd.nat=HudEd.measure();HudEd.place();}});
/* entry points: a button in the pause menu, and a reset in Settings */
{const r=document.getElementById('resume');if(r&&!document.getElementById('hudEdBtn')){const b=document.createElement('button');b.className='sm';b.id='hudEdBtn';b.textContent='Edit HUD';b.onclick=()=>HudEd.open();r.parentNode.appendChild(b);}}
{const sb=document.querySelector('#settings .box'),dz=sb&&sb.querySelector('.sr-danger');if(sb&&!document.getElementById('hudReset')){const d=document.createElement('div');d.className='sr-set';d.style.display='block';
  d.innerHTML='<b>HUD layout</b><small style="display:block;margin:2px 0 8px">Move and resize HUD pieces from the pause menu during a run (Esc → Edit HUD).</small><button class="sm" id="hudReset">Reset HUD layout</button>';
  sb.insertBefore(d,dz||null);d.querySelector('#hudReset').onclick=()=>{save.hud={};writeSave();toast('HUD layout reset');};}}
