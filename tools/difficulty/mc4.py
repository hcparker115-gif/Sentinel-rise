import json, math, random, sys, collections
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from paths import ZN, ZO, M, stage
from mc3 import load, ncdf, SIG, skill, ADJ, SGZ, SGI
R3=json.load(open('combo_res3.json')); GAM=R3['gamma']; TE=R3['te']; CMB={tuple(map(int,k.strip('()').split(','))):v for k,v in R3['cmb'].items()}
S0=9.5
DIFF={'normal':dict(tstep=.025,tcap=1.2,tback=.5,counter=.6,fall=4,rew=.85),
      'medium':dict(tstep=.04,tcap=1.35,tback=.6,counter=1,fall=3,rew=1),
      'hard':dict(tstep=.05,tcap=1.5,tback=.65,counter=1.3,fall=3,rew=1.25),
      'nightmare':dict(tstep=.06,tcap=1.7,tback=.75,counter=1.6,fall=2,rew=1.6)}
def bases(fn):
    d=collections.defaultdict(list)
    for r in json.load(open(fn)):
        if 'err' in r or r['t']<100: continue
        t=r['cfg']['tag'];d[(t['k'],t['z'],t['f'])].append(math.log(max(.05,r['dmgT']/r['maxhp']*300/r['t'])))
    m={k:sum(v)/len(v) for k,v in d.items()}
    out={}
    for k in DIFF:
        out[k]={(z,f):CMB[(z,f)]+m[(k,z,f)]-m[('medium',z,f)] for z in range(5) for f in (0,1)}
    return out,m
def campaign(base,D,rng,cap=200):
    sec=[[0]*ZN[z] for z in range(5)]; T=[[0]*ZN[z] for z in range(5)]; unl=1; lib=[0]*5; zone=0; sec[0][0]=2
    N=0.0; tide=0.0; log=[]; streak=0; mx=0
    def can(z,i):
        v=sec[z][i]
        if v==1: return True
        if v==2: return False
        if i==0: return True
        return any(sec[SGZ[k]][SGI[k]]==2 and SGZ[k]<unl for k in ADJ[ZO[z]+i])
    for m in range(cap):
        if all(lib): break
        z=zone; tgt=next((i for i in range(ZN[z]) if sec[z][i]==1),None)
        if tgt is None: tgt=next(i for i in range(ZN[z]) if can(z,i))
        f=tgt/(ZN[z]-1); mo,md=M(N); Mg=math.sqrt(mo*md); Mn=math.sqrt(M(stage(z,f))[0]*M(stage(z,f))[1])
        tm=min(D['tcap'],math.exp(D['tstep']*tide))
        ls=base[(z,0)]*(1-f)+base[(z,1)]*f - 1.0*(math.log(Mg)-math.log(Mn)) + TE*math.log(tm)
        pw=ncdf(-(GAM*(ls-math.log(S0))+math.log(skill(N)))/SIG+1.2816); win=rng.random()<pw
        log.append((m,z,f,pw,win))
        if win:
            streak=0
            if sec[z][tgt]!=2: sec[z][tgt]=2; T[z][tgt]=0
        else: streak+=1; mx=max(mx,streak)
        N+=(1.0 if win else .55)*(1+.4*(D['rew']-1))
        for zz in range(5):
            for i in range(ZN[zz]):
                if sec[zz][i]==1:
                    T[zz][i]-=1
                    if T[zz][i]<=0: sec[zz][i]=0
        cand=[(zz,i) for zz in range(min(unl,5)) if not lib[zz] for i in range(ZN[zz]) if sec[zz][i]==2 and not (zz==0 and i==0) and not (zz==z and i==tgt and win)
              and any(sec[SGZ[k]][SGI[k]]==0 and SGZ[k]<unl for k in ADJ[ZO[zz]+i])]
        nC=sum(v==1 for zz in range(5) for v in sec[zz])
        if cand and nC<2 and rng.random()<min(.95,(.35 if win else .6)*D['counter']):
            zz,i=rng.choice(cand); sec[zz][i]=1; T[zz][i]=D['fall']
        if not win: tide+=1
        for zz in range(5):
            if not lib[zz] and all(v==2 for v in sec[zz]):
                lib[zz]=1; tide*=D['tback']
                if zz+1<5: unl=max(unl,zz+2)
                if zone==zz and zz<4: zone=zz+1
    return dict(done=all(lib),missions=len(log),log=log,streak=mx)
def summarize(base,D,runs=3000,seed=1,skillmul=1.0):
    global S0
    s0=S0; S0=s0*skillmul
    rng=random.Random(seed); C=[campaign(base,D,rng) for _ in range(runs)]; S0=s0
    zw=[[0,0] for _ in range(5)]; capw=[[0,0] for _ in range(5)]
    for c in C:
        for (m,z,f,pw,w) in c['log']:
            zw[z][0]+=w; zw[z][1]+=1
            if f>=.999: capw[z][0]+=pw; capw[z][1]+=1
    rr=lambda a:[round(x/y,2) if y else None for x,y in a]
    ms=sorted(c['missions'] for c in C)
    return dict(done=round(sum(c['done'] for c in C)/runs,3),missions=round(sum(ms)/runs,1),p50=ms[runs//2],p90=ms[int(.9*runs)],zwin=rr(zw),gate=rr(capw)[4],streak=round(sum(c['streak'] for c in C)/runs,1))
if __name__=='__main__':
    B,m=bases(sys.argv[1])
    res={}
    for sk,lab in [(1.0,'typical'),(1.35,'skilled'),(.75,'newer')]:
        for k in DIFF:
            res[(lab,k)]=summarize(B[k],DIFF[k],skillmul=sk); print(lab,k,res[(lab,k)])
    json.dump({'bases':{k:{str(a):v for a,v in B[k].items()} for k in B},'res':{f'{a}|{b}':v for (a,b),v in res.items()}},open('diff_res.json','w'))
