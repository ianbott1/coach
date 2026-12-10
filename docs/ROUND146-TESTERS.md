# Round 146 for testers: your European nights are matches you can watch

## What is new
Before this round you could qualify for Europe, win the whole thing and lift the trophy without watching a
minute of it. Europe was 144 scorelines that appeared between weeks. Now **your own European ties are real
matches**, played by the same match engine as a league game, with the same highlights, the same box score and
the same game page: the eight league-phase nights, both legs of every knockout round, and the final.

At one career (Arsenal, seed 11) that is 8 league-phase ties and 8 knockout legs, and the run went play-off,
round of 16, quarter-final. At another (seed 5): RB Leipzig 2-1 Arsenal, Villarreal 2-3 Arsenal, Arsenal 1-2
Roma, and a 3-2 win over Bayern Munich.

## What to look for, and where it is most likely to be wrong
1. **A European night that looks like a league match.** The advance button should name the tie rather than say
   "Play the cup ties". The result card should show the European game, not your league game from the same week.
2. **The team page before a European tie.** The card is tagged EUROPE, not FA CUP, and has its own line about
   what is at stake. All three have been read off a real screen:
   - league phase: "A European night against Real Betis. The league phase decides who survives the winter."
     plus "Eight nights, one table. The top eight go straight through."
   - a knockout leg: "First leg of the play-off against Viking. Half a tie: nothing is settled tonight." plus
     "Level on aggregate after the second leg: extra time, then penalties." A second leg quotes the aggregate.
   - the final: "The final. One match, a neutral ground, and the cup goes home with somebody tonight."
   Tell us if any of those reads wrong for the tie you are actually in.
   The button under it says "See the European table" and opens Europe's own tab, not the FA Cup draw.
   A continental club shows its country under its name (Roma Italy, Sabah Azerbaijan), because it has no
   English league record and no division.
3. **A tie against a club you have never heard of.** There are 31 continental clubs and they are not English
   league clubs, so anywhere the game shows a league record, a division, a table position or a form guide for
   one of them is a place to look hard. Nine faults of exactly that shape were found and fixed this round, two
   of which crashed the whole screen, so assume there are more.
4. **Both legs and the aggregate.** Check that the aggregate the second-leg screen quotes matches the two
   scores you actually played, and that going through on aggregate or on penalties says so.
5. **A reload in the middle of a European tie.** It should come back the same, with the same score and the
   same bracket.

## What is deliberately NOT in this round, so do not report it as a bug
- **Europe does not tire your squad.** A European tie causes no injuries and moves no morale. That is on
  purpose: only YOUR ties are played, so European injuries would land on your squad and on none of your AI
  rivals', which would punish you for playing. Europe wearing a squad down is a real feature and it has to
  arrive for every club at once.
- **Only your own ties are played.** The other 136 league-phase ties and the rest of the knockout are still
  settled by Europe's own dice, as before.
- **"In Europe" still means the Champions League only.** Finishing fifth or sixth earns nothing yet, and the
  real Europa League and Conference League clubs do not exist. That is the next build.
- **No penalty shoot-out you can watch.** A knockout tie level on aggregate is settled by penalties, but you
  do not play them. The final is the exception: it is one match, so it goes to extra time and penalties on the
  pitch, and the result you played is the result that stands.
- **A league-phase night can end level, and should.** It is a table, so a draw is worth a point. If you see a
  league-phase tie decided by penalties, that IS a bug and we want it: it was one until this round, and all
  eight level league-phase ties across eight careers were being wrongly settled that way.

## One figure worth knowing
Playing your European ties does not help or hurt your league season. Measured over 24 careers run on the same
seeds both ways: 75.83 points on average either way, a difference of exactly zero.
