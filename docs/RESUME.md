# Resume here

Last updated: 8 December 2026, 02:45 (round 139: measured, nothing built, see below).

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

## Also measured overnight
Grokbot's goal 3 (settings persistence): the app STATE holds. Highlights set to Full and speed to
Slow before game 1 survived five games and every call answered in all seven, 183 checks, no drift.
That is a headless check: it set `S` directly against the harness's stubbed DOM and never drew a
call card, so it does not reproduce what Grokbot saw. Reproducing it in a browser, with the card
actually drawn and the buttons' pressed state read off the markup, is the natural next non-engine
item.

## Standing rules
Never push to main, never publish, never merge: Ian does those. Test runs capped at four workers and
two browsers. Nothing runs beside a tier. Verify by measurement, not by reading code.
