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
