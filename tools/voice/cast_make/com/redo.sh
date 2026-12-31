#!/bin/bash
cd ~/.cache/coach-voice/cast; while pgrep -f "com/run.sh" >/dev/null; do sleep 2; done
for v in us uk ref; do for n in 1 2 3; do echo "== $v round $n"; ../v/bin/python com/check.py com/w_$v redo 2>/dev/null; grep -q . /dev/null; bash com/run.sh $v >> log/redo_rec.log 2>&1; done; echo "== $v final"; ../v/bin/python com/check.py com/w_$v 2>/dev/null; done; echo ALLDONE
