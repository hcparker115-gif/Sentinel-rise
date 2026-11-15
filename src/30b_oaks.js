/* ============================ Beaconward oaks ============================
   The Fields' oaks are painted from eight compass views at three heights (Broadleaf and Young), plus six
   single-view family members. Each tree keeps its own facing; the 2D view shows it from the south and
   the 3D camera picks the view it is actually looking from, so the oaks turn as you walk around them. */
const OATLAS={"f1o_bl":[[0,0,188,219,0.492],[191,0,180,221,0.468],[374,0,176,220,0.454],[553,0,179,222,0.464],[735,0,182,226,0.519],[920,0,173,216,0.547],[1096,0,185,215,0.548],[1284,0,175,216,0.504],[0,229,183,225,0.49],[186,229,178,220,0.485],[367,229,173,217,0.463],[543,229,173,221,0.474],[719,229,177,227,0.519],[899,229,170,219,0.531],[1072,229,181,216,0.546],[1256,229,175,223,0.501],[0,459,179,225,0.487],[182,459,176,225,0.486],[361,459,174,215,0.463],[538,459,174,222,0.484],[715,459,172,228,0.504],[890,459,169,222,0.526],[1062,459,178,221,0.542],[1243,459,173,228,0.504]],"f1o_yo":[[0,0,155,221,0.49],[158,0,155,220,0.443],[316,0,152,218,0.456],[471,0,149,216,0.44],[623,0,155,218,0.515],[781,0,150,216,0.533],[934,0,147,219,0.544],[1084,0,138,217,0.535],[0,224,143,222,0.487],[146,224,146,219,0.44],[295,224,144,217,0.422],[442,224,137,217,0.419],[582,224,140,217,0.524],[725,224,137,218,0.556],[865,224,134,220,0.562],[1002,224,129,218,0.562],[0,449,143,219,0.475],[146,449,149,220,0.432],[298,449,147,210,0.41],[448,449,142,213,0.416],[593,449,140,212,0.536],[736,449,134,217,0.564],[873,449,133,213,0.571],[1009,449,135,215,0.567]],"f1o_fam":[[0,0,443,301,0.479],[446,0,377,303,0.501],[826,0,255,380,0.516],[0,383,336,333,0.517],[339,383,341,332,0.278],[683,383,457,361,0.487]]};
const OAKS=[ // pre, image index (null = 24-view), size factor against the old oak, weight
 {pre:'f1o_bl',views:1,k:1.44,w:3},{pre:'f1o_yo',views:1,k:1.45,w:2.6},
 {pre:'f1o_fam',i:0,k:1,w:.9},{pre:'f1o_fam',i:1,k:1,w:.8},{pre:'f1o_fam',i:2,k:1,w:1.1},{pre:'f1o_fam',i:3,k:1,w:1.1},{pre:'f1o_fam',i:4,k:1,w:.8},{pre:'f1o_fam',i:5,k:1,w:.35}];
const OAKIMG={};
for(const pre of Object.keys(OATLAS))Load.get('a:sheet:'+pre,'assets/w/'+pre+'_sheet.webp',im=>{OAKIMG[pre]=OATLAS[pre].map(([x,y,w,h,ax])=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.ax=ax;return c;});OAKIMG[pre].sheet=im;});
const Oaks={
 pick(u){let t=0;for(const o of OAKS)t+=o.w;let r=u*t;for(let i=0;i<OAKS.length;i++){r-=OAKS[i].w;if(r<=0)return i;}return 0;},
 /* the frame index for a tree seen from (ex,ey) at elevation el (degrees); null eye = the 2D camera (from the south, from above) */
 frame(pr,ex,ey,el){const o=OAKS[pr.ov];if(!o.views)return o.i;let d=4;if(ex!==undefined){const a=Math.atan2(ey-pr.y,ex-pr.x);d=Math.round((a+Math.PI/2)/(Math.PI/4));}
  d=(((d+pr.rv)%8)+8)%8;const row=el===undefined||el>17?2:1;return row*8+d;},
 img(pr,ex,ey,el){const o=OAKS[pr.ov],L=o&&OAKIMG[o.pre];if(!L)return null;const i=this.frame(pr,ex,ey,el),im=L[i];return im?{im,i,o,L}:null;}};
