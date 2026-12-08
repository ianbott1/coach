# Resume here

Last updated: 8 December 2026, morning (round 139 closed: the calls measured, no engine change, one
display fix built and kept; round 140 planned).

## Running
The fast tier on the round 140 build (`WORKERS=4 BROWSERS=2 node test/run-all.js --fast`), started about 08:25,
log `/private/tmp/claude-501/s/085514742691/scratchpad/tier140.log`, about two hours. Nothing may run beside it.
Round 139's baseline was ok 168 / fail 5: longrun --short, polish, boxscores, fb-full (the Clemson case) and
gamepage-click, the last of which is fixed on this branch. Two new tests are in it: phone-live.js and
prep-card.js. The fast tier on the round 139 build finished (ok 168, fail 5) and the two test edits after
it were run alone and against the published build.

## Next action
Round 140 is building on branch `round140` (off `round139`). Ian's two merges are still his and still first:
`git checkout main && git merge --ff-only round138 && git push origin main`, then `round139`.

Done this morning, each measured:
1. **The prep call is billed and the player sees his own record under it**, all seven sports. Every prep card
   carries one line saying this is the night's biggest call, which round 139 measured per sport (prep 11.4 nfl,
   10.7 cfb, 15.6 mlb, 9.0 nhl, 8.7 nba, 7.9 epl, 6.5 ncaab win-probability points a call, against a
   best-of-the-rest of 6.6, 6.6, 6.6, 3.7, 3.3, 3.5, 2.7). From the third graded prep of a season the card also
   shows his record under each of the three things he can do with the report: followed it, gone another way, left
   it to his assistant. No engine numbers on screen, and the game still never names the best plan.
   `test/prep-card.js` takes the assistant option every time, counts the results itself and reads the sentence off
   the card: MATCH 100 checks over seven sports, MISMATCH 98 on the published build.
2. **Baseball's prep card never warned you about a split report**, though the other four sports' cards have since
   round 39 (Muse's complaint). Found by the test above being off by one in baseball alone: a 2-2-2 report that
   the engine excluded and the card did not mention. `splitNote` added there.
3. **The phone's live screen**: the mini scoreboard no longer slices the scoreboard it copies, and the
   celebration banner is drawn over the field instead of across the run of play. `test/phone-live.js` fails on the
   published build.
4. Three of round 138's five phone faults were misreadings of screenshots, not faults: soccer's "empty NEEDS A
   DECISION box" is a 244-character card at the fold; the box columns were already known to be draggable; and the
   section labels are not flush to the edge (`.grouphead` has 16px of padding, which puts its text exactly where
   the cards under it start, measured in all seven). Three of five found by eye were wrong. A viewport screenshot
   cannot tell a card at the fold from a clipped one, and cannot see padding at all.

Left today: the postgame leading with the prep call, then one fast tier with nothing beside
it, then the notes and the branch for Ian.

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
