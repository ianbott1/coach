# RESUME

## Where things stand
Round 154 is DONE, frozen and pushed on branch `round154` (engine 54). Fourteen goldens recorded and re-checked,
one tier run with all three of its new failures run down, old careers proven identical at engines 52, 51 and 50,
and every one of the seven known failures verified on the published build this round rather than taken on trust.
Round 153 (engine 53) is also built and frozen and also unmerged.

Ian merges and publishes. That is his, and it is not what this session waits on.

## Running
Nothing. Round 155 item 1 (the cup wording) is DONE and fully gated: soccer's SIXTEEN targeted tests all MATCH
(ten node, five browser, sc-motion alone because it counts frames), and both goldens show `screens` only once the
round's engine bump is forced back out. Item 3 (the empty guard) is DONE.


## Round 155 so far: Instinct's three cup slips, measured and fixed
All three reproduced on real screens first, fixed, and measured again after. The gate so far:
- Soccer's ten node tests: ALL MATCH. sc-engine reports goals a game 2.68 against the 2.67 target.
- Both goldens at ENGINE_NOW=54 (the same build, the engine bump forced back out): `screens` ONLY, in the fast
  walk and in the full one across both clubs and every season. Nothing else moves, so the change is display only.
- At engine 55 `universe` also moves, in both walks. That is the engine number itself, not the cup fix, which is
  exactly what forcing 54 on the same build was for.

**The goldens are NOT re-recorded and must not be yet.** Round 155's build list is still open (ice time, the
empty guard, the drift), and recording while it is open is the round 151 mistake CLAUDE.md records: it cost three
re-records in one night. Freeze the round first, then record, then gate. They will read MISMATCH until then and
that is correct.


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
