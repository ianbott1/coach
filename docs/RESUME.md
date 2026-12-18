# Resume

**SOCCER NEEDED NOTHING, and I was wrong to have said otherwise.** Ian asked for a recommendation at about 09:28 and
I recommended soccer. Reading it before building is what stopped the work.

Soccer has resolved shots per man since **engine 43**: the shot settles on the shooter's own composure plus his
finishing, or his long-shot rating, or his heading, chosen by shot type, against the keeper's positioning, reflexes,
handling and command, with `pg` referenced against the shooter versus his side's own expected mean. **That is the
design I derived independently for basketball and hockey, and soccer got there first**, with per-shot-type ratings
and a real keeper that neither of mine has.

Measured at engine 59, 679 goals named and none unmatched, each band's share of goals over its share of the squad:
0.103, 0.681, 1.065, 1.545, 1.936, **3.633**. Monotonic over six bands, a 35-fold range, against hockey's 0.95 to
1.18 after wiring. One limit: the denominator is squad share, so it mixes who shoots with who finishes; the source
settles the finishing half, the table alone does not.

**Nothing was built for soccer. The census now says not to wire it**, since a second rating term would double-count
and likely break a working calibration.

**A CORRECTION TO THE CENSUS'S OWN METHOD, which soccer exposed.** It counted draw LINES and reported that 131 of
132 outcome draws name no player. True, and misleading: a sport can be thoroughly per-man with no player on the draw
line, because the ratings are folded into the probability BEFORE it. **Read that count as where to look, never as
what is broken.** The census now carries a per-sport table of what is actually known, and how.

**BASEBALL: twice corrected, and still unsettled.** I was about to recommend it as flat. Its source multiplies the
odds by the batter's and pitcher's attributes before the draw. Then my dose returned identical results at -15, 0 and
+15, which means **the dose never reached play, not that baseball is flat**. An earlier version doped `p.r` when the
attributes live in `p.at`, a 20-number array; fixing that changed nothing, so the roster objects are not what
`playGame` reads during a game. The tool reports MISMATCH rather than MATCH.

## Where things stand, 16 December 2026, morning

**Round 164 is built, measured and pushed to `round163`, 67 commits ahead of main, waiting on Ian.** Nothing has
changed for players: testers are still on the round 156 build. Engine 57 is football's (blocking keeps drives alive,
pass protection exists, and no quarterback is credited a carry that lost more than four yards); the rewatch gained a
Back button and a scrubber in all seven games, and a moment you scrub back to plays its clip again. Both footballs'
goldens are re-recorded and matching, fast and full, and engines 55 and 56 are byte-identical to the published build
after every engine edit including the last. Ian's own summary of the night is `docs/MORNING-2026-12-16.md`.

## Where things stood, 15 December 2026, evening

**Rounds 159 and 160 are built, verified and copied to the repo root, waiting on Ian's merge and push.** Nothing has
changed for players since this morning's round 156 release until he pushes. Testers are on the round 156 build.

**The baseball win-chance work is DROPPED**, on Ian's instruction, after he asked what was taking so long and whether
it mattered. The honest answer was mostly no: six of the day's seven investigations found faults in the TESTS, not
the games, and the remaining baseball work was hours of compute to move a displayed percentage by a few points in
one sport. `tools/_elo109.js` was deleted unrun. Do not restart it without Ian asking for it by name.

# PLAN FOR THE EVENING OF 17 DECEMBER 2026, SET 22:48 CST

Ian's ask, 22:48: a very ambitious plan that tackles key building items. This is that plan. It is his, not the
heartbeat's. Freeze at 06:00, report at 06:15.

## THE SIX THINGS THIS NIGHT DELIVERS, BIGGEST FIRST

Ian asked for this list plainly, so it is the first thing in the plan and everything below it is detail.

**1. Pro football stops being a drive-level game and becomes a play-level one.** Today `rollDrive`
(`50_drives.js:255`) settles an entire possession with ONE draw against three shares, so no catch, tackle, sack or
block exists anywhere in the sport. Tonight a drive becomes a sequence of plays, each resolved from the men on the
field, and the drive's result EMERGES instead of being drawn. **This is the single biggest change and the only one
that makes "every pixel driven by rating" possible at all**, because until it lands there is no event to attach a
rating to. Done means: a drive is a list of plays, league scoring is inside the engine 59 band, and the receiver's
rating predicts the catch across bands clearing 2SE.

**2. Every contested outcome in all five engines takes the acting man.** Not one event a sport. The pass, the run
and the kick in football; the shot, the foul and the rebound in basketball; the shot, the save and the faceoff in
hockey; the at-bat and the fielding play in baseball; the chance and the finish in soccer. Done means each one's
rating bands run monotonic with the top-to-bottom gap clearing 2SE.

**3. The census of all 157 draws** (`docs/DRAW-CENSUS.md`): file, line, what it decides, and which of three it is,
picks-who, decides-an-outcome, or neither. **This is the first map ever made of where ratings reach in this engine**
and it is the build list for every night after tonight.

**4. A standing gate test, `test/actor-bands.js`,** so no later round can quietly flatten an action again. Without
it tonight is a one-off; with it the property is permanent.

**5. Engine 59 shipped and proven.** Engines 55 to 58 byte-identical to the published build, football's targeted
tests green, the passing commit tagged as the release candidate. It is already fully golden-verified.

**6. The tester leftovers**, if the above comes in early: football's future drives shown completed, hockey's period
labels, the two-passer case, soccer's 1,733 summer arrivals.

### What I am deliberately NOT doing, so the boundary is stated

Ratings also fail to drive development, scouting, trades and coaching decisions. Ian's words were "player movement
and action", so tonight is GAME TIME only. Those are named here so they are a decision, not an oversight.

### The honest constraint, which is not ambition

The binding limit tonight is **verification time, not build time**. Writing a wiring is minutes; proving it did not
move a league is a calibration run of 20 to 40 minutes of machine time that cannot be compressed, and the cap is
four workers. **Nothing ships uncalibrated AND ungated**: anything unproven at 06:00 stays gated on
`ENGINE_V>=60` with `ENGINE_NOW` at 59, so it is inert in every career until a later night proves it. That is the
one thing I will not trade for scope, because it is what keeps engine 59 releasable tomorrow whatever happens.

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
| 00:45-02:00 | **Block 2: pro football, every outcome draw.** | `rollDrive` becomes a loop over plays, and each play's outcome draw takes the men on the field. Band probe before and after. | Build the spine first; a play type left unwired stays on the census as unwired, not dropped. |
| 02:00-03:00 | **Block 3: basketball, every outcome draw**, both pages. | The shot, the foul, the rebound wired in `possession`. | Wire what is reached, record the rest on the census as unwired. |
| 03:00-04:00 | **Block 4: hockey.** | The shot, the save, the faceoff. | Wire what is reached, record the rest on the census as unwired. |
| 04:00-04:45 | **Block 5: baseball.** | The at-bat, the fielding play. | Wire what is reached, record the rest on the census as unwired. |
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

## Running

**Nothing.**

## Next action

**Baseball is UNSETTLED and needs a working instrument.** Ian was asked whether to build one; he has not answered.
The source says baseball is per-man (the plate-appearance odds at `src/baseball/50_game.js:434-437` are multiplied by
the batter's contact and eye and the pitcher's stuff and control before the single draw at `:442`, and baseball has
the richest attribute set of the seven games), but **`tools/measure/bs-perman.js` does not work**: doses of -15, 0
and +15 return results identical to the digit, so the mutation never reaches play. It now prints MISMATCH so nobody
reads it as a pass. A working instrument has to reach whatever `playGame` actually reads.

**Ian still releases engine 59.** Nothing goes to the repo root, `version.json` or main without him.

**Hockey's headroom is his call:** elite finishers end about 17% above their shot share where real hockey's best
roughly double the league rate; `HK_SHOT_W` is 0.02 and the drift sits inside noise. Game feel, not correctness.

