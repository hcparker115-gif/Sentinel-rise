def ed(p,old,new,cnt=1):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,cnt);open(p,'w').write(s)
ed('build.py',"'59_tutorial.js',","'59_tutorial.js','59a_admin.js',")
ed('00_head.html','<button class="sr-cfg" id="tutBtn"','<button class="sr-cfg" id="admBtn" aria-label="Admin" title="Admin (owner only) · F9" style="display:none;font-size:18px">👑</button><button class="sr-cfg" id="tutBtn"')
# god
ed('40_game.js',"function hurtPlayer(d,src){","function hurtPlayer(d,src){if(Admin.on('god'))return;")
ed('54_squad.js'," hurtObj(o,d,src,cls){"," hurtObj(o,d,src,cls){if(o.uid&&!o.sid&&Admin.on('god'))return;")
# one-hit kills
ed('40_game.js',"function hitEnemy(e,d,kx,ky,noCrit,noFx){","function hitEnemy(e,d,kx,ky,noCrit,noFx){if(Admin.on('ohk')&&!e.dead)d=Math.max(d,e.def.boss?e.maxhp*.25:e.hp*4+50);")
# fast
ed('20_items.js',"S.luck+=.06*Research.lv('prospect');}","S.luck+=.06*Research.lv('prospect');}\n if(Admin.on('fast'))S.speed*=1.6;")
# xp
ed('40_game.js',"function addXp(v){","function addXp(v){if(Admin.on('xp'))v*=3;")
# cooldowns
ed('47_abilities.js'," ready(){return G&&"," ready(){if(Admin.on('cd'))return true;return G&&")
ed('47_abilities.js'," left(id){return "," left(id){if(Admin.on('cd'))return 0;return ")
ed('48_champ.js',"if(G.clk<(G.ab2T||0))return;","if(G.clk<(G.ab2T||0)&&!Admin.on('cd'))return;")
# free costs
ed('22_campaign.js',"function canPay(o){","function canPay(o){if(Admin.on('free'))return true;")
ed('22_campaign.js',"function pay(o){","function pay(o){if(Admin.on('free'))return;")
ed('54f_base.js'," canAfford(c){return "," canAfford(c){if(Admin.on('free'))return true;return ")
ed('54f_base.js'," spend(c){for("," spend(c){if(Admin.on('free'))return;for(")
ed('54_squad.js',"  else if(ms.salv<T.cost){","  else if(ms.salv<T.cost&&!Admin.on('free')){")
ed('54_squad.js',"ms.salv-=T.cost;","if(!Admin.on('free'))ms.salv-=T.cost;")
ed('54_squad.js',"for(const k in T.eco)if(G.eco.stock[k]<T.eco[k]){","for(const k in T.eco)if(G.eco.stock[k]<T.eco[k]&&!Admin.on('free')){")
ed('54_squad.js',"for(const k in T.eco)G.eco.stock[k]-=T.eco[k];","if(!Admin.on('free'))for(const k in T.eco)G.eco.stock[k]-=T.eco[k];")
css=r"""
.adm .adm-h{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#c9b27a;margin:12px 0 6px}.adm .adm-h small{text-transform:none;letter-spacing:0;color:#7f8b98}
.adm-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.adm-t{display:grid;grid-template-columns:30px 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;border:1px solid #2c3a4a;border-radius:7px;padding:7px 9px;cursor:pointer;background:rgba(12,18,26,.6)}
.adm-t i{grid-row:1/3;width:28px;height:16px;border-radius:8px;background:#26313e;position:relative}.adm-t i::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#8a96a6;transition:left .15s}
.adm-t.on{border-color:#c0582a;background:rgba(80,30,12,.35)}.adm-t.on i{background:#c0582a}.adm-t.on i::after{left:14px;background:#ffe0c0}
.adm-t b{font-size:14px;color:#f2ecdc}.adm-t span{font-size:11.5px;color:#8f9cab;line-height:1.3}
.adm-b{display:flex;flex-wrap:wrap;gap:6px}.adm-b.off{opacity:.4;pointer-events:none}
#admin{z-index:46}
"""
p='00_head.html';s=open(p).read();i=s.index('</style>');s=s[:i]+css+s[i:];open(p,'w').write(s)
print('ok')
