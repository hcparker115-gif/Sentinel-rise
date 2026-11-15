/* ================= Rigged heroes — engine =================
   Heroes are pure data (see 14_rigdefs.js): a BODY (proportions, gait, attack style) and a SKIN (reusable part styles + palette).
   1) solve(st,B): animation state -> 3D joints. Planted-foot IK walk, keyframed attacks, hurt spring, death fall.
   2) drawRig(): draws skin parts between projected joints, depth-sorted.
   Image reskin hook: RIGIMG.<rig>.<part> = {img, a:[u,v], b:[u,v]}  (a/b: where joint A/B sit in the image, 0..1)
     parts: thigh shin foot upperarm forearm sword axe spear head_f head_s head_b
   Model: x = character's right, y = up, z = forward; ~100 units tall, feet at y=0. */
const RIG={defs:{}},RIGIMG={};
(function(){
const INK='#141018',T2=Math.PI*2,SQ=.5;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},eo=t=>{t=clamp(t,0,1);return 1-(1-t)*(1-t);},ei=t=>{t=clamp(t,0,1);return t*t;};
function mixHex(a,b,t){const pa=parseInt(a.slice(1),16),pb=parseInt(b.slice(1),16);const r=(pa>>16)+(((pb>>16)-(pa>>16))*t),g=((pa>>8)&255)+((((pb>>8)&255)-((pa>>8)&255))*t),bl=(pa&255)+(((pb&255)-(pa&255))*t);return '#'+((1<<24)|(Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(bl)).toString(16).slice(1);}
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];
 for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
 up.pop();lo.pop();return lo.concat(up);}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const rx=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return [v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c];};
const ry=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return [v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];};
const rz=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return [v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]];};
RIG.util={mixHex,clamp,lerp,sm};

/* ---------- body defaults (every field can be overridden per hero) ---------- */
const BODY={hipW:7.4,L1:22,L2:21,ankH:4,heel:[-2.4,-4],toe:[6.6,-4],stance:7.2,chestY:17,neckY:31.5,shY:27.5,shW:14.5,UA:15,FA:13.5,neck:8,
 torso:[15.5,12,9,.74],belt:[13,3.6,8.3],stride:1,bob:1,lift:1,hunch:0,cadence:1,atk:'sweep',
 carryR:[.28,.14,.08,.55],carryL:[.5,.38,.6,1.35],wCarry:1.95,armSwing:1,swingL:.35,weaponLen:35};
function limbDir(p,a,q,side){let v=[0,-Math.cos(p),Math.sin(p)];v=rz(v,side*a);return ry(v,-side*q);}
function footRot(v,a){const c=Math.cos(a),s=Math.sin(a);return [v[0]*c+v[1]*s,-v[0]*s+v[1]*c];}
function ankleFromPlant(B,pz,a){if(a<0){const h=footRot(B.heel,a);return [pz+B.heel[0]-h[0],-h[1]];}if(a>0){const t=footRot(B.toe,a);return [pz+B.toe[0]-t[0],-t[1]];}return [pz,B.ankH];}
const HS=-.3,TO=.68;
function walkFoot(B,ph,S,lift){ph=((ph%1)+1)%1;
 if(ph<.5){const u=ph/.5,pz=S/2-S*u;let a=0;if(u<.16)a=HS*(1-sm(u/.16));else if(u>.6)a=TO*Math.pow((u-.6)/.4,1.5);const an=ankleFromPlant(B,pz,a);return {az:an[0],ay:an[1],a};}
 const u=(ph-.5)/.5,A=ankleFromPlant(B,-S/2,TO),Bp=ankleFromPlant(B,S/2,HS);
 const az=lerp(A[0],Bp[0],sm(u)),ay=lerp(A[1],Bp[1],u)+Math.sin(Math.PI*Math.min(1,u*1.18))*lift;
 const a=u<.4?lerp(TO,.08,eo(u/.4)):lerp(.08,HS,sm((u-.4)/.6));return {az,ay,a};}
function ik2(hz,hy,az,ay,L1,L2){let dz=az-hz,dy=ay-hy,d=Math.hypot(dz,dy);const mx=L1+L2-.05;if(d>mx){const s=mx/d;dz*=s;dy*=s;d=mx;az=hz+dz;ay=hy+dy;}
 const th=Math.atan2(dz,-dy),al=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),t1=th+al;return {kz:hz+Math.sin(t1)*L1,ky:hy-Math.cos(t1)*L1,az,ay};}
function strideOf(B,spd){return clamp(spd*.16*B.stride,10,30*B.stride);}

/* ---------- attack library ----------
   Each key: t, R/L arm [pitch, raise, across, elbow, wrist, wrist-across] (null = keep carry), tw (torso twist, + = right shoulder back), ln (lean), hy (hip offset), st (step: + = lead foot forward)
   flags per style: dur (s), trail (sword trail window), hide (weapon thrown window), glow (cast glow window) */
const ATK={
 sweep:{dur:.5,trail:[.34,.6],keys:[
  {t:0},
  {t:.3, R:[1.2,.9,-1.1,.55,.35,-.5],L:[.8,.38,.6,1.2,0,0],tw:.75,ln:-.05,st:-.4},
  {t:.42,R:[1.45,.45,.25,.08,.15,.15],L:[.5,.38,.6,1.45,0,0],tw:-.25,ln:.12,st:1,hy:-2.6},
  {t:.58,R:[1.2,.12,1.15,.35,-.25,-.05],L:[.42,.38,.6,1.5,0,0],tw:-.62,ln:.15,st:1,hy:-2.6},
  {t:1}],ease:[sm,ei,eo,sm]},
 cast:{dur:.45,glow:[.15,.6],keys:[
  {t:0},
  {t:.3, R:[.95,.25,.55,1.75,0,0],L:[.95,.25,.55,1.75,0,0],tw:.3,ln:-.06,st:-.3},
  {t:.42,R:[1.55,.08,.12,.02,0,0],L:[.35,.35,-.1,.5,0,0],tw:-.25,ln:.14,st:1,hy:-1.5},
  {t:.62,R:[1.5,.08,.12,.05,0,0],L:[.3,.35,-.1,.5,0,0],tw:-.2,ln:.1,st:.8,hy:-1},
  {t:1}],ease:[sm,ei,eo,sm]},
 cast2:{dur:.5,glow:[.12,.62],keys:[ // both hands: gather at the chest, then push out
  {t:0},
  {t:.3, R:[1.0,.2,.7,1.8,0,0],L:[1.0,.2,.7,1.8,0,0],tw:0,ln:-.08,st:-.3,hy:-1},
  {t:.44,R:[1.55,.18,.22,.02,0,0],L:[1.55,.18,.22,.02,0,0],tw:0,ln:.14,st:1,hy:-2},
  {t:.64,R:[1.5,.2,.2,.08,0,0],L:[1.5,.2,.2,.08,0,0],tw:0,ln:.1,st:.8,hy:-1.4},
  {t:1}],ease:[sm,ei,eo,sm]},
 throw:{dur:.55,hide:[.45,.86],keys:[
  {t:0},
  {t:.32,R:[2.9,.45,-.15,1.4,.6,0],L:[1.3,.3,.4,.4,0,0],tw:.7,ln:-.1,st:-.5,hy:.5},
  {t:.44,R:[1.65,.15,.2,.08,.1,0],L:[.4,.3,.2,.5,0,0],tw:-.45,ln:.2,st:1,hy:-2.5},
  {t:.62,R:[.8,.1,.7,.3,.2,0],L:[.3,.3,.1,.5,0,0],tw:-.55,ln:.2,st:1,hy:-2.5},
  {t:1}],ease:[sm,ei,eo,sm]},
 thrust:{dur:.42,keys:[ // spear: draw back, lunge, recover
  {t:0},
  {t:.3, R:[1.0,.3,-.2,1.5,-.1,0],L:[1.1,.3,.5,.9,0,0],tw:.45,ln:-.08,st:-.4},
  {t:.42,R:[1.5,.1,.2,.04,-.02,0],L:[1.35,.2,.55,.25,0,0],tw:-.3,ln:.2,st:1.2,hy:-2.4},
  {t:.6, R:[1.45,.1,.2,.08,0,0],L:[1.3,.2,.55,.3,0,0],tw:-.25,ln:.16,st:1,hy:-2},
  {t:1}],ease:[sm,ei,eo,sm]},
 slam:{dur:.65,keys:[
  {t:0},
  {t:.36,R:[2.95,.25,.35,.35,.1,0],L:[2.95,.25,.35,.35,0,0],tw:0,ln:-.14,st:-.2,hy:1.8},
  {t:.48,R:[1.25,.15,.35,.08,-.6,0],L:[1.25,.15,.35,.08,0,0],tw:0,ln:.42,st:1,hy:-7},
  {t:.66,R:[1.15,.15,.35,.1,-.6,0],L:[1.15,.15,.35,.1,0,0],tw:0,ln:.38,st:1,hy:-6.5},
  {t:1}],ease:[sm,ei,eo,sm]}};
function atkSample(sty,u){const K=sty.keys;let i=0;while(i<K.length-2&&u>K[i+1].t)i++;const A=K[i],B=K[i+1],t=sty.ease[i]((u-A.t)/(B.t-A.t));return {A,B,t};}

function solve(st,B){
 const m=st.m,spd=st.spd,S=Math.max(.01,strideOf(B,spd)*m),run=clamp((spd-150)/120,0,1)*m,lift=(2+S*.12)*m*B.lift,ph=st.ph,t=st.t;
 const J={};const sty=ATK[B.atk]||ATK.sweep;
 // attack sample
 let K=null,abl=0;if(st.at>=0){K=atkSample(sty,st.at);abl=st.at<.08?st.at/.08:st.at>.85?(1-st.at)/.15:1;}
 const kv=(f,d)=>{if(!K)return d;const a=K.A[f]===undefined?d:K.A[f],b=K.B[f]===undefined?d:K.B[f];return lerp(a,b,K.t);};
 const stepA=K?kv('st',0)*abl:0;
 // legs
 const legs={};
 for(const side of [1,-1]){const w=walkFoot(B,ph+(side>0?0:.5),S,lift);const iz=side>0?1.8:-1.4;
  legs[side]={az:lerp(iz+(side>0?-4:8)*stepA*(1-m),w.az,m),ay:lerp(B.ankH,w.ay,m),a:w.a*m};}
 // pelvis
 const bob=(.45+S*.04+run*.6)*m*B.bob,breath=Math.sin(t*2.1);
 const hip0=B.L1+B.L2+B.ankH+2.6;
 let hy=hip0-(S/30)*.9*m-run*1.6-bob*Math.cos(4*Math.PI*(ph-.05))+breath*.12*(1-m);
 let px=(1-m)*Math.sin(t*.7)*.8+m*.85*Math.sin(T2*ph)*(1-run*.5)*B.bob;
 const pY=-(.11*S/30)*Math.cos(T2*ph)*m;
 const hs=st.ht<.7?Math.exp(-st.ht*7)*Math.cos(st.ht*17):0;
 const dn=st.dn||0,buck=sm(dn/.35)*(1-.75*sm((dn-.4)/.4)),fall=clamp((dn-.28)/.47,0,1);
 J.fallA=(fall*fall*(3-2*fall)*.15+fall*fall*.85)*Math.PI/2+(dn>.75?-.12*Math.sin(Math.PI*clamp((dn-.75)/.25,0,1)):0);
 hy+=-buck*(B.L1*.72)-Math.abs(hs)*1.4+(K?kv('hy',0)*abl:0);
 for(const side of [1,-1]){const L=legs[side],hz=ry([side*B.hipW,0,0],pY)[2],dz=L.az-hz,r=B.L1+B.L2-.25;if(Math.abs(dz)<r)hy=Math.min(hy,L.ay+Math.sqrt(r*r-dz*dz)+1);}
 const pel=[px,hy,st.ht<.7?-2.6*Math.max(0,hs):0];J.pel=pel;
 for(const side of [1,-1]){const L=legs[side],hip=add(pel,ry([side*B.hipW,-1,0],pY)),s=ik2(hip[2],hip[1],L.az,L.ay,B.L1,B.L2),ax=side*B.stance,kx=lerp(hip[0],ax,.5)+side*.6;
  const ank=[ax,s.ay,s.az],knee=[kx,s.ky,s.kz],o=side*.1,hv=footRot(B.heel,L.a),tv=footRot(B.toe,L.a),n=side>0?'1':'_1';
  J['hip'+n]=hip;J['knee'+n]=knee;J['ank'+n]=ank;J['heel'+n]=add(ank,[hv[0]*Math.sin(o),hv[1],hv[0]*Math.cos(o)]);J['toe'+n]=add(ank,[tv[0]*Math.sin(o),tv[1],tv[0]*Math.cos(o)]);}
 // torso & arms
 let lean=B.hunch+(.03+S*.0035+run*.12)*m,twist=-pY*1.5,hd=-B.hunch*.8;
 const swing=(.32+S*.012+run*.25)*Math.cos(T2*(ph-.07))*m*B.armSwing;
 let aR=[B.carryR[0]-swing,B.carryR[1],B.carryR[2],B.carryR[3]+Math.max(0,-swing)*.6,0,0];aR[4]=B.wCarry+swing*.25-(aR[0]+aR[3]);
 let aL=[B.carryL[0]+swing*B.swingL*(B.swingL>.6?.75:1),B.carryL[1],B.carryL[2],B.carryL[3]+Math.max(0,swing)*.22*(B.swingL>.6?1:0),0,0];if(B.swingL>.6){aR[0]=B.carryR[0]-swing*.75;aR[3]=B.carryR[3]+Math.max(0,-swing)*.22;}
 if(K){const blend=(arm,f)=>{const a=K.A[f]||arm,b=K.B[f]||arm;return arm.map((v,i)=>lerp(v,lerp(a[i],b[i],K.t),abl));};
  aR=blend(aR,'R');aL=blend(aL,'L');twist+=kv('tw',0)*abl;lean+=kv('ln',0)*abl;J.atk=st.at;}
 lean-=.5*hs;hd-=.55*hs;twist+=.18*hs;aL[3]+=.5*hs;aL[1]+=.45*Math.abs(hs);aR[0]-=.45*hs;aR[1]+=.5*Math.abs(hs);
 lean+=buck*.35-fall*.25;aR[0]+=fall*.5;aR[1]+=fall*1.1;aR[3]=lerp(aR[3],.3,fall);aL[0]+=fall*.4;aL[1]+=fall*1.0;aL[3]=lerp(aL[3],.4,fall);
 const T=v=>add(pel,ry(rx(v,lean),twist));J.lean=lean;J.twist=twist;J.T=T;J.pY=pY;
 J.chest=T([0,B.chestY+breath*.2*(1-m),0]);J.neck=T([0,B.neckY,0]);
 J.head=add(J.neck,ry(rx([0,B.neck,.4],lean*.4+hd-lean),twist*.6));J.headYaw=twist*.6;J.headPitch=lean*.4+hd;
 const arm=(side,A)=>{const sh=T([side*B.shW,B.shY+breath*.25*(1-m),0]),R=v=>ry(rx(v,lean*.5),twist);
  const du=R(limbDir(A[0],A[1],A[2],side)),elb=add(sh,mul(du,B.UA)),df=R(limbDir(A[0]+A[3],A[1]*.8,A[2],side)),hand=add(elb,mul(df,B.FA));
  return {sh,elb,hand,df,dw:R(limbDir(A[0]+A[3]+A[4],A[1]*.4,A[2]+A[5],side))};};
 const R1=arm(1,aR),L1=arm(-1,aL);
 J.sh1=R1.sh;J.elb1=R1.elb;J.hand1=R1.hand;J.sw=R1.dw;J.sh_1=L1.sh;J.elb_1=L1.elb;J.hand_1=L1.hand;J.fa_1=L1.df;J.fa1=R1.df;
 J.tip=add(R1.hand,mul(R1.dw,B.weaponLen));J.guard=add(R1.hand,mul(R1.dw,2.2));J.pommel=add(R1.hand,mul(R1.dw,-5));
 J.hide=sty.hide&&st.at>=sty.hide[0]&&st.at<sty.hide[1];
 J.glow=sty.glow&&st.at>=0?Math.sin(Math.PI*clamp((st.at-sty.glow[0])/(sty.glow[1]-sty.glow[0]),0,1)):0;
 return J;}
RIG.solve=solve;RIG.ATK=ATK;

/* ---------- animation state from the game ---------- */
function state(p,k,B){
 if(p._force){const f=p._force;return {yaw:f.yaw||0,ph:f.ph||0,m:f.m||0,spd:f.spd||0,t:f.t||0,at:f.at===undefined?-1:f.at,ht:f.ht===undefined?9:f.ht,dn:f.dn||0};}
 const now=G.clk;const R=p._rig||(p._rig={yaw:p.dir==='b'?Math.PI:p.dir==='s'?(p.face>0?Math.PI/2:-Math.PI/2):0,ph:0,m:0,spd:0,at:-1,ht:9,dn:0,fp:0,ap:0,last:now});
 if(p._force){const f=p._force;return {yaw:f.yaw||0,ph:f.ph||0,m:f.m||0,spd:f.spd||0,t:f.t||0,at:f.at===undefined?-1:f.at,ht:f.ht===undefined?9:f.ht,dn:f.dn||0};}
 const dt=clamp(now-R.last,0,.1);R.last=now;const sty=ATK[B.atk]||ATK.sweep;
 const sp=Math.hypot(p.vx||0,p.vy||0);R.spd+=(sp-R.spd)*Math.min(1,dt*10);R.m+=((sp>5?1:0)-R.m)*Math.min(1,dt*7);
 let tx=null,ty=null;if(R.at>=0&&R.at<.7&&p.atkA!==undefined){tx=Math.cos(p.atkA);ty=Math.sin(p.atkA);}else if(sp>5){tx=p.vx;ty=p.vy;}
 if(tx!==null){const tg=Math.atan2(tx,ty);let d=tg-R.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));R.yaw+=d*Math.min(1,dt*(R.at>=0?18:11));}
 if(R.m>.01){const S=strideOf(B,R.spd),f=Math.max(.72,Math.hypot(Math.sin(R.yaw),SQ*Math.cos(R.yaw)));R.ph+=dt*R.spd/(2*S*k*f);}
 const at=p.atkT||0;if(at>R.ap+.001&&(R.at<0||R.at>.62))R.at=0;R.ap=at;if(R.at>=0){R.at+=dt/sty.dur;if(R.at>=1)R.at=-1;}
 const fl=p.flash||0;if(fl>R.fp+.05)R.ht=0;R.fp=fl;R.ht+=dt;
 R.dn=p.down?Math.min(1,R.dn+dt):Math.max(0,R.dn-dt*3);
 return {yaw:R.yaw,ph:R.ph,m:R.m,spd:R.spd,t:now,at:R.at,ht:R.ht,dn:R.dn};}
RIG.state=state;

function drawImgSeg(c,sk,A,B){const im=sk&&sk.img;if(!im||!(im.naturalWidth||im.width))return false;const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;
 const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,sc=len/(((sk.b[1]-sk.a[1])*ih)||1);
 c.save();c.translate(A[0],A[1]);c.rotate(Math.atan2(dy,dx)-Math.PI/2);c.scale(sc,sc);c.drawImage(im,-sk.a[0]*iw,-sk.a[1]*ih);c.restore();return true;}

/* ================= skin renderer ================= */
function drawRig(c,id,p,x,y,dh,alpha,opt){
 opt=opt||{};const D=RIG.defs[id],B=D.B,SKD=opt.look&&window.lookSkin?lookSkin(id,opt.look):D.skin,k=dh/100,st=state(p,k,B),J=solve(st,B),hr=st.ht<.25?(1-st.ht/.25)*.55:0,IMG=RIGIMG[id]||{};
 const C={};for(const n in SKD.pal)C[n]=hr>0&&n!=='glow'?mixHex(SKD.pal[n],'#ff5a48',hr):SKD.pal[n];
 const bk=SKD.bulk||1,yaw=st.yaw,cy=Math.cos(yaw),sy=Math.sin(yaw),fa=J.fallA,fdir=sy>=0?-1:1,fc=Math.cos(fa),fs=Math.sin(fa);
 const W=v=>{let gx=v[0]*-cy+v[2]*sy,gy=v[0]*sy+v[2]*cy,yy=v[1];if(fa){const g2=gx*fc+yy*fs*fdir;yy=-gx*fs*fdir+yy*fc;gx=g2;}return [gx,gy,yy];};
 const P=v=>{const w=W(v);return [w[0],w[1]*SQ-w[2],w[1]];};
 const tFront=Math.cos(yaw+J.twist),hFront=Math.cos(yaw+J.headYaw),hSide=Math.sin(yaw+J.headYaw);
 const L=[];const push=(d,f)=>L.push({d,f});
 const seg=(A,Bq,wa,wb,col,name,noLine)=>{const a=P(A),b=P(Bq);wa*=bk;wb*=bk;push((a[2]+b[2])/2,()=>{if(name&&IMG[name]&&drawImgSeg(c,IMG[name],a,b))return;
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,cw=dx*ny-dy*nx>0;
  c.beginPath();c.moveTo(a[0]+nx*wa,a[1]+ny*wa);c.lineTo(b[0]+nx*wb,b[1]+ny*wb);c.arc(b[0],b[1],wb,Math.atan2(ny,nx),Math.atan2(ny,nx)+Math.PI,cw);c.lineTo(a[0]-nx*wa,a[1]-ny*wa);c.arc(a[0],a[1],wa,Math.atan2(-ny,-nx),Math.atan2(-ny,-nx)+Math.PI,cw);c.closePath();
  const sg=nx<0?1:-1,g=c.createLinearGradient(a[0]+nx*wa*sg,a[1]+ny*wa*sg,a[0]-nx*wa*sg,a[1]-ny*wa*sg);g.addColorStop(0,mixHex(col,'#ffffff',.3));g.addColorStop(.35,col);g.addColorStop(1,mixHex(col,'#000000',.38));
  c.fillStyle=g;c.fill();if(!noLine){c.strokeStyle=INK;c.lineWidth=1.25;c.stroke();}});};
 const ball=(A,r,col,rim,dd,sx)=>{const a=P(A);r*=bk;push(a[2]+(dd||.3),()=>{const g=c.createRadialGradient(a[0]-r*.35,a[1]-r*.45,r*.1,a[0],a[1],r);g.addColorStop(0,mixHex(col,'#ffffff',.4));g.addColorStop(1,mixHex(col,'#000000',.32));
  c.fillStyle=g;c.strokeStyle=INK;c.lineWidth=1.25;c.beginPath();c.ellipse(a[0],a[1],r*(sx||1),r*.9,0,0,T2);c.fill();c.stroke();if(rim){c.strokeStyle=rim;c.lineWidth=1.2;c.beginPath();c.ellipse(a[0],a[1],r*.68*(sx||1),r*.58,0,0,T2);c.stroke();}});};
 const poly=(pts3,d,fill,stroke,lw)=>{const pts=pts3.map(P);push(d===undefined?pts.reduce((s,q)=>s+q[2],0)/pts.length:d,()=>{c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1.2;c.stroke();}});};
 const box=(cen,hx,hy2,hz,tp,rot,col,dd,detail)=>{const pts=[];for(const a of [-1,1])for(const b of [-1,1])for(const z of [-1,1])pts.push(P(add(cen,rot([a*hx*bk*(b>0?tp:1),b*hy2,z*hz*bk]))));
  const hu=hull(pts.map(q=>[q[0],q[1]]));push(P(cen)[2]+(dd||0),()=>{c.beginPath();hu.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
   let mn=1e9,mx=-1e9;for(const q of hu){mn=Math.min(mn,q[0]);mx=Math.max(mx,q[0]);}const g=c.createLinearGradient(mn,0,mx,0);g.addColorStop(0,mixHex(col,'#ffffff',.2));g.addColorStop(.5,col);g.addColorStop(1,mixHex(col,'#000000',.36));
   c.fillStyle=g;c.fill();c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();if(detail){c.save();c.clip();detail();c.restore();}});};
 const rotT=v=>ry(rx(v,J.lean),J.twist),rotP=v=>ry(v,J.pY),n=s=>s>0?'1':'_1';
 const K={id,notrail:opt.notrail,c,C,J,B,S:SKD,P,W,push,seg,ball,poly,box,rotT,rotP,tFront,hFront,hSide,st,alpha:alpha===undefined?1:alpha,n,add,mul,mix3,ry,rx};
 // ---- legs ----
 const LG=SKD.legs||{};
 for(const s of [1,-1]){const q=n(s);
  seg(J['hip'+q],J['knee'+q],LG.tw||5.8,LG.kw||5,C[LG.thigh||'armor'],'thigh');
  seg(J['knee'+q],J['ank'+q],LG.sw||4.8,LG.aw||3.9,C[LG.shin||'armorDk'],'shin');
  if(LG.knee!==false)ball(J['knee'+q],LG.kr||4.8,C[LG.kneeC||'armorHi'],LG.kneeRim?C[LG.kneeRim]:null,.6);
  FEET[SKD.feet||'boot'](K,s);}
 // ---- skirt panels ----
 for(const sk of SKD.skirt||[])SKIRT(K,sk);
 // ---- belt / hips ----
 box(add(J.pel,[0,-2,0]),B.belt[0]*.72,6,B.belt[2]*.78,1,rotP,C[SKD.underC||'mail']);
 box(add(J.pel,[0,3.5,0]),B.belt[0],B.belt[1],B.belt[2],1,rotT,C[SKD.beltC||'armor'],.2);
 // ---- torso ----
 TORSO(K);
 // ---- neck & head ----
 if(SKD.gorget!==false)ball(J.neck,5.6,C[SKD.gorgetC||'armorDk'],SKD.gorgetRim?C[SKD.gorgetRim]:null,.2);
 HEAD(K);
 // ---- arms ----
 for(const s of [1,-1]){const q=n(s),sh=J['sh'+q],el=J['elb'+q],hn=J['hand'+q],A=SKD.arms||{};
  seg(sh,el,A.uw||4.9,A.ew||4.3,C[A.upper||'mail'],'upperarm');seg(el,hn,A.fw||4.7,A.hw||3.9,C[A.fore||'armor'],'forearm');
  if(A.elbow!==false)ball(el,4,C[A.elbowC||'armorHi'],null,.4);ball(hn,A.handR||4,C[A.hand||'armorDk'],null,.5);
  SHOULDER[SKD.shoulders||'none'](K,s);}
 // ---- held items ----
 if(SKD.weapon&&!J.hide)WEAPON[SKD.weapon](K);
 if(SKD.offhand)OFFHAND[SKD.offhand](K);
 if(J.glow>0&&SKD.pal.glow){for(const q of (B.atk==='cast2'?['1','_1']:['1'])){const h=P(J['hand'+q]);push(h[2]+2,()=>{const r=3.5+J.glow*4.5,g=c.createRadialGradient(h[0],h[1],0,h[0],h[1],r*1.8);g.addColorStop(0,'#ffffff');g.addColorStop(.25,SKD.pal.glow);g.addColorStop(1,SKD.pal.glow+'00');c.save();c.globalAlpha=K.alpha*J.glow;c.fillStyle=g;c.beginPath();c.arc(h[0],h[1],r*1.8,0,T2);c.fill();c.restore();});}}
 // ---- render ----
 L.sort((a,b)=>a.d-b.d);
 c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';c.globalAlpha=K.alpha;
 for(const it of L)it.f();
 if(opt.joints){c.fillStyle='#ff3';for(const nm in J){const v=J[nm];if(Array.isArray(v)&&v.length===3){const q=P(v);c.fillRect(q[0]-1,q[1]-1,2,2);}}}
 c.restore();
 return {J,P,st};}
RIG.draw=drawRig;

/* ---------- part library ---------- */
const FEET={
 boot:(K,s)=>{const {J,seg,C,n,add,mix3}=K,q=n(s),up=v=>add(v,[0,3.3,0]);seg(mix3(up(J['heel'+q]),J['ank'+q],.25),up(J['toe'+q]),3.6,3.1,C.boot||C.leatherDk,'foot');},
 fur:(K,s)=>{const {J,seg,ball,C,n,add,mix3}=K,q=n(s),up=v=>add(v,[0,3.6,0]);seg(mix3(up(J['heel'+q]),J['ank'+q],.25),up(J['toe'+q]),4.2,3.6,C.boot||C.leatherDk,'foot');ball(add(J['ank'+q],[0,1.5,0]),5.6,C.fur,null,.2,1.15);},
 claw:(K,s)=>{const {J,seg,poly,C,n,add,mix3,ry}=K,q=n(s),up=v=>add(v,[0,2.6,0]),toe=J['toe'+q],tip=add(toe,[0,-2,2.6]);seg(mix3(up(J['heel'+q]),J['ank'+q],.3),up(toe),3.2,2.6,C.skinDk,'foot');
  for(const o of [-2.2,0,2.2])poly([add(toe,[o-.7,.6,0]),add(toe,[o+.7,.6,0]),add(tip,[o*1.2,0,0])],undefined,'#e8e0c8','#141018',.8);}};
function SKIRT(K,sk){const {J,P,push,c,C,add,mix3,ry,rx}=K;const N=sk.n||2,angs=sk.angs||Array.from({length:N},(_,i)=>i/N*T2);
 for(let i=0;i<angs.length;i++){const th=angs[i],sn=Math.sin(th),cs=Math.cos(th),rxv=sk.rx||13.5,rzv=sk.rz||8.6;
  const top=J.T([sn*rxv,sk.y===undefined?4:sk.y,cs*rzv]),tan=ry([cs,0,-sn],J.twist),w=(sk.w||17)/2,len=sk.len||22;
  const side=sn>.3?1:sn<-.3?-1:0,kn=side?J['knee'+(side>0?'1':'_1')]:mix3(J.knee1,J.knee_1,.5),hp=side?J['hip'+(side>0?'1':'_1')]:mix3(J.hip1,J.hip_1,.5);
  const fol=(sk.follow===undefined?1:sk.follow)*len/20,dz=(kn[2]-hp[2])*fol,dx=(kn[0]-hp[0])*fol*.3,out=ry([sn,0,cs],J.twist);
  const bot=add(add(top,[dx,-len,dz]),[out[0]*1.8,0,out[2]*1.8]),tl=add(top,[tan[0]*w,0,tan[2]*w]),tr=add(top,[-tan[0]*w,0,-tan[2]*w]),w2=w*(sk.taper||.85);
  const bl=add(bot,[tan[0]*w2,0,tan[2]*w2]),br=add(bot,[-tan[0]*w2,0,-tan[2]*w2]);
  let pts3=[tl,tr,br];if(sk.jag){for(let j=1;j<=3;j++){const f=j/4;pts3.push(add(mix3(br,bl,f),[0,(j%2?2.6:-1)*(sk.jag||1),0]));}}else pts3.push(add(mix3(br,bl,.5),[0,-2.4,0]));pts3.push(bl);
  const pts=pts3.map(P),dep=P(top)[2]+cs*(sk.dz||6.5),col=C[(i%2&&sk.col2)?sk.col2:(sk.col||'cloth')];
  push(dep,()=>{c.beginPath();pts.forEach((q,ii)=>ii?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=cs<-.3&&!sk.col2?RIG.util.mixHex(col,'#000000',.25):col;c.fill();
   if(sk.trim){c.strokeStyle=C[sk.trim];c.lineWidth=1.5;c.stroke();}c.strokeStyle='#141018';c.lineWidth=.7;c.stroke();
   if(sk.emblem&&cs>.5&&K.EMB)K.EMB(P(add(top,[0,-len*.45,0])),sk.emblem,cs);});}}
function TORSO(K){const {J,B,S,C,P,box,rotT,tFront,c}=K,T0=S.torso||{},tor=J.T([0,17,0]),face=tFront>0?1:-1;
 box(tor,B.torso[0],B.torso[1],B.torso[2],B.torso[3],rotT,C[T0.col||'armor'],.5,()=>{
  c.strokeStyle='rgba(20,16,24,.45)';c.lineWidth=.9;
  if(T0.bands!==false)for(const yy of [-4,-8]){const A=P(J.T([-B.torso[0]-1,17+yy,(B.torso[2]+.3)*face])),Bq=P(J.T([B.torso[0]+1,17+yy,(B.torso[2]+.3)*face]));c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();}
  if(T0.pecs&&tFront>.1){for(const s of [-1,1]){const A=P(J.T([s*1,22,B.torso[2]+.2])),Bq=P(J.T([s*B.torso[0]*.7,19,B.torso[2]+.2]));c.beginPath();c.moveTo(A[0],A[1]);c.quadraticCurveTo((A[0]+Bq[0])/2,Bq[1]+3,Bq[0],Bq[1]);c.stroke();}}
  if(T0.strap){const z=(B.torso[2]+.4)*face,A=P(J.T([-B.torso[0]*.85,27,z])),Bq=P(J.T([B.torso[0]*.85,7,z]));c.strokeStyle=C[T0.strapC||'leather'];c.lineWidth=2.8;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();}
  if(T0.emblem&&tFront>.12)EMB(K,P(J.T([0,19,B.torso[2]+.2])),T0.emblem,tFront);
  if(T0.back&&tFront<-.12){const A=P(J.T([-12,26,-B.torso[2]-.2])),Bq=P(J.T([12,8,-B.torso[2]-.2]));c.strokeStyle=C.leather;c.lineWidth=2.6;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();}
  const bw=B.torso[0]*.92,bA=P(J.T([-bw,6,(B.torso[2]+.3)*face])),bB=P(J.T([bw,6,(B.torso[2]+.3)*face])),bC=P(J.T([-bw,6,-(B.torso[2]+.3)*face])),bD=P(J.T([bw,6,-(B.torso[2]+.3)*face]));
  c.fillStyle=C[T0.beltC||'leather'];c.beginPath();c.moveTo(bA[0],bA[1]-1.8);c.lineTo(bB[0],bB[1]-1.8);c.lineTo(bD[0],bD[1]-1.8);c.lineTo(bD[0],bD[1]+1.8);c.lineTo(bB[0],bB[1]+1.8);c.lineTo(bA[0],bA[1]+1.8);c.lineTo(bC[0],bC[1]+1.8);c.lineTo(bC[0],bC[1]-1.8);c.closePath();c.fill();
  if(tFront>.2){const bk=P(J.T([0,6,B.torso[2]+.3]));if(T0.buckle==='skull'){c.fillStyle='#e8e0c8';c.beginPath();c.arc(bk[0],bk[1],2.6,0,T2);c.fill();c.fillStyle='#141018';c.fillRect(bk[0]-1.4,bk[1]-.8,1,1);c.fillRect(bk[0]+.4,bk[1]-.8,1,1);}else{c.fillStyle=C.trim;c.fillRect(bk[0]-1.8,bk[1]-2,3.6,4);}}});
 K.EMB=(pos,kind,f)=>EMB(K,pos,kind,f);}
function EMB(K,pos,kind,f){const {c,C,alpha}=K;c.save();c.translate(pos[0],pos[1]);c.scale(Math.max(.25,f)*1.25,1.25);c.globalAlpha=Math.min(1,(f-.1)*3)*alpha;
 if(kind==='tower'){c.fillStyle=C.trim;c.strokeStyle=C.trimDk||'#8a6430';c.lineWidth=.8;c.fillRect(-2.2,-6,4.4,9);c.strokeRect(-2.2,-6,4.4,9);for(const xx of [-3,-.7,1.6])c.fillRect(xx,-7.5,1.4,2);
  for(const s of [-1,1]){c.beginPath();c.moveTo(s*2.6,-3);c.quadraticCurveTo(s*8,-7,s*8.5,-1);c.quadraticCurveTo(s*6,0,s*2.6,2);c.closePath();c.fill();c.stroke();}}
 else if(kind==='sun'){c.fillStyle=C.trim;c.strokeStyle=C.trim;c.lineWidth=1.1;c.beginPath();c.arc(0,-1,2.6,0,T2);c.fill();for(let i=0;i<8;i++){const a=i/8*T2;c.beginPath();c.moveTo(Math.cos(a)*3.6,-1+Math.sin(a)*3.6);c.lineTo(Math.cos(a)*(i%2?5.4:6.8),-1+Math.sin(a)*(i%2?5.4:6.8));c.stroke();}}
 else if(kind==='gem'){const g=c.createRadialGradient(0,-1,0,0,-1,11);g.addColorStop(0,'#ffffff');g.addColorStop(.25,C.glow);g.addColorStop(1,C.glow+'00');c.fillStyle=g;c.beginPath();c.arc(0,-1,11,0,T2);c.fill();
  c.fillStyle=C.glow;c.strokeStyle='#e8f6ff';c.lineWidth=.8;c.beginPath();c.moveTo(0,-6);c.lineTo(3.4,-1);c.lineTo(0,4);c.lineTo(-3.4,-1);c.closePath();c.fill();c.stroke();c.strokeStyle=C.trim;c.lineWidth=1.2;c.beginPath();c.moveTo(0,-7.5);c.lineTo(4.8,-1);c.lineTo(0,5.5);c.lineTo(-4.8,-1);c.closePath();c.stroke();}
 else if(kind==='leaf'){c.fillStyle=C.trim;c.beginPath();c.moveTo(0,-7);c.quadraticCurveTo(4.5,-1,0,5);c.quadraticCurveTo(-4.5,-1,0,-7);c.fill();c.strokeStyle=C.armorDk;c.lineWidth=.6;c.beginPath();c.moveTo(0,-6);c.lineTo(0,4);c.stroke();}
 c.restore();}
const SHOULDER={none:()=>{},
 pauldron:(K,s)=>{const {J,P,push,c,C,n}=K,S2=P(J['sh'+n(s)]),bk=K.S.bulk||1,R=8.8*bk*(K.S.pR||1);push(S2[2]+.35,()=>{const g=c.createRadialGradient(S2[0]-3,S2[1]-4,1,S2[0],S2[1],R);g.addColorStop(0,RIG.util.mixHex(C.armor,'#ffffff',.45));g.addColorStop(1,RIG.util.mixHex(C.armor,'#000000',.3));
  c.fillStyle=g;c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(S2[0],S2[1],R,R*.86,0,0,T2);c.fill();c.stroke();c.strokeStyle=C.trim;c.lineWidth=1.4;c.beginPath();c.ellipse(S2[0],S2[1]+1.6,R*.9,R*.72,0,.15,Math.PI-.15);c.stroke();});},
 fur:(K,s)=>{const {J,P,push,c,C,n}=K,S2=P(J['sh'+n(s)]),R=10*(K.S.bulk||1);push(S2[2]+.35,()=>{c.fillStyle=C.fur;c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();for(let i=0;i<=14;i++){const a=i/14*T2,r=R*(i%2?.86:1.06);c.lineTo(S2[0]+Math.cos(a)*r,S2[1]+Math.sin(a)*r*.82);}c.closePath();c.fill();c.stroke();
  c.strokeStyle=RIG.util.mixHex(C.fur,'#ffffff',.25);c.lineWidth=1;for(let i=0;i<5;i++){const a=-2.6+i*.5;c.beginPath();c.moveTo(S2[0]+Math.cos(a)*R*.3,S2[1]+Math.sin(a)*R*.3);c.lineTo(S2[0]+Math.cos(a)*R*.85,S2[1]+Math.sin(a)*R*.7);c.stroke();}
  if(K.S.spike){c.fillStyle='#d8cfb0';c.beginPath();c.moveTo(S2[0]-2,S2[1]-R*.6);c.lineTo(S2[0]+s*-1,S2[1]-R*1.35);c.lineTo(S2[0]+2,S2[1]-R*.6);c.fill();c.stroke();}});},
 leaf:(K,s)=>{const {J,P,push,c,C,n}=K,S2=P(J['sh'+n(s)]);push(S2[2]+.35,()=>{c.strokeStyle=INK;c.lineWidth=1.1;for(let i=0;i<4;i++){const a=-Math.PI/2+(i-1.5)*.55,l=10+(i%2)*3;c.fillStyle=i%2?C.armor:C.leaf||C.armorHi;c.beginPath();c.moveTo(S2[0]+Math.cos(a+1.3)*3,S2[1]+Math.sin(a+1.3)*3);c.quadraticCurveTo(S2[0]+Math.cos(a)*l*.7+3,S2[1]+Math.sin(a)*l*.7,S2[0]+Math.cos(a)*l,S2[1]+Math.sin(a)*l);c.quadraticCurveTo(S2[0]+Math.cos(a)*l*.6-3,S2[1]+Math.sin(a)*l*.6,S2[0]+Math.cos(a-1.3)*3,S2[1]+Math.sin(a-1.3)*3);c.closePath();c.fill();c.stroke();}
  const g=c.createRadialGradient(S2[0]-2,S2[1]-3,1,S2[0],S2[1],6.5);g.addColorStop(0,RIG.util.mixHex(C.armor,'#ffffff',.3));g.addColorStop(1,C.armorDk);c.fillStyle=g;c.beginPath();c.ellipse(S2[0],S2[1],6.5,5.6,0,0,T2);c.fill();c.stroke();});}};
/* head: base, hair (back pieces are separate depth items so they hide behind the body correctly), face, ears, nose, tusks */
function HEAD(K){const {J,P,push,c,C,S,hFront,hSide,add,ry,rx}=K,H=S.head||{},r=H.r||7.4,hd=P(J.head),hy=J.headYaw,hp=J.headPitch||0;
 const HR=v=>add(J.head,ry(rx(v,hp*.5),hy));
 // long hair / braid / tail hanging down the back
 if(H.hair==='long'||H.hair==='braid'||H.hair==='topknot'){
  const top=HR([0,r*.4,-r*.55]),len=H.len||(H.hair==='topknot'?9:18),bot=add(HR([0,r*.1,-r*.95]),[0,-len,-1.5-J.lean*8]);
  const w=H.hair==='long'?r*.95:H.hair==='braid'?2.6:2;const a=P(top),b=P(bot);
  push((a[2]+b[2])/2,()=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;c.fillStyle=C.hair;c.strokeStyle=INK;c.lineWidth=1.1;
   c.beginPath();c.moveTo(a[0]+nx*w,a[1]+ny*w);c.quadraticCurveTo((a[0]+b[0])/2+nx*w*1.1,(a[1]+b[1])/2+ny*w*1.1,b[0]+nx*w*.45,b[1]+ny*w*.45);c.lineTo(b[0],b[1]+2);c.lineTo(b[0]-nx*w*.45,b[1]-ny*w*.45);c.quadraticCurveTo((a[0]+b[0])/2-nx*w*1.1,(a[1]+b[1])/2-ny*w*1.1,a[0]-nx*w,a[1]-ny*w);c.closePath();c.fill();c.stroke();
   if(H.hair==='braid'||H.hair==='topknot'){c.strokeStyle=RIG.util.mixHex(C.hair,'#000000',.35);c.lineWidth=.8;for(let i=1;i<6;i++){const f=i/6,x0=a[0]+dx*f,y0=a[1]+dy*f;c.beginPath();c.moveTo(x0+nx*w*.8,y0+ny*w*.8);c.lineTo(x0-nx*w*.8,y0-ny*w*.8+1.2);c.stroke();}}
   if(H.band){c.fillStyle=C[H.band];c.fillRect(a[0]+dx*.35-2,a[1]+dy*.35-1,4,2.2);}});}
 // ears: leaf shapes in screen space from a projected root, so they never collapse to a line edge-on
 const ears=[];if(H.ears){for(const sd of [1,-1]){const base=P(HR([sd*r*.82,r*.12,-.6])),tip=P(HR(H.ears==='troll'?[sd*r*2.3,r*.15,-2]:[sd*r*1.5,r*.7,-2.2]));ears.push({base,tip,far:base[2]<hd[2]-.4});}}
 const drawEar=e=>{let dx=e.tip[0]-e.base[0],dy=e.tip[1]-e.base[1];const L0=Math.hypot(dx,dy);const want=H.ears==='troll'?r*1.25:r*.75;if(L0<want){const sx=Math.sign(dx)||1;dx=dx*.4+sx*want*.9;dy=dy*.4-want*(H.ears==='troll'?.1:.45);}
  const l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,wd=H.ears==='troll'?2.6:1.8,bx=e.base[0],by=e.base[1];
  c.fillStyle=e.far?RIG.util.mixHex(C.skin,'#000000',.15):C.skin;c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(bx+nx*wd*1.3,by+ny*wd*1.3);c.quadraticCurveTo(bx+dx*.5+nx*wd,by+dy*.5+ny*wd,bx+dx,by+dy);c.quadraticCurveTo(bx+dx*.5-nx*wd*.6,by+dy*.5-ny*wd*.6,bx-nx*wd*1.3,by-ny*wd*1.3);c.closePath();c.fill();c.stroke();};
 push(hd[2]+1,()=>{const x0=hd[0],y0=hd[1];const IM=RIGIMG[K.id]||{};for(const e of ears)if(e.far)drawEar(e);if(IM.head_f&&drawImgSeg(c,hFront>.4?IM.head_f:hFront<-.4?IM.head_b:IM.head_s,[x0,y0+r],[x0,y0-r]))return;
  c.fillStyle=C.skin;c.strokeStyle=INK;c.lineWidth=1.3;c.beginPath();c.ellipse(x0,y0,r*(H.wide||.86),r,0,0,T2);c.fill();c.stroke();
  const fw=Math.max(.15,hFront),fx=x0+hSide*r*.38;
  // hair cap
  c.fillStyle=C.hair;
  if(H.hair==='bald'){}
  else if(H.hair==='topknot'){c.beginPath();c.ellipse(x0-hSide*r*.3,y0-r*.62,r*.55,r*.38,0,0,T2);c.fill();const kx=x0-hSide*r*.55,ky=y0-r*1.05;c.beginPath();c.ellipse(kx,ky,r*.36,r*.3,0,0,T2);c.fill();c.stroke();}
  else if(hFront>-.35){c.beginPath();c.ellipse(x0-hSide*1.4,y0-r*.42,r*.92,r*.64,0,Math.PI,T2);c.fill();if(H.hair==='long'||H.hair==='braid'){for(const s of [-1,1]){if(s*hSide>.5)continue;c.beginPath();c.ellipse(x0+s*r*.78*fw-hSide*r*.3,y0+r*.15,r*.24,r*.7,0,0,T2);c.fill();}}}
  else{c.beginPath();c.ellipse(x0,y0-r*.18,r*.9,r*.86,0,0,T2);c.fill();}
  if(hFront>-.35){
   if(H.beard){c.fillStyle=C.beard||C.hair;c.beginPath();c.ellipse(fx,y0+r*(H.beard==='long'?.62:.45),r*.6*(.5+.5*fw),r*(H.beard==='long'?.72:.5),0,0,Math.PI);if(H.beard==='long')c.ellipse(fx,y0+r*.5,r*.6*(.5+.5*fw),r*1.05,0,0,Math.PI);c.fill();}
   c.fillStyle=H.eyes||INK;for(const s of [-1,1]){const ex=fx+s*r*.32*fw;if(fw>.35||s===(hSide>0?1:-1))c.fillRect(ex-.75,y0-r*.1,1.5,H.female?1.9:1.6);}
   if(H.brow){c.strokeStyle=INK;c.lineWidth=1.1;c.beginPath();c.moveTo(fx-r*.55*fw,y0-r*.3);c.lineTo(fx+r*.55*fw,y0-r*.25);c.stroke();}
   if(H.nose!=='troll'){c.strokeStyle=C.skinDk;c.lineWidth=.9;c.beginPath();c.moveTo(fx+hSide*r*.15,y0+r*.02);c.lineTo(fx+hSide*r*(.15+.3*(1-fw)),y0+r*.28);c.stroke();}
   if(H.female){c.fillStyle='#a8524a';c.fillRect(fx-1.2*fw+hSide*.6,y0+r*.5,2.4*fw+.4,.9);}
   if(H.tusks){c.fillStyle='#efe6cc';c.strokeStyle=INK;c.lineWidth=.6;for(const s of [-1,1]){if(fw<.3&&s!==(hSide>0?1:-1))continue;const tx=fx+s*r*.3*fw;c.beginPath();c.moveTo(tx-1,y0+r*.55);c.lineTo(tx+1,y0+r*.55);c.lineTo(tx+s*.3,y0+r*.15);c.closePath();c.fill();c.stroke();}}}
  for(const e of ears)if(!e.far)drawEar(e);
 });
 if(H.nose==='troll'){const a=HR([0,-r*.02,r*.75]),b=HR([0,-r*.12,r*1.45]);K.seg(a,b,2.2,1.5,C.skin,null);}}
function poly3(K,pts3,fill){const pts=pts3.map(K.P),c=K.c;K.push(pts.reduce((s,q)=>s+q[2],0)/pts.length,()=>{c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=INK;c.lineWidth=1.1;c.stroke();});}
const WEAPON={
 sword:K=>{const {J,P,push,c,C,st}=K,d=Math.max((P(J.guard)[2]+P(J.tip)[2])/2,P(J.hand1)[2]-3)+.3,IM=RIGIMG[K.id]||{};
  push(d,()=>{const A=P(J.pommel),Bq=P(J.tip),Gd=P(J.guard);if(IM.sword&&drawImgSeg(c,IM.sword,A,Bq))return;
   c.lineCap='butt';c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(Gd[0],Gd[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();c.strokeStyle=C.blade||'#d8e2ee';c.lineWidth=3.2;c.stroke();
   c.strokeStyle='#ffffff';c.lineWidth=1;c.beginPath();c.moveTo(Gd[0],Gd[1]);c.lineTo(lerp(Gd[0],Bq[0],.96),lerp(Gd[1],Bq[1],.96));c.stroke();
   c.strokeStyle=C.leatherDk;c.lineWidth=2.8;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Gd[0],Gd[1]);c.stroke();
   const an=Math.atan2(Bq[1]-Gd[1],Bq[0]-Gd[0])+Math.PI/2;c.strokeStyle=C.trim;c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(Gd[0]+Math.cos(an)*4.8,Gd[1]+Math.sin(an)*4.8);c.lineTo(Gd[0]-Math.cos(an)*4.8,Gd[1]-Math.sin(an)*4.8);c.stroke();
   c.fillStyle=C.trim;c.beginPath();c.arc(A[0],A[1],1.8,0,T2);c.fill();});
  const sty=ATK[K.B.atk];if(sty.trail&&st.at>sty.trail[0]&&st.at<sty.trail[1]&&!K.notrail){const pts=[];for(let i=0;i<5;i++){const u=st.at-i*.016;if(u<sty.trail[0]-.01)break;const J2=solve(Object.assign({},st,{at:u}),K.B);pts.push([P(J2.tip),P(mix3(J2.hand1,J2.tip,.72))]);}
   const fade=1-Math.max(0,(st.at-(sty.trail[1]-.1))/.1);if(pts.length>2)push(d-.1,()=>{c.save();c.globalAlpha=K.alpha*.42*fade;c.fillStyle=C.trail||'#dceaff';c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0][0],q[0][1]):c.moveTo(q[0][0],q[0][1]));for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][1][0],pts[i][1][1]);c.closePath();c.fill();c.restore();});}},
 axe:K=>{const {J,P,push,c,C,add,mul}=K,top=add(J.hand1,mul(J.sw,20)),bot=add(J.hand1,mul(J.sw,-6)),d=Math.max((P(J.hand1)[2]+P(top)[2])/2,P(J.hand1)[2]-3)+.3;
  push(d,()=>{const A=P(bot),Bq=P(top);c.lineCap='round';c.strokeStyle=INK;c.lineWidth=4.4;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();c.strokeStyle=C.leather;c.lineWidth=2.8;c.stroke();
   const dx=Bq[0]-A[0],dy=Bq[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux,sg=(K.hSide>=0?1:-1);
   const hx=Bq[0]-ux*4,hy=Bq[1]-uy*4;c.fillStyle=C.blade||'#b8c2cc';c.strokeStyle=INK;c.lineWidth=1.2;c.beginPath();c.moveTo(hx+ux*3,hy+uy*3);c.quadraticCurveTo(hx+nx*sg*10+ux*8,hy+ny*sg*10+uy*8,hx+nx*sg*12+ux*1,hy+ny*sg*12+uy*1);c.quadraticCurveTo(hx+nx*sg*10-ux*8,hy+ny*sg*10-uy*8,hx-ux*5,hy-uy*5);c.closePath();c.fill();c.stroke();
   c.strokeStyle='#ffffff';c.lineWidth=.8;c.beginPath();c.moveTo(hx+nx*sg*11+ux*4,hy+ny*sg*11+uy*4);c.quadraticCurveTo(hx+nx*sg*12.4,hy+ny*sg*12.4,hx+nx*sg*11-ux*4,hy+ny*sg*11-uy*4);c.stroke();});},
 spear:K=>{const {J,P,push,c,C,add,mul}=K,top=add(J.hand1,mul(J.sw,46)),bot=add(J.hand1,mul(J.sw,-34)),d=Math.max((P(J.hand1)[2]+P(top)[2])/2,P(J.hand1)[2]-3)+.3,IM=RIGIMG[K.id]||{};
  push(d,()=>{const A=P(bot),Bq=P(top);if(IM.spear&&drawImgSeg(c,IM.spear,A,Bq))return;c.lineCap='round';c.strokeStyle=INK;c.lineWidth=3.6;c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(Bq[0],Bq[1]);c.stroke();c.strokeStyle=C.shaft||C.leather;c.lineWidth=2.2;c.stroke();
   const dx=Bq[0]-A[0],dy=Bq[1]-A[1],l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux;c.fillStyle=C.blade||'#c8ccd0';c.strokeStyle=INK;c.lineWidth=1;c.beginPath();c.moveTo(Bq[0]+ux*9,Bq[1]+uy*9);c.lineTo(Bq[0]+nx*2.8,Bq[1]+ny*2.8);c.lineTo(Bq[0]-ux*2,Bq[1]-uy*2);c.lineTo(Bq[0]-nx*2.8,Bq[1]-ny*2.8);c.closePath();c.fill();c.stroke();
   if(C.feather){c.fillStyle=C.feather;c.beginPath();c.moveTo(Bq[0]-ux*4,Bq[1]-uy*4);c.lineTo(Bq[0]-ux*12+nx*3,Bq[1]-uy*12+ny*3);c.lineTo(Bq[0]-ux*10,Bq[1]-uy*10);c.closePath();c.fill();}});}};
const OFFHAND={
 kite:K=>{const {J,P,W,push,c,C,add,mul,ry}=K,fwd=ry([0,0,1],J.twist+.25),up=[0,1,0],rt=ry([1,0,0],J.twist+.25),sc=add(mix3(J.elb_1,J.hand_1,.55),add(mul(fwd,3.5),[0,2,0])),sF=W(fwd)[1];
  const dd=sF>0?Math.max(P(sc)[2],P(J.hand_1)[2],P(J.elb_1)[2])+1.2:Math.min(P(sc)[2],P(J.hand_1)[2],P(J.elb_1)[2])-.6;
  push(dd,()=>{const pts=[[-8.5,12],[8.5,12],[9,-1],[0,-17],[-9,-1]].map(q=>P(add(sc,add(mul(rt,q[0]),mul(up,q[1])))));c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
   if(sF>0){c.fillStyle=C.shield||C.cloth;c.fill();c.strokeStyle=C.trim;c.lineWidth=2.2;c.stroke();c.strokeStyle=INK;c.lineWidth=.8;c.stroke();const ctr=P(add(sc,[0,2,0])),ws=Math.max(.2,Math.abs(pts[1][0]-pts[0][0])/17);EMB(K,[ctr[0],ctr[1]],K.S.shieldEmblem||'tower',ws);}
   else{c.fillStyle=C.leather;c.fill();c.strokeStyle=C.armorDk;c.lineWidth=2;c.stroke();c.strokeStyle=INK;c.lineWidth=.8;c.stroke();}});}};
RIG.parts={FEET,SHOULDER,WEAPON,OFFHAND,EMB};
/* foot-slide check: walk at a speed and report how far a planted foot drifts on screen (px) */
RIG.slideTest=function(id,speed,dh,yaw){const p={x:0,y:0,vx:Math.sin(yaw)*speed,vy:Math.cos(yaw)*speed};const k=dh/100;let worst=0,cur=null;const clk0=G.clk,cv=document.createElement('canvas').getContext('2d');
 p._rig={yaw,ph:0,m:1,spd:speed,at:-1,ht:9,dn:0,fp:0,ap:0,last:G.clk};
 for(let i=0;i<120;i++){G.clk+=1/60;p.x+=p.vx/60;p.y+=p.vy/60;const r=drawRig(cv,id,p,p.x,p.y,dh,1,{});const ph=((p._rig.ph%1)+1)%1,q=r.P(r.J.ank1),sx=p.x+q[0]*k,sy2=p.y+q[1]*k;
  if(ph>.18&&ph<.42){if(!cur)cur={x:sx,y:sy2};worst=Math.max(worst,Math.hypot(sx-cur.x,sy2-cur.y));}else cur=null;}
 G.clk=clk0;return +worst.toFixed(2);};
/* automatic checks used by the review sheets: NaNs, feet below ground, hand reach, total height */
RIG.check=function(id){const D=RIG.defs[id],B=D.B,out={nan:0,underground:0,height:0};const states=[];
 for(const ph of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9])states.push({m:1,spd:160,ph,t:0,at:-1,ht:9,dn:0});for(let u=0;u<1;u+=.05)states.push({m:0,spd:0,ph:0,t:0,at:u,ht:9,dn:0});
 for(const s of states){const J=solve(s,B);for(const nm in J){const v=J[nm];if(Array.isArray(v)&&v.length===3){if(v.some(x=>!isFinite(x)))out.nan++;}}
  for(const q of ['heel1','toe1','heel_1','toe_1'])if(J[q][1]<-.6)out.underground++;out.height=Math.max(out.height,J.head[1]+(D.skin.head&&D.skin.head.r||7.4));}
 out.height=+out.height.toFixed(1);out.slide=Math.max(RIG.slideTest(id,160,70,Math.PI/2),RIG.slideTest(id,160,70,Math.PI/4));return out;};
/* register a hero rig: RIG.add(id,{body:{...},skin:{...}}) */
RIG.add=function(id,def){RIG.defs[id]={B:Object.assign({},BODY,def.body||{}),skin:def.skin};RIG[id]=(c,p,h,x,y,dh,alpha,opt)=>drawRig(c,id,p,x,y,dh,alpha,Object.assign({},opt||{}));};
})();
