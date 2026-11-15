import sys,asyncio
from playwright.async_api import async_playwright
q=sys.argv[1];X=sys.argv[2:]  # each X: JS to run before perf, label=js
async def run(b,js):
    pg=await b.new_page(viewport={'width':1280,'height':800});msgs=[]
    pg.on('console',lambda m: msgs.append(m.text))
    await pg.goto('file:///home/claude/game/index.html?'+q+'&sim=0&freeze=1&god=1&seed=7')
    await asyncio.sleep(1.2)
    if js:await pg.evaluate("()=>{"+js+"}")
    for i in range(300):
        await asyncio.sleep(.5)
        if any(m.startswith('PERF') for m in msgs): break
    await pg.close();return [m for m in msgs if m.startswith('PERF')]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu','--allow-file-access-from-files'])
        for x in ['base=']+X:
            lab,js=x.split('=',1);r=await run(b,js);print(f'{lab:12s}',r[0][5:130] if r else 'none')
        await b.close()
asyncio.run(main())
