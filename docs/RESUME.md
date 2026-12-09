# Resume here

Last updated: 8 December 2026, afternoon (rounds 139 and 140 are live on main; round 141 measuring).

**Phase 1 (reconcile the triage) is DONE, 20 minutes early.** Tier 1 went from 16 open items to 7, and nine
are marked CLOSED in `docs/FEEDBACK-2026-12-04.md` with the test and the time that settles each, all from
tonight's tier run and no new runs: two win percentages (`one number before the game`, 101s), postseason and
past game pages (`every played game opens its own page` 157s, `a played card on the Scores screen opens its
own game` 128s), the call-card misclick being graded (`a tap where a live control was is not a call` 244s,
`a live plan change takes two taps` 63s), soccer's "suspended" injury (1s), the online board's name rule
(1s, and it was the one item not to ship another build without), the board verdict (48s), two win targets
(48s plus round 141's own read), the objective card (10s) and the bowl text (14s). Of the seven left, three
are Ian's design calls or engine-gated and out by tonight's defaults (the baseball injured pitcher, the
board objective against the billing, the power rank), one does not reproduce (the attribute arrows), and the
other three are batch items 6, 7 and a new probe candidate, "injury status contradicts itself".

## The overnight plan, 8 to 9 December (Ian going to bed about 22:50)

**Revised at 23:05, after Ian asked whether that was really all a night holds. It was not: the first version
spent 3.5 of 9 hours on real work. The gate is what is fixed (tier 75 minutes, release steps about an hour,
so 2h15 whatever the batch carries), and the batch is what scales. Ten items, ordered, built in order, cut
from the BOTTOM at the 03:30 freeze rather than letting the freeze slip. Every one is either already measured
or a missing feature, so none of them can come back "does not reproduce" the way today's four picks did.**

The order, most valuable first, with why each is certain:

1. **The plan row clear of the fixed bar** (open question 13). Measured: 28 of 47 plan buttons have their
   centre under one of the bar's own buttons, six of seven sports, soccer all 14.
2. **Highlights and speed do not stay where you put them** (Tier 4). A settings-persistence fault, which a
   test can state exactly: set it, play on, read it back.
3. **Wrong or misleading labels** (Tier 3). A wording sweep read off the rendered screen, cheap per sport.
4. **Play credit is wrong in football** (Tier 3). Measured against the ledger the panel already keeps.
5. **Late-call grades contradict the table shown, in hockey** (Tier 4). A contradiction between two things on
   one screen, which is the cheapest kind to prove and to fix.
6. **The two-tap armed state** (open question 11), the likeliest cause of Grokbot's "the plan played was not
   the plan selected". Default answer applied: make the armed state louder, do not drop the 250ms floor.
7. **Hockey's goal log order against the clock** (Tier 1).
8. **A replay of another game opens on the key moments** (Tier 3). Small.
9. **The 4th-down go percentage ignores field position** (Tier 4), only if it needs no engine gate; if it
   does, it is out tonight by the no-engine-change default.
10. **Around-the-league scores while you play** (Tier 3), the one feature-sized item, and the first to be cut
    if anything above it overruns.

Items 2, 4, 5, 7 and 9 get a probe on the published build before they are built, not to ask whether they are
real but to get the figure the fix is measured against. Anything whose probe comes back clean is recorded as
not reproducing and the next item down takes its place.

Anchor: **round 142, the phone's mid-game plan row**, open question 13 in the triage. Already measured, so it
cannot fail to reproduce: 28 of the 47 plan buttons seen on screen through a played game have their own centre
taken by one of the fixed bar's own buttons, in six of the seven sports (soccer worst, all 14, nine at once).
The probe exists, `tools/measure/plan-row-reach.js`. Round 107's `pointer-events:none` on the bar covers a tap
in its fade or its gaps and cannot cover the row sitting behind a button. My default design answer, applied
unless Ian overrules: keep the row clear of the bar's height. Not moved into the bar, which costs bar height on
a 664px phone, and not left alone.

Clock, budgeted backward from 08:00 on measured times (the tier was 4520s tonight, not two hours; release
steps 4 to 9 took about an hour):

- **22:50 to 23:40. Reconcile the triage, by reading not probing.** `one-number.js`, `susp-row.js`,
  `bowl-gate.js`, `game-page.js`, `objective-card.js` and `board-post.js` are all registered in the tier that
  passed tonight, so the Tier 1 items they cover are closed on that evidence, from tier141.log and
  ARCHITECTURE, with no new runs. The file is five rounds stale and that staleness is how round 139 was wasted.
  This is the night's first deliverable and it lands whatever else happens.
- **23:40 to 00:30. Measure the candidates that have no test, timeboxed.** Hockey's goal log order against the
  clock; football's play credit; and the armed state of the two-tap plan button, which is the likeliest
  explanation of "the plan played was not the plan selected" (open question 11). Each probe is a counted group
  that FAILS if its case was never constructed. Anything not reproducing by 00:30 is out of the batch and
  recorded as not reproducing, the way today's four picks were.
- **00:30 to 03:00. Build the batch** in the order above, one rebuild, one golden pass. Ten items in two and
  a half hours is 15 minutes each including its test, which is only honest for the small ones: the order is
  the plan, and the bottom is what goes when the clock says so. A commit per item, so any one can be reverted. A test per item that
  fails on the published build.
- **03:00 to 03:30. Code freeze**, last commit, nothing written to `dist/` after this: `run-all.js` builds from
  `src` when it starts, so a build mid-tier swaps the pages under it.
- **03:30 to 04:50. The fast tier**, nothing beside it.
- **04:50 to 06:00. Release steps 4 to 9** to the branch: old careers, phone shots, the root copy and its
  byte-compare, the smoke tests, the notes.
- **06:00 to 08:00. Slack.** Room for exactly one fix and a second tier if the tier turns up something new.

**The fallback, decided now rather than at 06:00:** if the tier finds a new failure that is not fixed by
**06:15**, push the branch WITHOUT copying to the root, and say so plainly in the morning note. A half-released
round is worse than an unreleased one.

**Defaults I am applying unless Ian says otherwise**, because he cannot answer at 3am:
- **No engine change.** `ENGINE_NOW` stays 45. The "build engine 46" approval was for round 139's calls work
  and does not carry to this.
- **The baseball injured-pitcher fix stays out** (open question 12, 57 of 740 box scores, every one a starting
  pitcher). It has to be gated on engine 45 and wants a calibration run, so it needs his engine decision.
- **The power rank between seasons stays as it is** (open question 10): it is a design call, not a fault.

**Two things only Ian can do, and the first changes the night's measurements:**
1. **Merge round 141** before bed: `git checkout main && git merge --ff-only round141 && git push origin main`.
   If he does not, the root pages are ef11c90 and unpublished, so `tools/fp-dump.sh .` is no longer the
   published baseline and step 4 has to dump a `git archive origin/main` extract instead. Either way works; the
   merge is cleaner and puts the mini-bar fix live.
2. **The heartbeat.** He cancelled it himself tonight, so it does not come back without his word.

## Running
Round 142, the anchor, BUILT and being re-measured. `DIST=dist/site node tools/measure/plan-row-reach.js`,
background id b0pd7enf9, log /private/tmp/claude-501/s/085514742691/scratchpad/planrow-after.log.

**Tonight's baseline, and a correction.** The figure I had been quoting, 28 of 47, is the older run's. Read
again on tonight's build: **18 of 43** plan buttons have their own centre taken by another control at some
point, in five of the seven sports. cfb 3 of 3 buttons (39 of 76 samples, reaching Pause, Next drive, Skip to
next call), nfl 3 of 3 (47 of 47), ncaab 3 of 9 (5 of 23, reaching Slow and Very fast), nba 4 of 9 (up to 29
of 29), epl 5 of 14 (32 of 120). Hockey's five are only ever drawn below the window, and baseball draws no
plan row at all in 334 samples. The bar sits 529-664 at 390px, and the page is at scroll 0 with 347 to 639px
of scroll left, which is the whole fault: the row IS reachable, by scrolling, and at the resting scroll it is
behind the bar's own buttons.

**The first version of the fix made it WORSE, 18 of 43 to 33 of 49, and the measurement is the only reason I
know.** `scrollIntoView({block:"end"})` lands the row's bottom at the viewport bottom less its
`scroll-margin-bottom`, and that margin was `calc(var(--barh,96px) + 12px)`: `--barh` reads 96 while the bar
measures 135 tall, so the row landed with its bottom at about y=556, inside the bar's band of 529 to 664. It
also pulled the row on screen far more often (cfb 76 samples to 293, nhl 7 to 416), so it turned a row that
was mostly below the fold into a row that is mostly behind the bar. This is round 141's own mistake wearing
different clothes: a bar's height taken from a variable instead of from the bar in front of you. The CSS rule
is reverted and `planRowClear()` now scrolls by what the two rects say, `R.bottom-(B.top-8)`, bounded by the
scroll actually left, and does nothing when there is none.

**Item 1, after the advisor caught four things the 0 of 55 did not cover.** The reach probe only asks whether a
plan button's own centre reaches itself. It says nothing about what the pinned block covers, and the goldens'
MATCH is not evidence either way because the golden walk never draws a live plan row.

- **What it cost, measured (`tools/measure/planrow-cost.js`, new).** Pinning the whole `.liveplan` block was
  too much: the block is 318px in hockey and 300px in soccer at 390px, which with the 135px bar left the game
  itself 203px of a 664px window. So only the plan BUTTONS are pinned now (`.planpin`), not the guide note, the
  label, the subs, the extras and the Highlights row. Pinned row 48 to 61px, free window 460 to 473px in all
  seven.
- **It had no background at all**, so the game scrolled straight through the buttons. `.liveplan` has no rule in
  `src/_head.html`; the bar's own Skip button carries `background:var(--ink)` for exactly this reason (round
  107). The pinned row is opaque now, measured `rgb(16, 19, 28)` in all seven.
- **It ran at every width on one measurement.** At 1024px the bar measures fixed too (110px), so sticky is right
  there as well, but `body{padding-bottom:0}` says not to assume it: `planRowClear()` now sets nothing unless the
  bar's computed position really is `fixed`.
- **The shape is better for the goldens too.** The only moving part is the bar's measured height, published as
  `--planbot` on `<html>`, so nothing inside `#app` changes; the look is one CSS rule and one class in the
  template.

The cost probe's own guard earned its place twice: it FAILED all fourteen readings first time, because it
measured at a call, and the plan row only exists in the non-call live view (`livePlanBarHTML` is spliced into
`liveView`, not `liveCallView`).

Three versions before that, and the first two are why the measurement is not ceremony: v1 (`scrollIntoView`
with a margin off `--barh`) made it WORSE, 18 of 43 to 33 of 49, because `--barh` reads 96 while the bar
measures 135; v2 (scrolling by the two rects) held at 33 of 49, because a one-shot scroll is undone by the next
render and the live view redraws several times a second; v3 is sticky, which is the only shape that can hold,
since in-flow content under a fixed bar is behind it at SOME scroll by construction.

**The narrower pin measured WORSE, 27 of 43, and the reason is structural.** A sticky element is confined to
its own parent's box, so a row pinned INSIDE `.liveplan` rides only while `.liveplan` is itself in view and
goes under the bar with its parent. The whole-block version got 0 of 55 precisely because its parent spans the
page. So the buttons' block now sits at that same level: `livePlanBarHTML()` emits three siblings, a
`.liveplanhead` (guide note and label, in flow), a `.liveplan.planpin` holding only the buttons (sticky), and a
`.liveplantail` (subs, extras, Highlights, in flow). The function is rewritten rather than patched, because the
first attempt put the split inside the `live.h2h` conditional, which would have left the head unclosed in a
head-to-head game.

**The four geometry tests, run alone on the pinned build:** `confirm-taps` MATCH 195 checks, `phone-live` MATCH
26 checks over 68 mini-bar positions, `score-visible` MATCH. `plan-chosen` MISMATCH with its own empty-group
guard, "the chosen check never ran (chosen 0, covered 0, mid-game confirm 0)", so it pressed nothing: that is
the next thing to settle, and it must be checked against the pre-change build before it is blamed on this fix.

**The three-block version measured 18 of 43, exactly the untouched baseline, because of my own selector.**
The CSS rule was `.liveplan .planpin`, a DESCENDANT selector, and after the rewrite `planpin` sits on the same
element as `liveplan`, so the rule matched nothing and the row never went sticky at all. The cost probe read
`.liveplan` as its fallback, which is now the 13px head block, and reported "position static, background NONE"
about an element that was never meant to be pinned. One selector, two misleading numbers, and the only reason
either was caught is that both probes report the element's computed position and background rather than
assuming the rule applied. Rule is `.planpin` now, in the CSS and in both readers.

**With the pin genuinely applying, reach read 17 of 46, and the detail says what they are: not the plan
buttons but the SUBS and the acts.** "Kelly for Roux (centre" covered in 57 of 76 samples reaching Pause,
"Payne for Bruno" the same, soccer's "Press higher" and "Go direct" in 19 of 76. Those sit in the tail, in
flow, and slide under the bar exactly as the plan row used to. The probe counts every mid-game control in that
block, which is right: a player taps subs under time pressure too. And it explains v3's 0 of 55 honestly, which
I had read as a cleaner result than it was: it scored 0 because it pinned the subs and acts along with
everything else, at the price of 300 to 318px of pinned height.

So the trade is screen height against covered controls, and the middle version was unmeasured until now:
- **v3**, pin the whole block: 0 of 55 covered, pinned 300 to 318px, game left 203px on hockey.
- **v5**, pin the plan buttons only: 17 of 46 covered (the subs and the acts), pinned 55 to 68px, game 453 to
  466px.
- **v6**, running now: pin every control a player TAPS (plans, subs, acts) and leave the guide note, the label
  and the Highlights row in flow, since those are read rather than tapped. Background id blcktwf4h,
  planrow-after6.log.

**v6 is the version: 0 of 55 covered, and the height is honest.** Pinned block 55px in both footballs, 100px
in baseball, 162px in both basketballs, 240px in soccer, 258px in hockey; the game keeps 466, 421, 359, 281 and
263px of a 664px window. Sticky and opaque in all seven, at 390px and at 1024px. Better than v3 on both counts,
because v3's 0 of 55 came with 300 to 318px pinned: the guide note, the label and the Highlights row stay in
flow here, since those are read and not tapped.

The three measured versions, for Ian's open question 13:
| version | covered | pinned height | game left (hockey, the worst) |
| v5, plan buttons only | 17 of 46 | 55 to 68px | 464px |
| v6, every control a player taps | **0 of 55** | 55 to 258px | 263px |
| v3, the whole block | 0 of 55 | 300 to 318px | 203px |
v6 is in the build. It is a layout change on every sport's live screen and it is reversible: one CSS rule
(`.planpin`) and the three-block split in `livePlanBarHTML()`.

**`plan-chosen`'s failure was my invocation, not the test and not this change.** It reads `argv[2]` as a sport
filter (line 29), and I passed `dist/site` as that argument, so every game was skipped and the empty-group
guard fired honestly: "chosen 0, covered 0, mid-game confirm 0". Run as it takes its arguments, `DIST=dist/site
node test/plan-chosen.js`, it reports **MATCH 449 checks (chosen 320, covered 87, mid-game confirm 42)** on the
v6 build, the same 449 round 141 recorded. The clue was that it failed identically on the unchanged root build:
a real regression cannot reproduce on a build that does not contain the change. Worth remembering as the
cheapest check there is, and the second time tonight that running something against two builds settled in one
step what reading it would not have.

**All seven fast goldens moved**, which also corrects an assumption the advisor and I shared: the golden walk
DOES draw the live plan row. The earlier MATCH came from a version with no template change, only JS inline
styles. v6 turns one div into three inside `#app`, so a move in `screens` is expected and the project's notes
say to budget a re-record for exactly this. Proving it display-only first (every other field identical), then
re-recording fast AND full goldens ONCE at the freeze rather than now, since items 2 and 3 may touch markup
too: one golden pass per batch is the rule.

**Display-only is proved, field by field:** every sport's golden check reports `differs: <team>#1 season 1
screens` and nothing else. So `games`, `post`, `champion`, `rec`, `poll`, `heis`, `history` and `universe` are
untouched in all seven and the move is the markup it was meant to be. Fast and full goldens get re-recorded
ONCE at the freeze, with the note, not now: items 2 and 3 may touch markup too, and one golden pass per batch
is the rule.

**The new tier test, `test/plan-reach.js`, and a trap I walked into while writing it.** Its first version gated
the whole measurement on `.planpin` existing, which is the flag-keying trap CLAUDE.md records twice: run on the
pre-change build it said "MISMATCH nothing was measured" for all seven, which is a failure for the wrong reason
and would have passed as proof-of-failure if I had read the verdict instead of the line. Fixed to gate on the
controls themselves, which both builds draw, and to measure the pinned height only where a pinned block exists.
The test checks two things, because round 142 got each of them wrong in turn: every mid-game control
(`data-midplan`, `data-midsub`, `data-midact`) reachable at its own centre, on-screen rects only, and the pinned
block under a 280px ceiling at 390px so it cannot silently grow back to the 318px version that cost hockey two
thirds of its window.

**`test/plan-reach.js` is honest and registered in the fast tier.** On the root build it FAILS on the fault
with the buttons named: nba's "Tight rotation" reaching Pause, "Usual rotation" reaching Next stretch, nhl's
"Clog it up" reaching Next five minutes, "Pour it on" and "Lock it down" reaching Skip to next call. On v6 it
reports **MATCH 687 checks** across all seven, pinned blocks 55, 55, 162, 162, 258, 240 and 100px. On the root
build it also reports mlb as measuring nothing, which is right: that build never draws a plan row on screen in
baseball at all (0 of 334 samples), and v6 measures 35 centres there.

Writing it took two goes at the same class of mistake, both caught only by running it on the build that should
fail: gating the measurement on `.planpin` (the fix's own flag), and then ticking the game in one tight evaluate
loop with no waits, so no timer fired, the DOM never re-rendered, and six of seven sports reported "no plan row
drawn" on the build that has the fault. A test that has never failed on the old build is an assertion, not a
measurement.

**Item 1 is done** bar two things that belong to the batch, not the item: the fast and full golden re-record at
the freeze (display-only is proved field by field, `screens` the only field that moves in all seven, zero
non-screens fields), and a phone shot of a live screen on v6 for the eyeball check.

## Next action
**Round 141 is under way on branch `round141`** (Ian: "Yes, start it"). The measurement and the fix are both
done, built and committed (`b7450b0`); what is left is the release steps below, and the merge onto main is
Ian's.

### What the measurement says
`tools/measure/bar-cover.js` over all seven sports, every Highlights mode each sport's own Settings row
offers, at ticks 3 and 10, reading only the app's OWN resting scroll (a fixed bar covers something at some
manual offset in every sport, so a scroll position I pick decides nothing). 56 states:

- **The call card is the bigger fault and it is in the default setting.** Soccer under `goals`, `key` and
  `all` at tick 10 rests the card at top 0 with the bar's bottom at 33, so the bar covers the card's whole
  first 33px. College basketball does the same under `full`. 4 states, worst 33px.
- **The field:** hockey 11px in the default mode and 18px under `full`, baseball 18px under `full` only.
  5 states, worst 18px. No DOM element sits inside the field, so what is hidden there is drawn on the canvas,
  which is why nothing in the tier sees it.
- **One cause for both:** the app scrolls with `block:"start"` (`src/core/99_app.js:177` brings a new call
  card to the top), which lands the target at viewport top 0 while the fixed bar owns 0 to 33.
- **Not a regression, and round 140 did not shrink it.** `tools/measure/shot-state.js` against the 0ee9cff
  pages reads the same numbers as the new build: field top 15 hockey, 15 baseball, 39 soccer, 39 basketball,
  bar bottom 33 in all four. The "round 140 made it smaller" sentence was wrong and is corrected in
  ARCHITECTURE.md and here.
- **Three of my own probes were wrong first.** Scrolling in my own 30px steps never reaches the scroll the app
  itself sets, and two probes reported zero because of it; the third read the wrong tick, because phone-shots
  writes `3-live` twice and the saved file is tick 10, not tick 3.

### Built and measured
Two parts, because the first alone did not do it.
1. `.callbox,.wtop{scroll-margin-top:40px}` in `src/_head.html`, unconditional. The app scrolls a new call
   card to `block:"start"`, which lands its top at 0 under a fixed 33px bar. It must not read the bar's own
   height: at the moment the scroll runs the bar is still off, so the height is 0. Built that way first, it
   moved the overlap by 6px and left both faults. (It also reached for `--barh`, which already exists and is
   the bottom action bar's height, so that version was reading the wrong variable as well.)
2. In `miniBarShow`, the bar is suppressed in exactly the states where it would cover the live field. Part 1
   alone left Full match broken, where the field is tall enough to rest under the bar on its own: 18px over
   the rink, 21px over pro football's. The bar exists to replace a score that has scrolled away, so where the
   field it would cover is on screen it is replacing nothing. Only the overlapping states change.

Measured, `tools/measure/bar-scrolls.js` over seven whole games in the default mode, 146 readings: the bar
covered the field at 5 and the call card at 6 before, 0 and 1 after, and "Your call" is no longer hidden in
any sport. `test/phone-live.js` gained a third group that reads the app's OWN resting positions rather than
scroll offsets a test picks: MATCH 26 checks on the fix, MISMATCH with 7 failures on the published build.

The seven fast goldens on the fixed build: all seven MATCH. Nothing the walk draws moved, as expected for a
CSS rule plus a class toggle on an element that lives on `document.body` rather than inside `#app`, but it is
checked rather than assumed.

### I picked four, and none of them reproduces
Ian said "you pick four". I picked from Tier 1 and Tier 3 of the triage, measured each on the published build,
and all four came back clean. Recorded so nobody picks them again:

1. **Attribute arrows run into the number** (Instinct). Does not reproduce. `tools/measure/attr-arrow.js`
   walks a full season and commits the summer, which is the only state where any attribute has moved; 29 of 29
   moved attributes draw the value at 15px and the delta at 11px, coloured, with a 5px gap. The rendered text
   does read "19&#9650;1", and that is what my probe flagged first, but it is an artefact of stripping the
   markup rather than anything on the screen.
2. **"The rest of X" wording** (Ian). No sport's team screens contain the phrase.
3. **Empty postseason "No game today" rows** (Ian). 0 rows in all seven.
4. **Two win targets on one page** (Muse). No page named two different win numbers.

Items 2 to 4 were read on a fresh career, which is a weaker check than item 1 got: each would need its own
constructed state to be called closed, and they are NOT marked closed in the triage on this evidence.

Three probes of mine had to be thrown away first, all the same mistake in different clothes: a state that was
never constructed reads exactly like a pass. 900 advances inside one `evaluate` never finish a season; 500
with waits do not either, because the year only moves when the offseason is COMMITTED (`openOffseason` then
`commitOffseason`, which is what `test/golden.js` does and what I should have read first).

### Releasing round 141 alone (Ian's call, "Ship it alone")

**Steps 6 and 7, the root pages: DONE.** `cp dist/site/*.html dist/site/version.json .`, then both
byte-compares printed nothing: every root page equals its dist/site original, and every dist/*.html equals
its dist/site twin. version.json's seven stamps match each page's own BUILD_ID exactly (football-coach
ef11c90, football-coach-pro ffafcff, basketball-coach 37c273b, basketball-coach-pro 403c01e, hockey-coach-pro
4041cde, soccer-coach 6b70dad, baseball-coach-pro 771da3f; index.html carries no BUILD_ID, as the landing
page never has).

**Steps 8 and 9: DONE.** The smoke tests: `node tools/_stampcheck.js .` MATCHes, all seven title
screens showing their own stamp, which the phone shots cannot see because it sits below the fold at 390px.
`node test/confirm-taps.js .` MATCHes over 195 checks. `DIST=. node --max-old-space-size=8192
test/regressions.js` against the root build: MISMATCH 3 of 11183, and the three FAIL lines are word for word
and number for number the three round 137 proved pre-existing against the recovered published build (pro
basketball's payroll 224.3 past 221.686, college basketball promoting the healthy backup costing strength
1703 to 1675, baseball's shown chance against the engine, mean 6.1 points, worst Cincinnati 46% against 35%).
Nothing new. The notes are in ARCHITECTURE.md's round 141 entry, and round 140's "open phone finding" bullet
is marked CLOSED there.

**Step 5, the phone check: DONE.** `dist/phone` emptied to 0 files first, then
`DIST=dist/site node tools/phone-shots.js`: last line `SHOTS 28`, 0 MISSING, 28 files written in this run.
All 28 read by eye. The seven live screens are the fix's own surface and they read as the measurement said
they would: hockey, baseball, basketball-pro and soccer draw their own scoreboard chip at the very top of the
field with no bar over it, both footballs show the field clear, and college basketball, which is at a call,
draws the bar with the call card wholly below it and "YOUR CALL" legible. Nothing cut off, no text overflowing
its row, the box scores readable without zooming.

One thing the eye could not settle, so it was measured (`tools/measure/decision-card.js`, new): soccer's team
page draws its "NEEDS A DECISION" card starting exactly at the fixed bottom bar's top edge, 146px of it under
the bar at rest. The probe reads the card against the bar on BOTH builds and then scrolls to the end: the page
scrolls 2849px, the card clears the bar completely once scrolled, and the published root pages give the same
numbers to the pixel (barTop 550, cardTop 550, hidden 146, 0 after scrolling). So it is the fold, not a
clipped card, and round 141 did not touch it.

**Step 4, old careers: DONE, and cleaner than any round since 136.** `tools/fp-dump.sh` at JOBS=4 on both
builds, engines 41, 42, 43, 44 and 45, seven games each, 35 dumps a side: `tools/fp-compare.py` reports
IDENTICAL for all 35 pairs, every field (year, games, post, champion, rec, poll, heis, history, universe,
screens). The published side is the root pages, BUILD_ID d44150f, and the new side dist/site, ef11c90.
The dumps were checked for substance before the verdict was believed, because an errored dump is small and
two of them would compare equal: all 70 files parse, each holds its one case with all ten fields, no blanks.
The file sizes differ (390 to 758 bytes) only because golden.js appends its own MATCH or MISMATCH line.
`universe` matching in all seven is new: it has differed in five since round 136. That is what a CSS rule
plus a class toggle on an element outside `#app` should do, and it is measured rather than assumed.

**Step 3, the fast tier: DONE.** 158 of 162 passed, 4520s, log
/private/tmp/claude-501/s/085514742691/scratchpad/tier141.log. Four failures, which is round 139's known
list. `fb-full.js` is readable in the tier's own log and is the same football-coach Clemson case ("24 of 24
drives kept their plays, 0 calls shown with the drive up to them, box 42 figures checked, 0 differ"), with
Alabama, Denver and Seattle passing in the same run. The other three (`longrun.js --short` 1 band out,
`polish.js` 1 check, `boxscores.js` 2 of 51) keep only run-all's six-line tail, so they are being rerun
standalone, and all three read as the known check, not a new one behind a known name:
`longrun.js --short` is `scoring a game, late / early: 0.943 (want 0.95..1.05)`; `polish.js` is
`ncaab: no one with 10+ games is without a rebound`, 16 college bench men, the same count round 139 recorded;
`boxscores.js` is its two known ones, the college three-point leader at 3.2 against a band starting at 3.2
and soccer's deputy keeper at 0 starts. So all four failures are round 139's list, read check by check.
`boxscore.js` (a different test from `boxscores.js`) passed. One hazard worth recording: the scratchpad still
held a `re-boxscores.log` from 05:47, and a reread before the sequence reached that test would have been the
old file, which is the phone-shots trap in another costume. Checked by mtime (14:53) before reading.
The one item is the mini-bar fix. Steps, in the order CLAUDE.md sets:
1. Build the site from the tested source: DONE, and the build is current with `src/` (checked by mtime).
2. Parse-check every page: DONE, ok on all seven.
3. The fast tier: RUNNING.
4. Old careers, engines 41 to 45 against the published build, field by field.
5. Phone shots, `rm -f dist/phone/*.png` first, then read all 28 by eye.
6. Copy dist/site to the root, byte-compare both ways, check the stamps against version.json.
7. Smoke the root pages: `_stampcheck.js .`, `confirm-taps.js .`, `DIST=. regressions.js` with
   --max-old-space-size=8192, a 5400s timeout and nothing beside it.
8. Notes, commit, push the branch. The merge onto main is Ian's.

### Where round 141 stands
The mini-bar fix is built, measured, committed and pushed (b7450b0), and it is the only item in the round.
The batching rule exists so the two-hour tier is paid once for four to six items rather than once each; with
one real item the tier costs the same either way, so the choice is to ship this alone or to add something
substantial. The remaining open triage is mostly Tier 4 and Tier 5, which is engine and feature work, not
display polish: that is a direction for Ian to set, not for me to pick.

No tier has been run.

## Round 138: released to the branch, waiting on Ian
Branch `round138`, release commit `389abc0`, commits through `0ee9cff`. Build stamps:
cfb a5a546f, nfl 859d939, ncaab 9baf9d8, nba 950abf9, nhl ce0c8d7, epl c8b1a64, mlb 0d8b015.

The only source change in the round is one line: `ENGINE_NOW` 44 to 45 in `src/core/20_engine.js:18`.
No drawing code was touched, so every phone finding below is pre-existing by construction.

Done and measured: full goldens 7 ok / 0 FAIL; the staleness check agrees 7/7 over 70 per-field
hashes; the fast tier 153 of 159 at 4330s against round 137's 4289s baseline; engines 41 to 44
fingerprints 28 of 28 identical; parse-check ok all seven; version stamps agree; the root copied and
byte-compared; phone shots SHOTS 28 / 0 MISSING, all 28 read by eye.

Smoke on the released root pages is now complete (it had one gap overnight, since closed):
- build stamps MATCH
- two-tap confirms MATCH 195 checks
- `DIST=. node test/regressions.js` MISMATCH 3 of 11183 checks, and the three are the three round
  137 proved pre-existing: pro basketball payroll 224.3 past 221.686; college basketball promoting
  the healthy backup costing strength 1703 to 1675; baseball's shown chance against the engine,
  mean 6.1 points. Nothing new.

**Ian's step, when he wants it:** `git checkout main && git merge --ff-only round138 && git push origin main`.
Never mine.

### Five pre-existing 390px faults found by eye, not yet fixed
1. The celebration banner is centred on the viewport, so on a phone it lands over the list below the
   field and obscures text (nfl "DENVER SCORE!", nba "WASHINGTON" run banner, mlb "HOME RUN!").
2. Box-score columns run past the right edge in six of seven; hockey alone fits. They are NOT
   clipped: the tables sit in an `overflow-x:auto` wrapper (`src/core/96_moments.js:209`) so the
   content is reachable by dragging. My earlier claim that four of seven clip was wrong and the
   corrected probe (`tools/measure/box-overflow.js`) reports 0 clipped in all seven.
3. Section labels sit flush to the left edge with no padding. The letters are whole; my earlier
   claim that they "lose their first letter" was also wrong.
4. The in-field mini scoreboard is cut by the panel's top edge (nhl, mlb).
5. Soccer's team page draws an empty "NEEDS A DECISION" box under the action bar.

## Round 139: what the in-game calls are worth, and why nothing was built
Ian approved "build engine 46". **No engine change was built: the measurement says nothing in the
call machinery is broken.** `ENGINE_NOW` is still 45 and no file under `src/` was touched this round.
The full report, with the data, is `docs/round139-calls/FINDING.md`.

The answer, measured: the prep call before kick-off is the biggest decision in the game, and
following the scouting report already pays in every sport. Win-probability points a game for
following it, payoffs at n=48 a sport: mlb +10.45, nfl +6.03, cfb +4.94, nba +4.20, nhl +3.56,
epl +2.62, ncaab +1.81. A right plan gains 5.4 to 15.5 points and a wrong one costs 3.1 to 7.3, so
about two to one, which is the round-43 design ("a guess comes out even").

Three things ruled out, each with a run:
- The counter layer is perfect, not weak: the option countering what the opponent ACTUALLY did is
  the EV-best option in 48 of 48 states in every one of the seven sports.
- Following the report lands on the best option exactly when the report is right and never
  otherwise, in all seven. So the whole question is one number, the report's accuracy, 58 to 77%.
- The gate is not the defect: over 460 call states recall is 93 to 100%, and the kinds it suppresses
  really are worth nothing. Round 49's `NEVER_ASK` list is vindicated on today's build.

The one tunable number is `favW` (football `FB_FAVW3=5`, hockey `HK.favW=5`, basketball `BB.favW=4`,
soccer `SC.favW=7`). The dose table is `docs/round139-calls/dose-table.txt`. **My recommendation,
not a decision: leave it alone.** Following the report already pays, and the gap the testers felt is
that nothing on the screen says the prep call is the biggest decision of the night or what following
the report is worth. That is design and wording, and it is Ian's.

I was wrong three times before this, each with a confident figure behind me: that calls beat the
plan 20.8 to 12.0 (a greedy best-of-N over one shared stream selects the luckiest future, not the
best decision); that the options were near-equal in EV (the same 56 games, read the other way); and
that the report was no better than chance in four sports at 83% against 46% (12 states a sport,
which cannot separate 50% from 63%). I had a build of the counter constants ready to start when the
n=48 run came back and said that layer is perfect. `FINDING.md` records all three.

## Grokbot's goal 3: reproduced and fixed (the only source change this round)
Not an engine change. With Highlights set to Full, pressing Watch on YOUR OWN game's page ran the
playback at the key moments instead: `hlMode()` (`src/core/97_highlights.js:8`) prefers `watch.hlm`,
and the game page's Watch button (`src/core/99_app.js:4544`) set it from an allow-list
`["goals","key","all"]` that omits "full" and "off", with no test for whose game it was. The Scores
and digest button already had that test (`if(!x[2])`), added in round 137 beside Ian's own rule:
another club's replay opens on the key moments, "your own game is untouched: you chose its level".
So one of the two buttons had been breaking a rule the other kept. The fix gives both the same
shape; nothing changes for a player on goals, key or all, which pass the allow-list either way.

`test/hl-setting.js`, in the fast tier, sets the preference through the real Settings control and
clicks the real card and Watch button, and asserts `watch.other===false` so the own-game case is
proved to have run. It now covers Off over all seven sports as well as Full over the three that
offer it: MISMATCH 89 checks on the published build, all ten own-game cases failing there, and
MATCH 89 after, 64s alone. All seven fast goldens MATCH on the fixed build. Seven pages rebuilt,
parse-check ok all seven.

The fix is a reversal for your own game, which is why it is Ian's call and item 1 of Next action.
`test/gamepage-click.js` was written to round 136's rule and failed in the tier on the fixed build,
in soccer alone; it failed alone the same way, and the cause is that soccer is the one sport whose
first played card on Scores is the player's own game. Nothing regressed, and that check is now
scoped to another club's game.

My headless probe had called this setting "already built", and it was checking `S.watchMode` and
`S.watchSpeed` rather than `S.highlights`, and never drew a card. `S.highlights` does hold: 183
checks over five games and every call answered in all seven, no drift. The screen does not follow
it. A state probe cannot see this class of fault, and I reported it as settled before the advisor
made me qualify it.

## Standing rules
Never push to main, never publish, never merge: Ian does those. Test runs capped at four workers and
two browsers. Nothing runs beside a tier. Verify by measurement, not by reading code.
