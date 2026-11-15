# usage: addunit.py <sheet.png> <prefix> <unitKind>  — cuts the sheet, measures body height, adds/updates UFRAMES[unitKind]
import sys,json,subprocess,re
import numpy as np
from PIL import Image
src,pre,kind=sys.argv[1:4]
M=json.loads(subprocess.check_output(['python3','/home/claude/work/herosheet.py',src,pre]).decode().strip().splitlines()[-1])
bh=[]
for k in range(9):
  a=np.asarray(Image.open(f'/home/claude/game/assets/sp/{pre}_{k:02d}.webp'))[...,3]>128
  rows=np.where((a.sum(1))>14)[0];bh.append(a.shape[0]-rows.min())
body=int(np.median(bh))
entry=f" {kind}:{{pre:'{pre}',m:{json.dumps(M)},body:{body},\n  walk:{{f:[0,1,2],s:[3,4,5],b:[6,7,8]}},atkS:[9,10,11],atkF:[12,13,14],idle:{{f:1,s:4,b:7}}}}"
p='/home/claude/game/src/15_frames.js';s=open(p).read()
if re.search(r"\n "+kind+r":\{pre:'",s): s=re.sub(r"\n "+kind+r":\{pre:'.*?idle:\{[^}]*\}\}",lambda m:"\n"+entry,s,flags=re.S)
else: s=s.replace("const UFRAMES={\n","const UFRAMES={\n"+entry+",\n",1)
open(p,'w').write(s)
sheet=Image.new('RGBA',(15*120,200),(60,70,60,255))
for k in range(15):
  im=Image.open(f'/home/claude/game/assets/sp/{pre}_{k:02d}.webp').convert('RGBA');sheet.alpha_composite(im,(int(60+k*120-M[k][2]),200-im.height))
sheet.save(f'/tmp/{pre}_strip.png');print(kind,'body',body,'frames',len(M))
import subprocess;subprocess.run(["python3","/home/claude/work/pack/pack.py"],check=True)
