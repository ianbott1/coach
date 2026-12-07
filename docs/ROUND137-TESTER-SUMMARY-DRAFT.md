# Round 137, for the testers (DRAFT, not sent)

Ian's to send or rewrite. Nothing here has gone to anyone. Build stamps at the foot are the ones the tests ran on;
check them against the title screens after the release.

---

**You can keep your round 136 careers for this one.** Round 137 is still engine 44, so nothing below depends on a
new universe. Everything in it is either an interface change, which shows up everywhere at once, or a fix to what
the game draws while a match plays. Start a new career only if you want to, not because this round needs it.

Round 137 is the round that answered your reports one by one. Sixty commits, and almost every item below names
whoever raised it. Where something could not be reproduced it says so plainly rather than claiming a fix.

## What you reported, and what happened to it

**Every man on a football field has a number and a name** (Ian, who raised this once before in round 113). One man
in every clip was drawn blank: no shirt number, no surname. Always the eleventh man of the offence, in every clip
of every game, in both footballs. Measured over a whole played game rather than one clip: 682 men drawn, 31 of them
blank on the old build, none now, and no man shares a number with a team-mate.

**Football's live stats stopped going backwards** (Grokbot). The in-game panel really was counting down. Every
drive ends with a clip of its own, a touchdown or a punt or a pick, and for the length of that clip the drive it
belonged to counted nowhere, so Total yards fell. Sampled every 100ms through a college game on the old build:
22 falls, the first from 36 yards to 0 at a fumble, the same in pro football. None now. Five small falls are left
in a whole game and every one is honest: a run or a catch for a loss really does take yardage off.

**Game summaries read like a paragraph** (Ian: "too thin"). The result in words, the winner's best man, the
loser's, and a team fact where there is one, in that sport's own measures. "Ohio State routed Ball State 58-6.
Becker completed 19 of 27 for 269 yards and 5 touchdowns, and threw an interception. For Ball State, Booth made 10
tackles with an interception. Two passes were picked off between them." It is under the headline on the game page
and on the result card, and the headline and the paragraph can no longer disagree about who starred.

**The long offseason scroll has a jump bar** (Muse). A sticky row of pills built from the screen's own headings,
in all seven games, so you can get to Training focus or the draft without scrolling past everything else. Pro
football's offseason screen is 72KB of markup across 12 sections; soccer's has 15. Under three headings there is
no bar. Every pill was pressed in a phone-sized browser and its heading has to land below the bar, not under it.

**The keys that already existed are now findable** (Muse). Ten Next Drive buttons say "Or press the right arrow",
five Skip buttons say "(or press Enter)". Both keys worked before; nothing told you.

**The night's games and the digest show on every day** (Ian: "hockey shows games of the night on some days and not
others"). On a day nobody in the league played, the Scores screen stepped forward to the next day's fixtures, and
a fixtures screen has no results and no digest, so both blocks vanished on exactly those days. Over 60 days the
block drew on 58 in hockey and 59 in baseball; 60 of 60 in both now.

**Soccer's pre-game card drops the TEAM SHEET label** (Ian). The two full team-sheet screens keep their heading.

**Names open the man, everywhere** (Ian: "make teams and players clickable"). Teams and players are links on the
offseason screens and the game pages in all seven, draft prospects and recruits get a page of their own, and team
names are drawn in their club colour.

**The dead names are gone** (Grokbot). A name that ends in s takes the apostrophe alone, which was putting feed
lines under the wrong club in hockey: 14 of 5331 on a feed that was otherwise right.

**A suspension is not an injury** (Grokbot, soccer), and **a postseason promises only the games it can give**
(Muse), and **soccer's bye weeks stop stepping backwards** (Muse), and **a daily league's slate says why a date is
missing** (Muse), and **a shared seat's button says what the press does** (Instinct). Each of those was measured
against the old build before and after.

**The injury figures you were given were wrong, twice, and are now backed by runs.** An absence is counted in the
club's own games, which matters in soccer alone because a cup week is two matches on one step. The figures in the
earlier feedback file were computed with the code's own formula and inherited its error; they were replaced with
numbers read off the screen and counted one advance at a time.

**The player page's scroll: not reproduced** (Grokbot: "the player page opens and then jumps to the top"). Said
plainly rather than patched over. A real tap in a phone-sized browser gave one frame at the old offset, the frame
before the tap, and none after. The draw order was changed anyway, which removes the only mechanism that could
show it. If you see it again, the sport and the screen you tapped from would settle it. One route is still
unmeasured: tapping a name inside the in-game "Game stats so far" panel while the match is still running.

## What is still open, honestly

- College football's transfer portal still lets Group of Six all-conference players move slightly too freely:
  47.2% against a 50-85% band, against 29.5% retention in the real sport. The fix is written and measured and is
  not switched on in this build. It is the first thing in the next round.
- `test/migrate.js` fails on 60 of 2253 old college-football saves. Old saves open; some screens in them do not
  match what the normaliser expects.
- One college-basketball backup centre finished 17 games with 0 rebounds, and the three-point leader averages 3.2
  a game where the band wants more. Both are long-standing.
- A woman's first name can still be generated in a men's league, and the prose then says "He". Ian's call: the
  cheap fix re-records every golden in all seven.

## The tests behind this

The fast tier on the released build: **154 of 159, no timeouts.** The five failures are the five listed above and
every one of them fails identically on the round 136 build you have been playing, so none comes from this round.
Six new tests were added and all six pass: the football numbers, the night block, the game summary, the jump bar,
the jump bar pressed in a browser, and the live-stats monotonicity check. Engines 41 to 44 were proved to replay
old careers identically.
