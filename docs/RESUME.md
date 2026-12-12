# RESUME

## Overnight plan, 11 to 12 December 2026. Ian is asleep and up at 08:00.
He asked for something more ambitious than a batch of fixes, and to work continuously without stopping.
Engine 49 is the mechanism: a season in progress plays on its own engine and a career adopts 49 at its next
summer, so new behaviour ships without touching a single released career.

**The headline: the career answers back.** Round 149 wrote three ledgers and reads none of them. The promise
receipt records kept, broke and gone; `S.h2h` records every club you have played; `sagaOf()` holds the career's
story book. All of it is written and never spoken. That is the same "no reader" fault that made the promise
invisible in the first place, and tonight it becomes the feature.

1. **The rivalry engine.** The nemesis stops being a line and becomes a state the game acts on: a rivalry that
   builds across seasons out of the banked ledger, the room caring more before those games, finally beating the
   club that owns you written into the career book as an event, and the opposing coach followed across his clubs.
2. **Your word is your reputation.** The promise receipts aggregate. The room cites a promise you broke the next
   time you make one; a kept promise buys loyalty; re-signings answer to your record. Every effect runs through
   the existing morale and trust channels on the user's own club, so no league-wide calibration target can move.
3. **The press room**, if the clock allows: questions drawn from those same ledgers. First to be dropped.

## Clock, back from 08:00. Drop scope, never the freeze.
- 22:30 to 01:30 build 1, the rivalry engine, gated on engine 49.
- 01:30 to 04:00 build 2, reputation.
- 04:00 to 04:45 build 3 (press room) only if build 2 is measured and committed. Otherwise skip it.
- **04:45 FREEZE.** No source changes after this. Build the site, parse-check, re-record the goldens ONCE for the
  whole night, and run the engine-48 proof that old careers are untouched.
- 05:00 to 07:10 the fast tier, alone, nothing beside it, nothing written to dist/.
- 07:10 to 07:45 release steps, ARCHITECTURE entry, this file.
- 08:00 one merge waiting for Ian, and a plain status.

## Stated defaults, so nothing waits on an answer
- The staff question he did not answer: **real effects first**, not hire and fire. Coordinators that change what
  happens are worth more than a hiring screen, and the hiring can follow in round 150.
- If engine 49 is outside the calibration targets in ARCHITECTURE.md at the freeze, tier the tag
  `r149-gate-2153` instead and say so. Never ship a sim change that misses calibration.
- Never push to main, never publish, never merge. Those are Ian's, at 08:00.

## Running
Nothing.

## Builds 1 to 3 are DONE, measured and committed, by 22:52
All three gated on engine 49, all three with a counted test that is silent under `ENGINE_NOW=48`.
1. **The rivalry answers back** (`55f2d6fb`). The fixture card says a club owns you instead of reciting a record;
   the result card marks the night a streak ends, in the banner slot the title nights use. `test/rivalry.js`.
2. **Your word is your reputation** (`20758617`). The same promise is worth +6 with no record, +3 from a coach who
   broke one (and no trust at all), +8 from one who kept one. `test/reputation.js`, identical in two leagues.
3. **The press asks about the rivalry you earned** (`b5fb5bd4`). It only ever chased the league's scripted derbies;
   now a club that keeps beating you is a question, naming the number. 26 cases measured.

## Done tonight
- **Round 149 thread one, the promise**: a receipt the career keeps, following the man when his roster slot moves,
  said on his contract row, named on the plan card when the plan breaks it, settled kept or broken by the summer.
  `test/promise.js`, eight counted groups, every one 0 on the published build.
- **Round 149 thread two, the nemesis and a real bug**: `h2hBank` was reached only from the hot-seat branch, so a
  solo career banked no club record. The head-to-head line draws 52 of 52 times inside a season on both builds, so
  it was never missing mid-season: it went blank at the first meeting of the next one, every summer, for every solo
  career. That is Bich's Cleveland. `nemTop` names one club on a floor of three defeats; `nemFact` gives the
  aggregate and counts only the meetings it can account for.
- **The gate, closed and measured, not assumed.**
  - RAW screens dumps of all five moved leagues against the published root build: the only markup change is ONE
    line, the club record appearing where the old build drew nothing, carrying the earlier season's year.
  - All seven FULL goldens MISMATCH in `screens` only, no result field, across multi-season walks.
  - `test/h2h-bank.js`, the count a hash cannot do: pro football 17, 34, 51 and college football 13, 26, 39,
    exact, aggregate agreeing. Every figure is 0 on the published build.
  - The five moved fast goldens re-recorded and committed. The seven full ones deliberately NOT re-recorded yet:
    tonight moves them again, so they are re-recorded once at the freeze.
- Fallback tag `r149-gate-2153`.

## Two mistakes of mine tonight, recorded so they are not repeated
- I ran on `main` for about half an hour after Ian's merge without checking the branch, which is the trap
  CLAUDE.md records from round 142. Every measurement held because they all read `dist/site`, but the re-recorded
  goldens landed on main's tree and had to be moved. **Check the branch after anyone merges.**
- I told Ian the full goldens would prove the banking accumulates. They cannot: a hash cannot tell 2-2 from 4-4.
  The count test exists because of that correction.

## Next action
1. Build 1, the rivalry engine, on engine 49. Gate: new counted groups that fail under `ENGINE_NOW=48`.
2. Build 2, reputation, same shape.
3. The freeze at 04:45, in the order given above.
