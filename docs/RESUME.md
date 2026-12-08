# Resume here

## Round 138, engine 45 bump (branch round138, latest commit 1c348d4)

Done and measured:
- ENGINE_NOW 44 to 45 in src/core/20_engine.js:18 with the round-138 comment segment. Rebuilt all seven.
- cfb-portal: Group of Six all-conference movement 47.2% FAIL to 59.7% MATCH over 10053 checks against the real
  70.5% and the 50-85% band. Power Four 22.6% to 22.1%, inside its 10-40 band.
- Old careers: engines 41 to 44 fingerprints 28 of 28 IDENTICAL against the published build. The new build forced
  to ENGINE_NOW=44 is byte-identical to the released build at 44. tools/_engmarket.js MATCH: a career already
  under way sees the next winter unchanged and the winter after it different, so a tester keeping an engine-44
  career is not disturbed mid-season.
- Change attribution, field by field: hockey and soccer move `universe` alone (universe carries engV); college
  football moves 99 of 141 per-field hashes, which is the rule doing its work.
- Seven FULL goldens re-recorded on the engine-45 build, 7 ok and 0 FAIL, and the staleness check passes in all
  seven: each full record's first season matches its fast record's only season field for field, 70 per-field
  hashes compared. Round 137 had six of the seven stale at this point, so this is the pair being sound rather
  than a formality.
- Seven fast goldens re-recorded on the engine-45 build. Two of them (nfl, ncaab) are already in 1c348d4, which
  landed between the two waves of that run; the other five are staged. All seven carry the engine-45 note.

My own mistake, written down so it is not repeated: the FIRST attempt at the seven full goldens died silently.
The script passed the note text inside a single-quoted `sh -c '...'` string and the notes contain apostrophes
("star's pull", "cfb's upPaid45"), which closed the string. No golden was corrupted; nothing was written. The
notes now live in $SP/note-cfb.txt and $SP/note-other.txt and reach node as `--note "$(cat file)"`, and the
script uses background jobs with `wait` rather than xargs over `sh -c`. Rule: never inline prose in a quoted
`sh -c` string.

Withdrawn, and it was my error: I told Ian the game page clips at 390px in four of the seven. It does not.
box-overflow.js compared rects against the viewport, which cannot tell a cut-off element from one inside an
`overflow-x:auto` wrapper, and the box tables sit in exactly such a wrapper (src/core/96_moments.js:209). The
probe now asks the DOM whether each overflow has a scrolling ancestor: 0 clipped in all seven, and every
overflow reachable by dragging (cfb 97px / 20 elements, nfl 97px / 29, ncaab 126px / 136, nba 162px / 147,
hockey, soccer and baseball 0). No CSS change was made, because the run does not support one. What is left is
a design question for Ian and not a bug: a box score at 390px in football and basketball needs a sideways
drag. The lesson for the trap list: a rect past the viewport is not a measurement of clipping; ask whether
anything above it scrolls.

Running: the smoke test on the root build ($SP/smoke138.log): _stampcheck.js, then
DIST=. regressions.js, then confirm-taps.js. Previously: the 28 phone shots, `DIST=dist/site OUT=dist/phone node tools/phone-shots.js`, log
$SP/phone138.log. dist/phone was emptied first, so old shots cannot read as a pass; the run's LAST LINE is the
verdict (`SHOTS 28 in <dir>`), not the file count. Previously: the fast tier on the engine-45 build, `WORKERS=4 BROWSERS=2 node test/run-all.js --fast`, started
20:4x, about two hours, log /private/tmp/claude-501/s/085514742691/scratchpad/tier138.log. Nothing runs beside
it. dist/ and dist/site/ were compared byte for byte first, so the tier reads the build I measured
(cfb a5a546f, nfl 859d939, ncaab 9baf9d8, nba 950abf9, nhl ce0c8d7, epl c8b1a64, mlb 0d8b015).

**The fast tier is done: 153 of 159, 4330s.** That wall time is round 137's baseline (4289s), so there was no
load distortion of the kind that produced eight phantom timeouts last round. Six failures:
- Four are round 137's known pre-existing ones, mapped to their files from test/run-all.js rather than guessed:
  longrun.js --short (1 band out), polish.js (1 check), fb-full.js (the Clemson case, while Alabama, Denver and
  Seattle all pass in the same run) and boxscores.js (2 of 51).
- `golden in short mlb` is a **TIMEOUT**, not a MISMATCH: it has the default 600s budget and round 137 recorded it
  passing alone at 153 to 158s and timing out at 610s under load. Being re-run alone.
- `the field fits above the action bar` (fit.js, browser) MISMATCHes. Its printed tail shows five of the seven ok
  (nba, ncaab, nhl, epl, mlb) and the two footballs are not in the tail, so they are the likely failures, but the
  tail is truncated and that is a guess until the run says so. Being re-run alone.
- polish.js is being re-run too, to read WHICH check fails. Round 137's known one is a college-basketball backup
  centre with 0 rebounds in 17 games; the tail does not show it, so calling it known would be an assumption.

**The round's headline, measured by the tier and not only by my own targeted run: `cfb-portal.js` passes at 18s**,
where it was one of round 137's five known failures. That is engine 45 doing what it was committed for.

Release prep for round 138, Ian's plan of 7 December (he asked for an overnight plan before bed and I told him
the aim is to leave him one command at 8am). Steps as CLAUDE.md numbers them:
  1. Site built: dist/site from the tested source. dist/ and dist/site/ are byte-identical and the tier rebuilt
     dist/ itself byte-identically, so the site is the source the tier ran on. DONE.
  2. `tools/parse-check.sh dist/site`: ok for all seven, index.html skipped (no inline script). version.json's
     seven stamps all agree with the pages' own BUILD_IDs. DONE.
  3. Fast tier: 153 of 159, every failure accounted for. DONE.
  4. Engine proof 41 to 44: 28 of 28 identical. DONE.
  5. Phone shots: SHOTS 28, 0 MISSING, all 28 from this run (dist/phone emptied first). ALL 28 READ BY EYE.
     Findings below; every one is PRE-EXISTING by construction, because `git diff 0863056..HEAD -- src/ build.py`
     is one line, the 44 to 45 in 20_engine.js, and no drawing code was touched this round. DONE.
  6. Root pages copied: `cp dist/site/*.html dist/site/version.json .` DONE. Root went from round 137's stamps
     (cfb d13f3af etc) to round 138's (cfb a5a546f, nfl 859d939, ncaab 9baf9d8, nba 950abf9, nhl ce0c8d7,
     epl c8b1a64, mlb 0d8b015).
  7. Byte-compare: every root page equals its dist/site original, dist equals dist/site, version.json equal. DONE.
  8. Smoke test: RUNNING.
  9. Notes and the release commit. The round entry is written and committed (eec8559); the release commit itself
     is NOT DONE.
  10. IAN'S, never mine: `git checkout main && git merge --ff-only round138 && git push origin main`.

**What the 28 phone shots show at 390px, all of it pre-existing and none of it blocking this release.** This is
the strongest round 139 batch on the table, better than the display items I first picked, because it is what a
tester actually looks at on a phone:
  a. The celebration banner is centred on the VIEWPORT, so on a phone it lands on the list under the field and
     covers its text, rather than over the field. Confirmed in three sports: "DENVER SCORE!" over the drive
     chart (nfl), the "WASHINGTON" run banner over the run of play (nba), "HOME RUN!" over the batting order
     (mlb). This is the most visible of the lot.
  b. Box-score columns run past the right edge in six of the seven, hockey alone fitting: basketball loses Stl
     and everything after it, football's INT sits on the edge, baseball loses the column after BB, soccer's
     Shots is sliced. On the GAME PAGE this is measured as reachable by dragging (0 clipped), but nothing on
     screen says so, and CLAUDE.md's own release criterion is "the box score readable without zooming".
  c. A box-score section label sits flush against the left edge with no padding: "EAST CAROLINA DEFENSE" (cfb),
     "DENVER DEFENSE" (nfl), "W:" (mlb), "GOALS" (epl). I first wrote that the first letter was CLIPPED. The
     letters are whole in the shots; this is missing padding, not clipping, and calling it clipping would have
     been this session's SECOND unmeasured clipping claim. Measure the rect before writing either word again.
  d. The in-field mini scoreboard strip is cut by the field panel's top edge (nhl, mlb).
  e. Soccer's team page draws an empty blue-outlined "NEEDS A DECISION" box under the action bar.
Everything else read clean: all seven title screens, all seven team pages, and the live screens in cfb, epl and
ncaab (the call screen).

ROUND 139 IS NOT APPROVED AND NOTHING ON IT STARTS WITHOUT IAN'S EXPLICIT YES. He read the six Tier 3 display
items and then the phone pass and rejected both as nit-picks, correctly: five CSS fixes is about two hours of
work wrapped in seven hours of test gate. The six were partly stale as well, since round 137 already built the
game summaries, the offseason jump bar and the game-page links.

The proposal put to him instead, from Tier 4 of the triage:
  1. HEADLINE, make the in-game calls matter. Muse measured the pre-game plan at +21 win-probability points in
     pro football, +13 hockey, +12 college football, while Instinct measured in-game calls at +0.2, +0.1 and
     about -0.0 wins a season, "about even against leaving them to your assistant" over 37 calls. Two reviewers
     reached it independently and it contradicts Ian's own design principle that only excellent in-game
     decisions beat simming. Build it the way engine 45 was built: ENGINE_V>=46, ENGINE_NOW left at 45, nothing
     reaching a tester, and a dose-response table at two or three settings for Ian to pick from at 8am the way
     he picked upPaid45 at 0.50. Reproduce the defect FIRST on paired seeds and realised win rates, never the
     card's shown percentage, with N and standard error stated: +0.2 wins on 37 calls is noise-sized. Go or
     no-go by 00:30, and a hard stop at 02:30 whatever the state.
  2. Settings persistence (Grokbot's goal 3, rated the highest fun per unit of work in any of the three
     reports): Highlights set to Full and speed to Slow before game 1, five games watched, both unchanged after
     every call card, all seven. Not engine work. Check it is not already built, and make the test fail on
     tonight's build before fixing anything.
  3. Blowouts condense once the win chance passes 95% or falls below 5%, if time allows.
The phone faults ride along as small items at most. The tactics page is NOT tonight: its design is Ian's call.

Old next-action list, still true in substance:
1. Read the tier log. Every failure gets checked against the list in round 137's ARCHITECTURE.md entry; anything
   not on that list is new and gets investigated before the round is called done. A browser test's failure gets
   re-run alone before it is believed.
2. ARCHITECTURE.md round entry for 138, commit, push round138. Ian merges; I never do.
3. Ian still owes answers on two things that do not block: the "He's" pronoun on Leilani Barlow, and whether to
   spend an hour on the narrow type slice (per-game tsconfig, node types, @typedef for six shapes, test/ in the
   check). docs/ROUND137-TESTER-SUMMARY-DRAFT.md is written and unsent, his to send.


The one file to read first when a session wakes up, restarts or is handed over. It says what is done, what is
running and what the next action is, in that order. Written after each piece, not at the end of the night.

Why it exists: the night of 6 to 7 December stopped at about 02:56 and nothing ran for the five hours to 08:00.
The night's continuity had been built on background waiters notifying the session, and two of the three were
watching log files that could never change (the tier they watched had been killed, the fb-full run had already
crashed), so when the last live job finished there was nothing left to wake anything up, and the state of the
work lived only in the conversation. Both of those are fixed by this file plus a bounded waiter: every background
wait gets a `timeout`, so it always exits and always reports, and every piece of state a resume needs is on disk.

## Rules for an unattended run
- Every background wait is bounded: `timeout <seconds> sh -c 'until ...; do sleep 30; done'`, never an open
  `until` loop. An unbounded waiter over a dead log never fires and silently ends the night.
- Update the three lists below after each piece. A resume reads this file and needs nothing from the conversation.
- Long jobs write their own log in the scratchpad and the log's path goes in "Running" below, so a later session
  can read the result without rerunning it.

## State at 2026-12-07, branch round138 (engine 45 bumped and measured; fingerprint walk running)

### Done and committed
- `4de3edb` Round 137 small-items batch: football shirt numbers, the night's games on every day, soccer's
  team-sheet label, the player-page scroll hardening. One commit ahead of origin, not pushed.

### Done and committed (the second batch)
- `5175f04` the game summary in words, the offseason jump bar, the keys made findable, football's live stats.
  Two commits ahead of origin, not pushed.
- Game summaries as a paragraph (`src/core/96_moments.js` `gameStory`). `test/game-story.js`: MATCH 49 checks
  across all seven; throws on the published build, where the function does not exist.
- Keyboard hints on the ten Next Drive and five Skip buttons; the right arrow sets `S.watchStep`.
- The offseason jump bar (`offNav`/`offLabel`, `src/core/99_app.js`; CSS and `scroll-margin-top` in
  `src/_head.html`). `test/offnav.js`: MATCH 57 checks, every group failing on the published build for want of a
  bar. `test/offnav-tap.js`: MATCH 15 checks, 37 pills pressed in Chromium at 390px. Teeth checked by removing the
  scroll-margin at runtime: 7 of 8 headings then land under the bar.
- **Football's live stats going backwards (Grokbot) is fixed**, in `liveStats`, `src/football/72_highlights.js`,
  both engine paths: a held drive is credited on its outcome clip too, from its own record minus the scoring play.
  Published build, sampling every 100ms through a game: 22 falls in Total yards, 36 to 0 at the first fumble. 5
  left, each a count added with the yardage dropping, which is a play for a loss. `test/live-mono.js`: MATCH 16
  checks on this build, MISMATCH 2 (both footballs, 40 counts each) on the published build.
- All four new tests registered in the fast tier: `offnav.js`, `offnav-tap.js`, `live-mono.js`, `game-story.js`.
- Notes written: the round 137 second-batch entry in ARCHITECTURE.md, and three triage items marked done with
  their measurements in docs/FEEDBACK-2026-12-04.md.
- The three fast-tier failures the first batch left unexplained are pre-existing, each failing identically on the
  current build and the published root build: `cfb-portal.js` (1 of 10083), `polish.js` (a college-basketball
  backup centre with 0 rebounds in 17 games), `longrun.js --short` (1 band out).


### Done in the release prep (2026-12-07, steps 1 to 5 of the procedure in CLAUDE.md)
- `dd00fe4` is the branch head and the working tree is clean. 62 commits are on the branch and not on main.
- Step 1, the site built: `python3 build.py site`, all seven plus index.html and version.json into `dist/site/`.
  Build stamps: cfb d13f3af, nfl cbc34d4, ncaab 20788ef, nba 4544308, nhl e7b91ce, epl a730c77, mlb ef00776, and
  version.json carries exactly those seven.
- Step 2, parse-check: `tools/parse-check.sh dist/site` prints ok for all seven (index.html skipped, no inline
  script). `dist/` and `dist/site/` are byte-identical for all seven.
- Step 3, the tier: NO re-run needed and this is measured, not assumed. `git diff --stat 8dc47d8 dd00fe4 -- src/
  build.py` is empty, so the clean tier (154 of 159, 4289s, 0 timeouts) ran on exactly this source. The only
  changes since are ARCHITECTURE.md, docs/RESUME.md and test/timings.json.
- The tester-facing summary is drafted at `docs/ROUND137-TESTER-SUMMARY-DRAFT.md`. Nothing sent to anyone.
- Step 4, old careers: `fp-dump.sh` on both builds, engines 41 to 44, then `fp-compare.py`. 28 of 28 comparisons
  differ in `screens` and in nothing else; all nine simulation fields identical in every sport on every engine.
  Verdict file: `/private/tmp/claude-501/s/085514742691/scratchpad/fp-verdict.txt`.
- Step 5, the phone shots: `SHOTS 28`, no MISSING, on this build (dist/phone) and on the published build
  (dist/phone-pub), plus a control run of this build (dist/phone-ctl) that proves the shots reproducible
  (19 of 28 pixel-identical run to run).
- **Found, pre-existing, not blocking:** the game page clips at 390px in four of seven games (cfb 97px, nfl 97px,
  ncaab 126px, nba 162px); hockey, soccer and baseball fit. Measured by the new `tools/measure/box-overflow.js`,
  and its output on the two builds is byte-identical, so round 137 did not cause it. Round 138 candidate.
- Step 9 part done: the release-prep entry is in ARCHITECTURE.md.
- **Ian's decision, 7 December: ship round 137 with engine 45 left off.** The bump goes at the head of round 138.
- Step 6 done: `cp dist/site/*.html dist/site/version.json .`. The root now carries the round 137 pages.
- Step 7 done and clean: root vs dist/site 0 differences, dist vs dist/site 0 differences, and all seven
  version.json stamps match each page's own BUILD_ID. `tools/parse-check.sh .` ok for all seven, and
  `node tools/_stampcheck.js .` MATCH: every title screen shows its own stamp.

### FOUND IN THE PREP: engine 45 is committed but switched off
Two commits on the branch, `2099048` and `cde20fe`, add the Group of Six transfer-portal fix that Ian chose the
value for. It never runs. The gate is `px45()` at `src/core/92_market.js:104`, which needs `ENGINE_V>=45`, and
`ENGINE_NOW` at `src/core/20_engine.js:18` is still 44. `upPaid45:0.50` is set only in
`src/leagues/cfb/26_offseason.js:359` and the core default is `null`, so `pxUpPaid()` returns the engine-44 value
of 0.33 in every career anyone can create. This is why `cfb-portal` still fails in the tier at 47.2% against the
50-85% band: that failure is the symptom of the gate never opening. Earlier notes called it simply pre-existing,
which was true but incomplete.
Recommended to Ian and awaiting his word: ship round 137 with 45 off and make the bump the first piece of round
138, because flipping an engine gate at release time invalidates both the clean tier and college football's
goldens. A heartbeat must NOT bump it: it is an engine change and Ian's call.

### Running
- **Re-recording the seven FAST goldens on the engine-45 build** (`--write --note`), one at a time.
  Log `.../rerec.log`, ends FASTDONE, one `ok|FAIL <page> fast` line each. Do NOT start a second copy.
  The six non-cfb sports carry a note naming the engine stamp; college football carries one naming the market.
  **The FULL seven still have to follow** (`--write --note`, same notes, 4 at a time inside the cap), and then
  the staleness check: each sport's full record's FIRST season must match its fast record's only season field for
  field, or the pair is stale and the re-record proved nothing.

### THE CHANGE IS CONFIRMED WHERE IT SHOULD BE, AND NOWHERE ELSE
Full walk on the engine-45 build, field by field against the committed goldens:
- **Soccer (control): `universe` alone, 4 of 41**, the same signature as hockey. 37 of 41 identical.
- **College football: 99 of 141 moved**, across every field: history 14, universe 14, screens 14, games 10,
  post 10, rec 10, poll 10, heis 10, champion 7. That is what a market change looks like: different men end up on
  different rosters, so everything the season produces follows, and `screens` additionally carries the new
  offseason sentence that is gated on the rule being on.
So three sports measured, two controls clean and the target moved. The re-record is meant.

### THE SEVEN FULL-GOLDEN MISMATCHES ARE BOOKKEEPING, NOT BEHAVIOUR
All seven full goldens MISMATCH on the engine-45 build, which looked alarming because the rule only touches cfb.
It is not the rule. Measured:
- **Hockey's full golden MATCHes on the NEW build forced to `ENGINE_NOW=44`** (33546b149cbff7ac, the committed
  hash) and MISMATCHes at 45. Hockey's rules are identical on 44 and 45 (its knob is null), so the difference is
  the engine number itself, not behaviour.
- **Field by field, hockey moves `universe` and nothing else**: 37 of 41 per-field hashes identical, the 4 that
  moved all `universe`, across both cases and both seasons. `games`, `post`, `champion`, `rec`, `poll`, `heis`,
  `history`, `screens` and `year` are all untouched. `universe` carries the save's `engV`, so what moved is 44
  becoming 45 in the record. Nothing a player sees and nothing that happens.
So the six non-cfb sports need a re-record for the engine stamp alone, which is legitimate and expected for an
engine bump. **Do not describe this as "engine 45 changed all seven".** It did not.

### FINGERPRINT WALK DONE: old careers untouched, and the fast walk says nothing about the market
- **Engines 41 to 44: 28 of 28 IDENTICAL, zero differing fields.** Stronger than round 137's result, which moved
  `screens`. Old careers are completely untouched by the bump.
- **Engine 45: all seven IDENTICAL, college football included, and this is NOT evidence the change is inert.**
  The fast walk is one season and never runs a winter market, so it cannot see this rule at all; the same reason
  the new offseason sentence does not show in `screens`. The full goldens carry the winters, which is why the job
  above is the one that matters. Do not quote the fast walk as proof of anything here.

### ENGINE 45 IS BUMPED AND THE CASE IS MEASURED
`src/core/20_engine.js:18` is `||45` with its comment line. All seven rebuilt, parse-check ok for all seven.
New stamps: cfb a5a546f, nfl 859d939, ncaab 9baf9d8, nba 950abf9, nhl ce0c8d7, epl c8b1a64, mlb 0d8b015.
- **The tier failure is closed.** `node test/cfb-portal.js dist/site/football-coach.html`: Group of Six
  all-conference moved 59.7% against the 50-85% band and the real sport's 70.5%. **MATCH 10053 checks.**
- At engine 44 it reads 47.2% and FAILS, as it did before, so the band is genuinely what moved.
- **The Power Four band does not trade against it**: 22.6% at 44, 22.1% at 45, well inside 10-40.
- **Old careers' market is untouched, measured not assumed**: the new build FORCED to 44 gives output
  byte-identical to the released build at 44 (same 47.2%, same FAIL, same 10083 checks).
- **The crossover case is clean** (`node tools/_engmarket.js`, MATCH): a save made on 44 keeps engV 44 when a 45
  build opens it; its NEXT winter runs byte-identical on 44 and 45 builds (cd23f4c690 both); only the winter after
  differs (1839f96c06 against 87ee349fa8). So the preview a coach saw is the market that ran. This matters for the
  round 137 note, which told testers to keep their engine-44 careers: their next winter is unchanged.
- **Blast radius is one rule.** The only `>=45` gate in all seven is `src/core/92_market.js:104`, and `upPaid45`
  is set only at `src/leagues/cfb/26_offseason.js:359` (0.50, Ian's chosen value); the core default is null, so the
  other six leagues play exactly as on 44. Nothing in `test/` or `tools/` is pinned to 44.
- **Correction worth carrying forward:** ENGINE_NOW was held at 44 ON PURPOSE, not by oversight. `2099048` says
  "ENGINE_NOW stays 44, so nothing reaches a live build or a tester's career until the one engine bump." Earlier
  notes in this session called it an oversight; that was wrong. The bump was always the planned separate step.


### STEP 8 RESULT: 3 failures, all three measured PRE-EXISTING, release not blocked
`DIST=. test/regressions.js` against the root build: MISMATCH, 3 of 11177. The same test against the published
4 December build (recovered with `git archive bdf4e50 -- '*.html' version.json`) gives the SAME THREE, byte for
byte, same numbers:
- `basketball-coach-pro.html: a payroll of 224.3 past 221.686`
- `college basketball: promoting the healthy backup cost strength (1703 to 1675)`
- `baseball-coach-pro.html: the chance shown against the engine over 5 opponents: mean 6.1 points, worst
  Cincinnati (gap 31): shows 46%, wins 35%`
So none is a round 137 regression. They now belong on the known pre-existing list beside the five fast-tier ones,
and they are round 138 candidates. `confirm-taps`: MATCH 195 checks.

### The second fast tier on 8dc47d8: 154 of 159, 4289s, 0 timeouts
The five failures are the five pre-existing assertion failures and nothing else (`cfb-portal`, `longrun --short`,
`polish`, `fb-full`'s Clemson case, `boxscores` 2 of 51), each measured as failing identically on this build, the
published root build and a build of 4de3edb. All eight tests that timed out in the first tier came back at almost
exactly their recorded passing times, and the tier's wall time came back to baseline, so the load reading was
right. All six tests this round added pass in it.

### The fast tier on 5175f04: 146 of 159 passed, 7389s
Thirteen failures, and the shape of them matters. Five are assertion failures and every one is pre-existing,
measured on this build, the published root build and a build of 4de3edb:
- `cfb-portal.js`: Group of Six all-conference moved 47.2%, outside the 50-85% band (1 of 10083 checks).
- `longrun.js --short`: 1 band out.
- `polish.js`: a college-basketball backup centre with 0 rebounds in 17 games.
- `fb-full.js`: the Clemson case, 0 calls shown with the drive up to them.
- `boxscores.js`: 2 of 51, the three-point leader at 3.2 a game and soccer's deputy keeper never starting.
The other eight were TIMEOUTs, not failures, and they are my fault. Each took two to ten times its own recorded
passing time: sc-watch 1146s to 2074s, ev-full 1054s to 2074s, hk-ot 534s to 1448s, read-marks 142s to 1453s,
deadnames 452s to 2400s, bb-full 536s to 1200s, ot-wp 334s to 934s, the mlb short golden 153s to 610s. Uniform
slowdown across unrelated tests is load. The load was `live-mono.js`, which I added at 1217s: a tier has two
browser slots and it held one of them for twenty minutes. It is trimmed to about 290s now (260 ticks a game, 520
for the two footballs) and still MATCHes with 124 to 136 samples inside the outcome-clip window and 1554 to 19698
comparisons a sport. Re-run alone and passing so far: hk-ot (MATCH, 437 men a frame in overtime, the clean shape)
and the mlb short golden (MATCH).

### Done since: the screens proof and the goldens
- RAW screens of all seven, this build against a build of 4de3edb: `screens` is the only field that moved in any
  sport, and with the jump bar, the heading ids and the key hints normalised out of BOTH builds, 0 files differ.
  So the batch is display only, proven line by line rather than by hash.
- All seven goldens re-recorded, fast and full, 14 of 14 clean, and no stale record: each sport's full first
  season matches its fast record field for field.

### Next action
1. **Round 137 is released.** Ian ran step 10 on 7 December. main and origin/main are both at `0863056`, a clean
   fast-forward with no merge commit, and all seven pages on origin/main carry their own stamp, version.json
   agreeing: cfb d13f3af, nfl cbc34d4, ncaab 20788ef, nba 4544308, nhl e7b91ce, epl a730c77, mlb ef00776.
   Live once Pages deploys. Nothing further is owed on round 137.
2. Ian's to send when he wants: `docs/ROUND137-TESTER-SUMMARY-DRAFT.md`. Nothing has gone to any tester.
3. **Round 138, recommended first piece: bump ENGINE_NOW to 45** (`src/core/20_engine.js:18`, `||44` to `||45`,
   plus the engine-45 comment line). It is one line, and it is the only item here that closes two things at once:
   the Group of Six calibration gap round 136 inherited, and the `cfb-portal` fast-tier failure, which is that
   gap's symptom. `upPaid45:0.50` is already set at `src/leagues/cfb/26_offseason.js:359` and `px45()` already
   gates on it, so no new logic is needed. What it costs: re-record college football's goldens (fast and full,
   `--write --note`), prove engines 41 to 44 still replay identically, and a fresh fast tier. Measure the portal
   rate against the 50-85% band before and after; do not assume the knob lands it in the band.
4. The rest of round 138, all measured and written up in ARCHITECTURE.md, in the order I would take them:
   - The game page clips at 390px in four of seven games; both basketballs lose Stl, Blk, TO, PF and +/- off the
     right edge (cfb 97px, nfl 97px, ncaab 126px, nba 162px). `tools/measure/box-overflow.js` is the probe, and
     it fails on the published build, so it can carry the fix.
   - The three regressions failures now on the known list, the nba payroll of 224.3 past 221.686 first: a cap
     that is exceeded is what a tester reports as broken.
   - `test/migrate.js`, 60 of 2253 old college-football saves.
   - The "He's" pronoun on a woman's name, which is Ian's call: the cheap fix re-records every golden in all seven.
   - The narrow type slice, an hour: per-game tsconfig, node types, `@typedef` for the six shapes that have
     bitten, and `test/` included in the check, which is where the shape bugs actually were.

### Superseded: reading the FIRST tier
1. Read `$SP/tier-5175f04.log`. Known failures, all measured pre-existing: `cfb-portal.js` (1 of
   10083), `polish.js` (a college-basketball backup centre with 0 rebounds in 17 games), `longrun.js --short`
   (1 band out), `fb-full.js`'s Clemson case, `migrate.js` (not in the fast tier). Anything else is new.
2. Push the branch. Ian merges and releases.

### Open, not from this work
- `test/migrate.js`, 60 of 2253 old college-football saves; the round 67 normaliser is missing later deliberate
  screen moves.
- `test/fb-full.js`'s Clemson case: identical failure on the branch head.
- Held for Ian: "He's" on a woman's name (Leilani Barlow). The cheap fix, stop generating female first names in
  men's leagues, re-records every golden in all seven; the alternative is per-player pronouns through every
  template.
- Offered to Ian and awaiting his word: a scheduled heartbeat task for unattended runs, and a measured decision on
  type-checking the JavaScript in place (`tsc --noEmit --checkJs` with JSDoc, no build change).
