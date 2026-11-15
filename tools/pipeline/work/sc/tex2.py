import numpy as np
from PIL import Image,ImageFilter
W='/home/claude/game/assets/w/'
def ld(n):return np.asarray(Image.open(W+n).convert('RGB').resize((256,256),Image.LANCZOS)).astype(np.float32)
def tint(a,lo,hi,sat=.25):
    l=(a@np.array([.3,.59,.11]))[...,None]/255;lo=np.array(lo,np.float32);hi=np.array(hi,np.float32)
    t=lo+(hi-lo)*l;return np.clip(t*(1-sat)+a*sat*(t.mean()/max(a.mean(),1)),0,255)
def sv(a,n):Image.fromarray(a.astype(np.uint8)).save(W+'scg_'+n+'.jpg',quality=88)
sv(tint(ld('f3g_stone.jpg'),(38,36,52),(196,190,206),.15),'stone')
sv(tint(ld('cfg_cobble.jpg'),(40,38,56),(200,194,212),.12),'paving')
sv(tint(ld('cfg_basalt.jpg'),(14,12,22),(110,96,140),.1),'obsidian')
sv(tint(ld('f2g_moss.jpg'),(14,34,34),(92,150,128),.25),'moss')
sv(tint(ld('cfg_ash.jpg'),(70,64,84),(226,218,228),.1),'bone')
s=ld('cfg_seam.jpg');l=s@np.array([.3,.59,.11]);base=tint(s,(26,24,38),(150,140,170),.0);glow=np.clip((s[...,0]-s[...,2]-60)/120,0,1)[...,None]
sv(base*(1-glow)+glow*np.array([150,230,240]),'seam')
lv=ld('cfg_lava.jpg');gl=np.clip((lv[...,0]+lv[...,1]-260)/200,0,1)[...,None];sv(tint(lv,(18,14,30),(90,70,120),.0)*(1-gl)+gl*np.array([190,130,255]),'frozen')
# void: deep indigo nebula with stars, seamless
r=np.random.default_rng(7);N=512
def noise(sc):
    z=r.random((N//sc+1,N//sc+1));z[-1]=z[0];z[:,-1]=z[:,0];return np.asarray(Image.fromarray((z*255).astype(np.uint8)).resize((N+sc,N+sc),Image.BICUBIC))[:N,:N]/255.
n=noise(64)*.5+noise(32)*.3+noise(8)*.2
v=np.dstack([10+n*40,6+n*20,22+n*70]);v+=np.dstack([n**3*90,n**3*40,n**3*150])
st=r.random((N,N))>.9975;v[st]=[230,220,255];st2=r.random((N,N))>.9993;v=np.asarray(Image.fromarray(np.clip(v,0,255).astype(np.uint8)))
im=Image.fromarray(v);im=Image.blend(im,im.filter(ImageFilter.GaussianBlur(1)),.3);im.save(W+'scg_void.jpg',quality=90)
