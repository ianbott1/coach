# Ian's notes on round 182, 27 December 2026

His words, numbered here so that commits and the order below can point at them. Muse's report of the same day (`Coach-3D-Review-2026-12-27-round182.pdf`) is folded in as M1 to M7, and Instinct's (`Coach_Games_round_182_review.pdf`) as I1 to I23.

## The order

**A. Broken or untrue: first.** 36, 82 speed and 81 cuts: DONE (round 183: one match clock, 1, 2 and 4 times; it used to leave play out and run the rest at life speed; `test/match-speed.js`). 12 "undefined". 84 no commentary in soccer. 87 home runs with nothing after them.
80 a penalty from nowhere. 52 the ball after a block. 77 the manager who was not shown. 71 Liverpool and the cups. 49 the last seconds in football. 17 full match before kick-off. 66 low resolution in basketball. 69 a power play with no foul seen.
75 the corner taker facing the stands. 90 the ball bouncing higher. 45 punt cover stopping. 63 changes while the ball is live. 46 the holder's side. 48 the clock after an incompletion (check).
M1 "stop and look round does not stop" and Escape's focus (on a machine with no graphics card: reproduce there). M3 soccer records the wrong call. M2 a panel ahead of the picture. M6 a reload that goes back.
I1 is M2 with a case to reproduce; I2, I4, I17 wording; I3 a corner's defender on the taker, goal frames behind the boards, boards over each other, the hockey net; I6 the punt's line; I7 the camera past the near sideline.

**B. Small and wanted.** 1, 4, 14, 72 wording out. 2, 3 the front page and the trailer. 5 to 11 your coach (ages, nationality, red hair, sunglasses, outfits, colors, hats). 13, 21 names that open. 18, 19, 35 the mascots. 23, 24 scores and tables.
29, 30 the men's 3D photos. 37, 38 football's team page and defensive book. 39, 40 how the referee says offense, the sound of a hit. 60, 88 free-throw percentage, ERA and WHIP. 89 runners on the diamond. 34 the coaches' hands. 85 the pitcher's neck. 91 the crowd's loop.

**C. On the field, by sport.** The crowd: 31, 58, 59, 67, 76, 86. Basketball: 50, 51, 54, 55, 56, 57, 65. Hockey: 68, 70, 33. Football: 41, 42, 47. Soccer: 73, 74, 78, 79, 83. 26 flips.

**D. The big builds, each with its own engine gate.** Injuries in the match, with a report from the touchline (22). Timeouts and the clock (28, 49, 61, 64). The match preview (15). Live ratings (25). Pre-game, half-time and post-game shows (27) with commentary that calls the game (20).
Your own ratings as a manager (32). Swaps with the bench (16). Challenges (44), the sneak and the Hail Mary (43). Heated moments and technicals (62). M4: tight ends, guards and centers as real positions in both footballs; the EFL Trophy; hockey minutes from real shifts.

## Muse, round 182 (scores 6.5 to 7; no graphics card, no phone)

- [x] M1. Stop and look round must halt the match, its clock and the panels together; Escape from anywhere; the way back always on show. DONE: `test/stop-any.js`
- [ ] M2. Nothing on a panel before the picture has shown it; a resume never goes back
- [x] M3. The call recorded, graded and replayed is the call made: soccer can name the wrong one. DONE: 1,180 real presses all right, with and without a reload (`test/call-truth.js`); the way a wrong one got in was a tap made while a slow machine was still drawing the call
- [x] M4, football: tight end, guards and center on every roster, both footballs, engine 60.7, built and off (branch `linemen`, 28 December; `test/fb-line.js`)
- [ ] M4, the rest: EFL Trophy; hockey time on ice from shifts
- [ ] M5. Hold pro basketball's calibration; publish the bands
- [ ] M6. A career's memories survive a reload exactly
- [ ] M7. A picture good enough without a graphics card; full match and 3D easy to find before play; no blank first load


## Instinct, round 182 (fresh 7.0 to 7.8, against round 177 7.2 to 8.0; software drawing, stills only: no motion, sound, phone)

- [x] I1. The page never beats the picture: college football's top card had the field goal's 3 points while the picture said 0-0 and "field goal try" (Boise State at Oregon, Q1). Card, win chance and play list wait for the kick. DONE: the picture was drawn before the page let the score go, so it was a frame behind, seconds on a slow machine; `test/page-behind.js`
- [x] I2. Soccer: a 91st-minute league goal is called an "Extra-time winner"
- [~] I3. Set pieces and grounds: a defender on top of the corner taker (9.15 m); spare goal frames behind soccer's far boards; pro football's boards over each other by the end zone; hockey's net reads as a flat white ladder **the corner taker's 9.15 m and the dugouts that looked like spare goals DONE; football's boards and hockey's net open**
- [x] I4. The farewell screen says "The home crowd stood for him" over "1 man signed. They are on the roster"
- [ ] I5. General managers, summer meetings and the staff room use the same sentences in every sport ("you said no" word for word in three)
- [x] I6. Pro football's punt: one even file, no gunners, no protector **DONE with 45.**
- [ ] I7. Pro football's camera looks past the near sideline into a blank band
- [ ] I8. Name tags land on each other ("IN TACKLE") and on the boards; a dark backing, one gives way
- [x] I9. Stop and look round did nothing in pro basketball and soccer (M1)
- [ ] I10. College football: the kickoff is mostly crowd; the draw has the backfield off the bottom edge
- [x] I11. Touchdown close-up: the scorer is alone; two or three teammates, then the beaten defender **DONE: three or four team-mates already reach him about a second after the still was taken; seen in both footballs.**
- [x] I12. Draft night: the training-focus grid sits over the draft **DONE: folded, 770 pixels to 55, what is chosen on its face.**
- [x] I13. Basketball, both: eight in one clump on the bring-up, the referee walking into them, nine or ten in the lane, nobody in the corners; the tip with ten men on the center circle **DONE: lanes on the way up, referees clear; the half court measured inside real games**
- [~] I14. College basketball: one-and-one, possession arrow, a bench that stands **the one-and-one DONE (60.95, off); possession arrow and standing bench open**
- [~] I15. Hockey: five knotted round the puck; the ice never marks; the puck and the tags small **the ice marks DONE; the puck and tags open**
- [x] I16. Soccer: camera lower and tighter; 12 in and 12 out in the first summer **DONE: the camera, and the summer plan judges a man against his own club (60.95, off)**
- [x] I17. Call of the night: "a 82-70 win"; the replay should show what the call did **DONE: basketball shows the next shot by the side the call was about and says what came of it; a/an fixed earlier.**
- [x] I18. Baseball: the pitcher walks into the camera while the pitch chart is up; "ATLANTA" breaks into specks close up; fielders are dots **DONE: the button trim stops for the lettering and the pitch chart stays on the picture; the close-up is a zoom, no pitcher comes within 7 m of the camera.**
- [x] I19. Season reel: say so when there is nothing to show **DONE: a line at the end of the season when there is nothing to show.**
- [x] I20. The crowd: one still figure repeated (31, 58, 59, 67, 76, 86). DONE: see 31
- [ ] I21. Faces look like one head recolored
- [x] I22. College has no deadline-day drama: a transfer portal night **DONE on `after-184`, both college games: your targets choose one at a time, hats and all; go up, stand by it or walk away. `test/portal-night.js`.**
- [ ] I23. Bigger ideas: rivalry week, signing day live, two-minute drill (28, 49), Selection Sunday, senior night, goal horn, playoff grudges, derby day, final-day table, walk-offs, mound visits; a legacy page across sports; a Sunday wrap; send a clip

## Overall

- [x] 1. In the title page, I wonder if "Season after Season" is necessary"
- [x] 2. I wonder if the pick you game is really necessary given you can choose all the games at the top, but maybe it is and the cards look kind of cool. I just wonder whether the text of like "30 clubs and 162 games" looks like AI and could be removed
- [x] 3. Perhaps between the games at the top and the cards we could embed the game trailer. I think that would be really cool
- [x] 4. The "How to Play" part seems like AI slop. I'd probably get rid of this as unnecessary unless you could make it MUCH better and not seem like AI slop.
- [x] 5. In new career I think you should be able to be in your 20s or 70s+ as well **DONE: 20s to 80s, and age now shows in the face.**
- [x] 6. You should be able to choose your nationality too **DONE: any country, with its flag on your card.**
- [x] 7. I see kind of orange hair but it doesn't really look that red? What about red-heads? **DONE: a truer red, plus ginger, auburn and strawberry blond.**
- [x] 8. Glasses should probably add sunglasses too **DONE: square and round sunglasses.**
- [x] 9. There should be more than just 3 outfits to choose from. Also the polo shirt doesn't really look like a polo right now the color is weird. **DONE: ten outfits; the polo rebuilt (collar, buttons, one color).**
- [x] 10. There should be more color options for what you wear **DONE: eighteen colors and club, for clothes and for the hat.**
- [x] 11. Is cap just yes/no? Don't some coaches wear things like beanies or other things? Feel there could be more customization here **DONE: cap, visor, beanie, bobble hat, bucket hat, flat cap, trilby.**
- [x] 12. In the season preview I see things like "undefined" pancakes, "undefined" sacks allowed. Just take out last season if it's a rookie
- [x] 13. In the parts below this where it's like "How the AFC is pick or "Circle these" and "the Favorites" you should be able to click on all the team names". Same thing with Your Side you should be able to click the players
- [x] 14. Take out "Each one met is worth reputation: the next job, and the board's patience." that's AI slop
- [x] 15. In schedule if I click on a matchup date I'd like to go to a game preview that shows teams head-vs-head team and player stats, chances of winning, match preview etc. DONE 28 December on `after-183`: `95_gamepreview.js`, opened from the date in any schedule and from an unplayed card in Scores; 2,625 checks in seven sports
- [x] 16. Tapping a man to make changes and swap is good, but right now I only see how to swap with other starters. How to swap with suggested bench players? Like if you click on them suggested bench players could come up with their pictures and ratings **DONE on `after-184`: tapping a man brings up the men who could come in, with picture, rating, better or behind, and form. `test/marks.js`, six games; soccer has its own squad screen and the same cards there.**
- [x] 17. How can I change to full game before the first game starts? Right now I have to wait for the game to get started **DONE: what you will watch is written beside the Play button in every game, and Change opens the choices there.**
- [x] 18. Should we update the 2D photos from the Staff Room of the Bears, Pearl and the Capybara to 3D now that we have those? **DONE: the staff room shows the four of them in 3D, photographed out of the match.**
- [x] 19. Pearl and the Bears are still a bit too big, just a bit **DONE on `after-184`: 8% smaller. Not seen on a real screen.**
- [x] 20. (after-182: an analyst answers the caller in play, in all seven; `test/analyst.js`) The commentary is more of a neutral voice rather than a commentators voice. Not sure if there is a fix for that. Also they are basically just giving descriptive commentary of the plays rather than the kind of exciting dynamic commentary actual commentators give. I understand that be possible
- [x] 21. When you see players listed just below the game engine you cannot currently click on them **DONE: every name under the picture, and baseball's batting order, pauses the match and opens his page.**
- [x] 22. (after-182: the man, his status and a reporter; knocks at the breaks and the week's own injury at the end; no backup coming on mid-match yet; `test/hurt.js`) Are in-game injuries a thing? They should be if not - it should show the player and then note their status (e.g. out, doubtful, questionable) - you could then have an injury updating from a female announcer or something in-game like in real life
- [x] 23. In the around the league scores can you show the teams' records in parentheses? If you think this is warranted. Or you might just show their place in the league standings for soccer **DONE: record beside each side; in soccer its place in the table.**
- [x] 24. Build a table as it stands with all the matches could be a good feature if it isn't too noisy or crowd things out too much **DONE: "Table as it stands" opens under the scores, off until you ask for it, moving with the scores on show.**
- [x] 25. It would be cool if you could see player ratings in real time. Like right now when you show players it doesn't show everyone or all the stats and how they are performing **DONE on `after-184`: a mark out of ten beside every man as the match goes, and Show more lists everybody who started. 10 to 44 men a match, none missing.**
- [ ] 26. I haven't seen anyone do a flip yet, either in-game or as a celebration
- [x] 27. (after-182: a desk with a host and an analyst before, at the break and after, and the other scores read out; `test/show.js`) I haven't seen any pre-game, half-time or post-game shows yet. It could be cool to show at half-time highlights from other games if that's not too hard or just have like an announcer comment on how other games are going. Of course the commentator voice would need to be good for this
- [x] 28. Are timeouts built into the game engine now? They should be if not. Teams should also manage the clock using timeouts as they do in real life DONE (engine 60.5, on in Round 183: Ian said yes and it passed its checks): timeouts were in both footballs, basketball and hockey; at engine 60.5 football's last minutes of each half and basketball's last two are played on a real clock with them
- [x] 29. When it says "___ wants a mentor" you can't even see the player's photo right now **DONE: both men are pictured on the card.**
- [x] 30. In "most to gain from him" under the coaches it shows 2D photos of the players still rather than 3D players **DONE: the photo gave up if the 3D side was not ready in the first moment; it waits now.**
- [x] 31. The crowd doesn't look very real in all the games - in particular i notice it in hockey where they don't look like real people just like stick drawings almost. DONE: he was right about the sticks: on a busy or slower machine the stands fell back to drawn shapes. Photographed people stay on now at every quality (sixteen of them, eight poses, their own clothes, phones, drinks and scarves); 24 and 28 ms a frame against 23 and 29 before
- [~] 32. as a manager you should get your own attribute scores that are based on your performance and reputation (e.g. with players, with coaching staff, with management, with press) - similar to how football manager handles this and it should be able to increase or decrease over time **BUILT on `after-184`, engine 60.95, OFF until you say yes: six scores, and where you stand with players, staff, the people above, press and fans, moved by results and by press conferences. `test/press.js`, all seven.**
- [~] 33. Do goalie's currently come out of net or off the line as they sometimes do in hockey and soccer? That should be built in at appropriate times if not **DONE for the line: he comes out to a shooter (1.55 m) and far out when play is away; before he stood half a metre off at every distance. Soccer keepers already came 20 m out. Not yet: a hockey goalie behind his net to stop a dumped puck.**
- [x] 34. It looks weird when a manager has their hands in the exact same position as their coaches **DONE: your coach never holds his arms as the coaches beside him do, and has a hand-to-chin stance of his own.**
- [x] 35. You should be able to remove Pearl, the Bears, Capybara if you would like (i like them but I imagine some players will want to just take them out) **DONE: Help has "Pearl, the Bears and the Capybara: Keep them / Take them out".**
- [x] 36. I don't think speed change is working in sports right now. I switched to very fast in several sports and it didn't seem to change the speed of the 3D footage

## Football

- [x] 37. Team page is too crowded with both offensive and defense, you should be able to toggle between them instead **DONE: Offense and Defense buttons; each side has the whole pitch, its own bench and its own book.**
- [x] 38. In the defensive book I don't see any visuals which would be helpful to see like for the offense **DONE: the fronts your book leans on are drawn, man to man or zone, and run when tapped.**
- [x] 39. In penalties the referees pronounce "offense" wrong - the pronounce it like the offended version rather than the attaching version **DONE: "Offense" re-recorded, 0.68 s with the stress on the first syllable.**
- [x] 40. add a sound effect for when someone is sacked or makes a big hit **DONE: pads, the crack of the helmets and the ground on sacks and big hits.**
- [ ] 41. Add hurdles to the game
- [ ] 42. Running backs still sometimes look like they are walking up to the line of scrimmage with the ball
- [x] 43. Do we have QB sneak as a play right now? How about hail mary? Those should be added for the relevant times if not DONE (engine 60.5, on in Round 183: Ian said yes and it passed its checks): the sneak was there; the Hail Mary is new and drawn as one (`test/fb-finish.js`)
- [~] 44. We should add coaches challenges for things like turnovers and coaches that may or may not be in bounds and then you can watch the replay to see. FIRST PART BUILT 28 December, engine 60.8, off (needs the linemen, 60.7): a loose ball ruled down, and in college a fumble called; the card, two slow looks, the referee's answer. Left: the catch at the sideline. **SECOND PART BUILT 29 December, engine 60.9, off: the catch at the sideline.**
- [x] 45. With punts it looked like the players on the kicking team just kind of stopped before reaching the returner and waiting for them to catch it, that would not happen in real life **DONE: the gunners slowed to a walk six metres off (13 of 34 under 2 m/s at the catch); now every cover man runs through it (none of 36). The line is seven, a protector and two gunners with a man on each.**
- [x] 46. I believe for a right footed kicker i saw the person holding the kick standing from the wrong side, it should look logical where they are lining up and kicking from **DONE: right one way, wrong the other. The holder is on the kicker's right and the kicker comes from the left on every kick.**
- [x] 47. I haven't seen the ball batted down yet, is that in the game?
  - It was not: a defender breaks up three incompletions in ten downfield, but nothing was ever stopped at the line. Now about two throws in a hundred are (`after-183`): a lineman jumps on his block and the ball comes down short of the line.
- [x] 48. Is the clock accounting for whether it was an incomplete pass (where the clock stops) vs a run or complete pass in bounds (where the clock keeps running) it should follow the same guidelines as regular football **DONE: it was not; a drive's seconds were shared out evenly. An incompletion, a flag and the end of a drive now stop it, a run or a catch lets it go on. OPEN, for the clock build: each drive still gets the same slice of a quarter however many plays it has.**
- [x] 49. Teams should manage the clock like in real life. For example, right now a team is down one point with 30 seconds to play in field goal range. Instead of just running the ball and then calling a timeout with 1 second left as a team would do in real life, they ended up passing the ball, which is unrealistic - in real life the team would run the ball and the defense would call time outs if they have them to try and leave time on the clock. Even worse, on the last play of the game, they threw the ball rather than going for a field goal which is definitely what would happen in real life DONE (engine 60.5, on in Round 183: Ian said yes and it passed its checks): the leading side runs, the defense spends its timeouts, and the field goal is the last play (`test/fb-finish.js`)

## Basketball

- [x] 50. Do we have bounce passes added to the game? We should if not. **DONE: 46% of passes into the last 4.4 m and 22% elsewhere now go off the floor.**
- [x] 51. Do we have players tipping the offensive rebound into the net built in or catching it and quickly finishing it? We should if not **DONE: tip-ins and quick putbacks: 6.0 own-board tries and 4.4 made a pro game (real 7.2 and 5.3 within a second; before 1.0 and 0.5).**
- [x] 52. After a block the ball just kind of glitched and then randomly the team inbounded instead of being recovered from in the court **DONE: a ball nobody rebounds goes out over the sideline and is thrown in from there; it was drawn as a clean catch, then a throw-in. The caption says out of play.**
- [x] 53. Watching the full game I don't think I am seeing all the fouls that happen and subsequent inbound passes? I've only seen one foul in the whole first quarter so far **DONE: every shooting foul and offensive foul stops and shows the contact, the whistle and who; `test/bb-fouls.js` counts them all called. Common fouls in Fast mode still pass quickly.**
- [x] 54. You never really see players fall onto the ground right now, but in real life it happens quite often, especially after fouls. Sometimes players even slide into the stands **DONE: men go down on shooting fouls (46% near the rim), charges (82% of defenders) and some and-ones. Sliding into the stands is not built.**
- [x] 55. I haven't really seen an finger rolls where someone kind of takes it to the net for an easy layup - is that built in? **DONE: finger rolls and floaters, 5 to 10 a half for both sides (real about 11), by the man's finish and handle.**
- [x] 56. I haven't really seen "and-ones" come up - the foul and the shot - these are big moments and there should be a lot of cheering if they do and the player celebrates hard **DONE: the basket and the foul has its own scene, celebration and cheer, and the extra free throw is taken as its own shot.**
- [x] 57. OVerall I think we could add a few more player celebrations on big shots. **DONE: nine or so solo celebrations a half on big threes, dunks and blocks, with new moves.**
- [x] 58. Same with blocks and steals there should be big cheers. DONE: blocks and steals (`src/core/97_crowd.js`, `test/crowd.js`)
- [x] 59. If a dunk or an alley oop goes in the crowd should get hype, if it misses the crowd should make noise like "oooooh". DONE: a dunk or a lob thrown down, and the "ooh" when it misses; real recordings (CC0)
- [x] 60. On free-throws, i want to be able to see someone's free throw percentage once they get to the line **DONE: his percentage beside him while he is at the line, this season, last season or career, from the first game on.**
- [x] 61. Teams should manage the clock and use more of the shot clock when they are winning big or start to go fast if they are down a lot DONE (engine 60.5, on in Round 183: Ian said yes and it passed its checks): trips lengthen with a lead and shorten when behind, by the figures of 4,920 real games
- [x] 62. Heated moments should occasionally arise during games, usually players jawing at each other, on occasion benches clear like in the NBA and in those cases technical fouls can be issued **DONE: words between two men after hard fouls, double technicals, and now and then the benches come on. Drawing only: no result moves.**
- [x] 63. Players sometimes do swaps and substitutions when the ball is in bounds in real life that's not possible **DONE: about 14 changes a game came with the ball live or straight after a basket. They now come at a whistle: 0 left in 4 pro games, 3 in 4 college games.**
- [x] 64. I don't see timeouts built into the game engine at the moment DONE (engine 60.5, on in Round 183: Ian said yes and it passed its checks): see 28; late ones are taken by the side that needs them (`test/bb-finish.js`, `test/bb-late-score.js`)
- [x] 65. Are all free throws just going straight in at the moment? Some should hit the rim and bounce in **DONE: some free throws bounce up off the ring and in (4 to 20% held by `test/bb-moments.js`).**
- [x] 66. The game seems kind of low resolution right now hard to see the players faces not sure why **DONE: the picture dropped to a softer setting when the machine was busy and stopped coming back after four tries; it now keeps coming back.**

## Hockey

- [x] 67. The crowd should cheer more when there's a goal especially if the home team. Maybe there is some groaning if away team scores. DONE: measured, a goal used to be over in a second and lifted a loud ground by 3 dB; now about 11 dB over it for three seconds, a groan when the visitors score, and their own corner cheers
- [x] 68. Is the slapshot built into the games yet? It should be if not **DONE: it was not. Wind-up, hip turn, 38 m/s and a louder crack, 2 to 5 a match (a real game has more).**
- [x] 69. Sometimes it says "___ go to the power play but I'm not sure I actually saw the foul on the engine **DONE: there was no foul to see, the man sent off was 9 to 17 metres from the puck. He now goes to the man with it and hooks, trips or hits him, he goes down, and then the whistle.**
- [x] 70. Does anyone skate around the back of the net and try to wrap a goal in the other side right now? Because that is something people try to do in in hockey **DONE: nobody did. One or two a match now.**

## Soccer

- [x] 71. Playing as Liverpool it say "You are not in it this season" for the Carabao cup. I thought every team was in it eventually? Also Liverpool should be in the champions league but I don't see that draw anywhere or as an option to choose. I guess i do now see champions league under standings but it's not under scores and that's showing me the groups or schedule needs to be improved
- [x] 72. "You are not in it this season. Every professional club is in it: the lower divisions start, the rest of the top flight enters in the second round and the clubs in Europe in the third. Level after ninety, extra time and penalties. Two-legged semi-finals, final at Wembley." - a lot of noise and AI slop that could be removed
- [x] 73. In game engine, players are still sometimes just standing still with the ball for a bit too long I think **DONE, soccer: 17 to 19% of the time before, 8 to 10% now; the longest wait 3.4 s before, 1.6 now.**
- [x] 74. Are own goals part of the game yet? They should be if not (they were not: now 3.5 goals in a hundred, one match in 10.6, over 3,388 matches; `test/sc-own.js`)
- [~] 75. I'm watching a player line up in a totally weird position for a corner with his back to everyone and facing the fans rather than facing the pitch. That should be fixed. There are also times where someone dribbling or standing still with a ball just waits with their back turned in wrong direction which looks weird **DONE for corners, free kicks and goal kicks: the taker stands behind the ball facing the pitch (one waiting corner faced the stands for 15 s). OPEN: a man on the ball in open play with his back turned.**
- [x] 76. Crowd should make noise when there is a foul particularly against a home player like "ooh" or whatever is appropriate. Crowd should cheer or boo more at appropriate times. DONE: "ooh" when a home man is fouled, a boo at a card, a penalty or a flag against them; seven sports, 32 kinds of moment
- [x] 77. It flashed to "Ian, manager" but did not actually show me **DONE: at Very fast the manager's shot lasted two thirds of a second; it is left out at that speed, and nobody stands in front of him at the others.**
- [x] 78. You should see managers reactions to things at times, like if they are heated or yelling at the refs for example
  - Done, `after-183`: nine reactions in five sports, 3 to 6 in 12 to 15 minutes of match. In 12 of the 12 that could be checked against what the match showed, it was the right manager.
- [~] 79. There are times where goals are scored and it looks like players are in an offside position **DONE for play: forwards hold the line until the ball is played (two metres or more offside in 0.7% of pictures, 8.2% before; passes to an offside man 0 of 433, 8 of 463 before). The four goals I could check were onside both ways, so say if you see one again.**
- [x] 80. I just watched a penalty appear out of nowhere, no one was near the ball **DONE: the foul, the referee pointing, the ball put on the spot, a close-up, the run-up.**
- [x] 81. Sometimes the scene randomly cuts rather than playing continuously. This happens quite often and needs to be fixed
- [x] 82. I switched to very fast but it doesn't seem like the pace changed to me
- [x] 83. In the one game i watched teams hit the post four times. Is the ball hitting the post too much? **DONE: yes, 3.4 times a match; 0.8 now, about the real rate. Clearances off the line 3.0 to 0.5.**
- [x] 84. I don't think i'm hearing any commentary for soccer? (DONE: he went silent at Fast and Very fast in every sport; in 3D he now calls the shots, saves, scores and cards)

## Baseball

- [x] 85. I feel like the right handed pitcher's neck still looks weird in their motion and they seem to be stepping slightly to the right rather than straight forward is that normal? **DONE: the step was straight to three degrees, but he stood 47 cm off centre, off the end of the rubber, and one delivery tipped 17 degrees the wrong way with the neck bent to match; both put right.**
- [x] 86. Crowd should make some noise after a walk even if more muted. DONE: hands for a walk, a small groan at the visitors' one
- [x] 87. I hit several home runs but it seemed to skip the celebration and showing the players rounding the bases with the crowd cheering. Was very anti-climactic. I suppose i am the away team but there should still be some acknowledgement **DONE: round first, a cut, home from third to the men at the plate, both sides, at every speed and in the highlights. At Fast and Very fast later half innings were being cut to half a second (this branch only, never released); fixed, and match-speed now watches later stretches.**
- [x] 88. In the pitchers season stats that are showing in game showing ERA (and possibly WHIP) are more important than innings pitched **DONE: ERA first, then record and strikeouts.**
- [x] 89. It's hard to know the position of runners who are not in view on the bases and therefore whether they are going to make a single, double, triple or be waved in etc. Perhaps there's some way of showing that on the diamond even while showing the fielders? I think other games have this **DONE: a small diamond in the corner with every runner, the ball and the fielders.**
- [x] 90. Sometimes the balls seems to bounce higher over time after a hit rather than bouncing lower in accordance with physics **DONE: each part of a ball's way started its bounce again at full height, so off the wall it hopped as high as when it landed (5 of 70 balls). One bounce after another, each half the last.**
- [x] 91. The crowd noise after a while becomes very repetitive with a weird horn and voice sound effect in the background. I'd change this **DONE: the horn was in a 4 second loop of the roar and a voice came round every 11 seconds; those moments are cut and the rest is dealt out in a bed that does not repeat for 46 seconds.**

## Sent while building, 27 December

- [x] "I don't really get the weird dots on the outfits either can we remove those" **DONE: the round badge is off every jacket, and the polo's buttons are its own color.**
- [x] "Can you make the capybara look more cute and like the capybara in these photos. The apprehensiveness comes more from the hands and not the expression" **DONE: rebuilt from the photographs: cream fur, flat dark nose with the stitched line, amber eyes, no eyebrows, clipboard or shirt; the paws rub together and go up to his mouth when it is close.**

## Sent while building, 28 December

- [x] "We should probably add bands to college basketball and college football by the way" (read as: a pep band in the stands at the basketball, a marching band at the football, seen and heard)
  - Done, `after-183`: a marching band in the stand at the football and on the field at half-time, spelling the school's name; a pep band at the basketball. Fifteen tunes written for the games.

## Seen while filming the trailer, 28 December (to fix in the games)
- [ ] Hockey: a man joining a goal celebration goes from a crouch to upright with his arm up in one frame.
- [ ] Football: a lineman changes stance in one frame about 0.2 s after a pass is batted down.
- [x] (29 December, `after-184`) Soccer: the celebration camera jolts sideways as the team-mates arrive.
- [ ] College basketball: the shooter camera whips round at the release and a head fills the picture.

## Ian on the trailer's second cut, 28 December ("mostly good", ten flaws)
- [x] Baseball: the ball seemed to go right off the bat, then went left. Filmed from the third-base side: left in both.
- [x] Baseball: celebrating between third and home was unclear. He starts before first base, and that is what is filmed.
- [x] Baseball: he ran into a coach. The coach stands clear and gives him his hand.
- [x] Pro football: 26 alone in the end zone. His team-mates get to him (and the game now remembers who scored).
- [x] College basketball: the shot could not be seen going off. A fault in the game: see ARCHITECTURE.md.
- [x] The band: an abrupt cut, the music broken off. The band is behind the touchdown, in the game too, and the music runs through.
- [x] Pro football: bat-down to touchdown disjointed. The bat-down is out; it is one play.
- [x] Basketball: no celebration to see. Longer in the game, and filmed.
- [x] (his note while it was being made) Pro football: Green Bay is GB on the stadium's scoreboard, not GRE. Fixed for every club in all seven games.
- [x] College football: he only ran straight. A man dives and misses, he cuts past another, in the games too.

## Ian on the third and fourth cuts, 28 December
- [x] Basketball: a more usual name for the new player, and 24 rather than 19.
- [x] Hockey: the side that conceded looks dejected, the goalie too. In the game.
- [x] Football: the missed tackle dived in front of the runner. He comes from the side, gets hands on the leg, and it is broken. In the game.
- [x] Baseball: the swing stuttered at contact. One motion through the ball, in the game; filmed from the open side.
