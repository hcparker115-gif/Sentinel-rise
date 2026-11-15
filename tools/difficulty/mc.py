import json, math, random, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from paths import *
CM=json.load(open(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/cmeta.json')); ADJ=CM['adj']
SGZ=[z for z in range(5) for _ in range(ZN[z])]; SGI=[i for z in range(5) for i in range(ZN[z])]
def ncdf(x): return .5*(1+math.erf(x/math.sqrt(2)))
class Model:
    def __init__(s, base, eP, eM, skill, sigma=.45):
        s.base=base; s.eP=eP; s.eM=eM; s.skill=skill; s.sigma=sigma
    def strain(s, path, z, f, P, Mg):
        b0,b1=s.base[path][z]; lb=math.log(b0)*(1-f)+math.log(b1)*f
        fn=PATHS[path]; Pn=math.exp(math.log(fn(z,0,stage(z,0))['P'])*(1-f)+math.log(fn(z,1,stage(z,1))['P'])*f)
        Mn=math.sqrt(M(stage(z,f))[0]*M(stage(z,f))[1])
        k=fn(z,f,0)['k']; eP=s.eP(k); eM=s.eM(k)
        return math.exp(lb+eP*(math.log(P)-math.log(Pn))+eM*(math.log(Mg)-math.log(Mn)))
    def pwin(s, strain): return ncdf(-math.log(s.skill*strain)/s.sigma)
def campaign(model, path, rng, mods=None, cap=160):
    mods=mods or {}
    sec=[[0]*ZN[z] for z in range(5)]; T=[[0]*ZN[z] for z in range(5)]; unl=1; lib=[0]*5; zone=0
    N=0.0; h=0.0; log=[]; streak=0; maxstreak=0; learn=0.0
    def can(z,i):
        if z>=unl: return False
        v=sec[z][i]
        if v==1: return True
        if v==2: return False
        if i==0: return True
        return any(sec[SGZ[k]][SGI[k]]==2 and SGZ[k]<unl for k in ADJ[ZO[z]+i])
    for m in range(cap):
        if all(lib): break
        z=zone; tgt=None
        for i in range(ZN[z]):
            if sec[z][i]==1: tgt=i;break
        if tgt is None:
            for i in range(ZN[z]):
                if can(z,i): tgt=i;break
        f=tgt/(ZN[z]-1)
        mo,md=M(N); Mg=math.sqrt(mo*md)
        kn=PATHS[path](z,f,N,{'hollow':h}); P=kn['P']
        if mods.get('learn'): P*=math.exp(learn)
        bm=mods.get('bloodmoon') and rng.random()<.15
        if bm: P*=2.0
        st=model.strain(path,z,f,P,Mg)
        pw=model.pwin(st)
        if mods.get('bloodmoon') and bm: pw=pw  # harder run, richer reward handled below
        win=rng.random()<pw
        log.append((m,z,f,pw,win))
        if win:
            streak=0
            if sec[z][tgt]!=2: sec[z][tgt]=2; T[z][tgt]=0
        else:
            streak+=1; maxstreak=max(maxstreak,streak)
        N+=1.0 if win else .55
        if bm and win: N+=.6
        h+=1
        if mods.get('learn'): learn=max(-.35,min(.6,learn+(.06 if win else -.12)))
        # contested timers and the Hollow's counter-attack (same rules as the game)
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
        for zz in range(5):
            if not lib[zz] and all(v==2 for v in sec[zz]):
                lib[zz]=1
                if zz+1<5: unl=max(unl,zz+2)
                if zone==zz and zz<4: zone=zz+1
                h*=mods.get('tideback',.6)
    return dict(done=all(lib), missions=len(log), log=log, maxstreak=maxstreak)
def summarize(model, path, runs=3000, seed=1, mods=None):
    rng=random.Random(seed); R=[campaign(model,path,rng,mods) for _ in range(runs)]
    zw=[[0,0] for _ in range(5)]; byM={}
    for r in R:
        for (m,z,f,pw,w) in r['log']:
            zw[z][0]+=w; zw[z][1]+=1; byM.setdefault(m,[]).append(pw)
    out=dict(path=path, done=sum(r['done'] for r in R)/runs, missions=sum(r['missions'] for r in R)/runs,
             zwin=[round(a/b,3) if b else None for a,b in zw], zmis=[round(b/runs,1) for a,b in zw],
             streak=sum(r['maxstreak'] for r in R)/runs, p90=sorted(r['missions'] for r in R)[int(.9*runs)],
             curve=[round(sum(v)/len(v),3) for m,v in sorted(byM.items()) if len(v)>runs*.2])
    return out
