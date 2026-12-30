"""Poses that snap in one picture (24 December 2026). Reads films made by m3-capture.js and lists, by the pose before and after, the hips, shoulders, knees
and hands that move faster than a body can between two pictures. A hand at 30 m/s can be a throw; a trunk or a knee cannot.
     python3 tools/measure/m3-pops.py <film dir> ...   It found football's linemen bolt upright one picture after the snap, knees folding over, and
hockey's referee changing boards 23 m at a time. A jump in the plan's place for a man (x, z) is not a fault by itself: read the body's joints."""
import json,math,sys,collections
for d in sys.argv[1:]:
    R=[json.loads(l) for l in open(d+'/frames.jsonl')]; n=0; C=collections.defaultdict(list)
    for z,a,b in zip(R,R[1:],R[2:]):
        if a['rp']!=b['rp'] or a['cam']!=b['cam'] or a.get('ck')!=b.get('ck'): continue
        dt=b['T']-a['T']
        if not 0.02<dt<0.06: continue
        for k,m in b['men'].items():
            o=a['men'].get(k)
            if not o or not m.get('thigh') or not o.get('thigh') or m['so']: continue
            n+=1; H=[[(q['thigh'][0][i]+q['thigh'][1][i])/2 for i in range(3)] for q in(o,m)]
            def v(p,j,e): return max(math.dist([o[p][s][e+i]-H[0][i] for i in range(3)],[m[p][s][e+i]-H[1][i] for i in range(3)]) for s in(0,1))/dt if m.get(p) and o.get(p) and len(m[p])>1 and len(o[p])>1 else 0
            t=(o['po'] or '-')+'>'+(m['po'] or '-')+(' ext' if m['ex'] else ''); hv=math.dist(*H)/dt
            for nm,x,l in(('hips',hv,13),('shoulder',v('uparm',0,0),9),('knee',v('thigh',0,3),13),('hand',v('farm',0,3),26)):
                if x>l: C[nm+' '+t].append((round(x),b['i'],k[-3:]))
    print(d,n); 
    for k,L in sorted(C.items(),key=lambda q:-len(q[1]))[:9]: L.sort(reverse=True); print('    ',k,len(L),L[:4])
