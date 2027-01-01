#!/bin/bash
# bash redofull.sh <keys> <first seed> <rounds>: check, set the wrong ones aside, say them again with a new seed; ends on a plain check
cd ~/.cache/coach-voice/cast
for n in $(seq 1 $3); do ../v/bin/python fheard.py $1 2>/dev/null; echo "== round $n"; chk/bin/python fcheck.py $1 redo 2>/dev/null | grep -v expect; BS=4 q/bin/python full.py $1 $(($2+n-1)) >> log/redofull.log 2>&1; done
echo "== after"; ../v/bin/python fheard.py $1 2>/dev/null; chk/bin/python fcheck.py $1 2>/dev/null | grep -v expect; echo REDONE
