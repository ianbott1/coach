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

### Done and measured, not yet committed (the second batch)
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
- 14 RAW screen dumps, `$SP/scr-new` and `$SP/scr-head` (`$SP` is
  /private/tmp/claude-501/s/085514742691/scratchpad), started 09:06, marker file `$SP/SCRDONE`.

### Next action
1. Diff `$SP/scr-new/<league>` against `$SP/scr-head/<league>` per league and filter the whole diff, not its top:
   only the story paragraph and the jump bar should have moved. The head build is `$SP/head-src/dist` (4de3edb).
2. Re-record the seven goldens, fast and full, `--write --note`, then check the full record's first season against
   the fast record field for field.
3. Commit the batch (one commit).
4. `WORKERS=4 BROWSERS=2 node test/run-all.js --fast`, about two hours, nothing running beside it. Known failures:
   the three above, plus `fb-full.js`'s Clemson case and `migrate.js`, all pre-existing.
5. Push the branch. Ian merges and releases.

### Open, not from this work
- `test/migrate.js`, 60 of 2253 old college-football saves; the round 67 normaliser is missing later deliberate
  screen moves.
- `test/fb-full.js`'s Clemson case: identical failure on the branch head.
- Held for Ian: "He's" on a woman's name (Leilani Barlow). The cheap fix, stop generating female first names in
  men's leagues, re-records every golden in all seven; the alternative is per-player pronouns through every
  template.
- Offered to Ian and awaiting his word: a scheduled heartbeat task for unattended runs, and a measured decision on
  type-checking the JavaScript in place (`tsc --noEmit --checkJs` with JSDoc, no build change).
