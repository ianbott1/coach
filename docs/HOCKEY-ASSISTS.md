# Hockey's "assists 0-0": measured, and it does not reproduce

Instinct, 17 December: "assists 0-0 beside a scoring summary full of assists". The SCORE half of that same report
was measured clean earlier (`test/hk-goals-shown.js`); this was the half left unmeasured.

`test/hk-assists-shown.js` drives whole hockey games the way the game drives itself, then opens the FINISHED
game's box score, the surface a tester would have been looking at, and reads the A column off the markup.

| game | score | goals | assists the events name | box score: goals | box score: assists |
|---|---|---|---|---|---|
| 1 | 3-5 | 8 | 8 (6 first, 2 second) | 8 | **8** |
| 2 | 4-2 | 6 | 10 (6 first, 4 second) | 6 | **10** |
| 3 | 3-7 | 10 | 10 (10 first, 0 second) | 10 | **15** |

**Assists are not 0.** Every finished box score drew 36 skater rows with assists on them, and in games 1 and 2 the
box holds exactly the number the goal events name. So the reported surface shows assists, and the fault as
described does not reproduce.

## What the run DID turn up, and it is not the reported fault

**The box credits a few more assists than the goal clips name.** Over six games: the events name **41**, the box
holds **48** on 40 goals. So it is small and persistent rather than one odd game, about one extra assist every
six goals.

A likely explanation, NOT measured: the `an`/`an2` fields are what the CLIP names, while the lines pass reads
`N.a`/`N.a2` from `hkGoalNames(e)` (`hockey/10_players.js:68`), so a goal can have an assist in the record that the
highlight did not announce. That would be correct behaviour, not a fault, and it matches this project's own rule
that highlights keep the suspense. It is written here as a hypothesis so nobody reads the gap as a bug or as proof
that there isn't one.

## What was covered and what was not

- COVERED: pro hockey, Boston, seed 7, up to six whole watched games at "all" highlights, the finished game page's
  own box score read from the markup.
- NOT COVERED: the season leaders and player pages, which are the other places a player reads assists; a career
  past its first weeks; and Instinct's own career state.

## Traps this cost, written down because each one reported a bug that was not there

1. **A harness probe watched 0 whole games.** Calling `liveTick()` by hand advances the sim and plays no clips, and
   `flash.g` is not set where I expected. The game must drive ITSELF by clicking `#adv` and only answering asks,
   which is what `test/hk-goals-shown.js` already does and what this test copies.
2. **`SEA.roster` skaters carry NO `.s` object at all**, so an early version read `pl.s.ast`, summed 0, and
   reported "assists stay 0 across 4 games and 29 goals". That zero was a wrong-field read, not a finding. Hockey
   computes assists per GAME in the lines pass (`hockey/10_players.js:63-68`); there is no season total on a player
   to be zero.
3. **The cells are `<td>`, not `span.bc`.** A selector looking for the latter found 0 rows on a page that draws 36,
   and would have read as the table being absent.
4. **The period-score rows have the same shape as skater rows** ("NY Rangers 1 1 1 3"), and counting them inflated
   game 1 from 8 assists to 11. A skater's first cell ends in his position, which is how they are now told apart.

Each of those was caught by the probe's own guard rather than by reading the output, which is the only reason none
of them reached Ian as a finding.
