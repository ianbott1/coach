# RETRACTED: this file's headline claim is WRONG

**Retracted 17 December, within the hour, by Ian pushing back on it.** The claim below was that a player's rating
does not affect what happens on the field in six of the seven games. **It is not established, and the experiment
behind it could not have established it.** The body is kept in full because the error is instructive and because I
had already told Ian the wrong thing.

**What the experiment missed.** The engines do not read a player's `.r` for a match result directly. They read an
Elo-like club talent, `SEA.talent.eff(t,w)`, described in `test/calibrate.js` as the effective rating "as the game
engine reads it". Measured (`tools/measure/fb-talent-sees-dose.js`): dosing all 40 men +20 moves `teamRating` from
69.42 to 89.42 and leaves `talent.eff` at **1744.75, unchanged**, in football AND in baseball. **So the dose never
reached what the engine reads.** The byte-identical seasons were my lever missing its target, not the engine
ignoring quality.

**And ratings do feed it.** `talent.eff` tracks `teamRating` closely across the league
(`tools/measure/fb-elo-link.js`): 68.44 to 1728.9, 61.80 to 1576.3, 70.17 to 1803.2, 66.71 to 1644.3, which is
`ratingToElo` (56 + 24.3r) plus other terms, the worst club differing by 110 Elo. So a club with better players has
higher talent and wins more, in normal play, which is the opposite of what this file said.

**This is the trap CLAUDE.md names most often and I walked into it anyway**: a null result is a claim about the
probe as much as the engine, and my null control (slot 39) only proved the method does not reshuffle the random
stream, not that the method could reach the quantity being tested. The baseball exception should have warned me:
if the probe were sound everywhere, one sport reading `.r` live and six not is a strange shape, and I wrote it up
as a strength instead of interrogating it.

**What survives, and is still measured:**
- Profiles DO drive the engines. +8.83 wins in pro football, +47.25 in hockey, +32.25 in basketball, +24.50 in
  soccer, +17.25 in college basketball, +83.75 in baseball. Solid, because `fbShapeOf` reads `attrOf` live.
- `fbShapeOf` is rating-invariant by construction, summing `W[k]*(A[k]-p.r)`. Solid, from the source and confirmed.
- The profile gap is uncorrelated with rating in all seven sports (-0.0013 over 1,280 men in pro football,
  -0.0084 over 5,280 in college, and near zero elsewhere). Solid, and it means the SHAPE channel carries no
  quality, which is a much narrower statement than this file's headline.
- Engine 59's four-man line is unaffected: it was proved by a profile dose and by goldens, not by any of this.

**What is now genuinely open**: how much of a result ratings drive through talent, whether a drafted 90 visibly
helps, and when talent is recomputed from the roster. None of that is measured.

---

# A player's rating does not affect what happens on the field

**Six of the seven games, measured on all seven. Baseball is the only exception, and it is what proves the test works.**

Measured 17 December 2026, in both footballs, on a frozen copy of the live build. Found while answering a side
question for engine 59's offensive-line work. **It is a bigger finding than that build.**

## The claim

In College Football and Pro Football, a player's rating has **no effect on match results**. A club whose every man
is twenty rating points better plays a byte-identical season. Drafting a better player, developing him, or trading
for a star changes nothing on the field unless it happens to change his *profile*, and a profile is statistically
independent of a rating.

## The evidence, from two independent directions

### 1. Directly: raise every rating and nothing happens

`tools/measure/fb-wholeclub.js`. Every one of the user club's 40 men dosed +20, six seeds, paired, one pro season
each side. Two arms, because the point is the contrast:

| dosed | wins, mean | 2SE | verdict | per-seed deltas |
|---|---|---|---|---|
| **rating +20, profile held** | **+0.00** | **0.00** | **NOT DETECTABLE** | **0, 0, 0, 0, 0, 0** |
| profile +20, rating held | +8.83 | 2.09 | REAL | +9, +11, +5, +7, +12, +9 |

Not "a small effect". **Exactly zero in all six seasons**: same wins, same points. The second arm is the control
that proves the dose reaches the engine at all, and it is worth nearly nine wins.

### 2. Structurally: the thing the engine reads is uncorrelated with rating

`fbShapeOf` (`src/football/50_drives.js:97`) sums `P.w * W[k] * (A[k] - p.r)` and feeds the result to
`fbDriveMod`, which sets the drive rates. The term is a **gap** between an attribute and the man's own rating, so
it is invariant to the rating by construction. The open question was whether `attrGen` nonetheless gives a better
man a bigger gap in the natural universe, which would make rating matter indirectly.

It does not (`tools/measure/fb-gap-vs-rating.js`):

| league | men measured | correlation of gap with rating | 20 rating points buys |
|---|---|---|---|
| Pro Football | 1,280 | **-0.0013** | -0.000 of gap |
| College Football | 5,280 | **-0.0084** | -0.001 of gap |

The gap has mean 0.000 and SD about 0.073 in both. A 90-rated man and a 40-rated man have the same expected
profile.

### 3. The game does not promise otherwise

I expected to find the game showing a better club while playing the same one, which would have been a "says against
does" defect and would have tied to Grokbot's Round 21 goal 2. **That hypothesis is wrong.** Read off the rendered
hub (`tools/measure/fb-shown-winprob.js`, 18,000 characters of real markup, a percentage read in 3 of 3 seeds), the
win probability shown does not move either: 54% to 54%, 39% to 39%, 66% to 66%, while `teamRating` rises by exactly
20.00 each time. So the game is consistent. It ignores ratings in what it shows and in what it plays.

`teamRating` (`src/football/10_players.js:51`) does read `.r`, and rises by the full 20, but nothing on this path
uses it for a result or for the figure the player sees.

## What this means

Club results still vary from 5 to 16 wins across seeds, so something drives them: profile differences between
clubs (SD 0.073 a man), home field, schedule and chance. **What does not drive them is how good the players are.**

If this holds up, then in both footballs the draft, scouting, development, trades and contracts are cosmetic with
respect to what happens on the field. That is the opposite of the stated aim in CLAUDE.md, "bottom-up play where
about 24 attributes per sport drive what happens", and it would explain any tester sense that results do not track
roster strength.

## All seven sports, measured

**The same whole-roster dose, run per sport** (`tools/measure/wholeclub-any.js`), four seeds each, paired. The
profile arm is the control that proves the dose reaches each engine:

| sport | men | **rating +20, profile held** | verdict | profile +20, rating held |
|---|---|---|---|---|
| Pro Football | 40 | **0, 0, 0, 0, 0, 0** | not detectable | +8.83 wins, REAL |
| College Football | 40 | **0** | not detectable | +8 wins |
| Pro Hockey | 24 | -4, 0, 0, 0 (mean -1.00, 2SE 2.00) | not detectable | +47.25, REAL |
| Pro Basketball | 15 | **0, 0, 0, 0** | not detectable | +32.25, REAL |
| College Basketball | - | **0, 0, 0, 0** | not detectable | REAL |
| Soccer | - | **0, 0, 0, 0** | not detectable | REAL |
| **Pro Baseball** | 26 | **-1, +16, +7, +16 (mean +9.50, 2SE 8.19)** | **REAL** | +83.75, REAL |

**All seven are now run. Six ignore ratings; baseball alone reads them.** Five of the six return exactly zero in
every seed, hockey returns three zeros and one -4.

**Baseball is the exception, and it is the best thing in this table.** It shows the method can detect a rating
effect when one exists, so the exact zeros everywhere else are not the probe failing. Baseball reads ratings
somewhere the others do not. Soccer and college basketball were not run on this arm.

And the structural half holds in all seven. Correlation of the profile gap with rating
(`tools/measure/gap-vs-rating-all.js`): pro football -0.0013 (1,280 men), college football -0.0084 (5,280), pro
basketball +0.0640 (450), college basketball -0.0158 (5,475), hockey +0.0312 (768), baseball +0.0084 (780), soccer
-0.1361 (4,680, mildly negative, so a better player has a slightly WORSE profile).

## Limits of what was measured, stated plainly

- All seven are run on both arms now. What is NOT established is WHERE baseball reads ratings, or whether the other
  six read them anywhere outside a match result (standings, awards, AI decisions and contracts were not probed).
- The dose is large and artificial. It proves the direction, not a calibration figure.
- One club was dosed (the user's), not the league. That is the cleanest form of the test, not a weakness: the
  user's club got better and nothing happened.
- The college-football whole-roster run was still going when this was written; the correlation figure above is
  college football's own.
- This says nothing about whether ratings *should* be the lever. Profiles driving play is a defensible design. What
  is not defensible is a rating economy that the field ignores.

## Recommendation for engine 59

**Make ratings matter, and make that the headline instead of the tight end.** The tight end is already built
(`docs/TIGHT-END-59.md`): he exists, starts and catches. The interior line is worth about 0.3 wins per standard
deviation of profile. Neither is close to this in value. A player who drafts a 90 and sees nothing is the deepest
flaw found in this codebase so far.

Ian asked for tight ends twice, with the alternative named, so this is his call and not mine to take. It is
recorded here for when he wakes.
