# Pro football: "two passers credited with one touchdown"

Reported 17 December, and the last unmeasured half of that report (the clock half was tested and not reproduced
over 28 paired readings; the future-drives half is still open).

`74_box.js:43` draws a row per passer, each carrying its own `ptd`, so a game in which two quarterbacks throw draws
two rows for one side. If one touchdown landed in both, the passing totals would exceed the touchdowns played.

## What four whole games show (`test/fb-passer-td.js`)

| game | drives | touchdowns | passer rows | passing TD in the box |
|---|---|---|---|---|
| 1 | 22 | 7 | 2 | 3 |
| 2 | 20 | 4 | 2 | 0 |
| 3 | 20 | 2 | 2 | 1 |
| 4 | 20 | 5 | 2 | 3 |

**7 passing touchdowns across 18 touchdowns played, and every game drew exactly two passer rows, one per side.** So
nothing is double-credited in the ordinary case.

## The limit, and it is the whole point

**The reported case was never reached.** Two passer rows means one quarterback a side; the fault as described needs
TWO for the SAME side, which none of the four games produced, because a backup only throws if the starter is hurt.

CLAUDE.md says to construct a rare case rather than wait for it, so `tools/measure/fb-two-passers.js` tried to hurt
the starter. **It failed, and says so:**

- `SEA.talent.inj[team]` is an **array**, not a map of slots, so writing `inj[t][0]={g:3,sev:2}` stored
  `[{"g":3,"sev":2}]` and meant nothing to the engine.
- `SEA.talent.active(team)` returned **0 men before the write as well as after**, so the check that was supposed to
  confirm the man was out could never have failed. It is the same shape as a guard keyed on a flag the build does
  not have.
- The starter, Beau Vogt, duly played the whole game, 23/35 for 199 yards.

So: **not reproduced in the ordinary case, and the reported case is untested.** Closing it needs the real injury
lever, which this run did not find, and that is a fresh piece of work rather than a line to add here.

## What was covered

- COVERED: pro football, Kansas City, seed 7, four whole watched games, the finished game page's own box score,
  passer rows parsed from the markup by their "passing" label and a cmp/att cell.
- NOT COVERED: two passers for one side; college football; a game where the starter leaves injured; the live stat
  panel, which is the other place a passing touchdown is shown.

An earlier version of the test also tried to split touchdowns into pass and run from the drive text and returned
**0 of each in every game**, because those words are not in `d.text`. That is removed rather than left printing
zeros that read like a finding.
