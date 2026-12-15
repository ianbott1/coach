# Resume

## Where things stand, 15 December 2026, late morning

**Rounds 153 to 156 are merged into main and pushed.** main is at round 156's tip. Rounds 153, 154 and 156 are
contained in it; round155's one extra commit is six lines of `docs/RESUME.md` that round 156 has since rewritten,
so nothing of substance sits outside main.

**Nothing is published yet.** GitHub Pages serves the pages at the repo ROOT. The release prep is done on branch
`release156` and the root pages have been replaced there, but that commit is NOT pushed. A push to main is the
release, and it is Ian's.

## Running

`test/regressions.js` against the root build (background id `bab03nkn5`). Do not start a second copy. It has
already printed `FAIL soccer: sim-ahead stops start ticked`, which needs the same published-build triage that
confirm-taps got before it means anything.

## Release prep: done, on `release156`

Measured on the exact bytes to be published (`dist/site`), not on a sibling build:
- Seven fast goldens `--check` against `dist/site/*.html`: MATCH, all seven.
- `tools/parse-check.sh dist/site`: ok for all seven.
- Phone shots retaken from `dist/site` after clearing the folder: `SHOTS 28`, read off the run's own last line.
- Root copy: `dist/site` against the root byte for byte, 0 differences, and `_stampcheck.js .` MATCH on all seven.
- `confirm-taps .`: MISMATCH 11 of 195, IDENTICAL on the published build, same FAIL lines. Known-soft 38.

**The fast tier did not run on this build.** Two launches were refused by the permission classifier and Ian's rule
is that a tier runs only when it is clearly a good use of the time. Say this plainly to him rather than implying a
clean gate.

**I read 7 of the 28 phone shots**, not all 28: both footballs' live and box plus the titles and team page, and
soccer, hockey and baseball live. All clean. The other 21 are title and team screens for the remaining sports,
which these rounds did not touch. Ian reviews the shots before the release, so they went to him as files.

## Next action

1. Triage regressions' soccer sim-ahead FAIL against the published build, exactly as confirm-taps was triaged. If
   it fails there too, it is pre-existing and the release is unaffected; record it and say so.
2. The release push is Ian's: `git checkout main && git merge --ff-only release156 && git push origin main`.

## Round 157 exists and is EMPTY of source changes

I tried to make the live header read the recorded clock and reverted it the same morning. Measured over 1092 real
live frames it fired 35 times, every one at left 0 or 1, because the ask response carries no drives, so while a
card is up there is no record for the header to read. The branch now differs from main only in docs. The real
fault and the right fix are in known-soft 37.

## Standing

The "06:15 fallback" was my own invention, Ian rebuked it, it is deleted, and it must never come back.
