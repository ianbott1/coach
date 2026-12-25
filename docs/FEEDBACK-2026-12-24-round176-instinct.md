# Round 176: Instinct's report (24 December 2026)

One coached game per sport plus short software-rendered 3D checks. Scores held at 23 December's: college football 7.4,
pro football 7.6, college basketball 8.3, pro basketball 7.9, hockey 8.5, soccer 8.4, baseball 8.5. No hardware, phone
or sound verdict.

## To measure and fix first
- [x] I1 One game state: the picture's score and clock, the page's score and clock, and the feed never disagree. -> one clock and score in every view; `pair.js`: 0 lasting disagreements, one of 3.3 s on the clock in college football Key moments
- [x] I2 College football: the touchdown banner was up while the picture's own score read 0-3 (Q1 11:53). Not timed. -> same fix (`banner-score.js`)
- [x] I3 Basketball (both) and hockey: no clock on the picture's strip in the frames sampled. -> the strip carries the clock in both basketballs and hockey
- [x] I4 Baseball: the picture named one batter, a page read just before named another. Needs one paired capture. -> not captured as a pair; the TV cards now name batter and pitcher from the at-bat being drawn
- [x] I5 Baseball: the strip said "runners on" without saying where. -> bases drawn on the strip
- [x] I6 Re-check: Boston v Detroit, page at 37-21 while the picture was at 0-0 across a quarter (not verified by them). -> covered by I1

## Reading the picture
- [x] I7 Hockey: the puck is hard to follow in traffic and two name labels nearly touch. -> dark streak, mark-the-puck switch, labels kept apart
- [x] I8 Soccer: far men tiny, ball hard to find, team shape not readable from the TV angle. -> coach's view, mark the ball
- [x] I9 Pro football: the kickoff angle cuts off part of the return team and has no landing reference. -> NFL's real kickoff, camera holds the return team
- [x] I10 College basketball: hard to tell who sets the screen and who has his man. -> coach's view names the screen and the switch

## Bigger: one coaching moment a sport that can be seen, called, and replayed
- [x] I11 Football: the free rusher and the outlet seen before the snap, replayed from behind the passer and from high. -> coach's view (describes; you cannot change the call and run it again)
- [x] I12 Basketball: closeout, help, the man left open; change the cover and see the answer to it. -> coach's view
- [x] I13 Hockey: collapse into the slot and see where they shoot from change. -> coach's view; shape follows the setting
- [x] I14 Soccer: an overload that builds over several attacks, then the space that opens when it is doubled. -> coach's view
- [x] I15 Baseball: pitch count, the hitter's take pattern, who is on, who is warm. -> dugout board: 22 of 22 pitch counts equal the engine's

Liked and to keep: scouting reads graded apart from results, "too close" verdicts, the assistant sometimes being right.
