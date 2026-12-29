#!/usr/bin/env python3
# Compare two tools/fp-dump.sh dirs field by field (round 136): fp-compare.py <base> <new> [41,42,43]
import json,sys,os,re
a,b=sys.argv[1],sys.argv[2]; E=sys.argv[3].split(',') if len(sys.argv)>3 else ['41','42','43']
def rd(p):
    t=open(p).read(); i=t.find('{'); j=t.rfind('}')
    return json.loads(t[i:j+1]) if i>=0 else None
for f in sorted(os.listdir(b)):
    m=re.match(r'(.*)-([\d.]+)\.json',f)
    if not m or m.group(2) not in E: continue
    x,y=rd(os.path.join(a,f)),rd(os.path.join(b,f))
    if x is None or y is None: print(f,'MISSING/ERROR'); continue
    d=[]
    for k in y:
        for i,s in enumerate(y[k]):
            for fld in s:
                if x.get(k) is None or i>=len(x[k]) or x[k][i].get(fld)!=s[fld]: d.append(f'{k}#{i+1}.{fld}')
    print(f, 'IDENTICAL' if not d else 'DIFF '+' '.join(d))
