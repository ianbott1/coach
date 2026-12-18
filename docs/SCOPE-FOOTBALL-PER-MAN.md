# Scoping: what is left to make football per-man

> **OUTCOME, written after the measurements below: almost nothing. Football is already per-man and the build this
> doc recommended was NOT carried out, because measuring the ground first showed it would have double-counted
> ratings that are already there. Section "What the build found" at the foot is the conclusion. The body is kept as
> written so the reasoning, and two more wrong turns, stay on the record.**

Written 18 December 2026. **Scope only. No code changed, nothing gated, nothing built.**

## The claim I had to withdraw first

Three documents in this repo said football was flat and that there was "no catch, no tackle, no sack and no block to
attach a man to", and listed it as "measured". **That was wrong on both counts**, and two bad instruments nearly put
it in this file as well.

**Football's drive odds are thoroughly rating-driven.** `gameCtx` builds `sh` from `SEA.roster` through
`fbShapeOf` (`src/football/50_drives.js:123`, `:641`), and `fbDriveMod` (`:147`) turns both sides' shapes into nine
terms that move the drive's odds directly:

| term | what decides it |
|---|---|
| `td` | the offence's **Arm** against the defence's **Coverage** |
| `to` | **Accuracy** and **Hands** against **Coverage** and **Tackling** |
| `brk` | **Speed** against **Tackling** and the defence's **Speed** |
| `gain` | **Blocking** against the **pass rush** |
| `sus` | **Strength**, **Accuracy** and **Hands** against **Strength** |

Measured, `tools/measure/fb-shape-dose.js`, 250 games a cell on identical seeds, doping only the home offence's Arm:

| dose | home points | away points | touchdowns |
|---|---|---|---|
| -2 | 3690 | 5457 | 933 |
| -1 | 4579 | 5537 | 1080 |
| 0 | 5450 | 5329 | 1173 |
| +1 | 6511 | 5426 | 1335 |
| +2 | 7211 | 5756 | 1501 |

Home points nearly double and touchdowns rise monotonically, while **the away side stays flat**, which is the control:
only home's offence was doped, so only home should move.

**Two instruments had to be thrown away to get here, and both failed silently:**

1. `tools/measure/fb-roster-dose.js` pinned Elo to 1500 "so only the men can differ", which **excluded the main
   channel by construction**, and walked `C.home`, `C.R` and `C.act`, none of which football's context has.
2. Its control was never wired. The edit that was meant to push `o.ctl` onto each row assumed an indentation the file
   did not have and **was applied without an assertion**, so `r[3]` was `undefined` in every row and the tool printed
   MISMATCH whatever was true. It reported "the roster does NOT move the drive outcome" with total confidence.

Doping every channel on both sides by ±8 then gave a U-shape centred on zero (touchdowns 3147, 2184, 1173, 1630,
2266), because `ctx.sh` holds already-centred deviations and `fbDriveMod`'s coefficients are calibrated for a narrow
band. **One channel, offence only, in steps of 1** is the measurement that works.

## What IS already per-man in football

- **The drive odds**, through the nine channels above, from both sides' rosters.
- **The offensive line, as of engine 59, which was this session's own work.** `fbShapeOf` used to take the first fit
  man, so the line was one man and his understudy while slots 24 and 34 contributed nothing. Four profiles now count
  at a quarter weight each, with a missing man at replacement level. Acceptance: dosing slots 24 and 34 leaves engine
  58 byte-identical in 4 of 4 and moves engine 59 in 4 of 4 (wins 7 to 17, 13 to 14, 13 to 16, 8 to 16).
- **The kicking**, wired at engine 60 earlier tonight: a 40-rated kicker makes 0.3333 from 45 yards where an
  85-rated makes 0.9094, and the punter spans -6.6 to +6.9 yards.
- **The receiving split.** `fbTgtLean` (`10_players.js:308`) weights each man's share of the targets by his rating
  and his Route running and Hands, so catches and yards already land on men by ability.
- **Plays exist and name men on both sides.** `d.pn` is `[kind, roster place, yards, passer's place]` with a fifth
  element that is **a roster place in the defending club** (`75_screens.js:53`).

## The one real gap, stated precisely

**The drive's outcome is rolled from each side's aggregate shape, and the plays are then fitted to that outcome. So
the particular man in a play does not decide what the play does.**

A club with a 94-rated receiver scores more than one with a 20-rated receiver, because he lifts the side's `hnd` and
`rte` shape. But on any one play the engine never picks him and rolls against his rating, the way basketball now
picks the shooter and hockey picks the finisher. Football is **per-roster, not per-play-man**, and that is the
narrowest remaining gap of the five engines, not the widest.

## What I recommend, one thing

**Make the play pick its man and roll against him, inside a drive whose total stays where the shape put it.**

The drive keeps deciding how many plays it gets and what it ends in, exactly as now, so every calibration that holds
today still holds. Within it, each play picks its man from the men on the field, weighted as `fbTgtLean` already
weights targets, and resolves against **that man's rating referenced to his own side's mean**, the pattern basketball
and hockey now share. The drive's result is then reconciled to the shape-rolled total, so the yards and scores still
add up to what the drive said.

Why this and not the alternative: letting the plays themselves decide the drive would be the more faithful model, and
it would also throw away every calibration in `driveOdds`, the nine channels above, the engine-59 line work and the
kicking, and would need the whole of football re-tuned. That is a rebuild, not a wiring.

## What it would cost, and the constraints it must meet

**The open sizing question is now answered, and it answers the worst case away.** `d.pn` is produced at the APP
layer, not in the engine: `src/core/99_app.js:547` calls `HL_SPORT.recAll(live, d)`, and football's `recAll`
(`72_highlights.js:884`) reads the drive's clip out of `clips(L, d, "full")`, which is built by `clips0`
(`:53`, assembled at `:577` as `{kind:"drive", plays:P.plays, ...}`).

So the chain is: **the drive is rolled from the shape, then clips are generated to narrate it, then `recAll` lifts
the play list out of those clips into `d.pn`, and the stats are read off that.** The snaps are fitted to an
already-decided drive. They narrate; they do not decide.

That is the good case for the work. The play list already exists, already carries a roster place for the ball
carrier and one for the defender, and is already produced for every drive, watched or simmed. **Nothing has to be
built to give football plays: they are there.** The work is to let the play's man affect the play's result and to
reconcile that back to the drive's total, which is the recommendation above.

Non-negotiable constraints, all of them learned the hard way earlier tonight:

- **Gate everything at `ENGINE_V>=60`.** Engine 59 must stay byte-identical, proven by the fast goldens with no
  re-record.
- **Nothing enumerable may join a stored record.** `ctx.ft` was enumerable in basketball and would have ridden into
  every stored match record; engine 60's serialising keys must stay identical to 59's.
- **Reference each man to his own side's mean**, never to a fixed league constant. Basketball's first free-throw
  attempt used the mean RATING as the reference and the league rate moved +0.0580.
- **Watched and simmed games must share one distribution.** Football already draws unseen drives "the same way at the
  final whistle"; a per-play man must not make a watched game score differently from a simmed one.
- **Measure per man from real box scores, not from an isolated probe.** The isolated free-throw tool had the sign
  wrong: it predicted +0.0097 where real games gave -0.0098.
- **Every dose needs a control that is asserted**, as the two dead instruments above show. A silent dose that reaches
  nothing looks exactly like a flat sport.

## What this does NOT propose

No work on soccer or baseball, which are already thoroughly per-man and would be damaged by a second rating term. No
change to hockey's `HK_SHOT_W`, which is Ian's game-feel call. No release: engine 59 is still his to ship.

---

## What the build found, 18 December 2026

Ian said "Build it". **The build was not carried out, and should not be**, because the first two steps of it showed
the ground was already covered. Two claims in the body above are wrong and are corrected here.

### Wrong claim 1: "for every drive, watched or simmed"

**`d.pn` exists only on WATCHED drives.** Measured, `tools/measure/fb-pn-coverage.js`: of **2,414 simmed drives,
0 carry `d.pn`** (0.0%). `10_players.js:238-241` says as much in words, that unseen drives keep their share of the
draw, "all of it in a game not watched that way", and I had read it and still wrote the opposite.

That matters because the wiring point this doc recommended, inside `series`, sits on the clip path. **A change there
would have touched only the games Ian watches live and left every simmed game alone**, breaking this doc's own
constraint that watched and simmed games share one distribution.

### Wrong claim 2: that the play-level work was needed at all

The path that covers every drive is `teamLines44`, and it is **already per-man, by attribute**:

- **Rushing** (`10_players.js:144`, `:148`): carries scale with Speed, Agility and Elusiveness, and yards per carry
  run on Speed, Strength, Elusiveness, Vision, Patience, Break tackles and Juke.
- **Receiving** (`:234`): `ypc` per man runs on Separation, Speed, Route running and Elusiveness, and `cyd` then
  splits the passing yards by `rec * ypc`, **preserving the team total**. That is precisely the "redistribute by
  rating, keep the total fixed" design this doc set out to build, already in place since engine 44.

Measured on the real code path, `tools/measure/fb-perman.js`, each man's most recent season, 187 men with carries:

| rating band | carries | yards per carry | catches | yards per catch |
|---|---|---|---|---|
| 0-44 | 60 | 2.92 | 174 | 10.62 |
| 45-54 | 1325 | 4.08 | 1798 | 10.78 |
| 55-64 | 4228 | 4.17 | 3064 | 11.74 |
| 65-74 | 7266 | 4.53 | 2670 | 12.83 |
| 75-99 | 451 | **4.99** | 466 | **13.62** |

Monotonic on both measures across all five bands: 71% more yards a carry from worst band to best, 28% more a catch.
The touches concentrate in the better bands as well, so better men both get the ball more and do more with it.

### So what IS left

One thing, and it is cosmetic: **inside a watched game, the play-by-play yards are not individually rating-driven.**
`freePlay` draws each gain from `gainOf` with no man, `sideOf` then attaches the carrier, and `fitPlay` absorbs the
remainder so the series matches the drive. It is narration fitted to a decided drive, it reaches only the live view,
and the season line it feeds is overwritten by the per-man machinery above.

Wiring it would buy a more faithful live commentary and nothing else. It is worth doing only if Ian wants the live
play-by-play to read like the ratings, and it must then be reconciled so that a watched game still produces the same
season line as a simmed one.

### Three more notes on method, since this is the third sport to do this

Soccer, baseball and now football were all already per-man, and my census said the opposite about all three. The
census counted draw LINES; every one of these engines folds its ratings into a rate or a weight **before** the draw,
or distributes a fixed total by per-man rates afterwards. Neither shows up in a draw line.

Two more instruments failed silently during this build, on top of the two the body records: `fb-perman.js` first read
season stats from `p.s`, which football does not use (they live in `p.hist` and `p.car`), and reported "0 men with
carries"; and an edit meant to restore its accumulators deleted them instead. Both were caught only because the tool
asserts that it reached something before it reports. **Every measuring tool in this repo should refuse to print a
result until it can show it touched real data.**

---

## The live play-by-play was attempted, and the change is REVERTED

Ian said "Do the live play-by-play" at about 12:00. **It was built, measured, and reverted, because measurement
showed it made the game worse.** Nothing of it remains in `src/`; engine 59 is back to its recorded fingerprint and
the rebuilt pages are byte-identical to the committed ones.

### What was built

Gated at `ENGINE_V>=60`, runs only: the ball carrier was drawn in `freePlay` **before** the gain instead of in
`sideOf` afterwards, his lean on Speed, Strength, Elusiveness, Vision, Patience, Break tackles and Juke scaled the
yards, and the pick was handed to `sideOf` so one draw still served both the animation and the box (engine 56's
rule). `B.men` carried the roster; `B` was threaded through `stretch`, `series` and `freePlay`. The lean was
referenced to the mean lean of the men who could have carried, so an average backfield scaled by 1.00, and the
series' last play absorbed the remainder, so no drive's yardage moved.

Both gate proofs passed: **engine 59 MATCHed `50cb67144a39d95e`** and **engine 60 differed** (`c04995e3d9e3efea`),
and that difference is what proved the goldens reach `clips0` at all.

### Why it was reverted

The banded reading was useless and nearly misleading: it compares men across different drives, games and clubs, and
at 60 to 75 carries a band the noise swamps everything. Engine 59's own bands run **2.76, 1.72, 2.97**, which is not
even ordered. **A band test cannot answer this question.**

The test that matches the mechanism is paired and within a drive, since this change splits a drive's fixed yards
between team-mates. When two backs of different rating both carry in the same drive:

| engine | better back | worse back | gap |
|---|---|---|---|
| 59, untouched | 3.45 a carry (247) | 2.03 a carry (130) | **1.42** |
| 60, with the change | 3.42 a carry (219) | 2.58 a carry (118) | **0.83** |

**Engine 59 already favours the better back by 1.42 yards a carry, and the change cut that to 0.83.** It did not add
a per-man effect; it flattened one that was already there and larger. The likely cause is the reordering itself:
drawing the carrier before the gain decouples him from the play context that previously decided who got which
carry, and that correlation was doing more work than any rating multiplier.

So the live play-by-play was **already per-man in the way that matters**, and the honest result of the build is a
revert.

### A false pass, caught

The first version of `test/fb-carrier-bands.js` asserted only that the band spread exceeded 0.15. Engine 59's own
scatter is 0.23, so it printed **MATCH at engine 60 while the page under test had never been rebuilt** and 60 was
byte-identical to 59. It now asserts monotonicity and prints a fingerprint so the two engines are compared against
each other rather than against a threshold. That is the fifth instrument tonight to fail silently, and the second
that would have had me report success.

Also recorded, because it cost an hour: **`python3 build.py` with no argument builds only the COLLEGE page.** The
other six need `build.py <league>` (`nfl`, `ncaab`, `nba`, `nhl`, `epl`, `mlb`), or `build.py site` for all of them.
Testing the pro page against a college-only rebuild is what made the change look inert when it was in fact live.
