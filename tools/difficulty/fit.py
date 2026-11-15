import json, math, numpy as np, sys
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from paths import *
def rows():
    R=json.load(open('b1_out.json'))
    try:R+=json.load(open('b2_out.json'))
    except FileNotFoundError:pass
    out=[]
    for r in R:
        if 'err' in r or r['t']<100 or r['state']=='ended':continue
        c=r['cfg'];s=c['sim'];Mg=math.sqrt((s.get('Mo') or 1)*(s.get('Md') or 1))
        st=r['dmgT']/r['maxhp']*300/r['t']
        out.append(dict(tag=c['tag'],z=c['zone'],lP=math.log(s['P']),lPD=math.log(s['PD'] if s.get('PD') else s['P']**.7),lM=math.log(Mg),k=s['k'],
                        ld=math.log(s.get('dens',1)),le=math.log(s.get('elite',1)),tsh=c.get('tsh') or 0,y=math.log(max(.05,st))))
    return out
def X(r):
    return [1]+[1 if r['z']==z else 0 for z in (1,2,3,4)]+[r['lP'],r['lPD'],r['lM'],r['lM']*r['k'],r['ld'],r['le'],r['tsh']/300]
def fit(out):
    A=np.array([X(r) for r in out]);y=np.array([r['y'] for r in out])
    w,res,_,_=np.linalg.lstsq(A,y,rcond=None);pred=A@w;sd=float(np.std(y-pred))
    return w,sd,float(1-np.var(y-pred)/np.var(y))
if __name__=='__main__':
    o=rows();w,sd,r2=fit(o)
    names=['c','z1','z2','z3','z4','logP','logPD','logM','logM*k','logDens','logElite','tsh/300']
    print(len(o),'rows  R2=%.2f  resid sd=%.2f'%(r2,sd))
    for n,v in zip(names,w):print('%-10s %+.3f'%(n,v))
