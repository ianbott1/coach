# a cut nobody asked for: every jump between two filmed frames in a row, inside what each cut uses. python3 jumps.py <folder of shots>
import json,os,sys
import numpy as np
from PIL import Image
D=os.environ['OV']+'/'+sys.argv[1]+'/'; n=0
for lg,q in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/cuts.json')).items():
    if lg=='big': q=[[n,i*2,o] for i,(n,o) in enumerate(q.items())]; end=8
    else: q=[['fly_'+lg,0,0]]+q; end=6
    for i,(s,a,o) in enumerate(q):
        z=q[i+1][1] if i+1<len(q) else end; f=sorted(os.listdir(D+s)); k0,k1=round(o*60),min(len(f),round((z-a+o)*60)+1); P=None; V=[]
        for k in range(k0,k1):
            g=np.asarray(Image.open(D+s+'/'+f[k]).convert('L').resize((96,54)),float); V.append(0 if P is None else np.abs(g-P).mean()); P=g
        m=np.median(V[1:]); J=[(round((k0+j)/60,2),round(v,1)) for j,v in enumerate(V) if v>max(9,4*m)]; n+=len(J); print(f'{lg:6}{s:10} usual {m:4.1f} most {max(V):5.1f}',J or '')
print('JUMPS',n)
