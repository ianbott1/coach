#!/bin/bash
# bash run.sh us|uk|ref : records what is missing, starting again after each batch (exit 3) until all is there
cd ~/.cache/coach-voice/cast/com/w_$1 || exit 1
while :; do BATCH=40 ../../../v/bin/python ../../../analysts-wt/tools/voice/record.py . ; [ $? -eq 3 ] || break; done
