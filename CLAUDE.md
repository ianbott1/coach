# Coach: working notes for Claude

Seven single-file browser sports-management games on one engine: College and Pro Football, College and Pro
Basketball, Pro Hockey, Soccer, Pro Baseball. Source `src/` (core plus one folder per sport, leagues in `src/leagues`),
built by `build.py` into `dist/*.html`. Published from the built pages at the repo root at crunchtimecoach.com as
Crunch Time Coach (since 31 December 2026; old ianbott1.github.io/coach links redirect, docs/MOVE.md). Never delete `CNAME` at the root.
Owner: Ian. ARCHITECTURE.md is the reference (engine versions, round notes, calibration targets);
docs/MATCH-ENGINE.md covers the bottom-up match engines; ROADMAP.md the plan.

## Working rules (Ian's)
- Before changing anything, rebuild and confirm the output matches the published build. If it doesn't, find out why
  before going on.
- Verify by measurement, not by reading code. Any claim about behaviour comes from a test run.
- Check simulation changes against the calibration targets in ARCHITECTURE.md.
- Say plainly when something is broken, when a plan is wrong, or when you've made a mistake. Prefer direct, honest
  assessment over reassurance.
- World-class quality and world-class speed combined: targeted tests while building, the full list once per piece,
  before anything ships. Skipping marginal checks is fine; real QA compromises are not.
- **Batch the small items, and pay the test gate once** (Ian's decision, 6 December 2026, after the gate grew past
  the work: the fast tier went from 86 tests on 16 November to 215 on 6 December and from 1385s to 4120s, and one
  twelve-line fix that day carried 54 page builds, 16 golden checks and 42 test runs). So:
  - Four to six of the small display and navigation items go into ONE piece. One rebuild of the seven pages, one
    pass of the affected tests, one golden pass, one tier, one commit, one set of notes for the batch.
  - Fast goldens per piece; the seven full goldens once per batch, not per item.
  - A test that fails on the previous build, with counted groups, is for behaviour changes. For wording and display,
    reading the screen once on each build is enough.
  - The known risk, which Ian accepted: a fault found later sits behind more changes than it would have.
  - Ask before raising the parallel cap; he may be using the Mac.
- **Gate narrowly, and never twice** (Ian, 14 December 2026, after round 151 ran a two-hour tier at 05:18, fixed
  what it found, changed the engine again at 07:30 and faced a second one: "It's very frustrating that we take so
  long", "we run these tier tests and that shortly after we have to run them again", "it just feels like a waste",
  "the testers notice any major bugs anyway", "Yes whatever stops redundant stuff... Just stop wasting time"). The
  measured shape of the problem: 171 tests, 24,654 test-seconds, 6.8 hours of work compressed into 103 minutes, and
  the binding constraint is the BROWSER cap, not the worker cap (10,428 of those seconds are browser tests, so two
  at a time is 87 minutes on its own, essentially the whole tier). So:
  - **Browsers 4, not 2** (Ian, same message). `WORKERS=4 BROWSERS=4`, which roughly halves a tier.
  - **A tier runs only when it is clearly a good use of the time** (Ian, 15 December 2026, correcting me: "It's
    NOT my rule that's a rule you created. We should only run the tiers if necessary and clearly a good use of
    time"). What IS his, in his own words above, is that tier time was being wasted and that the testers catch the
    major bugs anyway. "The full tier whenever the ENGINE changed" was MY formulation written into this file as
    though it were his, and it is not: an engine change is not by itself a reason. Before starting one, say what it
    could discover that the goldens and the targeted tests cannot, and if the answer is thin, do not run it. For
    display, wording and navigation work the targeted tests plus reading the screen are the gate.
    Worked example, round 156 (engine 55, pro football's recorded clock): five of the seven sports changed only in
    the engine NUMBER, which the goldens already cover; both footballs were byte-identical at engine 54, so no
    existing career could be touched; and all seven fast and full goldens were recorded and matching. All the risk
    sat in football's own screens and drive handling, which its own 17 tests cover in about half an hour, against
    roughly 50 minutes for a full tier at four browsers and 100 at two. The targeted set was the good use of time
    and the tier was not.
  - **Freeze, then record, then gate.** Round 151 recorded goldens three times because it recorded while more
    engine work was still possible. Never record a golden while the build list is open, and ask whether anything
    else is going in before starting a run measured in hours.
  - A gate that finds a real engine fault has earned its second run; a gate re-run because the build moved
    underneath it has not.
  - Run long jobs at full width: round 151 queued basketball pro's full golden to run ALONE after the other four
    and made a 55-minute phase into two hours. Five node goldens sit inside the eight-process cap.

- **Be ambitious, not incremental** (Ian, 10 December 2026, after the third time: "Once again you seem to be
  tinkering at the edges and running tests rather than taking on any ambitious builds. Is this really the best
  you can do?", then "I want a timestamp of all the ambitious things you will be building over the night. Every
  one should add a ton of value", then "Is there a way you can make a note to stop tinkering and be ambitious
  and bold? It's a persistent issue"). The recurring fault is one specific move: taking a real constraint and
  expanding it into permission to do small, safe work. That night, with engine 46 live and testers holding 46
  careers, I scoped the whole night as a display-and-navigation batch of ten bug fixes. The constraint was real
  and the conclusion was wrong: **the engine gate exists so ambitious features CAN ship.** Gate new behaviour on
  the next engine number; a season in progress plays on its own engine and a career adopts the new one at its
  next summer (`99_app.js:1503`). That is how every feature here has shipped. So:
  - Name the headline feature FIRST and the fixes second, never the reverse. Fold the small high-value fixes
    into a feature build; never let them become the night's work.
  - Apply the test before showing Ian a plan: would a player notice this and tell a friend? If every item fails
    it, the plan is tinkering, so rewrite it before he sees it.
  - When a constraint looks like it forbids ambition (a live engine, released careers, a running tier), say what
    the constraint is and then ask which mechanism ships anyway. In this codebase one usually exists.
  - A night spent proving something is safe is a night that built nothing. Verification serves a build; it is
    not the build.
- **Work continuously** (Ian, 11 December 2026, after round 147's builds finished at 04:07 and I then sat idle
  through nine heartbeats until he woke: "You had some extra time in the night so i don't know why you didn't
  just keep working", then "You should be working continuously from now on"). The idling was mine, not the
  heartbeat's: it stops when nothing is in flight and everything left waits on Ian, and I had written RESUME's
  Next action so that everything did. The release prep needed no answer from him, and the next headline build
  could have started on the next engine number. So: when a piece finishes unattended, START THE NEXT ONE. Before
  writing "waits on Ian" in a plan, ask what can proceed under a stated default and do that; a question blocks
  only the step that needs it. Only the irreversible and outward-facing steps wait: merging, pushing to main,
  publishing, anything the testers see.
- **Less ceremony** (Ian, 6 December 2026: "avoid bureaucracy and be nimble to build the best games in existence").
  Notes go in two places per batch, not four: the round's entry in ARCHITECTURE.md and the triage item marked done
  with its measurement. No STATUS essay per piece, no trap written up unless it actually cost time, short commit
  messages, and the advisor once per batch rather than once per item. The measurement itself is never the ceremony:
  keep the runs, cut the writing about them.
- Keep going between steps while work remains; don't stop to ask what's already been decided.
- No em dashes in messages drafted for Ian or the testers.
- Commit on a branch, and push the branch when a piece is done. **Check which branch you are on before the
  first commit of a session**: round 142 put all thirty of its commits on local `main`, because the session
  opened on main straight after Ian merged round 141 and nobody looked. Nothing reached the remote, since
  pushing main is his, but the whole night's work had to be moved onto a branch afterwards. Ian merges and releases: never push to main, and
  never publish, without his go-ahead.
- Test runs are capped at eight processes and two browser tests: `WORKERS=4 BROWSERS=2 node test/run-all.js --fast`,
  unless Ian says otherwise. Targeted runs in parallel stay inside the same cap (xargs -P 6 or fewer).
  Frame-counting browser tests must run alone, not inside a parallel batch. `test/hk-ot.js` counts the men drawn in
  each animation frame and allows two frames where the label has turned to OT and the rink has not. Run beside three
  other node tests it reported `{"8":435,"11":1668}` and MISMATCH, which reads exactly like a regression in the
  overtime drawing; run alone on the same build it reports `{"8":435}` and MATCH. The 435 three-on-three frames are
  identical both times, so the extra 1668 were a starved render loop, not the game. A false finding of this shape
  cost half an hour in round 137. Check a browser test's failure by re-running it alone before believing it.
  Count the processes a parallel flag really starts: `tools/fp-dump.sh` with `JOBS=n` runs n shells each with a
  node child, about 2n processes, so `JOBS=4` is the cap and JOBS=6 (round 137) ran 13. The same goes for an
  `xargs -P n` over `sh -c`.
- Tester reports and feedback live in docs/, one file per round, and get triaged into docs/FEEDBACK-<date>.md: ordered
  by what to build first, in tiers, each item naming who raised it.
- One line to Ian after each piece, saying what landed. When he asks for status, give a plain one: done, in progress,
  what's left, rough time.
- Main model Opus, advisor Fable (/advisor fable). Consult the advisor before committing to an approach on engine or
  ledger work, whenever the same failure comes back twice, and before declaring a piece done. If still stuck after
  that, stop and tell Ian to switch the main model to Fable.

## Engines: old careers never change
- What that rule does and does not mean, measured (`tools/_engmove.js`): a season already in progress plays on the
  career's own engine, and then `src/core/99_app.js:1503` sets `U.engV=ENGINE_NOW` when the summer is committed, so
  the career adopts the build's engine from its next season on. A career made on 44 and opened by a 45 build reads
  engV 44, and engV 45 after its summer. So the rule protects a season, not a career: a replay of a past season is
  identical, and a career that keeps playing moves forward. A season's history entry does not record the engine it
  was played on, so a save tells you the engine of the season in progress and nothing about the ones behind it.
- Every save carries its engine (`u.engV`); `ENGINE_NOW` (core `20_engine.js`) is what new careers get. New behaviour is
  gated on the engine (e.g. `scV43()`, `bbV43()`, `hkV43()`, `bsV43()`; `ENGINE_V>=43` in drawing code).
- After any change, prove the older engines are identical: `ENGINE_NOW=<n> node test/golden.js dist/<file>.html --fast
  --check` and compare the fingerprint with the build of the commit that engine shipped on (engine 41: tag or commit
  before e42; engine 42: tag `e42-base`; engine 43: 743e47c, round 135's release, which was main until round 136
  merged; engine 44: 54c908d, main, the published build). The MISMATCH it prints is against
  the current golden file; the hash is what to compare. Field by field: `tools/fp-dump.sh` on both builds, then
  `tools/fp-compare.py`. Compare against the golden as it stood when that engine shipped
  (`git show 743e47c:test/golden-fast-<lg>.json`), not today's file, which round 136 re-recorded on 44. Done that
  way for all seven: `universe` differs in five (cfb, ncaab, nba, epl, mlb) and matches in two (nfl, nhl), which is
  the same five the note has said since round 136 opened, so the cause is still open. Everything the universe feeds
  matches in all seven (games, post, champion, rec, poll, heis, history), and `screens` differs in all seven because
  round 136's UI work is not engine-gated. So prove old engines against a dump of the published build on this
  machine, not against the golden files.
- Re-record a sport's goldens (`--write --note "why behaviour changed"`, fast and full) only after its change is
  measured and meant.

## Traps when writing a test (each one cost real time)
- **Write every commit message to a FILE and use `-F`. Never `-m`.** (12 December 2026,
  after FOUR failures of one shape in one night.) Backticks in a `-m` message are run by
  zsh as command substitution, so `` `week` `` became "command not found: week" and the
  commit landed with the field names cut out of its own explanation. Double quotes inside
  the message end the string, and then `git commit` reads the rest as pathspecs: "error:
  pathspec 'play' did not match any file(s)" and NO COMMIT HAPPENED, while the `git push`
  on the same line reported success for the previous commit. That is the whole trap: the
  shell fails, the next command succeeds, and the output looks like a clean run. The other
  two that night were a `python3` edit whose match string did not exist in the file, and a
  source hook whose anchor did not exist, both of which changed nothing while the build
  and the commit around them reported success.
  So: message in a file, `-F`, and after any edit print what it DID (the count, the diff,
  the call sites in the built page) rather than trusting an exit code. The same evening, a `python3` edit whose match string did not exist in the file
  silently changed nothing while the commit that carried it reported success: an operation
  that claims success without doing the thing is the shape to watch for, so print what an
  edit did, not whether it exited 0.
- **A failing check is a claim about the check too. Verify the check before believing it.**
  (12 December 2026, after FIVE false negatives in one evening, every one reporting working
  code as broken, which is the dangerous direction: it sends you rewriting something
  correct.) They were: a `head -12` that hid nhl, so "hockey has no draft room"; a
  `cut -c1-120` that truncated the line appending the ticker, so the wrong branch was
  blamed; a probe whose board held only men still AVAILABLE, which can never be raided; a
  run case that mutated `dnState().picks` when `dnState()` builds a NEW object per call; and
  a guard demanding five picks where baseball has four. The feature was right all five
  times. So, before asserting on a structure: PRINT ITS SHAPE and read it (the array, its
  length, one element), then write the assertion against what printed. Never pipe the
  evidence for a claim through `head`, `cut` or a width limit: count first, then look. And
  when a check fails, run it against a case known to pass before touching the code it
  accuses.
- An expectation computed with the code's own formula is not a measurement. Three times in round 137 I sized the
  injury wording by recomputing the same window `outGamesIn` uses, and an error in the window itself passed every
  time: the first set of figures in FEEDBACK was wrong, the correction to it was wrong, and the test said MATCH on
  a build that had the fault. What found it was observation: read the number off the screen's own markup, then play
  one advance at a time and count what actually happened (`tools/measure/injury-observed.js` counts the games a club
  really played from the gains in `SEA.weeks`, never from `SEA.sched`). One advance at a time, not one press: a
  press in a daily league skips the days you do not play, so a man can come back in the middle of one.
- Two screens do not show the same thing, so a measurement has to say which one it is reading. `rosterOf` prints a
  number for every absence; `injuryHTML` prints "out for the season" instead where `injSeason` says so. Excluding
  the season-long ones, which is right for the panel, understated the roster screen by 145 absences of 383 in pro
  basketball and produced a "correction" that was itself wrong.
- A soccer cup week is two advances on one step (`_adv`: the league round, then the midweek ties, with `talent.advance`
  running in each). So an absence's number there is counted in match-parts and not in steps, and any window
  arithmetic done in steps is wrong for soccer alone. This is why soccer says "matches" and is not in
  `LEAGUE.outInGames`, and the afternoon I put it in that list cost a revert.
- A grep over the call sites is not a run. Round 137's badge fix changed `outFor` to take the club and I checked the
  callers by grep, which found three of five: baseball's staff card and hockey's rest of the squad were both passing
  no club, and the staff card printed days where the roster screen beside it counted games. Draw the thing on the
  real screen in the test and read the string out of the markup: it found the fourth site in a minute. Grep `src/`
  recursively, not `src/core/*.js src/*/*.js`, which misses `src/leagues/`. Beware too that `rosterView` includes
  `staffRolesHTML` and `LEAGUE.reservesHTML`, so a staff row carries `data-feat` and reads as a depth row unless the
  parser skips `data-role`.
- The `screens` hash is over `app.innerHTML`, so CSS is invisible to it and markup is not. Round 137 spent an hour
  twice over a blank line and an HTML comment inside a `liveView` template, each of which moved all seven hashes
  with an empty text diff; the eight CSS rules added to the shared `src/_head.html` in the same piece moved nothing,
  and the six sports whose source did not change MATCHed on a rebuild. So budget a re-record for anything you put
  inside the app's own markup, in core above all, and none for a style rule. `RAW=1` on golden.js dumps the markup
  instead of the stripped text, which is how a markup-only move is read rather than guessed at: the batting order
  came out as 170 inserted lines and 0 removed, every one the new block.
- A golden file holds the per-field hashes of the run that recorded it (`result`), so to prove a change is display
  only there is no need to build the previous commit and dump it: dump the new build and compare field by field
  against the committed golden's own `result`. Round 137 built the previous commit twice before noticing. Build the
  old commit only for a RAW markup diff, which the golden file does not carry.
- A free staleness check on the goldens, worth running before trusting any of them: the full record's FIRST season
  is the same club, seed and walk as the fast record's only season (`CASES[0]`, one season), so every per-field hash
  of the two has to match. Round 137: six of the seven full records differed from their fast one in `screens` before
  the dead-names batch, hockey alone agreed, and hockey is the only sport whose full golden then moved 0 seasons. So
  the 46 moved seasons I attributed to that batch were six stale records catching up, and the batch had in fact
  moved nothing the walk draws. Compare the two files before reading a re-record as a measurement of your change.
- A sport's short golden matching says nothing about its full one. Two full goldens were found stale within an hour
  of each other in round 137: baseball's, which the injury change moved while its short career did not, and college
  basketball's, which had been stale since `b1d0147` that morning for a reason nothing to do with the change in hand.
  Both short goldens MATCHed throughout. A change in core display code touches every sport's long careers, so check
  all seven full goldens (`node test/golden.js dist/<file> --check`, no `--fast`, about 5 minutes each and they run
  four at a time inside the cap) before saying a change is clean, and diff the screens against a build of the commit
  before it rather than re-recording on the strength of the hash.
- Only starters are ever injured, except in soccer and pro football. `pickInjuredPos` returns a slot in
  0..POS.length-1; soccer's `sportInjSlot` spreads it over the unit's four men and pro football's `sportInjExtra`
  adds a backup. So any test that waits for a hurt backup or reserve in hockey, basketball or baseball waits
  forever, and a screen that only draws a badge for those men cannot be measured at all.
- Two columns measured on runs of different lengths are not a comparison. The published column of the injury table
  came from a 150-advance run and the fixed column from a longer one, which made its zeros inferred and understated
  its worst case ("out 81 game days" for 35 against the real "out 97 game days" for 42). Same seed, same length,
  one run each side, or say in the note that one side is inferred.
- A group that might not reach its case must FAIL, not pass. Round 137's first bowl-gate had an `else ok(true)` for
  the case it could not construct; it reported MATCH 16 while three of its claims had never run, and the check count
  (`field drawn 2` where three were written) was the only sign. Count the checks per group, print the counts, and
  exit non-zero if a group is empty, the way goals.js and bowl-gate.js do now. And where the case is rare, build it
  rather than wait: pro basketball has three open dates in 82 fixtures, so 60 presses in a shared seat never met the
  label case it needed (its "0 of 60" read like a pass), and the no-game-count fallback is 1 absence in the 82 a 400-advance run saw across the three daily leagues. Both are
  constructed now, from the fixture list, and both fail on the published build.
- A record set after the fact is not the season that was played. The bowl pool is built by `_select` from the real
  record, so a team whose wins are set with `SEA.rec[my]=[6,6]` after selection is in no pool and every assertion
  about its bowl passes vacuously. Play a team that really earns the state (Duke at 2 stars finishes 6-6, in the
  pool and outside the twelve-team field; Purdue at 3 stars finishes 5-7, in no pool).
- `flash` carries only `{type,step,cup}` in the postseason: no `g`. A test that reads `flash.g` there judges nothing
  and says so only in its counts. Find the game the way the screen does, from `SEA.series` or the round's container.
- Seed 0 throws "could not fit the baseball schedule" for every baseball team; 1, 5 and 123456 are fine. It is not
  reachable from the UI (the seed box does `parseInt(v,10)||123456`, and every seed the box can produce was measured
  working in all seven), so it is a test-time hazard only: never seed a baseball dynasty with 0.
- `node test/run-all.js --fast --list` is not a listing. There is no `--list`, so it starts the whole two-hour tier.
- `SCREENS=<dir>` on golden.js writes nothing if the directory does not exist: make it first, or the grep that
  follows reads an empty folder and looks like a clean result.
- Walking a season step by step: take the games the step actually added, never `weeks[weeks.length-1]`. `weeks` stops
  growing when the postseason starts, so that expression re-reads the last week of the regular season once per
  postseason step. In round 137 it made a measurement report 28 cases in pro football (every one at its step 17, four
  per club: the same games four times) and 42 in soccer, where the true answer in both is 0. `SEA.step-1` is wrong
  for the same job, because an advance skips off days and byes. The postseason's own games are in `SEA.rounds` and
  friends; take what those containers gained.
- A missing control is invisible to a test that asks whether a control works. Round 137 asked twice whether every
  game-page button opens a game, got a clean answer both times, and missed that college football's 31 bowl cards and
  pro football's 27 playoff cards carry no button at all. The question that found it in one run was: how many played
  cards does this screen draw, and how many of them carry a key? Count what should be there against what is, not
  only whether what is there works.
- Setting a view's module state does not press its tab. `bracketView` resets `postTab` to a tab in its own list, so
  a test that assigns `postTab='bowls'` renders whatever tab the view prefers and reports the same numbers for every
  tab, which is how a screen can look measured and never be rendered. Press the league's own handler
  (`LEAGUE.ui.subtab({dataset:{p:'bowls'}})`) and check that it returned true.
- An expectation of zero is a claim that needs its own evidence. post-cards.js first expected college basketball to
  draw no postseason card, and its own count said 24. Print the count beside the assertion so the two disagree out
  loud.
- Soccer plays two games at one step (a league match and a cup tie), so `games.find(g=>g.home===my||g.away===my)`
  returns the first of them whichever one the screen is showing. Pick by `!!g.cup===!!flash.cup`. Reading the wrong
  one made a correctly served two-match ban look like a man playing while suspended.
- Never wait out a timing rule with a busy loop. `plan-chosen.js` tested the 250ms confirm floor with a spin, which
  is the trap `hk-ot.js` records: under the tier's eight processes a wall-clock wait is not the wait you asked for.
  Set the timestamp the rule reads (`PLAN_ARM.at`) instead, so the rule is measured and the clock is not.
- Match a man by his roster slot, not his name. A club can carry two men of one name, and then a fit namesake in a
  box score reads as the injured man. Resolve the name to slots and require the one you mean (0 ambiguous cases in
  round 137's sweep, but only because it was checked).
- `injuryHTML` takes the injury list, not the team. Passed a team name it throws on `.some`, which looks like a bug
  in the panel.
- A geometry probe that compares rects must drop anything off screen first. The first run of the call-card probe
  counted ten collisions between a control and a call option whose coordinates overlapped a thousand pixels below
  the fold, where no thumb can reach. On-screen rects only, or the number is fiction.
- `elementFromPoint` returns null outside the viewport, so a probe that uses it is honest about this by accident
  while a rect-intersection probe is not. When the two disagree, the rect probe is the one that is wrong.
- A probe that reaches a game state by a shortcut can skip the state it is looking for. Using `skipLive()` to hop
  between calls suppressed the app's own scroll-the-card-into-view, which is the thing that moves an option onto a
  control's pixel: the probe reported zero and the fault was real.
- A loop that waits for a qualifying case must dispose of the cases that do not qualify. Mine hit the first call,
  found nothing, and spun on it for the rest of its budget, reporting "none found" seven times over.
- Check which way a boolean reads before trusting a FAIL. Two assertions in the new test were inverted (`!r1.ask`
  where the pass case is `r1.ask`), so a correct fix reported failure, and a per-sport line printed FAIL in front of
  a note that described a pass.
- A test on a label must assert the label against what the press does, measured in the same loop, not against the
  value you think is right. The first version of the pass-and-play test compared the button's date with the date of
  that coach's next game, and it would have passed a label that still promised a game the coach does not play. The
  version that is in the tier asserts three classes against the outcome, so the published build fails all 39 label
  checks while every outcome check passes, and those passing checks are the proof that the new labels are true. Two
  of the three have one expected outcome (the device handed on with the day unmoved, the day simmed); the Play class
  is a disjunction, because a coach whose game a later coach hosts hands over instead of playing. Say which it is,
  or the doc claims a check the test does not make: this one said for a while that the Play class was checked
  against a live game for that coach, and it was checked against nothing at all.
- Before relabelling a button, measure what pressing it does. In a shared seat a press by a coach who is not last
  leaves `SEA.step` where it was; only the last coach's press moves the calendar. Naming that coach's next game,
  which is what the solo branch does, would have described a jump that never happens.
- `SCREENS=dir` names its files `<team>#<seed>-<year>.txt`, with no league in the name, and two leagues share a
  first case: pro basketball and hockey both open on Boston. Dumping both into one directory silently leaves one
  league's screens unread, and the diff looks complete. One directory per league, or the comparison is a third
  shorter than it appears.
- A screens diff against the published build answers the wrong question on a branch with commits in it. Mine showed
  an injury line changing from "out 119 more game days" to "out for the season", which belongs to an earlier commit
  and not to the change in hand. Diff against `git archive HEAD`, built into its own directory: the golden was
  recorded on the branch, so the branch head is what the move is measured from.
- "Every changed line is the thing I changed" is a claim about all of them, so filter all of them and count what is
  left. Reading the top of a `uniq -c` showed 14 shapes out of 216 and I wrote the claim off that. Filtering the
  whole diff left 34 lines in baseball alone, every one a date line gaining or losing the dash the inserted row
  splits off when the markup is flattened. The claim turned out right and the evidence for it was not, and the gap
  between those two is where a real difference would have hidden.
- A flattened-markup diff moves punctuation onto neighbouring lines. A row inserted between two others takes the
  previous line's trailing dash and can pick up the next result's W or L, so a residue filter needs those shapes or
  it reports changes that are nothing but the insertion.
- An extraction regex over the app's own markup must allow whitespace between tags. A row pushed across two source
  lines went unseen by a test's own regex, which then reported a league drawing no rows at all, and every group in
  that league passed.
- A flag is a bad gate for a group in a test that has to fail on the old build: keyed on `LEAGUE.showRest`, the
  slate test's main group did not run at all on the build that lacks the flag, so the fault it exists for went
  unmeasured. Key a group on the sport. **Written here and then done again within the hour**, with
  `LEAGUE.outInGames` in the injury test, which reported MATCH on the build it exists to fail. Reading this list is
  not the same as checking against it: before calling a test done, run it on the old build and look at whether the
  group you care about ran at all, not just at the verdict.
- A test that reads text next to a name goes stale the moment the name becomes a link. Two broke this way in round
  137, both of them tests that had passed on the same build an hour earlier. Stripping tags with a space leaves two
  spaces where one was, so `polish.js`'s `/(start over|back up) ([A-Z]...)/` stopped matching and the check it exists
  for fell from 19 cases to 1 (its floor of 5 is the only reason it failed rather than passing on nothing): collapse
  `\s+` after stripping tags. And a name finder must strip both possessive forms, not just `'s`: once a surname
  ending in s took the apostrophe alone, `hk-ledger.js` read "Lyons' shot gloved down by Chisholm" as naming the
  goalie first and reported 14 of 5331 feed lines under the wrong club on a feed that was right.
- Three pages outrank `view` in the render chain (the `<main>` expression in `99_app.js`): the game page
  (`gameSel`), the player page (`playerSel`) and the team page (`tacticsOpen`). A test that sets `view` and reads
  the pane is reading whichever of those is still set, so a check can pass or fail on a screen it never meant to
  draw. It is also why round 137's stale pane was invisible to every test that opens a page and then advances: they
  all read the page they opened. Set the selections to null before reading a tab, and after an advance read what
  the user would see, not what you asked for.
- A browser check that asserts the result card is on the page must first ask the app whether there was a game to
  show. Asserting `.hero` flatly failed 1 run in 4 of round 137's wide-layout test on a build that was right, in
  college football alone, which is the one of the three with bye weeks: on a bye there is no card to draw.
  `heroGame()` is the app's own answer. I first blamed the 1500ms half-reveal timer as well and that was wrong: the
  reveal draws `<div class="hero half">`, which a `.hero` selector matches, so the timer could not have caused it.
  The wall-clock wait was replaced by `waitForFunction` on `reveal!=="half"` anyway, because this list already says
  not to wait out a timing rule with a clock, not because it was shown to be the cause.
- `golden.js`'s loader puts the page's nodes in a global (`__nodes`), so loading a second game in the middle of a
  league's run retargets every `__ev` read that follows to the other game's screen. In round 137 that made three
  groups of a new test come out empty, which read exactly like three unreachable cases; the fix was to give the
  second game its own loop at the end of the file. One game per loop, or re-capture after every load.
- A group's case count is a claim that the thing happened, not that the code was called. Round 137's sim-ahead
  group counted 21 cases while only 6 were real: `simAhead` returns at once when `canSkip()` is null, so the other
  15 cases asserted that a pane which nothing had touched was unchanged, and two of them then failed honestly on a
  correct build. Have the step that makes the result arrive return false when the path refuses, skip the case, and
  print why. And where the case needs a particular state (a step that offers Sim ahead, a shared seat that has
  played two whole steps, `handoff` cleared the way the button clears it), walk to that state BEFORE opening the
  page you are about to read: the walk is itself an arrival and clears the pane under the case.
- A test over a function has not measured the screen, and two facts make that easy to get wrong. `gameSel` is the
  descriptor the card's own handler builds, `{w,home,away,cup,series,no}`, not the game object: set the object and
  `gamePageGame()` returns null and the page draws "That game isn't in this season's record", which reads exactly
  like a feature that was never wired up. And the result card comes up in its half-reveal state (`hero half`),
  which carries neither the headline nor the paragraph by design, so a render straight after an advance shows
  neither; set `reveal=null` and render again. Round 137's game-summary test asserted the paragraph out of
  `gameStory` 49 times and said MATCH while the paragraph had never been seen on a screen in any test, and the
  golden walk draws neither surface (0 `gstory` in the whole fast walk of all seven), so nothing else covered it.
  Then the first version of the screen group passed vacuously in all seven: written `!scr.hero||(...)`, with
  `flash` already cleared two lines above, so `scr.hero` was false everywhere and the group asserted nothing. That
  is the second time this round, so: walk to the case, print how far it had to walk, and require it.
- Never inline prose in a quoted `sh -c` string. Round 138's full-golden re-record died silently because the note
  text went inside `xargs -P 4 -I{} sh -c '... --note "..."'` and the notes contain apostrophes ("star's pull",
  "cfb's upPaid45"), which closed the string: the shell died on a syntax error before node ran, nothing was
  written, and the bounded waiter sat looking for a completion line that could never come. Put the note in a file
  and pass `--note "$(cat file)"`, and parallelise with background jobs and `wait` rather than `sh -c`. The fast
  re-record in the same hour worked only because it called node directly in a loop.
- **A SCREENSHOT IS ONE SCROLL POSITION, NOT A LAYOUT MEASUREMENT** (17 December, after reporting TWO faults from
  the release phone shots that measurement then showed were not faults). The shots caught pro football's live screen
  at scroll 270 of a possible 1801 and soccer's at 399 of 1902, so a drive-chart row sat under the action bar and a
  strip was cut off at the top of soccer's live screen. Scrolled to the end, 0 of 9 rows are under the bar (the last
  row's bottom is 734px clear of it), and `fitBar()` had measured the two-row bar correctly at 135px throughout.
  Soccer's strip is the BOTTOM EDGE of the live header block: at scroll 399 `.wtop` sits at top -283 with 23px of
  its 306 showing and `span.poswin` at top -10, and at scroll 0 `.wtop` sits at top 116, whole. `#minibar` is
  display:none with height 0 there and NO fixed or sticky element overlaps y=0, which is the check that separates
  an overlay from scrolled content; without it "not a fault" would have rested on the wrong element, since the
  win-probability bar I checked first (`.livewp`) is off screen entirely at that position.
  Both reports went to Ian and into a tester note before they were checked.
  So: before calling anything in a phone shot cut off, hidden or clipped, drive the page to the scroll position where
  it would have to be wrong (the end of the list, the top of the page) and read the rects there. The same session
  also read hockey's live header as a bug from a shot. Measured afterwards in all seven
  (`tools/measure/headerorder.js`), every sport reads its header and its rows the SAME way: six away-first, soccer
  home-first in both halves because that is how football is written. Three in one session from reading a picture.
- A rect past the viewport is not a measurement of clipping. `tools/measure/box-overflow.js` compared element
  rects against `clientWidth` and reported four of the seven games clipping the game page at 390px, which I told
  Ian; the figures were real and the conclusion was wrong. The box tables sit in an `overflow-x:auto` wrapper
  (`src/core/96_moments.js:209`) under `html,body{overflow-x:clip}`, so their content runs past the viewport and
  is reachable by dragging. Ask whether an overflowing element has an ancestor whose computed `overflow-x` is
  auto or scroll AND whose `scrollWidth-clientWidth>1`; the corrected probe reports 0 clipped in all seven. This
  is the same shape as the `elementFromPoint` note above: the honest probe is the one that cannot see off-screen,
  and the rect probe is the one that lies confidently.
- `wait -n` does not exist in this Mac's bash (3.2), so the usual `while [ $(jobs -r | wc -l) -ge 4 ]; do wait -n; done`
  throttle fails open: it spins, writes "wait: -n: invalid option" as fast as it can (12.5MB in one round 148 run)
  and starts EVERY job at once instead of four. It looks like a working cap right up until you count the processes.
  Use `xargs -P 4`, or a plain `wait` after each group of four, and count with `pgrep` before believing the cap held.
- **`attrOf(p)` DERIVES a fresh object on every call, so mutating what it returns proves nothing** (15 December,
  after it invalidated two experiments in a row and nearly produced a false headline). Measured: read `pbk` 63,
  set it to 99, called `attrOf` again, got 63, and the two objects are not the same object. The first experiment
  set `p.r=99` on football's four linemen and the season came back bit-identical; the second set 76 of their
  ATTRIBUTES to 99 and the club's shape did not move by a thousandth (`blk` 0.191 both times).
  **And `.r` is no lever either, for a deeper reason worth keeping.** `fbShapeOf` sums `P.w*W[k]*(A[k]-p.r)`: the
  shape is a GAP between an attribute and the man's own rating, and `attrOf` DERIVES the attributes from that
  rating, so the gap is invariant to it. Measured: `R[4].r` 62 to 99 left the club's shape byte-identical, `blk`
  0.191 both ways. So raising a man's rating moves his attributes with it and the shape not at all.
  I read my first run as "the offensive line carries no weight in the simulation" and was about to build weight
  for it. **That conclusion was unfounded, and so is its opposite: whether the line's men change what a simmed
  game produces is UNMEASURED.** What is only a code reading, not a measurement: `POS` gives OT `w:0.12`,
  `ATTRS.w.OL` carries 19 attributes, and `fbShapeOf` feeds `O.blk` into `fbDriveMod`'s `gain` term. To test it
  properly, change what SEEDS the attributes, or compare clubs whose linemen genuinely differ. Do not quote this
  paragraph as evidence either way.
  The control that should have caught all this did not: boosting the quarterbacks DID move the season, which I
  read as "the probe works", when all it showed was that `.r` perturbs a season somehow. A control has to
  exercise the same lever as the experiment.
- Round 151's note that "no football game here records a stat for a lineman" is OUT OF DATE. Measured on the
  published build: `STAT_KEYS.OT` is `["pan","ska"]` and the starter records them (slot 4 after a pro season: 16
  games, 76 pancakes, 12 sacks allowed). The backups at 14, 24 and 34 record nothing, which is the usual
  starters-only rule. So a build that gives the line more weight needs NO new stat key and no `glStride` move.
- Do not run a probe, a golden or anything else beside a tier. A tier at four workers and two browsers is already at
  Ian's cap, and the measurement probes I ran next to one made "pro basketball: the win chance follows the score in
  overtime" fail in it; alone on the same build it MATCHes over 900 samples. The tier is cheap to wait for and a
  contaminated tier costs an hour to disbelieve.

## Build and check
- `python3 build.py <lg>` (lg: nfl, cfb, nba, ncaab, nhl, epl, mlb). No argument builds **cfb only**, not all
  seven: this note said otherwise until round 137, and a measurement ran against a stale page because of it.
  Build each sport you touched, or `build.py site` for all seven. After a build, check the page's mtime moved
  before measuring: a stale page parse-checks and tests clean, and silently answers for the old code.
- After every build, parse-check the output: a comment has swallowed code three times (much of the code sits on long
  single lines, so a `//` comment added mid-line comments out the rest; use `/* */` there). Extract each page's
  `<script>` and run `node --check` on it; `node --check` any test you edit.
- Tests that force an older engine (`A.ENGINE_V=11` and the like) read engine 43's 24 attributes wrongly; keep the
  career's own engine when it is newer (attrs-hs, attrs-bb, attrs-fb do).
- Measuring scripts in `tools/measure/` (sc-*, bb-leaders, hk-leaders, bs-leaders); each takes `DIST=<dir>`.
- Test tiers: `node test/run-all.js --fast` (about two hours; `--resume <log>` continues from a log). The targeted tests
  for a sport are its own `test/<sport-prefix>-*.js` plus boxscores, statsum, attrs, real, storage, live-stats,
  highlights, rewatch and the motion test, run in parallel (xargs -P 6).
- Known failures in the fast tier that also fail on the published build are listed in the latest round notes in
  ARCHITECTURE.md; anything not on that list is new and gets investigated.

## Releasing (the procedure of rounds 128 and 135)

Ian merges and releases. Everything below up to the merge is mine; the last step is his.

1. Build the whole site from the tested source: `python3 build.py site` (all seven plus the landing page as
   index.html and version.json, into dist/site/). Wait for the summary line in a fresh output file.
2. Parse-check every page: `tools/parse-check.sh dist/site` (ok for each of the seven).
3. Tests: the fast tier on the build being released, `WORKERS=4 BROWSERS=2 node test/run-all.js --fast` (about two
   hours), which is what rounds 135 and 136 ran. Known failures are the ones listed in the latest round notes in
   ARCHITECTURE.md, with the ones the published build fails too named as such; anything not on that list is new and
   gets investigated before the release. `--quick` (round 80's pre-release rule) only when Ian asks for the longer
   tier.
4. Old careers: prove engines 41 to 44 identical to the published build (`tools/fp-dump.sh` on both builds, then
   `tools/fp-compare.py`, field by field). Re-record a sport's goldens only where the change is measured and meant.
5. Phone check (round 136): `node tools/phone-shots.js` (DIST=dist/site, shots in dist/phone) writes four screens for
   each of the seven games at 390px under Playwright's iPhone emulation: the title, the team page, a live match and a
   box score, each as the phone shows it. Clear dist/phone first (`rm -f dist/phone/*.png`): the shots of a previous
   run sitting there read as a pass. Then read the run's last line, not the file count: it says `SHOTS 28 in <dir>`
   when every screen came up. Round 136 had this run die on its first page (a relative DIST makes file:// an invalid
   URL, since fixed) while 28 old shots sat in the folder, which counted and grepped like a pass. Read all 28 by eye
   before the release: nothing cut off, nothing hidden under the action bar, no text overflowing its row, the box score
   readable without zooming. A MISSING line means a screen never came up, which is itself a bug.
6. Copy to the repo root, which is what GitHub Pages serves:
   `cp dist/site/*.html dist/site/version.json .`
   and, once the home screen work is released (docs/APP.md), `cp dist/site/sw.js dist/site/app.webmanifest .`. A version.json
   written by hand must keep `"app": "off", "keep": "on"` (docs/MOVE.md): without it every player's kept pages are thrown away at their next opening.
   and `cp -r dist/site/data .` if that folder exists (tools/slim.js, 31 December 2026), without deleting the old files in
   data/: a page a browser kept still asks for them. The site's pages are then the tested ones slimmed, so compare the root
   with dist/site in step 7, not with dist/ (docs/LOADING-2026-12-31.md).
7. Check each root page is the build the tests ran, byte for byte: `for f in dist/site/*.html; do cmp "$f" "$(basename $f)"; done`
   and `for f in dist/*.html; do cmp "$f" "dist/site/$(basename $f)"; done` (nothing printed means equal). version.json's
   stamps must match each page's own BUILD_ID.
8. Smoke test the released pages: open each one, start a career, play a game, check the title screen's build stamp is
   the new one (`node tools/_stampcheck.js .`: the stamp sits below the fold at 390px, so the phone shots cannot show
   it), and run the reported-case tests against the root build (`DIST=$PWD node test/regressions-parts.js`,
   about 8 minutes, each case in its own process: `regressions.js` in one process runs out of memory; and `node test/confirm-taps.js .`).
   A relative DIST is safe everywhere now, and was not: `file://` plus a relative path is an invalid URL, so a browser
   test died on its first page. Round 136 measured 48 of them dying that way and now resolves the path at every
   `file://` in test/ and tools/ (`path.resolve`, never `path.join`), so a hand-run takes `DIST=dist/site` or a bare
   `.` as readily as an absolute path. The invariant: `grep -rn "'file://'+path.join(" test/ tools/` returns nothing.
   Written before it was true: the first sweep ran over test/ only, and the grep still found six in tools/, one of
   which (`_cliphold.js`) was a real seventh instance of the hole and died on `file://dist/hockey-coach-pro.html`.
   Every browser test honours DIST now. Thirteen of them used to ignore it and always read dist/ whatever you
   passed, which made a release-time hand-run against the root build pass on the wrong build in silence. Measured
   before and after on `bb-moveup.js` with DIST pointed at an empty directory: the old code printed MATCH from dist/,
   the new code fails in the directory it was given. Twelve of the thirteen built a `file://` url; the thirteenth,
   `idb-close.js`, serves over http from DIST, which is why the file:// grep never found it.
9. Notes: the round's entry in ARCHITECTURE.md (what changed, what was measured, the fast tier's failures and which of
   them the published build has too, what is open), and the tester-facing summary. Commit on the branch as in rounds
   128 and 135: `Round <n> release: published pages (dist/site to the root, version.json)`.
10. Ian's part, after he has the phone shots and the test results. Rounds 128 and 135 went onto main as a
    fast-forward, not a merge commit (main's first-parent history is the round's own commits; the last merge commit is
    round 112):
    `git checkout main && git merge --ff-only <branch> && git push origin main`
    A push to main is the release: Pages deploys within minutes, so say "live once Pages deploys". Give the testers the
    build stamps with the release.

### Step 6 publishes everything in src/, not just this round (15 December 2026)

`cp dist/site/*.html dist/site/version.json .` copies every page, so it releases any earlier round that was built but
never published. Measured that night, publishing a one-line change to the hub: the live football pages were bef543f
and 25c6ca2, while a build of the same main added 17 chunks of round 159's clock work. The root had been a round
behind its own source since then and nothing said so.

So the root can be older than its own source. Check before building, not after:
`for f in *.html; do cmp -s "$f" "dist/site/$f" || echo "$f differs"; done`
Run on the 15 December root this names football-coach.html, football-coach-pro.html and index.html: the two football
pages because the root is a round behind them, and index.html because its Builds line still carries football's live
stamps. A held-back game always shows up twice in that list, as itself and through index.html.

**version.json is the trap.** Every game fetches it on load (`99_app.js` `versionCheck`), and a page whose own
BUILD_ID differs from its entry draws "A newer version of this game is out" with a reload button that fetches the
same page again. Publishing a fresh version.json while a game's live page is behind banners that game until it is
rebuilt too, and the button never clears it.

To publish a subset: copy only the pages you mean to publish, then write version.json with the new stamps for those
and the LIVE stamps for the rest. index.html's Builds line is rendered at build time, so the held-back games' live
stamps go back into it as well. Then prove no page can banner, which is the check that matters:

    for f in *-coach*.html; do
      p=$(grep -oE 'const BUILD_ID="[0-9a-f]+"' "$f" | grep -oE '[0-9a-f]{6,}')
      v=$(python3 -c "import json;print(json.load(open('version.json'))['$f'])")
      [ "$p" = "$v" ] || echo "$f WOULD BANNER: page $p, version.json $v"
    done

### A branch cut before 15 December erases the feedback line

The hub footer and every title screen carry one line asking a player what they think (until round 177: "where you wanted to stop"), which is the only
route a player has to reach Ian and the thing the Substack post asks them to do. It lives in `src/landing.html` and
in `renderTitle()` in `src/core/99_app.js` (commits 7735b246 and 659e46ef, on main). A round branched before these
landed rebuilds both files from its own source, so **its release build silently drops the line from the hub and all
seven games**. Merge main before the release build, and check the built pages:
`grep -c "Tell me what you think" dist/site/index.html dist/site/*-coach*.html` (every one must be 1).

Football is the exception, and only on the LIVE site: a build of main has the line in all seven, but the two football
pages were held back on 15 December so the round 159 work above would not go live unguarded. So that grep returns 1
for football while ianbott1.github.io/coach/football-coach.html has no line. It gets one on the first release that
rebuilds football.

## Design principles (Ian's decisions)
- The aim is to beat Football Manager: bottom-up play where about 24 attributes per sport drive what happens, and full
  matches worth watching (visual, realistic, real-time feel) over text play-by-play.
- Realism balanced with fun; results may move as long as they stay inside the calibration targets.
- Don't show the engine's numbers (goal rates, development boosts); describe effects in words. Live win probability is
  the agreed exception.
- Players who sim aren't punished: simming does about what the computer managers do; only excellent in-game decisions
  beat it.
- The game never tells the player which plan is best.
- Highlights keep the suspense: never reveal a goal or whose chance it is before the ball arrives.
- Real players under invented names, ratings and stats modelled on real seasons; about 95% accuracy done fast beats 100%.
