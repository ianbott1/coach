#!/bin/bash
# Fast fingerprints, dumped field by field, for comparing two builds (round 136).
#   tools/fp-dump.sh <distdir> <outdir> [engines...]     (default engines: 41 42 43)
# writes <outdir>/<page>-<engine>.json; compare two such dirs with tools/fp-compare.py.
# Optional GAMES="football-coach soccer-coach" limits the pages.
D=$(cd "$1" && pwd); O=$2; shift 2; E=${@:-41 42 43}
G=$(cd "$(dirname "$0")/.." && pwd)/test/golden.js
mkdir -p "$O"; O=$(cd "$O" && pwd)
GAMES=${GAMES:-football-coach football-coach-pro basketball-coach basketball-coach-pro hockey-coach-pro soccer-coach baseball-coach-pro}
for f in $GAMES; do for e in $E; do echo "$f $e"; done; done | \
 xargs -P ${JOBS:-8} -n 2 sh -c 'ENGINE_NOW=$2 node "'"$G"'" "'"$D"'/$1.html" --fast --dump > "'"$O"'/$1-$2.json" 2>&1; echo "$1 $2 done"' _
