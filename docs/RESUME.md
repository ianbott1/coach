# RESUME

## Where things stand
Round 154 is DONE, frozen and pushed on branch `round154` (engine 54). Fourteen goldens recorded and re-checked,
one tier run with all three of its new failures run down, old careers proven identical at engines 52, 51 and 50,
and every one of the seven known failures verified on the published build this round rather than taken on trust.
Round 153 (engine 53) is also built and frozen and also unmerged.

Ian merges and publishes. That is his, and it is not what this session waits on.

## Running
Soccer's two goldens, fast and full, `--check` against the round 155 build (background task bwlsdzal5, logs
g155-fast.log and g155-full.log in the scratchpad). Started 03:25. Do not start a second copy.

Expected: `screens` moves in both, because the cup wording changed, and NOTHING else may. A moved `games`,
`post`, `champion` or `rec` would mean a display fix reached the simulation and has to be understood before
anything is re-recorded.


## Next action: round 155, branch `round155`, engine 55 (already cut and bumped)
In order, each a real build rather than a note:

1. **Knockout vocabulary (Instinct item 8).** A Carabao tie labelled "FA CUP", a cup win sending you "into the
   fourth qualifying round", a Championship club shown a Champions League panel. Soccer only, so the gate is
   soccer's targeted tests and its two goldens, NOT a tier. Dropped from 154 only because wording moves the
   screens hash and 154's gate had already closed.
2. **Ice time in a finished game's box score (hockey).** Measured in round 154: replayGame(game, weekIndex)
   returns the drives; what is missing is the minutes on them, because the lines pass that computes them never
   runs on the replay path. No save change, no stride change, no storage cost.
3. **An empty guard in the tests.** Given a filter matching nothing, polish, boxscores, hl-hurt and game-page
   report MATCH over zero checks (boxscores prints "0 checks" and then MATCH). That is item 23 of the soft list
   turned on the tests themselves, and it is what let an hour of wrong conclusions look like a result in round
   154.
4. **Soccer's win-spread drift**, the one open question from 154. Published to engine 53 is -0.05 and -0.09, 53 to
   54 a further -0.02 and -0.03, so most of it belongs to round 153's weather. Worth understanding before another
   round pushes the same way.

## The one thing genuinely waiting on Ian
A taste call, not a blocker: at the heaviest snow American football's end zones now go as pale as the field
(docs/KNOWN-SOFT-2026-12-14.md item 22). Round 155 proceeds either way.
