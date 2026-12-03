# Coach: working notes for Claude

Seven single-file browser sports-management games on one engine: College and Pro Football, College and Pro
Basketball, Pro Hockey, Soccer, Pro Baseball. Source `src/` (core plus one folder per sport, leagues in `src/leagues`),
built by `build.py` into `dist/*.html`. Published at ianbott1.github.io/coach from the built pages at the repo root.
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
- Keep going between steps while work remains; don't stop to ask what's already been decided.
- No em dashes in messages drafted for Ian or the testers.
- Commit on a branch; Ian merges and releases. Don't push to main.

## Engines: old careers never change
- Every save carries its engine (`u.engV`); `ENGINE_NOW` (core `20_engine.js`) is what new careers get. New behaviour is
  gated on the engine (e.g. `scV43()`, `bbV43()`, `hkV43()`, `bsV43()`; `ENGINE_V>=43` in drawing code).
- After any change, prove the older engines are identical: `ENGINE_NOW=<n> node test/golden.js dist/<file>.html --fast
  --check` and compare the fingerprint with the build of the commit that engine shipped on (engine 41: tag or commit
  before e42; engine 42: tag `e42-base`; engine 43: main, 743e47c, the published build). The MISMATCH it prints is against
  the current golden file; the hash is what to compare. Field by field: `tools/fp-dump.sh` on both builds, then
  `tools/fp-compare.py` (round 136; this machine's engine-43 `universe` differs from the recorded goldens, cause open).
- Re-record a sport's goldens (`--write --note "why behaviour changed"`, fast and full) only after its change is
  measured and meant.

## Build and check
- `python3 build.py <lg>` (lg: nfl, cfb, nba, ncaab, nhl, epl, mlb); no argument builds all seven.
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
