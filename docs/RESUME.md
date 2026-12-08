# Resume here

Last updated: 8 December 2026, midday (rounds 139 and 140 released to the branch; the merge onto main is
the only step left, and it is Ian's).

## Running
Nothing.

## Next action
**Rounds 139 and 140 are released to the branch and waiting on Ian.** Branch `round140`, which contains
round139 and the live `origin/main` (0ee9cff, round 138), so one fast-forward carries both.
Build stamps: cfb d44150f, nfl 40b26cd, ncaab 2c57125, nba 92e3d12, nhl 21c58bc, epl a6b8e57, mlb ca87582.

**Ian's step, when he wants it:** `git checkout main && git merge --ff-only round140 && git push origin main`.
Live once Pages deploys, a few minutes after the push. He has said I may do the merge; I have left it to him
because this one publishes to the live pages and his go-ahead was given before 139 and 140 were finished.

Everything the release procedure asks for is done and measured:
1. Seven fast goldens on the final build: all MATCH.
2. Old careers, engines 41 to 45 over five leagues: 25 of 25 fingerprints IDENTICAL to the published build,
   field by field.
3. Phone shots: SHOTS 28, 0 MISSING, all 28 read by eye.
4. Root copy: `cmp` silent both ways on all seven, `_stampcheck.js` MATCH, version.json agrees with every
   title screen.
5. Smoke on the root pages: two-tap confirms MATCH 195 checks; `DIST=. test/regressions.js` MISMATCH 3 of
   11183, and the three are the three round 137 proved pre-existing (pro basketball payroll, college
   basketball's healthy backup, baseball's shown chance). Nothing new.
6. Notes: the round 140 entry in ARCHITECTURE.md carries the round, the tier reading and the release.

### First item for round 141, measured in the release's phone shots
The fixed mini-bar covers the top strip of the live field canvas in hockey and baseball, which is where the
rink and the diamond draw their own scoreboard chip. Not a regression: it is older than round 140 and round
140 made it smaller, since the bar now waits until the real scoreboard has gone. Nothing in the tier sees it,
because `test/phone-live.js` measures the bar against the `.wscore` it copies and the chip is drawn on the
canvas. The rule that would close it is round 140's own rule applied to the canvas: while the field shows a
score of its own, the bar is redundant.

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
