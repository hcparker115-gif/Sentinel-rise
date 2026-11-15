import json,math,sys
import mc4
from paths import ZN,ZO
CMB=mc4.CMB
E={'normal':1.89,'hard':1.35,'nightmare':1.24}
X={'normal':(.8,1.05),'hard':(1.12,1.65),'nightmare':(1.25,1.9)}
def base(k,s=1.0):
    if k=='medium':return dict(CMB)
    fl,A=X[k];o={}
    for z in range(5):
        for f in (0,1):
            dd=(ZO[z]+f*(ZN[z]-1))/24;x=math.log(fl)+(A-1.4)*dd**1.2
            o[(z,f)]=CMB[(z,f)]+E[k]*s*x
    return o
if __name__=='__main__':
    for k,ss in [('normal',[1.0,.85]),('hard',[1.0,.8,.7,.6,.5]),('nightmare',[1.0,.85,.75,.65])]:
        for s in ss:
            row=[]
            for sk in (.75,1.0,1.35):
                r=mc4.summarize(base(k,s),mc4.DIFF[k],runs=1500,skillmul=sk);row.append(f"{sk}: done {r['done']:.2f} mis {r['missions']:.0f} gate {r['gate']:.2f} zw {r['zwin']}")
            print(k,s,'\n   '+'\n   '.join(row))
