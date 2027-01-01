#!/bin/bash
cd ~/.cache/coach-voice/cast/redo; until grep -q CHAINED chain.log; do sleep 3; done
(for k in lines names; do for i in 1 2 3 4 5 6; do ../q/bin/python gen.py uk $k && break; done; done; echo ALLMADE) > uk/gen.log 2>&1 &
sleep 20; nice -n 10 ../chk/bin/python pick.py uk > uk/pick.log 2>&1
