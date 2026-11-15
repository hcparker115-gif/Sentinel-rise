import re,json,os,sys
from PIL import Image
src=open('/home/claude/game/src/15_frames.js').read()
pres=re.findall(r"pre:'([a-z0-9_]+)'",src)
G=4
SP='/home/claude/game/assets/sp/';out={};tot0=tot1=0
for pre in pres:
  fs=sorted(f for f in os.listdir(SP) if re.fullmatch(re.escape(pre)+r'_\d\d\.webp',f))
  ims=[Image.open(SP+f).convert('RGBA') for f in fs]
  # shelf pack, width ~5 frames
  W=max(sum(sorted([i.width for i in ims])[-5:])+5*G,max(i.width for i in ims));x=y=rh=0;R=[]
  for im in ims:
    if x+im.width>W:x=0;y+=rh+G;rh=0
    R.append([x,y,im.width,im.height]);x+=im.width+G;rh=max(rh,im.height)
  A=Image.new('RGBA',(W,y+rh),(0,0,0,0))
  for im,(rx,ry,w,h) in zip(ims,R):A.paste(im,(rx,ry))
  p=SP+pre+'_sheet.webp';A.save(p,quality=95,method=6,alpha_quality=100)
  # verify pixels round-trip exactly
  import numpy as np
  B=np.asarray(Image.open(p).convert('RGBA')).astype(int)
  for im,(rx,ry,w,h) in zip(ims,R):
    o=np.asarray(im).astype(int);c=B[ry:ry+h,rx:rx+w];m=o[...,3]>8
    assert np.abs(c-o)[m][:,:3].mean()<4 and np.abs(c[...,3]-o[...,3]).max()<12,pre
  out[pre]=R;s0=sum(os.path.getsize(SP+f) for f in fs);s1=os.path.getsize(p);tot0+=s0;tot1+=s1
  print(pre,len(fs),A.size,s0//1024,'->',s1//1024,'KB')
print('total',tot0//1024,'->',tot1//1024,'KB',len(pres),'sheets')
json.dump(out,open('/tmp/fatlas.json','w'),separators=(',',':'))
# write the frame map into the game
fp='/home/claude/game/src/15_frames.js';s=open(fp).read()
import re as _re
s=_re.sub(r"const FATLAS=\{.*?\};",lambda m:"const FATLAS="+json.dumps(out,separators=(',',':'))+";",s,count=1,flags=_re.S)
open(fp,'w').write(s);print('frame map updated')
