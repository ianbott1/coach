# Resume

## Where things stand, 15 December 2026, midday

**Rounds 153 to 156 are released and live.** Ian merged and pushed; `origin/main` carries the release commit and
the root pages serve the new stamps (pro football `25c6ca2`, college `bef543f`).

## Running

Nothing.

## Corrected: round 161 was WRONG and is reverted (15 December, 16:20)

**I told Ian a real bug: that a sacked coach was shown next year's recruits instead of being told. It does not
hold up, and the product change is reverted (`src/core/92_signing.js` is byte-identical to main again).**

The error: my walk played seasons with `SEA.advance()`. `doAdvance()` is what a player presses, and `doAdvance`
is what closes signing day (the comments at `99_app.js:1440` and `:4646` say so). Measured both ways on Duke,
seed 1:
- `SEA.advance()` (my walk): sacked after 2027, and `S.sign` is `kind=class, at=0, done=false, men=15`, the
  recruiting class left open because nothing ever pressed through it. THAT is what covered the pane.
- `doAdvance()` (a real walk): `S.sign` is `kind=senior, done=true` at every offseason, closed before the
  offseason opens; and Duke is never sacked at all across 2-10, 5-7, 5-7, 9-4.

So the screen I reported came from a state a player cannot reach. Also wrong in what I wrote: `newDynasty`'s
second argument is the SEED, not stars (`newDynasty(team,seed,coachName,roster)`, `99_app.js:1145`), so "Duke at
1 star" was meaningless.

NOT established either way: whether signing day covers the sacking for a real player. I never observed a genuine
firing on a `doAdvance` walk, because Duke seed 1 is not sacked on one. That combination is untested.

What this makes the ORIGINAL check: another artifact test, the fifth of the day. `college football: a milestone
under "has fired you"` fails because its own walk uses `SEA.advance()` and leaves signing day open over the pane
it asserts on, so `/fired you/` is false. The check has never reached its case. My replacement walked the same
shortcut and so measured the same artifact; it PASSED only because my guard suppressed signing day in that
artificial state, which is a test passing for the wrong reason. Both are removed.

To settle it properly: find a club and seed that IS sacked on a `doAdvance` walk, then read the pane. A real walk
plays every game live, so this is minutes per season, not seconds.

## Round 162: what Ian approved ALREADY EXISTS. The build needs restating before any code.

**Correction, the third today.** I said the shown chance ignores tonight's starter and Ian approved a build on
that. It does not ignore him. `sportTonightEdge` (`src/baseball/50_game.js:801`) has carried today's starter since
**round 109, engine 23**, scaled by `BS23_SPQ=853`, and its own comment records the fit: "a starter's q is worth
853 Elo a unit, so ten rating points over his rotation's mean about 43 Elo, 4 points of chance". `gameEdge`
(`99_app.js:2385`) calls it for both clubs. That is why gameEdge moved per night, which I had already measured and
should have read as the answer rather than as a warning about double counting.

What IS missing, decomposed at turn 4 against Seattle, N=1500 a cell (error ~1.3):

    opponent      gap  shown | engine: full  bare  +starter  +lineup  +pen/catcher
    Colorado      206   54.0          40.7  54.1      45.6     53.3          58.1
    LA Dodgers    -41   45.0          39.3  49.7      45.4     49.1          48.7

- The starter is worth about 43 Elo, roughly 4 points, and the shown chance has it.
- Tonight's FULL context is worth up to 13.3 points, so most of the gap is the rest of it: the lineup card, the
  bullpen and the catcher, none of which the shown chance carries.
- **The parts are NOT additive.** Starter alone 45.6, lineup alone 53.3, bullpen and catcher alone 58.1, yet all
  together 40.7, below every one of them. So a term per component, fitted separately, will not compose.

Checked and cleared, because it would have invalidated the baseline: baseball's `gameCtx(h,a,year,step)` takes four
parameters and falls back to the global `SEA`, so the fifth argument the real game passes (`80_season.js:265`,
`99_app.js:160`) is ignored for baseball and the context I measured IS the one the real game plays.

**The decision this needs, and it is Ian's, not mine:** a linear term cannot close a non-additive 13 points, so the
honest options are (a) fit a single combined "tonight" term against full-context win rates over many clubs and
turns, accepting it will be approximate, or (b) have the shown chance come from a short simulation with tonight's
real context, which is exact but costs time in a render path. (a) is a day's calibration; (b) is an architectural
change to the one number the design lets show the engine's figure.

Nothing is built. `round162` carries only measurements and notes, and `src/` on it is identical to `round160`.

## Measured today, each figure from a run

`regressions`: **12 of 11350** -> **9** (two stale checks) -> **6 of 11352** (round 160, draft night) -> **5**
(soccer's reads card). Each step compared by name: nothing new introduced at any of them.

Round 160 (pushed): draft night said "N picks still to come before you are up" with your class complete. Fixed;
confirm-taps MATCH 195 in a browser, normal flow and all three goldens untouched.

Round 161 (pushed, UNMERGED): **a real bug, found only by driving a real firing.** Duke at 1 star, sacked after a
5-7 2027, saw "Signing day 2027 Duke. The first fax is through." and was NEVER told they were sacked. Signing day
is an early return in the render chain and covered the sacking; `signingOn()` had no guard for a coach out of a
job, where draft night (`dnOn`) has had one all along. Same condition now. After: the sacking screen shows,
signing day gone. All seven fast goldens MATCH, moved 0, hashes identical to the published build.
Left alone deliberately: whether the old club's class should show after you take a new job.
Still unproven: the milestone half, since Duke at 5-7 may have no milestone to show.

Also fixed: soccer's reads card summed BOTH matches of a cup week against the one match the card draws, and the
college football sacking check set its flag after the fact and had never reached its own case. It now drives a
real firing and requires it.

## Next action

Four left, all pre-existing, in known-soft 39. Ian's order (15 December): the two win-chance ones together next,
since they are the same family and may share a cause, then the healthy-backup promotion, leaving sim-ahead last.
- `baseball-coach-pro: the chance shown against the engine, mean 5.1 points, worst Cincinnati 31 points` and
  `basketball-coach-pro: a backup 24 worse moved the chance shown 0.261 -> 0.161, the engine's to 0.159`. Live win
  probability is the ONE place the design allows showing the engine's own number, so a drift between the two is
  worth getting right. Measure what each side computes before theorising.
- `college basketball: promoting the healthy backup cost strength (1703 to 1675)`: most likely of the four to be a
  real engine bug rather than a display one.
- `soccer: sim-ahead stops start ticked`: deadline arrives pre-ticked where all five should start clear.

**Not released:** rounds 159, 160 and 161 are source only. Nothing has changed for players since this morning;
testers are still on the round 156 build. Worth one release for the batch rather than paying the gate three times.

## Standing

The "06:15 fallback" was my own invention, Ian rebuked it, it is deleted, and it must never come back.
Ian merges and pushes. `round158` carries both pieces above and is waiting on him.
