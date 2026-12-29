d=${1%%|*}; t=${1#*|}; f=$S/res2/$(echo "$d-$t" | sed "s#$S/##g" | tr ' /' '__').txt
DIST=$S/$d perl -e 'alarm 1500; exec @ARGV' node test/${t%% *}.js $(echo "$t " | cut -d' ' -f2-) > $f 2>&1; echo "$1 rc=$? $(grep -c FAIL $f) fails :: $(tail -1 $f | cut -c1-140)" >> $S/res2/ALL
