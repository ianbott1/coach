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

The twelve are triaged (known-soft 39). **Nothing in rounds 153 to 156 broke anything regressions can see:** 11 of
the 12 fail on the published build too, and the twelfth was a test contradicting round 156 on purpose. Both stale
checks are fixed and committed.

Not yet done, and the honest gap: `regressions` has NOT been re-run end to end since those two checks changed, so
"it should now be 10 of 11350" is arithmetic, not a measurement. Run it once (about 35 minutes, and it wants
`--max-old-space-size=8192`) before quoting a new figure to anyone.

After that, the pre-existing list in known-soft 39 is the work. `draft night not finished after every pick` fails
in pro football, pro basketball AND hockey, which looks like one cause in shared code and is the place to start.
Note it is a DIFFERENT check from the confirm-taps one closed in item 38.

## Standing

The "06:15 fallback" was my own invention, Ian rebuked it, it is deleted, and it must never come back.
Ian merges and pushes. `round158` carries both pieces above and is waiting on him.
