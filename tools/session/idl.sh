# engine page folder -> per-field result hash
IFS=' ' read -r e p d <<< "$1"; r=$(ENGINE_NOW=$e node --max-old-space-size=6000 test/golden.js $S/$d/$p.html --fast --check 2>&1 | grep -E "MISMATCH|MATCH" | tail -1); echo "$e $p $d $r"
