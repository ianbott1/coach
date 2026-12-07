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

## State at 2026-12-07 09:10, branch e43-ledger-ui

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

### Running
- nothing.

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
1. Nothing is in flight and the branch is pushed. Waiting on Ian: the merge and release, the "He's" pronoun
   decision, and whether to spend a round on type-checking the JavaScript in place.
2. The type-check measurement is BLOCKED and must not be retried by a heartbeat: there is no TypeScript on this
   machine and the auto-mode classifier denied the npx download as undermining oversight. The config is written at
   `$SP/tscheck/tsconfig.json` and Ian has the one command to run it himself. Waiting on him.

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
