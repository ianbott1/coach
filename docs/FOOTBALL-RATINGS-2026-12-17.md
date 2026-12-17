# A player's rating does not affect what happens on the field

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

## Limits of what was measured, stated plainly

- **Both footballs, not all seven.** The other five sports have their own `POS`, their own shape functions and
  their own engines. Nothing here is evidence about them. Hockey, basketball, soccer and baseball are UNMEASURED
  on this question.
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
