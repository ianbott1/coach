# Resume

## Where round 156 stands

Branch `round156`, cut off `round155`, engine **55**, 33 commits, tree clean and pushed. The build list is CLOSED
and the gate is CLOSED. Nothing is in flight.

## What round 156 is

1. **The one ledger, part one** (Instinct #2, Muse #1, the only item both reviewers rank first). Pro football's
   drives carry the clock the game RECORDED and the rewatch reads it, instead of `fbClock(q,idx,total)`
   interpolating `3600*(total-idx)/total` with a jitter. Every drive carries it, the durations sum to the hour
   (3598 to 3601), the clock never runs backwards, a game reads Q1 11:01 down to Q4 0:00. One real bug found on the
   way: the pass first drew from the game's own rng and moved nine golden fields at 55, because it consumed from
   the shared stream.
2. **The finish runs on a real clock**, four possessions out, each drive spending its own duration, ending on the
   clock rather than the possession count. Centred on engine 54 in three measured passes (45.7, 45.8, then 44.8
   against the baseline's 44.7).
3. **The timeout card was built, measured and WITHDRAWN.** It was a best button: 36 paired games to 4, and behind
   by a score, 0 of 87. Three fixes measured, none worked. The structural reason is in the code: a stop saves 114
   seconds, a possession costs 150.
4. Every card quotes the clock. `fb-clock.js` caught one still counting possessions.
5. Muse's age-1 placeholder centre, and hockey's two dead calibration tools revived with a crash guard.

## The gate, closed without a tier

- **Football's own 17 tests, where all the risk is: 16 MATCH.** The 17th, `fb-full`, fails IDENTICALLY on the
  published build and on HEAD (known-soft 35: Clemson, 0 calls shown, 20-0), so it is not this round's.
  `fb-motion` was run ALONE, as this repo requires. `fb-verdicts` needs the page as an argument.
- **Old careers:** both footballs byte-identical at engine 54 against a build of HEAD.
- **Goldens, all seven sports, fast and full, recorded after the freeze.** The claim that only pro football moved is
  now MEASURED, not assumed: diffing the per-season fields across the re-record, cfb, nba, ncaab, nhl, epl and mlb
  moved `universe` ALONE in both fast and full; nfl moved champion, games, heis, history, poll, post, rec, screens
  and universe, which is the engine change.
- Pro football's FULL golden was re-recorded once more after the card was withdrawn (9338fadb6d0755c2): the
  withdrawal removes a decision that fired from season 2 on, which its FAST golden could not see. Both footballs'
  full goldens MATCH now.
- **No tier.** Ian corrected the rule today: "It's NOT my rule that's a rule you created. We should only run the
  tiers if necessary and clearly a good use of time." Five sports plus college football changed only in the engine
  number, measured above, so a tier would spend about 50 minutes at four browsers on builds that cannot have moved.

## Running

`test/statsum.js` (background id `bhkaxik1f`). Do not start a second copy. `rewatch` and `storage` are already in,
both MATCH.

## Next action

**DONE since: the rewatch clock is now verified as DISPLAYED** (commit c46e00fb). The advisor predicted a real
defect and it was there: the TIME was the record but the QUARTER was still an even split of the drive list, so the
two disagreed and `fbClockOf`'s 0..900 clamp hid it. Measured, 18 of 142 rows carried a time that did not belong to
the quarter they claimed and 23 sat pinned at exactly 0:00 or 15:00. The quarter now comes off the recorded clock:
0 rows out of range, pinned rows 23 to 5, and those five genuinely end on a boundary. `fb-ledger`'s screen group
now requires `(4-q)*900 + mm*60 + ss === d.left` to the second for every regulation row and OT above the fourth,
which an interpolation cannot pass. Both footballs byte-identical at 54 and MATCHing at 55, fast AND full.

Still open, none of it blocking the round:
1. **The live view**, where the ledger does not run (it runs at `done`): read the header clock off the markup while
   a late card is up and compare it with the card's time. Needs a browser.
2. The rest of CLAUDE.md's targeted set: live-stats, highlights, boxscores, real, each of which takes the page as
   `argv[2]`, on nfl and cfb.
3. With the card off, nothing decrements the timeouts, so every late card may say "all three timeouts". Count the
   distinct phrases; if there is only one, drop the sentence from `possLeft`. Note `fb-clock`'s finish filter keys
   on `toH`.
4. Known-soft 34's stated cause is contradicted by fb-overtime (4.5% reach overtime, 0 of 178 end level, 51 run
   past the ten-minute budget). Rewrite the reason.

## Waiting on Ian

**Rounds 153, 154, 155 and 156 are built, gated, pushed and unmerged.** The top of the tester feedback is sitting
in them: Instinct's #1 (both footballs' real overtime, verified today as 0 of 178 overtimes ending on one
possession against his 124 of 190), #5 (the spoiler, verified today as 0 spoilers in 18,067 frames), #7 (the
clock) and part of #3. None of it is live. Merging, publishing and releasing are his.
