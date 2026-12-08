#!/usr/bin/env python3
"""Round 139: three policies a player could follow, read off the per-option expected win
   probability in call-options.js's JSONL.
     ORACLE   the best option, knowing the opponent's hidden style. Not reachable by a player.
     EVIDENCE the option the visible report points at (prep: dp.pearl; read: dp.best), through the
              sport's answer table. This is the policy a reasoning player can follow.
     BLIND    the mean of the real options: what a guess is worth.
   All three minus the assistant, with standard errors. In-reach states only by default, because a
   read in a decided game cannot move win probability and reads are never gated."""
import json,sys,math
from collections import defaultdict
F=sys.argv[1] if len(sys.argv)>1 else '/private/tmp/claude-501/s/085514742691/scratchpad/opts2.jsonl'
LO,HI=(float(sys.argv[2]),float(sys.argv[3])) if len(sys.argv)>3 else (0.35,0.65)
rows=[json.loads(l) for l in open(F) if l.strip()]
def mean(a): return sum(a)/len(a) if a else 0.0
def sem(a):
    if len(a)<2: return 0.0
    m=mean(a); return math.sqrt(sum((x-m)**2 for x in a)/(len(a)-1)/len(a))
def pct(a): return f"{mean(a)*100:6.2f} (se {sem(a)*100:4.2f})"
inr=[r for r in rows if r.get('evAsst') is not None and LO<=r['evAsst']<=HI]
print(f"{len(rows)} call states, {len(inr)} with the assistant's win chance in [{LO:.2f},{HI:.2f}]\n")
print("ORACLE / EVIDENCE / BLIND, each minus the assistant's call, in win-probability points")
for scope,R0 in (("in reach",inr),("all states",rows)):
    print(f"\n--- {scope} ---")
    print(f"{'sport':6} {'n':>4}  {'ORACLE':>18} {'EVIDENCE':>18} {'BLIND':>18}  ev=best")
    for lg in dict.fromkeys(r['lg'] for r in rows):
        # the three policies MUST be averaged over the same states, or evidence can beat the oracle
        R=[r for r in R0 if r['lg']==lg and r.get('di',-1)>=0 and r.get('ei',-1)>=0
           and r.get('blind') is not None]
        if not R: continue
        orc=[r['ev'][r['bi']]-r['ev'][r['di']] for r in R]
        evi=[r['ev'][r['ei']]-r['ev'][r['di']] for r in R]
        bl=[r['blind']-r['ev'][r['di']] for r in R]
        eb=mean([1.0 if r.get('evidIsBest') else 0.0 for r in R])
        print(f"{lg:6} {len(R):4}  {pct(orc):>18} {pct(evi):>18} {pct(bl):>18}  {100*eb:3.0f}%")
print("\n--- by kind, in reach: is the evidence worth following? ---")
by=defaultdict(list)
for r in inr:
    if r.get('di',-1)>=0: by[(r['lg'],r['k'])].append(r)
print("only kinds where the visible evidence names an option (prep and read); same states in every column")
print(f"{'sport':6} {'kind':9} {'n':>3} {'ORACLE':>8} {'EVIDENCE':>9} {'BLIND':>8} {'spread':>8} {'ev=best':>8}  left on the table")
out=[]
for (lg,k),Q0 in by.items():
    Q=[r for r in Q0 if r.get('ei',-1)>=0 and r.get('blind') is not None]
    if len(Q)<3: continue
    orc=mean([r['ev'][r['bi']]-r['ev'][r['di']] for r in Q])
    evi=mean([r['ev'][r['ei']]-r['ev'][r['di']] for r in Q])
    bl=mean([r['blind']-r['ev'][r['di']] for r in Q])
    sp=mean([r['spread'] for r in Q])
    eb=mean([1.0 if r.get('evidIsBest') else 0.0 for r in Q])
    out.append((orc-evi,lg,k,len(Q),orc,evi,bl,sp,eb))
for gapv,lg,k,n,orc,evi,bl,sp,eb in sorted(out,key=lambda x:-x[0]):
    print(f"{lg:6} {k:9} {n:3} {orc*100:8.2f} {evi*100:9.2f} {bl*100:8.2f} {sp*100:8.2f} {100*eb:7.0f}%  {gapv*100:6.2f}")
