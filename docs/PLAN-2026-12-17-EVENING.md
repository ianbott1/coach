# PLAN FOR THE EVENING OF 17 DECEMBER 2026, SET 22:48 CST

Ian's ask, 22:48: a very ambitious plan that tackles key building items. This is that plan. It is his, not the
heartbeat's. Freeze at 06:00, report at 06:15.

## The headline: ENGINE 60, the acting man decides the event, in ALL SEVEN GAMES

Ian, earlier today: **"Every pixel of player movement and action should ultimately be determined by their rating.
That's how the real world works."** And at 23:0x tonight: he expects all sports done overnight and more.

**Measured before planning anything on top of it, and it is ONE fact repeated, not five problems.** Every sport
engine carries the same contract:

| sport | the resolver | what it is given |
|---|---|---|
| football | `50_drives.js:470 playGame(rng, eloH, eloA, planH, planA, opts)` | two team Elo numbers |
| basketball | `50_game.js:770 playGame(...)`, and `:117 possession(rng, edge, mode, st, pressed, m)` | a team edge |
| baseball | `50_game.js:968 playGame(...)` | two team Elo numbers |
| hockey | `50_game.js:693 playGame(...)` | two team Elo numbers |
| soccer | `50_game.js:963 playGame(...)` | two team Elo numbers |

And football's drive is settled by ONE draw: `rollDrive(rng, offElo, defElo, startYd, aggr, dmode, sm)` at
`50_drives.js:255` takes `const r=rng.r()` against a touchdown share, a field-goal share and a turnover share. No
catch, tackle, sack or block exists in it. Players enter afterwards in the narration, and in a credit pass
(`hockey/10_players.js:126-139` weights scorers and assists by rating).

**So across all seven games: a team aggregate decides the result and ratings distribute the credit. Nothing any
player does is resolved by what he is.** That is exactly the gap Ian named, it is the same gap everywhere, and it
cannot be tuned away because there is no event to attach a rating to.

**Engine 60 therefore adds ONE mechanism in core and wires it into five existing loops.** Not five builds: one
build, five wirings, seven games.

### The mechanism

`actorRoll(rng, actor, opp, base, w)` in `src/core/20_engine.js`, gated `ENGINE_V>=60`: the outcome of a contested
event, given the man doing it, the man opposing it, the rate the engine already uses, and how hard the rating
presses. It returns the SAME mean as `base` when the two men are league-average, so a sport that wires it without
recalibrating does not move.

### The event each sport wires first

| sport | event | where |
|---|---|---|
| football | the pass: caught or not | inside `rollDrive`, which becomes a loop over plays |
| basketball | the shot: made or not | `possession` already resolves shots |
| hockey | the shot: saved or not | the goal pass in the lines code |
| baseball | the at-bat: on base or not | the game loop's plate appearances |
| soccer | the shot: scored or not | the chance pass |

### Acceptance, written before any code, the same three in every sport

1. **Nothing visible moves at the league level.** That sport's calibration figures stay inside the engine 59 band.
2. **The event is driven by the man.** Outcome rate across the actor's rating bands is monotonic and the
   top-to-bottom gap clears 2SE. This is the measure the old dose ledger never took: it dosed ten men and read the
   TEAM, which is why all seven already "pass" and the gap stayed invisible.
3. **Engine 59 is untouched.** Gated `ENGINE_V>=60`, `ENGINE_NOW` stays 59, seven fast goldens stay MATCH.

## The clock, with a default for every decision

| until | block | what it produces | default if it overruns |
|---|---|---|---|
| 22:48-23:40 | **Block 0: finish "Ship it."** | Engines 55 to 58 byte-identical to the published build, football's targeted tests, the passing commit tagged the engine 59 candidate. | Never drops. |
| 23:40-00:30 | **Block 1: `actorRoll` in core, plus the band probe.** | The mechanism, and ONE reusable probe that bands an event by the actor's rating and reports 2SE, built so it fails loudly when it measures nothing. | The probe is the deliverable; it is what every later block is judged with. |
| 00:30-01:30 | **Block 2: pro football.** | `rollDrive` becomes a loop over plays; the pass wired to `actorRoll`; band probe before and after. | Leave it gated and uncalibrated, commit it unused, say so. |
| 01:30-02:30 | **Block 3: basketball**, both pages. | The shot wired in `possession`. | Pro basketball alone. |
| 02:30-03:30 | **Block 4: hockey.** | The save wired. | Measure only, wire tomorrow. |
| 03:30-04:30 | **Block 5: baseball.** | The at-bat wired. | Measure only. |
| 04:30-05:15 | **Block 6: soccer.** | The shot wired. | Measure only. |
| 05:15-06:00 | **Block 7: freeze.** | Seven fast goldens MATCH, calibration figures for every sport touched, commit, push, and a report naming what is built, what is gated, what is unproven. | Never drops. Drop the last unfinished sport instead. |

**"And more", if the blocks come in early:** pro football's future drives shown completed, hockey's period labels,
the two-passer case needing a real injury lever, soccer's 1,733 summer arrivals that can lose a name.

## Standing decisions, so nothing waits on Ian

- **`ENGINE_NOW` stays 59.** Every piece gated `ENGINE_V>=60`; the seven fast goldens must stay MATCH after each
  wiring. Six minutes, and it is the whole safety net.
- **Re-record nothing tonight.** One full golden pass at the end only if a gate leaked.
- **Cap every premise probe at 15 minutes.** Wrong premise: drop the piece, log one line, move on.
- **A sport wired, gated and uncalibrated is an acceptable result. A sport whose scoring moved is not.**
- **Fallback if everything fails:** engine 59 at the verified commit is releasable on its own.

## What Ian does, and only Ian

Release, push to main, merge, publish. Nothing tonight goes to the repo root or `version.json`.

