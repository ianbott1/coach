# Round 136, the night of 3 to 4 December

Written as the work happened, so that if the session stalled there is still a record by morning.
Each piece gets its measurement, not a claim.

## What Ian asked for

Fix the hk-clipjoin failure by holding the chosen defender for the whole clip, gated on `ENGINE_V>=44` so older
careers draw identically. Then rerun hk-clipjoin on both failing seeds, prove engines 43 and below unchanged, write
the cause and the fix into ARCHITECTURE.md, delete the four scratch diagnostics, commit and push the branch. Then say
whether round 136 is ready for testers and what is still open.

Overnight additions agreed before he went to bed: the phone box-score overflow, a full fast tier on the final build,
and the engine-43 universe fingerprint discrepancy if time allowed.

One thing worth knowing: keeping the Mac awake only prevents idle sleep. If the lid was closed, everything below
stopped at that point.

## 1. The cause, confirmed before any change

hk-clipjoin fails line 2, "steps over 5 m a frame in a clip's opening", on the engine 44 build and passes on the
published build.

| build | seed 7 | seed 4 | other seeds |
|---|---|---|---|
| engine 44 (dist) | 1 of 16359 frames | 1 of 16682 | 1, 2, 3, 5 clean |
| published (root) | 0 of 16891 | 0 of 17917 | all clean |

The per-man dump at the failing frame (seed 7, drive 3, clip 0, frame 10) settles the mechanism. Every man moves
under 0.7 m except two:

```
att0 0.04  att1 0.64  att2 0.44  att3 0.66  att4 0.67  att5 0
def0 0.07  def1 0.39  def2 5.06  def3 2.51  def4 0.51
```

That is the rule at the end of `frame()` in `src/hockey/72_highlights.js`: the defender nearest the puck is pulled
halfway to it, and the nearest man was recomputed every frame. When the two nearest defenders swapped places, the new
pick snapped toward the puck and the old pick sprang back to his own slot. Both men move in one 16 ms frame, which is
exactly the signature above.

The rule is pre-existing and unchanged from the published build. Engine 44 did not break the drawing; its games simply
produce a frame where the swap happens.

## 2. The fix

`src/hockey/72_highlights.js`, in `frame()`. Under `hkV44()` the pulled man is chosen once from the play's own opening
shape (`hpShape(c.W[0][0], c.W[0][1]).D` against the puck at `c.W[0]`, with the same man-short exclusions) and held for
every frame of the clip. Engines 43 and below keep the per-frame search, untouched.

The pick is taken from the opening shape rather than the `DEF` template because until t=0.16 the men are drawn blended
from that shape, so the template's nearest man is not necessarily the one on screen. It is a pure function of the clip,
so a live watch and a rewatch hold the same man, with nothing cached to go stale.

`frame.dbg` now also carries `hold` and `pre`, the held man's index and where he sits before the pull, so the stray can
be measured rather than inferred.

## 3. What the checks do and do not prove

`test/golden.js` hashes the simulation. `frame()` is drawing code, so the golden fingerprint passes whether or not this
gate works, and it is not evidence about this change. It is still run, because a drawing change must not move the
simulation.

The real proof for engines 43 and below is `tools/_drawhash.js`, written tonight: it hashes every man's position in
every drawn frame of a whole game and prints one digest per seed. Run on the saved pre-change build and the new build
with the same engine forced, the digests must be identical at engine 43.

## Status log

- 23:05 old build copied aside for comparison
- 23:0x gate written, hockey page rebuilt, parse-check ok
- 23:1x before/after measurement running on six seeds, both builds

## A correction to record

Earlier today I told Ian the phone box-score columns were unreachable, from a measurement that reported cells running
162 px past the 390 px viewport in pro basketball, 126 in college basketball and 97 in pro football, with `overflow-x`
visible and no scrolling ancestor.

Reading the source tonight, that cannot be the whole story. `statTable` (`src/core/93_people.js:142`) already wraps
every box table in `<div style="overflow-x:auto">`, and `boxTeams` (`src/core/96_moments.js:113`) does the same and
sets `table-layout:fixed` as well. Both box tables can already scroll.

So either my earlier script measured a different table from the one I attributed it to, or the overflowing element sits
outside those wrappers. I am re-measuring with `tools/_phoneover.js`, which names the offending element, its width, how
far past the edge it runs, its own overflow-x, and whether any ancestor can actually scroll it, before I claim any
cause or change any CSS. The honest position until that run: the overflow numbers are real, the explanation I gave for
them was not established.

## 4. What the fix measured (all six seeds, both builds)

Largest step a man takes in one 16 ms frame, inside a clip's opening 20 frames, which is the bar hk-clipjoin sets at
5 m. `tools/_cliphold.js`, the saved pre-change build against the new one, same seeds, same engine:

| seed | old build | new build |
|---|---|---|
| 7 | **5.06 m, 1 over the bar** | 1.28 m, none |
| 4 | **5.39 m, 1 over the bar** | 1.25 m, none |
| 3 | 4.63 m, none | 1.13 m, none |
| 2 | 3.39 m, none | 1.13 m, none |
| 1 | 3.20 m, none | 1.13 m, none |
| 5 | 3.34 m, none | 1.10 m, none |

Every seed improves, not just the two that failed, and seed 3 was sitting at 4.63 m, just under the bar. That is the
clearest evidence that the swap was inflating steps on every seed all along and engine 44's games simply crossed it on
two of them. The new build's worst step anywhere is 1.28 m.

The held man's stray from his own slot is 9.15 to 10.41 m across the six seeds.

## 4a. The first measurement (seeds 7 and 4), kept for the record

`tools/_cliphold.js` on the saved pre-change build and the new build, same seeds, same engine:

| | seed 7 | seed 4 |
|---|---|---|
| opening 20 frames, old | 1 step over 5 m, max 5.06 m | 1 step over 5 m, max 5.39 m |
| opening 20 frames, new | 0 steps over 5 m, max 1.28 m | 0 steps over 5 m, max 1.25 m |
| whole clip, old | 28 over 5 m of 190279, max 12.18 m | 29 over 5 m of 203123, max 12.17 m |
| whole clip, new | 24 over 5 m of 190279, max 12.18 m | 28 over 5 m of 203123, max 12.17 m |
| clips where the pull changed man, new | 0 of 73 | 0 of 74 |

So the jump is gone, the hold is working on every clip, and the whole clip is not made worse. The max of 12.18 m sits
outside the opening and is identical on both builds, so it is pre-existing and not something this change introduced.

### The one thing that needs Ian's eye

The held man's largest stray from his own unpulled slot is **10.41 m on seed 7 and 9.25 m on seed 4**. On a 60 by 26 m
rink that is a sixth of the length. This follows directly from the design: the pull draws a man halfway to the puck,
and a man held for the whole clip keeps following the puck as it travels, where before the pull always landed on
whoever was already nearest, so it was always small.

This is what Ian asked for and it is what shipped. It is recorded here rather than redesigned around, as his call.
If he wants the stray bounded, the smallest change that keeps the hold is to clamp the pull so the held man never
draws more than a set distance from his slot, which would need its own measurement.

## 5. hk-clipjoin itself, on the new build

```
  ok   at a clip's first frame, men more than 8 m from where the play had them: 0 over 73 clips (largest 3.5 m)
  ok   steps over 5 m a frame in a clip's opening: 0 of 16359
  ok   after a clip, men more than 8 m from where it left them: 13 over 73 (largest 18.3 m)
MATCH the shot grows out of the play (hockey)
```

It was `FAIL ... 1 of 16359` and `MISMATCH the shot cuts in` before the change. Line 1 also improved a little, 3.6 m to
3.5 m, so holding one man from the opening shape did not cost anything at the first frame, which was the risk worth
watching.

One observation that is not mine and not new tonight: line 3, men more than 8 m from where a clip left them, reads 13
over 73 clips on engine 44 against 6 over 76 on the published build. It was 13 before this fix as well, so the hold did
not cause it and did not change it. The test counts it as ok. It is engine 44's games landing differently, and it is
worth a look in a later round rather than tonight.
