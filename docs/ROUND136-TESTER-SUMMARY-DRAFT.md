# Round 136, for the testers (DRAFT, not sent)

Ian's to send or rewrite. Nothing here has gone to anyone. Build stamps at the foot are the ones the tests ran on;
check them against the title screens after the release.

---

**Start a new career before you test any of this.** Almost everything below is engine 44 and applies to universes
born on this build. An existing save keeps the engine it was created on, by design, so old careers will still show
the old numbers and you will be reporting bugs that are already fixed. The interface changes show up everywhere.

Round 136 is the trust round. Almost everything you reported about numbers that did not agree with each other has
been fixed, and the fixes are measured rather than asserted.

**One ledger.** The live panel, the box score and the season table now come from one count in all seven games.

- Pro football: 439 of 565 men had a live line that disagreed with the box. Now none do. College football: 310 of
  383, now none. The panel had been counting plays as they were drawn while the box drew rushing from a rating, and
  no play remembered its passer, so every pass was credited to the starter even when a backup threw it.
- The "Tight ends and backs" bucket is gone, with the invented receivers and kickers that came with it. The eleven on
  the field are your own squad now, and college programs get a real kicker and punter.
- Hockey: a season of 168 team games had 13 to 38 mismatches in each check, now zero. Saves plus goals against plus
  empty net goals equals shots against, every game. Feed lines under the wrong club: 220 of 697, now none.
- Soccer: 1,620 failed checks in a 391 game season, now none. Saves are saved shots, not every shot faced. A sent off
  man leaves the bench, the buttons, the team page and the minutes.
- Basketball: the live box score used to be drawn once a stretch and sat six or more points behind the header in 71%
  of samples. It is counted act by act now, and disagrees with nothing. Fouls past the limit are gone.
- Baseball: 125 of 891 chosen relievers never faced a batter. Now none, and nobody is announced who does not come in.

**Careers add up.** Every rostered man's career totals are the sum of his seasons, as the career opens, after a
season is banked and after a reload. A repair from round 93 had been quietly taking a game a season off every real
man in every game.

**Past seasons are real again.** Hockey's past seasons had playoff games folded into them (674 seasons over 82 games,
one of them 107). Baseball's past ERAs read three times too high, which is where the 14.07 and the 9.61 came from;
they now average 3.68. Soccer's 2021 seasons ran over 38 games. All three are rebuilt from the source data and
checked.

**About twenty attributes for every position group.** Football 19 to 20 per group, hockey goalies, soccer keepers and
every baseball position now have a full grid instead of the five to eight some of you saw. The old claim of "about 24
attributes each" was true per sport and false per player, and you were right to score it as failed.

**Archetype tags come from the grid.** The old tags could call a man a Power forward with Strength 7. None of them
now name an attribute below the man's own average, in any of the seven.

**The interface list.** Rest call says the time left; Team Page; "team" instead of "club" outside soccer; the trade
deadline is a reminder in its last three weeks rather than a paragraph; no right or wrong rows after a game; the
season's reading moved to Dynasty, You; keys live under "?"; a played game opens by any press; your own game is
watchable from the week; box scores in the teams' colours.

**Two things I want you to look at.**

1. Hockey highlights. A defender was being picked afresh every frame to close on the puck, so when two of them
   swapped the role the new man snapped forward and the old one sprang back inside one frame. He is chosen once per
   clip now and held. The jump is gone, but the held man can drift further from his own position than he used to.
   Tell me if a clip looks wrong.
2. Phones. Three box scores run past a 390px screen (pro basketball by about 160px, college basketball 126, football
   97, both football games the same). They scroll sideways and a swipe reaches the hidden columns, but you have to know to swipe. Say whether that
   is annoying enough to change.

**Still open, known, not fixed this round.** College football's Group of Six all-conference rate sits at 47.2%
against a band starting at 50, and soccer's late scoring is at 0.943 against a band starting at 0.95. The published
build is outside both bands too (46.9% and 0.90), so neither is new. Baseball's 4th and 5th starters still keep a
fat ERA tail, because nobody pulls them; that one I have not measured against the published build, so treat it as
open rather than as old.

Build stamps: football-coach e305541, football-coach-pro d59b025, basketball-coach 6ef50be, basketball-coach-pro
d0f66fd, hockey-coach-pro 040e49b, soccer-coach 58272b6, baseball-coach-pro c78f988.
