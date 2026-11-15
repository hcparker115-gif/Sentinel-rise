import sys,asyncio,json
from playwright.async_api import async_playwright
q=sys.argv[1];page=sys.argv[2] if len(sys.argv)>2 else 'index.html'
WR="""()=>{window.__T={};const W=(o,k,name)=>{const f=o[k];if(typeof f!=='function'||f.__w)return;const g=function(){const t=performance.now();try{return f.apply(this,arguments);}finally{__T[name]=(__T[name]||0)+performance.now()-t;}};g.__w=1;o[k]=g;};
 for(const n of ['drawGround','drawDungeonBase','drawEnemy','drawHUD','drawWorldTone','drawLighting','drawProp','drawFx','drawOpsHUD','drawPartyHUD','drawMireMood','drawEntrance','drawAmbient','drawTorchBrackets','drawShot','drawEShot','drawAlly','drawPlayer','drawTexts','drawFlame','shadow','drawRing','drawMinimap','drawWorld'])W(window,n,n);
 W(Terr,'drawGround','Terr.drawGround');W(Terrain,'sprites','Terrain.sprites');if(window.BCamps){W(BCamps,'ground','BCamps.ground');W(BCamps,'parts','BCamps.parts');}W(Relic,'draw','Relic.draw');W(Wilds,'drawTele','Wilds.drawTele');if(window.BDelve){W(BDelve,'ground','BDelve.ground');W(BDelve,'water','BDelve.water');}W(Threat,'drawGround','Threat.drawGround');W(Squad,'overlay','Squad.overlay');W(Mission,'hud','Mission.hud');
 W(window,'update','update');}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        pg=await b.new_page(viewport={'width':1280,'height':800});msgs=[]
        pg.on('console',lambda m: msgs.append(m.text));pg.on('pageerror',lambda e: msgs.append('PAGEERR '+str(e)))
        await pg.goto('file:///home/claude/game/'+page+'?'+q+'&sim=0&freeze=1&god=1&seed=7')
        await asyncio.sleep(1.2);await pg.evaluate(WR)
        for i in range(300):
            await asyncio.sleep(.5)
            if any(m.startswith('PERF') for m in msgs): break
        T=await pg.evaluate("()=>__T");pf=[m for m in msgs if m.startswith('PERF') or 'ERR' in m]
        print(pf[:2]);fr=240
        for k,v in sorted(T.items(),key=lambda x:-x[1])[:22]:print(f'{v/fr:7.2f} ms  {k}')
        await pg.screenshot(path='/tmp/perf.png');await b.close()
asyncio.run(main())
