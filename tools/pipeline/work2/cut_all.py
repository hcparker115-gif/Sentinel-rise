from seg import *
import sys
SH={
 'creatures':('16ee8200',[('bramble',D(255,0,525,760)),('toadling',D(525,300,915,760)),('boar',D(915,200,1355,760)),('scavenger',D(1350,200,1750,760)),('sapling',D(1740,0,2210,760)),('brigand',D(2200,150,2576,760))],dict(light=True,erode=2,tolmul=1.0)),
 'orc':('dcae8049',[('orc_front',D(60,0,700,880)),('orc_side',D(700,0,1200,880)),('orc_back',D(1200,0,1820,880))],dict()),
 'troll':('e6c79f12',[('troll_front',D(10,0,640,1350)),('troll_side',D(640,0,990,1350)),('troll_back',D(990,0,1465,1350))],dict()),
 'mino':('cf85f2cf',[('mino1',D(15,10,560,1075)),('mino2',D(570,10,1228,1075)),('mino3',D(1240,10,1855,1075)),('mino4',D(1865,10,2576,1075))],dict()),
 'red':('07d95a0c',[('r_knight',D(60,0,565,850)),('r_archer',D(570,0,960,850)),('r_mage',D(960,0,1500,850)),('r_rogue',D(1400,0,2040,850)),('r_warden',D(2020,0,2500,850))],dict()),
 'drow':('36a848a8',[('d_archer',D(30,0,480,1400)),('d_spear',D(440,0,1000,1400)),('d_mage',D(1000,0,1445,1400)),('d_rogue',D(1405,0,2000,1400)),('d_warlord',D(1990,0,2560,1400))],dict()),
 'blue':('5fb9432c',[('b_archer',D(30,20,470,1300)),('b_rogue',D(390,20,840,1300)),('b_mage',D(800,0,1180,1300)),('b_knight',D(1180,20,1720,1300)),('b_queen',D(1600,0,2190,1300)),('b_dwarf',D(2100,400,2570,1300))],dict()),
 'dwarf':('20d1f0bc',[('n_miner',D(15,400,455,1355)),('n_woman',D(455,420,800,1355)),('n_smith',D(775,400,1185,1355)),('n_guard',D(1185,400,1665,1355)),('n_inn',D(1660,420,2135,1355)),('n_scout',D(2130,420,2576,1355))],dict()),
 'steam':('9dc0a1f5',[('s_scrapper',D(185,150,470,730)),('s_tinker',D(480,150,860,730)),('s_bomb',D(920,100,1380,730)),('s_guard',D(1390,20,1870,730)),('s_foreman',D(1960,0,2480,730))],dict()),
 'gob':('4910d7fa',[('g_scrapper',D(145,250,610,840)),('g_slinger',D(630,250,1015,840)),('g_torch',D(990,200,1500,840)),('g_pike',D(1470,10,1925,840)),('g_warboss',D(1850,30,2545,840))],dict()),
}
only=sys.argv[1:] 
for sk,(fid,items,opt) in SH.items():
    if only and sk not in only: continue
    img=load(fid)
    for name,rect in items:
        out=(segment if sk=='creatures' else segment2)(img,rect,**dict(opt))
        if out is None: print('FAIL',name); continue
        cv2.imwrite(f'cuts/{name}.png',out); print(name,out.shape)
