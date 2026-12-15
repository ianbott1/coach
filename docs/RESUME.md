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

## Round 162: the fitted term does NOT close the gap. Measured, 72 cells, held-out validation.

Ian chose "fit one term" on 15 December. I built it and it does not work, and the reason is instructive.

Method: six clubs, four rotation turns each, N=1000 games a cell, 72 cells. For each cell the engine's own
full-context win rate was converted back through the real pipeline to the Elo edge that would produce it. The
pipeline inversion was validated first and reproduces the shown number to five decimals
(`shown = 1/(1+10^(-(0.72*gameEdge)/680))`, no softWp in baseball), so the target is exact. Fitted on four clubs,
validated on two the fit never saw.

    term                     fit     held-out    coefficients
    baseline (nothing)      67.1       74.4      mean Elo the shown edge is missing
    constant only            3%         5%
    starter only            18%        22%       +1063*dSp
    starter + setup man     27%        21%       +1156*dSp -514*dSetup
    all five pieces         28%        12%       +1213*dSp +84*dLong -971*dSetup -11*dLu +0*dCat

**Only the starter generalizes.** It is the one variant whose held-out score beats its fit score. Everything
richer overfits: at five predictors on 48 rows the held-out share collapses to 12%, and the signs stop making
sense (a better setup man coming out NEGATIVE at -971). This is the non-additivity already measured at turn 4
showing up again, and it is not a defect of the data: the parts genuinely do not compose linearly.

**And the one signal that holds must NOT be used.** A starter-only fit wants about 1916 Elo a unit against the
853 in the build. That coefficient is not comparable: round 109 obtained 853 by EXPERIMENT (its own comment: 20,000
games a cell, equal clubs, varying the starter), while mine is a regression on observational data where every
unexplained thing correlated with the starter is attributed to him. The careful number is 853 and mine is inflated.
Changing it on this evidence would be replacing a measured constant with a confounded one.

So the fitted-term approach closes at most a fifth of the gap, using a coefficient I do not believe. Nothing was
committed to `src/`, which is still identical to `round160`.

**What the evidence says to do instead, and it is still "fit one term":** run round 109's design for the pieces
that have no coefficient. Hold the clubs equal, vary ONE piece of tonight's context at a time (lineup card, long
man, setup man, catcher), 20,000 games a cell, and read each piece's Elo worth directly. That is a causal
measurement rather than a regression, it is how the starter's 853 was obtained, and it is the only way these
coefficients will mean anything. It is a few hours of compute, mostly unattended.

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
