import json, math, random, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from paths import *
import fit as F
import numpy as np
rows=F.rows(); W,SD,R2=F.fit(rows)
CM=json.load(open('cmeta.json')); ADJ=CM['adj']
SGZ=[z for z in range(5) for _ in range(ZN[z])]; SGI=[i for z in range(5) for i in range(ZN[z])]
def ncdf(x): return .5*(1+math.erf(x/math.sqrt(2)))
SIG=.5
def lstrain(z,kn,Mg):
    r=dict(z=z,lP=math.log(kn['P']),lPD=math.log(kn['PD']),lM=math.log(Mg),k=kn['k'],ld=math.log(kn.get('dens',1)),le=math.log(kn.get('elite',1)),tsh=kn.get('tsh',40*z))
    return float(np.dot(W,F.X(r)))
def skill(N): return max(.35,.969**N)
kn0=PATHS['current'](0,0,0); S0=math.exp(lstrain(0,kn0,1.0))
C0=math.log(S0)+1.2816*SIG          # p(win)=0.9 for a fresh hero entering Beaconward today
def pwin(z,kn,Mg,N,boost=1.0):
    ls=lstrain(z,kn,Mg*boost)
    return ncdf(-(ls+math.log(skill(N))-C0+ -1.2816*SIG + 1.2816*SIG)/SIG) if False else ncdf(-(ls-math.log(S0)+math.log(skill(N)))/SIG - 1.2816*0 + 1.2816)
def campaign(path, rng, mods=None, cap=160):
    mods=mods or {}; fn=PATHS[path]
    sec=[[0]*ZN[z] for z in range(5)]; T=[[0]*ZN[z] for z in range(5)]; unl=1; lib=[0]*5; zone=0
    N=0.0; h=0.0; log=[]; streak=0; maxstreak=0; learn=0.0; boost=1.0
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
        kn=dict(fn(z,f,N,{'hollow':h}))
        if mods.get('learn'): kn['P']*=math.exp(learn); kn['PD']*=math.exp(learn*.7)
        bm=mods.get('bloodmoon') and rng.random()<.15
        if bm: kn['P']*=2; kn['PD']*=1.6
        if mods.get('nomirror'): kn['k']=0
        if 'kset' in mods: kn['k']=mods['kset']
        if mods.get('capspike') and f>=.999: kn['P']*=mods['capspike']; kn['PD']*=mods['capspike']**.6
        b=boost*mods.get('boost',lambda z,f:1)(z,f)
        pw=pwin(z,kn,Mg,N,b); win=rng.random()<pw
        log.append((m,z,f,pw,win))
        if win:
            streak=0
            if sec[z][tgt]!=2: sec[z][tgt]=2; T[z][tgt]=0
        else: streak+=1; maxstreak=max(maxstreak,streak)
        N+=(1.0 if win else .55)+(.8 if bm and win else 0); h=max(0,h+(mods.get('tidewin',1) if win else mods.get('tideloss',1)))
        if mods.get('learn'): learn=max(-.4,min(.7,learn+(.07 if win else -.14)))
        for zz in range(5):
            for i in range(ZN[zz]):
                if sec[zz][i]==1:
                    T[zz][i]-=1
                    if T[zz][i]<=0: sec[zz][i]=0
        if not mods.get('nocounter'):
            cand=[(zz,i) for zz in range(min(unl,5)) if not lib[zz] for i in range(ZN[zz]) if sec[zz][i]==2 and not (zz==0 and i==0) and not (zz==z and i==tgt and win)
                  and any(sec[SGZ[k]][SGI[k]]==0 and SGZ[k]<unl for k in ADJ[ZO[zz]+i])]
            nC=sum(v==1 for zz in range(5) for v in sec[zz])
            if cand and nC<2 and rng.random()<(.35 if win else .6):
                zz,i=rng.choice(cand); sec[zz][i]=1; T[zz][i]=3
        for zz in range(5):
            if not lib[zz] and all(v==2 for v in sec[zz]):
                lib[zz]=1; boost*=mods.get('libboost',1.0)
                if zz+1<5: unl=max(unl,zz+2)
                if zone==zz and zz<4: zone=zz+1
                h*=.6
    return dict(done=all(lib), missions=len(log), log=log, maxstreak=maxstreak)
def summarize(path, runs=3000, seed=1, mods=None):
    rng=random.Random(seed); R=[campaign(path,rng,mods) for _ in range(runs)]
    zw=[[0,0] for _ in range(5)]; first=[[0,0] for _ in range(5)]; cap=[[0,0] for _ in range(5)]
    for r in R:
        seen=set()
        for (m,z,f,pw,w) in r['log']:
            zw[z][0]+=w; zw[z][1]+=1
            if z not in seen: seen.add(z); first[z][0]+=pw; first[z][1]+=1
            if f>=.999: cap[z][0]+=pw; cap[z][1]+=1
    rr=lambda a: [round(x/y,3) if y else None for x,y in a]
    ms=sorted(r['missions'] for r in R)
    return dict(path=path, done=round(sum(r['done'] for r in R)/runs,3), missions=round(sum(ms)/runs,1), p90=ms[int(.9*runs)],
                zwin=rr(zw), zentry=rr(first), zcap=rr(cap), zmis=[round(b/runs,1) for a,b in zw], streak=round(sum(r['maxstreak'] for r in R)/runs,1))
if __name__=='__main__':
    print('fit R2 %.2f sd %.2f'%(R2,SD))
    for p in PATHS: print(json.dumps(summarize(p,2000)))
