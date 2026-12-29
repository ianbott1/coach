#!/bin/bash
# bsl.sh <outname> [lg..]: build into $S/<outname>
o=$1; shift; mkdir -p $S/wsl/dist $S/$o; cp build.py $S/wsl/; rsync -a --delete src/ $S/wsl/src/; (cd $S/wsl && for l in "$@"; do ENGF="$ENGF" python3 build.py $l >/dev/null; done); for l in "$@"; do case $l in nfl) f=football-coach-pro;; cfb) f=football-coach;; esac; cp $S/wsl/dist/$f.html $S/$o/; done; tools/parse-check.sh $S/$o | cut -c1-120
