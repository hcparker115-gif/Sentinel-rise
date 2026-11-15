/* ============================ third-person camera (prototype) ============================
   An MMO-style view of the same game. Nothing in the simulation changes: every unit still lives on the flat
   x/y map. This module only draws that map in 3D with a camera behind the hero.
   GROUND  the 2D ground (terrain chunks, decals, territory, telegraph wedges, coins, shots, effects) is drawn into a
           texture around the hero each frame and laid on a plane.
   UPRIGHT props use their painted images as camera-facing cutouts; units and structures are drawn by their own 2D
           draw code into atlas cells, which become cutouts too, so every frame, flash and health bar carries over.
   PEAKS   the mountain ridges become real 3D peaks.
   CAMERA  behind the hero, looking north by default. Q / E or right-drag to turn, wheel to zoom, R to face north,
           V to switch views. On touch: the left half steers, drag on the right half turns the camera.
   Delves, command mode and the strategist role use the top-down view for now. Mountains are low-poly; the art is
   still the 2D sprites, so units do not turn with the camera yet. */
const R3D={on:typeof NO3D==='undefined'&&!!(typeof save!=='undefined'&&save.cam3d),ok:false,yaw:0,dist:430,pass:null,frame:0,
 GA:2400,GS:1280, // ground texture: world units covered, pixels
 CW:240,CH:300,CB:20,CK:.75, // unit cell: world width, height above feet, depth below, pixels per unit
 BW:720,BH:620,BB:60,BK:.42, // structure cell
 init(){if(this.gl)return this.ok;const cv=document.createElement('canvas');cv.id='c3d';cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;display:none;z-index:0';
  document.body.insertBefore(cv,$('#c'));this.cv=cv;const gl=cv.getContext('webgl',{antialias:true,alpha:false});this.gl=gl;if(!gl)return this.ok=false;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.warn(gl.getShaderInfoLog(o));return o;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);return p;};
  const FOG='uniform vec3 F;uniform vec2 FR;';
  this.pT=prog('attribute vec3 p;attribute vec2 u;attribute float a;uniform mat4 M;varying vec2 v;varying float d,al;void main(){vec4 q=M*vec4(p,1.);gl_Position=q;v=u;d=q.w;al=a;}',
   'precision mediump float;uniform sampler2D T;'+FOG+'varying vec2 v;varying float d,al;void main(){vec4 c=texture2D(T,v);if(c.a<.1)discard;float f=clamp((d-FR.x)/(FR.y-FR.x),0.,1.);gl_FragColor=vec4(mix(c.rgb,F,f),c.a*al);}');
  this.pM=prog('attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 M;varying vec3 k;varying float d;void main(){vec4 q=M*vec4(p,1.);gl_Position=q;d=q.w;float l=.45+.55*max(dot(normalize(n),normalize(vec3(-.4,.85,.35))),0.);k=c*l;}',
   'precision mediump float;'+FOG+'varying vec3 k;varying float d;void main(){float f=clamp((d-FR.x)/(FR.y-FR.x),0.,1.);gl_FragColor=vec4(mix(k,F,f),1.);}');
  this.pS=prog('attribute vec2 p;varying float y;void main(){gl_Position=vec4(p,.999,1.);y=p.y;}','precision mediump float;uniform vec3 A,B;varying float y;void main(){gl_FragColor=vec4(mix(B,A,clamp(y*.8+.35,0.,1.)),1.);}');
  this.buf=gl.createBuffer();this.mbuf=gl.createBuffer();this.sbuf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.sbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  this.texs=new Map();
  this.gc=document.createElement('canvas');this.gc.width=this.gc.height=this.GS;this.gx=this.gc.getContext('2d');this.fpsT=0;this.fpsN=0;
  this.at=document.createElement('canvas');this.at.width=2048;this.at.height=2048;this.ax=this.at.getContext('2d');
  this.bt=document.createElement('canvas');this.bt.width=2048;this.bt.height=2048;this.bx=this.bt.getContext('2d');
  this.gT=this.mkTex();this.aT=this.mkTex();this.bT=this.mkTex();this.mtFor=null;
  this.input();return this.ok=true;},
 mkTex(){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;},
 up(t,src){const gl=this.gl;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);},
 imgTex(im){let t=this.texs.get(im);if(!t){t=this.mkTex();this.up(t,im);this.texs.set(im,t);}return t;},
 /* where the 3D view is used */
 active(){return this.on&&G&&G.zone==='world'&&!G.cmd&&G.role!=='strat'&&!(G.trans&&G.trans.ph===1);},
 toggle(v){if(typeof NO3D!=='undefined'){this.on=false;return;}this.on=v===undefined?!this.on:!!v;if(this.on&&!this.init()){this.on=false;toast('3D view needs WebGL, which this browser does not offer');}save.cam3d=this.on?1:0;try{writeSave();}catch(_){}
  const b=$('#cam3d');if(b)b.textContent=this.on?'2D':'3D';if(!this.on&&this.cv)this.cv.style.display='none';},
 input(){addEventListener('keydown',e=>{if(!G||G.state!=='play')return;const k=e.key.toLowerCase();if(k==='v')this.toggle();if(k==='r')this.yaw=0;});
  addEventListener('wheel',e=>{if(!this.active())return;this.dist=clamp(this.dist*(e.deltaY>0?1.1:.9),220,820);},{passive:true});
  let drag=null;const cv=$('#c');cv.addEventListener('contextmenu',e=>{if(this.active())e.preventDefault();});
  cv.addEventListener('pointerdown',e=>{if(!this.active())return;const touchRight=e.pointerType!=='mouse'&&e.clientX>W*.5;if(e.button===2||touchRight){drag={id:e.pointerId,x:e.clientX};e.stopImmediatePropagation();}},true);
  addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){this.yaw+=(e.clientX-drag.x)*.006;drag.x=e.clientX;}});
  addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null;});},
 /* camera-relative steering: "up" on the stick walks where the camera looks */
 steer(ix,iy){if(!this.active())return [ix,iy];const c=Math.cos(this.yaw),s=Math.sin(this.yaw);return [ix*c-iy*s,ix*s+iy*c];},
 tick(dt){if(!this.active())return;if(keys['q'])this.yaw-=1.8*dt;if(keys['e']&&!(typeof Gear!=='undefined'&&Gear.near()))this.yaw+=1.8*dt;},
 /* ---------- matrices ---------- */
 mats(){const p=G.p,a=this.yaw,fx=Math.sin(a),fz=-Math.cos(a),pitch=.3+(this.dist-220)/600*.35,d=this.dist;
  const tx=p.x,ty=60,tz=p.y,ex=tx-fx*d*Math.cos(pitch),ey=ty+d*Math.sin(pitch),ez=tz-fz*d*Math.cos(pitch);this.eye=[ex,ey,ez];
  const f=[tx-ex,ty-ey,tz-ez],fl=Math.hypot(...f);f[0]/=fl;f[1]/=fl;f[2]/=fl;let r=[f[1]*0-f[2]*1,f[2]*0-f[0]*0,f[0]*1-f[1]*0];const rl=Math.hypot(...r);r=r.map(v=>v/rl);
  const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];
  const V=[r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-(r[0]*ex+r[1]*ey+r[2]*ez),-(u[0]*ex+u[1]*ey+u[2]*ez),(f[0]*ex+f[1]*ey+f[2]*ez),1];
  const asp=W/H,fov=.95,n=8,fa=5000,t=1/Math.tan(fov/2),P=[t/asp,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];
  const M=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=P[k*4+j]*V[i*4+k];M[i*4+j]=s;}this.M=M;this.right=[Math.cos(a),Math.sin(a)];},
 /* world (x, height, y) → screen pixels, or null behind the camera */
 project(x,h,y){const M=this.M,cx=M[0]*x+M[4]*h+M[8]*y+M[12],cy=M[1]*x+M[5]*h+M[9]*y+M[13],cw=M[3]*x+M[7]*h+M[11]*y+M[15];if(cw<=1)return null;return [(cx/cw*.5+.5)*W,(1-(cy/cw*.5+.5))*H,cw];},
 /* ---------- per-zone sky and haze ---------- */
 tone(){const z=G.campZone||0;return [[[.62,.72,.80],[.86,.82,.70],[.74,.76,.70]],[[.40,.48,.46],[.62,.66,.58],[.52,.58,.52]],[[.30,.40,.32],[.52,.60,.44],[.40,.48,.38]],[[.36,.26,.26],[.70,.48,.36],[.52,.40,.36]],[[.26,.22,.38],[.56,.44,.66],[.40,.34,.50]]][Math.min(4,z)];},
 /* ---------- the passes ---------- */
 render(){if(!this.init())return false;const gl=this.gl,cv=this.cv;if(cv.style.display!=='block')cv.style.display='block';
  const w=Math.floor(W*DPR),h=Math.floor(H*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  this.frame++;this.mats();{const now=performance.now();this.fpsN++;if(now-this.fpsT>1000){const b=$('#testbadge');if(b)b.textContent=b.textContent.replace(/ · \d+ fps$/,'')+' · '+Math.round(this.fpsN*1000/(now-this.fpsT))+' fps';this.fpsT=now;this.fpsN=0;}}
  let list;if(this.frame%2===1||!this.gO){list=this.groundPass();this.up(this.gT,this.gc);this.gList=list;}else list=this.gList;
  const [small,big]=this.spritePass(list);
  gl.viewport(0,0,w,h);const [sky,hz,fog]=this.tone();gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  // sky
  gl.disable(gl.DEPTH_TEST);gl.useProgram(this.pS);gl.bindBuffer(gl.ARRAY_BUFFER,this.sbuf);const sl=gl.getAttribLocation(this.pS,'p');gl.enableVertexAttribArray(sl);gl.vertexAttribPointer(sl,2,gl.FLOAT,false,0,0);
  gl.uniform3fv(gl.getUniformLocation(this.pS,'A'),sky);gl.uniform3fv(gl.getUniformLocation(this.pS,'B'),hz);gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(sl);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const FR=[this.dist+500,this.dist+1150];
  // ground: far plain, then the painted texture around the hero
  const g=this.gO,A=this.GA,far=6000,fc=[fog[0]*.55,fog[1]*.6,fog[2]*.5];
  this.mtns(FR,fog);
  const Q=[];const quad=(x0,z0,x1,z1,y,u0,v0,u1,v1)=>Q.push(x0,y,z0,u0,v0,1, x1,y,z0,u1,v0,1, x1,y,z1,u1,v1,1, x0,y,z0,u0,v0,1, x1,y,z1,u1,v1,1, x0,y,z1,u0,v1,1);
  quad(g.x,g.y,g.x+A,g.y+A,0,0,0,1,1);this.draw(Q,this.gT,FR,fog);
  this.plain(G.p.x-far,G.p.y-far,G.p.x+far,G.p.y+far,fc,FR,fog);
  // upright cutouts, far to near
  const ups=[];const ex=this.eye[0],ez=this.eye[2],[rx,rz]=this.right;
  const hx=G.p.x,hy=G.p.y,hd=Math.hypot(hx-ex,hy-ez),fx=(hx-ex)/hd,fz=(hy-ez)/hd;
  const occ=(x,y,hw)=>{const along=(x-ex)*fx+(y-ez)*fz;if(along<0||along>hd-20)return 1;const side=Math.abs((x-ex)*fz-(y-ez)*fx);return side<hw*.8?.32:1;}; // MMO-style: what hides the hero turns see-through
  const bill=(x,y,wd,top,bot,tex,u0,v0,u1,v1,fl,dk,fade)=>{const hw=wd/2;if(fl){const t=u0;u0=u1;u1=t;}const a=fade?occ(x,y,hw):1;ups.push({d:dk!==undefined?dk:Math.hypot(x-ex,y-ez),tex,v:[x-rx*hw,top,y-rz*hw,u0,v0,a, x+rx*hw,top,y+rz*hw,u1,v0,a, x+rx*hw,bot,y+rz*hw,u1,v1,a, x-rx*hw,top,y-rz*hw,u0,v0,a, x+rx*hw,bot,y+rz*hw,u1,v1,a, x-rx*hw,bot,y-rz*hw,u0,v1,a]});};
  const eh=this.eye[1];for(const e of list){if(!e.pr)continue;const pr=e.pr;
   if(pr.ov!==undefined){const O=Oaks.img(pr,ex,ez,Math.atan2(eh,Math.hypot(pr.x-ex,pr.y+4-ez))*57.3);if(O){const im=O.im,R=OATLAS[O.o.pre][O.i],SH=O.L.sheet,k=O.o.k*pr.sc*PS,wd=im.width*k,ht=im.height*k,f=pr.fl?-1:1,off=(.5-im.ax)*wd*f;
     bill(pr.x+rx*off,pr.y+4+rz*off,wd,ht,0,this.imgTex(SH),R[0]/SH.width,R[1]/SH.height,(R[0]+R[2])/SH.width,(R[1]+R[3])/SH.height,pr.fl,Math.hypot(pr.x-ex,pr.y-ez),ht>90);continue;}}
   const im=PROP[pr.n];if(!im)continue;const kk=im.k||1,wd=im.width*pr.sc*PS*kk,ht=im.height*pr.sc*PS*kk,off=(.5-(im.ax||.5))*wd*(pr.fl?-1:1);bill(pr.x+rx*off,pr.y+4+rz*off,wd,ht,0,this.imgTex(im),0,0,1,1,pr.fl,undefined,ht>90);}
  const cell=(e,S,at,tex,fade)=>{const c=e.cell,AH=e.ah||2048,u0=c[0]/2048,v0=c[1]/AH,u1=(c[0]+c[2])/2048,v1=(c[1]+c[3])/AH;bill(e.x,e.y,S[0],S[1],-S[2],tex,u0,v0,u1,v1,false,undefined,fade);};
  for(const e of small)cell(e,[this.CW,this.CH,this.CB],this.at,this.aT);
  for(const e of big)cell(e,[this.BW,this.BH,this.BB],this.bt,this.bT,true);
  ups.sort((a,b)=>b.d-a.d);
  // batch runs of the same texture
  let run=[],tex=null;for(const u of ups){if(u.tex!==tex&&run.length){this.draw(run,tex,FR,fog);run=[];}tex=u.tex;run.push(...u.v);}if(run.length)this.draw(run,tex,FR,fog);
  return true;},
 draw(arr,tex,FR,fog){const gl=this.gl,p=this.pT;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,this.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STREAM_DRAW);
  const L=n=>gl.getAttribLocation(p,n),pl=L('p'),ul=L('u'),al=L('a');gl.enableVertexAttribArray(pl);gl.enableVertexAttribArray(ul);gl.enableVertexAttribArray(al);
  gl.vertexAttribPointer(pl,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(ul,2,gl.FLOAT,false,24,12);gl.vertexAttribPointer(al,1,gl.FLOAT,false,24,20);
  gl.uniformMatrix4fv(gl.getUniformLocation(p,'M'),false,this.M);gl.uniform3fv(gl.getUniformLocation(p,'F'),fog);gl.uniform2fv(gl.getUniformLocation(p,'FR'),FR);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(gl.getUniformLocation(p,'T'),0);gl.drawArrays(gl.TRIANGLES,0,arr.length/6);},
 plain(x0,z0,x1,z1,col,FR,fog){if(!this.pTex){this.pTex=this.mkTex();this.pCol=null;}const k=col.join();if(this.pCol!==k){const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle=`rgb(${col.map(v=>Math.round(v*255)).join()})`;x.fillRect(0,0,2,2);this.up(this.pTex,c);this.pCol=k;}
  this.draw([x0,-1,z0,0,0,1, x1,-1,z0,1,0,1, x1,-1,z1,1,1,1, x0,-1,z0,0,0,1, x1,-1,z1,1,1,1, x0,-1,z1,0,1,1],this.pTex,FR,fog);},
 /* the ground and everything that lies on it, drawn by the game's own 2D code into one texture */
 groundPass(){const A=this.GA,S=this.GS,k=S/A,p=G.p,x0=Math.round(p.x-A/2),y0=Math.round(p.y-A/2);this.gO={x:x0,y:y0};
  const sv={W,H,Z,cx:G.cam.x,cy:G.cam.y};W=A;H=A;Z=1;G.cam.x=x0;G.cam.y=y0;const c=this.gx;
  c.setTransform(k,0,0,k,-x0*k,-y0*k);c.fillStyle='#3a4a28';c.fillRect(x0,y0,A,A);
  this.pass='ground';let list=[];try{list=drawWorld(c)||[];}catch(err){console.warn(err);}this.pass=null;
  W=sv.W;H=sv.H;Z=sv.Z;G.cam.x=sv.cx;G.cam.y=sv.cy;return list;},
 /* units and structures, each drawn into its own atlas cell */
 spritePass(list){const ex=this.eye[0],ez=this.eye[2],fwd=[Math.sin(this.yaw),-Math.cos(this.yaw)],p=G.p;
  const vis=e=>{const dx=e.x-p.x,dy=e.y-p.y;return dx*fwd[0]+dy*fwd[1]>-this.dist-260;};
  const pick=(l,big)=>{const o=l.filter(e=>!e.pr&&!e.mt&&!e.low&&e.x!==undefined&&!!e.big===big&&vis(e));for(const e of o)e.dd=Math.hypot(e.x-ex,e.y-ez);o.sort((a,b)=>a.dd-b.dd);return o;};
  const smallL=pick(this.collect(this.ax),false),refresh=this.frame%6===1||!this.lastBig,bigL=refresh?pick(this.collect(this.bx),true):[];
  const fill=(L,ctx,cw,ch,cb,ck,max)=>{const pw=Math.floor(cw*ck),ph=Math.floor((ch+cb)*ck),cols=Math.floor(2048/pw),rows=Math.floor(2048/ph),n=Math.min(max,cols*rows,L.length),out=[];
   const need=Math.max(1,Math.ceil(n/cols))*ph;if(ctx.canvas.height!==need)ctx.canvas.height=need;else{ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,2048,need);}this.pass='sprite';
   for(let i=0;i<n;i++){const e=L[i],cx=(i%cols)*pw,cy=Math.floor(i/cols)*ph;ctx.save();ctx.beginPath();ctx.rect(cx,cy,pw,ph);ctx.clip();
    ctx.setTransform(ck,0,0,ck,cx+pw/2-e.x*ck,cy+ch*ck-e.y*ck);const rs=this.camRel(e.en||e.un||(e.hero?G.p:null));try{e.d();}catch(err){}if(rs)rs();ctx.restore();e.cell=[cx,cy,pw,ph];e.ah=need;out.push(e);}
   this.pass=null;return out;};
  const small=fill(smallL,this.ax,this.CW,this.CH,this.CB,this.CK,110);
  let big=this.lastBig||[];if(refresh){big=fill(bigL,this.bx,this.BW,this.BH,this.BB,this.BK,30);this.up(this.bT,this.bt);this.lastBig=big;}
  this.up(this.aT,this.at);return [small,big];},
 /* turn a unit's motion and facing into the camera's frame while it is drawn, so walk cycles and
    left/right flips match what the camera sees; restored straight after */
 camRel(o){if(!o)return null;const c=Math.cos(this.yaw),s=Math.sin(this.yaw),vx=o.vx||0,vy=o.vy||0,face=o.face,hw=o.hw||o.bw,fa=hw?hw.fa:0,fdir=o.fdir,dir=o.dir;
  const rx=vx*c+vy*s,ry=-vx*s+vy*c;o.vx=rx;o.vy=ry;if(Math.abs(rx)>6)o.face=rx>0?1:-1;else if(face!==undefined&&c<0)o.face=-face;if(hw)hw.fa=fa-this.yaw;
  return ()=>{o.vx=vx;o.vy=vy;o.face=face;if(hw)hw.fa=fa;if(o===G.p||o.fdir!==undefined){o.fdir=fdir;}if(dir!==undefined)o.dir=dir;};},
 /* the depth list again, with its draw calls aimed at an atlas */
 collect(ctx){const A=this.GA,p=G.p,sv={W,H,Z,cx:G.cam.x,cy:G.cam.y};W=A;H=A;Z=1;G.cam.x=this.gO.x;G.cam.y=this.gO.y;this.pass='collect';let l=[];try{l=drawWorld(ctx)||[];}catch(err){console.warn(err);}this.pass=null;W=sv.W;H=sv.H;Z=sv.Z;G.cam.x=sv.cx;G.cam.y=sv.cy;return l;},
 /* ---------- 3D peaks for the mountain ridges ---------- */
 mtns(FR,fog){const gl=this.gl;if(WRLD.zone===2||WRLD.zone===3||WRLD.zone===4)return;if(this.mtFor!==WRLD){this.mtFor=WRLD;const V=[];const pal=[[.42,.40,.36],[.40,.40,.32],[.32,.36,.30],[.30,.25,.25]];
   const tri=(a,b,c,ca,cb,cc)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];if(n[1]<0)n=n.map(q=>-q);
    for(const [P,C] of [[a,ca],[b,cb],[c,cc]])V.push(P[0],P[1],P[2],n[0],n[1],n[2],C[0],C[1],C[2]);};
   for(const m of WRLD.mts||[]){let s=m.sd||1;const rn=()=>((s=(s*16807)%2147483647)/2147483647),bi=Math.max(0,Math.min(3,m.b<0?0:m.b)),c0=pal[bi],edge=m.b<0,snow=edge||m.b>=2;
    const peaks=edge?2:1+(rn()<.6?1:0);
    for(let k=0;k<peaks;k++){const R=m.r*(edge?1.45:1.15)*(k?.7:1),Hh=m.r*(edge?2.5:1.35+rn()*.6)*(k?.72:1),ox=m.x+(k?(rn()-.5)*m.r*1.2:0),oy=m.y+(k?(rn()-.5)*m.r*.9:0),seg=11;
     const top=[ox+(rn()-.5)*R*.25,Hh,oy+(rn()-.5)*R*.25],base=[],mid=[];
     for(let i=0;i<seg;i++){const a=i/seg*TAU+rn()*.25,rr=R*(.78+rn()*.4),mr=rr*(.42+rn()*.18),mh=Hh*(.5+rn()*.12);
      base.push([ox+Math.cos(a)*rr,0,oy+Math.sin(a)*rr]);mid.push([ox+Math.cos(a)*mr+(top[0]-ox)*.4,mh,oy+Math.sin(a)*mr+(top[2]-oy)*.4]);}
     const lo=c0.map(q=>q*.62),md=c0.map(q=>q*(.95+rn()*.15)),hi=snow?[.88,.9,.94]:c0.map(q=>Math.min(1,q*1.3));
     for(let i=0;i<seg;i++){const j=(i+1)%seg;tri(base[i],base[j],mid[j],lo,lo,md);tri(base[i],mid[j],mid[i],lo,md,md);tri(mid[i],mid[j],top,md,md,hi);}}}
   this.mtN=V.length/9;gl.bindBuffer(gl.ARRAY_BUFFER,this.mbuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);}
  if(!this.mtN)return;const p=this.pM;gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,this.mbuf);const L=n=>gl.getAttribLocation(p,n),pl=L('p'),nl=L('n'),cl=L('c');
  gl.enableVertexAttribArray(pl);gl.enableVertexAttribArray(nl);gl.enableVertexAttribArray(cl);gl.vertexAttribPointer(pl,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(nl,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(cl,3,gl.FLOAT,false,36,24);
  gl.uniformMatrix4fv(gl.getUniformLocation(p,'M'),false,this.M);gl.uniform3fv(gl.getUniformLocation(p,'F'),fog);gl.uniform2fv(gl.getUniformLocation(p,'FR'),[FR[0]+300,FR[1]+900]);
  gl.drawArrays(gl.TRIANGLES,0,this.mtN);gl.disableVertexAttribArray(nl);gl.disableVertexAttribArray(cl);},
 /* off-screen markers: on screen → nothing; otherwise an arrow on the screen edge pointing the way to walk */
 edge(wx,wy){const s=this.project(wx,40,wy);if(s&&s[0]>40&&s[0]<W-40&&s[1]>40&&s[1]<H-40)return null;const c=Math.cos(this.yaw),sn=Math.sin(this.yaw),dx=wx-G.p.x,dy=wy-G.p.y;
  const rx=dx*c+dy*sn,fz=dx*sn-dy*c;return Math.atan2(-fz,rx);},
 /* floating combat text, placed over the 3D scene on the HUD canvas */
 texts(c){c.textAlign='center';for(const t of G.texts){const s=this.project(t.x,(G.p.y-t.y>0?40:40)+Math.max(0,(t.y0||t.y)-t.y)+50,t.y);if(!s||s[2]>this.dist+1100)continue;const sc=clamp(520/s[2],.55,1.4);
  c.globalAlpha=Math.min(1,t.t*2.2);c.font=`bold ${Math.round((t.big?17:13)*sc)}px Georgia,serif`;c.lineWidth=3;c.strokeStyle='#000c';c.strokeText(t.txt,s[0],s[1]);c.fillStyle=t.col;c.fillText(t.txt,s[0],s[1]);}c.globalAlpha=1;}};
