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

`test/live-spoiler.js` on this build, alone (background id `b65mkejhk`, output under the session's tasks folder).
It is a frame-counting browser test, so NOTHING runs beside it. Do not start a second copy.

## Next action

**Round 156's own build list is closed and all of it is pushed.** Done and measured this morning:
- The one ledger, part one (commit 9938a35c): pro football's drives carry the clock the game RECORDED and the
  rewatch reads it, instead of `fbClock(q,idx,total)` interpolating from a drive's position with a jitter. Durations
  sum to the hour, the clock never runs backwards, a game reads Q1 11:01 down to Q4 0:00. One real bug found and
  fixed on the way: the pass first drew from the game's own rng and moved NINE golden fields at 55 (`games`, `rec`,
  `history`, `champion`), because it consumed from the shared stream.
- The timeout card is WITHDRAWN (commit 21c3cd66). It was a best button: paired by seed over 177 cards, "stop"
  better in 36, "run" in 4, and behind by a score "run" better in 0 of 87. Three fixes measured, none worked
  (the cap: no change at all; the offence spending its own: card fell to 6 firings in 900 seeds; urgency following
  the timeouts: 4 to 29). Structural reason, kept in the code: a stop saves 114 seconds, a possession costs 150, so
  stopping only ever adds YOUR last drive and cannot be answered.
- Every card now quotes the clock. `test/fb-clock.js` caught "Tied late ... Possessions left: 2 for you, 2 for
  them" in a game already on recorded seconds; the window seeded itself after the decision, so `fbClockAt` returns
  the value it is about to take.
- Both footballs: engine 54 byte-identical to a build of HEAD, and both MATCH their engine-55 goldens.

**Instinct #5, the spoiler, appears to be ROUND 154'S WORK, already in this build.** `99_app.js:203` carries his
exact words from 14 December and `liveH`/`liveA` read `live.tailShow`. So the step is to VERIFY, not rebuild:
1. Read `live-spoiler.js`'s verdict from the run above. It samples the STATS PANEL against the held score.
2. That test may not cover the HEADER, which is what Instinct's #5 is about. If it does not, measure the header
   directly: play a soccer match and check whether `scoreTop`'s score ever leads the narration.
3. Then Instinct #1, both footballs' real overtime: 110 of 177 college and 124 of 190 pro overtime games end on
   ONE possession, out of 4,000 seeded games each.

## Waiting on Ian

- **The fast tier.** Two launches refused by the permission classifier at 07:56; it cannot run without his
  approval. Do not try a third launch form.
- **Browsers.** The heartbeat says two; CLAUDE.md records his 14 December decision of four.
- Rounds 153, 154, 155 and 156 are built, frozen and pushed, and all four are unmerged.
