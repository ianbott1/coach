"""What each camera keeps in the picture (27 December 2026; Instinct: the quarterback out of frame, the ball and defenders out of frame; Grokbot: kicks framed on the sky).
     NOPIC=1 DBG='[M3.eye,M3.atL,M3.fovL,HL.cv?HL.cv.width/HL.cv.height:0]' node tools/measure/m3-capture.js <page> <team> <dir> 100 7 12
     python3 tools/measure/m3-frame.py <dir> [<dir> ...]
   For live play only, by camera: how often the ball is in the picture, the man who has it, the three nearest to the ball, how large a man is, and how much of the picture is above the far horizon."""
import json,math,sys,collections
def proj(cam,p):
    e,a,fov,asp=cam; f=[a[i]-e[i] for i in range(3)]; l=math.sqrt(sum(v*v for v in f)) or 1; f=[v/l for v in f]
    r=[-f[2],0,f[0]]; l=math.hypot(r[0],r[2]) or 1; r=[v/l for v in r]; u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]
    d=[p[i]-e[i] for i in range(3)]; z=sum(d[i]*f[i] for i in range(3)); t=math.tan(math.radians(fov)/2)
    if z<=0.1: return None
    return sum(d[i]*r[i] for i in range(3))/(z*t*asp),sum(d[i]*u[i] for i in range(3))/(z*t),z
inn=lambda q,m=1.0: q is not None and abs(q[0])<=m and abs(q[1])<=m
for d in sys.argv[1:]:
    F=[json.loads(l) for l in open(d+'/frames.jsonl')]; R=collections.defaultdict(list); runs=[]; cur=None
    for f in F:
        c=f.get('dbg')
        if not isinstance(c,list) or not c[0] or not c[3] or not f['ball'] or f['ask'] or f['cam'] in('open','ask'): cur=None; continue
        P=[(k,m) for k,m in f['men'].items() if k[0]=='#']; b=f['ball']; q=proj(c,b); near=sorted(P,key=lambda a:math.hypot(a[1]['x']-b[0],a[1]['z']-b[2]))[:3]
        # men behind the camera or out of view are not in the list, so the nearest three are of those drawn
        own=f['men'].get(f['own']) if f['own'] else None; e,a=c[0],c[1]; pitch=math.degrees(math.atan2(a[1]-e[1],math.hypot(a[0]-e[0],a[2]-e[2]))); sky=min(1,max(0,.5+math.tan(math.radians(pitch))/math.tan(math.radians(c[2])/2)/2))
        size=None
        if near: m=near[0][1]; z=proj(c,[m['x'],1,m['z']]); size=1.85/(z[2]*2*math.tan(math.radians(c[2])/2)) if z else None
        ok=inn(q); R[(f['cam'],f['rp'])].append((ok,inn(q,.8),(inn(proj(c,[own['x'],1,own['z']])) if own else (False if f['own'] else None)),sum(inn(proj(c,[m['x'],1,m['z']])) for _,m in near)/3,size,sky,len(P)))
        if not ok and not f['rp']:
            if cur and f['i']-cur[1]<3: cur[1]=f['i']
            else: cur=[f['i'],f['i'],f['cam'],b,q and [round(q[0],1),round(q[1],1)],f['hint'].get('kn') or f['key'][:12]]; runs.append(cur)
    print(d.split('/')[-1]); mean=lambda v:(sum(v)/len(v)*100 if v else float('nan'))
    for (k,rp),L in sorted(R.items(),key=lambda a:-len(a[1])):
        if len(L)<20: continue
        sz=sorted(x[4] for x in L if x[4]); print('  %-7s%s %5d | ball in %5.1f%%, well in %5.1f%% | its man in %5.1f%% | nearest three %5.1f%% | a man fills %4.1f%% of the height | above the horizon %4.1f%% | men drawn %4.1f'%(k,' again' if rp else '      ',len(L),mean([x[0] for x in L]),mean([x[1] for x in L]),mean([x[2] for x in L if x[2] is not None]),mean([x[3] for x in L]),sz[len(sz)//2]*100 if sz else 0,mean([x[5] for x in L]),sum(x[6] for x in L)/len(L)))
    W=sorted(runs,key=lambda r:r[0]-r[1])[:5]; print('   longest without the ball:',[('%.1f s at %d'%((r[1]-r[0]+1)/30,r[0]),r[2],r[4]) for r in W if r[1]-r[0]>5])
