import os
HERE=os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(HERE,'out'),exist_ok=True)
import asyncio,json,sys
from playwright.async_api import async_playwright
PAGE=sys.argv[1] if len(sys.argv)>1 else 'index_test.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome');pg=await b.new_page(viewport={'width':1280,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(e.stack[:300]))
        await pg.goto(f'http://localhost:8765/{PAGE}?noguide=1',timeout=0);await pg.wait_for_timeout(3000)
        await pg.evaluate(open(os.path.join(HERE,'god.js')).read())
        out={}
        for z in [2,3,4]:
            pass
            r=await pg.evaluate(f"""async()=>{{const c=ensureCamp();c.unl=5;c.zone={z};__game.startRun({{seed:11,keepSeed:true,mission:'exped',zone:{z},role:'hero'}});QA.god=true;await new Promise(r=>setTimeout(r,500));try{{__game.chooseOption(0);}}catch(e){{}}
              __game.bot(30,{{extract:false}});{{const m=WRLD.mts.filter(m=>m.b===0)[5];G.p.x=m.x;G.p.y=m.y+200;}}for(let i=0;i<30;i++){{__game.update(1/60);__game.render();}}
              const T=[];for(let i=0;i<150;i++){{const t0=performance.now();__game.update(1/60);const t1=performance.now();__game.render();T.push([t1-t0,performance.now()-t1]);}}
              const avg=k=>T.reduce((s,t)=>s+t[k],0)/T.length,p95=k=>T.map(t=>t[k]).sort((a,b)=>a-b)[Math.floor(T.length*.95)];
              return {{enemies:G.enemies.filter(e=>!e.dead).length,upd:+avg(0).toFixed(2),rnd:+avg(1).toFixed(2),rnd95:+p95(1).toFixed(2),upd95:+p95(0).toFixed(2)}};}}""")
            out[z]=r
            if z==2:
                cdp=await pg.context.new_cdp_session(pg);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{'interval':200});await cdp.send('Profiler.start')
                await pg.evaluate("()=>{for(let i=0;i<120;i++){__game.update(1/60);__game.render();}}")
                prof=(await cdp.send('Profiler.stop'))['profile']
                nodes={n['id']:n for n in prof['nodes']};cnt={}
                for s in prof['samples']:
                    f=nodes[s]['callFrame'];k=f['functionName'] or '(anon)';k+=':'+str(f['lineNumber']);cnt[k]=cnt.get(k,0)+1
                tot=sum(cnt.values());out['top']=[(k,round(100*v/tot,1)) for k,v in sorted(cnt.items(),key=lambda x:-x[1])[:18]]
            await pg.evaluate("()=>{try{__game.endRun(true);}catch(e){}}");await pg.wait_for_timeout(500)
        mem=await pg.evaluate("()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0");out['heapMB']=mem
        print(json.dumps(out,indent=0));print(errs[:2]);await b.close()
asyncio.run(main())
