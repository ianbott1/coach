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

`test/fb-full.js` against the PUBLISHED build and against HEAD, two at a time (background id `blt0xehtn`). This is
triage, not a gate: fb-full MISMATCHed on this build and the question is whether it is mine. Do not start a second
copy.

**The failure:** `FAIL football-coach.html (Clemson): 24 of 24 drives kept their plays, plays off the engine's spot
0, score went down 0, final [20,0]; 0 calls shown with the drive up to them`. Pro football passes the same check
with 1 call shown. So COLLEGE football drew no call card at all. `decisionPoint` is shared by both footballs and
round 156 edited it (the `_C` clock chain), so this has to be attributed before anything else is done.

If it fails the same way on the published build, it is a known-soft item and not this round's. If it passes there
and fails here, round 156 broke college football's call cards and that blocks the round.

## Verified this morning, rather than rebuilt

Two of Instinct's top items turned out to be ALREADY BUILT in rounds that are still unmerged. Both were checked by
running them on this build, not by reading the code:

- **#5, the spoiler.** `test/live-spoiler.js`: 20 runs, 18,067 frames, 18,067 with the scoreboard read off the
  screen, **0 spoilers**; soccer specifically 705 and 1,400 frames, 0 each. MATCH. Round 154 fixed it and
  `99_app.js:203` carries Instinct's exact words. **The gap I am NOT claiming**: that harness compares the stats
  PANEL against the board, not the board against the NARRATION, which is the precise thing his #5 describes. It
  cannot be measured outside a browser, because at rapid speed no hold is ever set and the case disappears.
- **#1, both footballs' real overtime.** `tools/measure/fb-overtime.js`, which is round 154's own acceptance test:
  178 overtimes in 4,000 games and **0 of them ended on one possession**, against the 124 of 190 he reported.
  Possessions per overtime game {2:127, 4:41, 6:4, 8:4, 10:1, 16:1}, so both sides always get the ball. It is a
  measurement tool, not a pass/fail test (exit 0, no verdict line), so the numbers are the evidence.

## Next action

**Nothing more should go into round 156, and that is a decision, not idling.** The engine is frozen, the seven
goldens were recorded after the freeze, and the tier has not run. Starting another engine change now would force a
third re-record, which is exactly what round 151 was rebuked for ("we run these tier tests and shortly after we
have to run them again"). CLAUDE.md's rule: freeze, then record, then gate, once.

So the gate is the next action and it waits on Ian.

## Waiting on Ian

1. **The fast tier.** Two launches were refused by the permission classifier at 07:56. It cannot run without his
   approval. Do not try a third launch form.
2. **Browsers.** The heartbeat says two; CLAUDE.md records his 14 December decision of four, with the measurement
   that browsers are the binding constraint (10,428 of 24,654 test-seconds).
3. **Four rounds are built, frozen, pushed and unmerged: 153, 154, 155, 156.** This is now the main thing in the
   way. The top of the tester feedback is sitting in them: Instinct's #1 (overtime), #5 (the spoiler), #7 (the
   clock) and part of #3 are all built and none of it is live. More building adds to a queue that is already four
   rounds deep.
