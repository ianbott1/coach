#!/bin/bash
mkdir -p "$S/dbc"; bash tools/session/bldb.sh nfl cfb | /usr/bin/grep football
python3 - <<'P'
import os
S=os.environ['S']
for g in ('football-coach-pro','football-coach'):
    t=open(f'{S}/b7/{g}.html').read()
    for a,b in (('miss:0.32, late:0.036','miss:0.95, late:0.45'),('||60.5);','||60.8);')):
        assert t.count(a)==1,(a,t.count(a)); t=t.replace(a,b)
    open(f'{S}/dbc/{g}.html','w').write(t)
P
