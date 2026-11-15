import asyncio,json,sys,time,itertools,random
from playwright.async_api import async_playwright
import os
URL='http://localhost:8765/'+os.environ.get('PAGE','index.html')+'?noguide=1'
HOOK=open(os.environ.get('HOOK',__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/hooks.js')).read()
async def worker(b,q,out,wid):
    pg=await b.new_page(viewport={'width':640,'height':400})
    await pg.goto(URL,timeout=0);await pg.wait_for_timeout(2000)
    await pg.evaluate("()=>{save.tourDone=1;}");await pg.evaluate(HOOK)
    n=0
    while True:
        try:cfg=q.get_nowait()
        except asyncio.QueueEmpty:break
        try:r=await pg.evaluate("c=>simRun(c)",cfg)
        except Exception as e:r={'err':str(e)[:120]}
        r['cfg']=cfg;out.append(r);n+=1
        if n%25==0:  # fresh page now and then (memory)
            await pg.close();pg=await b.new_page(viewport={'width':640,'height':400});await pg.goto(URL,timeout=0);await pg.wait_for_timeout(1500);await pg.evaluate("()=>{save.tourDone=1;}");await pg.evaluate(HOOK)
    await pg.close()
async def run(cfgs,nw=4,path=None):
    q=asyncio.Queue();[q.put_nowait(c) for c in cfgs];out=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox'],channel='chrome')
        t0=time.time();await asyncio.gather(*[worker(b,q,out,i) for i in range(nw)]);print('done',len(out),round(time.time()-t0),'s',file=sys.stderr)
        await b.close()
    if path:json.dump(out,open(path,'w'))
    return out
if __name__=='__main__':
    cfgs=json.load(open(sys.argv[1]));asyncio.run(run(cfgs,int(sys.argv[3]) if len(sys.argv)>3 else 4,sys.argv[2]))
