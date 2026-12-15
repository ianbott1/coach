# Resume

## Where things stand, 15 December 2026, midday

**Rounds 153 to 156 are released and live.** Ian merged and pushed; `origin/main` carries the release commit and
the root pages serve the new stamps (pro football `25c6ca2`, college `bef543f`).

## Running

`test/regressions.js` on the new build (started 15:13, log reg6.log), to confirm 5 -> 4.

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
