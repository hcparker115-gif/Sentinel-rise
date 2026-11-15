import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await pg.goto('http://localhost:8765/index_test.html?noguide=1');await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""async()=>{save.tourDone=1;const c=ensureCamp();c.zone=0;__game.startRun({seed:3,keepSeed:true,mission:'exped',zone:0,role:'hero'});QA={god:true};await new Promise(r=>setTimeout(r,4000));try{__game.chooseOption(0);}catch(e){}
          const out=[];for(const [id,q] of [['plasma','l'],['phantom','l'],['hail','l'],['glacial','l'],['whirl','g'],['blade',undefined]]){G.weapons=[{id,lvl:1,t:0,a:0,craft:q?true:undefined,q}];
            const cards=[];for(let L=1;L<=6;L++){const w=G.weapons[0];w.lvl=L;const o={type:'wup',id};if(w.lvl>=wcap(w))o.up=rollUp(w);const i=optInfo(o);cards.push(L+'→'+(L+1)+': '+i.desc);}
            out.push([id+(q?':'+q:''),wcap(G.weapons[0]),cards]);}
          return out;}""")
        for id,cap,cards in r:
            print(id,'cap',cap);[print('   ',c[:150]) for c in cards]
        print('errors',errs[:3]);await b.close()
asyncio.run(main())
