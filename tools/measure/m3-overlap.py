#!/usr/bin/env python3
"""Bodies that share the same space (27 December 2026). Reads frames.jsonl of tools/measure/m3-capture.js: every man is a set of rounded bars (chest, thighs, shins, arms) and for each two men near each other
   the deepest overlap of any two bars is found, in centimeters. Told apart by what they are doing: line (one is blocking and they are opponents), team line (the same, one side), tackle (one is tackling, falling or down), other.
     python3 tools/measure/m3-overlap.py <capture dir> [worst n]     needs numpy"""
import sys,json,numpy as np
from collections import defaultdict
D=sys.argv[1]; W=int(sys.argv[2]) if len(sys.argv)>2 else 8
STILL=('pole','guard','kid','stand')
R=dict(chest=.155,thigh=.075,shin=.05,uparm=.05,farm=.04)
def seg(m):
    P=[];r=[];n=[]
    h=(np.array(m['thigh'][0][:3])+np.array(m['thigh'][1][:3]))/2; s=(np.array(m['uparm'][0][:3])+np.array(m['uparm'][1][:3]))/2; k=m.get('k',1)
    P.append(np.r_[h,s]); r.append(R['chest']*k); n.append('chest')
    for p in ('thigh','shin','uparm','farm'):
        for q in m[p]: P.append(np.array(q[:6])); r.append(R[p]*k); n.append(p)
    return np.array(P),np.array(r),n
def sd(A,B):
    # least distance between each segment of A and each of B
    p1=A[:,None,:3]; d1=(A[:,3:]-A[:,:3])[:,None]; p2=B[None,:,:3]; d2=(B[:,3:]-B[:,:3])[None]; r=p1-p2
    a=(d1*d1).sum(-1); e=(d2*d2).sum(-1); f=(d2*r).sum(-1); c=(d1*r).sum(-1); b=(d1*d2).sum(-1); den=np.maximum(a*e-b*b,1e-9)
    s=np.clip((b*f-c*e)/den,0,1); t=(b*s+f)/np.maximum(e,1e-9); s=np.where(t<0,np.clip(-c/np.maximum(a,1e-9),0,1),np.where(t>1,np.clip((b-c)/np.maximum(a,1e-9),0,1),s)); t=np.clip(t,0,1)
    return np.linalg.norm(p1+d1*s[...,None]-p2-d2*t[...,None],axis=-1)
T=defaultdict(list); worst=[]; nf=0
for i,l in enumerate(open(D+'/frames.jsonl')):
    F=json.loads(l)
    if not F.get('men') or F.get('rp'): continue
    nf+=1; M=[(k,m) for k,m in F['men'].items() if m.get('thigh') and m.get('uparm') and len(m['uparm'])==2]
    X=np.array([[m['x'],m['z']] for _,m in M]); G={}
    for a in range(len(M)):
        for b in np.nonzero(np.hypot(*(X[a+1:]-X[a]).T)<1.9)[0]+a+1 if a+1<len(M) else []:
            for q in (a,b):
                if q not in G: G[q]=seg(M[q][1])
            A,B=G[a],G[b]; o=(A[1][:,None]+B[1][None])-sd(A[0],B[0]); ij=np.unravel_index(o.argmax(),o.shape); v=100*o.max(); cc=100*o[0,0]
            ma,mb=M[a][1],M[b][1]; po={ma['po'],mb['po']}; kind='staff' if (ma['po'] in STILL or mb['po'] in STILL) else 'line' if 'block' in po and ma['f']!=mb['f'] else 'team line' if 'block' in po else 'tackle' if any(p and any(w in p for w in ('tack','fall','down','hit','dive','lie','pile','getup','wrap','sack')) for p in po) else 'other'
            T[kind].append((v,cc,ma['f']==mb['f'])); worst.append((v,kind,i,M[a][0][-4:],M[b][0][-4:],A[2][ij[0]]+'/'+B[2][ij[1]],'+'.join(sorted(p or '-' for p in po))))
print(D,nf,'pictures')
for k,v in T.items():
    v=np.array(v,float); print('  %-7s %6d pairs | deepest overlap median %5.1f cm, 90%% %5.1f, 99%% %5.1f | over 6 cm %4.1f%%, over 12 cm %4.1f%% | chests in each other %4.1f%%'%(k,len(v),*np.percentile(v[:,0],[50,90,99]),100*(v[:,0]>6).mean(),100*(v[:,0]>12).mean(),100*(v[:,1]>4).mean()))
worst.sort(reverse=True); seen=set(); n=0
for w in worst:
    if (w[3],w[4]) in seen: continue
    seen.add((w[3],w[4])); print('   %.0f cm, %s, picture %d, %s and %s, %s [%s]'%w); n+=1
    if n>=W: break
c=defaultdict(int)
for w in worst:
    if w[0]>8: c[(w[1],w[5],w[6])]+=1
print('  most often:',', '.join('%s %s [%s] %d'%(*k,v) for k,v in sorted(c.items(),key=lambda q:-q[1])[:12]))
