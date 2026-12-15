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

## Building: the shown win chance carries tonight's starter (branch `round162`, engine 56)

Ian approved this build on 15 December. It was blocked first on a fair challenge: my four-club table was all
opening night, so a club-constant cause (lineup, bullpen, catcher) fitted it as well as the starter did. Settled
by measuring one club over five consecutive rotation turns, N=1200 a cell (`tools/_wpturn.js`):

    turn  opponent      gap   shown   engine   diff   starter (home)
    0     Colorado      212    54.6     49.3   +5.3   Deshaun Frost
    1     Colorado      212    58.2     54.3   +3.9   Kyler Reilly
    2     Colorado      217    59.0     62.8   -3.7   Quinn Esposito
    3     Colorado      202    58.4     51.1   +7.3   Raul Hernandez
    4     Colorado      206    54.0     40.8  +13.3   Ezra Hendricks
                                      swing 17.0 points, sampling error about 1.4

The starter changes every turn and the gap swings with it, so the cause is tonight's context and NOT a
club-constant term. The signature is plain: across these five turns the engine's real win rate moves from 40.8%
to 62.8% while the number shown to the player stays between 54 and 59. Who is pitching tonight is the biggest
single factor in a baseball game and the shown chance is nearly blind to it.

Also measured, both needed before touching a render path: `gameCtx` is pure on repeat (same seed, same starter),
and `gameEdge` ALREADY moves per night (Colorado 75.6, 136.2, 149.4, 138.5, 66.2 at a near-constant gap), so
whatever it carries must be understood before a starter term is added or the two will double count.

Plan, in order, none of it started: find what `gameEdge`'s per-night movement already is; pass the clubs into
`sportWpEdge`, which cannot currently see them; add the starter term gated on engine 56 so no live career moves;
refit `BS26_WP` (0.72, fitted with the starter unmodelled) alongside it; accept only on per-club signed means near
zero against today's +5.5, +2.0, -4.1, -2.1, holding several turns in, plus `test/realism.js mlb`; and prove all
seven byte-identical at engine 55 against today's hashes.

Scope limit to decide, not yet decided: "tonight" exists only for a fixture at the current step, so a preview of a
game weeks out cannot know its starter. The eleven `winProb` call sites need classifying by which game each is
about before the term is wired in.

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
