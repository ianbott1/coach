"""Is there a call with one right answer every time? Reads what DUMP=file node test/call-weight.js wrote: for every kind of call and every
answer, how often it was asked, how often that answer was the best of those offered, and what it was worth against the mean of the others, in points of win
chance with its standard error. A single state's best is mostly noise at 50 replays; the mean over many states is not.
   python3 tools/measure/calls-obvious.py calls.jsonl ..."""
import json,sys,math,collections
for f in sys.argv[1:]:
    K=collections.defaultdict(lambda:collections.defaultdict(list));N=collections.Counter();lab={}
    for l in open(f):
        r=json.loads(l);o=r['o'];N[r['k']]+=1;b=max(x[2] for x in o);nb=sum(x[2]==b for x in o)
        for x in o:
            oth=[y[2] for y in o if y is not x]
            if oth:K[r['k']][x[0]].append((x[2]-sum(oth)/len(oth),(x[2]==b)/nb,len(o)));lab[(r['k'],x[0])]=x[1]
    print('==',f.split('/')[-1])
    for k,O in sorted(K.items(),key=lambda x:-N[x[0]]):
        print(f'  {k} ({N[k]} asked)')
        for a,v in sorted(O.items(),key=lambda x:-sum(q[0] for q in x[1])/len(x[1])):
            m=sum(q[0] for q in v)/len(v);sd=math.sqrt(sum((q[0]-m)**2 for q in v)/max(1,len(v)-1)/len(v));w=sum(q[1] for q in v)/len(v);ch=sum(1/q[2] for q in v)/len(v)
            flag='   <<< ONE ANSWER' if len(v)>=8 and w>=0.8 else '   <<< never' if len(v)>=8 and w<=0.05 and m<-2*sd else ''
            print(f'     {a:12} offered {len(v):3}  best {100*w:3.0f}% (chance {100*ch:.0f})  worth {m:+5.1f} (se {sd:.1f})  {lab[(k,a)][:60]}{flag}')
