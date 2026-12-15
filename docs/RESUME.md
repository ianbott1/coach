# RESUME

## Where things stand
Round 154 is DONE, frozen and pushed on branch `round154` (engine 54). Fourteen goldens recorded and re-checked,
one tier run with all three of its new failures run down, old careers proven identical at engines 52, 51 and 50,
and every one of the seven known failures verified on the published build this round rather than taken on trust.
Round 153 (engine 53) is also built and frozen and also unmerged.

Ian merges and publishes. That is his, and it is not what this session waits on.

## Running
Nothing. Round 156 is OPEN on `round156`, engine **55** (it gates new behaviour, unlike round 155).

## Next action
Instinct item 7, piece B: the timeout as a real decision. Piece A (the clock) is committed and gated.
The two limits piece B has to clear, both measured and written into the code:
- the window is seeded with exactly the time its possessions need, so the count never changed (4 of 4 in all 16
  games of a measured season), and
- the loop can only END a finish early, never extend it.
So the clock is real and spoken but is NOT yet a decision. Piece B lets possessions EMERGE from the time (the
window may run a further possession while seconds remain) and gives the defending side timeouts to spend.
**The calibration risk is the whole risk**: with the assistant's defaults on both sides, engine 55 must reproduce
54's league totals (possessions a game, points, one-score finishes). Measure that BEFORE tuning anything.


## Done in round 156
1. Hockey's two dead calibration tools fixed, with a 15-second guard registered in the fast tier.
2. **Muse's "age-1 placeholder centre" found and fixed.** He was never a placeholder: he is a real named man with
   a real age, computed from club, role and a four-year generation. `rosterOf`'s `specRow` drew `classTag(x.c)`,
   and `x.c` is his GENERATION index 0..3. College is right by accident (there that index IS a class year, so it
   reads Fr/So/Jr/Sr); pro football's classTag is `c=>"Age "+c`, so a 29-year-old read "Age 2", and at c=1, "Age 1".
   Fixed by showing his age where a league's `classes` list is empty. Proved both ways on the screen (pro "Age 2"
   to "Age 29", college still "Jr") and by goldens: football-coach-pro moves `screens` alone, football-coach
   MATCHes untouched.
   **Pro football's fast golden needs re-recording when the round freezes.** Not done, because the build list is
   open and CLAUDE.md says freeze first.


## Round 155: three of its four items are DONE and gated
1. **Cup wording (Instinct item 8): DONE.** All three slips measured on real screens, fixed, measured again.
   Soccer's sixteen targeted tests MATCH.
2. **Ice time in a finished hockey box score: DONE.** The minutes are made in the lines pass and written onto
   drives[0]; that pass runs only when the game is first played, and a finished game keeps no drives, so nobody
   recomputed them. 96_moments now calls sportReplayFill on the replayed copy and hockey re-runs the pass, seeded
   as the season seeds it. test/hk-toi.js, five groups on three games: the column appears, 36 men, 7.8 to 24
   minutes, stable across two replays, and the per-game logs are untouched so nothing is double-credited. It
   FAILS on the published build (9 of 15), which is what makes it evidence. Hockey's ten gate tests and three
   browser tests MATCH.
3. **The empty guard: DONE.** Three tests that reported MATCH over zero work now fail instead.

**The core change was checked across all seven.** 96_moments is shared, so all seven fast goldens were run at
ENGINE_NOW=54 (the round's engine bump forced back out): six MATCH exactly and only soccer moves, by one field,
`screens`, from the cup wording. Hockey's own golden does not move, because its walk never opens a box score.

## Next action
Ian's: he merges round 153, round 154 and round 155, pushes main and publishes. None of that is mine.

Round 155's gate, for the record. No tier: the engine did not change, and CLAUDE.md's rule is that display and
wording work is gated by the targeted tests plus reading the screen. What ran:
- soccer: SIXTEEN targeted tests MATCH (ten node, five browser at two at a time, sc-motion alone)
- hockey: THIRTEEN MATCH (ten node, three browser, hk-ot alone because it counts frames)
- all seven fast goldens MATCH; soccer's two re-recorded after being proved screens-only in both walks
- the shared change (96_moments) was checked on all seven, not just hockey

## For round 156, with the evidence already gathered
1. **CORRECTED, and NOT a job. "Tackles made: nobody is credited one" was false, and I wrote it.** Measured on
   this build and on the published one, both the same:
   - Season: 13 of 13 defenders carry tackles, 528 in a pro season, best man 111 in 17 games.
   - Per game, which is what Ian actually asked about ("only six players are making tackles in a game which seems
     wrong", 12 December): pro football 9 to 11 distinct tacklers a game, mean 10.2; college 8 to 11, mean 9.7.
     It is not six, and it is not six on the PUBLISHED build either, so this was fixed before release.
   The newer note, Muse's "pro football fields four tackles, an age-1 placeholder centre and NO tight ends", uses
   "tackles" to mean the OFFENSIVE LINE position, not tackles made. I conflated the two and carried a false item
   for two rounds.
2. **MEASURED THIS MORNING, and it narrows Muse's report to one testable cause.** `fbXIFlat` returns
   `{fm,men,off,def}` and says "11 on offence, 11 on defence". Both football games draw 22 men. The offence is
   QB 1, RB 1, WR 3, OL 4, TE 1, C 1, and their slots are `[0,1,2,12,3,4,14,24,34,13,null]`.
   - **Ten of the eleven are roster men. The centre has slot `null`.** Round 151 added him deliberately
     (`src/football/11_deep.js:147`, `FB_OFF51`): he is not on the roster grid, he rides as a `spec`, and the
     screen draws him beside the others.
   - **On a NEW career he is a real man, not a placeholder**: pro "Tanner Downs", position C, age 29, contract 2;
     college "Makai Kristensen", age 23. So **Muse's "age-1 placeholder centre" does not reproduce on a new
     career**, and that is the finding. It points at an OLD career whose specialists store predates round 151 and
     so carries no centre, with something then defaulting his age. Muse holds old careers. **That is the next
     measurement**, and it is the engine seam, not the drawing.
   - "Fields four tackles" is the `OL` label appearing four times: the four men at the single OT spot, slots 4, 14,
     24 and 34. That part of the report is exactly right.

3. **The headline build, and the constraint that shapes it: football's offensive line has no shape.** `POS` is ten types
   four deep: QB, RB, WR, WR2, OT, EDGE, DT, LB, CB, S. There is no centre, no guard and no tight end anywhere in
   the game, and the whole offensive line is the single "OT" type, which is why a line-up screen shows four men
   from that slot ("four tackles"). Round 151 already faced this and chose honestly (`src/football/11_deep.js`):
   the DEFENCE reaches a true eleven with nobody invented (2 EDGE, 2 DT, 3 LB, 2 CB, 2 S, the 4-2-5 the clip
   draws), the OFFENCE fields NINE real men, and round 151's note says plainly that the last two "are the
   roster-shape change (a new engine), not a display one. Saying nine honestly beats padding it with men who do
   not exist."
   **The mechanism, from hockey's precedent, measured rather than recalled.** Engine 28 (`src/hockey/11_deep.js`)
   took hockey from 12 men to 24 WITHOUT disturbing a single old slot, because a roster is "slot i + k x POS.length
   is the (k+1)th man at spot i": it grew the DEPTH k and left the stride POS.length alone, gated on
   `ENGINE_V>=28 && R.length>=4*POS.length`, with `hkDeepNext()` deciding what a new or summered roster gets, and a
   per-spot cap `HK28_CAP`.
   **Football's fifth lineman is the same shape of change, and the new-position route is not.** Adding C, G and TE
   as new POS types changes POS.length, which IS the stride, so every existing football save's slots would be
   reinterpreted: slot 7 would stop meaning what it means. Measured reach of that contract: **305 references to
   `POS.length` across src/, 237 to `BK(`, 15 to `slice(0,POS`, in every sport and in 13 core files.** It is a
   shared core contract, not football's own, which is why this is a round of its own.
   So the cheap, save-safe route to a true eleven is hockey's: a per-spot cap that makes the OL spot FIVE deep
   (slot 4 + k x 10 for k=0..4, i.e. a man appended past the current 40), gated the way `hkDeep` is gated, with no
   stride change and no new type. Not built, and not started an hour before Ian wakes: it needs its own round, and
   the reader count above says why.

3. **DONE. test/hk-engine.js and test/hk-decisions.js were dead; both now run, and a guard stops it recurring.**
   Each builds a sandbox from hockey's engine file alone, and that file came to need R_SLOPE (hockey/10_players.js)
   and planAmpV (core/93_attrs.js). The prelude now lifts the real definitions out of the real files by pattern and
   THROWS at startup if one cannot be found. `test/hk-tools-run.js`, about 15 seconds, is registered in the fast
   tier and proved both ways (exit 1 on the crashing version from HEAD, exit 0 on the fixed one).
   Hockey's figures, first read in an unknown number of rounds: goals/team 3.03, shots 29.4, save% .897, PP 20.9%,
   OT 23.5%, shootouts 8.0%, home edge 56.9%. The underdog's best plan is to clog it up, by 1.5 points.
   READ THESE AS A SMOKE TEST, NOT A CALIBRATION. I ran 2000 games where the tool's own default is 20000, and the
   targets in brackets beside them are the tool's inline labels, not ARCHITECTURE.md's. The home figure is also a
   function of the tool's own HFA=30 default, so "56.9 against 54" says nothing about what the GAME does. I first
   wrote that up as "the one figure out", which is the same four-careers mistake I made twice earlier tonight: a
   small sample read as a finding. Anyone calibrating hockey should run it at the default and compare against
   ARCHITECTURE.md.
   A sweep of EIGHT calibration tools found no further dead ones. Eight, not all of them: the list I picked from
   was cut off by a `head -12`, which is the very trap CLAUDE.md records, so "no other dead tools" is not a claim
   I can make. Two looked broken and were my own
   fault: I passed `300` to all of them, and `board-hold.js` reads argv[2] as the BUILD DIRECTORY, so it went
   looking for `./300/`. That is the same argument trap that cost real time earlier in the night.
   `sc-engine.js` runs. Its printed line reads "home 37.9% (PL ~45%)" and "goals/game 2.68 (PL ~2.8-2.9)", but
   those brackets are the TOOL'S OWN stale labels: we have held soccer to 2.67 goals all night and it reports 2.68,
   so the label disagrees with the target we actually use. Do not treat 45% as a target without checking
   ARCHITECTURE.md, and measure real seasons with tools/measure/sc-* rather than the sandbox.


5. **Instinct's items 7, 9 and 10**: pro football's last two minutes as a real decision, assistant coherence,
   rematches asking new questions. None has been started.
6. **Soccer's late-career spread**: settled as added time's doing and inside the band, but a third change pushing
   the same way would start to matter. Worth a look before the next simulation change to soccer.

## Found in passing, not fixed
`test/hk-engine.js` and `test/hk-decisions.js` both crash outright, on this build and on the published one
(`planAmpV is not defined`, `R_SLOPE is not defined`). Neither is registered in the tier, so neither is a gate:
they are hand-run calibration tools that have bit-rotted. `test/sc-engine.js` is likewise unregistered, though it
still runs.


## Round 155 so far: Instinct's three cup slips, measured and fixed
All three reproduced on real screens first, fixed, and measured again after. The gate so far:
- Soccer's ten node tests: ALL MATCH. sc-engine reports goals a game 2.68 against the 2.67 target.
- Both goldens at ENGINE_NOW=54 (the same build, the engine bump forced back out): `screens` ONLY, in the fast
  walk and in the full one across both clubs and every season. Nothing else moves, so the change is display only.
- At engine 55 `universe` also moves, in both walks. That is the engine number itself, not the cup fix, which is
  exactly what forcing 54 on the same build was for.

**The goldens are NOT re-recorded and must not be yet.** Round 155's build list is still open (ice time, the
empty guard, the drift), and recording while it is open is the round 151 mistake CLAUDE.md records: it cost three
re-records in one night. Freeze the round first, then record, then gate. They will read MISMATCH until then and
that is correct.


## Next action: round 155, branch `round155`, engine 55 (already cut and bumped)
In order, each a real build rather than a note:

1. **Knockout vocabulary (Instinct item 8).** A Carabao tie labelled "FA CUP", a cup win sending you "into the
   fourth qualifying round", a Championship club shown a Champions League panel. Soccer only, so the gate is
   soccer's targeted tests and its two goldens, NOT a tier. Dropped from 154 only because wording moves the
   screens hash and 154's gate had already closed.
2. **Ice time in a finished game's box score (hockey).** Measured in round 154: replayGame(game, weekIndex)
   returns the drives; what is missing is the minutes on them, because the lines pass that computes them never
   runs on the replay path. No save change, no stride change, no storage cost.
3. **An empty guard in the tests.** Given a filter matching nothing, polish, boxscores, hl-hurt and game-page
   report MATCH over zero checks (boxscores prints "0 checks" and then MATCH). That is item 23 of the soft list
   turned on the tests themselves, and it is what let an hour of wrong conclusions look like a result in round
   154.
4. **Soccer's win-spread drift**, the one open question from 154. Published to engine 53 is -0.05 and -0.09, 53 to
   54 a further -0.02 and -0.03, so most of it belongs to round 153's weather. Worth understanding before another
   round pushes the same way.

## The one thing genuinely waiting on Ian
A taste call, not a blocker: at the heaviest snow American football's end zones now go as pale as the field
(docs/KNOWN-SOFT-2026-12-14.md item 22). Round 155 proceeds either way.
