def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
# mark which paths are main roads
ed('30_world.js',"""  w.paths.push([[0,0],[p.x*.5+nx*off,p.y*.5+ny*off],[p.x,p.y]]);""","""  const P=[[0,0],[p.x*.5+nx*off,p.y*.5+ny*off],[p.x,p.y]];P.main=!!(p.major&&!p.small);w.paths.push(P);""")
# zone 1: only the main roads are drawn, narrower, with a small yard around the Supply Post
ed('30_world.js',""" let pd=1e9;for(const P of WRLD.paths){for(let i=0;i<2;i++){const dd=segDist(x,y,P[i][0],P[i][1],P[i+1][0],P[i+1][1]);if(dd<pd)pd=dd;}}
 if(pd<70)wp=Math.max(wp,smooth(70,34,pd));""",""" let pd=1e9;const z0=zb===0;for(const P of WRLD.paths){if(z0&&!P.main)continue;for(let i=0;i<2;i++){const dd=segDist(x,y,P[i][0],P[i][1],P[i+1][0],P[i+1][1]);if(dd<pd)pd=dd;}}
 if(z0){if(pd<52)wp=Math.max(wp,smooth(52,22,pd));wp=Math.max(wp,smooth(230,150,d0));}
 else if(pd<70)wp=Math.max(wp,smooth(70,34,pd));""")
# painted kit only for zone 1 scenery
ed('30_world.js',",['z_fence',.9,.95],['z_wheat',1.1,1],['z_wagon',.22,.95],['z_crate',.3,.9],['z_lantern',.3,.95],['z_banner',.22,.95]];","];")
