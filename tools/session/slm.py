# slm.py <folder>..: where his toes are against the painted line, picture by picture. + is inside
import json,sys
LINE=48.8/2-(109.7/0.96/700)/2
for d in sys.argv[1:]:
    R=[json.loads(l) for l in open(d+'/frames.jsonl')]; te=None; ff=None
    for r in R:
        for e in r['ev']:
            if e[0]=='toe' and te is None: te=(r['i'],r['T'],e[1])
            if e[0]=='fall' and ff is None: ff=(r['i'],r['T'],e[1])
    print(d.split('/')[-1],'toe event',te,'fall',ff)
    if not te: continue
    for r in R:
        if r['T']<te[1]-0.35 or r['T']>te[1]+1.6 or r['rp']: continue
        m=r['men'].get(te[2]); 
        if not m: continue
        sg=1 if m['z']>0 else -1; f=[]
        for a,b in m.get('sole',[]): f.append('toe %+.2f h%.2f heel h%.2f'%(LINE-sg*b[2],b[1],a[1]))
        print(r['i'],'%.2f'%(r['T']-te[1]),'own' if r['own']==te[2] else '   ','x%.2f'%m['x'],'hips %+.2f sp%.1f'%(LINE-sg*m['z'],m['sp']),' | '.join(f),r['cam'])
