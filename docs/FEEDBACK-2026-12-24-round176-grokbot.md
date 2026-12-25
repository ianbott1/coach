# Grokbot's report on Round 176 (24 December 2026)

Suite 239.5 of 350 (237.5 last round). Everything was seen with `?3d=soft` (no graphics chip): the plainest picture.
Status: DONE (with its measurement), CHECK (claim not yet measured), BUILD, IAN (his decision).

## First
- G1 About 1 picture a second, dropped clicks, a frozen "Your call" card, hub buttons ignored (all seven). Same fault as Muse's M1.
  DONE on the branch (43382840), measured with software drawing: 7.6 to 10.2 pictures a second (0.4 before), median click 44 to 179 ms.
  CHECK: the hub after a match, and Sim ahead inside its box, in soccer and pro football (the two he could not get past).
- G2 Cameras that lose the play: basketball "Behind the basket", football "Sideline" on punts, baseball "TV". CHECK then fix.
- G3 College basketball: the stage fell to a 70 px strip between plays in a tournament game. CHECK.
- G4 Shadows under feet and the ball or puck at every picture quality. BUILD (a cheap dark spot).
- G5 Wrong game: college basketball, Scores, The week that was, his Game 1 opened Utah v Toledo. CHECK.

## Realism
- G6 Football: a pocket (tackles deeper than the inside three) and each pair winning or losing its own battle; huddle overlap. CHECK (fbLine3 is meant to do the first two).
- G7 Football: kick view blocked by the crowd. CHECK. Holder's hands, sack celebration: see Ian's notes.
- G8 Basketball: rim rattle, net, ball outline and shadow at a distance; stiff arms; college halls that look like college halls. CHECK / BUILD.
- G9 Hockey: puck shadow and streak, snow off a stop, red goal light, net ripple, deeper lean. He says the light and the net are not in the code: the net is (m3Net). CHECK / BUILD.
- G10 Soccer: the ball ahead of the man on a diagonal run (he read the 2D offset; the 3D foot-to-ball is its own). CHECK. The offside line drawn across the pitch. BUILD.
- G11 Baseball: flight time from the pitch's speed and a shape for each pitch; strike zone and pitch card on the TV camera; a tail and a landing shadow on fly balls. CHECK / BUILD.
- G12 Crowd and sideline people on the plain picture. BUILD if the speed allows.
- G13 Scenes before a game, at half time and at timeouts. The first two exist (m3Open, m3Break) in Full match; the timeout is built (97_timeout3d).
- G14 Officials tip back when they stop. BUILD (clamp).

## Pages
- G15 Win chart starts from the home side's chance when you are away. BUILD.
- G16 Names that don't open a player: basketball game stats, last-home-game cards, Signing Day, signing recaps. BUILD.
- G17 Pro basketball on a phone: the bottom bar over rows and the Your Calls card; small chips clipped on the right. CHECK.
- G18 Soccer: simmed cup rows say "Cup", not which cup. BUILD.
- G19 Camera label lags the choice. CHECK.
- G20 Turn on the next engine. IAN.

## Where each one stands (25 December)
Done: G1 to G5, G7, G9 to G11, G13 to G18; the halls, ring, net and clank of G8. G6: the pocket looks right on film; huddle overlap
is part of a wider count: two men of a side within 0.6 m in 9.3% of pro football's pictures (linemen shoulder to shoulder, longest 0.7 s).
G12: the plain picture has its crowd already; at 59 ms (basketball) to 182 ms (football) a picture there is no speed for more.
Open: G8's stiff arms and ball outline at a distance, G19 not measured, G20 is Ian's.
