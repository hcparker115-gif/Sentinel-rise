import json,re
S='/home/claude/game/src/'
man=json.load(open('/home/claude/work2/manifest.json'))
for n in ['knight','druid','paladin','gem','orc','troll','r_knight','r_archer','r_mage','r_rogue','r_warden','b_archer','b_rogue','b_mage','b_knight','b_queen','b_dwarf']:
    man[n+'_stage']={'w':0,'h':0,'dh':0}
sp='const SP='+json.dumps({k:{'dh':v['dh']} for k,v in man.items()},separators=(',',':'))+';\n'
parts=[open(S+'00_head.html').read(),sp,'/* ============================ helpers ============================ */\n']
for f in ['10_core.js','12_z1art.js','13_rig.js','14_rigdefs.js','15_frames.js','20_items.js','21_gear.js','22_campaign.js','22b_sections.js','23_territory.js','25_lore.js','30_world.js','30b_oaks.js','31_terrain.js','40_game.js','41_fusion.js','41b_shards.js','45_levelup.js','46_threat.js','46b_bulwark.js','46c_hollow.js','47_abilities.js','48_champ.js','50_draw.js','51_r3d.js','52_ops.js','53_missions.js','54_squad.js','54e_economy.js','54f_base.js','54g_ages.js','54i_units.js','54r_research.js','23b_watch.js','55_party.js','56_roster.js','57_netsim.js','58_hub.js','59_tutorial.js','59a_admin.js','60_ui.js']:
    parts.append('\n/* ---- '+f+' ---- */\n'+open(S+f).read())
parts.append('\n</script>\n</body>\n</html>\n')
html=''.join(parts)
open('/home/claude/game/index.html','w').write(html)
# the test variant: identical game plus a small corner badge so the two are never confused
import datetime
stamp=datetime.datetime.now().strftime('%b %d %H:%M')
badge=f'<div id="testbadge" style="position:fixed;left:8px;bottom:8px;z-index:9999;pointer-events:none;font:600 11px Georgia,serif;letter-spacing:.14em;color:#ffd98a;background:rgba(90,20,40,.82);border:1px solid #e2c170;border-radius:4px;padding:3px 8px">TEST BUILD · {stamp}</div>'
open('/home/claude/game/index_test.html','w').write(html.replace('</body>',badge+'\n</body>',1))
print(sum(len(p) for p in parts)//1024,'KB')
