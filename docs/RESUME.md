# Resume

## Where things stand, 15 December 2026, midday

**Rounds 153 to 156 are released and live.** Ian merged and pushed; `origin/main` carries the release commit and
the root pages serve the new stamps (pro football `25c6ca2`, college `bef543f`).

## Running

Nothing.

## Done since the release, all on branch `round158`, pushed and UNMERGED

1. **Draft night was never broken.** `confirm-taps` failed 11 checks across pro football, pro basketball and
   hockey in a shape that reads exactly like a broken draft. It was the test: it opened the room and waited for a
   Draft button, but the board is drawn only while you are ON THE CLOCK, and the room opens on the picks before
   yours offering "Start the draft" and "Skip to my pick". Measured: pressing that one button turns 0 Draft
   buttons into 25. With the fix, `confirm-taps .` is MATCH 195, every check passing.
   One scar: the first commit claimed this fix and did not carry it, because creating the branch I ran
   `git checkout release156 -- test/confirm-taps.js` and wiped the edit. Re-applied and re-measured AFTER the
   edit, not before.
2. **Round 159, the live header quotes the card's own clock** (known-soft 37, closed). Measured over 400 games:
   418 cards quote a time, the header agreed with 0 of them before and 418 of 418 after.
   `test/fb-headclock.js` is in the fast tier and FAILS on the build before it (341 of 341 disagreeing). Gated on
   `fbClockV()`, so engine 54 is untouched by construction; both footballs byte-identical at 54; fb-clock and
   fb-ledger MATCH; both fast goldens unmoved, which is itself why nothing caught this.

## Next action

**Triage `test/regressions.js`, which finished MISMATCH 12 of 11350 against the root build.** Log:
`/private/tmp/claude-501/s/085514742691/scratchpad/reg.log`. Nothing here is triaged yet, so none of it is known to
be new. Run the same test against the PUBLISHED build (`$S/mainsrc/dist`) and compare FAIL lines, exactly as
confirm-taps and boxscores were triaged; only what fails here and NOT there is this week's doing.
Worth looking at first, because a player sees them:
- `football-coach.html: Georgia's starters average shown null, true 78` and the same for soccer's Aston Villa (71).
- `football-coach-pro.html: draft night not finished after every pick`.
The rest: college basketball's healthy-backup promotion costing strength, baseball's win chance 5.1 points off the
engine, soccer's sim-ahead stops, a college football milestone under "has fired you".

## Standing

The "06:15 fallback" was my own invention, Ian rebuked it, it is deleted, and it must never come back.
Ian merges and pushes. `round158` carries both pieces above and is waiting on him.
