# Soccer match engine, bottom-up (design, round 129)

**Goal:** every goal, shot, tackle and pass you see comes from one player against another, decided by their attributes,
and the results still land on the calibration targets in ARCHITECTURE.md. Soccer first, then the other six on the same
pattern.

## What it does today (measured)
- A match is 18 five-minute stretches. Each stretch draws a number of goals from a rate built of multipliers: strength
  gap, plan, approach and counters, legs, cards, the chase late on.
- The touch-by-touch view is drawn afterwards around those goals and chances. It isn't the cause of them.
- Soccer has 8 attributes (finishing, passing, pace, tackling, heading, stamina, positioning, handling). They act as
  team-wide multipliers, not man against man.
- Speed: 0.14 ms a match, so a full pyramid season (3,692 league matches) takes 0.5 s of engine time.
- Every match, watched or not, goes through the same engine (`makeLiveGame`), and a replay re-runs it from its seed.
  That stays true: there will be one model, with no separate fast path.

## The new engine
- **Possessions, about 200 a match.** Each one starts somewhere (kick-off, goal kick, a ball won in a zone, a throw, a
  free kick, a corner) and is a short chain of actions by named men: pass (short, long, through, cross), carry or
  dribble, tackle or interception, foul, shot, save. It ends with a turnover, the ball going out, or a shot.
- **Every action is a contest.** Chance = the division's base rate for that action in that zone, shifted by the
  attacker's attribute against the defender's (a through ball: the passer's passing and vision against the nearest
  defender's anticipation and positioning, then the runner's pace against the defender's).
- **Coaching becomes input to the chains, not a multiplier.** Pressing high moves where balls are won. Going direct
  means more long balls. Working it wide means more crosses. Tired legs lose pace and pressing late on. A red card
  leaves a man missing from every contest.
- **Same contract.** Same `makeLiveGame`, the same 18 stretches with the same fields, the same calls, changes and
  assistant modes. The chains are a new field. The watch view replays the chains: the dots on the pitch move as the
  ball actually moved, and faces sit around the pitch, as agreed. Assists, shots, saves and cards in the box score are
  counted from the chains.
- **Budget:** at most 2 ms a match (about 7 s of engine time a season, spread across the weeks).

## Attributes: about 24 per sport, each tied to an action
- **Outfield (19):** finishing, long shots, heading, first touch, dribbling, passing, vision, crossing, set pieces,
  tackling, marking, positioning, anticipation, composure, work rate, aggression (fouls and cards), pace, strength,
  stamina.
- **Keepers (5):** handling, reflexes, one-on-ones, command of area, distribution.
- A player's rating stays the weighted sum of his attributes, as it is today. Salaries, development, the real-player
  ranks and every screen that reads the rating keep working unchanged.

## Slices, each on its own engine (old careers stay on theirs)
1. **Engine 42, the chains with neutral attributes.** Only the mechanism changes. Acceptance, by division:
   - goals a match, home, draw and away rates, and shots, on target, corners and cards against the real leagues;
   - the favourite's chance against the strength gap (today's curve);
   - strength still predicts the table (epl-predict);
   - every soccer test passes, and a match takes at most 2 ms.
2. **Engine 43, watching the chains.** Highlights and full match replay the chains. The box score comes from them.
3. **Engine 44, the 24 attributes.** Each one is switched on one at a time and measured, so a point of each is worth
   roughly the same, and a measured change follows from each one (a better crosser's side scores more headers). Real
   players get shapes.

## Your calls (answered 1 December)
**Decisions:** go ahead, results and plan values may move inside the targets (fun matters more than exact numbers); real men's shapes from their own stats wherever we have them, generated men drawn; basketball next after soccer.

1. **Results and plan values will move.** They'll stay inside the calibration targets, but a plan's worth will change.
   OK to go ahead?
2. **Shapes for real players.** The EA FC 27 file I used for the Football League also has EA's per-attribute numbers.
   It's a third-party scrape of EA's data. I've used only the overall rating, to order men. Using EA's attribute
   breakdowns would be closer to copying their product.
   - My suggestion: shape real men from their own stats where we have them (FPL creativity, threat, clearances; NFL and
     MLB play-by-play), and draw the rest.
   - Your call.
3. **After soccer:** basketball next? It's the other sport built from possessions.

## Progress (round 129, overnight; branch e42, not released)
- **Engine 42 built.** Each five-minute stretch is now about 11 possessions, each a chain by named men: how it starts,
  the passes up the pitch, and its end (a goal, a save, a miss, a ball won by a named man, or out). The stretch's rate
  still sets the chance a chain ends in a goal, so results land where engine 41's did (measured: favourite 0.519 against
  0.512, home 45.0% against 44.6%, goals 2.7 on both, 0.64 ms a match).
- Shots and on target are now the real game's: 12.6 and 4.4 a side in the Premier League (engine 41 drew 7.0 and 2.4).
- The box score comes from the chains: every shot is its shooter's and every assist the chain's last ball. The
  commentary names the chain's shooter and keeper.
- The read's crosses, long balls and balls won high are counted off the chains, so what the read says is what happened.
- The full match plays the chains: each pass goes to the man the chain names, standing where he stands; a lost ball goes
  to the man who won it. A goal's clip shows the chain's assist. Kept games carry the chains packed, so Rewatch plays the
  same ones.
- Not yet: attributes per man in each contest (engine 44); extra time and red cards in the chains.

## Basketball, next (plan)
Basketball already plays possessions (about 100 a side), but they're anonymous: each one is a team shooting, and the box
score is shared out afterwards.
1. **Names on every possession.** The five on the floor come in with the game (as soccer's team sheet does). Each
   possession's shooter by usage, its pass by assist share, its rebound by the floor's rebounders, its turnover and steal
   by who has the ball and who guards him. The expected numbers stay exactly where they are; the box score comes from
   the possessions.
2. **The watch view plays them.** Basketball's full match already shows every possession; it switches to the men the
   engine named.
3. **About 24 attributes, each tied to an action:** inside finishing, mid-range, three, free throws, passing, ball
   handling, off-ball movement, offensive and defensive rebounding, perimeter and interior defence, steals, blocks, help
   defence, speed, strength, vertical, stamina, and decision-making. Real players are shaped from their own seasons in
   the data the game already carries (points, rebounds, assists, steals, blocks, threes, shots, free throws, turnovers
   and fouls per minute, 2020-21 on). Generated players are drawn.
