# Resume

## Done
- **Round 148 is released-ready on branch `round148`.** Engine 48: every game stages its moments. Games staging
  fewer than three moments went from 8 of 68 (published 147) to 1 of 68, byes excluded, with hockey 14 and both
  footballs 15 clips median on BOTH builds, so nothing was inflated.
  - Tier on the engine-48 build: 206 tests, 5 failing, identical name for name to round 147's tier on the
    released build (longrun, polish, fb-full, boxscores, injury-games). A raw `grep -c FAIL` says 7; two of those
    are indented detail lines inside fb-full and injury-games and appear in round 147's log too.
  - `regressions` on the root build: MISMATCH 5 of 11183, exactly the published baseline. Root pages equal
    dist/site byte for byte; stamps MATCH.
  - The gate proof that counts: `ENGINE_NOW=47 DIST=dist/site node tools/measure/moments.js` returns 8 of 68, the
    published baseline. The goldens CANNOT prove this, because `hlCan()` is false in the harness, no clip is ever
    played in the walk, and a broken gate would move no hash.
  - **A bug I reported that did not exist**, corrected in ARCHITECTURE: the "double count" from callpath. In that
    same output "asked twice" equals drives minus staged in all seven (18-0, 12-8, 8-5, 9-9, 20-15, 24-16, 9-5),
    so the stretches asked twice are exactly those that returned NO clips, and an empty stretch never increments
    the counter. The 8-to-1 result was valid before the "fix". The dedupe stays as a guard but repaired nothing.
- **Ceremony cut, on Ian's push-back** ("It seems like you waste a lot of time with testing", 11 December). Of the
  40 minutes left in the release chain, about 25 could not have discovered anything and were dropped: the engine
  44 and 46 proofs (the gate is `ENGINE_V>=48`, so every engine below 48 runs identical code and 47 was already
  proved) and the 28 phone shots (only `universe` moved at engine 48, `screens` matched in all seven, and round
  148 touches zero CSS files, so no markup could differ). Kept: the root copy, the byte checks, the stamps,
  `regressions` and `confirm-taps`. The rule to apply first: ask what a check could discover before running it.

## Running
- Nothing.

## Done since (11 December, evening)
- Thread one of round 149 is complete and committed on `round149`: the contract promise is a receipt the career
  keeps, it follows the man when his slot moves, and it is said on his own contract row. Eight counted groups
  MATCH; every group is 0 on the published 148 build.
- Round 148's release commit is on `round148` where it belongs (`c240bd7`). My `git add -A` had swept the nine
  root pages onto `round149`; the commit was split and the branches rebased. The root pages were verified to be
  the clean engine-48 build (0 occurrences of round 149's code in them).
- Two stale source comments corrected, both of which ship inside every page: the engine's "always" (it is a
  floor) and the highlights header's leverage/liveChance mechanism (`hlWP`/`hlSwing` were never called and are
  deleted). Goldens unmoved, because JS comments are not markup.
- FEEDBACK's promise item marked done, naming what is still open under it.

## Round 149: THE SEASON REMEMBERS (branch: still `round148`, cut `round149` before the next commit)
Both 11 December reviews reached the same sentence from opposite directions: the engine remembers numbers, not the
season. Thread one is the contract promise, and its root cause was one grep:

    grep -rn 'promised|' src/     ->  one hit, and the hit is the write

`P.asked["promised|"+name]=1` was written in exactly one place and **read nowhere in the codebase.** It also could
not have survived a reload (`sea.ppl` is non-enumerable; a 977KB save carries no "promised|", no "asked", no
"ppl"), and it was keyed by name, which this repo's own notes warn against. So the game said "He'll remember if
the call never comes" and had nothing that could remember.

### Built (measured, not read)
- The receipt lives on `S.saga`, the career's own story book, beside the duels, captaincies, chases and the men
  who left. Measured: a value written there appears in the save text. `pplInit` already reads `u.caps` back the
  same way, which is exactly why testers found captains carry over and promises vanish.
- `prMake` / `prFor` / `prClose` / `prSummer` in `93_morale.js`, keyed by **slot**, the same identity the contract
  row uses (`R=U.roster[my]`, rows by index), with the name kept beside it so a slot that changed hands is closed
  rather than mistaken for the promised man.
- `prTag` in `94_staffplan.js` puts it on the man's own contract row, beside the staff's recommendation, and the
  plan card names any promise the plan would break. It only judges the plan where his contract is actually up.
- The summer settles every open promise (`prSummer` at `99_app.js`, by the roster after the summer's moves).

### Measured
- nfl: "You promised him. You told him the call would come in 2026. Your plan lets him go. Staff: let go, his age:
  37 next season." Same in nba, nhl, epl.
- On the PUBLISHED 148 build, same seed and the same 20 advances: no receipt, and the row does not mention it.
- The receipt survives a save and a fresh page intact (who, slot, team, year, status), which is Muse's first pass
  condition.
- No false positives: an unpromised row never claims a promise.

## Next action
1. **The nemesis** (thread two, FEEDBACK item 2), NARROWED by measurement. The record half is built and
   committed (`nemSeason`, `nemBank`, `nemOf`, `nemTop` in `93_morale.js`): one club is named as the nemesis from
   the career and the season together, measured as hockey Toronto 0-4, baseball NY Yankees 3-10, soccer
   Manchester City 0-3, none in pro football.
   **The card already carries the head-to-head record**, which corrects the triage item: facing a side that had
   beaten it twice, `nextUpHTML` drew "0-2 against them in your games, last time they won, 3-4" unprompted in
   hockey, soccer and baseball. So do NOT add a second W-L line. What is left is only Muse's actual test: ONE
   REAL MISMATCH out of the series' box scores, in words, shown against that one club and no other. Then: Muse's sharper test is the gate: the rematch carries ONE REAL MISMATCH
   from the series into what the player is shown, and every other opponent gets nothing. Before any code:
   - read what `P.duel` and `G.duels` already hold, since they may be half of it;
   - derive the record from played games, including the cup and postseason containers, and remember soccer plays
     two games on one step;
   - no fixed loss count: baseball meets a rival 13 times and college once, so define it per meetings, and make
     an empty group FAIL;
   - land it on the next-game panel a simming player sees, not only the live scout;
   - the mismatch is a fact out of those box scores, in words, never a plan hint (CLAUDE.md: the game never tells
     the player which plan is best);
   - it WILL fire in the golden walk, so `screens` moves and the RAW diff must be only the new lines;
   - display needs no engine gate; a press question changes the talk log and needs engine 49.
2. The fired assistant: looked for and NOT located as written (see FEEDBACK). Needs Ian's call on the mechanism,
   or the reviewers' own words from the PDFs, before anything is built. My search was also cut by `head` and
   mostly limited to `src/core`, so it is not a proof of absence: `grep -rn "staffOpenBy" src/` uncut and the
   league folders are the places still to look.
3. Making a broken promise cost something in the simulation. That moves results, so it is gated on engine 49 and
   checked against the calibration targets.
4. Not yet done anywhere: the full goldens for this batch (CLAUDE.md: once per batch, not per item) and a tier.
   Both belong at the end of the round 149 batch, not now.

## For Ian
- `round148` is ready and ends with its release commit (`c240bd7`), a fast-forward away from main. Everything in
  the procedure is done and clean: tier 206 tests with the same five failures as round 147 name for name,
  regressions 5 of 11183 (the baseline), confirm-taps MATCH 195, root pages byte-identical to dist/site, stamps
  MATCH, old careers proved by the measurement the goldens cannot make.
- `round149` sits on top of it with thread one of "the season remembers".

## Standing
Never push to main, never publish, never merge: Ian does those. Cap four workers and two browsers, nothing beside
a tier. Verify by measurement, not by reading code.
