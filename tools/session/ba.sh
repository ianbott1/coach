#!/bin/bash
# ba.sh <out> <lg..>: build pages from src into $S/<out>, two at a time
o=$1; shift; mkdir -p $S/wsl/dist $S/$o; cp build.py $S/wsl/; rsync -a --delete src/ $S/wsl/src/
cd $S/wsl; for l in "$@"; do nice -n 10 python3 build.py $l >/dev/null || echo "BUILD FAIL $l"; case $l in nfl) f=football-coach-pro;; cfb) f=football-coach;; nba) f=basketball-coach-pro;; ncaab) f=basketball-coach;; nhl) f=hockey-coach-pro;; epl) f=soccer-coach;; mlb) f=baseball-coach-pro;; esac; cp dist/$f.html $S/$o/; done
cd /Users/ianbott/football-coach-new/.claude/worktrees/match-3d; tools/parse-check.sh $S/$o | cut -c1-120
