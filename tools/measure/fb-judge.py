"""Football as it looks: reads the pictures m3-capture.js kept (NOPIC=1) and says, play by play, what a viewer would call wrong (31 December 2026, from Ian's list).
  python3 tools/measure/fb-judge.py <dir> [LIST]
  noTry   a defender in front of or beside a runner in the open, within 1.5 m for a third of a second, and nobody goes for him (no tackle, dive, miss or block)
  runAway a defender ahead of the runner, inside 7 m, running away from him at more than 4 m/s
  jog     the runner under 6 m/s for a second past the line with ten yards of grass and a chaser within 6 m
  qbBack  the passer with his back to the field for half a second between the snap and the throw
"""
import json,sys,math,collections
d=sys.argv[1]; LIST=len(sys.argv)>2
F=[json.loads(l) for l in open(d+'/frames.jsonl')]
C=collections.Counter(); out=[]; run={}; plays=0; lastk=None; pt=0
def tick(k,on,i,need,info=''):
    s=run.get(k,0)
    if on: run[k]=s+1
    else: run[k]=0; return
    if run[k]==need: C[k.split(':')[0]]+=1; out.append((k.split(':')[0],i,info))
ev=[]
for i,r in enumerate(F):
    for e in r['ev']: ev.append((i,e[0],e[1]))
tk=[(i,k,m) for i,k,m in ev if k in('tackle','fall','dive','misst','smother','beat')]
for i in range(3,len(F)):
    r=F[i]; p=F[i-3]; h=r['hint']
    if r['rp'] or r['T']-p['T']>0.13 or r['T']<=p['T'] or r['ck']!=p['ck'] or r['ask']: run.clear(); continue
    dt=r['T']-p['T']
    key=(h.get('d3k'),h.get('kk') is not None)
    if key!=lastk: plays+=1; lastk=key
    pre=h.get('pre',False); dr=h.get('dir')
    o=r['own']
    M=r['men'];P=p['men']
    def v(k):
        a=M[k]; b=P.get(k); return ((a['x']-b['x'])/dt,(a['z']-b['z'])/dt) if b else (0,0)
    if pre or not o or o not in M or r['ev'] and 0: run.clear(); continue
    q=M[o]; vo=v(o); so=math.hypot(*vo); pt+=1
    if any(abs(j-i)<14 and k in('tackle','fall') for j,k,m in tk): run.clear(); continue
    los=h.get('los'); foe=[k for k,m in M.items() if m['f']!=q['f'] and not m['ex'] and not m['so']]
    if so>2.5:
        ux,uz=vo[0]/so,vo[1]/so
        past=q['po'] not in('block',)
        near=[]
        for k in foe:
            m=M[k]; dx,dz=m['x']-q['x'],m['z']-q['z']; D=math.hypot(dx,dz)
            if D<9: near.append((D,k,dx*ux+dz*uz))
            va=v(k); al=va[0]*ux+va[1]*uz
            tick('runAway:'+k,D<7 and D>1 and dx*ux+dz*uz>0.7*D and al>4 and m['po'] not in('block',),i,12,f"{k} {D:.1f}m at {al:.1f} runner {so:.1f}")
            tick('noTry:'+k,D<1.5 and dx*ux+dz*uz>-0.6 and m['po']!='block' and so>3,i,10,f"{k} {D:.1f}m runner {so:.1f}")
        chase=[n for n in near if n[0]<6]
        gl=(50*0.9144-(q['x']*(1 if ux>0 else -1)))
        tick('jog',so<6 and gl>9 and bool(chase) and abs(ux)>0.7 and not h.get('ps') and all(n[2]<0 for n in chase),i,24,f"{o} at {so:.1f}, chaser {min([n[0] for n in chase] or [0]):.1f}m")
    if dr and h.get('d3') is not None:
        a=abs(math.atan2(math.sin(q['a']-(0 if dr>0 else math.pi)),math.cos(q['a']-(0 if dr>0 else math.pi))))*57.3
        tick('qbBack',a>110,i,12,f"{o} facing {a:.0f} off, moving {so:.1f}, pose {q['po']}")
print(d.split('/')[-1],f'{len(F)/30:.0f} s, {plays} plays, ball carried {pt/30:.0f} s',dict(C))
if LIST:
    for o in out: print(*o)
