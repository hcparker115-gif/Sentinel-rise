import json, math
ZN=[7,5,6,3,4]; ZO=[0,7,12,18,21]; TOT=25
meta=json.load(open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'meta.json')))
o0,d0=meta[0]['o'],meta[0]['d']
def M(N):
    N=max(0,min(40,N));a=int(N);b=min(40,a+1);t=N-a
    mo=(meta[a]['o']*(1-t)+meta[b]['o']*t)/o0; md=(meta[a]['d']*(1-t)+meta[b]['d']*t)/d0
    g=1+.5*min(1,N/35)          # gear and squad on top of forge, champion levels and research
    return mo*g, md*g
def stage(z,f):  # missions played when standing at fraction f of zone z (baseline pace: 1.3 missions per section)
    return (ZO[z]+f*(ZN[z]-1))*1.3
def x_of(z,f): return (ZO[z]+f*(ZN[z]-1))/(TOT-1)
# each path: f(z, f, N, ctx) -> dict of knobs; P = enemy HP pressure, PD = enemy damage pressure, tsh = clock head start (s), k = adaptive threat
def cur(z,f,N,c={}):   return dict(P=1+.35*z, PD=(1+.35*z)**.7, tsh=40*z, k=.8)
def climb(z,f,N,c={}): e=z+f*.8; return dict(P=1.55**e, PD=1.32**e, tsh=40*z, k=.45)
def walls(z,f,N,c={}):
    P=[1,1.9,3.2,5.0,8.5][z]*(1.6 if f>=.999 else 1); return dict(P=P, PD=P**.62, tsh=40*z, k=.45)
def heart(z,f,N,c={}): x=x_of(z,f); return dict(P=math.exp(2.55*x**1.35), PD=math.exp(1.45*x**1.35), tsh=40*z, k=.4)
def tide(z,f,N,c={}):
    h=c.get('hollow',N*1.0)            # Hollow clock: missions since the campaign began, knocked back by liberations
    P=1.22**z*1.055**h; return dict(P=P, PD=P**.65, tsh=40*z, k=.5)
def legion(z,f,N,c={}): e=z+f*.8; return dict(P=1.28**e, PD=1.18**e, tsh=40*z, k=.5, dens=1.22**e, elite=1.45**e)
PATHS={'current':cur,'climb':climb,'walls':walls,'heart':heart,'tide':tide,'legion':legion}
