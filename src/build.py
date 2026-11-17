"""Build the game: concatenates src/ into one HTML page.

Writes, at the repo root:
  index.html       main build (3D view off, NO3D=1)
  index_test.html  test build (3D view on, TEST BUILD badge)
Run from anywhere:  python3 src/build.py
"""
import json,re,os
S=os.path.dirname(os.path.abspath(__file__))+'/'
ROOT=os.path.dirname(S.rstrip('/'))+'/'
man=json.load(open(S+'sp_manifest.json'))
for n in ['knight','druid','paladin','gem','orc','troll','r_knight','r_archer','r_mage','r_rogue','r_warden','b_archer','b_rogue','b_mage','b_knight','b_queen','b_dwarf']:
    man[n+'_stage']={'w':0,'h':0,'dh':0}
sp='const SP='+json.dumps({k:{'dh':v['dh']} for k,v in man.items()},separators=(',',':'))+';\n'
parts=[open(S+'00_head.html').read(),sp,'/* ============================ helpers ============================ */\n']
for f in ['10_core.js','12_z1art.js','13_rig.js','14_rigdefs.js','15_frames.js','20_items.js','21_gear.js','22_campaign.js','22b_sections.js','23_territory.js','25_lore.js','30_world.js','30b_oaks.js','31_terrain.js','30c_hollowroot.js','40_game.js','41_fusion.js','41b_shards.js','41c_forge.js','45_levelup.js','46_threat.js','46b_bulwark.js','46c_hollow.js','46d_wilds.js','46e_frontier.js','46f_bfcamps.js','46g_bfdelves.js','46h_mire.js','46i_cinder.js','46j_concord.js','47_abilities.js','47b_dodge.js','48_champ.js','48b_melee.js','50_draw.js','51_r3d.js','52_ops.js','53_missions.js','54_squad.js','54e_economy.js','54f_base.js','54g_ages.js','54i_units.js','54r_research.js','23b_watch.js','55_party.js','56_roster.js','57_netsim.js','57b_partyxp.js','57c_sharedtel.js','57d_rescue.js','57e_assist.js','58_hub.js','58b_audio.js','59_tutorial.js','59a_admin.js','59b_libatlas.js','60_ui.js','60b_hudedit.js']:
    parts.append('\n/* ---- '+f+' ---- */\n'+open(S+f).read())
parts.append('\n</script>\n</body>\n</html>\n')
html=''.join(parts)
# main ships without the third-person view (kept in the test build only)
H='/* ============================ helpers ============================ */\n'
open(ROOT+'index.html','w').write(html.replace(H,'const NO3D=1; /* 3D view is test-build only */\n'+H,1))
# the test variant: identical game plus a small corner badge so the two are never confused
import datetime
stamp=datetime.datetime.now().strftime('%b %d %H:%M')
badge=f'<div id="testbadge" style="position:fixed;left:8px;bottom:8px;z-index:9999;pointer-events:none;font:600 11px Georgia,serif;letter-spacing:.14em;color:#ffd98a;background:rgba(90,20,40,.82);border:1px solid #e2c170;border-radius:4px;padding:3px 8px">TEST BUILD · {stamp}</div>'
open(ROOT+'index_test.html','w').write(html.replace('</body>',badge+'\n</body>',1))
print(sum(len(p) for p in parts)//1024,'KB')
