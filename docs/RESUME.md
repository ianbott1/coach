# Resume here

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

## State at 2026-12-07 17:40, branch e43-ledger-ui (triaging the 3 step-8 failures; nothing committed)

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
- **The triage run: `DIST=<scratchpad>/pubroot node --max-old-space-size=8192 test/regressions.js`**, the same
  test against the PUBLISHED 4 December build (e305541), extracted with
  `git archive bdf4e50 -- '*.html' version.json`. Log `.../reg-pub.log`, ends PUBREGDONE. Do NOT start a second
  copy. When it ends, compare its FAIL lines with those in `.../rel-regressions.log` (the root build).
- `confirm-taps` is DONE and PASSED: MATCH 195 checks, two-tap confirms work in a browser.

### STOP: THE ROOT PAGES ARE COPIED BUT NOT COMMITTED
This is the dangerous half-state. `cp dist/site/*.html dist/site/version.json .` has been done, so the working
tree holds the round 137 pages, but there is NO release commit. The branch tip `bdf4e50` still carries the
4 December pages (football-coach.html BUILD_ID e305541 committed, d13f3af on disk).
Consequences, both real:
- If Ian runs the step 10 merge now, main gets the OLD pages. The release would ship nothing.
- `git checkout main` will likely refuse, because those tracked root pages are modified.
Do not resolve this by committing until the three failures below are triaged. If the release is abandoned,
`git checkout -- '*.html' version.json` puts the root back to the published build.

### STEP 8 RESULT: 3 FAILURES, NONE YET CHECKED AGAINST THE PUBLISHED BUILD
`DIST=. node --max-old-space-size=8192 test/regressions.js` against the ROOT build (log `.../rel-regressions.log`):
1. `FAIL basketball-coach-pro.html: a payroll of 224.3 past 221.686`
2. `FAIL college basketball: promoting the healthy backup cost strength (1703 to 1675)`
3. `FAIL baseball-coach-pro.html: the chance shown against the engine over 5 opponents: mean 6.1 points,
   worst Cincinnati (gap 31): shows 46%, wins 35%`
None of these is among the five known pre-existing fast-tier failures (cfb-portal, longrun --short, polish,
fb-full's Clemson case, boxscores), so by CLAUDE.md each is NEW until measured otherwise, and the release is
BLOCKED until they are.
**The triage, and it is one command per build, not a guess:** the published 4 December build is recoverable from
git at the branch tip, because the root pages there are still the published ones. So:
    mkdir -p /tmp/pubroot && cd ~/football-coach-new
    git archive bdf4e50 -- '*.html' version.json | tar -x -C /tmp/pubroot
    DIST=/tmp/pubroot node --max-old-space-size=8192 test/regressions.js
Compare FAIL for FAIL. Any that fails identically there is pre-existing and does not block; any that passes there
is a round 137 regression and the release stops until it is understood.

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
1. Triage the three step-8 failures with the command in the block above. This is the only thing that matters.
2. If all three are pre-existing: release commit on the branch,
   `Round 137 release: published pages (dist/site to the root, version.json)`, push the branch, and tell Ian he
   can run step 10. Add the three to the round notes as known pre-existing.
3. If any is new: do NOT commit the pages. Tell Ian plainly which one and hold the release.
4. Step 10 is Ian's alone, and only after step 2:
   `cd ~/football-coach-new && git checkout main && git merge --ff-only e43-ledger-ui && git push origin main`
5. Not blocking: the "He's" pronoun decision, the narrow type slice, and for round 138 the 390px game-page
   clipping (`tools/measure/box-overflow.js`) and bumping ENGINE_NOW to 45.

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
