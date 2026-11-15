import sys, cv2
from seg3 import *
# (sheet id, band(displayed coords), est boundaries (displayed x), names, tolmul)
L={
 'red':('07d95a0c',(30,0,2540,850),[565,955,1440,2035],['r_knight','r_archer','r_mage','r_rogue','r_warden']),
 'drow':('36a848a8',(10,0,2576,1400),[470,1005,1425,1995],['d_archer','d_spear','d_mage','d_rogue','d_warlord']),
 'blue':('5fb9432c',(10,0,2576,1300),[430,815,1180,1650,2150],['b_archer','b_rogue','b_mage','b_knight','b_queen','b_dwarf']),
 'dwarf':('20d1f0bc',(10,400,2576,1355),[455,790,1180,1662,2132],['n_miner','n_woman','n_smith','n_guard','n_inn','n_scout']),
 'steam':('9dc0a1f5',(185,10,2500,735),[480,900,1385,1925],['s_scrapper','s_tinker','s_bomb','s_guard','s_foreman']),
 'gob':('4910d7fa',(140,10,2570,845),[620,1000,1480,1890],['g_scrapper','g_slinger','g_torch','g_pike','g_warboss']),
}
only=sys.argv[1:]
for k,(fid,band,est,names) in L.items():
    if only and k not in only: continue
    img=load(fid)
    b=D(*band); e=[int(x*3840/2576) for x in est]
    bnds=bounds_from_valleys(img,b,e)
    xs=[b[0]]+bnds+[b[2]]
    print(k,'bounds',xs)
    for i,nm in enumerate(names):
        out=cut(img,(xs[i],b[1],xs[i+1],b[3]))
        if out is None: print('FAIL',nm); continue
        cv2.imwrite(f'cuts/{nm}.png',out); print(nm,out.shape)
