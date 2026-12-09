# RESUME

## Running
`DIST=. node tools/measure/deadline-stop.js` on the published build, for the SEASON control hashes of the three
leagues added last (nba, epl, mlb). The new build reads f97a265b52954824 (nba), a4a9a7296cc4ce65 (epl),
27e84103b4890fc3 (mlb); the published build must read the same three or the no-engine-gate claim is false for
that league. nfl (f7fb7c4510b0764d) and nhl (72d8f7e4e4cedbae) already match on both builds.

## Round 144, in progress: the trade deadline as a day you are handed

Branch `round144`, cut from `round143` at e61fdbc. `round143` was put back to e61fdbc after I committed 96d9b89
onto it by mistake; nothing was pushed wrongly.

### Done and measured
- **The sim stops on the last day the window is open**, in the five leagues that have one. `tools/measure/
  deadline-stop.js`: 5 of 5 stop once, on their own last open day, market open, season still completes; both
  colleges 0; published build 0 of 5. The day is found from `tdLastOpen()`, which already existed (I wrote a
  duplicate of it first and removed it), not from `tdState().open`, which also shuts on a cup week and once you
  have used your three deals.
- **It is the fifth sim-sheet switch, and the only one that starts on.** The first cut was unconditional and
  `test/sim-ahead.js` failed it 5 of 33: with every stop off, simming must reach the end (Ian's rule, "sim ahead
  should just sim"). Now MATCH 33 of 33. Measured per league: untouched save has the row ticked, unticked never
  stops and still reaches the end, sheet draws 5 rows in the pros and 4 in both colleges.
  **Ian's to overturn:** starting ON reverses the recorded "they start off too" for this one switch. A switch that
  starts off is a feature no tester would meet.
- **Flow, not dice.** A full season simmed through `simRun` with every stop taken gives identical club records on
  both builds, in all five leagues (nfl and nhl confirmed; the other three are the job above). No engine gate.
- **The day was already furnished, and only soccer was not.** `tdReminder()`, `tdIncoming()`/`tdOfferCard()` and
  `cpuTradesHTML()` already existed; the gap was the stop. Soccer alone drew no card, excluded by its own
  `T.window`, so the one day its window was shutting it had nothing to say. Fixed, in its own words (transfers,
  matches). Pro basketball still draws no shared card and should not: it sets `trade.on` and has its own front
  office screens.
- **A published fault, found on the way and fixed.** Soccer's state line read "The January window: open until
  Feb 2", a real-world date the game never reaches: the window closes as soon as the month leaves `T.window`, the
  last league step inside January is Jan 26, and the next is Feb 1, already shut. It promised six days that do not
  exist. Both that line and the card now name the last step you can really deal on, from `tdLastOpen()`.

### Measured and NOT covered by the goldens
All seven fast goldens MATCH untouched, and that proves less than it looks: the golden walk draws no trade surface
at all. A `SCREENS=` dump of pro football's fast walk is 66KB with 34 hits of ordinary screen text and **zero**
occurrences of "trade" or "deadline". So the goldens cannot see this change either way, no re-record is needed,
and the only cover is `tools/measure/deadline-stop.js`, `tools/measure/deadline-day.js` and `test/sim-ahead.js`.

### Pre-existing failures, identical on the published build (not mine)
- `test/polish.js` ncaab: "no one with 10+ games is without a rebound" (UMass Lowell Caleb Sakamoto, 17 games, 0).
- `test/stakes.js` soccer: "the title caught only on the last day".
- `test/recruiting.js`: MISMATCH 2 of 2 games, both builds (carried over from round 143).

### Next action
1. Read the published-build SEASON hashes for nba, epl and mlb (the job above) and compare.
2. Commit round 144's work on `round144` and push the branch.
3. The round entry in ARCHITECTURE.md.
4. Not yet run for this change: the fast tier. Six trade tests pass (`nba-fo`, `hotseat-moves`, `picks`, `lines`,
   `careers-moved`, `nba-stability`) and the five sim-sheet tests pass (`sim-ahead`, `stakes`, `polish`,
   `stalepane`, `reload-browser`, with stakes and polish failing identically on the published build).
5. Soccer's European cups, the third feature Ian asked for, is not started. It shares an `ENGINE_NOW` bump with
   any gated work, so it must not run beside one.

### Round 143, parked (branch `round143`, pushed, head e61fdbc)
Injury badge one-source-of-truth fix and market nation tags. Built, measured, golden-proved display only, NOT
gated by a tier. Unverified: the six squad tests never ran, five market "offer" sites unexercised, draft night
unmeasured, and the "45" in the `outFor` comment is weekly sightings, not 45 distinct men.
