# RESUME

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
- `test/draftroom.js` on BOTH builds, started 18:45, logs
  `/private/tmp/claude-501/s/085514742691/scratchpad/dr-new.log` (DIST=dist, must MATCH) and
  `/private/tmp/claude-501/s/085514742691/scratchpad/dr-pub.log` (DIST=., the published
  build, must exit non-zero: it has no `.dnsay` at all). Each walks four sports to a summer,
  so it is slow. Do not start a second copy; read the logs.

### Next action, in order
1. Read both draftroom logs. New build MATCH, published build non-zero, or fix whichever is wrong.
2. Engine-50 proof: `ENGINE_NOW=50 node test/golden.js dist/<file> --fast --check` for all
   seven. Expect `screens` to move ONLY where a draft is drawn (nfl, nba, mlb, nhl) and no
   result field to move anywhere. Name the exact fields in the round notes.
3. Fast goldens re-recorded where the move is meant, then the seven full goldens once.
4. Fast tier, `WORKERS=4 BROWSERS=2 node test/run-all.js --fast`, nothing beside it.
5. Tier 2's second half, still unbuilt: cfb, ncaab and epl have no draft room at all.
6. Tier 1 is NOT finished, contrary to what I told Ian: thread 4's senior night, the
   veteran's last game, and the choice recorded on the season card (`95_card.js` has zero
   talk mentions) are all still open. The triage item says PARTLY MET and names each.

### Waits on Ian
- The URL question (his name in `ianbott1.github.io/coach`, and hardcoded in five pages).
- The tester message for rounds 149 and 150; `docs/ROUND150-TESTERS.md` now carries the seven
  build stamps and is ready to send as it stands.

---

## History below this line

## TWO BRANCHES. Round 149 is what Ian merges; round 150 is where work continues.
`round149` ends at its release commit `a0fc916f`, 31 commits above main. `round150` sits on
top of it with engine 50's builds. **Round 150's first two builds were committed onto
round149 by mistake and split off on 12 December**: the round 142 trap this repo already
records, caught by checking the branch before telling Ian the work was separate. Check the
branch before every first commit.

## Round 149 is release-ready, 12 December 2026
Branch `round149`, engine 49. Ian merges; never me.

```
git checkout main && git merge --ff-only round149 && git push origin main
```

### The gate, fully closed
- **Fast tier on the released build**: 158 of 163, 4382s. Five failures, all round 148's known list.
- **Old careers**: `ENGINE_NOW=48`, no result field moved in any of the seven. `screens` differs in five
  (the h2h line, because the `h2hBank` fix is intentionally ungated so released careers remember rivals too);
  ncaab and epl are identical to the published build. Build 5 is hash-identical in all seven, so this covers
  all five builds.
- **Goldens**: seven fast and seven full re-recorded. Only `screens` and `universe` moved, no result field in
  any sport over any season.
- **Phone**: 28 shots, no MISSING. The bare "T" coach name is the shot script's own (`newDynasty(t,5,'T')`).
- **Root**: byte-identical to the tested build in all seven, every `version.json` stamp matching its page,
  `_stampcheck` MATCH on all seven title screens.
- **Smoke**: `regressions` MISMATCH 5 of 11183, the five FAIL lines IDENTICAL line for line to 11 December's
  pre-round-149 run. `confirm-taps` MATCH 195 checks.

## Round 150 so far, on branch `round150`, engine 50
- **Build 1 `fe065ff5`, the milestone the game recorded and threw away.** noteGame writes
  every crossed milestone to SEA.miles; milestoneNews showed only the single step just
  played, and a plain advance covers several steps whenever the league has off days
  (hockey: 65 multi-step advances in 90 stops). Baseball 48 headlines to 52, hockey 22 to
  37, 0 of the coach's own unshown against 1 each on 49. `test/milestones.js`.
- **Build 2 `193809d6`, the night before the one that ends it.** One more defeat and the
  room gets the moment, with the captain you named on his feet and one line to pick.
  Three sports, fires 9, quiet 3, last 3, face 3. `test/decider.js`.
- **Build 3 `e7571ed2`, one real fact about HOW they beat you.** The scout names the man out
  of his own box scores, from `pl.gl`, which already existed. Muse's ask, wrongly marked met
  this morning, reopened, and now actually met. `test/nemman.js`: man 2, volume 2, words 2.
- **Build 3 corrected `e3f01f8b`.** Two faults the advisor found, both mine. `statProd` is a
  TOTAL, not a rate (measured: an nfl RB line doubled scores exactly double), so build 3's
  rate*games squared the games and named the right man by accident; the real fault is that
  statProd is not comparable across positions, and the fix is a turned-up-for-the-series
  floor with no multiply. And the volume group tested one club per sport, where no
  higher-scoring man existed to exclude, so it would have passed on the faulty ranking: the
  trap CLAUDE.md records. It now sweeps every club met (78 checks a group) and FAILS if no
  discriminating case appears. A false claim in the source comment, that the standout is
  banked into the h2h ledger, is struck; nothing banks it.
- **Build 4 `e33b3851`, the chase outranks the chatter.** The testers' unremarked near-miss
  and their 250-point countdown going quiet were NOT the milestone code: `starsHTML` shows
  four stories (two in pro football) sorted by player RATING, so a career chase loses to any
  four better-rated team-mates with anything to say. Engine 49, one season each: 348 of 470
  chase-steps crowded out in baseball, 223 of 333 hockey, 198 of 247 pro football, and the
  men never shown were Micah Villa at ONE from 50 home runs, Owen Pike at TWO from 250 points
  (their own countdown) and Isaiah Hoffmann at one from 10 interceptions. Half the slots are
  now reserved for the chase, closest first. `test/chase.js`: closest 0 on 50 against 99
  steps on 49, cap held, variety on every step.
- **The gate, three of four steps closed.**
  - **Engine 49: 7 of 7 MATCH.** Forced to `ENGINE_NOW=49`, this build is hash-identical to
    round 149's record in every sport and every field, `screens` included. All four builds
    are fully gated; nothing leaks into a tester's career. Stronger than round 149's own
    proof, which had `screens` moving in five on engine 48.
  - **The `universe` alarm, explained by measurement not argument.** All seven moved
    `universe`, which is not a display field. `S.uStart` carries `engV`: forcing 49 returned
    the exact hash the golden expected (hockey `1c8602dfffbe3faf`). The engine stamp, nothing
    more.
  - **Goldens re-recorded, fast and full, all seven.** Only `screens` and `universe` move,
    over every season of a multi-season career, NO RESULT FIELD in any sport. The free
    staleness check passes in all seven: each full record's first season is field-for-field
    EQUAL to its fast record's only season.
  - **Fast tier: 158 of 163, 4358s, MATCH no new failures.** The same five known failures as
    round 149's run, all of which the published build fails too.
- **Notes written**: round 150's ARCHITECTURE.md entry (the four builds, the gate, five
  faults of mine) and `docs/ROUND150-TESTERS.md`.
- **Running**: nothing.
- **Round 150 RELEASE prepared, branch `round150-release`, commit `d9426ada`, 1 above main.**
  Ian pushes; never me. `git checkout main && git merge --ff-only round150-release && git push origin main`
  - Root byte-identical to the tested build in all seven, `version.json` too, all seven
    stamps matching their page's own BUILD_ID, `_stampcheck` MATCH.
  - `confirm-taps` MATCH 195. `regressions` MISMATCH 5 of 11321, the five FAIL lines
    IDENTICAL line for line to round 149's run AND the 11 December pre-round-149 baseline.
  - Phone: SHOTS 28 no MISSING, plus `tools/phone-round150.js`, new, because the standard 28
    open FRESH careers at 0-0 and draw none of this round's rows. Targeted: baseball 4 rows
    2 chase, hockey 4/2, football 2/1. Micah Villa leads at "1 FROM 50 CAREER HOME RUNS".
- **Next action: WAITS ON IAN.** The push is his. He asked separately whether the URL must
  carry his name (`ianbott1.github.io/coach`): it need not. Recommended a custom domain
  (CNAME file plus DNS, about 15 minutes of my work once he buys one); the free route is a
  GitHub org. His name is also hardcoded in links inside the seven pages and the landing
  page, so that is two jobs. NOT started: he has not chosen.
- **Still open**: `known-failures.json` matches on test NAME. Whether the scout's "against
  them in your games" is the career's record or this season's. Soccer's empty bordered box
  under "NEEDS A DECISION" on the phone.
- **Not yet run for round 150**: goldens (both builds move `screens`), the tier, the
  engine-49 proof against the round 149 build.

## Running
Nothing. Round 150 build 1 is committed (`fe065ff5`): the milestone the game recorded and
threw away, measured in baseball (48 headlines to 52) and hockey (22 to 37), silent on 49.

## Next action: round 150, engine 50, the two unbuilt Tier 1 threads
Ian said "yes, start it" on 12 December.

1. ~~**The milestone.**~~ DONE, build 1, `fe065ff5`. Kept below because the diagnosis is the
   point: the first fix read the digest range and measurement killed it (the jumps are plain
   advances with no range, not sim-aheads).
   MEASURED, and it is the same no-reader fault as the h2h bug: `noteGame` records every
   milestone into `SEA.miles`, but `milestoneNews` filters to `x.step===SEA.step-1`, the single step just
   played. A sim-ahead of five steps silently discards four steps' milestones. Probe on baseball, 120 stops:
   **168 milestones recorded, 48 headlines shown, and 1 of the coach's own 4 never shown at all**
   ("Jordan Fitzpatrick reaches 100 home runs", step 52, lost to a 5-step jump). That is the testers' "the
   50th home run passed with no announcement". The fix carries unshown milestones forward instead of
   dropping them, and `nextMilestone` already exists for the chase line.
2. **The biggest night.** No Game 7 room, no senior night, no veteran's last game. `lastYear(pl)` already
   returns "senior" or "contract", so the state exists and nothing stages the night.
3. **The nemesis correction.** Muse's "one real mismatch" is NOT met; `nemFact` gives an aggregate score and
   she asked how they beat you, out of the box scores. Needs a per-opponent box-score ledger.

Gate every one on `ENGINE_V>=50`, each with a counted test that is silent on 49.

## Open, not blocking
- `known-failures.json` matches on test NAME, so a new failing check inside a listed test would still print as
  known. Store each entry's verdict line and treat a changed one as new.
- Does a brand-new engine-49 career start with BOTH coordinators at tenure 0? If so every first season gets
  build 4's wider read and "new to your system", which is a design call of Ian's, not just a poached man's
  replacement. The staffnew spreads are all exactly x1.6, which is both counted new.
- Soccer draws an empty bordered box under "NEEDS A DECISION" on the phone. Untouched by round 149.
