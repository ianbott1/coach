import json,os,sys
S=os.environ['S']; tag=sys.argv[1]
for w in '01':
    R=[json.loads(l) for l in open(f'{S}/{tag}{w}/frames.jsonl')]
    n=[i for i,r in enumerate(R) if r['rp']]; A=R[:n[0]] if n else R
    fall=[(i,e[1]) for i,r in enumerate(A) for e in r['ev'] if e[0]=='fall' and e[1]!='x']
    if not fall: print(tag+w,'no fall'); continue
    f0,who=fall[0]; land=out=None
    for i,r in enumerate(A):
        m=r['men'].get(who)
        if i<f0 or not m: continue
        lo=min(min(s[1],s[4]) for k in('thigh','uparm') for s in m[k])
        if land is None and lo<0.16: land=i
        if out is None and r['own']!=who: out=i
    g=lambda i:A[i]['men'][who]['x']; mx=max(m['sp'] for r in A for m in [r['men'].get(who)] if m)
    T=lambda i:A[i]['T']
    e=min(len(A)-1,out+60) if out else 0
    print(f"{tag}{w} {who} hit {T(f0)%100:.2f} land {T(land)-T(f0) if land else None} out {T(out)-T(f0) if out else None} | top {mx:.1f} m/s, goes on {abs(g(min(e,len(A)-1))-g(f0)):.1f} m after the hit; ball at out {A[out]['ball']} +10 {A[min(e,out+10)]['ball']} | replay {n[:1]}..{n[-1:]} of {len(R)}")
