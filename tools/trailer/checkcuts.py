# has every cut enough film? python3 checkcuts.py <folder of shots> (OV as in the README)
import json,os,sys
D=os.environ['OV']+'/'+sys.argv[1]+'/'; bad=0
for lg,q in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/cuts.json')).items():
    if lg=='big':
        for n,o in q.items():
            need=round((2+o)*60); have=len(os.listdir(D+n)); bad+=need>have; print(f'big   {n:10} needs {need:4} has {have:4}'+('  SHORT' if need>have else ''))
        continue
    q=[['fly_'+lg,0,0]]+q
    for i,(n,a,o) in enumerate(q):
        z=q[i+1][1] if i+1<len(q) else 6; need=round((z-a+o)*60); have=len(os.listdir(D+n)); bad+=need>have
        print(f'{lg:6}{n:10}{a:5.2f} to {z:5.2f}  needs {need:4} has {have:4}'+('  SHORT' if need>have else ''))
print('SHORT' if bad else 'OK',bad)
