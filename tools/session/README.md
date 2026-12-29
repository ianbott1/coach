# Working scripts

Small scripts used while building and checking. They keep pages and results in a folder of your own, outside the repo: `export S=<folder>`, and run them from the root of the checkout.

- `bldb.sh nfl cfb ...` builds the named sports from `src/` into `$S/b7` and parse-checks them. `mkdbc.sh` also makes `$S/dbc`: both footballs with challenges on and close calls common.
- `room.sh` prints how many more jobs fit on the Mac now. Run it before each batch.
- `q2.sh '<folder under $S>|<test and its arguments>'` runs one test on that folder's pages; results go to `$S/res2` (make it first), one line each in `$S/res2/ALL`. For a list: `nice -n 10 xargs -P <n> -I{} bash tools/session/q2.sh '{}' < list`.
- `idl.sh "<engine> <page> <folder>"` prints the results hash of a page on that engine.
- `rv1.js`, `rvfilm.sh`, `rvtr.py`, `rvsheet.sh` film a football review and lay it out; `chm.js` measures challenges over many games.
- `tl.py`, `tile.py`, `ts.py`, `tz.py` lay pictures out on one sheet. `bandpic.js`, `bat2d.js`, `stands.js`, `bfr.js`, `gpshot.js` photograph the band, batted passes, the stands and the game preview.
- `syncph.js` copies new spoken lines into the voice list before recording (`tools/voice`).

`rvfilm.sh` and the picture scripts expect their helpers in `$S`: copy this folder there first.
