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

## Done, in round 178
- [x] A career lost from the header (G). -> true, and in all seven games: one tap on "start over" laid its question over the other icons, so the next tap anywhere there erased the career. Now a question of its own, and the title screen offers the career back. `test/header-drop.js`: 44 checks pass, round 177 fails 22 of 32
- [x] Pro football's hub and its archive disagree by up to 24 points (G). -> true in the archive only: right on the day (0 of 66 watched games off), but a past season worked the chance out again from today's roster, up to 31 points off. Kept with the game now. Seasons archived before this show no starting figure
- [x] Soccer 13% live, 26% on the chart (G). -> the chart counted a draw as half a win and did not say so. It says the chance to win now
- [x] Decision cards need a half-second hold in both colleges (G). -> clicks were not lost here (0 of 9) but waited up to 2.6 s behind pictures queued on the processor. Slowest now 0.27 s in college football, 0.51 s in college basketball (no graphics chip, this Mac)
- [x] "3D can't run in this browser" with no way back (G). -> it offers another try and says closing other 3D tabs can free it. A match does not yet give its 3D slot back when you leave
- [x] A baseball bigger than the pitcher's head (I). -> true: the ball was sized for the last picture's camera, wrong for one picture at every cut. Same line, so the puck and the soccer ball too. Seen gone on film, same game and same cut
- [x] Skaters inside their own goalie (I). -> true in 12 of 5,029 pictures of one game, as near as 14 cm; 0 of 4,944 now, never under 1.4 m. No skater was measured inside the net itself
- [x] Mark the puck and the ball by default (I; all three lost sight of it). -> on in hockey and soccer until turned off
- [x] The dribbled ball sits to one side of the man (G). -> true: off to his side in 56% of dribbling pictures, 30% now (what is left is mostly skill moves)
- [x] Compact block, ball-side shift, cover, a keeper who sweeps, instructions that move the block (M). -> soccer moves from real tracking now: 16 measures inside the range of 20 real matches, round 177 fails 13 of the 16. Marking and moving as one are better, not yet real

- [x] Found on the way: the page stood still at the final whistle while your calls were graded, 6.2 to 6.5 s after a soccer match in 3D. -> graded in slices under the closing scenes: 0.2 s, and the scenes run as smoothly as before
      (worst picture 50 to 67 ms, round 177 50). What is saved is byte for byte round 177's in all seven (4 games each). In 2D nothing covers the wait: up to 5 s in soccer, 2.6 in baseball, 1.6 in both basketballs and
      college football, with a line saying why and a page that answers; a tap finishes it at once
- [ ] College football still stands still for about 0.9 s after a game: that is the rest of the country's week being played, not the grading

## Built, on in round 181 (engine 60, Ian's yes of 26 December)
- [x] Pro basketball pace and fouls (M). -> 91.2 shots and 21.7 fouls a side now; NBA 89.1 and 19.9; engine 60 tuned to about 88 and 19.8
- [x] Hockey ice time from the game, the best starter on Opening Day (M). -> built in round 176
- [x] "Under fire" and "the press smell a crisis" after one game (I). -> true: a poor assistant was under fire whatever the record. Five games first
- [x] Stops that do not matter (I). -> true: 5 of 20 pro football calls and 3 of 18 college ones were too close to call. Fourth downs are weighed like the other calls now, and a call has to prove itself twice before it stops
      the game. Four clubs, six games each: 26 of 112 level calls on engine 59, 9 of 93 on the next. The level calls were counted in football only. The second look costs time at the call: longest 0.9 s in
      soccer (0.3 now), 0.4 s in baseball and pro basketball, 0.3 s in college basketball, under 0.1 s in football and hockey. Soccer's wants doing in slices before engine 60 goes on
- [x] Both M and G ask for engine 60 to be on next round

## Next, in this order
- [x] 1. The football trench: a horseshoe pocket, pads that meet and do not pass through, a tackle that is not one knot, a huddle with room in it (G, I, M) -> round 182; tackles meet their man at 3.6 yards (was 1.9), huddle 1.28 m apart (was 0.94), nobody runs through the umpire
- [x] 2. The offseason as three meetings, not one long page (I): the man you might lose, the one you might sign, the one your assistant disagrees about. -> round 181; three or four come up in all seven games (`career-crosses.js`, `summer-meetings-phone.js`)
- [x] 2b. Soccer's plan re-signs starters first; the portal plan is not all long shots (I) -> true, both: built on engine 61, which is off until Ian says (figures in ARCHITECTURE, round 183)
- [x] 3. Real movement in both basketball games (M, G, I: the lane crowds, the gait glides). Licensed data found: SkillCorner basketball, 10 games, MIT -> round 179: every trip follows one of 600 real possessions, defenders included (`src/basketball/71_real.js`, `test/bb-real.js`); this line had not been ticked
- [x] 4. Walk-outs that name the man, his position and one line of his history (I) -> round 181, "the man to watch": number, name, position and one true line from his own record (`97_walkout3d.js`, `test/walkout.js`)
- [ ] 5. Cameras: quarterback in frame until the throw, ball and defenders in frame as it comes up the floor (I, both seen just after his capture skipped, so check at normal speed); kicks framed on the sky, the High camera's green wedge (G). -> round 182, measured in all seven (`tools/measure/m3-frame.py`): the passer and the ball are in frame at normal speed; baseball's flies were not and are now. Kickoffs and punts measured: no sky in them. The High camera looked at in four sports, no wedge found. Still to look at: field goals, the free-throw camera's ball, hockey's hanging scoreboard in the High camera
- [x] 6. Names still plain text: signing day, the portal, farewell cards, hockey bench, soccer squad list (G) -> round 183, `test/names-open.js`
- [ ] 7. (round 183: all of it but basketball's arms and gait and baseball's followable ball) Hockey: snow spray, net ripple, a longer trail (G). Basketball: arms and gait, ball shadow, a blue flash leaving Replay (G). Baseball: dugouts (I; on film two close-ups of the dugout in the first innings opened on nobody), a ball you can follow (G) -> round 182
- [x] 8. (round 183; the intro and the label were already right) Small: courtside plush toys too big, "Middle of the 1st" beside "Bot 1st", a recap that says the interceptions twice, hockey's overtime call, on the result card, in one sentence (I: "Open it up: 67. Yours: 59. Assistant: 62."); camera label a beat late, intro NEXT on card three (G)
- [ ] 9. Tight end and guards as positions, the EFL Trophy (M)
- [x] Bigger swings (I): replay the moment that proved the call; five players with a memory; deadline day one phone call at a time

## Checked and not a fault, or not reproduced
- The page tells you the goal before the picture does (M, his first item). -> 0.3 to 0.5 s, about one picture, in Key moments at 2 to 3 pictures a second; none with a graphics chip. True but small. Football's stats line comes about 1 s before the next down shows
- Leeds 3-0 on the hub, 1-0 in the archive (G). -> 0 of 139 scores differ across four club seasons. Arsenal met Leeds three times in one of them, so most likely another meeting
- Clicks lost on the hub (G). -> not reproduced; nothing is drawn there

## Still wanted
A person on a real phone.
