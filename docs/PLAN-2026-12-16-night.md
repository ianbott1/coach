# Round 166, the night of 16 December 2026: do the attributes drive the match? The other six sports.

Rewritten 22:45 after the first version was found to be built on a STALE SOURCE. Ian asked for the plan at 21:40.

## The planning failure, first, because it is the reason this is version two

I drew the first plan's three headlines from `docs/FEEDBACK-2026-12-14-evening.md`, the tester triage on **round
152**, without checking what rounds 153 to 165 shipped. **All three were already built:**

  - "Soccer plays to the whistle" (added time, offsides): **round 154, engine 54.** Added time measured live tonight,
    34 of 34 of my matches carry it. The offside commentary cites Instinct's complaint by name at
    `72_highlights.js:474`.
  - "Both footballs' real overtimes": **round 154.** Its ARCHITECTURE entry is titled "weather you can see, real
    overtimes, added time".
  - "Soccer has no tactical decision": never true. Soccer's `PLANS` are already fitted to the squad by
    `sportPlanFit` (`src/soccer/50_game.js:111`), the same mechanism the other four use.

Only one part of the first plan survived contact, and it is done: the result card flashed a score the game never
stood at, 309 of 426 cards across the seven, every card in both footballs and both basketballs. Fixed at engine 58,
`test/reveal-true.js` MATCHes here and MISMATCHes on the published root in all four sports measured. Its scope is
small and stated: 1500ms, and only for a player who set live matches to "never".

**The rule this cost: a tester triage is a snapshot of the build it was written against.** Before planning from one,
read the ARCHITECTURE entries for every round since, or the plan proposes work that already shipped.

## What is actually open

RESUME's "Open, not chased" is all small: `fb-full`'s Clemson case (a fix in the test), soccer's stamina not cleared,
football's rushing leader eight yards above its band floor, hockey's live header possibly disagreeing with its own
rows (UNMEASURED), college basketball's healthy backup costing strength, soccer's sim-ahead starting ticked, and
baseball's two advice bands that have never fired. None is a night's headline.

The headline is Ian's own standing direction, and it is the approved plan's unfinished half: **about 24 attributes a
sport, each moving play bottom up, "exceed Football Manager on everything"**. Tonight gave that question its
instrument and its first real answer.

## The headline (22:45-06:30): THE OTHER SIX SPORTS' ATTRIBUTES, MEASURED

**What exists now.** `tools/measure/bs-sweep.js` runs the SAME seed with and without a dose and keeps the per-seed
DIFFERENCE, so the seed's variance cancels; its zero-dose control is perfectly flat (0.00 on wins, runs for and runs
against, SD 0.00, 12 seeds), which is what makes it a measurement. Baseball is the worked example and is CLEARED:
`fld` +12 cuts 98 runs against with every seed negative, and `pow`, `con` and `eye` are right-signed and below
detection at six seeds.

**The rule tonight proved, which the plan is built on: significance at ONE dose proves nothing.** At +1, fielding
read -3.50 wins at SE 1.13 and cleared 2 SE; at +12 it reads the opposite and correct way. Pairing cancels the seed's
variance but NOT the variance the dose itself injects by rerouting the stream. **So every column runs at two doses,
and an attribute counts as driving play only when the effect SCALES.**

**The work.** Generalise the sweep off baseball (it currently hardcodes the baseball page and the nine who bat) to
take a sport, its own fold map and its own dosed positions. Then run each sport's headline attributes at +1 and +12,
paired, and report per sport which attributes move play, which are below detection, and which move it the WRONG way.
An attribute that moves play the wrong way is an engine fault and gets fixed on engine 58 that night; one below
detection is reported as unmeasured at this power, never as decoration.

**Order, by what a player would notice:** basketball (shooting and defence), hockey (shooting and goaltending), both
footballs (passing, blocking, coverage), soccer (finishing and stamina, which is the one shape field RESUME records
as never cleared).

**The test that fails on the published root:** none, and that is honest. This headline is measurement; only a fault
it finds produces a gated fix with a test. If it finds none, the night's product is the per-sport table and the
cleared sports, which is what the approved plan asked for.

**Cut first:** both footballs, then soccer. Basketball and hockey are the two with the clearest player-facing
attributes and the fold maps already proven to isolate.

## Folded in, only inside a gap

`fb-full`'s Clemson case, and baseball's two dead advice bands.

## The clock, and the freeze

      22:45  Generalise the sweep to any sport; prove its control is flat on basketball
      00:00  Basketball at two doses, then hockey
      03:00  Both footballs, then soccer
      05:00  Any fault found gets its fix and its test, gated at 58
      06:30  FREEZE. No source change after this.
      06:30  One build of all seven, parse-check, targeted tests, goldens recorded ONCE
      07:30  Notes, the per-sport table, the report to Ian

**Drop scope, never the freeze.** Tonight's reveal fix took 90 minutes from measurement to a test failing on the
root; a sport's sweep at two doses is about an hour of runs at four at a time.

**Expected diff:** the reveal fix moves `screens` at 57 in all seven, because the card's markup is not engine-gated.
So the identity proof for old careers is every other field.
