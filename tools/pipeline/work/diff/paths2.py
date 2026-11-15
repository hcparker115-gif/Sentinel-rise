import math
from paths import ZN, ZO, TOT, M, stage, x_of, cur
G={'climb':1.0,'walls':1.0,'heart':1.0,'tide':1.0,'legion':1.0}
def climb(z,f,N,c={}):
    e=(z+f*.8)*G['climb']; return dict(P=1.6**e, PD=1.34**e, tsh=40*z, k=.4)
def walls(z,f,N,c={}):
    lv=[0,1,2,3,4.6][z]*G['walls']; P=1.75**lv*(1.7 if f>=.999 else 1); return dict(P=P, PD=P**.6, tsh=40*z, k=.4)
def heart(z,f,N,c={}):
    x=x_of(z,f); a=2.6*G['heart']; P=math.exp(a*x**1.6); return dict(P=P, PD=P**.62, tsh=40*z, k=.35)
def tide(z,f,N,c={}):
    h=c.get('hollow',0); P=1.3**z*math.exp(.045*G['tide']*h); return dict(P=P, PD=P**.65, tsh=40*z, k=.4)
def legion(z,f,N,c={}):
    e=(z+f*.8)*G['legion']; return dict(P=1.3**e, PD=1.16**e, tsh=40*z, k=.4, dens=1.25**e, elite=1.55**e)
PATHS={'current':cur,'climb':climb,'walls':walls,'heart':heart,'tide':tide,'legion':legion}
def tide2(z,f,N,c={}):
    x=x_of(z,f); a=2.6*G['tide']; base=math.exp(a*x**1.6); h=c.get('hollow',0); tm=min(1.6,math.exp(.05*h))
    P=base*tm; return dict(P=P, PD=P**.62, tsh=40*z, k=.35, tm=tm)
PATHS['tide']=tide2
COMBO={'A':1.7,'B':1.39,'tcap':1.6,'tstep':.05}
def combo(z,f,N,c={}):
    x=x_of(z,f); s=x**1.6; tm=min(COMBO['tcap'],math.exp(COMBO['tstep']*c.get('hollow',0)))
    P=math.exp(COMBO['A']*s)*tm; return dict(P=P, PD=P**.62, tsh=420 if (z==4 and f>=.999) else 40*z, k=.35, elite=math.exp(COMBO['B']*s))
PATHS['combo']=combo
