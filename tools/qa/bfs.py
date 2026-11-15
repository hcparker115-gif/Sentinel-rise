import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[];bad=[]
        pg.on('pageerror',lambda e:errs.append(e.stack[:600]));pg.on('response',lambda r:bad.append(r.url.split('/')[-1]) if r.status>=400 else None)
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2500)
        await pg.evaluate(open(os.path.join(HERE,'god.js')).read())
        r=await pg.evaluate("""async()=>{save.tourDone=1;const c=ensureCamp();c.unl=5;c.zone=0;__game.startRun({seed:41,keepSeed:true,mission:'exped',zone:0,role:'hero'});QA.god=true;await new Promise(r=>setTimeout(r,3500));try{__game.chooseOption(0);}catch(e){}
          const camps=WRLD.camps.map(cp=>[cp.bc,campName(cp.type),cp.major?1:0,(cp.gar||[]).length]);const ents=WRLD.entr.map(e=>e.type+(e.small?'(s)':'')+':'+e.N);
          const towers=G.enemies.filter(e=>e.id==='bf_tower').length;return {camps,ents,towers};}""")
        print('world',json.dumps(r))
        # visit each camp art type and photograph it
        for k in range(1,7):
            ok=await pg.evaluate("""(k)=>{try{__game.chooseOption(0);}catch(_){}const cp=WRLD.camps.find(c=>c.bc===k);if(!cp)return false;G.p.x=cp.x;G.p.y=cp.y+90;for(const e of G.enemies)if(e.camp===cp)e.dormant=true;for(let i=0;i<90;i++){__game.update(1/60);G.p.x=cp.x;G.p.y=cp.y+90;for(const e of G.enemies)if(e.camp===cp){e.dormant=true;}}for(let i=0;i<3;i++)__game.render();return true;}""",k)
            if ok:
                await pg.wait_for_timeout(1500);await pg.evaluate("()=>{for(let i=0;i<3;i++)__game.render();}");await pg.screenshot(path=f'tools/qa/out/camp{k}.png')
        # fight the War Camp or Tollroad: towers shoot, can be destroyed
        r2=await pg.evaluate("""()=>{try{__game.chooseOption(0);}catch(_){}const cp=WRLD.camps.find(c=>c.gar&&c.gar.length>1&&!c.gar.some(g=>g.down))||WRLD.camps.find(c=>c.gar&&c.gar.length);if(!cp)return {err:'nocamp',n:WRLD.camps.map(c=>(c.gar||[]).length)};G.p.x=cp.x;G.p.y=cp.y+200;let shots=0,hp0=null;
          for(let k=0;k<600;k++){G.p.hp=G.S.maxhp;__game.update(1/60);for(const s of G.eshots)if(s.pj==='arrow')shots++;}
          const tw=G.enemies.filter(e=>e.id==='bf_tower'&&e.camp===cp);const before=tw.map(e=>[Math.round(e.hp),e.dormant]);
          for(const e of tw)dealHit(e,99999,0,0);for(let k=0;k<30;k++){__game.update(1/60);__game.render();}
          return {before,down:cp.gar.map(g=>g.down),arrowsSeen:shots,stillThere:G.enemies.filter(e=>e.id==='bf_tower'&&e.camp===cp&&!e.dead).length};}""")
        print('garrison',json.dumps(r2))
        await pg.evaluate("()=>{const cp=WRLD.camps.find(c=>c.gar&&c.gar.some(g=>g.down));G.cam.x=cp.x-W/2/Z;G.cam.y=cp.y-40-H/2/Z;for(let i=0;i<3;i++)__game.render();}");await pg.screenshot(path='tools/qa/out/camp_ruin.png')
        # collision: walk the hero into the middle of a solid building
        r3=await pg.evaluate("""()=>{const cp=WRLD.camps.find(c=>c.bc===2)||WRLD.camps[0];const A=BCAMP[cp.bc],s=A.solid[0],w=BCamps.W(cp,[s[0],s[1]]);G.p.x=w.x;G.p.y=w.y+60;for(let k=0;k<120;k++){G.p.vx=0;__game.update(1/60);G.p.y-=1.5;}const d=Math.hypot(G.p.x-w.x,(G.p.y-w.y)*1.5);return {bc:cp.bc,dist:Math.round(d),r:s[2]};}""")
        print('solid',json.dumps(r3))
        # delves
        r4=await pg.evaluate("""async()=>{const out={};const seen=new Set();for(const en of WRLD.entr){if(seen.has(en.type))continue;seen.add(en.type);if(en.adv)continue;G.p.x=en.x;G.p.y=en.y+30;__game.enterDungeon(en);await new Promise(r=>setTimeout(r,700));__game.flush();
          const D=G.dg;const ids={};for(const e of G.enemies)ids[e.id]=(ids[e.id]||0)+1;out[en.type]={rooms:D.rooms.length,corr:D.corr.length,floor:D.floor.length,ids,boss:D.boss&&D.boss.id,chests:D.chests.length,snares:(G.wtrap||[]).filter(o=>o.D===D).length,sol:(D.sol||[]).length,
           walk:D.rooms.every(r=>dgWalk(D,r.x+r.w/2,r.y+r.h-40,12,7))};
          // walk through every room in order and check each room's banner shows
          const names=[];for(const rm of D.rooms){G.p.x=rm.x+rm.w/2;G.p.y=rm.y+rm.h-60;__game.update(1/60);__game.update(1/60);if(G.banner)names.push(G.banner.txt);}
          out[en.type].names=names;
          if(en.type==='bf_cellar'||en.type==='bf_hold'||en.type==='bf_den'){G.p.x=D.rooms[1].x+D.rooms[1].w/2;G.p.y=D.rooms[1].y+D.rooms[1].h/2;G.cam.x=G.p.x-W/2/Z;G.cam.y=G.p.y-H/2/Z;for(let i=0;i<3;i++)__game.render();window['__shot_'+en.type]=1;}
          __game.leaveDungeon();await new Promise(r=>setTimeout(r,700));__game.flush();}return out;}""")
        for k,v in r4.items():print('delve',k,json.dumps(v))
        print('errors',errs[:4],'bad',bad[:5]);await b.close()
asyncio.run(main())
