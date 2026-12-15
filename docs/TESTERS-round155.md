# Round 155 for the testers

A small round, all of it things you reported. No engine change, so nothing about how a match plays is different
and your careers carry on exactly as they are.

## The cups now say which cup they are (Instinct)

Three slips, and two of them turned out to be one fault: every cup tie was drawn through the FA Cup's own
settings, so a Carabao tie borrowed the FA Cup's label and its rules.

- A Carabao tie is no longer headed FA CUP, and it now states its own rule: level after ninety is penalties,
  with no extra time, and the semi-final is two legs on aggregate. That is what the game has always done; it
  just said otherwise.
- Winning a Carabao round no longer sends you into an FA Cup qualifying round. The two competitions' rounds are
  two apart, because the FA Cup starts with qualifying rounds the Carabao does not have, so winning the Carabao
  first round announced the fourth qualifying round. Winning the trophy would have called you FA Cup winners.
- A club with no European football is no longer shown a Champions League panel.

If you see any cup screen still using another competition's words, that is the same family of bug and worth
reporting.

## A finished hockey game shows ice time

Season ice time was on the player page already; a finished game's box score had no ice-time column. It does now,
and the minutes are the ones that were actually played, not a re-roll: open the same game twice and they are
identical.

## Not in this round

- Tackles made: still nobody is credited one.
- Pro football's last two minutes as a real decision, assistant coherence, and rematches asking new questions.

## One thing we looked into and are NOT changing

Soccer's late-career table has flattened slightly since added time came in: the spread of wins between clubs late
in a long career is about 6% narrower. It is inside the range we hold the league to, the published build sits in
the same range, and it is the natural price of added time, since a late equaliser takes points off the better
side more often than it gives them. In exchange, goals a match moved from 2.60 to 2.72 against a target of 2.67.
If late careers start to feel like every club is the same, that is the thing to tell us about.
