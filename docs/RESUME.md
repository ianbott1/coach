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

Nothing.

## Next action

**The timeout card has a BEST BUTTON and that is the open fault.** Measured paired by seed over 177 cards: "run"
finished with a better margin in 4 games, "stop" in 36, identical in 137, and behind by a score "run" was better in
0 of 87. Stopping bought 106 extra drives across 177 games. My earlier "neither dominates" reading was the wrong
measurement (two pooled win rates, a three-win gap called noise) while the points in that same run said +108 for
and +10 against. The correction is in ARCHITECTURE.md.

Why it is free, in the engine rather than the wording: nothing downstream reads `toH`/`toA`, the card fires once a
game, and `st.total+FB55_EXTRA` caps the finish so the opponent never answers the drive the saved clock buys.

1. Charge the cost. A KEPT timeout buys clock on your own drive the way a spent one takes clock off theirs (the
   side with the ball spends what it has, so its drive costs less of the clock), and the clock rather than a fixed
   possession cap decides how many drives still fit, so saved seconds can hand the opponent a reply.
2. Re-measure paired by seed. The bar: "run" must win a real share, including when behind by a score. Then
   re-check against engine 54's baseline of 44.7 points a game, 43.0% one-score, 0.3% overtime, since raising the
   cap was measured at 45.8 before the 90-second floor went in.
3. Re-record pro football's two goldens only, since nothing else moves.
4. Then the tier.

## Waiting on Ian

- **The fast tier.** Two launches were refused by the permission classifier (07:56), so it cannot run without his
  approval. Do not try a third launch form.
- **Browsers.** This heartbeat says two; CLAUDE.md records his 14 December decision of four, with the measurement
  that browsers are the binding constraint. Asked, not assumed.
- Rounds 153, 154, 155 and 156 are all built, frozen and pushed, and all four are unmerged. Merging, publishing and
  releasing are his.
