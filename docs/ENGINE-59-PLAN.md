# Engine 59: the build list

## REVERTED: the receiver work was measured INERT and is out of the tree (17 December)

The four flat draws were fixed, byte-identity proved, and then the acceptance test with the right control
(`FB_RCV_K=0` against `FB_RCV_K=8`, BOTH at engine 59, so the four-man line is held constant) came back
**byte-identical in every seed, touchdown catches included**:

| seed | season catches, K=0 / K=8 | touchdown catches, K=0 / K=8 |
|---|---|---|
| 5 | 135/116 and 135/116 | 11/4 and 11/4 |
| 7 | - | 7/7 and 7/7 |
| 123456 | - | 5/6 and 5/6 |

So none of the four sites reaches a box score. `scoreText` in `70_watch` only renders the summary TEXT, which `mk`
then reads back, while the touchdown credit itself comes from the drive clip's own `who`, weighted by `B.tw`, which
already reads route running and hands. `mkTwo` and `mkPick` are rare-event clips, and `splitDraw` governs only the
drives a game did not show.

**Reverted, because the source comments asserted "the ball goes to the better man" and the measurement says it does
not.** Dead code carrying a false claim is the exact shape CLAUDE.md warns about: an operation that reports success
without doing the thing. Engine 58 MATCHes on both footballs after the revert. The four-man line in `50_drives.js`
is untouched, with its 6 gate sites still in place.

**What engine 59 contains after this: the four-man offensive line, and nothing else.**

---

## CORRECTED AGAIN, and this is the measurement that settles it (17 December)

**The engine ALREADY sends the ball to the better man.** Measured on the published build with
`tools/measure/fb-tgtlean.js`, over 384 receiving men across 32 clubs:

| | |
|---|---|
| correlation of `fbTgtLean` with rating | **0.6985** |
| slope | 0.0122 per rating point |
| mean lean, men under 55 rating | 0.884 (193 men) |
| mean lean, men over 75 rating | 1.220 (3 men) |
| **a man 20 rating points better is targeted** | **about 25% more often** |

The path is `72_highlights.js`: on engine 44 and up the drive clip sets
`B.tw = RC.map((rc,j) => RCW[j] * fbTgtLean(p))`, the slot's base weight TIMES the man's own route running and
hands, over all five receiving slots. Round 151 added a tactical lever on top of it ("feed your best" against
"spread it around"). `attrOf` derives a man's attributes from his rating, so a better man's hands really are better
and he really is thrown to more.

**So Ian's premise is substantially false for receiving, and three readings of mine were wrong before this one**:
first that ratings do nothing anywhere, then that club strength ignores the roster, then that a man's share is
dominated by his depth slot. Each was a null result from a probe that could not reach the quantity it was testing.
The thing that finally answered it was reading the builder that actually fills the box score, which the advisor had
to point at twice.

**What genuinely does NOT read a rating, and is what engine 59 now fixes:**
- The touchdown credit text in `70_watch.js` `scoreText`: `nm(rng.r()<0.62?2:3)`, a flat coin flip deciding which
  receiver is named as scoring. The most visible stat in the game, and it ignored both men.
- The two-point clip (`mkTwo`) and the interception clip (`mkPick`): flat 60/40.
- `splitDraw` in `10_players.js`, which governs the drives a game did NOT show, where a 22-point rating edge bought
  only a 25% multiplier against a 50% slot gap.

All four now read the rating through one shared `fbRcvTilt`, logistic on the rating gap, bounded, consuming the
same draw. **Engine 58 is byte-identical, verified: MATCH on both footballs.** It was NOT byte-identical when I
first claimed it was: `tm` was out of scope at three sites and the swallowed ReferenceError moved every field of
the golden, which is recorded in the commit that fixed it.

**Still not measured**: how much these four sites move a season on 59. The earlier attempt at that was invalid,
because `ENGINE_NOW=59` also switches on the four-man line, so the two arms played different drives. The control is
`FB_RCV_K=0` against a higher K, both at engine 59.

---

Written 17 December 2026, at Ian's request to clarify the plan. Branch `engine59`, `ENGINE_NOW` still 58, nothing
switched on, nothing pushed to main.

## The honest state

Engine 59 today contains **one feature**, with two gate sites in the whole source: the four-man offensive line.
That is thin for an engine bump, and it is why the question "what is there to keep going on" is a fair one.

## 1. HEADLINE (Ian, 17 December): make ratings drive behaviour at the player level

**Ian's words: "Every pixel of player movement and action should ultimately be determined by their rating. That's
how the real world works."**

**CORRECTED 17 December, after the advisor blocked me from designing on it.** I first wrote here that club
strength is stored at universe creation and never recomputed from the roster. **That was wrong**, and it was the
same mistake as the claim I had retracted an hour earlier: two lines of source read as a conclusion. The evidence
against it was already in front of me, in Grokbot's report (a deadline trade moved the odds; "55% without McCoy,
about 64% with him") and in ARCHITECTURE.md:3246 ("a 20-point worse keeper 4.2 points").

**What is actually true, measured.** `u.trueBase[t] = rosterElo(roster) + noise` is set at universe creation
(`20_engine.js:532`) **and recomputed at every offseason in every league** (`nfl/26_offseason.js:442`,
`epl:529`, `nba:505`, `ncaab:385`, and `ncaab:399` updates it incrementally whenever a roster is touched). Injury
cost reads a man's rating live within a season: `injuryCost32` charges `-P.w*gap*R_SLOPE` on the gap between a
starter and his understudy. **So wins already answer to ratings**, and that also explains the "anomalous" negative
deltas in my earlier probe: raising a star's rating makes losing him hurt more, which is correct behaviour.

So the rating reaches a RESULT through the club's talent What each man *does* in a game comes from `fbShapeOf`, which sums
`P.w * W[k] * (A[k] - p.r)` and is **rating-invariant by construction**: it reads the gap between a man's
attributes and his own rating, and that gap is statistically independent of the rating in all seven sports
(correlation -0.0013 over 1,280 men in pro football, -0.0084 over 5,280 in college, near zero in the other five).

So a 90-rated guard and a 50-rated guard change your club's Elo and do **not** change how the line behaves. Rating
sets how often you win; profile and SLOT set how you play. Ian wants rating to set all of it.

**Measured where it actually bites** (`tools/measure/fb-target-share.js`). Across 32 clubs the two rated receivers
differ by only about 10 rating points, too little to read, so the test was run with power: make the second receiver
a 99 and the first a 48 to 51, then count their catches over a full season.

| seed | as generated | with WR2 at 99 against a 48-51 |
|---|---|---|
| 5 | - | WR2 share **64.5%** |
| 123456 | WR2 share 25.5% | WR2 share **30.1%** |
| 7 | WR2 share 45.1% | WR2 share **53.9%** |

So the ball does follow the better man, but weakly: fifty-one rating points between team-mates buys a share that in
one seed is still only 30%. **A man's share of the action is dominated by his depth slot, not by how good he is**,
and that is a precise statement of what Ian is asking to change. It is not "ratings do nothing": that claim is
retracted and this one replaces it.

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

## 3. CLOSED: the pricing half was unnecessary, and the real limitation is elsewhere

**Measured (`tools/measure/fb-line-price.js`) before building any of it.** `nflAsk` takes a rating, a position and
an age, with no depth argument, and the measurement confirms it: a 70-rated lineman aged 25 asks **15.4 at every one
of the four slots**. The men at 14, 24 and 34 are cheap because they are rated 59, 50 and 45, which is correct
pricing, not an exploit. **So "a user buys line quality at backup prices" was wrong, and the pricing piece is not
needed.** The AI's own re-sign rule does branch on depth (`i<POS.length` against `i>=POS.length`, with a 3*PAY cap
for backups), but that governs which men the AI keeps, not what anything costs a user.

**What IS a real limitation of the four-man line, and it is a design question for Ian, not a bug.** Engine 59 makes
four men contribute to the line's shape, but those four are a STARTER AND HIS THREE UNDERSTUDIES at one position
(measured by tier: 65.3, 57.3, 50.6, 46.4), not five linemen of comparable quality as in the real game. So a club's
line reads as one good man and three backups. Making the other three starter-grade is a generation change that
moves every club's roster and every club's `rosterElo`, so it needs Ian's decision rather than mine.

## 3b. The old plan for this item, kept for the record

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
