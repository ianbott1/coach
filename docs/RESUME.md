# Resume

## Where round 156 stands

Branch `round156`, cut off `round155`, engine bumped to **55**. The build list is **FROZEN**: nothing more goes in.

**Done, each measured.**
1. Hockey's two dead calibration tools (`test/hk-engine.js`, `test/hk-decisions.js`) start again, plus a crash guard
   (`test/hk-tools-run.js`) that exits 1 on HEAD's broken version and 0 on the fixed one.
2. Muse's age-1 placeholder centre: `specRow` drew a man's GENERATION index through a classTag that formats ages,
   so a 29-year-old centre read "Age 2". College was right by accident, because there that index IS a class year.
3. **Engine 55, the round's headline: pro football's finish runs on a real clock, and the timeout is a decision.**
   Four possessions out the window carries seconds, each drive spends its own duration, and the finish ENDS ON THE
   CLOCK rather than on the possession count. The card reads "2:15 left, they have the ball. You are down 10 ..."
   and never says which answer is better. Centred on 54 in three measured passes (45.7, 45.8, then 44.8 against the
   baseline's 44.7). Taking the timeouts cut the opponent's last drive from about 195 seconds to 81. Neither answer
   dominates: same 98 cards both ways over 500 games, 51.2% against 50.6%, which is inside noise.
4. `test/fb-clock.js`, five counted groups, registered in the fast tier. MATCH here; MISMATCH with every group at
   zero both on the published build and forced to engine 54, which is the gate doing its job.

**Proved, not assumed.**
- Old careers: forced to engine 54, college football MATCHes and pro moves only the single `screens` field from the
  centre fix. At 55, college moves `universe` alone, since the clock is pro-only.
- The replay contract: three finishes played with a non-default answer, each replayed twice, identical score and
  identical drives down to the seconds and the timeouts.
- Career arc at 55 (`longrun.js nfl --careers 12`): MATCH. Scoring 22.3 to 22.5 a side, so 44.8 a game, matching the
  baseline. Wins sd 3.0 inside its 2.4 to 3.9 band. Ratings flat, 66.5 to 66.7.

**What it does NOT do, measured rather than assumed.** A rewatch still shows a fabricated clock. `gameScript`
(`70_watch.js`) builds its sequence from the FINAL SCORE through `scoreParts` and never reads `g.drives`: it made 24
rows for a game the engine played in 20. So the real clock cannot reach that screen without Muse's one-ledger build.
An edit there to prefer `drive.left` was written, measured as unable to ever fire, and reverted rather than left as
dead code. The player does see the true clock where the decision is made, because the card quotes it.

## Running

The seven FULL goldens, recorded four at a time (background id `brg700s3b`, output under the session's tasks
folder). Four are in: football-coach-pro `bbddfcc485b70cdf`, football-coach `0314273790b63072`, hockey-coach-pro
`5a10a3538929ba84`, basketball-coach-pro `b5372d772d902849`. Three were still going: basketball-coach,
baseball-coach-pro, soccer-coach. **Do not start a second copy.** The seven FAST goldens are already recorded.

## Next action

1. Read the three remaining full goldens out of that run.
2. Then the fast tier, ONCE, now the engine is frozen: `WORKERS=4 BROWSERS=4 node test/run-all.js --fast`, about
   100 minutes. Nothing else runs beside it, and nothing writes to dist/ while it runs.
3. Triage its failures against the known-failure list in ARCHITECTURE.md and docs/KNOWN-SOFT-2026-12-14.md.
   Known already, and NOT round 156's doing: `tools/measure/nfl-ties.js` (known-soft 34), which fails identically
   on the published build.
4. The advisor once, on the finished round.
5. A tester note for round 156.

## Waiting on Ian

Rounds 153, 154, 155 and 156 are all built, frozen and pushed, and all four are unmerged. Merging, publishing and
releasing are his.
