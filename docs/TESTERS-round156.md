# Round 156, for the testers

Engine **55**. Pro football only, for the new behaviour. A career you are already playing keeps its own engine for
the season in progress and picks 55 up at its next summer, so nothing in a season you have going will change under
you.

## The headline: pro football's clock is recorded, not guessed

Until now the end of a close game spoke in possessions. A card would tell you "Possessions left: 1 for you, 1 for
them", and the clock behind it was not a clock at all, it was a count. One of you caught the older version of this,
where the game said "About 6 minutes" and the figure was a guess laid over that count.

So now the game RECORDS how long each drive took, and every screen reads that record. In the last stretch the
finish carries real seconds, each drive spends its own time, and **the game ends when the clock runs out, not when
the possession count does**. A drive that eats three and a half minutes really has eaten it.

**And the rewatch now shows the game's own clock.** This is the part worth checking hardest. Until now every drive
line took its time from where that drive sat in the list, interpolated and jittered, which is the same guess as the
"About 6 minutes" one of you caught before. A game's lines now read Q1 11:01 down to Q4 0:00 off the record, the
durations add up to the hour, and the clock never runs backwards. If you see a drive line whose time disagrees with
the game you just watched, that is exactly the bug we want.

Late cards quote that clock too. One of our own tests caught a card still saying "Possessions left: 2 for you, 2
for them" in a game that was already running on recorded seconds; that is fixed.

## The timeout decision we built, measured, and did NOT ship

We built a card for the last two minutes: they have the ball, you are within reach, use your timeouts or let it
run. It is not in this build, and the reason is worth telling you because it is the rule we hold ourselves to.

Playing the same 177 games both ways, using the timeouts finished with a better margin in 36 of them and letting
it run in 4. Behind by a score, letting it run was better in 0 games out of 87. That is a best button, and this
game is not supposed to have one: if a card has a right answer it is not a decision, it is a chore. We tried three
fixes and measured each. None of them worked, for one structural reason: stopping the clock saves about 114
seconds and a possession costs about 150, so stopping can only ever buy you one more drive and the other side can
never answer it. A free extra possession is always worth taking.

So the card is out until we can make the extra possession answerable. The clock it was built on is in, and that is
the real change.

## What this round does NOT do, so you are not surprised

**The quarter a drive is listed under is still an even split of the drive list, not the clock.** The TIME on each
line is now the real one, but which quarter it sits in is worked out from where the drive falls in the game rather
than from the recorded clock. So a drive near a quarter boundary can read a time that belongs to the quarter next
door. That is the rest of this piece and it is not in this build.

**The other six games still show a clock laid over their play.** This round's record is pro football only. Hockey's
periods, basketball's stretches and soccer's minutes are unchanged, so the things Muse listed for them (a
power-play goal stamped before the penalty, a three credited to a scoreless player) are still there.

**A game with no stored drives still falls back to a reconstruction.** If a game in your save has no drive record,
the rewatch rebuilds a plausible one from the final score, as it always has. New games carry the record.

## Also in this round

- **The age-1 centre is fixed.** Pro football's roster screen showed a placeholder lineman as "Age 2" and the like.
  It was printing his generation index through a label that formats ages. College was right by accident, because
  there that index really is a class year. A 29-year-old centre now reads "Age 29".
- Two of hockey's internal calibration tools had been crashing on launch and are running again. Nothing you can
  see, but it means we can check hockey's goal rates and decision balance again.

## What is still waiting

Rounds 153 (weather), 154 and 155 are built and are not published yet, so none of what they changed is live for you
either. This round sits on top of them.
