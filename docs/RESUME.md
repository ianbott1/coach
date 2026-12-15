# Resume

## Where things stand, 15 December 2026, midday

**Rounds 153 to 156 are released and live.** Ian merged and pushed; `origin/main` carries the release commit and
the root pages serve the new stamps (pro football `25c6ca2`, college `bef543f`).

## Running

`test/regressions.js` on the fixed build (started 16:53, log reg7.log), to confirm 4 -> 3.

## Next: round 109's experiment, harness written and NOT yet run (Ian approved 15 December)

`tools/_elo109.js`. Equal clubs, vary ONE piece of tonight's context, read its Elo worth from the win rate.
Deliberately includes the STARTER as a control: the harness has to reproduce round 109's 853 Elo a unit before any
new number it prints is worth anything.

Two design faults found and one fixed while writing it:
- At level 0 the sides were not equal (win 0.5675, an 80 Elo offset under every number) because home and away
  differ in lineup, catcher and ratings. Fixed by copying the home side's whole context onto the away side, which
  took the baseline to 0.5227 at N=1500. That is still 1.8 standard errors off 0.5, so it is either noise or a
  residual asymmetry (the context's `tm` array still names the real away club). A constant offset does not bias a
  SLOPE, which is what is being read, but level 0 gets re-checked at full N before the numbers are used.
- N=400 and N=1500 are not measurements: the slope read 1673 then 1223. Only the 20,000-game run counts.

Held deliberately: nothing heavy runs beside the regressions run, so the experiment starts when reg7 reports.

**An interpretive risk to state before the numbers arrive:** round 109 measured 853 on engine 23 and we are on 55,
so a mismatch would not by itself mean the harness is wrong. If the control comes back far from 853 I will say I
cannot tell which of the two it indicts, rather than pick whichever reading suits the build.

## Done 15 December, late: pro basketball's shown chance was the SIXTH artifact test

`basketball-coach-pro.html: a backup 24 worse moved the chance shown 0.261 -> 0.161, the engine's to 0.159`.
The game is right; the check's hand-built `eng()` was missing a step.

Reproduced exactly once the check's real setup was used, which took two corrections of my own: Detroit (not Orlando)
and seed **11** (not 5, which I assumed twice). With those, backup 24 worse, shown 0.2615 then 0.1605, matching the
reported 0.261 and 0.161.

    stage         real gameEdge   past 200   shown    P(edge)   P(wpSoft(edge))
    before swap        -126.3       no       0.2615   0.2615       0.2615
    after swap         -202.3      YES       0.1605   0.1592       0.1605

`winProb` applies the league's own softening (`wpSoft`, core): pro basketball halves a gap past 200
(`softWp:[200,0.5]`) so its top chances do not overstate, which round 39 measured. The check's replica omitted it.
The gap crosses 200 only AFTER the swap, which is exactly why the first assertion passed and the second failed, and
why this looked like a product fault. The shown number is `P(wpSoft(edge))` to five decimals, zero error, both
before and after.

Fixed by giving the replica the same softening. This is a test fix, not a product change: `src/` on `round162` is
still identical to `round160`.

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
