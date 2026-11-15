import json,numpy as np
from PIL import Image
M=json.load(open('meta.json'));PRE={'lore':'v_lore','miner':'v_miner','farmer':'v_farm','logger':'v_log'}
LF={'lore':[5,6,7,10,11],'miner':[4,5,6,7,8,9,10],'farmer':[4,5,6,7,8,9,10],'logger':[4,5,6,7,8]}
for nm,pre in PRE.items():
    lf={}
    for i in LF[nm]:
        A=np.asarray(Image.open(f'fin_{nm}_{i:02d}.png'))[...,3]>90;h=A.shape[0];R=A[int(h*.86):]
        cols=np.where(R.mean(0)>=.6)[0];lf[i]=int(cols.min())
    C=np.median([M[pre][i][2]-lf[i] for i in lf])
    for i in lf:M[pre][i][2]=round(lf[i]+C,1)
    print(nm,C,lf)
json.dump(M,open('meta.json','w'))
