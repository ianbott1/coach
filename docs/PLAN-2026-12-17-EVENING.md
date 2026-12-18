# PLAN FOR THE EVENING OF 17 DECEMBER 2026, SET 22:48 CST

Ian's ask, 22:48: a very ambitious plan that tackles key building items. This is that plan. It is his, not the
heartbeat's. Freeze at 06:00, report at 06:15.

## The headline: ENGINE 60, EVERY OUTCOME DRAW IN THE ENGINE TAKES THE ACTING MAN

Ian, this afternoon: **"Every pixel of player movement and action should ultimately be determined by their rating.
That's how the real world works."** Tonight he has twice said to go bigger, so the target is the whole engine, not
one event a sport.

### Measured first, and it is one fact repeated in five engines

Every sport carries the same contract: `playGame(rng, eloH, eloA, planH, planA, opts)` (football
`50_drives.js:470`, basketball `50_game.js:770`, baseball `:968`, hockey `:693`, soccer `:963`), with basketball's
`possession(rng, edge, mode, st, pressed, m)` resolving from a team edge. Football's whole drive is ONE draw,
`50_drives.js:255`, against a touchdown share, a field-goal share and a turnover share: no catch, tackle, sack or
block exists in it.

**The five game files hold 157 draws:** football 42, soccer 39, basketball 28, hockey 26, baseball 22.

And the draws split in two, which is the sharp version of Ian's complaint:

- **Draws that pick WHO.** Already weighted by rating in several sports: soccer `50_game.js:483` and `:502` pick by
  weight, `hockey/10_players.js:126-139` weights scorers and assists and was tuned in November.
- **Draws that decide WHAT HAPPENS.** These take team aggregates and **not one of them sees the acting man.**

So a player's rating already decides whether he is NAMED, and never decides whether he SUCCEEDS. That is the gap,
stated exactly, and it is why all seven sports already "pass" the ratings ledger in this repo: that ledger dosed ten
men and read the TEAM.

### What engine 60 does about it

1. **`actorRoll(rng, actor, opp, base, w)`** in `src/core/20_engine.js`, gated `ENGINE_V>=60`: the outcome of a
   contested event given the man doing it, the man against him, the rate the engine already uses, and how hard the
   rating presses. **It returns the same mean as `base` when both men are league-average**, so wiring it without
   recalibrating cannot move a league.
2. **A census of all 157 draws**, written to `docs/DRAW-CENSUS.md`: file, line, what it decides, and which of the
   three it is (picks who, decides an outcome, or neither, which is clock, weather and narration). This is the
   night's measured artifact and the build list for every night after it.
3. **Wire every outcome draw to `actorRoll`,** sport by sport, each one gated, each one measured.
4. **`test/actor-bands.js`, a standing gate test**, so a later round cannot quietly flatten an action again. This is
   the piece that makes tonight permanent rather than a one-off.

**The number Ian can hold at 06:15:** of the outcome draws in the census, how many now take the acting man.

### Acceptance, written before any code, the same three everywhere

1. **Nothing visible moves at the league level.** That sport's calibration figures stay inside the engine 59 band.
2. **The event is driven by the man.** Outcome rate across the actor's rating bands is monotonic and the
   top-to-bottom gap clears 2SE.
3. **Engine 59 is untouched.** Gated `ENGINE_V>=60`, `ENGINE_NOW` stays 59, seven fast goldens stay MATCH.

## The clock, with a default for every decision

| until | block | what it produces | default if it overruns |
|---|---|---|---|
| 22:48-23:40 | **Block 0: finish "Ship it."** | Engines 55 to 58 byte-identical to the published build, football's targeted tests, the passing commit tagged the engine 59 candidate. | Never drops. |
| 23:40-00:45 | **Block 1: the instruments.** | `actorRoll` in core; the band probe that reports 2SE and fails loudly when it measured nothing; and the full 157-draw census in `docs/DRAW-CENSUS.md`. | The census alone is worth the night: it is the first map of where ratings do and do not reach. |
| 00:45-02:00 | **Block 2: pro football, every outcome draw.** | `rollDrive` becomes a loop over plays, and each play's outcome draw takes the men on the field. Band probe before and after. | The pass alone, gated. |
| 02:00-03:00 | **Block 3: basketball, every outcome draw**, both pages. | The shot, the foul, the rebound wired in `possession`. | The shot alone. |
| 03:00-04:00 | **Block 4: hockey.** | The shot, the save, the faceoff. | The save alone. |
| 04:00-04:45 | **Block 5: baseball.** | The at-bat, the fielding play. | The at-bat alone. |
| 04:45-05:15 | **Block 6: soccer.** | The chance and the finish, where `:497` and `:502` already pick the man. | Measure only; soccer is the one sport whose picks are already weighted. |
| 05:15-06:00 | **Block 7: freeze.** | `test/actor-bands.js` in the gate, seven fast goldens MATCH, calibration figures for every sport touched, commit, push, and a report naming what is built, what is gated, what is unproven, and the census count. | Never drops. Drop the last unfinished sport instead. |

**"And more", if blocks come in early:** pro football's future drives shown completed, hockey's period labels, the
two-passer case needing a real injury lever, soccer's 1,733 summer arrivals that can lose a name.

## Standing decisions, so nothing waits on Ian

- **`ENGINE_NOW` stays 59.** Every piece gated `ENGINE_V>=60`; the seven fast goldens must stay MATCH after each
  wiring. Six minutes, and it is the whole safety net.
- **Re-record nothing tonight.** One full golden pass at the end only if a gate leaked.
- **Cap every premise probe at 15 minutes.** Wrong premise: drop the piece, log one line, move on.
- **A draw wired, gated and uncalibrated is an acceptable result. A draw whose league rate moved is not.**
- **Fallback if everything fails:** engine 59 at the verified commit is releasable on its own.

## What Ian does, and only Ian

Release, push to main, merge, publish. Nothing tonight goes to the repo root or `version.json`.

