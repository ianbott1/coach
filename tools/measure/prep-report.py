#!/usr/bin/env python3
"""Round 139: the prep call, factored at n>=40 a sport. Reads call-options.js's JSONL (ONLYK=prep).
   truthIsBest  how often the counter to what the opponent ACTUALLY did is the EV-best option.
                Near 100% means there is no counter-layer defect and the knob is the report.
   favRight     how often the report's favourite IS tonight's style (the report's own accuracy).
   evidIsBest   how often following the report lands on the EV-best option.
   If evidIsBest tracks favRight and truthIsBest is high, the whole gap is the report's hit rate.
   Also the payoff split: what a right plan gains and a wrong plan costs, from the EV vectors."""
import json,sys,math
F=sys.argv[1] if len(sys.argv)>1 else '/private/tmp/claude-501/s/085514742691/scratchpad/prep46.jsonl'
rows=[json.loads(l) for l in open(F) if l.strip()]
def mean(a): return sum(a)/len(a) if a else float('nan')
def sem(a):
    if len(a)<2: return 0.0
    m=mean(a); return math.sqrt(sum((x-m)**2 for x in a)/(len(a)-1)/len(a))
def wil(k,n):
    if not n: return "-"
    p=k/n; z=1.96; d=1+z*z/n; c=(p+z*z/(2*n))/d
    h=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d
    return f"{100*(c-h):.0f}-{100*(c+h):.0f}%"
print(f"{len(rows)} prep states\n")
print(f"{'sport':6} {'n':>3} {'truthIsBest':>22} {'favRight':>22} {'evidIsBest':>22}")
for lg in dict.fromkeys(r['lg'] for r in rows):
    R=[r for r in rows if r['lg']==lg]
    T=[r for r in R if r.get('ti',-1)>=0]
    E=[r for r in R if r.get('ei',-1)>=0]
    FR=[r for r in R if r.get('truth') is not None and r.get('fav') is not None]
    tb=sum(1 for r in T if r.get('truthIsBest')); fr=sum(1 for r in FR if r['fav']==r['truth'])
    eb=sum(1 for r in E if r.get('evidIsBest'))
    print(f"{lg:6} {len(R):3} {f'{tb}/{len(T)} {100*tb/len(T) if T else 0:.0f}% {wil(tb,len(T))}':>22}"
          f" {f'{fr}/{len(FR)} {100*fr/len(FR) if FR else 0:.0f}% {wil(fr,len(FR))}':>22}"
          f" {f'{eb}/{len(E)} {100*eb/len(E) if E else 0:.0f}% {wil(eb,len(E))}':>22}")
print(f"\npayoffs from the EV vectors, win-probability points against the assistant's call")
print(f"{'sport':6} {'n':>3} {'RIGHT plan':>16} {'WRONG plan':>16} {'oracle':>16} {'spread':>8}")
for lg in dict.fromkeys(r['lg'] for r in rows):
    R=[r for r in rows if r['lg']==lg and r.get('ti',-1)>=0 and r.get('di',-1)>=0]
    if not R: continue
    right=[r['ev'][r['ti']]-r['ev'][r['di']] for r in R]
    wrong=[]
    for r in R:
        bad=[i for i in range(len(r['ev'])) if i!=r['ti'] and i!=r['di']
             and not (r['opts'][i] or '').lower().startswith(('wait','leave'))]
        if bad: wrong.append(mean([r['ev'][i] for i in bad])-r['ev'][r['di']])
    orc=[r['ev'][r['bi']]-r['ev'][r['di']] for r in R]
    sp=[r['spread'] for r in R]
    print(f"{lg:6} {len(R):3} {f'{mean(right)*100:6.2f}(se{sem(right)*100:4.2f})':>16}"
          f" {f'{mean(wrong)*100:6.2f}(se{sem(wrong)*100:4.2f})':>16}"
          f" {f'{mean(orc)*100:6.2f}(se{sem(orc)*100:4.2f})':>16} {mean(sp)*100:8.2f}")
