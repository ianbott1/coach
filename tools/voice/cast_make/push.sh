#!/bin/bash
# bash push.sh "<message>": the packed voices and the scripts, to the branch
cd ~/.cache/coach-voice/cast; T=../analysts-wt/tools/voice/cast_make; cp {norm,full,fheard,fcheck,pack1}.py pick.json push.sh $T/; cp *.json $T/ 2>/dev/null; rm -f $T/pool.json $T/info.json $T/chosen_all.json; [ -f redofull.sh ] && cp redofull.sh $T/
cd ../analysts-wt; printf "$1\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\n" > ../cast/msg.txt; git add voice tools/voice/cast_make; git commit -qF ../cast/msg.txt; git push origin claude/analyst-voices:claude/analyst-voices 2>&1 | tail -1
