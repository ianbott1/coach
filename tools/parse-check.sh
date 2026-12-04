#!/bin/bash
# Parse-check every built page's script (round 136): tools/parse-check.sh [distdir]
# parse-check every built page's script: pcheck.sh [distdir]
D=${1:-$(cd "$(dirname "$0")/.." && pwd)/dist}; T=$(mktemp -d); bad=0
for f in $D/*.html; do grep -q "<script>" "$f" || { echo "skip $(basename $f) (no inline script)"; continue; }; node -e 'const s=require("fs").readFileSync(process.argv[1],"utf8");require("fs").writeFileSync(process.argv[2],s.split("<script>")[1].split("</script>")[0])' $f $T/x.js && node --check $T/x.js 2>&1 | head -3; [ ${PIPESTATUS[0]} = 0 ] && echo "ok $(basename $f)" || { echo "FAIL $f"; bad=1; }; done; rm -rf $T; exit $bad
