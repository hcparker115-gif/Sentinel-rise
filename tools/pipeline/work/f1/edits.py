def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
ed('10_core.js',"TEXN.forEach(n=>loadImg('g:'+n,'assets/w/g_'+n+'.jpg',()=>{WORLD_VER++;}));",
 "TEXN.forEach(n=>loadImg('g:'+n,'assets/w/g_'+n+'.jpg',()=>{WORLD_VER++;}));\n/* Beaconward Fields painted ground (seamless, built from the zone reference tiles) */\nconst F1T=['meadow','forest','dirt','moss','leaf'];F1T.forEach(n=>loadImg('f1g:'+n,'assets/w/f1g_'+n+'.jpg',()=>{WORLD_VER++;}));")
ed('10_core.js',"'g2_06','g2_07','g2_08'];","'g2_06','g2_07','g2_08',\n /* painted kit: Beaconward Fields trees and undergrowth */\n 'f1_oak','f1_birch','f1_pine','f1_apple','f1_bush','f1_fern','f1_tuft','f1_flowers','f1_rock','f1_log','f1_stump','f1_roots'];")
ed('10_core.js',"if(!/^(h_|m_|g2_)/.test(n))","if(!/^(h_|m_|g2_|f1_)/.test(n))")
