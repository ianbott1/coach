# Engine 59: the build list

Written 17 December 2026, at Ian's request to clarify the plan. Branch `engine59`, `ENGINE_NOW` still 58, nothing
switched on, nothing pushed to main.

## The honest state

Engine 59 today contains **one feature**, with two gate sites in the whole source: the four-man offensive line.
That is thin for an engine bump, and it is why the question "what is there to keep going on" is a fair one.

## 1. HEADLINE (Ian, 17 December): make ratings drive behaviour at the player level

**Ian's words: "Every pixel of player movement and action should ultimately be determined by their rating. That's
how the real world works."**

**What is true today, measured.** A player's rating reaches a match result through exactly one aggregated channel:
the club's Elo-like talent, `SEA.talent.eff(t,w)`, which tracks `teamRating` (a weighted sum of the starters'
ratings) across the league. What each man *does* in a game comes from `fbShapeOf`, which sums
`P.w * W[k] * (A[k] - p.r)` and is **rating-invariant by construction**: it reads the gap between a man's
attributes and his own rating, and that gap is statistically independent of the rating in all seven sports
(correlation -0.0013 over 1,280 men in pro football, -0.0084 over 5,280 in college, near zero in the other five).

So a 90-rated guard and a 50-rated guard change your club's Elo and do **not** change how the line behaves. Rating
sets how often you win; profile sets how you play. Ian wants rating to set both.

**That is a real build and it is the biggest one available here.** Not started, and deliberately not started off my
own judgment: it changes every sport's calibration at once.

What it needs, in order:
1. Decide the channel. The clean version is that `fbShapeOf`'s per-man term carries a LEVEL as well as a shape, so
   a better man contributes more and not merely differently. That is a one-line change in form and a calibration
   job in substance, because club Elo already carries the quality signal and would then double-count it.
2. Decide what happens to `talent.eff`. If the level moves into the shape terms, the Elo channel has to give the
   same quality up or clubs get it twice.
3. Measure per SD, not per arbitrary dose. The natural SD of a club's line contribution is 0.143; a figure quoted
   per +36 dose is twenty SD and means nothing.
4. Prove old engines byte-identical, as always, and re-check all seven sports' calibration targets.

**My caution, stated once.** I claimed earlier today that ratings do not affect results at all, and that was wrong:
my dose never reached `talent.eff`. The retraction is at the top of `docs/FOOTBALL-RATINGS-2026-12-17.md`. What
survives is the narrower, verified statement above, and it is the statement this build acts on.

## 2. The four-man offensive line (BUILT, gated, not switched on)

Committed `e2b0fdd2` and `362e3c21`, detail in `docs/TIGHT-END-59.md`.

- `fbShapeOf` took the first fit man, so the line was one man and his understudy, and slots 24 and 34 contributed
  nothing at all though the drawn eleven shows them as linemen. Four profiles count now.
- Scale constant 2.14 measured so the league spread is unchanged: blk SD 0.1440 to 0.1431, str 0.1396 to 0.1408,
  arm and acc untouched.
- Acceptance, one probe on both engines: dosing slots 24 and 34 leaves 58 UNMOVED 4 of 4 and moves 59 4 of 4.
- Engine 58 byte-identical, both goldens MATCH with no re-record.
- Calibration holds: 128 club-seasons a side, points per game 44.91 to 45.56, club win SD 3.20 to 3.30.
- **Worth about 0.3 wins per SD of profile.** Modest, and honest about it.

## 3. Starter-grade generation and pricing for the line's other three

Measured: slots 14, 24 and 34 are generated as backups, 57.3, 50.6 and 46.4 against the starter's 65.3, on the same
curve as every other position. Now that they contribute, a user buys line quality at backup prices unless draft
needs, trades and contracts price them as starters. **This does not block the sim change; it blocks calling the
feature finished.**

## 4. The rated centre

The fifth lineman is still a named man with no rating, as round 151 left him ("NAMED, not simulated"). Making him
real is a roster change and needs Ian's approval, since it adds a man to every club.

## 5. The tight end's label away from the eleven

He is TE on the drawn eleven and WR2 on the roster grid. That is the likeliest thing Instinct actually saw when the
brief said "no tight ends anywhere in both footballs", since the man exists, starts and catches. Cheap to check on
the roster, the draft board and the box score.

## Not in engine 59, and bigger than it

Grokbot's four game-breakers, the first of which can lose a career (college basketball's offseason recruit page
traps the player). Ian chose tight ends over them twice with the alternative named, so they sit in
`docs/FEEDBACK-2026-12-17.md` awaiting his call.
