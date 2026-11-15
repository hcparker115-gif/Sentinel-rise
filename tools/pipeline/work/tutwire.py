def ed(p,old,new):
    s=open(p).read();assert old in s,(p,old[:80]);s=s.replace(old,new,1);open(p,'w').write(s)
ed('build.py',"'58_hub.js',","'58_hub.js','59_tutorial.js',")
# game loop: tutorial step checks, no ambient spawns, no warlords waking, the hero cannot fall
ed('40_game.js'," updateAmbient(dt);\n}"," updateAmbient(dt);Tut.update();\n}")
ed('40_game.js'," if(!G.fol&&Mission.ambient())updateEnemySpawns(dt);"," if(!G.fol&&Mission.ambient()&&!G.tut)updateEnemySpawns(dt);")
ed('40_game.js'," if(p.hp<=0){p.hp=0;if(Party.live().length)partyDown();else endRun(false);}"," if(p.hp<=0){if(G.tut){p.hp=G.S.maxhp*.6;p.inv=1.5;toast('Training: you would have fallen here — in a real run that loses your carried loot');return;}p.hp=0;if(Party.live().length)partyDown();else endRun(false);}")
ed('40_game.js',"if(G.recallT>0){G.recallT-=dt;if(G.recallT<=0){G.recallT=-1;endRun(true);}return;}","if(G.recallT>0){G.recallT-=dt;if(G.recallT<=0){G.recallT=-1;if(G.tut){Tut.next();return;}endRun(true);}return;}")
ed('23_territory.js'," wakeGuards(){if(!G.guards||G.fol)return;"," wakeGuards(){if(!G.guards||G.fol||G.tut)return;")
# renderer hooks
ed('50_draw.js'," drawWorld(c);c.restore();"," drawWorld(c);Tut.drawWorld(c);c.restore();")
ed('50_draw.js',"Champ.hud(c);Squad.overlay(c);","Champ.hud(c);Squad.overlay(c);Tut.hud(c);")
# no 'End command' button in training
ed('54_squad.js',"${G.role==='strat'&&(ms.mode==='exped'||ms.mode==='snd')?'<button data-c=\"recall\">End command</button>':''}","${G.role==='strat'&&!G.tut&&(ms.mode==='exped'||ms.mode==='snd')?'<button data-c=\"recall\">End command</button>':''}")
# first launch: the tour instead of the wall of controls
ed('58_hub.js',"if(!save.seenGuide){save.seenGuide=1;writeSave();setTimeout(()=>{if($('#hub').classList.contains('show')&&!new URLSearchParams(location.search).get('sim')&&!new URLSearchParams(location.search).get('noguide'))$('#guide').classList.add('show');},600);}",
 "if(!save.tourDone){setTimeout(()=>{const q=new URLSearchParams(location.search);if($('#hub').classList.contains('show')&&!q.get('sim')&&!q.get('noguide'))Tour.start();},700);}")
# header button, settings and guide entries
ed('00_head.html','<button class="sr-cfg" id="gdBtn"','<button class="sr-cfg" id="tutBtn" aria-label="Training and tour" title="Training &amp; tour" style="font-size:19px">🎓</button><button class="sr-cfg" id="gdBtn"')
ed('00_head.html','<div class="sr-danger"><b>Reset all progress</b>','<div class="sr-set" style="display:block"><b>Tutorials</b><small style="display:block;margin:2px 0 8px">Replay the hub tour or a training mission at any time.</small><button class="sm" id="setTour">Hub tour</button> <button class="sm" id="setTutH">Hero training</button> <button class="sm" id="setTutS">Strategist training</button></div>\n  <div class="sr-danger"><b>Reset all progress</b>')
ed('00_head.html','<h1 style="font-size:24px;color:var(--gold);letter-spacing:.12em">CONTROLS &amp; GUIDE</h1>','<h1 style="font-size:24px;color:var(--gold);letter-spacing:.12em">CONTROLS &amp; GUIDE</h1><p style="margin:-4px 0 10px;font-size:14px;color:#9fc8ee">New here? <a href="#" id="gdTut" style="color:#ffd98a">Open training</a> for a guided mission as Hero or Strategist.</p>')
css=r"""
/* ===== tutorials ===== */
#tour{position:fixed;inset:0;z-index:40;display:none}
#tour .tour-hole{position:fixed;border-radius:10px;border:2px solid #ffd98a;box-shadow:0 0 0 9999px rgba(4,7,11,.72),0 0 24px rgba(255,217,138,.45);transition:all .25s ease;pointer-events:none}
#tour .tour-card{position:fixed;width:440px;background:linear-gradient(#18212c,#10161e);border:1px solid #6d5a2b;border-radius:10px;padding:14px 18px;box-shadow:0 14px 40px rgba(0,0,0,.6);transition:left .25s,top .25s;font-family:"Palatino Linotype",Palatino,Georgia,serif;color:#ece6d6}
#tour .tc-k{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#c9b27a}#tour h3{margin:2px 0 6px;font-size:22px;color:#f6f0de}#tour p{margin:0;font-size:15px;line-height:1.5;color:#d8d0bc}
#tour .tc-why{margin-top:8px;font-size:13.5px;color:#ffe9b0;border-left:3px solid #d9b45a;padding:2px 0 2px 9px;line-height:1.45}
#tour .tc-b{display:flex;gap:8px;margin-top:14px;align-items:center;flex-wrap:wrap}
#tutbox{position:fixed;left:14px;top:126px;width:min(340px,calc(100vw - 28px));z-index:30;display:none;background:linear-gradient(rgba(20,28,38,.96),rgba(12,17,24,.96));border:1px solid #6d5a2b;border-radius:10px;padding:10px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.55);font-family:"Palatino Linotype",Palatino,Georgia,serif;color:#ece6d6;transition:border-color .2s,box-shadow .2s}
#tutbox.ok{border-color:#5fd08a;box-shadow:0 0 18px rgba(95,208,138,.45)}
#tutbox .tb-h{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#c9b27a}#tutbox .tb-h button{background:none;border:none;color:#8f9cab;font-size:15px;cursor:pointer;padding:0 2px}
#tutbox .tb-pips{display:flex;gap:3px;margin:6px 0 4px}#tutbox .tb-pips i{flex:1;height:4px;border-radius:2px;background:#26313e}#tutbox .tb-pips i.on{background:#d9b45a}#tutbox .tb-pips i.cur{background:#4aa8ff;box-shadow:0 0 6px #4aa8ff}
#tutbox h3{margin:6px 0 4px;font-size:19px;color:#f6f0de}#tutbox.ok h3{color:#8af0b0}#tutbox p{margin:0;font-size:14.5px;line-height:1.45;color:#e2dccb}
#tutbox .tb-why{margin-top:8px;font-size:13px;line-height:1.4;color:#d8c8a0;background:rgba(60,46,16,.28);border-radius:6px;padding:6px 9px}#tutbox .tb-why b{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#d9b45a;margin-bottom:1px}
#tutbox .tb-b{display:flex;justify-content:flex-end;gap:8px;margin-top:9px}
.tm-opt{border:1px solid #2c3a4a;border-radius:8px;padding:10px 12px;margin-top:8px;cursor:pointer;background:rgba(12,18,26,.6);display:flex;flex-direction:column}.tm-opt:hover{border-color:#4aa8ff}.tm-opt b{font-size:16px;color:#f2ecdc}.tm-opt b em{font-style:normal;font-size:12px;color:#7fe0a0;margin-left:6px}.tm-opt span{font-size:13px;color:#9fb0c0}
#tutdone{z-index:45}
"""
p='00_head.html';s=open(p).read();i=s.index('</style>');s=s[:i]+css+s[i:];open(p,'w').write(s)
# button handlers
ed('59_tutorial.js',"/* hub entry points: the 🎓 button */","/* hub entry points: the 🎓 button, settings and the guide */\n$('#tutBtn').onclick=()=>tutMenu();\n$('#setTour').onclick=()=>{$('#settings').classList.remove('show');Tour.start();};$('#setTutH').onclick=()=>Tut.start('hero');$('#setTutS').onclick=()=>Tut.start('strat');\n$('#gdTut').onclick=e=>{e.preventDefault();$('#guide').classList.remove('show');tutMenu();};")
print('ok')
