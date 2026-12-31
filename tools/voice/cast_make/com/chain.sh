#!/bin/bash
cd ~/.cache/coach-voice/cast
for v in ref us; do for n in 1 2; do ../v/bin/python com/check.py com/w_$v redo >/dev/null 2>&1; bash com/run.sh $v >> log/redo_rec.log 2>&1; done; echo "== $v"; ../v/bin/python com/check.py com/w_$v 2>/dev/null; done; echo USREF
bash com/run.sh uk > log/com.log 2>&1; echo UKDONE
