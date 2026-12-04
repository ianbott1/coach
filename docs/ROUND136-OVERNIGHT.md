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

## 6. The phone box score: I was wrong, and there is nothing to fix

`tools/_phoneover.js` at 390 px under Playwright's iPhone emulation, on the engine 44 build, naming every element that
runs past the edge and whether anything can actually scroll it:

| game | elements past the edge | widest table | how far past | can an ancestor scroll it |
|---|---|---|---|---|
| college football | 13 | 480 px | 90 px | yes |
| pro football | 13 | 480 px | 90 px | yes |
| pro hockey | 7 | 490 px | 100 px | yes |
| college basketball | 0 | - | - | - |
| pro basketball | 0 | - | - | - |
| soccer | 0 | - | - | - |
| pro baseball | 0 | - | - | - |

Both claims I made earlier were wrong:

1. **The columns are not unreachable.** Every overflowing table sits inside `statTable`'s
   `<div style="overflow-x:auto">`, and the measurement confirms that div's `scrollWidth` exceeds its `clientWidth`, so
   it really does scroll. A swipe reaches the right-hand columns, which is the same pattern `.linescore` has always
   used.
2. **Basketball is not the worst case, it has no overflow at all.** I reported 162 px in pro basketball and 126 in
   college basketball. Both now measure zero. Round 136's own "team stats layout even" change set
   `table-layout:fixed` on the team table, which is very likely why, but I did not measure the old behaviour, so I am
   not claiming that as the cause.

Whatever my earlier script was measuring, it was not the element I attributed it to. The three tables that do overflow
run 90 to 100 px past a 390 px screen and scroll, so this is a usability wrinkle at most: a tester might not realise
there is more to the right. It is not a bug, not a regression, and not a blocker for round 136.

**So I did not change any CSS.** The 45 minutes budgeted for this went back into the schedule. If Ian wants the wrinkle
softened later, the honest options are a fade or arrow on the scrollable edge, or fewer columns on a narrow screen;
both are design calls, not fixes.

### The published build measures the same

Running the same tool against the published root build:

| game | published | engine 44 build |
|---|---|---|
| college football | 76 px past, scrollable | 90 px past, scrollable |
| pro football | 90 px past, scrollable | 90 px past, scrollable |
| pro hockey | 100 px past, scrollable | 100 px past, scrollable |
| college and pro basketball | 0 | 0 |
| soccer | 0 | 0 |

Basketball measures zero on the published build too, which settles it: my earlier figure of 162 px in pro basketball
was not measuring the box score. The one real difference is college football, 76 px to 90 px, so round 136 widened that
table by about 14 px. It still scrolls, and it is the narrowest of the three that overflow.

## 7. Engines 43 and below are unchanged, proved two ways

**The fingerprint check Ian asked for.** `tools/fp-dump.sh` on the saved pre-change build and the new build, hockey at
engines 41, 42 and 43, compared field by field with `tools/fp-compare.py`:

```
hockey-coach-pro-41.json IDENTICAL
hockey-coach-pro-42.json IDENTICAL
hockey-coach-pro-43.json IDENTICAL
```

**The drawing check, which is the one that can actually see this change.** `tools/_drawhash.js` hashes every man's
position in every drawn frame of a whole game. Same engine forced on both builds:

| | frames | att | def |
|---|---|---|---|
| seed 7, engine 43, old build | 127772 | f0fe2534 | a87772cc |
| seed 7, engine 43, new build | 127772 | f0fe2534 | a87772cc |
| seed 4, engine 43, old build | 129810 | fa63443c | 8fad7d5c |
| seed 4, engine 43, new build | 129810 | fa63443c | 8fad7d5c |

Identical on both seeds, attackers and defenders, across a quarter of a million drawn frames. An old career draws
exactly as it did.

Worth being clear about why both runs are here. The fingerprint hashes the simulation, so it would have come back
IDENTICAL even if the gate were broken and engine 43 had started holding a defender: it cannot see inside `frame()`.
The drawing hash is the real evidence, and the fingerprint's value is the complement, that a drawing change did not
disturb the simulation.

### Engine 44: only the defenders moved

The same hash with no engine forced, so engine 44's own drawing, seed 7:

| | att | def |
|---|---|---|
| old build | 2863344f | 8f168120 |
| new build | 2863344f | **62f805d8** |

The attackers' hash is identical and only the defenders' differs, which is exactly the scope the change should have.

## 8. The site build and a false alarm in the release checklist

`python3 build.py site` built all seven plus the landing page and version.json. `tools/parse-check.sh dist/site` then
reported `FAIL dist/site/index.html`.

That is not a bad page. The landing page carries no inline `<script>` at all (zero on the new build and zero on the
published root build), and parse-check assumed every page has one, so it crashed on `undefined.split`. Round 135's
release would have shown the same line, which is presumably why the procedure in CLAUDE.md says "ok for each of the
seven" rather than for every file.

A false FAIL in a release checklist is worth removing, because it trains you to ignore the line that might one day be
real. `tools/parse-check.sh` now skips a page with no inline script and says so. All seven games are ok and the script
exits 0:

```
ok baseball-coach-pro.html   ok basketball-coach-pro.html   ok basketball-coach.html
ok football-coach-pro.html   ok football-coach.html         ok hockey-coach-pro.html
skip index.html (no inline script)                          ok soccer-coach.html
```

## 9. The phone check nearly passed while doing nothing

First run of `DIST=dist/site node tools/phone-shots.js` crashed on the very first page:

```
page.goto: net::ERR_INVALID_URL at file://dist/site/football-coach.html
```

`DIST` was taken as given, and a relative path makes `file://` + path an invalid URL. The tool's own default is
absolute, so this only bites when the variable is set, which is exactly how the release procedure invokes it.

The part worth recording is the failure mode, not the bug. `dist/phone` still held the 28 shots from the earlier run
tonight, so the directory listing said 28 files and `grep MISSING` said none. Checked the way the procedure describes,
"28 shots, no MISSING lines", it looked like a pass, and the shots were of a build from before the fix. I only caught
it because the log ended in a Node stack trace.

Two changes:

- `tools/phone-shots.js` now resolves `DIST` and `OUT` with `path.resolve`, so a relative path works.
- The stale shots were deleted before the rerun, so the directory cannot hold a previous run's output.

The same shape of mistake as my pgrep wait loops earlier tonight: a check that reports success because it never ran.
Step 5 of the release procedure in CLAUDE.md should say to clear `dist/phone` first and to read the run's last line,
not just count files. I will make that edit with the other notes.

## 10. My correction in section 6 was itself wrong

Reading the 28 shots by eye turned up what the measurement missed. The pro basketball box score at 390 px shows
`Min Pts FG 3PT FT Reb Ast St` and stops: **Stl is cut mid-word, and Blk, TO, PF and +/- are entirely off the screen.**
Five of the thirteen columns are not visible. The same happens on the Washington table below it.

So `tools/_phoneover.js` reporting "0 elements past the edge" for both basketball games was wrong, and I now know why.
`sportBoxPlayers` (`src/basketball/74_box.js:17`) renders a thirteen-column table only when some player has minutes,
and otherwise falls back to a seven-column one. My tool advanced the game just fourteen ticks, so no player had
minutes, so it measured the narrow fallback table and found nothing past the edge. `tools/phone-shots.js` plays much
further, so its shots show the real thing.

Where this leaves the three claims, honestly:

| claim | status |
|---|---|
| Columns run past a 390 px screen in pro basketball | **true**, and my overnight denial was wrong |
| My original figure of 162 px | plausible again, but still not re-measured in this state |
| The columns are unreachable | **still unproven either way** |

The reachability question is the one that matters and it is open. `statTable` does wrap its table in
`overflow-x:auto`, so the columns should scroll, but the only run that confirmed a scrollable ancestor was the run
that measured the wrong table, so that evidence does not cover this case.

What I am doing about it: `tools/_phoneover.js` needs to play a full game the way `phone-shots.js` does before it
measures, then be run again on both builds. That needs a browser and the fast tier owns the cap, so it is queued for
when the tier finishes. Until then, the phone box score is an open question for round 136, not a settled one.

The lesson for the second time tonight: a measurement that reports a clean result because it never reached the thing
it was measuring. The pgrep waiters, the phone shots, and now this.

## 11. Reading the 28 shots: what the phone actually shows

### The box score on a phone, game by game

| game | what is cut at 390 px |
|---|---|
| pro basketball | **Stl cut mid-word; Blk, TO, PF and +/- entirely off screen** (5 of 13 columns) |
| college basketball | the same |
| pro football | INT column flush against the edge, values readable |
| college football | the same |
| pro baseball | the pitching decision letter (the `L` after NP) is cut |
| soccer | the Shots column flush against the edge |
| pro hockey | nothing, it fits |

Basketball is much the worst and is the case worth acting on. Whether a swipe reaches those five columns is the open
question in section 10.

One thing that is NOT a defect, which I nearly reported as one: the blank cells in the football defensive tables.
Tackles and sacks show for everyone, but TFL is blank for backs and PD and INT are blank for linemen, while a
linebacker gets all five. That is deliberate suppression by position group and it is consistent across both football
games.

### Two games crop their canvas and cut the scoreboard

Pro hockey and pro baseball both draw a scoreboard inside the canvas (`hlBug`) and at 390 px it is **cut in half by
the top edge of the canvas**:

- hockey: `BOS 1  NR 0  3RD 19:57` sliced horizontally through the middle
- baseball: `SF 0  SEA 1  9 · 0 out · Whitaker 24p` and the `Top 9th` tag, both sliced the same way; the catcher's
  label `Contreras` is also cut off at the bottom edge

Soccer, both football games and both basketball games draw the same bug and show it in full, so this is not how the
bug is drawn, it is those two canvases being cropped vertically at a phone's width. Baseball losing a player's name at
the bottom as well points the same way.

It is cosmetic rather than broken, and the page header directly above already shows the score, so nothing is actually
unreadable. But it looks unfinished, it is the first thing on screen in a live match, and testers on a phone will see
it in two of the seven games.

Whether either is a round 136 regression is not established: it needs the same shots from the published build, which
needs a browser, so it is queued behind the fast tier with the overflow re-measurement.

### Smaller things

- Player labels collide when men converge: `Pike`/`Russo` in hockey, and six names overlapping at centre court in pro
  basketball. Inherent to crowding at 390 px rather than a bug.
- The `<TEAM> DEFENSE` and `GOALS` section headings sit flush at x=0 with no left padding, while the table rows are
  padded, so they look slightly clipped against the edge.

### All 28 read: the verdict

| screen | result |
|---|---|
| 7 title screens | clean, nothing cut, the longest word (BASKETBALL) fits |
| 7 team pages | clean, the same template across all seven, no overflow |
| 7 live matches | 5 clean; hockey and baseball clip the in-canvas scoreboard |
| 7 box scores | basketball loses 5 of 13 columns; football, baseball and soccer clip their last column at the edge; hockey fits |

Two gaps in the check itself, worth fixing in the tool rather than leaving as folklore:

1. **The build stamp is not in any shot.** Step 8 of the release procedure says to check the title screen's build
   stamp, but the stamp sits below the fold at 390 px and the shot is a viewport capture, so the phone check cannot
   confirm it. Either the shot should scroll to it or step 8 should say to check it another way.
2. **College basketball's live shot caught a timeout decision screen, not the court.** A coaching call came up at the
   moment the shot was taken, so the court itself went unchecked for that game. The shot is of a real screen and it
   renders correctly, but it is not the screen the check intends.

Nothing in the 28 is a release blocker on its own. The basketball box score is the one I would want a decision on.

## 12. The universe fingerprint: the note in CLAUDE.md looks wrong, at least for hockey

CLAUDE.md records, as cause open, that "this machine's engine-43 `universe` differs from the recorded goldens".

Taking the golden as it stood when engine 43 shipped (`git show 743e47c:test/golden-fast-nhl.json`, round 135's
commit, the published build) and comparing it against round 136's build run with engine 43 forced:

| field | golden, engine 43 era | round 136 at engine 43 | same |
|---|---|---|---|
| games | 275e183bc91a24d8 | 275e183bc91a24d8 | yes |
| post | d3344c3b289a8a23 | d3344c3b289a8a23 | yes |
| champion | Vegas | Vegas | yes |
| rec | 650858736f625f11 | 650858736f625f11 | yes |
| poll | 8dd4c5a1be1a8bd6 | 8dd4c5a1be1a8bd6 | yes |
| heis | 552f3b7684a4d7e2 | 552f3b7684a4d7e2 | yes |
| history | d0de741c16aa4bde | d0de741c16aa4bde | yes |
| **universe** | **ffd688ee192d2d2c** | **ffd688ee192d2d2c** | **yes** |
| screens | 865b55c9c42f74be | 479b3c8e7ca6669f | **no** |

`universe` matches exactly. Every simulation field matches exactly. The only field that moved is `screens`.

That has a plain explanation: round 136's interface work (box scores in the clubs' colours, even team columns, the
game page) is not gated on the engine, so an old career simulates identically and draws differently. That is almost
certainly what is wanted, since a player opening an old save should get the better screens, but it does mean `screens`
is not a field that can ever prove "old careers never change" and should not be read as one.

So for hockey the open note appears to be mistaken, and what was probably seen was `screens` moving rather than
`universe`. I have not changed the note in CLAUDE.md, because this is one sport. Proving it for the other six needs
fingerprint dumps of all seven at engine 43 against their engine-43-era goldens, which needs a browser, so it is
queued behind the fast tier with the other two.

## 13. The fast tier: five failures so far, three of them not on the known list

At 26 tests in, five failures:

| test | known? |
|---|---|
| long careers hold the league's shape, in short (all seven) | **yes**, listed as failing on the published build too (longrun short) |
| the roster economy: revenue sharing, NIL and the transfer portal (cfb) | **yes**, listed as failing on the published build too (cfb-portal) |
| a career is its seasons' sum (nhl) | **no** |
| a career is its seasons' sum (cfb) | **no** |
| a career is its seasons' sum (mlb) | **no** |

The three unknown ones are all `test/ledger-career.js`, which is round 136's own Tier 1 work, and the round 136 entry
records it as passing: "0 off as the career opens, reloaded, after a season banked and reloaded again". So either it
regressed after that run, or that line was written from a run that did not cover this.

**It is not tonight's change.** The only source file touched tonight is `src/hockey/72_highlights.js`
(`git diff --name-only 6117318..HEAD`), so the cfb and mlb pages are built from untouched source, and the build is
deterministic (dist and dist/site came out byte-identical for all seven). A hockey drawing change cannot alter whether
a baseball career sums its seasons. For hockey specifically the change is drawing-only and already proved identical at
engine 43 and attacker-identical at engine 44.

I will still prove it rather than argue it: once the tier is done, `test/ledger-career.js` runs against the saved
pre-change build for nhl. If it fails there too, the change is cleared by measurement.

The tier prints each failure's output only in its final summary, so the causes wait for it to finish.

## 14. The phone box score, settled

`tools/_phoneover.js`, rewritten to reach the box the way `phone-shots.js` does (play the game right out, then click
the result card's game-page link) and to try scrolling each overflowing table rather than infer it:

| game | widest table | past a 390 px screen | has a scroller | a swipe reaches the hidden columns |
|---|---|---|---|---|
| pro basketball | 13 columns, 552 px | **162 px** | yes | **yes** |
| college basketball | 13 columns, 516 px | 126 px | yes | yes |
| pro football | 4 columns, 487 px | 97 px | yes | yes |
| college football | 4 columns, 487 px | 97 px | yes | yes |
| pro hockey | 6 columns | nothing over | - | - |
| soccer | 4 columns | nothing over | - | - |
| pro baseball | 12 columns | nothing over | - | - |

**Both of my earlier positions were partly wrong, and this is the measurement that settles it.**

- My original figures were right: 162 px in pro basketball, 126 in college basketball, 97 in football. Those numbers
  come back identical.
- My original conclusion was wrong: the columns are not unreachable. Every overflowing table sits in a scroller, and
  scrolling it actually moves, so a swipe reaches them.
- My overnight correction was wrong in the other direction: there is real overflow, and saying there was none came
  from a tool that measured a fallback table and then no table at all.

**Verdict: not a bug and not a release blocker.** What remains is a usability wrinkle, strongest in pro basketball
where five of thirteen columns sit off screen with nothing on the edge to say they are there. Whether to soften it (a
fade on the scrollable edge, or fewer columns on a narrow screen) is a design call for Ian, not a defect to fix.

It took three attempts to measure this correctly. The first two both reported a clean result by never reaching the
thing they were measuring, which is the same failure as the pgrep waiters and the phone shots.

## 15. The three "new" tier failures were the harness, not the game

All three were `test/ledger-career.js`, on hockey, college football and baseball. The test measured correctly and
printed `PASS`. `test/run-all.js` line 108 reads a test as passing only when its **last line** starts with `MATCH` or
`AGREE`. So the test for this round's headline feature, one ledger, had reported FAIL from the day it was added,
whatever it found. Nothing to do with the clipjoin fix: `git diff --name-only 6117318..HEAD` shows the only source
file tonight's work touched is `src/hockey/72_highlights.js`.

Fixed the last line and reran all three:

```
hockey:   MATCH every career is its seasons' sum
cfb:      MATCH every career is its seasons' sum
baseball: MATCH every career is its seasons' sum   (680 men, then 491 after a season banked, 0 off in all four checks)
```

So the tier stands at 119 of 127 passing with five failing tests, all five on the known list. Four of them the
published build fails too (cfb-portal's Group of Six, longrun's soccer late/early, polish's college bench rebounds,
boxscores' deputy keeper, fb-full's Clemson). The fifth check, boxscores' college three-pointers leader at 3.2
against a band starting at 3.2, is round 136's own and sits at the edge, not past it: over 12 seeds it reads 3.22 on
engine 43 and 3.20 on 44, which is noise, so it is open rather than a regression. That makes five failing tests but
six failing checks, and only five of the six are the published build's.

The lesson worth keeping: a new test's last line has to match that rule or the tier lies about it in the quiet
direction. Written into ARCHITECTURE.md.

## 16. Where the branch stands

Engine 44, branch `e43-ledger-ui`. Committed and pushed tonight: the clipjoin fix and its measurements, the
parse-check and phone-shots repairs, the phone shots read by eye, the universe-fingerprint finding, the fast tier, the
ledger-career harness fix, and these notes. The four scratch diagnostics (`_clipdbg.js`, `_clipdbg43.js`,
`_clipdbg_d43.js`, `_clipwho.js`) are deleted as Ian asked. Three measuring scripts are kept because they earned it:
`tools/_cliphold.js` (clip motion per seed, both builds), `tools/_drawhash.js` (every man's drawn position in a whole
game, hashed, which is the only thing that can prove a drawing change leaves old engines alone) and
`tools/_phoneover.js` (what runs past a 390px screen and whether it scrolls).

Nothing was pushed to main, nothing published, nothing sent to testers, and no goldens re-recorded.

## 17. The clipped scoreboard is pre-existing

Shot the published root build's hockey and baseball live screens the same way (`DIST=. OUT=... node
tools/phone-shots.js hockey`, then `baseball`). Both clip their in-canvas scoreboard in half at the top of the canvas
at 390px, exactly as the new build does, and baseball loses the catcher's label at the bottom on both. So it is not a
round 136 regression and it does not block this release.

It is also not costing the player anything: the page's own sticky header sits right above the canvas and already
carries the score and the clock ("Seattle 1-6 San Francisco, TOP OF THE 9TH, 0 OUT"). The clipped strip is a second
copy of what is already readable. Worth tidying one day, not now.

## 18. The five known failures, reread check by check

Matching a failure by test name is not proof it is the same failure, so I reran the cheap ones and read the lines.

```
polish      FAIL ncaab: no one with 10+ games is without a rebound (16: ... ); backup centers 2.9 rpg
boxscores   FAIL three-pointers made leader, a game (3.7-4.5): 3.2 (band 3.2-5)
boxscores   FAIL soccer: the deputy keeper starts now and then (0 starts)
longrun     FAIL scoring a game, late / early: 0.943 (want 0.95..1.05; drift)
cfb-portal  FAIL Group of Six all-conference moved 47.2%: outside 50-85%   (from the tier log itself)
```

Every one is the same check the known list names, with the same number.

fb-full's Clemson case is the fifth and it is worth naming precisely, because its printed line looks like a pass:
24 of 24 drives kept their plays, plays off the engine's spot 0, score went down 0, 42 box figures checked, 0 differ,
kept plays exactly where a clip started: true. The Clemson case is the one run with `goAll`, so its `ok` also needs
`cr.conv>=1`, at least one drive carrying on after a call. The line says 0 calls were shown with the drive up to
them, so that game never faced a fourth-down question and the "goes for it every time" case had nothing to exercise.
It is the test's own condition meeting a seed, not the game failing.

## 19. The universe fingerprint, all seven: I was wrong in section 12

Section 12 guessed that the "engine-43 universe differs" note was the goldens having been re-recorded on 44. That
guess does not survive. Re-recorded goldens would move every simulation field, not `universe` alone, and the
original observation was made at the very commit that recorded them. I should not have rewritten the note in
CLAUDE.md off one sport; the advisor caught it and I have put it back.

Dumped all seven at engine 43 off the final build and compared each against its own engine-43-era golden
(`git show 743e47c:test/golden-fast-<lg>.json`):

| page | universe, 43 era | universe, round 136 at 43 | same | other fields differing |
|---|---|---|---|---|
| football-coach (cfb) | ca22699cda1f364f | 2415f1fbfd385e56 | no | screens |
| football-coach-pro (nfl) | 09ff09f6acdd2712 | 09ff09f6acdd2712 | yes | screens |
| basketball-coach (ncaab) | 89f1a115619a5f3b | 46e938dd0b961d55 | no | screens |
| basketball-coach-pro (nba) | aba62460e0390045 | 36b3347d22ae47d8 | no | screens |
| hockey-coach-pro (nhl) | ffd688ee192d2d2c | ffd688ee192d2d2c | yes | screens |
| soccer-coach (epl) | e5235762687e0f03 | 3963e011b615345b | no | screens |
| baseball-coach-pro (mlb) | 2c8650a066f86bba | 2c436caaa2d30e2f | no | screens |

Five differ, two match. That is exactly the five the note has described since round 136 opened, so the note was
right and hockey is simply one of the two that never differed. Cause still open.

What the table does say, and is worth keeping: in all seven, `games`, `post`, `champion`, `rec`, `poll`, `heis` and
`history` match exactly. Whatever moves inside `universe` on this machine does not change a single thing the
universe goes on to simulate. That narrows the hunt to the universe's stored shape rather than the engine.

`screens` differs in all seven because round 136's interface work is not engine-gated, which is wanted: an old save
simulates identically and draws better. It does mean `screens` can never prove "old careers never change".

### Old careers are still proved, by a different route

Round 136 proved engines 41 to 43 identical to the published build by dumping both builds on this machine
(ARCHITECTURE line 656: `screens` only, all seven). Tonight's change does not weaken that, and the cheapest proof
is bytes: six of the seven pages in the final build are byte-identical to the build saved before the clipjoin fix.

```
same   baseball-coach-pro.html   same   basketball-coach-pro.html   same   basketball-coach.html
same   football-coach-pro.html   same   football-coach.html         same   soccer-coach.html
DIFFER hockey-coach-pro.html     DIFFER index.html (the landing page's build stamp line, hockey's only)
```

So six games cannot have moved at all, and hockey was proved twice: fingerprints IDENTICAL at 41, 42 and 43 against
the pre-change build, and every man's drawn position in a whole game hashed identical at engine 43 on both builds.

## 20. The drawing hash at engines 41 and 42 as well

The claim is "engines 43 and below draw identically", and I had only hashed engine 43. Two more runs close it.
`tools/_drawhash.js` had the same relative-path hole phone-shots.js had (a relative dist makes `file://` an invalid
URL and the run dies on the first page); fixed before use, which is the second time that hole has cost a run
tonight.

```
=== engine 41
site-before seed 7 engine 41: 122852 frames  att ff2e853f  def 5bed5448
site-before seed 4 engine 41: 124269 frames  att 9dabe6c   def 482dbc24
site        seed 7 engine 41: 122852 frames  att ff2e853f  def 5bed5448
site        seed 4 engine 41: 124269 frames  att 9dabe6c   def 482dbc24
=== engine 42
site-before seed 7 engine 42: 122852 frames  att ff2e853f  def 5bed5448
site-before seed 4 engine 42: 124269 frames  att 9dabe6c   def 482dbc24
site        seed 7 engine 42: 122852 frames  att ff2e853f  def 5bed5448
site        seed 4 engine 42: 124269 frames  att 9dabe6c   def 482dbc24
```

Every man's position in every drawn frame of a whole game, hashed, is identical between the pre-change build and the
final build at engines 41, 42 and 43, on both seeds. That is about 247,000 frames a run. At engine 44 `att` is
identical and only `def` differs, which is the intended scope of the change exactly.

## 21. The build stamp gap in the phone check, closed

Reading the 28 phone shots left one gap I named: the title screen's build stamp sits below the fold at 390px, so no
shot captures it, which means the phone check cannot do the release procedure's "check the title screen's build
stamp is the new one". `tools/_stampcheck.js` does it directly: open each page and look for its own version.json
stamp in the title screen's text.

```
ok  football-coach e305541   ok  football-coach-pro d59b025   ok  basketball-coach 6ef50be
ok  basketball-coach-pro d0f66fd   ok  hockey-coach-pro 040e49b   ok  soccer-coach 58272b6
ok  baseball-coach-pro c78f988
MATCH every title screen shows its own build stamp
```

(The screen uppercases it, so the check is case-insensitive. My first version compared exactly and reported all
seven missing, which is a reminder that a check reporting everything broken is usually the check.)

Also confirmed for the release: `dist/` and `dist/site/` are byte-identical page for page, and each page's own
BUILD_ID equals its version.json entry. So the stamps in the tester draft are the build the tests ran on.

The other gap is closed too. The phone run is deterministic, so rerunning it gives the same timeout decision screen;
`tools/_courtshot.js` answers every call and shoots only on a tick with no decision up. College basketball's court at
390px is clean: the in-canvas scoreboard is whole (unlike hockey's and baseball's), the court is fully in frame and
the stats read. The one thing worth noting is that at an inbound all ten men stand at centre court and their name
labels overlap each other ("Okoro" over "Corriveau", "Ford" over "Novak"). That is the men being in one place, not a
layout fault, and it clears as the play spreads out.

That makes all seven live screens read at 390px: five clean, hockey and baseball clipping a scoreboard they already
duplicate in the page header, and that clipping pre-existing.

## 22. The reported-case tests reran after the fix

`confirm-taps.js` and `regressions.js` had last run before the clipjoin fix went in, so their figures were stale.
Both reran against `dist/site`.

```
confirm-taps   MATCH 195 checks: two-tap confirms work in a browser
regressions    MISMATCH 3 of 11177 checks failed
  FAIL basketball-coach-pro.html: a payroll of 224.3 past 221.686
  FAIL college basketball: promoting the healthy backup cost strength (1703 to 1675)
  FAIL baseball-coach-pro.html: the chance shown against the engine over 5 opponents: mean 6.1 points,
       worst Cincinnati (gap 31): shows 46%, wins 35%
```

The same three, with the same numbers, as the run before the clipjoin fix, and the same three the round already has
written up: the second-apron payroll (engine 43 does it too, so it is open rather than new), college basketball's
promoted backup and baseball's shown chance (both on the published build). The published build fails 20 of 11,112.
So the fix changed nothing here, which is what the hockey-only byte diff predicted.

## 23. The release procedure's own smoke test could not have passed

Step 8 of the release procedure says to run `node test/confirm-taps.js .` against the root build. That command dies
on its first page: `file://` plus a relative path is an invalid URL. Third time tonight the same hole has cost a
run (phone-shots.js, _drawhash.js, now confirm-taps.js), and this one is in the written procedure, so step 8's
reported-case test has never actually run against the root build as documented.

Resolved in confirm-taps.js, and it passes: `MATCH 195 checks`.

The sweep: of the browser tests that build a `file://` URL, about 60 in `test/` still take the path as given. They
are fine under `run-all.js`, whose default is absolute, and only bite when someone passes a relative DIST by hand,
which is what the procedure told you to do. The tests that read the file rather than drive a browser (regressions,
polish, boxscores, golden) are unaffected. CLAUDE.md now warns about it and step 8 names `tools/_stampcheck.js` for
the stamp. The count in this section is wrong and section 24 corrects it: 60 was the number of files holding a
`file://`, and the hole was in 48 of them. Ian said fix them, and section 24 is that work.

## 24. The relative-path hole swept: 48, not 60

Ian said fix them, so they are fixed. First the number, because I had it wrong. "About 60" was the count of files in
`test/` containing a `file://` URL. Counting what actually matters, a browser test whose `file://` path comes from a
dist the caller supplies, the hole was in 48 files. Twelve more build their path from `__dirname` and never had the
hole. Two (bb-ledger, confirm-taps) already resolved.

### Proved dying first, on all 48

A fix with no failing measurement behind it is a guess. So before touching anything, each of the 48 ran the way its
own dist gets in, with the relative string `dist`: `DIST=dist node test/<x>.js` for the 27 that read the environment,
`node test/<x>.js dist` for the 21 that read argv. Wrong form and the test never receives the relative path, which
reads as a pass and proves nothing. Two at a time, killed after 25s, grepping for `ERR_INVALID_URL`:

    48 of 48 die on a relative dist

### The change

`'file://'+path.join(` became `'file://'+path.resolve(` at every site: 76 sites across 62 files, including the 12
that never had the hole (`path.resolve` on an absolute `__dirname` is the same string, so it is a no-op there and it
leaves one clean invariant instead of two rules). Nothing else changed. Measured, not asserted: strip the
join-or-resolve token from every removed and every added line of the diff and the two sets are identical, 76 lines
each way. `node --check` passes on all 62.

### The sweep missed tools/, and the invariant I wrote was false

I wrote into CLAUDE.md and the round notes that `grep -rn "'file://'+path.join(" test/ tools/` returns nothing. It
did not. My perl ran over `test/*.js` and `test/probes/*.js`, so the zero I measured was for test/ alone, and the
grep as written still found six in `tools/`. Five of those resolve their dist upstream and so were harmless. The
sixth, `tools/_cliphold.js`, took `process.argv[2]` raw and was a real seventh instance of the hole: run with a
relative dist it dies on `file://dist/hockey-coach-pro.html`, measured by running the committed copy. All six now
resolve at the goto, `node --check` passes on all six, `tools/_stampcheck.js .` still reads all seven stamps, and
`_cliphold.js` with a relative dist no longer dies. The lesson is narrow and worth having: when you write an
invariant down, run it exactly as written, not the command you happened to run.

### Proved fixed, the same run again

    0 of 48 die on a relative dist

Several printed their first `ok` lines inside the 20s window, so they reached the page rather than failing some other
way. Twenty-one printed nothing in 20s because they sim a whole match before saying anything.

### That the default path is untouched

Three ways, because this is a release branch.

1. The substitution is identity on an absolute dist, measured over every dist and page name these tests actually use:
   `MATCH all 470 join/resolve pairs`.
2. `test/fit.js` (environment form) run twice, default and `DIST=dist`: byte-identical output, `MATCH` both times.
3. `test/hk-ot.js` (argv form) run twice, default and `dist`: byte-identical output,
   `MATCH overtime is three-on-three` both times.

### Coverage of the 62 edited files

41 are in the fast tier, which ran after the edits. 19 more are in `run-all.js` but not the fast tier, and 2
(`team-page.js`, `probes/r111-pace.js`) are in neither. Those 21 ran separately on the default path, two at a time,
each with run-all's own timeout and run-all's own pass rule: **20 ok, and the 21st was my rule, not a failure.**
`probes/r111-pace.js` is a measuring probe with no verdict line anywhere in it, so a rule that reads the last line for
MATCH can only ever call it failed. It ran all eight sport-and-speed combinations clean. Second time in two days that
a check reporting a failure was the check.

### The fast tier after the edits: 119 of 127, and three of the eight are contention

Five failures are the known ones, and their check lines are byte-identical to the midnight run, diffed line by line
rather than matched by test name: `Group of Six all-conference moved 47.2%`, `MISMATCH 1 of 10083`, `(1 band out)`,
`1 check(s) failed`, `2 of 51`, and Clemson's line word for word. The only difference in all five is one elapsed
time, 64s against 74s. The three `ledger-career` failures are gone, which is the harness fix landing.

Three are new, and all three are files this commit edited, so they needed settling rather than explaining away:

- `fit.js` TIMEOUT at exactly its 900s limit, with at least four of seven games checked and every check `ok` (the
  tail holds six lines, so four is a floor). 634s at midnight. Standalone after the edit it does all seven and
  prints MATCH.
- `boxclick.js` TIMEOUT past its 1500s limit, with hockey's four checks `ok`. 96s at midnight. Standalone after the
  edit: MATCH, 35 checks, 87.6s of CPU (wall not captured separately for that run).
- `ot-wp.js` a real check failure, one sample of 901: at OT 0:41 the bar read 35% while the score shown was 135-144
  and the bar's held pair was `[135,139]`. Standalone after the edit: MATCH, 899 samples, 0 bad.

Then the control, because "it passes alone" is not the same as "my change did nothing". A detached worktree at
`2bf45b1`, the commit before the edit, with `dist` symlinked so it is the same build byte for byte, running those two
with the old `path.join` code: `boxclick.js` MATCH, 35 checks, 99.5s; `ot-wp.js` MATCH, 900 samples, 0 bad, 334.1s.
Identical verdicts and identical check counts either side of the edit. And the url each of the three opens is
byte-identical before and after, because run-all invokes all three with no arguments so each takes the absolute
`__dirname` path. The tier itself ran 1.53x slower than at midnight (6052s against 3949s) with Ian awake and on the
Mac.

So the edit is cleared. The cause is not established, and I am not going to write one down I did not measure: the
run was slower throughout (6052s against 3949s) and the Mac was in use, which fits, but that is a correlation. One
observation that does not obviously fit generic load is that `fit.js` and `boxclick.js` both stopped right after
hockey's page.

What to carry forward, neither of it this commit's doing: `boxclick.js` went from 96s to past its 1500s timeout,
which is a hang rather than slowness, and `ot-wp.js` can drop a win-probability sample. Treat a failure from either
as unsettled until a standalone rerun agrees with it.

### The worse half, closed the same day: thirteen, not twelve

Thirteen browser tests ignored DIST altogether and always read `dist/` whatever you passed: backup-reach, bb-moveup,
card-honest, fb-header, highlights, hk-moveup, hl-suspense, idb-close, kept-plan-play, reload-browser, storage-full,
team-page, probes/r111-pace. I said twelve, and the thirteenth is `idb-close.js`, which serves over http from DIST
instead of building a `file://` url, so the grep that found the others never saw it. At release time step 8 says to
run tests against the root build; these read `dist/` instead and reported a pass on the wrong build. A crash is
honest, this is not.

Ian first said leave them, then said ship anything, so they are fixed. Each now reads `process.env.DIST` and falls
back to its own `__dirname` path. Proved both ways on `bb-moveup.js` with DIST pointed at an empty directory, which
is the failure mode that matters:

- old code: `MATCH fifteen plays in a browser`, exit 0. It ignored DIST and passed from `dist/`.
- new code: exit 1, `net::ERR_FILE_NOT_FOUND` at `<emptydir>/basketball-coach-pro.html`.

With DIST unset, bb-moveup, team-page and hk-moveup all still MATCH, and with `DIST=dist/site` bb-moveup MATCHes.
One snag worth recording: the first attempt at the old-code control put the old copy at the repo root, which moved
`__dirname` and made both runs fail for an unrelated reason. The old copy has to sit in `test/`.
