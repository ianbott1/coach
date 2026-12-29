python3 $S/tl.py $S/$1_$2.jpg 640 3 $(python3 - $1 $2 <<'P'
import json,os,sys
S=os.environ['S']; g,d=sys.argv[1:3]
R=[json.loads(l) for l in open(f'{S}/{g}{d}/frames.jsonl')]; n=[i for i,r in enumerate(R) if r['rp']]; a=n[0] if n else 200; b=n[-1] if n else 500
L=[a-90,a-60,a-10]+[a+int((b-a)*k/11) for k in range(1,11)]+[min(b+3,len(R)-1),min(b+25,len(R)-1)]
print(' '.join(f'{S}/{g}{d}/{max(0,i):05d}.jpg' for i in L))
P
)
