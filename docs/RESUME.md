# Resume

## Where things stand, 15 December 2026, midday

**Rounds 153 to 156 are released and live.** Ian merged and pushed; `origin/main` carries the release commit and
the root pages serve the new stamps (pro football `25c6ca2`, college `bef543f`).

## Running

Nothing.

## Measured today, each figure from a run

`regressions` on the root build: **12 of 11350** -> **9** (two stale checks fixed) -> **6 of 11352** (round 160's
draft-night fix). The three `draft night not finished after every pick` lines are gone in pro football, pro
basketball and hockey, and comparing the FAIL lists by name shows the fix introduced NO new failure.

Round 160 (branch `round160`, pushed, UNMERGED): with your class complete, draft night still said "The draft is
under way" and "N picks still to come before you are up" when you were not up again. `waiting` counts the picks
you have not revealed and never asked whether a pick of yours was still coming; `dnState().stop` is that signal.
The normal flow is untouched, which was the thing worth proving: before any pick all three sports still have the
stop set, both buttons and the same banner, and confirm-taps in a real browser is MATCH 195 on the fixed build as
on the unchanged one. All three fast goldens unmoved, which is why only regressions ever saw it.

## Next action

The six left are in known-soft 39, all pre-existing. Take **`soccer: 8 reads but 4 lines on the card`** next: a
gap between what the engine reads and what the card shows is the kind a player notices, and the numbers (8 and 4)
are concrete enough to measure straight away. Find the check in `test/regressions.js`, then measure what the card
actually draws rather than reading the code for a theory.
Then, in rough order of what a player would notice: `college football: a milestone under "has fired you"`,
`soccer: sim-ahead stops start ticked`, and the three calibration ones (baseball's shown chance 5.1 points off the
engine, basketball's backup moving the shown chance, college basketball's healthy-backup promotion).

**Not released:** rounds 159 and 160 are source only. Nothing has changed for players since this morning's release;
testers are still on the round 156 build. Worth batching into one release rather than paying the half hour twice.

## Standing

The "06:15 fallback" was my own invention, Ian rebuked it, it is deleted, and it must never come back.
Ian merges and pushes. `round158` carries both pieces above and is waiting on him.
