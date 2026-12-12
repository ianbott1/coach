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

## Thread two (the nemesis): built, and ONE GATE LEFT
Committed on `round149`. The headline is not the feature, it is a bug in shipped code that the feature uncovered.
- **`h2hBank` never ran in a solo career.** It is reached only from `writeSeasonHistory`, which is called only
  inside the hot-seat branch of the offseason. Measured: a hockey season finishing 0-4 against Toronto had
  `S.h2h` empty and `S.h2hY` undefined, and `h2hWith` returned the record live before the summer and null after
  it. So the card's own "against them in your games", which prints the year of older meetings and plainly means
  the career, could only ever show the season in progress, and every rivalry reset each summer. That is Bich's
  Cleveland. Fixed in the same window as the story bank: 31 clubs banked, Toronto carried at 0-4.
- `nemRec` / `nemTop` / `nemFact` / `nemLine` name ONE club and give one factual mismatch (the aggregate across
  the meetings it can account for). Floor of three defeats, because at two, baseball called Houston "the one that
  keeps beating you" in April on 0-2 while the real tormentor was the Yankees at 3-10.
- `h2hAdd` now carries the aggregate (`gf`, `ga`, `gn`, `worst`), additive, so an older career accumulates from
  its next banked season and the line never claims meetings it has no goals for.
- Measured over two seasons: the line fired on 4 fixtures against the carried nemesis in hockey and 1 in soccer,
  and 0 of 80 and 0 of 50 OTHER opponents showed it, which is Muse's condition.
- Deliberately NOT done: a second W-L line. The card already carries the record and the last result.

**THE GATE LEFT, and nothing should be re-recorded before it.** Seven fast goldens run once: 5 of 7 moved, all of
them in `screens` only and no result field anywhere (soccer and college basketball unmoved), so the simulation is
untouched. But the TEXT of that move has not been read. It is expected to be the new line plus the h2h line now
carrying career data, which is the fix working, and it must be proved rather than assumed: build `HEAD~1` into its
own directory, dump `SCREENS` for both, and read the diff. If it contains anything else, that is a real finding.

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
1. Read the screens text diff for thread two (above), then re-record the five moved fast goldens with a note
   saying what moved. Only after the diff.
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
