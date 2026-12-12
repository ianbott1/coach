# RESUME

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
