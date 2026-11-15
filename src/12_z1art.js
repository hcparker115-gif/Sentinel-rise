/* ===== Z01 Beaconward Fields — original sprites drawn in code, art-directed from the zone reference sheet =====
   Palette (atlas): meadow #7A8543, limestone #C7BC9E, graphite #34414A, Beacon blue #6ECFFF.
   Everything is painted once into offscreen canvases at load; ground-centre pivots match the sheet's kit. */
(function(){
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const sh=(h,k)=>{const a=hx(h);return '#'+a.map(v=>Math.round(clamp(k<1?v*k:v+(255-v)*(k-1),0,255)).toString(16).padStart(2,'0')).join('');};
const INK='rgba(32,24,16,.55)';
function poly(c,pts,fill,stroke,lw){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke();}}
/* a face drawn in local coords: x 0..w, y -h..0 (y up is negative) */
function stoneRect(c,w,h,col,r,bw,bh){
 const rows=Math.max(1,Math.round(h/bh));const rh=h/rows;
 for(let j=0;j<rows;j++){const n=Math.max(1,Math.round(w/bw)),off=(j%2)*.5*(w/n);
  for(let i=-1;i<n;i++){let x0=i*(w/n)+off,x1=x0+w/n;x0=Math.max(0,x0);x1=Math.min(w,x1);if(x1-x0<1.5)continue;
   const k=.86+r()*.28;c.fillStyle=sh(col,k);c.fillRect(x0,-h+j*rh,x1-x0,rh);
   c.fillStyle='rgba(255,255,255,'+(.05+r()*.08)+')';c.fillRect(x0,-h+j*rh,x1-x0,1.2);
   c.strokeStyle='rgba(40,34,26,.4)';c.lineWidth=.8;c.strokeRect(x0+.4,-h+j*rh+.4,x1-x0-.8,rh-.8);}}
}
function woodRect(c,w,h,col,r,vertical){
 const n=Math.max(2,Math.round((vertical?w:h)/9));
 for(let i=0;i<n;i++){const k=.82+r()*.32;c.fillStyle=sh(col,k);
  if(vertical)c.fillRect(i*w/n,-h,w/n+.5,h);else c.fillRect(0,-h+i*h/n,w,h/n+.5);
  c.strokeStyle='rgba(30,18,8,.45)';c.lineWidth=.9;c.beginPath();if(vertical){c.moveTo(i*w/n,-h);c.lineTo(i*w/n,0);}else{c.moveTo(0,-h+i*h/n);c.lineTo(w,-h+i*h/n);}c.stroke();}
}
/* isometric block: footprint diamond half-width a / half-depth b, height h, centred at (cx,by) on the ground */
function block(c,cx,by,a,b,h,col,r,tex,o){
 o=o||{};const bw=o.bw||16,bh=o.bh||11;
 c.save();c.translate(cx-a,by);c.transform(1,b/a,0,1,0,0);c.beginPath();c.rect(0,-h,a,h);c.clip();
 if(tex==='wood')woodRect(c,a,h,col,r,true);else stoneRect(c,a,h,sh(col,1.0),r,bw,bh);
 if(o.left)o.left(c,a,h);c.restore();
 c.save();c.translate(cx,by+b);c.transform(1,-b/a,0,1,0,0);c.beginPath();c.rect(0,-h,a,h);c.clip();
 if(tex==='wood')woodRect(c,a,h,sh(col,.72),r,true);else stoneRect(c,a,h,sh(col,.74),r,bw,bh);
 if(o.right)o.right(c,a,h);c.restore();
 const ty=by-h;poly(c,[[cx-a,ty],[cx,ty-b],[cx+a,ty],[cx,ty+b]],sh(col,1.18),INK,1);
 if(tex!=='wood'){c.save();c.beginPath();c.moveTo(cx-a,ty);c.lineTo(cx,ty-b);c.lineTo(cx+a,ty);c.lineTo(cx,ty+b);c.closePath();c.clip();c.strokeStyle='rgba(60,52,40,.28)';c.lineWidth=.8;for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(cx+i*a/3,ty-b);c.lineTo(cx+i*a/3+a,ty);c.stroke();c.beginPath();c.moveTo(cx+i*a/3,ty+b);c.lineTo(cx+i*a/3+a,ty);c.stroke();}c.restore();}
 else{c.save();c.beginPath();c.moveTo(cx-a,ty);c.lineTo(cx,ty-b);c.lineTo(cx+a,ty);c.lineTo(cx,ty+b);c.closePath();c.clip();c.strokeStyle='rgba(30,18,8,.35)';c.lineWidth=.9;for(let i=-4;i<=4;i++){c.beginPath();c.moveTo(cx-a+(i+4)*a/4,ty+b*(1-(i+4)/4));c.lineTo(cx+(i+4)*a/4,ty-b*(1-(i+4)/4)+0);c.stroke();}c.restore();}
 c.strokeStyle='rgba(20,16,10,.5)';c.lineWidth=1;c.beginPath();c.moveTo(cx-a,by);c.lineTo(cx,by+b);c.lineTo(cx+a,by);c.moveTo(cx,by+b);c.lineTo(cx,by+b-h);c.stroke();
 if(o.trim){c.strokeStyle=o.trim;c.lineWidth=1.6;c.beginPath();c.moveTo(cx-a,ty);c.lineTo(cx,ty+b);c.lineTo(cx+a,ty);c.stroke();}
}
function tufts(c,x,y,w,r,n,col){c.lineCap='round';for(let i=0;i<n;i++){const px=x+(r()-.5)*w,py=y+(r()-.5)*4,hh=5+r()*8;c.strokeStyle=sh(col||'#7A8543',.7+r()*.6);c.lineWidth=1.4;c.beginPath();c.moveTo(px,py);c.lineTo(px+(r()-.5)*5,py-hh);c.stroke();}}
function leaves(c,cx,cy,rx,ry,pal,r,n,bias){
 for(let p=0;p<pal.length;p++){const m=1-p*.13,ox=-p*rx*.09*(bias||1),oy=-p*ry*.1*(bias||1);
  for(let i=0;i<n;i++){const a=r()*6.283,u=Math.sqrt(r())*m,x=cx+ox+Math.cos(a)*rx*u,y=cy+oy+Math.sin(a)*ry*u,s=8+r()*8;
   c.save();c.translate(x,y);c.rotate(r()*3);c.fillStyle=sh(pal[p],.9+r()*.2);c.beginPath();c.ellipse(0,0,s,s*.62,0,0,6.283);c.fill();c.restore();}}
}
function canopy(c,cx,cy,rx,ry,pal,r,n){
 c.save();c.fillStyle='rgba(20,28,10,.55)';c.beginPath();c.ellipse(cx,cy+ry*.18,rx*1.02,ry*1.02,0,0,6.283);c.fill();c.restore();
 leaves(c,cx,cy,rx,ry,pal,r,n);
 c.strokeStyle='rgba(30,38,14,.45)';c.lineWidth=1.2;c.beginPath();c.ellipse(cx,cy+ry*.14,rx*.98,ry*.98,0,.15,Math.PI-.15);c.stroke();
}
function groundShadow(c,x,y,rx,ry,a){c.save();c.fillStyle='rgba(20,22,10,'+(a||.28)+')';c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);c.fill();c.restore();}
function star8(c,x,y,R,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,q=i%2?r:R;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.closePath();c.fill();}
function bannerShape(c,x,y,w,h,r,sw){
 c.save();c.fillStyle='#2f58a6';c.strokeStyle='#c9a85a';c.lineWidth=1.8;
 c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+sw);c.lineTo(x+w,y+h+sw);c.lineTo(x+w/2,y+h-8+sw);c.lineTo(x,y+h);c.closePath();c.fill();c.stroke();
 const g=c.createLinearGradient(x,y,x+w,y);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,40,.25)');c.fillStyle=g;c.fill();
 star8(c,x+w/2,y+h*.34+sw/2,w*.3,w*.1,'#f4efe0');c.restore();
}
function lanternTop(c,x,y,s){ // caged lantern with warm glow
 const g=c.createRadialGradient(x,y,1,x,y,26*s);g.addColorStop(0,'rgba(255,200,90,.7)');g.addColorStop(1,'rgba(255,160,40,0)');c.fillStyle=g;c.fillRect(x-30*s,y-30*s,60*s,60*s);
 c.fillStyle='#3a2c1c';poly(c,[[x-9*s,y-12*s],[x,y-20*s],[x+9*s,y-12*s]],'#3a2c1c');c.fillRect(x-7*s,y+11*s,14*s,3*s);
 const gg=c.createLinearGradient(x,y-12*s,x,y+11*s);gg.addColorStop(0,'#ffe9a0');gg.addColorStop(1,'#ff9a2c');c.fillStyle=gg;c.fillRect(x-6*s,y-12*s,12*s,23*s);
 c.strokeStyle='#2c2016';c.lineWidth=1.3;c.strokeRect(x-6*s,y-12*s,12*s,23*s);c.beginPath();c.moveTo(x,y-12*s);c.lineTo(x,y+11*s);c.moveTo(x-6*s,y);c.lineTo(x+6*s,y);c.stroke();
 c.strokeStyle='#c9a85a';c.beginPath();c.arc(x,y-22*s,3*s,0,6.283);c.stroke();
}
const PAL={grass:'#7A8543',lime:'#C7BC9E',graph:'#34414A',blue:'#6ECFFF',wood:'#8a5a30',stone:'#a8a493'};
const S={};
/* ---------- oak ---------- */
S.oak=()=>{const c=mk(213,192),x=c.getContext('2d'),r=mulberry(11);x.translate(0,19);
 groundShadow(x,108,168,70,10,.3);
 x.fillStyle='#6a4a2a';x.beginPath();x.moveTo(84,168);x.bezierCurveTo(92,150,96,128,98,100);x.lineTo(118,100);x.bezierCurveTo(120,128,124,150,138,168);x.bezierCurveTo(124,164,116,166,110,160);x.bezierCurveTo(102,166,94,164,84,168);x.fill();
 x.fillStyle='rgba(255,220,160,.2)';x.beginPath();x.moveTo(92,160);x.bezierCurveTo(98,140,100,120,102,100);x.lineTo(108,100);x.bezierCurveTo(106,124,104,144,102,162);x.fill();
 x.strokeStyle='rgba(30,18,8,.5)';x.lineWidth=1.3;for(let i=0;i<7;i++){const px=98+r()*20;x.beginPath();x.moveTo(px,104+r()*10);x.bezierCurveTo(px+3,125,px-3,140,px+(r()-.5)*8,162);x.stroke();}
 x.strokeStyle='#5a3d22';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(104,112);x.lineTo(60,84);x.moveTo(112,112);x.lineTo(158,86);x.stroke();
 const P=['#4e5e24','#76862f','#a2b043','#d2c14e'];
 canopy(x,50,76,46,34,P,r,60);canopy(x,164,78,46,34,P,r,60);canopy(x,106,52,86,46,P,r,130);
 leaves(x,100,40,60,26,['#cfc24c','#e4d462'],r,26,1.4);
 tufts(x,106,166,120,r,26);x.fillStyle='#8a867a';x.beginPath();x.ellipse(136,166,8,4.5,0,0,6.283);x.fill();return c;};
/* ---------- birch ---------- */
S.birch=()=>{const c=mk(105,194),x=c.getContext('2d'),r=mulberry(23);x.translate(0,19);
 groundShadow(x,54,170,34,6,.28);
 x.fillStyle='#ece7d6';x.beginPath();x.moveTo(46,170);x.bezierCurveTo(48,140,50,110,50,70);x.lineTo(58,70);x.bezierCurveTo(58,110,58,140,62,170);x.closePath();x.fill();
 x.fillStyle='rgba(120,100,70,.25)';x.fillRect(55,72,3,98);
 x.fillStyle='#2a2620';for(let i=0;i<9;i++){const y=80+i*10+r()*4;x.fillRect(48+r()*4,y,4+r()*4,2+r()*2);}
 x.strokeStyle='#cfc9b4';x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(52,100);x.lineTo(28,70);x.moveTo(56,92);x.lineTo(80,62);x.stroke();
 const P=['#a9a23a','#cbbf45','#e8d95a','#f6ea86'];
 canopy(x,30,60,26,26,P,r,34);canopy(x,78,56,26,28,P,r,34);canopy(x,54,40,40,36,P,r,60);
 tufts(x,54,170,60,r,16);return c;};
/* ---------- wheat clump (crop edge) ---------- */
S.wheat=()=>{const c=mk(120,84),x=c.getContext('2d'),r=mulberry(149);
 groundShadow(x,60,78,52,6,.25);x.lineCap='round';
 for(let i=0;i<46;i++){const px=8+r()*104,py=70+r()*8,hgt=36+r()*26,lean=(r()-.5)*14;
  x.strokeStyle=sh('#a8924a',.8+r()*.4);x.lineWidth=1.4;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+lean*.3,py-hgt*.6,px+lean,py-hgt);x.stroke();
  x.fillStyle=sh('#e0b840',.85+r()*.35);x.save();x.translate(px+lean,py-hgt);x.rotate(lean*.05);for(let k=0;k<5;k++){x.beginPath();x.ellipse((k%2?2.4:-2.4),k*-4.6,2.6,4.2,0,0,6.283);x.fill();}x.restore();}
 return c;};
/* ---------- fieldstone ---------- */
S.stone=()=>{const c=mk(110,73),x=c.getContext('2d'),r=mulberry(31);
 groundShadow(x,56,68,48,6,.28);
 const rock=(cx,by,w,h,k)=>{const L=[[cx-w/2,by],[cx-w*.42,by-h*.62],[cx-w*.12,by-h],[cx+w*.3,by-h*.88],[cx+w/2,by-h*.35],[cx+w*.45,by]];
  poly(x,L,sh('#8d8c85',k),INK,1.2);poly(x,[L[1],L[2],L[3],[cx+w*.1,by-h*.5],[cx-w*.25,by-h*.42]],sh('#b6b4a6',k),null);
  poly(x,[[cx+w*.1,by-h*.5],L[3],L[4],L[5],[cx+w*.1,by]],sh('#6c6b66',k),null);
  x.strokeStyle='rgba(30,26,20,.5)';x.lineWidth=1;x.beginPath();x.moveTo(cx-w*.25,by-h*.42);x.lineTo(cx+w*.1,by-h*.5);x.lineTo(cx+w*.1,by);x.stroke();
  x.fillStyle='rgba(122,133,67,.7)';for(let i=0;i<5;i++){x.beginPath();x.ellipse(cx-w*.3+r()*w*.5,by-h*.12-r()*4,3+r()*3,1.8,0,0,6.283);x.fill();}};
 rock(40,66,58,46,1);rock(78,68,40,28,.95);rock(24,69,24,16,.9);tufts(x,56,70,100,r,18);return c;};
/* ---------- fence ---------- */
S.fence=()=>{const c=mk(135,91),x=c.getContext('2d'),r=mulberry(41);
 groundShadow(x,68,84,60,6,.25);
 const post=(px,py,h)=>{x.fillStyle='#7c4f27';x.fillRect(px-7,py-h,14,h);x.fillStyle='#a8723e';x.fillRect(px-7,py-h,5,h);x.fillStyle='rgba(30,18,8,.4)';x.fillRect(px+3,py-h,4,h);x.fillStyle='#b5834d';poly(x,[[px-8,py-h],[px,py-h-5],[px+8,py-h],[px,py-h+4]],'#b5834d',INK,1);x.strokeStyle=INK;x.strokeRect(px-7,py-h,14,h);};
 const rail=(y0,y1)=>{x.fillStyle='#8f5e30';poly(x,[[18,y0],[117,y1],[117,y1+11],[18,y0+11]],'#946136',INK,1);x.strokeStyle='rgba(255,220,160,.25)';x.beginPath();x.moveTo(20,y0+2);x.lineTo(115,y1+2);x.stroke();x.strokeStyle='rgba(30,18,8,.35)';for(let i=0;i<5;i++){const px=26+i*20;x.beginPath();x.moveTo(px,y0+(y1-y0)*(px-18)/99+3);x.lineTo(px+6,y0+(y1-y0)*(px-12)/99+7);x.stroke();}};
 post(20,84,64);rail(34,24);rail(56,46);post(116,76,64);
 x.fillStyle='#4a4c4a';for(const [px,py] of [[20,36],[20,58],[116,26],[116,48]]){x.beginPath();x.arc(px,py,1.6,0,6.283);x.fill();}
 for(const [px,py,w] of [[50,86,16],[94,82,12]]){x.fillStyle='#8d8c85';x.beginPath();x.ellipse(px,py,w/2,4,0,0,6.283);x.fill();}
 tufts(x,68,84,130,r,28);return c;};
/* ---------- wagon ---------- */
S.wagon=()=>{const c=mk(163,117),x=c.getContext('2d'),r=mulberry(53);
 groundShadow(x,86,108,64,8,.28);
 // broken planks on the ground
 x.fillStyle='#9a6a3a';for(const [px,py,rot] of [[22,100,-.3],[44,106,.1],[16,110,.2]]){x.save();x.translate(px,py);x.rotate(rot);x.fillRect(-20,-3,40,6);x.strokeStyle=INK;x.strokeRect(-20,-3,40,6);x.restore();}
 // bed
 block(x,86,92,48,20,26,'#8d5b2e',r,'wood');
 x.strokeStyle='#4a4c52';x.lineWidth=2.2;x.beginPath();x.moveTo(40,92);x.lineTo(40,66);x.moveTo(86,112);x.lineTo(86,86);x.stroke();
 // broken side rail
 x.strokeStyle='#7a4c24';x.lineWidth=5;x.beginPath();x.moveTo(44,64);x.lineTo(70,54);x.lineTo(98,56);x.stroke();
 // wheel
 const wx=124,wy=82;x.fillStyle='#6a4220';x.beginPath();x.ellipse(wx,wy,22,28,0,0,6.283);x.fill();x.strokeStyle='#2a1c10';x.lineWidth=2;x.stroke();
 x.fillStyle='#8b5a2b';x.beginPath();x.ellipse(wx-2,wy,20,26,0,0,6.283);x.fill();x.fillStyle='#3a2616';x.beginPath();x.ellipse(wx-2,wy,13,18,0,0,6.283);x.fill();
 x.strokeStyle='#a8723e';x.lineWidth=3;for(let i=0;i<6;i++){const a=i*Math.PI/3+.2;x.beginPath();x.moveTo(wx-2,wy);x.lineTo(wx-2+Math.cos(a)*18,wy+Math.sin(a)*23);x.stroke();}
 x.fillStyle='#4a4c52';x.beginPath();x.ellipse(wx-2,wy,5,6,0,0,6.283);x.fill();
 // tongue
 x.strokeStyle='#7a4c24';x.lineWidth=5;x.beginPath();x.moveTo(40,100);x.lineTo(6,92);x.stroke();
 tufts(x,86,112,150,r,18);return c;};
/* ---------- crate ---------- */
S.crate=()=>{const c=mk(108,90),x=c.getContext('2d'),r=mulberry(61);
 groundShadow(x,54,80,46,7,.3);
 block(x,54,76,40,20,46,'#9a6a38',r,'wood',{trim:'#5a5e62'});
 x.strokeStyle='#5d6166';x.lineWidth=3;x.beginPath();x.moveTo(14,76);x.lineTo(14,32);x.moveTo(54,96-20);x.lineTo(54,52);x.moveTo(94,76);x.lineTo(94,32);x.stroke();
 x.fillStyle='#6c7076';for(const [px,py] of [[14,34],[94,34],[54,54]]){x.fillRect(px-4,py,8,8);}
 x.strokeStyle='#5d6166';x.lineWidth=2.4;x.beginPath();x.moveTo(24,32);x.lineTo(54,46);x.lineTo(84,32);x.stroke();return c;};
/* ---------- lantern on a limestone post ---------- */
S.lantern=()=>{const c=mk(70,134),x=c.getContext('2d'),r=mulberry(71);
 groundShadow(x,35,126,26,5,.3);
 block(x,35,122,22,10,50,PAL.lime,r,'stone',{bw:11,bh:9,trim:'#c9a85a'});
 block(x,35,72,15,7,8,sh(PAL.lime,1.05),r,'stone',{bw:9,bh:8,trim:'#c9a85a'});
 lanternTop(x,35,50,1.1);tufts(x,35,126,50,r,10);return c;};
/* ---------- banner pole ---------- */
S.banner=()=>{const c=mk(86,217),x=c.getContext('2d'),r=mulberry(83);
 groundShadow(x,32,208,26,5,.3);
 block(x,32,206,20,9,18,PAL.lime,r,'stone',{bw:11,bh:9,trim:'#c9a85a'});
 x.fillStyle='#6a4524';x.fillRect(29,24,6,176);x.fillStyle='rgba(255,220,160,.28)';x.fillRect(29,24,2,176);
 x.fillStyle='#c9a85a';poly(x,[[32,2],[38,22],[32,18],[26,22]],'#d8b866',INK,1);x.beginPath();x.arc(32,24,4,0,6.283);x.fill();
 x.fillStyle='#6a4524';x.fillRect(30,38,48,5);x.fillStyle='#c9a85a';x.beginPath();x.arc(80,40,3.5,0,6.283);x.fill();
 bannerShape(x,44,43,30,86,r,4);tufts(x,32,208,50,r,10);return c;};
/* ---------- Recall Anchor (grounded stone base + two slabs + Beacon crystal) ---------- */
S.anchor=()=>{const c=mk(278,260),x=c.getContext('2d'),r=mulberry(97),cx=139;let cy=196;
 groundShadow(x,cx,cy+10,132,36,.3);
 const tier=(rx,h,col,seg)=>{const ry=rx*.42;
  x.fillStyle=sh(col,.62);x.beginPath();x.ellipse(cx,cy+h,rx,ry,0,0,6.283);x.fill();x.fillRect(cx-rx,cy,rx*2,h);x.beginPath();x.ellipse(cx,cy+h,rx,ry,0,0,Math.PI);x.fill();
  x.fillStyle=sh(col,.78);x.beginPath();x.rect(cx-rx,cy,rx*2,h);x.fill();
  x.beginPath();x.ellipse(cx,cy+h,rx,ry,0,0,Math.PI);x.fillStyle=sh(col,.78);x.fill();
  x.fillStyle=sh(col,1.02);x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.fill();x.strokeStyle=INK;x.lineWidth=1.2;x.stroke();
  x.strokeStyle='rgba(50,44,34,.5)';x.lineWidth=1;for(let i=0;i<seg;i++){const a=i*6.283/seg;x.beginPath();x.moveTo(cx+Math.cos(a)*rx*.8,cy+Math.sin(a)*ry*.8);x.lineTo(cx+Math.cos(a)*rx,cy+Math.sin(a)*ry);x.stroke();}
  x.strokeStyle='#c9a85a';x.lineWidth=1.5;x.beginPath();x.ellipse(cx,cy,rx*.97,ry*.97,0,0,6.283);x.stroke();};
 tier(132,12,PAL.lime,26);cy-=8;tier(104,12,sh(PAL.lime,.97),22);cy-=8;tier(78,12,PAL.lime,16);
 // gold inlay ring + notches
 x.strokeStyle='#c9a85a';x.lineWidth=2;x.beginPath();x.ellipse(cx,cy,60,25,0,0,6.283);x.stroke();
 x.fillStyle=PAL.blue;for(let i=0;i<8;i++){const a=i*Math.PI/4+.3;x.globalAlpha=.8;x.fillRect(cx+Math.cos(a)*62-3,cy+Math.sin(a)*26-1.5,6,3);}x.globalAlpha=1;
 // slabs
 const slab=(dir)=>{const s=dir;const p=[[cx+s*6,cy+8],[cx+s*50,cy+2],[cx+s*40,cy-140],[cx+s*22,cy-172],[cx+s*8,cy-136]];
  poly(x,p,s<0?'#9aa0a4':'#6f757c',INK,1.4);poly(x,[[cx+s*6,cy+8],[cx+s*8,cy-136],[cx+s*22,cy-172],[cx+s*30,cy-136],[cx+s*28,cy+6]],s<0?'#b3b8bb':'#868c93',null);
  x.strokeStyle='#d6b85f';x.lineWidth=2.2;x.beginPath();x.moveTo(cx+s*8,cy-136);x.lineTo(cx+s*22,cy-172);x.lineTo(cx+s*40,cy-140);x.lineTo(cx+s*50,cy+2);x.stroke();
  x.strokeStyle='rgba(40,40,46,.4)';x.lineWidth=1;for(let i=0;i<8;i++){const yy=cy-14-i*17;x.beginPath();x.moveTo(cx+s*8,yy);x.lineTo(cx+s*(34+i),yy+4);x.stroke();}};
 slab(1);slab(-1);
 // crystal
 const g=x.createLinearGradient(cx,cy-160,cx,cy-20);g.addColorStop(0,'#eaf8ff');g.addColorStop(.45,'#6ECFFF');g.addColorStop(1,'#2a78d8');
 x.save();x.shadowColor='#6ECFFF';x.shadowBlur=18;poly(x,[[cx,cy-150],[cx+17,cy-100],[cx,cy-34],[cx-17,cy-100]],g,'#bfeaff',1.2);x.restore();
 poly(x,[[cx,cy-150],[cx+17,cy-100],[cx+2,cy-100]],'rgba(255,255,255,.7)',null);
 // blue ring hint
 x.strokeStyle='rgba(110,207,255,.75)';x.lineWidth=2.4;x.beginPath();x.ellipse(cx,cy-24,40,13,0,0,6.283);x.stroke();return c;};
/* ---------- supply post (tent, wall, crates, banners, lantern) ---------- */
S.supply=()=>{const c=mk(330,215),x=c.getContext('2d'),r=mulberry(109);
 groundShadow(x,170,186,150,26,.28);
 // limestone paving
 poly(x,[[26,168],[170,128],[316,168],[170,214]],sh(PAL.lime,.96),INK,1.2);
 x.save();x.beginPath();x.moveTo(26,168);x.lineTo(170,128);x.lineTo(316,168);x.lineTo(170,214);x.closePath();x.clip();x.strokeStyle='rgba(70,60,46,.4)';x.lineWidth=1;
 for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(170+i*18-80,128+(i*0));x.lineTo(170+i*18+60,214);x.stroke();x.beginPath();x.moveTo(170+i*18+80,128);x.lineTo(170+i*18-60,214);x.stroke();}x.restore();
 // low wall + lantern post (left)
 block(x,58,172,40,15,26,PAL.lime,r,'stone',{bw:13,bh:9,trim:'#c9a85a'});
 block(x,52,160,16,7,34,PAL.lime,r,'stone',{bw:9,bh:8,trim:'#c9a85a'});lanternTop(x,52,106,.95);
 // banner poles (back)
 for(const px of [96,128]){x.fillStyle='#6a4524';x.fillRect(px-2,10,4,100);x.fillStyle='#c9a85a';poly(x,[[px,0],[px+4,12],[px,10],[px-4,12]],'#d8b866',INK,1);}
 bannerShape(x,76,22,26,58,r,3);bannerShape(x,134,22,24,54,r,3);
 // tent back panel and interior
 poly(x,[[112,122],[116,74],[252,74],[256,122]],'#2a2118',null);
 for(const [bx,by,a,b,h] of [[150,138,20,9,22],[188,140,20,9,22],[168,128,20,9,26]])block(x,bx,by,a,b,h,'#7d5a2e',r,'wood',{trim:'#4a4c52'});
 // poles
 for(const px of [112,254]){x.fillStyle='#8a5a30';x.fillRect(px-3,76,6,64);x.fillStyle='#c9a85a';x.beginPath();x.arc(px,76,4,0,6.283);x.fill();}
 // roof: cream sides, blue front panel with star
 poly(x,[[96,100],[180,42],[266,100],[266,122],[96,122]],'#e4dcc0',INK,1.4);
 poly(x,[[128,122],[180,42],[236,122]],'#2f58a6',INK,1.2);
 x.save();x.beginPath();x.moveTo(128,122);x.lineTo(180,42);x.lineTo(236,122);x.closePath();x.clip();const g=x.createLinearGradient(128,0,236,0);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(0,0,50,.25)');x.fillStyle=g;x.fillRect(128,40,110,90);x.restore();
 star8(x,182,92,17,6,'#f4efe0');
 x.strokeStyle='#c9a85a';x.lineWidth=1.8;x.beginPath();x.moveTo(96,100);x.lineTo(180,42);x.lineTo(266,100);x.stroke();x.fillStyle='#c9a85a';x.beginPath();x.arc(180,40,4.5,0,6.283);x.fill();
 for(let i=0;i<9;i++){const px=96+i*19;x.fillStyle=i%2?'#e4dcc0':'#2f58a6';x.beginPath();x.arc(px+9.5,122,9.5,0,Math.PI);x.fill();x.strokeStyle=INK;x.lineWidth=.8;x.stroke();}
 // crates (front right)
 block(x,282,176,24,11,30,'#9a6a38',r,'wood',{trim:'#5a5e62'});block(x,302,166,18,8,24,'#8d5b2e',r,'wood',{trim:'#5a5e62'});
 block(x,284,150,14,7,16,'#a8a493',r,'stone',{bw:9,bh:8});
 block(x,236,184,15,7,16,'#7d5a2e',r,'wood',{trim:'#4a4c52'});
 tufts(x,70,184,40,r,8);return c;};
/* ---------- broken watchtower ---------- */
S.tower=()=>{const c=mk(305,308),x=c.getContext('2d'),r=mulberry(131);
 groundShadow(x,152,284,138,18,.3);
 const rub=(cx,by,w,h,k)=>{poly(x,[[cx-w/2,by],[cx-w*.35,by-h*.7],[cx,by-h],[cx+w*.4,by-h*.6],[cx+w/2,by]],sh('#a39f92',k),INK,1);poly(x,[[cx-w*.35,by-h*.7],[cx,by-h],[cx+w*.4,by-h*.6],[cx+w*.05,by-h*.4]],sh('#bdb9aa',k),null);};
 // rubble heaps
 for(const [px,py,w,h] of [[40,276,44,28],[72,284,40,34],[26,262,28,34],[236,282,50,30],[270,272,34,30],[212,290,34,22]])rub(px,py,w,h,.9+r()*.2);
 // keep body
 block(x,148,268,66,30,176,PAL.lime,r,'stone',{bw:17,bh:12,trim:'#c9a85a',
  left:(c2,w,h)=>{ // arched door + windows on the left face
   c2.fillStyle='#10131a';c2.beginPath();c2.moveTo(w*.3,0);c2.lineTo(w*.3,-44);c2.quadraticCurveTo(w*.45,-70,w*.6,-44);c2.lineTo(w*.6,0);c2.fill();c2.strokeStyle='#8f8b7c';c2.lineWidth=3;c2.stroke();
   c2.fillStyle='rgba(110,160,255,.35)';c2.fillRect(w*.36,-30,w*.18,30);
   for(const wx of [.28,.56]){c2.fillStyle='#10131a';c2.beginPath();c2.moveTo(w*wx,-106);c2.lineTo(w*wx,-128);c2.quadraticCurveTo(w*(wx+.07),-146,w*(wx+.14),-128);c2.lineTo(w*(wx+.14),-106);c2.fill();c2.strokeStyle='#8f8b7c';c2.lineWidth=2.4;c2.stroke();}},
  right:(c2,w,h)=>{ // banner on the right face
   c2.fillStyle='#6a4524';c2.fillRect(w*.3,-150,w*.5,4);bannerShape(c2,w*.4,-146,w*.3,66,r,0);}});
 // crenellations
 const ty=268-176;
 for(const [bx,by] of [[96,ty+8],[118,ty+18],[140,ty+28],[168,ty+28],[190,ty+18],[212,ty+8],[170,ty-22],[148,ty-30],[126,ty-22]])block(x,bx,by,9,4,13,PAL.lime,r,'stone',{bw:9,bh:7});
 // timber roof frame
 x.strokeStyle='#7c4f27';x.lineWidth=6;x.lineCap='round';for(const [a,b,c2,d] of [[104,ty-8,104,ty-60],[198,ty-8,198,ty-60],[148,ty-24,148,ty-76]]){x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke();}
 x.lineWidth=7;x.beginPath();x.moveTo(94,ty-56);x.lineTo(150,ty-82);x.lineTo(208,ty-56);x.stroke();
 x.fillStyle='#8f5e30';for(let i=0;i<6;i++){const px=104+i*18;poly(x,[[px,ty-58-i*2+8],[px+14,ty-64-i*2+4],[px+18,ty-74-i*2],[px+4,ty-70-i*2+4]],'#946136',INK,1);}
 // vines
 x.fillStyle='#6f8a35';for(let i=0;i<26;i++){const px=82+r()*14,py=ty+12+r()*140;x.beginPath();x.ellipse(px,py,3.2,2,r()*3,0,6.283);x.fill();}
 tufts(x,152,284,260,r,40);return c;};
/* ================= Z02 Hollowroot Wilds / Z03 Veilfen Mire kits =================
   Z02: deep foliage #284B3E, teal shadow #284953, leaf soil #796343, pale stone #B6B09A. Z03: peat water #375A58,
   reed sage #7E8963, causeway #8D9690, lamp blue #76CDE3. Allied hardware is blue-white; shield emblem is provisional. */
function shieldEmb(c,x,y,w,h){c.fillStyle='#f4efe0';c.beginPath();c.moveTo(x-w/2,y-h/2);c.lineTo(x+w/2,y-h/2);c.lineTo(x+w/2,y+h*.1);c.quadraticCurveTo(x+w/2,y+h*.4,x,y+h/2);c.quadraticCurveTo(x-w/2,y+h*.4,x-w/2,y+h*.1);c.closePath();c.fill();c.fillStyle='#2f58a6';c.beginPath();c.moveTo(x-w*.32,y-h*.32);c.lineTo(x+w*.32,y-h*.32);c.lineTo(x+w*.32,y+h*.08);c.quadraticCurveTo(x+w*.32,y+h*.3,x,y+h*.4);c.quadraticCurveTo(x-w*.32,y+h*.3,x-w*.32,y+h*.08);c.closePath();c.fill();}
function shieldBanner(c,x,y,w,h,sw){c.save();c.fillStyle='#2f58a6';c.strokeStyle='#c9a85a';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+sw);c.lineTo(x+w,y+h+sw);c.lineTo(x+w/2,y+h-7+sw);c.lineTo(x,y+h);c.closePath();c.fill();c.stroke();shieldEmb(c,x+w/2,y+h*.38+sw/2,w*.55,w*.66);c.restore();}
function blueLamp(c,x,y,s,col){const g=c.createRadialGradient(x,y,1,x,y,28*s);g.addColorStop(0,'rgba(118,205,227,.75)');g.addColorStop(1,'rgba(118,205,227,0)');c.fillStyle=g;c.fillRect(x-30*s,y-30*s,60*s,60*s);
 const gg=c.createLinearGradient(x,y-13*s,x,y+12*s);gg.addColorStop(0,'#e8fbff');gg.addColorStop(1,col||'#4aa9d0');c.fillStyle='#2c3a44';poly(c,[[x-10*s,y-12*s],[x,y-21*s],[x+10*s,y-12*s]],'#2c3a44');c.fillStyle=gg;c.fillRect(x-7*s,y-12*s,14*s,24*s);c.strokeStyle='#26323a';c.lineWidth=1.4;c.strokeRect(x-7*s,y-12*s,14*s,24*s);c.beginPath();c.moveTo(x,y-12*s);c.lineTo(x,y+12*s);c.stroke();c.fillStyle='#2c3a44';c.fillRect(x-8*s,y+12*s,16*s,3*s);}
function moss(c,x,y,w,r,n){for(let i=0;i<n;i++){c.fillStyle=sh(r()<.5?'#5f8a3c':'#7aa04a',.8+r()*.4);c.beginPath();c.ellipse(x+(r()-.5)*w,y+(r()-.5)*5,3+r()*5,1.8+r()*2,0,0,6.283);c.fill();}}
function water(c,x,y,rx,ry,r){c.save();const g=c.createRadialGradient(x,y,2,x,y,rx);g.addColorStop(0,'rgba(70,130,130,.85)');g.addColorStop(.7,'rgba(55,90,88,.8)');g.addColorStop(1,'rgba(55,90,88,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,6.283);c.fill();
 c.strokeStyle='rgba(190,235,235,.35)';c.lineWidth=1.2;for(let i=0;i<3;i++){c.beginPath();c.ellipse(x+(r()-.5)*10,y+(r()-.5)*3,rx*(.5+i*.2),ry*(.5+i*.2),0,0,6.283);c.stroke();}
 for(let i=0;i<5;i++){const px=x+(r()-.5)*rx*1.5,py=y+(r()-.5)*ry*1.4;c.fillStyle='#5f9a4a';c.beginPath();c.ellipse(px,py,6+r()*4,3+r()*1.5,0,0,6.283);c.fill();c.strokeStyle='rgba(20,40,20,.5)';c.lineWidth=.8;c.stroke();}c.restore();}
const FOL=['#1c3b33','#2b5645','#3f7355','#78a368'];
S.oak2=()=>{const c=mk(250,226),x=c.getContext('2d'),r=mulberry(211);x.translate(0,14);
 groundShadow(x,125,206,110,12,.34);
 x.fillStyle='#4e3a26';x.beginPath();x.moveTo(78,206);x.bezierCurveTo(100,196,104,170,104,128);x.lineTo(146,128);x.bezierCurveTo(146,170,150,196,172,206);x.bezierCurveTo(150,204,138,196,125,198);x.bezierCurveTo(112,196,100,204,78,206);x.fill();
 x.strokeStyle='#4e3a26';x.lineWidth=11;x.lineCap='round';for(const [a,b,c2,d] of [[104,186,56,206],[146,186,196,206],[110,196,86,208],[140,196,168,208]]){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c2)/2,b+10,c2,d);x.stroke();}
 x.fillStyle='rgba(180,200,130,.22)';x.beginPath();x.moveTo(108,200);x.bezierCurveTo(110,170,112,150,112,128);x.lineTo(120,128);x.bezierCurveTo(120,152,118,176,118,200);x.fill();
 x.strokeStyle='rgba(20,12,6,.5)';x.lineWidth=1.3;for(let i=0;i<8;i++){const px=108+r()*34;x.beginPath();x.moveTo(px,132);x.bezierCurveTo(px+3,160,px-3,180,px+(r()-.5)*8,198);x.stroke();}
 moss(x,125,198,60,r,16);
 x.strokeStyle='#42301f';x.lineWidth=10;x.beginPath();x.moveTo(110,136);x.lineTo(54,100);x.moveTo(140,136);x.lineTo(198,102);x.stroke();
 canopy(x,56,92,52,40,FOL,r,70);canopy(x,194,94,52,40,FOL,r,70);canopy(x,125,62,104,56,FOL,r,170);
 leaves(x,108,44,64,26,['#78a368','#a6c47c'],r,24,1.4);tufts(x,125,206,170,r,22,'#3f7355');return c;};
S.conifer=()=>{const c=mk(110,212),x=c.getContext('2d'),r=mulberry(223);
 groundShadow(x,55,204,34,6,.3);x.fillStyle='#4a3622';x.fillRect(50,170,10,34);
 const tiers=[[170,48,52],[138,42,46],[106,36,42],[76,29,38],[48,20,34]];
 for(const [by,hw,hh] of tiers){poly(x,[[55-hw,by],[55,by-hh],[55+hw,by]],'#23473a',INK,1.2);poly(x,[[55,by-hh],[55+hw,by],[55+hw*.1,by]],'#1a3a2f',null);poly(x,[[55-hw,by],[55,by-hh],[55-hw*.12,by-hh*.05]],'#3b6b52',null);
  x.strokeStyle='rgba(120,170,130,.35)';x.lineWidth=1.2;for(let i=0;i<7;i++){const px=55-hw+r()*hw*2;x.beginPath();x.moveTo(px,by-r()*hh*.4);x.lineTo(px+(r()-.5)*8,by+2);x.stroke();}}
 tufts(x,55,206,60,r,10,'#3f7355');return c;};
S.fern=()=>{const c=mk(110,78),x=c.getContext('2d'),r=mulberry(231);
 groundShadow(x,55,72,44,5,.25);x.lineCap='round';
 for(let i=0;i<13;i++){const a=-Math.PI/2+(i-6)*.24+(r()-.5)*.1,L=34+r()*22;const ex=55+Math.cos(a)*L,ey=70+Math.sin(a)*L*.9;
  x.strokeStyle=sh('#3f7355',.8+r()*.4);x.lineWidth=2;x.beginPath();x.moveTo(55,70);x.quadraticCurveTo(55+Math.cos(a)*L*.5,70+Math.sin(a)*L*.9*.75-8,ex,ey);x.stroke();
  for(let k=1;k<9;k++){const t=k/9,px=55+(ex-55)*t,py=70+(ey-70)*t-Math.sin(t*3.14)*8;x.strokeStyle=sh('#5a9262',.85+r()*.3);x.lineWidth=1.6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(a+1.4)*(8-t*5),py+Math.sin(a+1.4)*(8-t*5)+3);x.moveTo(px,py);x.lineTo(px+Math.cos(a-1.4)*(8-t*5),py+Math.sin(a-1.4)*(8-t*5)+3);x.stroke();}}
 return c;};
S.log=()=>{const c=mk(160,84),x=c.getContext('2d'),r=mulberry(241);
 groundShadow(x,80,76,70,7,.3);
 x.fillStyle='#5a4126';x.beginPath();x.moveTo(34,32);x.lineTo(130,30);x.quadraticCurveTo(142,52,130,72);x.lineTo(34,70);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.4;x.stroke();
 x.fillStyle='#7a5a36';x.fillRect(34,32,96,8);x.strokeStyle='rgba(20,12,6,.5)';x.lineWidth=1;for(let i=0;i<8;i++){x.beginPath();x.moveTo(40+r()*86,34);x.lineTo(40+r()*86,70);x.stroke();}
 x.fillStyle='#4a3520';x.beginPath();x.ellipse(32,51,17,21,0,0,6.283);x.fill();x.strokeStyle=INK;x.stroke();x.fillStyle='#1a120b';x.beginPath();x.ellipse(31,52,11,15,0,0,6.283);x.fill();x.strokeStyle='#8a6a42';x.lineWidth=1.2;x.beginPath();x.ellipse(32,51,15,19,0,0,6.283);x.stroke();
 moss(x,90,34,80,r,14);for(const [px,py] of [[110,32],[122,36],[102,34]]){x.fillStyle='#e4d8b8';x.fillRect(px-1,py-6,2,6);x.fillStyle='#d08a3a';x.beginPath();x.ellipse(px,py-6,5,3.2,0,Math.PI,0);x.fill();}
 tufts(x,80,76,150,r,14,'#3f7355');return c;};
S.column=()=>{const c=mk(160,92),x=c.getContext('2d'),r=mulberry(251);
 groundShadow(x,80,82,70,7,.3);
 for(const [px,py,w,h] of [[24,78,30,18],[134,80,34,16],[52,86,22,10]]){poly(x,[[px-w/2,py],[px-w*.35,py-h],[px+w*.3,py-h*.9],[px+w/2,py]],'#a8a38f',INK,1);}
 x.fillStyle='#b6b09a';x.beginPath();x.moveTo(38,36);x.lineTo(124,30);x.lineTo(124,74);x.lineTo(38,70);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();
 const g=x.createLinearGradient(0,30,0,74);g.addColorStop(0,'rgba(255,255,240,.4)');g.addColorStop(1,'rgba(40,40,50,.35)');x.fillStyle=g;x.fillRect(38,32,86,40);
 x.strokeStyle='rgba(70,66,56,.5)';x.lineWidth=1.2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(38,34+i*6.4);x.lineTo(124,30+i*7.2);x.stroke();}
 x.fillStyle='#c9bfa0';x.beginPath();x.ellipse(124,52,9,22,0,0,6.283);x.fill();x.stroke();x.fillStyle='#8a8570';x.beginPath();x.ellipse(124,52,5,13,0,0,6.283);x.fill();
 x.fillStyle='#d6c070';x.fillRect(36,28,6,48);x.fillRect(84,29,5,46);
 x.fillStyle='rgba(118,205,227,.85)';poly(x,[[66,44],[76,42],[78,58],[68,60]],'rgba(118,205,227,.85)','#2c5a6a',1);
 moss(x,70,34,80,r,16);tufts(x,80,84,150,r,12,'#3f7355');return c;};
S.rootarch=()=>{const c=mk(140,156),x=c.getContext('2d'),r=mulberry(263);
 groundShadow(x,70,148,56,6,.28);x.lineCap='round';
 for(const [w,col] of [[16,'#3e2c1b'],[10,'#5a4126'],[4,'#7a5a36']]){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(26,146);x.bezierCurveTo(14,100,30,36,72,28);x.bezierCurveTo(112,36,126,100,114,146);x.stroke();}
 x.strokeStyle='#4a3520';x.lineWidth=8;x.beginPath();x.moveTo(44,146);x.bezierCurveTo(40,110,52,70,72,54);x.stroke();x.beginPath();x.moveTo(98,146);x.bezierCurveTo(100,110,92,76,76,56);x.stroke();
 leaves(x,70,34,48,22,['#2b5645','#3f7355','#78a368'],r,34,1);moss(x,70,146,100,r,14);tufts(x,70,148,110,r,12,'#3f7355');return c;};
S.marker=()=>{const c=mk(70,126),x=c.getContext('2d'),r=mulberry(271);
 groundShadow(x,35,118,28,5,.3);
 poly(x,[[12,116],[14,34],[26,18],[44,22],[58,40],[58,116]],'#b6b09a',INK,1.4);poly(x,[[14,34],[26,18],[44,22],[34,36]],'#d0cab4',null);poly(x,[[44,22],[58,40],[58,116],[44,116]],'#8f8a78',null);
 x.save();x.beginPath();x.moveTo(12,116);x.lineTo(14,34);x.lineTo(26,18);x.lineTo(44,22);x.lineTo(58,40);x.lineTo(58,116);x.closePath();x.clip();x.strokeStyle='rgba(60,56,46,.4)';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(12,40+i*14);x.lineTo(58,36+i*14);x.stroke();}x.restore();
 x.fillStyle='#9a9684';shieldEmb(x,34,66,28,34);x.strokeStyle='#c9a85a';x.lineWidth=1.6;x.beginPath();x.moveTo(20,50);x.quadraticCurveTo(34,44,48,50);x.stroke();
 moss(x,35,114,40,r,10);moss(x,24,40,10,r,5);tufts(x,35,118,50,r,8,'#3f7355');return c;};
S.lamp2=()=>{const c=mk(64,136),x=c.getContext('2d'),r=mulberry(283);
 groundShadow(x,32,128,24,5,.3);block(x,32,124,20,9,44,'#b6b09a',r,'stone',{bw:11,bh:9,trim:'#c9a85a'});block(x,32,80,13,6,8,'#c4bda4',r,'stone',{bw:9,bh:7,trim:'#c9a85a'});
 x.strokeStyle='#4a5560';x.lineWidth=3;x.beginPath();x.moveTo(32,72);x.lineTo(32,60);x.stroke();blueLamp(x,32,48,1.05);moss(x,32,122,36,r,8);return c;};
S.ward=()=>{const c=mk(160,196),x=c.getContext('2d'),r=mulberry(293);
 groundShadow(x,80,186,66,8,.3);
 const rub=(cx,by,w,h)=>poly(x,[[cx-w/2,by],[cx-w*.35,by-h*.7],[cx,by-h],[cx+w*.4,by-h*.6],[cx+w/2,by]],'#a8a38f',INK,1);
 rub(32,184,40,26);rub(130,184,44,30);rub(104,188,28,16);
 poly(x,[[54,184],[52,70],[68,20],[92,34],[106,80],[110,184]],'#b6b09a',INK,1.6);poly(x,[[68,20],[92,34],[106,80],[84,92],[62,76]],'#d4cfba',null);poly(x,[[84,92],[106,80],[110,184],[88,184]],'#8d8876',null);
 poly(x,[[28,184],[30,120],[44,96],[52,184]],'#a8a38f',INK,1.3);
 x.strokeStyle='rgba(60,56,46,.4)';x.lineWidth=1;for(let i=0;i<8;i++){x.beginPath();x.moveTo(54,60+i*16);x.lineTo(108,58+i*16);x.stroke();}
 x.save();x.shadowColor='#6ECFFF';x.shadowBlur=16;const gg=x.createLinearGradient(0,60,0,110);gg.addColorStop(0,'#eaf8ff');gg.addColorStop(1,'#3a90d8');poly(x,[[80,56],[92,80],[80,106],[68,80]],gg,'#bfeaff',1.2);x.restore();
 x.strokeStyle='#c9a85a';x.lineWidth=2;x.beginPath();x.moveTo(60,50);x.lineTo(100,60);x.stroke();
 x.strokeStyle='#4f7a3a';x.lineWidth=2.4;for(let i=0;i<5;i++){x.beginPath();x.moveTo(60+i*4,184);x.bezierCurveTo(48+i*6,150,76-i*4,130,64+i*8,90);x.stroke();}
 leaves(x,66,130,12,50,['#3f7355','#78a368'],r,18,.5);moss(x,80,184,110,r,14);tufts(x,80,188,130,r,14,'#3f7355');return c;};
S.waystation=()=>{const c=mk(270,204),x=c.getContext('2d'),r=mulberry(301);
 groundShadow(x,135,188,120,18,.28);
 poly(x,[[18,172],[135,138],[252,172],[135,204]],'#9a9684',INK,1.2);x.save();x.beginPath();x.moveTo(18,172);x.lineTo(135,138);x.lineTo(252,172);x.lineTo(135,204);x.closePath();x.clip();x.strokeStyle='rgba(50,46,36,.35)';for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(135+i*16-70,138);x.lineTo(135+i*16+50,204);x.stroke();x.beginPath();x.moveTo(135+i*16+70,138);x.lineTo(135+i*16-50,204);x.stroke();}x.restore();
 poly(x,[[66,118],[70,64],[200,64],[204,118]],'#26302c',null);
 block(x,106,158,22,10,24,'#7d5a2e',r,'wood',{trim:'#4a4c52'});block(x,150,162,28,12,14,'#8d5b2e',r,'wood');block(x,214,176,18,8,22,'#9a6a38',r,'wood',{trim:'#5a5e62'});
 for(const px of [66,204]){x.fillStyle='#6a4524';x.fillRect(px-4,52,8,100);x.fillStyle='#8a5a30';x.fillRect(px-4,52,3,100);}
 poly(x,[[40,78],[135,24],[230,78],[230,96],[40,96]],'#2f58a6',INK,1.4);
 x.save();x.beginPath();x.moveTo(40,78);x.lineTo(135,24);x.lineTo(230,78);x.lineTo(230,96);x.lineTo(40,96);x.closePath();x.clip();const g=x.createLinearGradient(40,0,230,0);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(0,0,40,.3)');x.fillStyle=g;x.fillRect(40,20,190,80);x.strokeStyle='rgba(20,40,90,.5)';x.lineWidth=1.2;for(let i=0;i<7;i++){x.beginPath();x.moveTo(135,24);x.lineTo(40+i*32,96);x.stroke();}x.restore();
 x.strokeStyle='#6a4524';x.lineWidth=6;x.beginPath();x.moveTo(40,78);x.lineTo(135,24);x.lineTo(230,78);x.stroke();shieldEmb(x,135,70,30,36);
 for(const px of [86,184]){x.strokeStyle='#4a5560';x.lineWidth=2;x.beginPath();x.moveTo(px,96);x.lineTo(px,106);x.stroke();blueLamp(x,px,116,.8);}
 block(x,238,150,12,6,18,'#a8a38f',r,'stone',{bw:8,bh:7});moss(x,60,166,60,r,10);tufts(x,135,196,200,r,14,'#3f7355');return c;};
S.sanctum=()=>{const c=mk(310,244),x=c.getContext('2d'),r=mulberry(313);
 groundShadow(x,155,226,132,18,.3);
 // steps
 for(let i=0;i<4;i++){poly(x,[[110-i*8,222-i*8],[200+i*8,222-i*8],[196+i*8,230-i*8],[114-i*8,230-i*8]],sh('#b6b09a',1-i*.05),INK,1);}
 // side ruins
 block(x,56,200,30,14,48,'#a8a38f',r,'stone',{bw:13,bh:10});block(x,254,204,30,14,40,'#a8a38f',r,'stone',{bw:13,bh:10});
 // arch
 poly(x,[[88,206],[88,98],[112,52],[155,30],[198,52],[222,98],[222,206],[190,206],[190,106],[155,76],[120,106],[120,206]],'#b6b09a',INK,1.8);
 x.fillStyle='#0a1412';x.beginPath();x.moveTo(120,206);x.lineTo(120,106);x.quadraticCurveTo(155,62,190,106);x.lineTo(190,206);x.fill();
 x.fillStyle='rgba(118,205,227,.25)';x.beginPath();x.moveTo(132,206);x.lineTo(132,116);x.quadraticCurveTo(155,90,178,116);x.lineTo(178,206);x.fill();
 poly(x,[[112,52],[155,30],[198,52],[190,64],[155,48],[120,64]],'#d4cfba',null);
 x.strokeStyle='#c9a85a';x.lineWidth=2.2;x.beginPath();x.moveTo(94,110);x.quadraticCurveTo(155,10,216,110);x.stroke();
 x.fillStyle='#6ECFFF';poly(x,[[155,44],[161,56],[155,68],[149,56]],'#6ECFFF','#bfeaff',1);
 // roots
 x.lineCap='round';for(const [w,col] of [[15,'#3e2c1b'],[9,'#5a4126'],[3,'#7a5a36']]){x.strokeStyle=col;x.lineWidth=w;for(const sd of [-1,1]){x.beginPath();x.moveTo(155+sd*128,220);x.bezierCurveTo(155+sd*100,170,155+sd*118,90,155+sd*52,34);x.stroke();x.beginPath();x.moveTo(155+sd*100,224);x.bezierCurveTo(155+sd*70,190,155+sd*84,130,155+sd*56,96);x.stroke();}}
 shieldBanner(x,66,92,26,60,r,3);shieldBanner(x,222,92,26,60,r,3);
 leaves(x,155,28,80,22,['#2b5645','#3f7355','#78a368'],r,70,1);leaves(x,70,60,36,24,['#2b5645','#3f7355'],r,22,1);leaves(x,244,60,36,24,['#2b5645','#3f7355'],r,22,1);
 moss(x,155,222,220,r,24);tufts(x,155,230,260,r,22,'#3f7355');return c;};
/* ---- Z03 ---- */
S.willow=()=>{const c=mk(210,226),x=c.getContext('2d'),r=mulberry(331);
 water(x,105,208,92,14,r);
 x.fillStyle='#4a3a2a';x.beginPath();x.moveTo(78,208);x.bezierCurveTo(86,190,80,160,92,130);x.bezierCurveTo(100,110,128,90,118,60);x.lineTo(136,64);x.bezierCurveTo(146,98,114,116,112,138);x.bezierCurveTo(108,168,118,192,130,208);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();
 canopy(x,118,62,58,26,['#4f6a3c','#6e8a4a','#97ac5e'],r,60);
 x.lineCap='round';for(let i=0;i<70;i++){const a=r()*6.283,u=Math.sqrt(r()),sx=118+Math.cos(a)*56*u,sy=62+Math.sin(a)*14*u+10,L=40+r()*70;x.strokeStyle=sh(['#6e8a4a','#7E8963','#97ac5e','#5a7a3c'][i%4],.85+r()*.3);x.lineWidth=1.6;x.beginPath();x.moveTo(sx,sy);x.bezierCurveTo(sx+(r()-.5)*14,sy+L*.4,sx+(r()-.5)*16,sy+L*.75,sx+(r()-.5)*12,sy+L);x.stroke();}
 return c;};
S.reeds=()=>{const c=mk(120,104),x=c.getContext('2d'),r=mulberry(341);
 water(x,60,94,50,7,r);x.lineCap='round';
 for(let i=0;i<22;i++){const px=14+r()*92,py=92,hgt=44+r()*40,lean=(r()-.5)*18;x.strokeStyle=sh('#7E8963',.8+r()*.4);x.lineWidth=2.2;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+lean*.4,py-hgt*.6,px+lean,py-hgt);x.stroke();
  if(i%3===0){x.fillStyle='#6a4524';x.beginPath();x.roundRect?x.roundRect(px+lean-3,py-hgt-4,6,18,3):x.rect(px+lean-3,py-hgt-4,6,18);x.fill();x.strokeStyle='#3a2616';x.lineWidth=.8;x.stroke();}}
 for(let i=0;i<10;i++){const px=18+r()*84,L=30+r()*28;x.strokeStyle=sh('#97ac5e',.8+r()*.4);x.lineWidth=3.4;x.beginPath();x.moveTo(px,92);x.quadraticCurveTo(px+(r()-.5)*30,92-L*.6,px+(r()-.5)*36,92-L);x.stroke();}
 return c;};
S.stump=()=>{const c=mk(110,86),x=c.getContext('2d'),r=mulberry(353);
 water(x,55,76,46,8,r);x.lineCap='round';
 for(const [w,col] of [[11,'#3e2c1b'],[6,'#5a4126']]){x.strokeStyle=col;x.lineWidth=w;for(let i=0;i<6;i++){const a=Math.PI*(.1+i*.16);x.beginPath();x.moveTo(55,50);x.quadraticCurveTo(55+Math.cos(a+Math.PI)*28,66,55+Math.cos(a+Math.PI)*(38+(i%2)*8),78);x.stroke();}}
 x.fillStyle='#5a4126';x.beginPath();x.moveTo(36,66);x.lineTo(38,24);x.lineTo(46,14);x.lineTo(60,22);x.lineTo(72,12);x.lineTo(76,66);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();x.fillStyle='#8a6a42';poly(x,[[38,24],[46,14],[60,22],[72,12],[66,28],[44,30]],'#8a6a42',null);moss(x,56,66,40,r,10);return c;};
S.post=()=>{const c=mk(56,92),x=c.getContext('2d'),r=mulberry(361);
 water(x,28,84,24,5,r);x.fillStyle='#6a4524';x.beginPath();x.moveTo(14,80);x.lineTo(16,22);x.lineTo(40,22);x.lineTo(42,80);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();x.fillStyle='#8a5a30';x.fillRect(16,22,10,58);x.fillStyle='#a8723e';x.beginPath();x.ellipse(28,22,12,5,0,0,6.283);x.fill();x.stroke();
 x.strokeStyle='#b89a5a';x.lineWidth=3.4;for(let i=0;i<4;i++){x.beginPath();x.ellipse(28,42+i*5,15,5,0,0,6.283);x.stroke();}x.beginPath();x.moveTo(40,56);x.bezierCurveTo(52,60,52,76,40,78);x.stroke();return c;};
S.lamp=()=>{const c=mk(64,140),x=c.getContext('2d'),r=mulberry(371);
 groundShadow(x,32,132,24,5,.3);block(x,32,128,20,9,46,'#8D9690',r,'stone',{bw:11,bh:9,trim:'#c9a85a'});block(x,32,82,13,6,8,'#9aa3a0',r,'stone',{bw:9,bh:7,trim:'#c9a85a'});
 x.fillStyle='#2c3a44';poly(x,[[18,60],[32,40],[46,60]],'#2c3a44',INK,1);blueLamp(x,32,58,.95);shieldEmb(x,32,106,12,14);moss(x,32,126,36,r,8);return c;};
S.rail=()=>{const c=mk(160,86),x=c.getContext('2d'),r=mulberry(381);
 water(x,80,78,66,7,r);
 for(const px of [24,136]){block(x,px,76,14,6,48,'#8D9690',r,'stone',{bw:9,bh:8,trim:'#c9a85a'});}
 x.strokeStyle='#b89a5a';x.lineWidth=4;x.beginPath();x.moveTo(24,40);x.quadraticCurveTo(80,66,136,40);x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(24,50);x.quadraticCurveTo(80,76,136,50);x.stroke();return c;};
S.basket=()=>{const c=mk(64,76),x=c.getContext('2d'),r=mulberry(391);
 groundShadow(x,32,70,24,4,.3);x.fillStyle='#8a6a3a';x.beginPath();x.moveTo(12,32);x.lineTo(52,32);x.quadraticCurveTo(58,52,48,68);x.lineTo(16,68);x.quadraticCurveTo(6,52,12,32);x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();
 x.strokeStyle='rgba(40,24,10,.55)';x.lineWidth=1;for(let i=0;i<6;i++){x.beginPath();x.moveTo(12,36+i*6);x.lineTo(52,36+i*6);x.stroke();}for(let i=0;i<7;i++){x.beginPath();x.moveTo(14+i*6,32);x.lineTo(16+i*6,68);x.stroke();}
 x.lineCap='round';for(let i=0;i<7;i++){const px=18+i*5,hh=22+r()*14;x.strokeStyle='#7E8963';x.lineWidth=1.8;x.beginPath();x.moveTo(px,32);x.quadraticCurveTo(px+(r()-.5)*8,32-hh*.6,px+(r()-.5)*10,32-hh);x.stroke();if(i%2===0){x.fillStyle='#6a4524';x.fillRect(px+(r()-.5)*8-2,32-hh-6,4,12);}}return c;};
S.culvert=()=>{const c=mk(160,92),x=c.getContext('2d'),r=mulberry(401);
 water(x,80,82,70,8,r);
 poly(x,[[16,80],[18,44],[40,24],[80,16],[120,24],[142,46],[144,80]],'#8D9690',INK,1.6);
 x.fillStyle='#0a1412';x.beginPath();x.moveTo(44,80);x.lineTo(44,56);x.quadraticCurveTo(80,24,116,56);x.lineTo(116,80);x.fill();x.fillStyle='rgba(118,205,227,.3)';x.fillRect(46,70,68,10);
 x.save();x.beginPath();x.moveTo(16,80);x.lineTo(18,44);x.lineTo(40,24);x.lineTo(80,16);x.lineTo(120,24);x.lineTo(142,46);x.lineTo(144,80);x.closePath();x.clip();x.strokeStyle='rgba(50,56,56,.45)';x.lineWidth=1;for(let j=0;j<5;j++){x.beginPath();x.moveTo(10,24+j*13);x.lineTo(150,24+j*13);x.stroke();for(let i=0;i<10;i++){x.beginPath();x.moveTo(14+i*15+(j%2)*7,24+j*13);x.lineTo(14+i*15+(j%2)*7,37+j*13);x.stroke();}}x.restore();
 x.strokeStyle='#b6c0bb';x.lineWidth=3;x.beginPath();x.moveTo(40,58);x.quadraticCurveTo(80,22,120,58);x.stroke();moss(x,80,24,100,r,14);tufts(x,80,84,140,r,10,'#7E8963');return c;};
S.gate=()=>{const c=mk(260,200),x=c.getContext('2d'),r=mulberry(411);
 water(x,130,184,120,14,r);
 poly(x,[[18,178],[130,146],[242,178],[130,210]],'#8D9690',INK,1.2);x.save();x.beginPath();x.moveTo(18,178);x.lineTo(130,146);x.lineTo(242,178);x.lineTo(130,210);x.closePath();x.clip();x.strokeStyle='rgba(60,66,66,.4)';for(let i=-8;i<=8;i++){x.beginPath();x.moveTo(130+i*16-70,146);x.lineTo(130+i*16+50,210);x.stroke();x.beginPath();x.moveTo(130+i*16+70,146);x.lineTo(130+i*16-50,210);x.stroke();}x.restore();
 block(x,62,170,26,12,96,'#8D9690',r,'stone',{bw:12,bh:10,trim:'#c9a85a'});block(x,198,170,26,12,96,'#8D9690',r,'stone',{bw:12,bh:10,trim:'#c9a85a'});
 poly(x,[[62,70],[100,36],[160,36],[198,70],[198,86],[160,60],[100,60],[62,86]],'#a3aca8',INK,1.5);
 x.fillStyle='#0a1412';x.beginPath();x.moveTo(88,170);x.lineTo(88,98);x.quadraticCurveTo(130,50,172,98);x.lineTo(172,170);x.fill();
 x.strokeStyle='#c9a85a';x.lineWidth=2.2;x.beginPath();x.moveTo(68,100);x.quadraticCurveTo(130,12,192,100);x.stroke();
 shieldEmb(x,130,52,22,26);shieldBanner(x,36,70,22,56,r,3);shieldBanner(x,202,70,22,56,r,3);
 for(const px of [88,172]){x.strokeStyle='#4a5560';x.lineWidth=2;x.beginPath();x.moveTo(px,84);x.lineTo(px,92);x.stroke();blueLamp(x,px,100,.7);}
 moss(x,130,176,200,r,18);tufts(x,130,186,220,r,14,'#7E8963');return c;};
S.wtower=()=>{const c=mk(220,250),x=c.getContext('2d'),r=mulberry(421);
 water(x,110,224,104,18,r);x.save();x.translate(110,226);x.rotate(.06);x.translate(-110,-226);
 block(x,110,222,58,26,160,'#8D9690',r,'stone',{bw:15,bh:11,trim:'#c9a85a',
  left:(c2,w,h)=>{for(const wx of [.3,.6]){c2.fillStyle='#0a1412';c2.beginPath();c2.moveTo(w*wx,-96);c2.lineTo(w*wx,-120);c2.quadraticCurveTo(w*(wx+.07),-140,w*(wx+.14),-120);c2.lineTo(w*(wx+.14),-96);c2.fill();c2.strokeStyle='#b6c0bb';c2.lineWidth=2.4;c2.stroke();}c2.fillStyle='#0a1412';c2.beginPath();c2.moveTo(w*.34,-12);c2.lineTo(w*.34,-44);c2.quadraticCurveTo(w*.48,-66,w*.62,-44);c2.lineTo(w*.62,-12);c2.fill();c2.fillStyle='rgba(55,90,88,.6)';c2.fillRect(w*.3,-14,w*.36,14);},
  right:(c2,w,h)=>{c2.strokeStyle='rgba(95,138,60,.8)';c2.lineWidth=3;for(let i=0;i<6;i++){c2.beginPath();c2.moveTo(w*(.1+i*.14),0);c2.bezierCurveTo(w*(.1+i*.14)+6,-40,w*(.1+i*.14)-6,-80,w*(.1+i*.14)+4,-60-r()*70);c2.stroke();}}});
 const ty=222-160;for(const [bx,by] of [[70,ty+2],[90,ty+12],[110,ty+22],[134,ty+22],[154,ty+12],[150,ty-8],[128,ty-18],[100,ty-14]])block(x,bx,by,9,4,13,'#8D9690',r,'stone',{bw:9,bh:7});
 poly(x,[[56,ty-6],[80,ty-26],[120,ty-30],[130,ty-10],[100,ty+10]],'#7c4f27',INK,1);x.restore();
 for(const [px,py,w,h] of [[34,220,44,26],[190,222,50,30],[170,230,28,18]])poly(x,[[px-w/2,py],[px-w*.35,py-h*.7],[px,py-h],[px+w*.4,py-h*.6],[px+w/2,py]],'#8D9690',INK,1);
 x.strokeStyle='rgba(95,138,60,.7)';x.lineWidth=2.4;moss(x,110,222,160,r,12);
 for(const [px,py] of [[56,222],[150,226],[96,232]]){x.fillStyle='#5f9a4a';x.beginPath();x.ellipse(px,py,9,4,0,0,6.283);x.fill();x.strokeStyle=INK;x.lineWidth=.8;x.stroke();}
 return c;};
S.anchor3=()=>{const c=S.anchor(),x=c.getContext('2d'),r=mulberry(431);water(x,139,214,140,26,r);const t=mk(c.width,c.height),tx=t.getContext('2d');tx.drawImage(c,0,0);return c;};

/* ================= Z04 Cinderforge Approach / Z05 Shattered Concord kits =================
   Z04: basalt #333A3E, rust #8A5031, brick #975D3A, furnace amber #F0AA4B. Z05: limestone #B0B4B1, ash #686F78, black glass #262233, violet #8260AD. */
function glowSlit(c,x,y,w,h,col){c.save();c.shadowColor=col;c.shadowBlur=12;c.fillStyle=col;c.fillRect(x,y,w,h);c.restore();}
function violetShards(c,x,y,n,sc,r){for(let i=0;i<n;i++){const a=(r()-.5)*.9,hh=(26+r()*40)*sc,w=(6+r()*8)*sc,px=x+(r()-.5)*40*sc;c.save();c.translate(px,y);c.rotate(a);c.shadowColor='#8260AD';c.shadowBlur=10;const g=c.createLinearGradient(0,0,0,-hh);g.addColorStop(0,'#3a2a5a');g.addColorStop(1,'#b890e8');poly(c,[[-w,0],[0,-hh],[w,0]],g,'#2a2040',1);c.restore();}}
/* Z04 */
S.crucible=()=>{const c=mk(320,236),x=c.getContext('2d'),r=mulberry(501);
 groundShadow(x,160,222,140,16,.3);
 block(x,160,214,120,46,150,'#4a5258',r,'stone',{bw:20,bh:14,trim:'#8A5031',
  left:(c2,w,h)=>{c2.fillStyle='#2a2420';c2.beginPath();c2.moveTo(w*.18,0);c2.lineTo(w*.18,-92);c2.quadraticCurveTo(w*.6,-130,w,-92);c2.lineTo(w,0);c2.fill();c2.strokeStyle='#8A5031';c2.lineWidth=4;c2.stroke();
   for(let i=0;i<7;i++){c2.fillStyle='#14100c';c2.fillRect(w*.22+i*w*.11,-84+Math.abs(i-3)*3,w*.055,84-Math.abs(i-3)*3);}c2.fillStyle='rgba(240,170,75,.7)';c2.fillRect(w*.2,-18,w*.8,16);},
  right:(c2,w,h)=>{c2.fillStyle='#975D3A';for(let i=0;i<4;i++)c2.fillRect(w*.1,-30-i*28,w*.8,4);}});
 // anvil crest
 x.fillStyle='#c9a85a';poly(x,[[134,72],[186,72],[178,84],[168,84],[168,96],[152,96],[152,84],[142,84]],'#c9a85a',INK,1.2);
 for(const px of [64,256]){x.fillStyle='#8A5031';x.fillRect(px-7,104,14,70);}shieldBanner(x,40,106,24,62,r,3);shieldBanner(x,256,106,24,62,r,3);
 for(const px of [92,228]){x.strokeStyle='#3a2c20';x.lineWidth=2;x.beginPath();x.moveTo(px,150);x.lineTo(px,158);x.stroke();const g=x.createRadialGradient(px,170,1,px,170,26);g.addColorStop(0,'rgba(255,190,90,.8)');g.addColorStop(1,'rgba(255,150,40,0)');x.fillStyle=g;x.fillRect(px-26,144,52,52);x.fillStyle='#ffd27a';x.fillRect(px-6,160,12,20);x.strokeStyle='#3a2c20';x.strokeRect(px-6,160,12,20);}
 x.strokeStyle='#5a4a3a';x.lineWidth=3;for(const k of [-20,0,20]){x.beginPath();x.moveTo(160+k,222);x.lineTo(160+k,236);x.stroke();}return c;};
S.exhaust=()=>{const c=mk(200,230),x=c.getContext('2d'),r=mulberry(511);
 groundShadow(x,100,214,86,12,.3);
 block(x,100,208,66,30,40,'#3a4248',r,'stone',{bw:16,bh:11});
 x.fillStyle='#4a5258';x.beginPath();x.moveTo(52,168);x.lineTo(66,92);x.lineTo(134,92);x.lineTo(148,168);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.6;x.stroke();
 x.fillStyle='#5a6268';x.beginPath();x.moveTo(100,168);x.lineTo(134,92);x.lineTo(148,168);x.closePath();x.fill();
 for(let i=0;i<4;i++){x.strokeStyle='#8A5031';x.lineWidth=3;x.beginPath();x.ellipse(100,160-i*18,48-i*5,10-i,0,0,Math.PI);x.stroke();}
 x.fillStyle='#2a2e32';x.beginPath();x.ellipse(100,92,34,11,0,0,6.283);x.fill();x.strokeStyle='#8A5031';x.lineWidth=3;x.stroke();
 const g=x.createRadialGradient(100,90,2,100,90,30);g.addColorStop(0,'#fff0b0');g.addColorStop(.5,'#F0AA4B');g.addColorStop(1,'rgba(200,80,20,0)');x.fillStyle=g;x.beginPath();x.ellipse(100,90,30,10,0,0,6.283);x.fill();
 for(const px of [76,100,124]){glowSlit(x,px-5,128,10,22,'#F0AA4B');}
 x.strokeStyle='#7a4a2c';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(148,176);x.quadraticCurveTo(182,170,180,206);x.stroke();x.strokeStyle='#a8683c';x.lineWidth=3;x.stroke();
 return c;};
S.lift=()=>{const c=mk(180,230),x=c.getContext('2d'),r=mulberry(521);
 groundShadow(x,90,216,76,10,.3);
 block(x,90,210,64,28,22,'#4a5258',r,'stone',{bw:16,bh:10,trim:'#8A5031'});
 x.fillStyle='#6a4524';for(const px of [38,142]){x.fillRect(px-6,40,12,170);x.fillStyle='#8a5a30';x.fillRect(px-6,40,4,170);x.fillStyle='#6a4524';}
 x.fillStyle='#7a4c28';x.fillRect(30,34,120,10);x.fillRect(30,116,120,8);
 x.strokeStyle='#3a2c20';x.lineWidth=2.4;x.beginPath();x.moveTo(60,34);x.lineTo(120,118);x.moveTo(120,34);x.lineTo(60,118);x.stroke();
 x.strokeStyle='#2a2a2e';x.lineWidth=3;x.beginPath();x.moveTo(60,34);x.lineTo(60,100);x.moveTo(120,34);x.lineTo(120,100);x.stroke();x.fillStyle='#c9a85a';x.beginPath();x.arc(90,24,12,0,6.283);x.fill();x.strokeStyle=INK;x.lineWidth=1.4;x.stroke();x.fillStyle='#4a4a50';x.beginPath();x.arc(90,24,4,0,6.283);x.fill();
 poly(x,[[34,150],[90,128],[146,150],[90,172]],'#8D6A3C',INK,1.4);poly(x,[[34,150],[90,172],[90,182],[34,160]],'#6a4a28',INK,1);poly(x,[[146,150],[90,172],[90,182],[146,160]],'#54391f',INK,1);
 shieldBanner(x,128,46,20,44,r,2);return c;};
S.cart=()=>{const c=mk(130,90),x=c.getContext('2d'),r=mulberry(531);
 groundShadow(x,65,82,54,6,.3);block(x,60,70,42,18,24,'#7a4c28',r,'wood',{trim:'#4a4c52'});
 for(let i=0;i<9;i++){const px=26+r()*62,py=30-r()*8;x.fillStyle=sh('#5a6066',.8+r()*.5);x.beginPath();x.ellipse(px,py,9+r()*5,6+r()*3,r(),0,6.283);x.fill();x.strokeStyle=INK;x.lineWidth=.9;x.stroke();}
 for(const px of [34,92]){x.fillStyle='#2a2e32';x.beginPath();x.ellipse(px,74,10,12,0,0,6.283);x.fill();x.strokeStyle='#8a8f94';x.lineWidth=2;x.stroke();x.fillStyle='#8a8f94';x.beginPath();x.arc(px,74,2.4,0,6.283);x.fill();}
 x.strokeStyle='#4a4c52';x.lineWidth=3;x.beginPath();x.moveTo(8,82);x.lineTo(122,82);x.stroke();return c;};
S.anvil=()=>{const c=mk(80,70),x=c.getContext('2d'),r=mulberry(541);
 groundShadow(x,40,64,30,5,.3);block(x,40,60,18,8,16,'#6a4a2c',r,'wood');
 poly(x,[[8,28],[70,26],[60,38],[48,40],[50,48],[58,50],[58,54],[22,54],[22,50],[30,48],[32,40],[18,38]],'#5a6066',INK,1.6);poly(x,[[8,28],[70,26],[68,31],[10,33]],'#8a9298',null);
 x.fillStyle='rgba(240,170,75,.7)';x.fillRect(30,30,16,3);return c;};
S.rack=()=>{const c=mk(110,100),x=c.getContext('2d'),r=mulberry(551);
 groundShadow(x,55,92,46,5,.3);x.fillStyle='#6a4524';for(const px of [18,92]){x.fillRect(px-5,26,10,66);}x.fillRect(14,22,82,9);
 x.strokeStyle='#5a3a1e';x.lineWidth=5;x.beginPath();x.moveTo(18,92);x.lineTo(8,98);x.moveTo(92,92);x.lineTo(102,98);x.stroke();
 for(const [px,col] of [[34,'#8a9298'],[50,'#8a6a3c'],[70,'#8a9298']]){x.strokeStyle='#3a2c20';x.lineWidth=2;x.beginPath();x.moveTo(px,31);x.lineTo(px,40);x.stroke();x.fillStyle=col;poly(x,[[px-5,40],[px+5,40],[px+4,76],[px-4,76]],col,INK,1);}
 x.fillStyle='#8a9298';poly(x,[[78,40],[92,40],[90,50],[80,50]],'#8a9298',INK,1);x.strokeStyle='#8a5a30';x.lineWidth=3;x.beginPath();x.moveTo(86,48);x.lineTo(86,86);x.stroke();return c;};
S.pipe=()=>{const c=mk(90,96),x=c.getContext('2d'),r=mulberry(561);
 groundShadow(x,45,88,34,5,.3);
 x.strokeStyle='#4a3a2a';x.lineWidth=22;x.lineCap='round';x.beginPath();x.moveTo(24,84);x.lineTo(24,44);x.quadraticCurveTo(24,26,44,26);x.lineTo(74,26);x.stroke();
 x.strokeStyle='#a8683c';x.lineWidth=18;x.stroke();x.strokeStyle='rgba(255,220,160,.35)';x.lineWidth=5;x.beginPath();x.moveTo(18,84);x.lineTo(18,46);x.quadraticCurveTo(18,20,44,20);x.lineTo(74,20);x.stroke();
 x.fillStyle='#8a8f94';x.fillRect(14,56,22,6);x.fillRect(52,16,6,20);x.beginPath();x.ellipse(24,84,13,5,0,0,6.283);x.fill();return c;};
S.orecrate=()=>{const c=mk(100,90),x=c.getContext('2d'),r=mulberry(571);
 groundShadow(x,50,82,42,6,.3);block(x,50,76,36,17,42,'#5a6066',r,'stone',{bw:14,bh:10,trim:'#8a9298'});
 x.strokeStyle='#8A5031';x.lineWidth=3;x.beginPath();x.moveTo(16,76);x.lineTo(16,36);x.moveTo(84,76);x.lineTo(84,36);x.stroke();
 x.fillStyle='#2f58a6';x.save();x.translate(50,52);x.transform(1,.47,0,1,0,0);x.fillRect(-4,-6,26,10);x.restore();return c;};
S.basalt=()=>{const c=mk(120,112),x=c.getContext('2d'),r=mulberry(581);
 groundShadow(x,60,104,52,6,.3);
 const rock=(cx,by,w,h,k)=>{poly(x,[[cx-w/2,by],[cx-w*.46,by-h*.5],[cx-w*.2,by-h],[cx+w*.15,by-h*.92],[cx+w*.46,by-h*.4],[cx+w/2,by]],sh('#4a5258',k),INK,1.4);poly(x,[[cx-w*.46,by-h*.5],[cx-w*.2,by-h],[cx+w*.15,by-h*.92],[cx,by-h*.4]],sh('#6a7278',k),null);poly(x,[[cx+w*.15,by-h*.92],[cx+w*.46,by-h*.4],[cx+w/2,by],[cx+w*.1,by],[cx,by-h*.4]],sh('#2e3438',k),null);
  x.strokeStyle='#8A5031';x.lineWidth=1.4;for(let i=0;i<3;i++){x.beginPath();x.moveTo(cx-w*.3+r()*w*.5,by-h*.2-r()*h*.5);x.lineTo(cx-w*.3+r()*w*.5+6,by-h*.2-r()*h*.5+10);x.stroke();}};
 rock(46,102,66,92,1);rock(88,104,40,50,.92);rock(18,104,24,34,.85);return c;};
S.slag=()=>{const c=mk(110,60),x=c.getContext('2d'),r=mulberry(591);
 groundShadow(x,55,54,48,5,.3);poly(x,[[8,54],[20,30],[40,18],[62,16],[84,28],[102,54]],'#2e3438',INK,1.4);
 for(let i=0;i<14;i++){const px=18+r()*76,py=24+r()*26;x.fillStyle=sh('#4a5258',.7+r()*.6);x.beginPath();x.ellipse(px,py,5+r()*5,3+r()*3,r(),0,6.283);x.fill();}
 x.save();x.shadowColor='#F0AA4B';x.shadowBlur=8;x.strokeStyle='#F0AA4B';x.lineWidth=1.4;for(let i=0;i<5;i++){const px=26+r()*56,py=30+r()*20;x.beginPath();x.moveTo(px,py);x.lineTo(px+8,py+3);x.stroke();}x.restore();return c;};
S.shrub=()=>{const c=mk(90,90),x=c.getContext('2d'),r=mulberry(601);
 groundShadow(x,45,84,30,4,.25);x.strokeStyle='#5a4630';x.lineCap='round';
 const br=(x0,y0,a,L,w,d)=>{x.lineWidth=w;const x1=x0+Math.cos(a)*L,y1=y0+Math.sin(a)*L;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();if(d>0){br(x1,y1,a-.5+r()*.2,L*.7,w*.7,d-1);br(x1,y1,a+.45+r()*.2,L*.72,w*.7,d-1);}};
 br(45,84,-Math.PI/2,26,5,4);return c;};
/* Z05 */
S.breach=()=>{const c=mk(320,250),x=c.getContext('2d'),r=mulberry(611);
 groundShadow(x,160,232,138,16,.3);
 for(const [px,py,w,h] of [[40,230,56,34],[282,232,60,40],[84,238,40,22],[238,240,44,26]])poly(x,[[px-w/2,py],[px-w*.35,py-h*.7],[px,py-h],[px+w*.4,py-h*.6],[px+w/2,py]],'#a4a8a6',INK,1.2);
 poly(x,[[70,236],[70,110],[92,60],[128,34],[150,22],[160,44],[176,16],[214,40],[246,92],[256,236],[210,236],[210,120],[160,80],[112,120],[112,236]],'#b0b4b1',INK,1.8);
 x.fillStyle='#1c1828';x.beginPath();x.moveTo(112,236);x.lineTo(112,120);x.quadraticCurveTo(160,60,210,120);x.lineTo(210,236);x.fill();
 poly(x,[[92,60],[128,34],[150,22],[160,44],[130,60],[110,88]],'#d0d4d1',null);
 x.strokeStyle='rgba(70,76,84,.45)';x.lineWidth=1;for(let j=0;j<9;j++){x.beginPath();x.moveTo(70,226-j*18);x.lineTo(112,226-j*18);x.moveTo(210,226-j*18);x.lineTo(256,226-j*18);x.stroke();}
 x.strokeStyle='#c9a85a';x.lineWidth=2.4;x.beginPath();x.moveTo(78,110);x.quadraticCurveTo(160,6,246,104);x.stroke();
 x.strokeStyle='#8260AD';x.lineWidth=3;x.shadowColor='#8260AD';x.shadowBlur=10;for(let i=0;i<7;i++){const a=120+i*14;x.beginPath();x.moveTo(a,236);x.bezierCurveTo(a+10,190,a-14,150,a+6,110);x.stroke();}x.shadowBlur=0;
 violetShards(x,160,236,7,1.1,r);violetShards(x,226,236,4,.8,r);
 shieldBanner(x,60,90,24,54,r,3);return c;};
S.bastion=()=>{const c=mk(240,230),x=c.getContext('2d'),r=mulberry(621);
 groundShadow(x,120,214,104,14,.3);
 const ty=210;block(x,110,ty,70,32,120,'#b0b4b1',r,'stone',{bw:17,bh:12,trim:'#c9a85a',
  left:(c2,w,h)=>{c2.fillStyle='#14101e';c2.beginPath();c2.moveTo(w*.7,0);c2.lineTo(w*.7,-60);c2.quadraticCurveTo(w*.9,-80,w*1.1,-60);c2.lineTo(w*1.1,0);c2.fill();c2.fillStyle='#14101e';c2.fillRect(w*.2,-92,w*.1,26);},
  right:(c2,w,h)=>{c2.fillStyle='#2f58a6';c2.fillRect(w*.25,-100,w*.32,64);c2.fillStyle='#f4efe0';c2.beginPath();c2.moveTo(w*.41,-82);c2.lineTo(w*.5,-72);c2.lineTo(w*.41,-50);c2.lineTo(w*.32,-72);c2.fill();}});
 // broken top: jagged and missing blocks
 poly(x,[[40,ty-120],[60,ty-136],[80,ty-124],[96,ty-146],[110,ty-120],[124,ty-138],[150,ty-126],[180,ty-110],[110,ty-86]],'#a4a8a6',INK,1.3);
 for(const [px,py,w,h] of [[196,214,70,38],[40,216,52,30],[162,226,40,20],[230,220,34,24]])poly(x,[[px-w/2,py],[px-w*.35,py-h*.7],[px,py-h],[px+w*.4,py-h*.6],[px+w/2,py]],'#a4a8a6',INK,1.2);
 violetShards(x,190,214,3,.7,r);return c;};
S.stabilizer=()=>{const c=mk(220,230),x=c.getContext('2d'),r=mulberry(631);
 groundShadow(x,110,214,96,16,.3);
 for(let i=0;i<3;i++){const rx=92-i*20,ry=rx*.38,cy=206-i*10;x.fillStyle=sh('#b0b4b1',.7);x.beginPath();x.ellipse(110,cy+8,rx,ry,0,0,6.283);x.fill();x.fillStyle=sh('#b0b4b1',.8);x.fillRect(110-rx,cy,rx*2,8);x.beginPath();x.ellipse(110,cy+8,rx,ry,0,0,Math.PI);x.fill();x.fillStyle=sh('#b0b4b1',1.05-i*.03);x.beginPath();x.ellipse(110,cy,rx,ry,0,0,6.283);x.fill();x.strokeStyle=INK;x.lineWidth=1.3;x.stroke();x.strokeStyle='#c9a85a';x.lineWidth=1.5;x.beginPath();x.ellipse(110,cy,rx*.96,ry*.96,0,0,6.283);x.stroke();}
 for(const sd of [-1,1]){const p=[[110+sd*8,184],[110+sd*40,180],[110+sd*34,76],[110+sd*20,44],[110+sd*8,74]];poly(x,p,sd<0?'#a9aeb4':'#7a8088',INK,1.4);x.strokeStyle='#c9a85a';x.lineWidth=2;x.beginPath();x.moveTo(110+sd*8,74);x.lineTo(110+sd*20,44);x.lineTo(110+sd*34,76);x.lineTo(110+sd*40,180);x.stroke();}
 const g=x.createLinearGradient(0,60,0,170);g.addColorStop(0,'#eaf8ff');g.addColorStop(.5,'#6ECFFF');g.addColorStop(1,'#2a78d8');x.save();x.shadowColor='#6ECFFF';x.shadowBlur=18;poly(x,[[110,62],[124,106],[110,162],[96,106]],g,'#bfeaff',1.2);x.restore();
 x.strokeStyle='rgba(110,207,255,.75)';x.lineWidth=2.4;x.beginPath();x.ellipse(110,150,38,12,0,0,6.283);x.stroke();return c;};
S.rubble=()=>{const c=mk(130,80),x=c.getContext('2d'),r=mulberry(641);
 groundShadow(x,65,74,56,6,.3);poly(x,[[8,72],[30,46],[54,30],[80,34],[104,52],[124,72]],'#9ea3a4',INK,1.5);poly(x,[[30,46],[54,30],[80,34],[66,54]],'#c0c4c2',null);poly(x,[[80,34],[104,52],[124,72],[96,72],[66,54]],'#7a8084',null);
 for(let i=0;i<5;i++){x.strokeStyle='rgba(60,66,72,.5)';x.lineWidth=1;x.beginPath();x.moveTo(20+r()*80,40+r()*26);x.lineTo(30+r()*80,50+r()*20);x.stroke();}tufts(x,65,74,110,r,8,'#6a7058');return c;};
S.buttress=()=>{const c=mk(100,150),x=c.getContext('2d'),r=mulberry(651);
 groundShadow(x,50,142,40,6,.3);poly(x,[[16,140],[22,50],[40,16],[58,40],[80,140]],'#b0b4b1',INK,1.6);poly(x,[[40,16],[58,40],[80,140],[56,140],[46,60]],'#8a9094',null);poly(x,[[22,50],[40,16],[46,60],[40,140],[16,140]],'#c8ccc9',null);
 x.strokeStyle='#c9a85a';x.lineWidth=2;x.beginPath();x.moveTo(22,50);x.lineTo(40,16);x.lineTo(58,40);x.stroke();x.strokeStyle='rgba(60,66,72,.4)';x.lineWidth=1;for(let i=0;i<7;i++){x.beginPath();x.moveTo(18,130-i*18);x.lineTo(78,126-i*18);x.stroke();}
 rubbleBits(x,r);return c;};
function rubbleBits(x,r){for(const [px,py,w,h] of [[14,140,26,14],[84,142,28,12]])poly(x,[[px-w/2,py],[px-w*.3,py-h],[px+w*.4,py-h*.8],[px+w/2,py]],'#9ea3a4',INK,1);}
S.crystal=()=>{const c=mk(110,100),x=c.getContext('2d'),r=mulberry(661);
 groundShadow(x,55,92,40,5,.35);for(const [px,hh,w] of [[34,52,12],[58,84,16],[80,60,12],[46,36,9],[70,34,9]]){const a=(px-56)/80;x.save();x.translate(px,92);x.rotate(a*.6);x.shadowColor='#8260AD';x.shadowBlur=12;const g=x.createLinearGradient(0,0,0,-hh);g.addColorStop(0,'#2a1e48');g.addColorStop(1,'#c8a0f4');poly(x,[[-w,0],[-w*.4,-hh*.7],[0,-hh],[w*.5,-hh*.6],[w,0]],g,'#2a2040',1.3);x.restore();}
 x.strokeStyle='#6a4a8a';x.lineWidth=2;x.beginPath();x.moveTo(20,92);x.quadraticCurveTo(54,80,92,92);x.stroke();return c;};
S.pillar=()=>{const c=mk(150,80),x=c.getContext('2d'),r=mulberry(671);
 groundShadow(x,75,72,64,6,.3);x.fillStyle='#b0b4b1';x.beginPath();x.moveTo(24,34);x.lineTo(118,28);x.lineTo(118,66);x.lineTo(24,62);x.closePath();x.fill();x.strokeStyle=INK;x.lineWidth=1.4;x.stroke();
 const g=x.createLinearGradient(0,28,0,66);g.addColorStop(0,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(30,30,50,.35)');x.fillStyle=g;x.fillRect(24,30,94,34);
 x.fillStyle='#d0d4d1';x.beginPath();x.ellipse(118,47,8,19,0,0,6.283);x.fill();x.stroke();x.fillStyle='#8a9094';x.beginPath();x.ellipse(118,47,4,11,0,0,6.283);x.fill();x.fillStyle='#c9a85a';x.fillRect(22,28,6,36);
 rubbleBits(x,r);return c;};
S.barricade=()=>{const c=mk(130,90),x=c.getContext('2d'),r=mulberry(681);
 groundShadow(x,65,82,54,6,.3);x.strokeStyle='#4a4c52';x.lineWidth=4;for(const px of [28,66,104]){x.save();x.translate(px,74);x.rotate(-.3);x.fillStyle='#7a5530';x.fillRect(-5,-60,10,70);x.strokeStyle=INK;x.lineWidth=1.2;x.strokeRect(-5,-60,10,70);x.restore();x.save();x.translate(px,74);x.rotate(.3);x.fillStyle='#8a6038';x.fillRect(-5,-60,10,70);x.strokeStyle=INK;x.strokeRect(-5,-60,10,70);x.restore();}
 x.fillStyle='#946136';poly(x,[[10,50],[120,40],[120,54],[10,64]],'#946136',INK,1.3);poly(x,[[14,30],[116,22],[116,34],[14,42]],'#8a5a30',INK,1.3);
 x.fillStyle='#5a5e62';for(const px of [24,64,104])x.fillRect(px-3,36,6,10);return c;};
S.case=()=>{const c=mk(100,84),x=c.getContext('2d'),r=mulberry(691);
 groundShadow(x,50,76,42,5,.3);block(x,50,70,38,18,36,'#3a4a68',r,'wood',{trim:'#c9a85a'});
 x.save();x.translate(50,70);x.transform(1,-.47,0,1,0,0);x.fillStyle='#f4efe0';x.fillRect(4,-30,26,4);x.restore();shieldEmb(x,32,50,14,17);
 x.strokeStyle='#c9a85a';x.lineWidth=2.4;x.beginPath();x.moveTo(12,70-18);x.lineTo(12,36);x.moveTo(88,52);x.lineTo(88,36);x.stroke();return c;};
S.relief=()=>{const c=mk(100,120),x=c.getContext('2d'),r=mulberry(701);
 groundShadow(x,50,112,40,5,.3);poly(x,[[10,108],[8,48],[24,22],[50,16],[76,28],[92,56],[90,108]],'#b0b4b1',INK,1.6);poly(x,[[50,16],[76,28],[92,56],[90,108],[70,108],[64,50]],'#8a9094',null);
 x.save();x.translate(50,60);x.fillStyle='#8a9094';x.beginPath();x.moveTo(-24,-24);x.lineTo(24,-24);x.lineTo(24,6);x.quadraticCurveTo(24,30,0,40);x.quadraticCurveTo(-24,30,-24,6);x.closePath();x.fill();x.strokeStyle='#c9a85a';x.lineWidth=2;x.stroke();x.fillStyle='#d0d4d1';x.fillRect(-4,-20,8,48);x.fillRect(-16,-6,32,8);x.restore();
 x.strokeStyle='#1c1828';x.lineWidth=2;x.beginPath();x.moveTo(30,30);x.lineTo(44,50);x.lineTo(40,70);x.stroke();violetShards(x,76,108,2,.45,r);return c;};
S.bnrpole=()=>{const c=mk(80,180),x=c.getContext('2d'),r=mulberry(711);
 groundShadow(x,30,172,24,4,.3);block(x,30,170,18,8,16,'#a4a8a6',r,'stone',{bw:10,bh:8,trim:'#c9a85a'});x.fillStyle='#6a4524';x.fillRect(27,22,6,150);x.fillStyle='#c9a85a';poly(x,[[30,0],[36,20],[30,16],[24,20]],'#d8b866',INK,1);
 x.fillStyle='#6a4524';x.fillRect(28,34,38,4);x.fillStyle='#2f58a6';x.strokeStyle='#c9a85a';x.lineWidth=1.4;x.beginPath();x.moveTo(38,38);x.lineTo(66,40);x.lineTo(64,80);x.lineTo(56,70);x.lineTo(52,96);x.lineTo(46,72);x.lineTo(38,84);x.closePath();x.fill();x.stroke();shieldEmb(x,52,56,18,22);return c;};
function finish(src,ol){
 const w=src.width,h=src.height,pad=4,o=mk(w+pad*2,h+pad*2),x=o.getContext('2d');
 const t=mk(o.width,o.height),tx=t.getContext('2d');
 const rr=ol||2;for(let i=0;i<16;i++){const a=i*Math.PI/8;tx.drawImage(src,pad+Math.cos(a)*rr,pad+Math.sin(a)*rr);}
 tx.globalCompositeOperation='source-in';tx.fillStyle='rgba(34,24,14,.92)';tx.fillRect(0,0,t.width,t.height);
 x.drawImage(t,0,0);
 x.filter='saturate(1.18) contrast(1.07)';x.drawImage(src,pad,pad);x.filter='none';
 // top-light / bottom-shade painterly grade, only on painted pixels
 x.globalCompositeOperation='source-atop';const g=x.createLinearGradient(0,0,0,o.height);g.addColorStop(0,'rgba(255,244,210,.13)');g.addColorStop(.55,'rgba(255,244,210,0)');g.addColorStop(1,'rgba(20,14,30,.16)');x.fillStyle=g;x.fillRect(0,0,o.width,o.height);
 x.globalCompositeOperation='source-over';return o;
}
for(const k in S){if(k==='anchor3')continue;PROP['z_'+k]=finish(S[k](),/^(anchor|tower|supply|sanctum|waystation|gate|wtower|ward|crucible|exhaust|lift|breach|bastion|stabilizer)$/.test(k)?2.4:1.8);}
})();
