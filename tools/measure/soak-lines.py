"""The sentences tools/measure/soak.js saw, most repeated first. A sentence is counted once a step of the season; names and
numbers are taken out so that one pattern with two names in it counts as one.
   python3 tools/measure/soak-lines.py out.json [how many=60] [exact]"""
import json,re,sys
d=json.load(open(sys.argv[1]));n=int(sys.argv[2]) if len(sys.argv)>2 else 60;ex='exact' in sys.argv
T={}
for l,v in d['lines'].items():
    if len(l)<45:continue
    parts=[l] if ex else re.split(r'(?<=[.!?”"])\s+',l)
    for q in parts:
        if len(q)<32 or not re.search(r'[a-z]{3} [a-z]',q):continue
        k=q if ex else re.sub(r'(\bN\b[ .’\'&-]*)+','N ',re.sub(r"\d[\d,.]*",'#',re.sub(r"(?<!^)(?<![.!?“] )\b[A-Z][\w’'.&-]*",'N',q)))
        e=T.setdefault(k,[0,set(),q]);e[0]+=v['n'];e[1]|={w.split('/')[0] for w in v.get('w',[])}
steps=len({w for v in d['lines'].values() for w in v.get('w',[])})
print(d['lg'],d['team'],'steps seen',steps)
for k,(c,y,q) in sorted(T.items(),key=lambda x:-x[1][0])[:n]:print(c,len(y),q[:210])
