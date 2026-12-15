# Tester feedback, 14 December evening (Instinct and Muse), on round 152

Both reviewers played all seven on the round 152 builds. Their scales differ a lot (Instinct has soccer at 8.0,
Muse at 6.5), so compare each against its own morning figure, not against the other.

## The one thing they both put at the top

Instinct's #2: "One ledger: let the events that happen drive the match, the clues and the replay. Until one event
record feeds all three surfaces, a tactics change is a promise, not a thing you watched."

Muse's #1: "One event ledger every screen reads from; delete allocated stats."

Muse's evidence for it: "the ticker invents sacks, highlights credit threes to scoreless players, a power-play goal
is timestamped before the penalty, and soccer reveals goals in a list."

ROUND 153'S OWN TIER FOUND THE SAME FAULT INDEPENDENTLY, in soccer. See the entry below: a man who played in a
match and later changed clubs is lost from that match's box score, because the stored XI holds ROSTER INDICES and
the roster re-packs when he leaves. That is CLAUDE.md's named roster-slot trap, and it is the ledger problem both
reviewers are describing.

## Instinct's ranked ten (round 152 builds, engine 52)

1. Both footballs' real overtimes. Measured: 110 of 177 college OT games and 124 of 190 pro OT games ended on ONE
   possession (4,000 seeded games each). Also Super Bowl LXI not LXII, and no 55-yard kicking wall when the real
   record is 68.
2. One ledger (above).
3. Soccer: show the offsides the engine already makes, and play added time. 3.43 offsides a match produced in a
   200-match sample, 0 shown in two watched matches, while fouls from the same mechanism do show. Regulation still
   ends at 90:00 flat.
4. Put the graded calls where they are seen: soccer and basketball hide the verdicts behind a collapsed panel.
5. FINISH THE SPOILER FIX, WHICH IS ROUND 152'S OWN: "twice in one soccer match the header score updated a step
   before the narration and stats" (1-0 at 77', 2-0 at 89'). Round 152 gated the stats panel; the scoreboard itself
   still talks first. This is a direct criticism of what we shipped and it is the first thing to fix.
6. Label scouting priors until real history exists: hockey, baseball and college basketball all show a specific
   "last 6 games" split for opponents who are 0-0.
7. Pro football's last two minutes as a real decision: clock and timeouts, not "possessions left".
8. Knockout vocabulary: a Carabao tie labelled "FA CUP", a cup win sending you "into the fourth qualifying round",
   a Championship club shown a Champions League panel.
9. Assistant coherence: a man on at 60' and off at 70' for a lower-rated player; one intent per card.
10. Make rematches ask new questions.

## Muse's ranked ten

1. One event ledger every screen reads from; delete allocated stats.
2. Simulate the event, let the clock emerge: kill fixed drives, stretches and ice-time shares.
3. Complete the sport: tight ends and guards, EFL Trophy, the bonus, football penalties at volume, baseball
   leverage calls.
4. Publish the calibration: an in-game engine-audit page against real-sport benchmarks.
5. Live view is the simulation: skip stops at goals and shows them.
6. Honest reads: one model prices the choice and grades it; visible tactical state.
7. Star gravity and role integrity: usage and minutes from role and fatigue, not tiers.
8. Late-game and blowout texture.
9. Assistant by explicit delegation: plan shown, approval before it spends your changes.
10. Season story memory.

Muse's per-game figures worth keeping as targets: pro basketball live 105.8 a team against sim 117.8 (gap 16 down
to 12, not closed); hockey 2.7 minors a team, Shorten the Bench moved ice time by ZERO seconds, a goalie saving
.806; baseball 7.0 runs and 1.83 homers per team-game, and the ace still does not start Opening Day; pro football
fields four tackles, an age-1 placeholder centre and NO tight ends; college basketball opponents at 65.7% eFG with
the bonus unmodelled.

## What round 152 got credit for

Both confirm the round 152 build does what it set out to do. Instinct checked the break controls in every sport it
could reach: at a college football Q3 call, Leave and Back returned to the same pending read at the same score, with
team table and player lines both shown during the call; hockey honoured a Balanced to Forecheck change for the rest
of the game; baseball returned to the same prompt at the same state twice. That is Tier 1 item 3 confirmed from
outside this machine.
