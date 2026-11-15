import json, math, random, sys, collections
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from paths import ZN, ZO, M, stage
CM=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/cmeta.json')); ADJ=CM['adj']
SGZ=[z for z in range(5) for _ in range(ZN[z])]; SGI=[i for z in range(5) for i in range(ZN[z])]
def ncdf(x): return .5*(1+math.erf(x/math.sqrt(2)))
SIG=.5
GAM=[1.0]  # human damage taken grows slower than the bot's: strain_human ~ strain_bot^gamma
def load(fn,kind=None):
    d=collections.defaultdict(list); hits=collections.defaultdict(list)
    for r in json.load(open(fn)):
        if 'err' in r or r['t']<100: continue
        t=r['cfg']['tag']
        if kind and t['k']!=kind: continue
        d[(t['k'],t['z'],t.get('f'))].append(math.log(max(.05,r['dmgT']/r['maxhp']*300/r['t'])))
        hits[(t['k'],t['z'],t.get('f'))].append((r.get('mxHit',0),r.get('oneShot',0)))
    return {k:sum(v)/len(v) for k,v in d.items()}, hits, {k:len(v) for k,v in d.items()}
class Rules:
    def __init__(s, base, eM, tide_e=0, ev=None, tide=False, events=False):
        s.base=base; s.eM=eM; s.tide_e=tide_e; s.ev=ev or {}; s.tide=tide; s.events=events
    def lstrain(s,z,f,Mg,tm=1.0,ev=None):
        l=s.base[(z,0)]*(1-f)+s.base[(z,1)]*f
        Mn=math.sqrt(M(stage(z,f))[0]*M(stage(z,f))[1])
        l+=s.eM*(math.log(Mg)-math.log(Mn))+s.tide_e*math.log(tm)
        if ev: l+=s.ev[ev]
        return l
def skill(N): return max(.35,.969**N)
def campaign(R, S0, rng, cap=160):
    sec=[[0]*ZN[z] for z in range(5)]; T=[[0]*ZN[z] for z in range(5)]; unl=1; lib=[0]*5; zone=0
    N=0.0; tide=0.0; ev=None; log=[]; streak=0; mx=0; tmax=1.0; evn=collections.Counter()
    def can(z,i):
        if z>=unl: return False
        v=sec[z][i]
        if v==1: return True
        if v==2: return False
        if i==0: return True
        return any(sec[SGZ[k]][SGI[k]]==2 and SGZ[k]<unl for k in ADJ[ZO[z]+i])
    for m in range(cap):
        if all(lib): break
        z=zone; tgt=next((i for i in range(ZN[z]) if sec[z][i]==1),None)
        if tgt is None: tgt=next(i for i in range(ZN[z]) if can(z,i))
        f=tgt/(ZN[z]-1); mo,md=M(N); Mg=math.sqrt(mo*md)
        tm=min(1.6,math.exp(.05*tide)) if R.tide else 1.0; tmax=max(tmax,tm)
        e=ev if R.events else None
        ls=R.lstrain(z,f,Mg,tm,e)
        pw=ncdf(-(GAM[0]*(ls-math.log(S0))+math.log(skill(N)))/SIG+1.2816); win=rng.random()<pw
        log.append((m,z,f,pw,win,e)); 
        if e: evn[e]+=1
        if win:
            streak=0
            if sec[z][tgt]!=2: sec[z][tgt]=2; T[z][tgt]=0
        else: streak+=1; mx=max(mx,streak)
        N+=(1.0 if win else .55)+((1.0 if e=='moon' else .3 if e=='frenzy' else 0) if win else 0)
        for zz in range(5):
            for i in range(ZN[zz]):
                if sec[zz][i]==1:
                    T[zz][i]-=1
                    if T[zz][i]<=0: sec[zz][i]=0
        cand=[(zz,i) for zz in range(min(unl,5)) if not lib[zz] for i in range(ZN[zz]) if sec[zz][i]==2 and not (zz==0 and i==0) and not (zz==z and i==tgt and win)
              and any(sec[SGZ[k]][SGI[k]]==0 and SGZ[k]<unl for k in ADJ[ZO[zz]+i])]
        nC=sum(v==1 for zz in range(5) for v in sec[zz])
        if cand and nC<2 and rng.random()<(.35 if win else .6):
            zz,i=rng.choice(cand); sec[zz][i]=1; T[zz][i]=3
        if not win: tide+=1
        for zz in range(5):
            if not lib[zz] and all(v==2 for v in sec[zz]):
                lib[zz]=1; tide*=.6
                if zz+1<5: unl=max(unl,zz+2)
                if zone==zz and zz<4: zone=zz+1
        r=rng.random(); ev='moon' if zone>=1 and r<.12 else 'frenzy' if zone>=2 and r<.18 else None
    return dict(done=all(lib),missions=len(log),log=log,streak=mx,tmax=tmax,evn=evn)
def summarize(R,S0,runs=4000,seed=1):
    rng=random.Random(seed); C=[campaign(R,S0,rng) for _ in range(runs)]
    zw=[[0,0] for _ in range(5)]; first=[[0,0] for _ in range(5)]; capw=[[0,0] for _ in range(5)]; evw=collections.defaultdict(lambda:[0,0])
    for c in C:
        seen=set()
        for (m,z,f,pw,w,e) in c['log']:
            zw[z][0]+=w; zw[z][1]+=1
            if z not in seen: seen.add(z); first[z][0]+=pw; first[z][1]+=1
            if f>=.999: capw[z][0]+=pw; capw[z][1]+=1
            if e: evw[e][0]+=pw; evw[e][1]+=1
    rr=lambda a:[round(x/y,3) if y else None for x,y in a]
    ms=sorted(c['missions'] for c in C)
    return dict(done=round(sum(c['done'] for c in C)/runs,3),missions=round(sum(ms)/runs,1),p50=ms[runs//2],p90=ms[int(.9*runs)],
                zwin=rr(zw),zentry=rr(first),zcap=rr(capw),zmis=[round(b/runs,1) for a,b in zw],streak=round(sum(c['streak'] for c in C)/runs,1),
                tide_peak=round(sum(c['tmax'] for c in C)/runs,2),tide_cap_share=round(sum(c['tmax']>=1.599 for c in C)/runs,3),
                ev={k:dict(n=round(v[1]/runs,1),win=round(v[0]/v[1],3)) for k,v in evw.items()})
