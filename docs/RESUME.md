# RESUME

## Where things stand
Round 154 is DONE, frozen and pushed on branch `round154` (engine 54). Fourteen goldens recorded and re-checked,
one tier run with all three of its new failures run down, old careers proven identical at engines 52, 51 and 50,
and every one of the seven known failures verified on the published build this round rather than taken on trust.
Round 153 (engine 53) is also built and frozen and also unmerged.

Ian merges and publishes. That is his, and it is not what this session waits on.

## Running
Nothing. ROUND 155 IS DONE AND FROZEN on branch `round155`, engine 54 (unchanged, deliberately).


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
- all seven FULL goldens checked, which CLAUDE.md asks for once per batch and I had skipped: six MATCH untouched
  (hockey-coach-pro 38d, football-coach a02, football-coach-pro d99, basketball-coach 4ed, basketball-coach-pro
  0d6, baseball-coach-pro 1e4, 0 seasons moved in each) and soccer's was recorded. Hockey's was the one that could
  plausibly have moved, since the round fills ice time into a finished box: its FULL walk never opens a box score
  either, so it does not. I had called the round "frozen and clean" on the fast goldens alone, which was a claim
  the evidence did not yet support
- the shared change (96_moments) was checked on all seven, not just hockey

## For round 156, with the evidence already gathered
1. **Tackles made**: nobody is credited one. Football's files, measured but not built.
2. **test/hk-engine.js and test/hk-decisions.js crash outright** on this build and the published one
   (`planAmpV is not defined`, `R_SLOPE is not defined`). Neither is in any tier, so they are hand-run
   calibration tools that have bit-rotted. `test/sc-engine.js` is likewise unregistered.
3. **Instinct's items 7, 9 and 10**: pro football's last two minutes as a real decision, assistant coherence,
   rematches asking new questions. None has been started.
4. **Soccer's late-career spread**: settled as added time's doing and inside the band, but a third change pushing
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
