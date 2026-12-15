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

**The ledger's part one landed at 08:16** (commit 9938a35c): pro football's drives carry the clock the game
RECORDED and the rewatch reads it, instead of `fbClock(q,idx,total)` interpolating from a drive's position. Every
drive carries it, the durations sum to the hour, the clock never runs backwards, and a game reads Q1 11:01 down to
Q4 0:00. `test/fb-ledger.js`, four counted groups, in the fast tier, exit 1 on the published build AND on HEAD with
the clock but no record. Engine 54 byte-identical to a build of HEAD.

**The open fault, and it ships in round 156 as things stand: the timeout card is a BEST BUTTON.** Paired by seed
over 177 cards, "run" finished better in 4, "stop" in 36, identical in 137, and behind by a score "run" was better
in 0 of 87.

The cause, now that the ledger is in: `st.total+FB55_EXTRA` with EXTRA=1 lets the finish run only ONE possession
past the old count, so the drive a stopped clock buys can never be answered. Stopping is therefore free.

1. Let the CLOCK bind rather than the cap: `FB55_EXTRA=2`, keeping the 90-second floor. Then the seconds a stop
   saves can also hand the opponent a reply, which is the cost the card's text already promises.
   The two bars, both measured, both required:
   - paired by seed, "run" wins a real share including when behind by a score;
   - scoring stays near engine 54's baseline of 44.7 points a game, 43.0% one-score, 0.3% overtime. EXTRA=2 was
     measured at 45.8 BEFORE the 90-second floor existed, so this needs re-measuring, not assuming.
   An earlier attempt at this (the offence spending its own timeouts automatically) was reverted: it cut the card
   from 177 firings in 900 seeds to 6, because the auto-spend ate the player's timeouts before the decision existed.
2. If neither bar can be met this morning, CUT THE CARD from round 156 and keep the clock. Shipping a best button
   breaks Ian's design rule; shipping the clock alone breaks nothing.
3. Then: quarters emerging from the recorded clock, Instinct #5 (the spoiler), Instinct #1 (both footballs' real
   overtime, 110 of 177 college and 124 of 190 pro OT games ending on one possession).
4. Re-record pro football's two goldens, then the tier.

## Waiting on Ian

- **The fast tier.** Two launches refused by the permission classifier at 07:56. It cannot run without his
  approval. Do not try a third launch form.
- **Browsers.** The heartbeat says two; CLAUDE.md records his 14 December decision of four. Asked, not assumed.
- Rounds 153, 154, 155 and 156 are built, frozen and pushed, and all four are unmerged.
