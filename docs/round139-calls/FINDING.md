# Round 139: what the in-game calls are worth, measured

Ian approved "build engine 46" for the in-game-calls work. **No engine change was built, because the
measurement says nothing in the call machinery is broken.** `ENGINE_NOW` is still 45 and no file
under `src/` was touched this round. What the night produced instead is the first measurement of
what every call in every sport is actually worth, and a table of the one number that is tunable.

I was wrong three times on the way to this, each time with a confident number behind me. All three
are recorded below, because the shape of the error is the useful part.

## The answer

**The prep call, before kick-off, is the biggest decision in the game, and following the scouting
report already pays in every sport.** Worth of following the report, win-probability points a game,
payoffs measured at n=48 a sport and the report's accuracy measured over 150 games a club:

| sport | a right plan gains | a wrong plan costs | report right | following it is worth |
|---|---|---|---|---|
| mlb   | 15.54 (se 0.27) | -6.59 | 77% | **+10.45** |
| nfl   | 10.94 (se 0.40) | -7.25 | 73% | **+6.03** |
| cfb   | 10.03 (se 0.43) | -6.38 | 69% | **+4.94** |
| nba   |  9.03 (se 0.46) | -3.67 | 62% | **+4.20** |
| nhl   |  9.52 (se 0.41) | -4.68 | 58% | **+3.56** |
| epl   |  7.72 (se 0.28) | -4.43 | 58% | **+2.62** |
| ncaab |  5.37 (se 0.39) | -3.11 | 58% | **+1.81** |

A right plan gains about twice what a wrong one costs, in all seven, which is the design the round-43
note states ("a wrong read costs half what a right one gains, so a guess comes out even").

## Three things the measurement rules out

1. **The counter layer is not broken. It is perfect.** The option that counters what the opponent
   ACTUALLY did is the EV-best option in **48 of 48 states in every one of the seven sports**
   (`truthIsBest` 100%, 93-100% at 95%). Rock-paper-scissors pays, every time, everywhere.
2. **Following the report lands on the best option exactly when the report is right, and never
   otherwise.** `evidIsBest` equals `favRight` to the state in all seven (35/35, 33/33, 28/28,
   30/30, 28/28, 28/28, 37/37). So the entire question reduces to one number: the report's accuracy.
3. **The gate is not the defect.** Over 460 call states, recall is 93 to 100%: almost every call
   truly worth 4+ points is put to the player, and the kinds the gate suppresses really are worth
   nothing (protect 0.5, push 0.1, pull 0.2, lock -0.3, final 0.3, fouls -0.0, two 0.7, onside 0.0).
   Round 49's `NEVER_ASK` list is vindicated on today's build.

## The one tunable number, for Ian

The report's accuracy is set by `favW`, the weight a club's usual style carries against each other
style: football `FB_FAVW3=5` (round 72, engine 3), hockey `HK.favW=5`, basketball `BB.favW=4`,
soccer `SC.favW=7`. Raising it makes clubs more characterful and scouting more reliable; lowering it
makes the report a lottery. The table is in `dose-table.txt`. At a modelled p=0.80 the prep call
would be worth 3.77 to 11.37 points a game instead of 1.81 to 10.45.

Two honest limits on that table. The p=0.70 and p=0.80 columns are a MODEL of the engine's sampling,
exact for football and basketball (model 0.69 and 0.63 against measured 0.73, 0.69, 0.62) and wrong
for hockey and soccer, whose weights are not `[favW,1,..,1]` (hockey's vary with the Elo gap,
`src/hockey/50_game.js:351`); both measured 0.58 against a model near 0.69. And measuring p at a
candidate setting needs a one-line env hook on `favW` per sport, of the kind `SPREAD_RUNS` already
has; there is no such hook in the build, so I did not measure the candidates.

**My recommendation, which is not a decision:** leave `favW` alone. Following the report already pays
1.8 to 10.5 points a game and the testers did not report it as unfair. The gap they felt is that
nothing on the screen says the prep call is the biggest decision of the night, or what following the
report is worth. That is a design and wording question, and it is yours.

## Where I was wrong, three times

1. **"Calls beat the plan, 20.8 against 12.0."** The call figure came from a greedy best-of-N over
   single playouts on a shared stream, which selects the luckiest future rather than the best
   decision. Not a skill ceiling. Retracted.
2. **"The options are near-equal in expected value."** Replacing one unmeasured claim with another
   on the same 56 games. The n=48 run says a right plan gains 5.4 to 15.5 points.
3. **"The scouting report is no better than chance in four sports (83% against 46%)."** That rested
   on 12 prep states a sport, which cannot separate 50% from 63%. At n=48 the spread is 58 to 77%
   with overlapping intervals, and `truthIsBest` is 100% everywhere, so there was never a structural
   difference between the sports. I had a build of the counter constants ready to start when this
   came back; it would have changed a layer that works.

The common shape: a figure computed from a selected maximum, or from too few states, read as a
mechanism. The guard that caught all three was the same one, asking what else could produce that
number before believing it.

## Tools, all re-runnable
- `tools/measure/call-gate-truth.js` what each call kind is worth; whether the gate asks the right ones
- `tools/measure/call-options.js` every option's expected win probability per state, plus the
  report's favourite and what the opponent actually did (`SEEDS=`, `ONLYK=prep`, `OUT=`)
- `tools/measure/opts-report.py` oracle, evidence and blind policies, each against the assistant
- `tools/measure/prep-report.py` the prep call factored: truthIsBest, favRight, evidIsBest, payoffs
- `tools/measure/prep-accuracy.js` the report's accuracy from the engine's own log, no replays
- `tools/measure/prep-dose.py` the dose table
- `tools/measure/plan-vs-calls.js` the first, flawed run. Kept because its failure is instructive:
  its oracle column cannot be told apart from luck selection.

## Data in this folder
`call-worth-by-kind.txt` (460 states, 7 sports), `per-option-ev.jsonl` (460 states with every
option's EV), `prep-n48.jsonl` and `prep-n48.txt` (336 prep states, 48 a sport),
`report-accuracy.txt`, `dose-table.txt`.
