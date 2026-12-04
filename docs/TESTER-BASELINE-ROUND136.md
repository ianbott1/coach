# What the round 136 testers are playing, so their feedback can be read correctly

Ian handed the round 136 build to testers and then told me to ship fixes without waiting for their reports, noting
that their feedback will be on the version they have. This file is the record that makes that readable later.

## The build they have

Merged to main and live from 2026-12-04. Pages built `fd1a083`; the seven pages themselves have not moved since
`2bf45b1` and carry these stamps, each verified against the live site:

| game | page | build |
|---|---|---|
| College Football Coach | football-coach.html | e305541 |
| Pro Football Coach | football-coach-pro.html | d59b025 |
| College Basketball Coach | basketball-coach.html | 6ef50be |
| Pro Basketball Coach | basketball-coach-pro.html | d0f66fd |
| Pro Hockey Coach | hockey-coach-pro.html | 040e49b |
| Soccer Coach | soccer-coach.html | 58272b6 |
| Pro Baseball Coach | baseball-coach-pro.html | c78f988 |

**Their careers start on engine 44, and they do not stay there.** `ENGINE_NOW` was 44 for this release. A save does
carry an engine, but `src/core/99_app.js:1503` sets `U.engV=ENGINE_NOW` every time a summer is committed, so a career
adopts whatever engine the build has from its next season on. Measured, not read (`tools/_engmove.js`):

    made on a 44 build:                  engV 44
    after playing that season:           engV 44
    opened by a 45 build:                engV 44   (the season in progress keeps its engine)
    after its summer on the 45 build:    engV 45
    the same save, summer on a 44 build: engV 44

So the only thing insulated is the season a tester is currently in. Nothing we ship can be kept out of their career
past its next summer, whether it is gated on an engine or not. A gate buys one season, not the round.

A second gap worth knowing: a season's history entry does not record the engine it was played on, so a save tells
you the career's engine now and not what any past season ran under.

## What that means when the feedback comes in

**Read a report by the career's engine, not by the build stamp.** Ian's premise was that the feedback would be on
the version the testers have. That holds for the engine and not for the page: the moment anything ships, a tester's
next page load is the new page, and the hand-out itself tells them to reload when the banner says a newer version is
out. So they will be quoting a new stamp while playing an engine 44 career. The engine is the thing that is pinned,
because a save carries the engine it was created on. The `.coach` backup carries it too, which is the reliable way
to tell.

That also raises the bar on any fix shipped during the round. Anything NOT gated on an engine reaches those careers
at once, display code included. So before shipping during a test round, the new build at `ENGINE_NOW=44` must match
the published one in every fingerprint field, `screens` included, plus the drawing hash.

For each report:

1. Ask which career, when they started it, and how many seasons they have played. The `.coach` backup gives the
   career's engine now, which is the engine of the season they are in, not of the seasons behind them.
2. If the report is about something fixed behind an engine gate above 44, it is expected: their career cannot have
   the fix. Confirm it is fixed for new careers rather than treating it as live.
3. Do not close a report by reproducing it on a fresh career. A fresh career runs on whatever `ENGINE_NOW` has
   become, which is a different thing from what they played.

## Known open at the moment they got it

These five were measured failing in the round 136 fast tier and were live when the testers started. The tester
summary Ian sent names the first two; the other three it leaves out, so expect them back as fresh reports.

- College football: Group of Six all-conference moved 47.2%, band 50 to 85%. The previous build read 46.9%.
- Soccer: scoring a game, late against early, 0.943, band 0.95 to 1.05. The previous build read 0.90.
- College basketball: 16 men with 10 or more games and no rebound (UMass Lowell's Caleb Sakamoto, 17 games, 2.0 ppg,
  0 rebounds; West Florida's Bogdan Hines, 15 games, 0.4 ppg, 0 rebounds). Backup centers 2.9 rpg.
- College basketball: three-pointers made leader 3.2 a game, band floor 3.2, real range 3.7 to 4.5.
- Soccer: the deputy keeper starts now and then, 0 starts at the test's seed. Measured over eight seeds on this
  build: 3 of 8 give at least one start (seeds 4, 8, 10 gave 1; seeds 3, 5, 6, 7, 9 gave 0), about one start in
  forty games. The test reads seed 5 only, so the check is a coin flip rather than a finding. The record shows the
  same shape on engines 41 and 42. Whether one start in forty games is the right rate is a separate question.

Baseball's 4th and 5th starters keeping a fat ERA tail was also open and is not in the tier; it had not been measured
against the previous build when the testers got this one.

## What shipped after they got it

Appended as it lands, newest last.

- (nothing yet)
