# RESUME

## Where round 149 stands, 12 December 2026, 08:50
Branch `round149`, 25 commits above `origin/main`. **Engine 49.** Ian merged round 148 yesterday; it is live.

### Five builds, all measured, all committed
Every one is gated on engine 49 and has a counted test that is silent, or asserts the opposite, under
`ENGINE_NOW=48`. The finding they all come from: round 149 had written three ledgers and read none of them.

| # | Build | Commit | Test |
|---|-------|--------|------|
| 1 | The rivalry answers back | `55f2d6fb` | `test/rivalry.js` |
| 2 | Your word is your reputation | `20758617` | `test/reputation.js` |
| 3 | The press asks about the rivalry you earned | `b5fb5bd4` | `test/rivalry.js` |
| 4 | A new coordinator is new | `a689fd81` | `test/staffnew.js` |
| 5 | A broken promise is a grudge | `3911f8f1` | `test/grudge.js` |

Plus the bug the night turned on: `h2hBank` was reached only from the hot-seat branch, so a solo career banked no
club record and every rivalry reset each summer. Counted by `test/h2h-bank.js`.

### The gate, closed
- **Old careers**: `ENGINE_NOW=48`, **no result field moved in any of the seven**; `screens` differs in five
  (nfl, cfb, nba, nhl, mlb) and nothing differs in ncaab or epl. The five are the h2h line, because the `h2hBank`
  fix is intentionally ungated so released careers also start remembering rivals. An earlier run of this proof
  compared the golden file to itself and wrongly reported "identical in all seven"; corrected 12 December.
- **Goldens**: all seven fast and all seven full re-recorded. `screens` and `universe` moved; **no result field
  moved in any sport over any season**, so builds 2, 4 and 5 shifted no outcome and no calibration target can have
  moved. `universe` moves because ENGINE_NOW went 48 to 49.
- **Pages**: built and parse-checked, 7 of 7 ok.

## Running
**The fast tier**, started 08:48 on 12 December, `WORKERS=4 BROWSERS=2`, expected to finish about 10:50.
Log: `/private/tmp/claude-501/s/085514742691/scratchpad/tier149.log`
Nothing may run beside it, and nothing may be written to `dist/`, `src/core/20_engine.js` or
`src/basketball/50_game.js` while it runs (four tier tests read those off disk).
Known failures to expect, from round 148's tier on the released build: **longrun, polish, fb-full, boxscores,
injury-games**. Anything else is new and gets investigated before this round goes anywhere.

## Next action
1. Read the tier against those five known failures. Anything else is new.
2. Then the release procedure if Ian wants round 149 out: steps 1, 2, 5 (phone shots), 6, 7, 8.
3. Ian merges and pushes. Never me.

## What was lost, and the fix
The night of 11 to 12 December was lost from about 23:30 to 07:30: **the Mac ran out of battery mid-run.** Four
builds were already committed; build 5 was written and its test unproven until the morning, when it passed in
three minutes, so nothing was wrong with it. Keep-awake is now held for this session, but it prevents idle sleep
only: a closed lid or a flat battery still stops everything. For a long unattended run, stay plugged in.

## Still open after this round
- No way to hire or fire a staff-room voice. Not what the reviewers complained about, but the obvious next step
  if Ian wants real staff control.
- The remaining triage tiers in `docs/FEEDBACK-2026-12-11.md`.
