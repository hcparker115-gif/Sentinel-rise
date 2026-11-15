def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
# load sprites
ed('10_core.js',"function loadImg(key,src,cb){","const DEFSPR=['d_pal','d_palwalk','d_watch','d_stone','d_stonestair','d_stonetower','d_spikes','d_ballista','d_shelter','d_mantlet'];\nfunction loadImg(key,src,cb){")
ed('59a_admin.js',"setTimeout(()=>Admin.init(),0);","setTimeout(()=>Admin.init(),0);\nDEFSPR.forEach(n=>loadImg('d:'+n,'assets/w/'+n+'.webp'));")
# wall direction: wall lines pass their heading; single pieces (AI rings) take it from the nearest wall piece, else the tangent around the base
ed('54f_base.js'," wallLine(a,b){"," wallLine(a,b){Squad._dir=Math.atan2(b.y-a.y,b.x-a.x);try{return this._wl(a,b);}finally{Squad._dir=null;}},\n _wl(a,b){")
ed('54_squad.js',"if(pad)pad.used=s;ms.structs.push(s);","if(pad)pad.used=s;if(T.wall)s.dir=wallDir(s);ms.structs.push(s);")
ed('54_squad.js',"function drawDef(c,s){",r"""function wallDir(s){if(Squad._dir!=null)return Squad._dir;let nb=null,bd=62;for(const o of G.ms.structs){if(!TOWERS[o.type]||!TOWERS[o.type].wall||o.dead)continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<bd){bd=d;nb=o;}}
 if(nb){const a=Math.atan2(s.y-nb.y,s.x-nb.x);if(nb.dir==null)nb.dir=a;return a;}const b=typeof TC!=='undefined'?TC:{x:0,y:0};return Math.atan2(s.x-b.x,-(s.y-b.y));}
/* a wall section drawn along its line: the sprite's base follows the line, posts stay upright */
function drawWallSpr(c,s,im,len,hgt){let a=s.dir||0;let dx=Math.cos(a),dy=Math.sin(a);if(dx<0){dx=-dx;dy=-dy;}
 let ux=dx*len,uy=dy*len;const minW=16;if(ux<minW){const k=minW/Math.max(ux,1e-3);ux=minW;uy=Math.max(-len,Math.min(len,uy));}
 const h=hgt,W=im.width,H=im.height;c.save();c.transform(ux/W,uy/W,0,h/H,s.x-ux/2,s.y-uy/2-h+h*.06);c.drawImage(im,0,0);c.restore();}
function drawDef(c,s){const im=n=>{const i=IMG['d:'+n];return i&&i.ok?i:null;},T=s.type;
 const stone=T!=='wall'||s.stone;
 if(T==='walltower'){const I=im('d_stonetower');if(I){c.save();shadow(c,s.x,s.y+3,30,10,.4);const h=78,w=I.width*h/I.height;c.drawImage(I,s.x-w/2,s.y-h+4,w,h);c.restore();if(s.flash>0){c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(s.x-w/2,s.y-h,w,h);c.globalAlpha=1;}defHp(c,s);return;}}
 else{const I=im(T==='parapet'?(stone?'d_stonestair':'d_palwalk'):stone?'d_stone':'d_pal');
  if(I){shadow(c,s.x,s.y+2,22,7,.32);drawWallSpr(c,s,I,40,stone?34:40);
   if(T==='parapet'){c.fillStyle='#3a4a6a';c.strokeStyle='#141018';c.lineWidth=1.2;c.beginPath();c.arc(s.x-3,s.y-45,4,0,TAU);c.fill();c.fillRect(s.x-6,s.y-42,7,7);c.strokeStyle='#6a4a2c';c.lineWidth=1.6;c.beginPath();c.arc(s.x+3,s.y-43,6,-1.2,1.2);c.stroke();}
   if(T==='catapult'){const x=s.x,y=s.y-6;c.strokeStyle='#141018';c.lineWidth=1.4;c.fillStyle='#6a4a2c';c.fillRect(x-12,y-40,24,6);c.strokeRect(x-12,y-40,24,6);c.strokeStyle='#5a3a1e';c.lineWidth=3;c.beginPath();c.moveTo(x-6,y-40);c.lineTo(x+10,y-60);c.stroke();c.fillStyle='#8a8f98';c.beginPath();c.arc(x+11,y-62,4,0,TAU);c.fill();}
   if(s.flash>0){c.globalAlpha=.3;c.fillStyle='#fff';c.fillRect(s.x-20,s.y-40,40,40);c.globalAlpha=1;}defHp(c,s);return;}}
 drawDefOld(c,s);}
function defHp(c,s){if(s.hp<s.maxhp){const x=s.x,y=s.y;c.fillStyle='#000a';c.fillRect(x-16,y+5,32,3);c.fillStyle='#e8c060';c.fillRect(x-16,y+5,32*s.hp/s.maxhp,3);}}
function drawDefOld(c,s){""")
# painted towers
ed('54_squad.js',"function drawStruct(c,s){if(FIELD[s.type]){drawField(c,s);return;}if(DEF[s.type]){drawDef(c,s);return;}",
 r"""const TSPR={arrow:['d_watch',92],barricade:['d_spikes',40],ballista:['d_ballista',52],outpost:['d_shelter',60]};
function drawStruct(c,s){if(FIELD[s.type]){drawField(c,s);return;}if(DEF[s.type]){drawDef(c,s);return;}
 const sp=TSPR[s.type],I=sp&&IMG['d:'+sp[0]];
 if(I&&I.ok){const h=sp[1],w=I.width*h/I.height,x=s.x,y=s.y;shadow(c,x,y+2,w*.36,Math.max(6,h*.09),.36);
  if(s.type==='barricade'&&s.dir!=null&&Math.abs(Math.sin(s.dir))>.75){c.save();c.translate(x,y);c.scale(.8,1);c.drawImage(I,-w/2,-h+4,w,h);c.restore();}else c.drawImage(I,x-w/2,y-h+4,w,h);
  if(s.type==='outpost'){c.strokeStyle='#141018';c.lineWidth=1.4;c.fillStyle='#5a4028';c.fillRect(x+w*.32,y-h-34,3,40);c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x+w*.32+3,y-h-32);c.lineTo(x+w*.32+28,y-h-25+Math.sin(G.clk*3)*2);c.lineTo(x+w*.32+3,y-h-16);c.closePath();c.fill();c.stroke();}
  if(s.flash>0){c.globalAlpha=.35;c.fillStyle='#fff';c.fillRect(x-w/2,y-h,w,h);c.globalAlpha=1;}
  if(s.hp<s.maxhp){c.fillStyle='#000a';c.fillRect(x-18,y+6,36,4);c.fillStyle=s.hp/s.maxhp>.4?'#7de08a':'#e0704a';c.fillRect(x-18,y+6,36*s.hp/s.maxhp,4);}
  return;}""")
