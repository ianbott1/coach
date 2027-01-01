#!/bin/bash
# after the American's last take: the weak ones again, twice; then the 84 desk lines; then the British commentator
cd ~/.cache/coach-voice/cast/redo; V=../../v/bin/python; C=../chk/bin/python; Q=../q/bin/python
until grep -q ALLMADE us/gen.log; do sleep 3; done
(cd ..; q/bin/python desksay.py 0 3) 2>&1 | grep -E "DESKSAID|Error"
until grep -q "^PICKED" us/pick.log; do sleep 3; done
for r in 1 2; do $V hear.py us 2>/dev/null; python3 words.py us; $Q again.py us $r 2>&1 | grep -E "AGAIN|Error"; $C pick2.py us again 2>/dev/null | grep PICKED; done
$V hear.py us 2>/dev/null; python3 words.py us; echo CHAINED
