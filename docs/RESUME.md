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

Nothing.

## The whole targeted set has now run

Beyond football's own 17, the shared tests that read drives (three fields were added to every drive this round):
rewatch MATCH, storage MATCH, statsum MATCH, real MATCH on both footballs, live-stats MATCH, highlights MATCH on
both footballs. `boxscores` fails ONE of its thirteen checks and it is pre-existing (known-soft 36: the receiving
yards leader is 2533 on the published build, 2499 on HEAD and 2499 here, against a band of 1450-2000).

Three of my own harness errors, all the same family and all now recorded: `fb-verdicts` takes the PAGE as argv[2],
`boxscores` takes a filename PREFIX (a path matches nothing and it honestly reports "0 checks: nothing ran"), and
`live-stats` takes the BUILD DIRECTORY. Each first looked like a failure in the code.

Also done since: the late card no longer tells you your timeouts, because measured over 400 games the sentence had
exactly one form (352 cards, 352 saying "all three timeouts") now that nothing spends them; the timeouts stay on
the drive record. And known-soft 34's stated cause was corrected: I had claimed overtime is 0.2 to 0.3% of games,
which was the simmed finish baseline; measured directly it is 4.5%, and the real reason a tie never happens is that
since round 154 both sides always get the ball and overtime runs until somebody leads.

Both footballs: byte-identical at engine 54, and MATCHing at 55 on fast AND full goldens after every change above.

## Next action

One item left, and it needs a browser: **the live view, where the ledger does not run** (it runs at `done`). Read
the header clock off the markup while a late card is up and compare it with the card's own time. Everything proved
so far about the clock was measured after the game ended.

## Waiting on Ian

**Rounds 153, 154, 155 and 156 are built, gated, pushed and unmerged.** The top of the tester feedback is sitting
in them: Instinct's #1 (both footballs' real overtime, verified today as 0 of 178 overtimes ending on one
possession against his 124 of 190), #5 (the spoiler, verified today as 0 spoilers in 18,067 frames), #7 (the
clock) and part of #3. None of it is live. Merging, publishing and releasing are his.
