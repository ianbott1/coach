# Round 166, the night of 16 December 2026: the scoreboard never lies, and soccer plays to the whistle

Written 21:55, for 08:00. Ten hours. Everything new is gated on **engine 58**, which today's work left gating
nothing, so it is free. Ian merges and releases; nothing here is published.

**Sources, not my own speculation.** Every headline below comes from the 14 December tester triage
(`docs/FEEDBACK-2026-12-14-evening.md`, Instinct and Muse on round 152) or from a measurement taken today. Two
headlines I floated earlier tonight are DEAD and are not in this plan:
  - "Soccer has no tactical decision": FALSE. Soccer defines its own `PLANS` (`70_watch.js:4`), core applies
    `P.edge` for the user's club (`80_season.js:88-91`), and those plans are already fitted to the squad's folded
    shape by `sportPlanFit` (`src/soccer/50_game.js:111`, `SC12_FIT` over `scShapeT`), the same mechanism the other
    four use. What soccer lacks is only the round-151 AXES layer, which is an increment on a working system.
  - "Baseball's fielding drives the match the wrong way": withdrawn this evening. At +12 it cuts 98 runs against
    with every seed negative. The adverse +1 reading was cascade, not mechanism.

---

## Headline 1 (22:00-02:00): THE SCOREBOARD NEVER LIES

**What a player sees today.** After a baseball game the result card's half-reveal shows a score the game never stood
at: measured today over 162 games, the shown score is one the game really reached 51 times and **never reached 111
times**. The card says 2-1 in a game that went 0-0, 0-1, 0-2, 1-2, 3-2, 4-2. Separately, hockey's live header may
disagree with its own run-of-play rows (`BOS 1 NR 0` over rows reading `0-1`, seen in a release phone shot,
UNMEASURED). And soccer's scoreboard still talks before the narration: tester item 5, round 152's own unfinished
fix, which Instinct calls "a direct criticism of what we shipped and the first thing to fix".

**Why it is the headline.** It is the one fault family that shows up after every single match in several sports, it
is what both reviewers' top item is really about ("until one event record feeds all three surfaces, a tactics change
is a promise, not a thing you watched"), and today's ledger work in baseball is what makes it fixable: there is now
an event ledger to take a true score FROM.

**Build.** `src/core/80_season.js:260` and `:332` derive the half score from the FINAL score by hash
(`hf=(x,o)=>Math.max(0,Math.min(x,Math.round(x*(0.38+((x*7+o*3+hp+ap)%11)/34))))`), which is why it lands on scores
that never happened. Replace it, gated at 58, with a score the game actually reached, taken from the game's own
innings/period ledger at the matching point. Then measure hockey's header against its rows, and finish soccer's
header gating.

**The test that fails on the published root.** `test/reveal-true.js`: every partial score shown on a result card
must appear in that game's own ledger. On the published build it fails 111 of 162 in baseball. Run it for all seven
from their own ledgers first, at 22:00, because the per-sport scope is UNMEASURED beyond baseball.

**Cut first:** hockey's header, if its measurement comes back clean. Then soccer's, which is narrower than it reads
(today's `test/sc-reveal.js` found 0 rows beating their own clip, so the remaining complaint is the header alone).

---

## Headline 2 (02:00-05:00): SOCCER PLAYS TO THE WHISTLE

**What a player sees today.** Regulation ends at 90:00 flat, and the engine produces 3.43 offsides a match while
showing none: tester item 3, measured by Instinct over a 200-match sample, with fouls from the same mechanism
already showing. A soccer match that cannot run to 90+4 and never gives an offside does not read as football.

**Build.** Added time computed from the stoppages the ledger already records, drawn on the clock and played; and the
offsides surfaced into the feed the way fouls already are.

**The test that fails on the published root.** `test/sc-whistle.js`: regulation ends after 90:00 with added time
drawn, and offsides appear at the engine's own rate. Fails on the root on both counts.

**Cut first:** the offsides display, keeping added time, which is the half a player notices.

---

## Headline 3 (05:00-06:30, STRETCH, cut whole if either above slips): BOTH FOOTBALLS' REAL OVERTIMES

Instinct's #1, measured over 4,000 seeded games a sport: **110 of 177 college overtime games and 124 of 190 pro ones
end on ONE possession.** Cut entirely rather than half-built.

## Folded in, one commit, only inside a gap

`fb-full`'s Clemson case (skip when the game offers no call, and say so: the fix is in the test, not the engine) and
baseball's two strongest advice bands, which have never fired at the shipped `/20`.

---

## The clock, and the freeze

      22:00  Headline 1: measure the reveal across all seven, write the test that fails on the root
      23:30  Headline 1: build, gate at 58
      02:00  Headline 2: build, gate at 58
      05:00  Headline 3 if both landed, else the folded fixes
      06:30  FREEZE. No source change after this, whatever is half-done.
      06:30  One build of all seven, parse-check, the targeted tests, goldens recorded ONCE
      07:30  Notes in ARCHITECTURE.md, the tester summary, the report to Ian

**Drop scope, never the freeze.** Today's single-sport gate took over an hour; two sports will not fit twice.

**Expected diff, said up front:** display work moves `screens` at engine 57 in all seven sports, because the UI is
not engine-gated. So the identity proof for old careers is EVERY OTHER FIELD matching, not `screens`.

**Gate discipline, from today's cost:** one freeze, one record, one targeted gate, no tier. Record no golden while
the build list is open. And `test/bs-upgrade.js` generalised to each sport touched, because today proved a build
change can rewrite a live career's already-played season, which no other test covers.
