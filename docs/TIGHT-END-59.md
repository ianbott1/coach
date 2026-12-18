# The tight end, and a rated interior line: engine 59

Ian's pick for engine 59's headline, 17 December 2026. The item came from **Instinct's** designer brief, not
Grokbot's: Grokbot's Round 20 report has no tight-end item. Ian chose it after I told him the menu was Grokbot's,
was told of the mix-up and of Grokbot's four game-breakers, and chose tight ends again. So this is his call made
twice, with the alternative named.

Acceptance, in Instinct's words: a tight end **drafted, starting, and catching in a live game**, in both footballs,
plus rated guards and a rated centre.

## What is actually there today, measured

`src/football/10_players.js:23`, the position table, has **ten entries and no tight end, guard or centre**:

    0:QB  1:RB  2:WR  3:WR2  4:OT  5:EDGE  6:DT  7:LB  8:CB  9:S

- `const BK=i=>i+POS.length` at line 49, and positions resolved by `i % POS.length` (line 217, line 323).
- **A club's roster is 40 men: four tiers of ten.** Slots 0-9 are the starters, 10-19, 20-29 and 30-39 the three
  tiers behind them.
- A finished pro game's drive log credits **only ball handlers**: slots 0, 1, 2, 3 and their tier-1 backups 11, 12,
  13, plus defenders under a different spelling, `"d7"`, `"d18"`, `"d19"`. Two key spellings, bare number for the
  offence and `"d"`-prefixed for the defence.
- **The advisor's hypothesis that slots 14, 24 and 34 already play as linemen is disproved.** They are the OT's
  three backups and the drive log never credits them. CLAUDE.md agrees from the other side: `STAT_KEYS.OT` is
  `["pan","ska"]` and only the starter at slot 4 records them, the backups record nothing. So the offensive line
  today is **one rated man and three who do nothing**, and the "missing guards" are not a relabel of men who
  already play. They are genuinely absent.

Call sites of `POS.length`, football-relevant only (each sport has its own `POS`, so the 148 under `src/leagues`
are mostly other sports): `src/core` 81, `src/football` 27, `src/leagues/cfb` 21, `src/leagues/nfl` 21.

## The design: append, never widen the stride

Growing `POS` to eleven would move `BK(1)` from 11 to 12 and change `i % POS.length` for every man in tiers 1 to 3,
so **every slot index already stored in every save would point at a different player**: `w.i` in the drive log,
`d.by`, the injury list, the `real` keys. A 40-man roster is exactly four tens; widening it breaks all four tiers.

So, following this codebase's own precedent (round 136's `RB` catches and round 151's `mt`, both **appended** behind
a per-engine getter so a log written earlier reads at the same offsets):

- **`POS` stays at ten for ever.** Slots 0-39 keep their meaning in every engine.
- **The new men go at slots 40 and up**, behind an engine gate. A 58 roster is then a prefix of a 59 roster, and the
  summer migration is a push rather than a renumbering.
- Resolution goes through one `slotPos(i)` rather than open-coded `i % POS.length`, so slot 40 cannot be filed under
  QB the way line 217 would file it today.

## Open questions this build must answer, not assume

1. **Does the offensive line move the simulation at all?** CLAUDE.md records this as UNMEASURED and warns against
   quoting either conclusion: `attrOf` derives a fresh object per call, and `.r` is no lever because `fbShapeOf`
   sums a GAP between an attribute and the man's own rating. If rated guards are to mean anything, the lever has to
   be what SEEDS the attributes, and the effect has to be measured before the feature is claimed.
2. **Targets must be taken, not added.** Hold total attempts fixed so the tight end takes share. Instinct's
   135-catch receiver should fall, checked against ARCHITECTURE's targets.
3. **Weights.** `w` and `hz` each sum to 1.00 today, and `pickInjuredPos` falls through to `POS.length-1`, so any
   shortfall lands on whatever position is last. Print both sums.
4. **The drafted-man rename.** Both reports saw drafted players renamed on the roster, in different sports. It sits
   directly on this build's acceptance path, so follow the man by `rid` and fix it here if his name moves.

---

## CORRECTION, measured an hour later: most of this is already built

Everything above the line was written before I read `src/football/11_deep.js`, and two of its claims are wrong.
I am leaving them in place rather than deleting them, because the mistake is the useful part of this file.

**Round 151 (engine 51) already built the tight end and the centre.** The module says so at line 156 under its own
heading, "the tight end and the centre", prompted by Ian in that round's tier 0.1: "There should be 11 starters on
offense and 11 on defense no?"

Measured on the live build, a new pro career at engine 58, asking the game itself who takes the field
(`sportXISlots`):

    slot  0  QB     slot  4  OL     slot 13  TE
    slot  1  RB     slot 14  OL     slot (none)  C
    slot  2  WR     slot 24  OL
    slot 12  WR     slot 34  OL
    slot  3  WR     slot  5  EDGE ...

So **a tight end already exists, is already labelled TE, and is already a rated roster man**: slot 13, which is
`FB_XI_TE=[3,1,"TE",1]`, the second man at the receiver's spot. And my own drive-log measurement earlier today
credited slots 0, 1, 2, 3, 11, 12 and 13 with the ball, **slot 13 among them**, so he already catches.

### The two things I got wrong

1. **"Slots 14, 24 and 34 are not on the field" was wrong.** They ARE the offensive line, drawn as OL. What I
   measured was that the drive log never credits them, which is a different claim and is correct for linemen: they
   never touch the ball, and CLAUDE.md records that only the starter at slot 4 records pancakes and sacks allowed.
   The advisor's hypothesis was right and my refutation of it confused "not credited with the ball" with "not on the
   field". I committed that error in `1b30360b`.
2. **The whole "append at slot 40" design is unnecessary.** Round 151 faced this exact problem and recorded the same
   reasoning I did, in the same terms (`fbSlots` is `s+k*POS.length`, `BK(i)` is `i+POS.length`, "a new entry
   renumbers every stored index: S.featured, injury idx, the stat slots, the draft"). Its answer was better than
   mine: do not add slots at all. The tight end is **one of the men already there**, and only the fifth lineman is
   invented, as a named man with no rating, the way round 136 did the kicker and punter.

### What is therefore actually left, and it is NOT what the brief says

Instinct's brief says "no tight ends anywhere in both footballs". On the live build that is **wrong as stated**: he
is there, he starts, and he catches. What is true is narrower, and round 151 named it itself in the same comment:

> "The honest limit is the kicker's: NAMED, not simulated. **Giving the line real weight is a separate build.**"

So engine 59's real work is the piece round 151 explicitly deferred:

1. **A rated interior line.** The centre is an invented man with no rating and no weight. The guards do not exist as
   positions: slots 14, 24 and 34 are the OT's backups doing double duty as the drawn line. Only slot 4 is rated.
2. **Whether the line moves the simulation at all**, which CLAUDE.md records as UNMEASURED and warns against
   concluding either way. Until that is measured, "rated guards" has no mechanism to attach to, and this is the
   first thing to settle.
3. **The TE's label away from the XI.** He is TE on the eleven and WR2 on the roster grid, which is the likeliest
   thing Instinct actually saw. Worth checking on the roster, the draft board and the box score before building
   anything.

---

## ANSWERED: the offensive line does move the simulation, and it sits on one man

Measured 17 December, `tools/measure/fb-linesweep.js` against a frozen copy of the build. This settles the question
CLAUDE.md records as UNMEASURED, with its warning against concluding either way.

**The lever first, because CLAUDE.md records two earlier experiments invalidated by a fake one.** `attrOf` returns a
stored `p.at` on exactly one branch, where `p.ar===p.r`; otherwise it re-derives, which is why mutating its return
value proves nothing and why `.r` is no lever. Dosing that branch on the tackle moved `str` 73 to 109 and `rbk` 69
to 105 at +36, and the club's blocking shape 0.146 to 2.954 (`tools/measure/fb-line-lever.js`). The control's own
verdict line printed "the lever is fake" and was wrong: it checked `blk`, which is not one of the OL group's
nineteen attributes but the name of the shape's output.

**All four men drawn as the line, +36, six seeds, paired, one pro season each side, dose verified still live at the
end of every season:**

| | wins | points for |
|---|---|---|
| mean | **+7.0** | **+315** |
| 2SE | 2.19 | 42 |
| verdict | REAL | REAL |

Per seed: wins +4, +10, +4, +7, +10, +7; points for +228, +368, +308, +361, +295, +330. Points against moved
-82 to +65, mean about -1, which is noise.

**CORRECTED: "one of the strongest levers measured in this engine" was an overclaim, and this is what it is worth.**
That sentence stood here and went to Ian. The dose raised all nineteen attributes with the rating fixed, taking
Denver's `blk` from 0.146 to 2.954, and the natural spread is far smaller. Measured across all 32 clubs
(`tools/measure/fb-line-natural.js`), position 4 contributes to **only two terms** and nothing else:

| term | mean | SD | range |
|---|---|---|---|
| blk | 0.029 | **0.143** | -0.229 to 0.352 |
| str | -0.028 | **0.143** | -0.353 to 0.211 |
| arm, acc, spd, hnd | 0.000 | 0.000 | exactly nothing |

So the +36 dose is about **twenty standard deviations**, and six wins bought with 20 SD is roughly **0.3 wins per
SD**. The league's entire spread of tackle profile, about four SD wide, is worth on the order of one win. That is a
real effect and a modest one, not a dominant lever, and a calibration figure has to be quoted per SD.

**Split by slot, four seeds each, is the result that matters for the build:**

| dosed | wins, mean | points for, mean |
|---|---|---|
| the rated starter alone, slot 4 | **+6.0** | **+310** |
| the three drawn beside him, 14, 24, 34 | +1.75 | +98 |

Slot 4 alone carries essentially the whole effect of all four. And on seed 5 the three beside him changed
**nothing whatever**: 411 points to 411, 94 pancakes to 94, 10 sacks allowed to 10, a byte-identical season, while
three other seeds moved.

**A hypothesis of mine, disproved.** I proposed that the three only matter when the starter is hurt, which would
have explained seed 5 exactly. Measured (`tools/measure/fb-line-inj.js`): the tackle at slot 4 carried an injury on
**0 of 20, 0 of 20, 0 of 23 and 0 of 21 steps** in those four seeds. He was never hurt in any of them, so injury
cover is not the mechanism and the inconsistency is **unexplained**. I am not putting a guess in its place.

### What this means for engine 59

1. The feature has a mechanism to attach to. "Rated guards and a centre" is real work, not decoration: there are
   three men on the field drawn as linemen who contribute little or nothing of their own, beside one who moves the
   season enormously.
2. **The calibration risk is now the main risk, and it is large.** +36 on ONE lineman is worth about six wins. Making
   three more men contribute on the same scale would multiply the line's influence several times over unless the
   weights are rebalanced in the same change. Any build here is a calibration job first and a roster job second,
   and it must be checked against ARCHITECTURE's targets.
3. The unexplained seed-5 result should be understood before the three are given weight, because whatever path
   carries their small effect today is probably the path a real one would use.

## The anomaly is explained: the line is ONE man with ONE understudy

`fbShapeOf` takes `fbOn(R,i,H,0)`, the first FIT man at each position, so **exactly one man per position
contributes**. Measured week by week (`tools/measure/fb-line-who.js`), which man the OL slot actually contributed:

    seed      5: {"4":20}                 slot 4 every step
    seed 123456: {"4":14,"14":6}
    seed      7: {"4":9,"14":14}
    seed     99: {"4":18,"14":3}

The backup effect tracks this exactly: seed 5, where slot 4 never stepped aside, came back byte-identical, and
seed 7, where slot 14 played 14 of 23 steps, moved most (+214 points). **Slots 24 and 34 never contribute at all.**

This also corrects my own disproof two sections up. I checked `SEA.inj` and found zero injuries, and concluded that
injury cover was not the mechanism. Wrong structure: availability comes from `SEA.talent.active(t)`, which is what
`fbShapeT` itself reads. The man does step aside; I was reading the wrong list.

So the offensive line in this simulation is **one man and his understudy**, and the three drawn beside him on the
eleven are display only.

## The quality question, and a finding bigger than the line

The advisor asked the question that decides whether this feature can mean anything: `fbShapeOf` sums
`W[k]*(A[k]-p.r)`, a GAP, which is invariant to the man's rating. So does a BETTER lineman win more games, or only
a differently-shaped one? If only the shape matters, a player who drafts a 90 guard sees nothing.

**First attempt, and why it could not answer.** Raising slot 4's rating by +20 with his profile held made the team
WORSE in three seeds of four (-1, -6, -2 wins) and the quarterback control came back IDENTICAL in two. That is
incoherent as a quality signal: one football season is a sample of one, and any perturbation can reshuffle the
random stream.

**Rebuilt with a null control** (`tools/measure/fb-quality.js`): a fourth-tier reserve at slot 39, who `fbShapeOf`
provably never reaches, dosed the same way. Eight seeds, paired, rating and attributes raised together so the gap
is unchanged:

| dosed | wins, mean | 2SE | verdict | per-seed deltas |
|---|---|---|---|---|
| the line, slot 4 | -0.88 | 1.67 | not detectable | 0, -1, -6, -2, 0, +2, 0, 0 |
| the quarterback, slot 0 | -0.25 | 1.18 | not detectable | +2, -4, 0, 0, 0, 0, 0, 0 |
| **null, reserve slot 39** | **+0.00** | **0.00** | - | **0, 0, 0, 0, 0, 0, 0, 0** |

**The null control is what makes this readable.** Slot 39 produced exactly zero in all eight seasons, so this method
does not reshuffle anything: the engine moves only where the value is actually read. Against that baseline, raising
a man's rating while holding his profile is **not detectable for the line OR for the quarterback**, with five and
six of eight seasons byte-identical.

So the engine appears to respond to a player's **profile** and not to his **rating**, and this is not a fact about
the offensive line. It is a fact about the whole football simulation. A 90-rated guard and a 50-rated guard with
the same profile would play the same. That is being tested directly: a whole roster of 40 men dosed +20 in rating
with profiles held, against the same roster dosed +20 in profile with ratings held, which the first sweep says is
worth about six wins.

**If a club whose every man is twenty points better wins no more games, that is the headline for engine 59, not the
tight end.**

## The three understudies are generated as backups

`tools/measure/fb-tiers.js`, across 32 clubs. Ratings by tier, the line against every position:

| tier | slot | the line | all positions |
|---|---|---|---|
| 0, the starter | 4 | **65.3** | 66.2 |
| 1 | 14 | 57.3 | 57.3 |
| 2 | 24 | 50.6 | 50.2 |
| 3 | 34 | **46.4** | 44.9 |

So the three men drawn beside the tackle are generated as backups, on the same curve as every other position.
Averaging the four as they exist would put a club's line at about 54.8 against today's 65.3. If they are given
weight on 59 they need starter-grade generation, and AI draft needs, trades and contracts must price them as
starters, or the user buys wins at backup prices. That does not block the sim change; it blocks calling it done.

---

## BUILT: engine 59's four-man offensive line

Committed `e2b0fdd2`, on branch `engine59`. `ENGINE_NOW` is still 58, so nothing is switched on.

**What changed.** `fbShapeOf` took `fbOn(R,i,H,0)`, the first fit man, so the line was one man and his understudy
and slots 24 and 34 contributed nothing at all. On 59 four profiles count, each at a quarter of the position's
weight times `FB_LINE59_SCALE`. One function, `fbLine59Men`, owns the list so every reader counts the same men. A
man missing or unfit counts at replacement level rather than being dropped, because averaging only the fit men
would mean losing your worst guard improves your line.

**The scale constant is measured, not assumed** (`tools/measure/fb-line-scale.js`). Averaging four gaps shrinks the
league spread, so the constant puts it back:

| term | 58 | 59 at scale 2.14 |
|---|---|---|
| blk, league SD | 0.1440 | 0.1431 |
| str, league SD | 0.1396 | 0.1408 |
| arm, acc | unchanged | unchanged |

Both inside 1%, and `arm`/`acc` untouched is the check that the change is confined to the two terms the line feeds.

**The acceptance test, one probe run on both engines** (`tools/measure/fb-line59-proof.js`). Dosing slots 24 and 34,
the two men who were drawn as linemen and did nothing:

| engine | result |
|---|---|
| 58 | **UNMOVED 4 of 4**, byte-identical seasons |
| 59 | **MOVED 4 of 4**: wins 7→17, 13→14, 13→16, 8→16 |

**Engine 58 is byte-identical.** Both footballs' fast goldens MATCH with no re-record, `a27ce6e5dc8832de` and
`c527f737466124fb`, the same hashes as before the change, checked again after the final rebuild. Nothing else in
`src/` is gated on 59 (`grep -rnE ">=59|V59"`), so only this switches on.

**Calibration holds** (`tools/measure/fb-line59-calib.js`, 128 club-seasons each side):

| | 58 | 59 |
|---|---|---|
| league points per game | 44.91 | 45.56 |
| club wins, mean | 8.48 | 8.48 |
| club wins, SD | 3.20 | 3.30 |

Scoring moves 1.4% and the win spread 3%, which at four seasons a side is about noise. Both engines sit below
ARCHITECTURE's ~54 points target, which is pre-existing and not from this change: `test/calibrate.js` reports 43.1
for pro football on the published build.

**A check that measured nothing, recorded so it is not repeated.** I first compared the two engines with
`test/calibrate.js` and got output identical line for line, which I nearly read as "calibration unchanged". It
builds its season object directly and never creates a dynasty, so `ENGINE_V` stays at the page's initial 1 and no
engine gate fires. That is the exact trap its own header records from round 164. The dynasty path is the only route
that sets the engine.

**What is NOT done, and why.** `ENGINE_NOW` is deliberately still 58 and no golden is re-recorded. Bumping it is
what makes new careers use this, and CLAUDE.md says to freeze the build list before recording anything measured in
hours. Ian may well want the ratings finding in engine 59 instead of or beside this, so the bump and the re-record
are his call. The feature is built, gated, proved and calibration-checked, and switches on with a one-line change.

**Still not done from the advisor's list**: starter-grade generation for slots 14, 24 and 34, and pricing them as
starters in AI draft needs, trades and contracts. Without it a user can buy line quality at backup prices. This
does not affect the sim change but it blocks calling the whole feature finished. The rated centre is also not
built: the fifth man is still named-only, and adding him is a roster change Ian should approve.

## The label, measured at last (17 December)

Instinct's brief said there are no tight ends anywhere in both footballs, and the engine does have one, so the open
question was what the screens call him. Measured with `tools/measure/fb-te-label.js` on the published build, reading
the roster grid's own markup (view `team`, tab `roster`, 89,550 chars, all 40 men named, so the probe is sound; an
earlier version of it read a screen naming only 2 of 40 and proved nothing):

- The tight end is roster slot 13. On seed 5 at Denver he is **Marcus Esparza, rating 59**.
- `POS` calls slot 13's position **WR2**.
- **"TE", "Tight end" and "tight end" appear ZERO times on the roster screen.**
- His own row reads: **"#15 Marcus Esparza Possession receiver, Age 23"**.

So the man exists, starts, catches passes, and is drawn and labelled TE on the eleven, while the roster grid calls
him a possession receiver and the phrase "tight end" appears nowhere. **Instinct was right, and the fault is the
label, not the player.** That is also the likeliest thing behind the brief's wording, since a player reading the
roster has no way to know the position is represented at all.

Not changed here. It is a visible product decision (what to call him, and on which screens), it moves the two
football pages' `screens` hashes and so needs a golden re-record, and Ian has an open decision on engine 59 in front
of him. The measurement is the deliverable; the wording is his.
