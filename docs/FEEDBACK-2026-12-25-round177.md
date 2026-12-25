# Round 177: three testers (Muse, Grokbot, Instinct), 25 December 2026

One list from three reports, in the order to build. (M) Muse, (G) Grokbot, (I) Instinct. All three tested the same seven build stamps, and all three
without a graphics chip, so none of them can score smoothness, and nobody has yet tried a real phone.

| | Muse | Grokbot | Instinct |
|---|---|---|---|
| Pro Hockey | 7.5 | 7.5 | 8.3 |
| Pro Baseball | 7 | 7.5 | 8.0 |
| Pro Football | 7 | 7.0 | 8.0 |
| College Basketball | 7 | 7.0 | 7.9 |
| College Football | 6.5 | 7.0 | 7.6 |
| Pro Basketball | 6 | 7.0 | 7.6 |
| Soccer | 6.5 | 7.0 | 7.2 |

What they agree on: hockey is the best of the seven; the ball or puck is too hard to follow; bodies overlap in traffic; soccer and pro basketball are the weakest.
Soccer's and hockey's marks do not include anything below.

## Done on `soccer-real-movement` (not released)
- [x] A career lost from the header (G). -> true, and in all seven games: one tap on "start over" laid its question over the other icons, so the next tap anywhere there erased the career. Now a question of its own, and the title screen offers the career back. `test/header-drop.js`: 44 checks pass, round 177 fails 22 of 32
- [x] Pro football's hub and its archive disagree by up to 24 points (G). -> true in the archive only: right on the day (0 of 66 watched games off), but a past season worked the chance out again from today's roster, up to 31 points off. Kept with the game now. Seasons archived before this show no starting figure
- [x] Soccer 13% live, 26% on the chart (G). -> the chart counted a draw as half a win and did not say so. It says the chance to win now
- [x] Decision cards need a half-second hold in both colleges (G). -> clicks were not lost here (0 of 9) but waited up to 2.6 s behind pictures queued on the processor. Slowest now 0.27 s in college football, 0.51 s in college basketball (no graphics chip, this Mac)
- [x] "3D can't run in this browser" with no way back (G). -> it offers another try and says closing other 3D tabs can free it. A match does not yet give its 3D slot back when you leave
- [x] A baseball bigger than the pitcher's head (I). -> true: the ball was sized for the last picture's camera, wrong for one picture at every cut. Same line, so the puck and the soccer ball too
- [x] Skaters inside their own goalie (I). -> true in 12 of 5,029 pictures of one game, as near as 14 cm; 0 of 4,944 now, never under 1.4 m. No skater was measured inside the net itself
- [x] Mark the puck and the ball by default (I; all three lost sight of it). -> on in hockey and soccer until turned off
- [x] The dribbled ball sits to one side of the man (G). -> true: off to his side in 56% of dribbling pictures, 30% now (what is left is mostly skill moves)
- [x] Compact block, ball-side shift, cover, a keeper who sweeps, instructions that move the block (M). -> soccer moves from real tracking now: 16 measures inside the range of 20 real matches, round 177 fails 13 of the 16. Marking and moving as one are better, not yet real

## Built, waiting for engine 60 (Ian's decision)
- [ ] Pro basketball pace and fouls (M). -> 91.2 shots and 21.7 fouls a side now; NBA 89.1 and 19.9; engine 60 tuned to about 88 and 19.8
- [ ] Hockey ice time from the game, the best starter on Opening Day (M). -> built in round 176
- [ ] "Under fire" and "the press smell a crisis" after one game (I). -> true: a poor assistant was under fire whatever the record. Five games first
- [ ] Both M and G ask for engine 60 to be on next round

## Next, in this order
- [ ] 1. Stops that do not matter (I). -> true: 5 of 20 pro football calls and 3 of 18 college ones came out too close to call over four games each; hockey 0 of 11. The assistant already takes some of these; the filter lets too many through. Needs engine 60
- [ ] 2. The football trench: a horseshoe pocket, pads that meet and do not pass through, a tackle that is not one knot, a huddle with room in it (G, I, M)
- [ ] 3. The offseason as three meetings, not one long page (I): the man you might lose, the one you might sign, the one your assistant disagrees about; soccer's plan re-signs starters first; the portal plan is not all long shots. Not yet measured
- [ ] 4. Real movement in both basketball games (M, G, I: the lane crowds, the gait glides). Licensed data found: SkillCorner basketball, 10 games, MIT
- [ ] 5. Walk-outs that name the man, his position and one line of his history (I)
- [ ] 6. Cameras: quarterback in frame until the throw, ball and defenders in frame as it comes up the floor (I, both seen just after his capture skipped, so check at normal speed); kicks framed on the sky, the High camera's green wedge (G)
- [ ] 7. Names still plain text: signing day, the portal, farewell cards, hockey bench, soccer squad list (G)
- [ ] 8. Hockey: snow spray, net ripple, a longer trail (G). Basketball: arms and gait, ball shadow, a blue flash leaving Replay (G). Baseball: dugouts, a ball you can follow (I, G)
- [ ] 9. Small: courtside plush toys too big, "Middle of the 1st" beside "Bot 1st", a recap that says the interceptions twice, hockey's overtime result card in one sentence (I); camera label a beat late, intro NEXT on card three (G)
- [ ] 10. Tight end and guards as positions, the EFL Trophy (M)
- [ ] Bigger swings (I): replay the moment that proved the call; five players with a memory; deadline day one phone call at a time

## Checked and not a fault, or not reproduced
- The page tells you the goal before the picture does (M, his first item). -> 0.3 to 0.5 s, about one picture, in Key moments at 2 to 3 pictures a second; none with a graphics chip. True but small. Football's stats line comes about 1 s before the next down shows
- Leeds 3-0 on the hub, 1-0 in the archive (G). -> 0 of 139 scores differ across four club seasons. Arsenal met Leeds three times in one of them, so most likely another meeting
- Clicks lost on the hub (G). -> not reproduced; nothing is drawn there

## Still wanted
A person on a real phone.
