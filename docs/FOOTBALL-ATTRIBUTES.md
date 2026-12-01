# Football attributes: a design to agree before building (round 121, for Ian)

Ian, Nov 30: "Only four attributes is weak. In Football Manager players have way more attributes than that that influence how they play the game. We should eventually be aiming to exceed that level."

## Where it stands

Each football player has four attributes on the 1-20 scale. Within his position they sum exactly to his rating, and they shape his team's drives (round 91). Some examples: Arm and Speed score touchdowns, Accuracy and Hands keep drives going, Blocking gets stalled drives into field-goal range, Strength wins short yardage, and Coverage, Tackling and Pass rush answer them. The engine plays **drives**, not plays. The play-by-play you watch is built to land exactly where the drive engine put the ball. That one fact decides what more attributes can do.

## The proposal: 24 attributes, about 10 per player

Football Manager gives every player 36, but most of them don't matter for most positions. Football's positions are more specialised than soccer's, so the right comparison is attributes that matter for each man. FM gives a striker about 12 that count; this plan gives each football position 9-11 that count, out of 24.

| Band | Attributes |
|---|---|
| Physical (all) | Speed, Acceleration, Strength, Agility, Stamina, Toughness (injury) |
| Mental (all) | Awareness, Discipline (penalties), Composure (late, close), Work rate |
| Passing (QB) | Arm, Short accuracy, Deep accuracy, Release, Pocket presence, Decisions (picks) |
| Ball carrier (RB, WR, TE, returners) | Hands, Route running, Separation, Vision, Ball security (fumbles), Elusiveness (broken tackles) |
| Blocking (OL, TE, RB) | Pass blocking, Run blocking |
| Defence | Pass rush, Run defence, Tackling, Man coverage, Zone coverage, Ball skills (picks, break-ups), Pursuit |
| Kicking (K, P) | Kick power, Kick accuracy, Punt hang |

Each position takes a set of these with weights, and the rating stays the weighted mix, as all seven games do now. A rating still means the same thing however a player leans, and that's measured.

## What each one does (the honest part)

The drive engine has a small number of levers: touchdown chance, field-goal range, turnovers (picks, fumbles), stalls, short yardage, penalties, and how far the drive gets. Every attribute has to move one of these, or move a play-level event the viewer sees, or it's decoration:

- **Drive levers:**
  - Deep accuracy, Arm and Separation lift long touchdowns.
  - Short accuracy, Route running and Hands keep drives alive.
  - Decisions and Ball skills move interceptions.
  - Ball security and Tackling move fumbles.
  - Pass blocking against Pass rush moves sacks and stalls.
  - Run blocking against Run defence moves short yardage.
  - Discipline moves penalties.
  - Composure moves the late-and-close drives.
  - Stamina and Toughness move fourth-quarter fade and injury.
- **Play-level levers** in the play-by-play, which is fitted to the drive:
  - Elusiveness: broken tackles.
  - Vision: cutbacks.
  - Acceleration and Speed: who wins the race to the edge.
  - Man and Zone coverage: who is open, break-ups and drops.
  - Pursuit: who gets to the carrier.
  - Release: time to throw, so sacks and throwaways.

  These change what you watch and who gets credited in the box score. The drive's result stays fixed, so a play-level lever never changes the score.
- **Kicking:** Kick power and Kick accuracy set field-goal range and the make rate by distance. Punt hang sets return length.

## How we'd know it works

The same tests the other six games passed:
- A rating means the same however he leans: win share within 3% across leans.
- Shapes show: a deep-ball team throws more 40-yard touchdowns.
- Each attribute's worth per point is measured.
- Season leaders and team stats stay in the real NFL's and college football's ranges (ARCHITECTURE's bands).
- Old seasons replay exactly, because the change is gated on a new engine.

## Staging (three rounds, each shipping on its own)

1. **The 24 attributes:** generation, development by age, the player page grid, and scouting fog for the draft and recruiting. The drive levers above are wired in and measured. Gated on a new engine; old careers gain the attributes at their next summer.
2. **The play-level levers** in the play-by-play and the box score. This lands with blocking shown on every play, the playbooks (round 121 names them) leaning on a club's attributes, and defences playing the looks their personnel suit.
3. **Training focus** for the new bands, plus re-checking the depth chart against the attributes. One example: a slot receiver chosen for Separation over raw rating.

## Decisions for you

- Is about 24 attributes, with 9-11 counting per position, the right target, or do you want literally more than Football Manager's 36? More is possible, but each one has to move something you can see, or it's slop.
- Should the play-level levers be allowed to change box-score credit (who caught it, who made the tackle) while the drive result stays the engine's? I recommend yes.
