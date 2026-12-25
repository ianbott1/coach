# Round 176: Muse's report (24 December 2026)

Three live games a sport, all in 3D drawn without a graphics chip ("Try 3D anyway"). Soccer 7, the other six 6.5; the coaching
layer 7 to 8, the 3D picture 3 to 5. Hockey and soccer up from 5. Their view and Ian's agree: the biggest gain left is how real
the 3D play looks. What they saw was the slowest path the game has, so that path comes first: until it is smooth, no score from
that machine measures the picture itself.

## First: the slow path, and input
- [x] M1 Without a graphics chip: the picture vanishes or goes black, clicks time out, the match runs on behind a frozen page. -> 7.6 to 10.2 pictures a second (0.4 before); the plain picture also sometimes never started, fixed
- [x] M2 Enter skips periods: answer a call with Enter and the next press skipped to the next call. -> fixed
- [x] M3 "Tap again" on a call feels like a fight when the page is slow. -> slow taps 0 of 4 before, 4 of 4 now
- [x] M4 College basketball went to 2D by itself after a freeze. -> fixed
- [x] M5 Everything stops while a call is up, and while the picture isn't being shown. -> by design: a call waits for you

## The five tests, made checkable
- [x] M6 Freeze any frame: the right number of men, legal places, the ball visible, the man on the ball the man named. -> `freeze.js`
- [x] M7 Mute the text: picture, caption, clock, score and box agree on the same moment (Instinct I1; `tools/measure/pair.js`). -> `pair.js`
- [x] M8 An instruction visibly changes the shape within one possession (park the bus, trap, forecheck). -> forwards' depth without the puck up 37.4 / 37.2 / 33.8 m by setting in hockey, 46.4 / 42.4 / 37.7 in soccer
- [x] M9 Full match easy to find before kickoff, labelled with how long it takes; camera and mode kept through calls and reloads. -> on the next-game card with its length

## Claims about the simulation: measure each before touching it
- [x] M10 Pro basketball about 50.3 fouls a game, pace too high. -> true: 598 games, 44.9 fouls and 188.3 shots; 43.9 and 179.1 on the next engine, current engine unchanged
- [x] M11 Pro football: a 63-rated backup tight end with 6 catches, 150 yards, 2 touchdowns; no depth chart of his own. -> not a fault: a tight end averages 4.60 catches, 46 yards
- [x] M12 Hockey: time on ice a fixed template; an injured man dressed. -> ice time was a template, true: fixed on the next engine; the injured man not fully read
- [x] M13 College basketball: illegal shirt numbers; the bonus not shown. -> shirt numbers not a fault; the bonus is on the picture now
- [x] M14 Baseball: the best starter doesn't start Opening Day. -> true: 7 of 30 clubs opened with their best starter, 30 of 30 on the next engine
- [ ] M15 Guards as a position in both footballs; the EFL Trophy; the soccer calendar. ->  not built
