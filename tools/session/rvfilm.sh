#!/bin/bash
# rvfilm.sh <page> <team> <seed> <tag>: one ruling that stands, one overturned
cd .
for w in 0 1; do rm -rf $S/$4$w; (DIST=$S/dbc UNTIL="HL.cur&&HL.cur.rv&&HL.cur.rv.wrong===$w&&HL.cur.kind==='fum'" nice -n 10 node tools/measure/m3-capture.js $1 "$2" $S/$4$w 24 $3 > $S/$4$w.log 2>&1) & done; wait; tail -qn1 $S/${4}0.log $S/${4}1.log
python3 - $4 <<'P'
import json,os,sys
S=os.environ['S']; tag=sys.argv[1]
for w in '01':
    R=[json.loads(l) for l in open(f'{S}/{tag}{w}/frames.jsonl')]
    fe=[e for r in R for e in r['ev'] if '|ff' in str(e)]
    who=None
    for r in R:
        for e in r['ev']:
            if '|ff' in json.dumps(e): who=e[0] if isinstance(e,list) else e.get('id')
    if who is None: print(tag+w,'no fall', R[100]['ev'][:2]); continue
    land=out=None; seq=[]; rp=[i for i,r in enumerate(R) if r['rp']]
    for i,r in enumerate(R):
        if r['rp']: break
        m=r['men'].get(who); 
        if not m: continue
        lo=min([min(s[1],s[4]) for k in('thigh','uparm') for s in m.get(k,[])] or [9])
        if out is None and r['own']!=who and any('|ff' in json.dumps(e) for e in r['ev']) : out=(i,r['T'])
        if land is None and lo<0.16 and any('|ff' in json.dumps(e) for e in r['ev']): land=(i,r['T'])
    print(tag+w,who,'land',land,'ball out',out,'gap (land-out)',land and out and round(land[1]-out[1],2),'replay',rp[:1],rp[-1:])
P
