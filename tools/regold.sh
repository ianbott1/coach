#!/bin/sh
# Re-record every golden, full tier and fast tier, for all seven pages.
#
# WHY THIS EXISTS: on 20 Dec 2026 the baselines were found stale. test/golden.json was last recorded on 17 Dec at
# 22:46 (40ac86c4), and UI features shipped after it (the archive UI, the one-injury-truth wording, the hub's
# "out 60 weeks" fix) moved the rendered screens. Measured on a clean tree: FULL cfb and FULL nfl are red, FAST nfl
# and FAST mlb are red, and only FAST cfb matches. A suite that is already failing cannot catch a new regression,
# which is the real cost.
#
# IT IS NOT RUN AUTOMATICALLY. Re-recording is Ian's call: it blesses whatever the build currently produces as
# correct, so it must only happen when he has decided the current output IS correct.
#
#   sh tools/regold.sh "why behaviour changed"
#
# Rebuild all seven first (build.py with no argument builds only college football).
set -e
NOTE="$1"
if [ -z "$NOTE" ]; then
  echo "refusing: give the reason, e.g. sh tools/regold.sh \"archive UI and injury wording shipped after 17 Dec\""
  exit 1
fi
cd "$(dirname "$0")/.."
for L in "" nfl ncaab nba nhl epl mlb; do python3 build.py $L >/dev/null; done
echo "rebuilt all seven"
for F in football-coach.html football-coach-pro.html basketball-coach.html basketball-coach-pro.html \
         hockey-coach-pro.html soccer-coach.html baseball-coach-pro.html; do
  printf 'FULL %-28s ' "$F"; node test/golden.js "dist/$F" --write --note "$NOTE" | tail -1
  printf 'FAST %-28s ' "$F"; node test/golden.js "dist/$F" --fast --write --note "$NOTE" | tail -1
done
echo "all fourteen baselines re-recorded; now run them again with no --write to confirm MATCH"
