import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json,sys
from playwright.async_api import async_playwright
page=sys.argv[1] if len(sys.argv)>1 else 'index_test.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});req=set();errs=[]
        pg.on('request',lambda r:req.add(r.url.split('8765/')[-1].split('?')[0]));pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto('http://localhost:8765/'+page+'?noguide=1');await pg.wait_for_timeout(3000);await pg.mouse.click(5,5)
        await pg.evaluate("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t));save.tourDone=1;
          for(const k of Object.keys(VIEWS)){tab=k;try{renderHub();}catch(e){}await w(150);}
          tab='heroes';for(const h of Object.keys(HEROES)){selHero=h;try{renderHub();}catch(e){}await w(60);}
          tab='library';for(const k of Object.keys(LORE)){codexSel=k;try{renderHub();}catch(e){}await w(15);}
          for(const k in LORE){const L=LORE[k];for(const s of [L.art,L.port])if(s&&typeof s==='string'&&!s.startsWith('data:')){const i=new Image();i.src=s;}}
          for(const k in WFRAMES){const F=WFRAMES[k];if(F&&F.want)try{F.want(true);}catch(e){}}
          await w(2000);}""")
        for z in range(5):
            await pg.evaluate("""async(z)=>{const w=t=>new Promise(r=>setTimeout(r,t));const c=ensureCamp();c.unl=5;c.zone=z;try{__game.startRun({seed:11+z,keepSeed:true,mission:'exped',zone:z,role:'hero'});}catch(e){}await w(4500);try{__game.chooseOption(0);}catch(e){}
              for(let i=0;i<20;i++){__game.render();await w(30);}
              // walk the camera over camps and landmarks so their art loads
              for(const cp of WRLD.camps){G.p.x=cp.x;G.p.y=cp.y+200;for(const e of G.enemies)e.dormant=true;for(let i=0;i<4;i++){__game.update(1/60);__game.render();}await w(60);}
              const seen=new Set();for(const en of WRLD.entr){if(seen.has(en.type))continue;seen.add(en.type);try{G.p.x=en.x;G.p.y=en.y+30;__game.enterDungeon(en);await w(900);__game.flush();for(let i=0;i<6;i++){__game.update(1/60);__game.render();}__game.leaveDungeon();await w(600);__game.flush();}catch(e){}}
              try{G.state='ended';}catch(e){}}""",z)
            await pg.wait_for_timeout(1500)
        ms=await pg.evaluate("Object.keys(MISSIONS)")
        for m in ms:
            await pg.evaluate("""async(m)=>{const w=t=>new Promise(r=>setTimeout(r,t));const c=ensureCamp();c.zone=0;try{__game.startRun({seed:5,mission:m,zone:0,role:'hero'});}catch(e){}await w(2500);try{__game.chooseOption(0);}catch(e){}for(let i=0;i<10;i++){try{__game.render();}catch(e){}await w(30);}try{G.state='ended';}catch(e){}}""",m)
        try:
            await pg.evaluate("async()=>{try{__game.startRun({seed:5,mission:'exped',zone:0,role:'strat'});}catch(e){}await new Promise(r=>setTimeout(r,3000));}")
        except Exception:pass
        await pg.wait_for_timeout(2000)
        json.dump(sorted(req),open('tools/qa/out/req_'+page.split('.')[0]+'.json','w'));print(len(req),ms,errs[:3]);await b.close()
asyncio.run(main())
