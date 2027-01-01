#!/usr/bin/env python3
"""Real hockey movement into src/hockey/71_realdata.js (1 January 2027).
Source: DeepHockeyVision, Marc Stogaitis at DeepHockey.com (huggingface.co/datasets/marcsto/deephockeyvision-games, CC BY 4.0). Fourteen NHL games as places on the ice; no video, and no name or number of anybody is kept.
  1. fetch players, tracks, puck, ownership (.parquet) and roster.json of each game as <folder>/<game>-<file>
  2. python3 -I tools/hockey/real_load.py <folder> <work> <game>      one game to ten steps a second
  3. python3 -I tools/hockey/bake_real.py <work>                      writes the data file
What is kept: HOPS, one man's turn on the puck (where he gets it, how long he keeps it, where he lets it go, where the next man gets it and how long that takes), and MEN, the middle place of each of ten jobs by where the puck is."""
import sys,os,base64; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np, real_hops as H, warnings
warnings.filterwarnings('ignore'); W=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','src','hockey','71_realdata.js')
AX=[.02,.08,.15,.24,.34,.44,.54,.617,.67,.73,.79,.85,.91,.97]; YB=[0,.12,.24,.34,.42,.5]
hops=[]; rows=[]; ng=0
for f,R in H.games(W):
    ng+=1
    for q in R:
        S=H.spans(q); B=q['B']; poss=np.full(q['N'],-1)
        for a,b in zip(S,S[1:]):
            if b[0]!=a[0] or b[2]-a[3]>20 or a[4]==3 or b[4]==3 or a[3]-a[2]>50: continue
            u=1 if a[0]==0 else -1; p=[B[a[2]],B[a[3]],B[b[2]]]
            if np.isnan(p).any(): continue
            p=[(H.rx(z[0]*u)/60+.5,H.ry(z[1]*u)/26+.5) for z in p]
            if p[0][1]<.5: p=[(x,1-y) for x,y in p]
            hops.append([*p[0],*p[1],*p[2],(a[3]-a[2]+1)*.1,(b[2]-a[3])*.1])
        for s in S: poss[s[2]:]=s[0]
        for i in range(0,q['N'],3):
            s=poss[i]; b=B[i]
            if s<0 or np.isnan(b[0]): continue
            u=1 if s==0 else -1; y=H.ry(b[1]*u)/26; st=1 if y>=0 else -1; row=[H.rx(b[0]*u)/60+.5,abs(y)]
            for sd in (s,1-s):
                T=[(m[1],m[2][i]) for m in q['M'] if m[0]==sd and m[1]!='G' and not np.isnan(m[2][i,0])]
                if ''.join(sorted(t[0] for t in T))!='CDDWW': row+=[np.nan]*10; continue
                for k in 'DCW': row+=[z for p in sorted([(H.rx(t[1][0]*u)/60+.5,st*H.ry(t[1][1]*u)/26) for t in T if t[0]==k],key=lambda p:-p[1]) for z in p]
            if not(np.isnan(row[2]) and np.isnan(row[12])): rows.append(row)
h=np.array(hops); h=h[(h[:,0]>.01)&(h[:,0]<.99)&(h[:,:6].min(1)>=0)&(h[:,:6].max(1)<=1)]
rs=np.random.default_rng(7); keep=[]
for lo,hi,n in ((0,.36,450),(.36,.617,350),(.617,1,1000)): i=np.where((h[:,0]>=lo)&(h[:,0]<hi))[0]; keep+=list(rs.permutation(i)[:n])
h=h[keep]; b=np.c_[np.round(h[:,:6]*255),np.minimum(255,np.round(h[:,6]*50)),np.minimum(255,np.round(h[:,7]*100))].astype('u1')
Q=np.array(rows); T=np.zeros((len(AX),len(YB),20))
for i,a in enumerate(AX):
    for j,y in enumerate(YB):
        w=np.exp(-((Q[:,0]-a)/.028)**2/2-((Q[:,1]-y)/.05)**2/2)
        for k in (0,10): ok=~np.isnan(Q[:,2+k]); T[i,j,k:k+10]=w[ok]@Q[ok,2+k:12+k]/w[ok].sum()
T[...,1::2]+=.5; t=np.round(np.clip(T,0,1)*255).astype('u1')
open(OUT,'w').write(f"""/* made by tools/hockey/bake_real.py; not edited by hand. How real men move the puck and where the ten of them stand as it goes, worked out from {ng} NHL games of DeepHockeyVision's open tracking data: Marc Stogaitis at
   DeepHockey.com (huggingface.co/datasets/marcsto/deephockeyvision-games), CC BY 4.0, creativecommons.org/licenses/by/4.0. Changed: averaged, put on this rink and cut to single touches; nobody in it is named. Not endorsed by him or by the NHL.
   hop: eight bytes a touch ({len(b)}): where he gets it, where he lets it go, where the next man has it (along, across; /255), how long he keeps it (/50 s), how long it is on its way (/100 s).
   men: by the puck along (ax) and out from the middle (yb), the ten jobs: with the puck the near and far defenceman, the centre, the near and far wing; then the same five without it (along, across to the puck's side; /255) */
const HKRD={{ax:{AX},yb:{YB},hop:"{base64.b64encode(b.tobytes()).decode()}",men:"{base64.b64encode(t.tobytes()).decode()}"}};
/* the credit the licence asks for, where players see it (foot of the title screen); leave it in while the data is */
const M3_CREDIT=`<div style="margin-top:10px;line-height:1.6">Player and puck movement: <a href="https://www.deephockey.com/" target="_blank" rel="noopener" style="color:inherit">DeepHockeyVision by Marc Stogaitis, DeepHockey.com</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a>, adapted for this game.</div>`;
""".replace(' 0.','.'))
print(ng,'games',len(hops),'touches,',len(b),'kept;',len(rows),'moments; file',os.path.getsize(OUT))
