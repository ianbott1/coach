#!/bin/bash
# the British commentator's weak ones again twice, then packed, paired with the live ones and scored
cd ~/.cache/coach-voice/cast/redo; V=../../v/bin/python; C=../chk/bin/python; Q=../q/bin/python
until grep -q "^PICKED" uk/pick.log; do sleep 3; done
for r in 1 2; do $V hear.py uk 2>/dev/null; python3 words.py uk; $Q again.py uk $r 2>&1 | grep -E "AGAIN|Error"; $C pick2.py uk again 2>/dev/null | grep PICKED; done
$V hear.py uk 2>/dev/null; python3 words.py uk; $V pack.py uk; $V pairs.py uk; $C pairscore.py uk 2>/dev/null; $C oldnew.py uk 150 2>/dev/null; echo UKDONE
