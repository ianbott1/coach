# Real movement data, sport by sport (searched 25 December 2026)

What was found on GitHub, Hugging Face, Kaggle, Zenodo, Figshare and the open web, whether it may go in a public game, and what it is used for. "Not found" means not found in that search.

| Sport | Data | Licence | Use |
|---|---|---|---|
| Soccer | SkillCorner opendata, 20 A-League matches | MIT, credit | In the game since round 178 (`src/soccer/71_realdata.js`) |
| Soccer | SkillCorner opendata-bodypose, 29 joints a man, two matches | MIT, credit | In the games: how a man stands to the ball, holds his head and spaces his stride (`src/core/97_body3d.js`, below) |
| Basketball | SkillCorner opendata-basketball, ten Spanish league games, ten men and the ball at 25 pictures a second, about 2,000 possessions marked up | MIT, credit | In both basketball games (`src/basketball/71_realdata.js`) |
| Basketball, soccer, handball | TeamTrack, university games filmed from above, every player boxed | MIT, as its author states it | A second source if one is needed |
| Hockey | HockeyAI and HockeyRink (Simula), about 2,000 single pictures of Swedish league games with every skater boxed, and 661 with the rink's marks | MIT | Where men stand in the attacking end (`tools/hockey/rink_map.py`, `test/hk-real.js`). Single pictures, so no movement. A wider rink than the NHL's |
| Hockey | DeepHockeyVision (Marc Stogaitis, DeepHockey.com; huggingface.co/datasets/marcsto/deephockeyvision-games), 77 NHL games, mostly Montreal's, every skater and the puck ten times a second, made from TV broadcasts | CC BY 4.0: credit him, link the licence, say it was changed. Code Apache 2.0 | In the game since 1 January 2027, from 14 games, no names kept (`src/hockey/71_realdata.js`; `tools/hockey/real_load.py`, `bake_real.py`). About one moment in eleven in the attacking end has all ten skaters in view |
| Hockey | Big Data Cup 2021, 2024, 2025, 2026 (Stathletes) | None stated | Not without their permission |
| Hockey | Big Data Cup 2027 | CC BY-NC-SA | Not in a game that may earn money |
| Hockey | The league's own goal replays | Its terms: private, non-commercial, no derivative works | Not used, not fetched |
| Football | NFL Big Data Bowl | Non-commercial, no redistribution | Not used. Published speeds and distances as targets |
| Baseball | SMT Data Challenge | Entrants only | Not used. Published Statcast averages as targets |
| Any | CMU motion capture | Free for all uses | Already in the games: how a body moves |
| Basketball | Booca All Sports (booca.org), moves made by hand and with AI, on a skeleton | CC BY 4.0: credit where players see it, and say it was changed | Six moves in both basketball games (`src/basketball/97_moves3d_bb.js`). Take it from their own repository only: the copies retouched by war-zone.gr have no licence |
| Any | OpenBiomechanics, MLSE SPL-Open-Data, SportsMOT, MultiSports, Bandai-Namco motion | Non-commercial | Not used |
| Basketball | NBA 2015-16 tracking logs copied round the web | None | Not used |

SkillCorner ask for credit. The notice and the credit are in the data files themselves.

## How basketball's was made

`tools/basketball/load.py`, `trips.py`, `bake_real.py`, in that order (the source's commit is in the first). 600 possessions, no names, places within about a centimetre as stored.
`tools/measure/bb-track-dump.js` and `bb-real.py` put our games and the ten real ones through the same measures; `test/bb-real.js` keeps them there.

## Football's published targets (read 25 December 2026 from nextgenstats.nfl.com: passing, rushing, receiving 2025 regular season, and the glossary's definitions)

Whole-season averages of players with enough plays; the range is the lowest and highest such player, so one game's average should fall inside it. Facts only; no table is copied into the game.

| Measure | About the middle | Lowest to highest |
|---|---|---|
| Snap to throw, s (sacks left out) | 2.83 | 2.56 to 3.23 |
| Air yards, every throw | 7.9 | 5.4 to 10.2 |
| Air yards, completions | 5.8 | 3.4 to 7.6 |
| Throws with a defender within a yard as it arrives, % | 15 | 11 to 20 |
| Snap to the line of scrimmage, runs, s | 2.79 | 2.50 to 3.19 |
| Yards run for each yard gained, runs | 3.75 | 3.2 to 4.85 |
| Cushion at the snap, targeted WR or TE, yards | 6.0 | 4.5 to 7.8 |
| Separation as it arrives, targeted WR or TE, yards | 3.0 | 1.9 to 4.6 |
| Yards after the catch, WR or TE | 4.7 | 1.3 to 8.1 |

Room falls with depth: over 80 rows of the receiving table (typed in from the page), separation = 4.25 - 0.127 x air yards, 0.45 left over. The drawing uses that slope, the two men's ratings and a spread of its own.

Sacks: the twenty quickest of 2025 took 2.09 to 2.64 s (nextgenstats.nfl.com, fastest sacks), and the passer with the second shortest average in 2026 went down after 4.12 s (ESPN, Thanksgiving preview 2026). No league average
was found, so the drawing's 3.4 to 5.4 s, middle 4.4, is our own reading of those two. College has no published tracking and is held to the pro numbers.

Pass rushers cross the line 0.57 to 0.75 s after the snap for the quickest (ESPN, from the same tracking); an average ball carrier's top speed on a play is about 13 mph, 5.9 m/s (team averages 12.85 to 13.36 mph, Philadelphia Inquirer, March 2020).

**How fast each position runs (read 26 December 2026).** Sanchez et al., "Positional Movement Demands during NFL Football Games: A 3-Year Review", Applied Sciences 2023, 13(16) 9278, https://www.mdpi.com/2076-3417/13/16/9278 (CC BY 4.0; 768 regular-season games, 2018 to 2020; table read on the page itself).
"Positional maximum" is the 75th percentile of the best speed a man reached in a game, km/h: CB 33.0, S 33.0, WR 32.5, TE 31.9, LB 31.1, RB 29.8, QB 28.5, DL 25.9, OL 22.5. The mean best in a game: CB 31.4, S 30.8, WR 30.7, RB 29.4, LB 29.2, TE 27.8, QB 25.9, DL 24.1, OL 20.4.
Efforts over 85% of the positional maximum, held half a second, a game: LB 5.1, WR 4.6, CB 4.4, S 4.3, RB 3.6, TE 3.6, QB 2.3, DL 2.0, OL 1.4. So flat out is rare. The game's edge rusher and kicker have no row of their own there: 7.9 and 8.2 m/s are our own numbers.
No published figure was found for a receiver's speed as the ball arrives. The limits for that in `test/fb-real.js` are our own and say so.

## Hockey's targets (read 25 December 2026)

Until 1 January 2027 no free data showed how real hockey players move from one moment to the next, so speeds were held to the NHL's published figures and places to still pictures. They still are, and DeepHockeyVision's games now set the puck's routes and how hard men turn (`tools/measure/hk-real-games.py`).

| Measure | Real | Where from |
|---|---|---|
| Miles skated in 60 minutes on the ice | 9.4 at the median, 11.0 the busiest forward | edgehalla.com/nhl/stats/players/skating-distance |
| Bursts over 22 mph in 60 minutes | 0.08 at the median, 4.8 the most | edgehalla.com/nhl/stats/players/speed-bursts |
| Bursts over 20 mph by mid-December 2024 | 33.5 a forward, 12.6 a defenceman | nsjonline.com, 16 December 2024. About 4.8 and 1.4 in 60 minutes by our own estimate of their ice time |
| Bursts of 18 to 20 mph, one defenceman's season | 165 | hockeynightny.com on Noah Dobson. About 9 in 60 minutes by our own estimate |
| Best speed of the season | 22.0 mph at the median, 24.5 the best | edgehalla.com/nhl/stats/players/top-speed |

Places: 642 pictures (547 different moments) of Swedish league games put on the rink; how many of the ten skaters are in each of eleven parts of the end, by where the puck is. Only cells with 25 pictures or more are used.

As drawn, before and after (four games, `tools/measure/hk-track.js`, defencemen / forwards):

| Measure | Round 178 | Now |
|---|---|---|
| Miles in 60 minutes | 7.0 / 7.8 | 8.6 / 9.0 |
| As good as standing still | 23% / 18% | 5% / 4% |
| Bursts over 18 mph in 60 minutes | 252 / 251 | 10.5 / 15.9 |
| Bursts over 20 | 96 / 87 | 5.1 / 4.9 |
| Bursts over 22 | 36 / 27 | 2.4 / 2.0 |
| Skating rating against ground covered (r) | -0.11 / -0.08 | 0.66 / 0.80 |
| Out from the real pictures, men a part of the end | 0.337 | 0.228 |

Still out: a defenceman goes over 20 mph about three times too often; when the puck is at the point the wall on its side is thin (0.45 of a man, really 1.1); the puck is too seldom behind the net or on the half wall.

## Baseball's targets (read 26 December 2026; 2026 season unless said)
Baseball Savant's public pages, as averages only (no names, ids or rows of its data are in this repo):
- Top speed, 567 men, at one in ten / the middle / nine in ten: 25.6 / 27.5 / 29.0 feet a second (22.1 to 30.5). Home to first, 509 men: 4.24 / 4.44 / 4.73 s. 90 feet from a man's first step in 4.03 s, by fives: 0, .55, .87, 1.13, 1.37, 1.59,
  1.8, 2.01, 2.2, 2.39, 2.58, 2.76, 2.94, 3.12, 3.3, 3.48, 3.65, 3.84, 4.03 (baseballsavant.mlb.com/leaderboard/sprint_speed, /leaderboard/running_splits).
- Arms, miles an hour, middle: first 75.5, second 77.3, third 83.3, short 83.6, left 86.2, centre 87.2, right 88.6 (/leaderboard/arm-strength); catcher to second in 1.95 s (/leaderboard/poptime).
- Where they stand, feet from the plate and degrees from centre: 1B 111.5 at 35, 2B 147.5 at 12.3, SS 147.5 at -11.6, 3B 118.9 at -31.4, LF 296.6 at -27.1, CF 323.1 at -0.2, RF 295.5 at 27.1 (/visuals/fielder-positioning-all).
- Round the bases on a home run, 538 men: 21.4 / 23.6 / 26.6 s (/leaderboard/home-runs).
- 3,094 balls in play from two windows, 21 to 22 July and 11 to 12 August 2026 (a sample, not the season): 41% on the ground, 28% flies, 23% liners, 7% pop-ups; exit speed, launch angle and feet at the middle: fly 93 / 36 / 318, liner
  96 / 16 / 251, grounder 88 / -8, pop-up 78 / 66 / 133; home runs 98 / 104 / 108 mph and 369 / 402 / 430 feet.
- How the outs in that sample were made (1,984, without double plays and sacrifice flies): ground 43%, fly 32%, liner 13%, pop-up 11%. Man on first and fewer than two out: 30 / 36 / 16 / 18; man on first, two out: 52 / 27 / 9 / 12. Doubles (173): 65% liners, 20% on the ground, 15% flies.
- Catchers with five or more tries, mitt to bag: second 1.88 / 1.95 / 2.00 s (94), third 1.43 / 1.51 / 1.65 (7); ball out of the mitt in 0.60 / 0.65 / 0.71 (/leaderboard/poptime).
**Hang times and heights are modelled, not measured.** Drag, and lift by spin, after Alan Nathan (baseball.physics.illinois.edu/THT-Fly-Ball-Distances-Statcast.pdf and /spindown.pdf), spin by launch angle fitted to 1,674 of those balls: out by
14 feet on average. Check: 103 mph at 27 degrees with 0 / 500 / 1,000 rpm goes 336 / 369 / 385 feet (Nathan: 336 / 368 / 386). It may hold flies up about 0.3 s too long.

## How real men hold themselves (26 December 2026)

SkillCorner's opendata-bodypose (MIT, commit a62e1ec1e3b8): two A-League matches, 62 men, 25 pictures a second, about a million man-moments read. Hips and shoulders give the way the chest points, ears and nose the head,
the ball is in the same files. All smoothed over about a third of a second, and ours smoothed the same way before the two were compared, because the joints carry 6 to 18 cm of error.

| | Real | Ours before (round 178) | Ours now |
|---|---|---|---|
| Chest off the ball at 0.4 to 1.2 m/s, middle man | 22 to 30 degrees | 1 | 27 |
| Backing off, ball within 12 m, 1.2 to 3.3 m/s | 9% of the time | 22 to 25% | 14 to 16% |
| Head turned on the chest at a run, middle man | 18 degrees | 57 (its stop) | 21 |
| Strides a second at 2.0-2.8 / 2.8-3.6 / 3.6-4.6 / 4.6-6 m/s | 1.37 / 1.46 / 1.46 / 1.66 | 1.14 / 1.25 / 1.41 / 1.51 | 1.28 / 1.36 / 1.50 / 1.58 |

Paces are in the drawn man's own size (soccer's men are drawn 1.22 times life size, `M3_SPORT.men`), so his rhythm is right for the ground he covers.
Not a fault, though it looks like one in the raw numbers: our feet come about a third wider apart at a run. The tracking reads foot spread about a quarter short even at a walk, where half a stride is the right answer.
Standing still, most of the "movement" of head and hips in the data is its own noise: no targets were taken from it.

Which games use what: the chest is soccer's and basketball's attackers' (defenders there face their man, a football route is run); the head soccer, basketball and football; the stride every man who runs. Hockey's men skate and are left alone.
Still out: our men are over 7 m/s for 3 to 4% of the picture against 0.5% (the lead-in to a passage, a corner's walk-up and a chance's build-up).
`tools/measure/body-track.js` records ours; `test/body-real.js` keeps them there (round 178 fails 7 of 14).

## Soccer: where the ball is for a man at speed (26 December 2026)
Ten SkillCorner matches, open play, men at 4 to 9 m/s. Ball behind him (over 120 degrees off his way) 8%, ahead (under 60) 58%. A side's move goes with the ball's of 1.3 s before: 0.67 along the pitch, 0.72 across. All twenty-two together move at 1.5 m/s
in the middle case, 4.6 at the 99th in 100, 5.4 at the 99.9th. The ball: 5.3 m/s in the middle case, 31 m of path and 21 m net in 5 s; it changes sides four times a minute. Ours: 13%, 56%, 0.55, 0.60; ball 3.9 m/s, 27 and 16 m, once a minute
(the last three are the engine's). Test `test/sc-follow.js`.

## Falls, slides, dives and soccer's shape (2 January 2027)
Searched for the sports that had no recorded moves for men who leave their feet.
- **Booca All Sports** (github.com/marcohildebrandmh-ops/booca-all-sports, commit e373472, CC BY 4.0, credited in `M3_CREDIT`): used for football's falls in a tackle, baseball's slides and diving catch, soccer's slide tackle, diving header and keeper's dives. Most of it is built by hand, not recorded. Converted outside the repo and repaired (elbows that snapped, feet under the ground); converters: project files, other-sports-movement/converters/.
- **Seven Bundesliga matches** (Bassek et al. 2025, DFL, CC BY 4.0, credited): every man and the ball 25 times a second. Names stripped. `tools/soccer/read_dfl.py` and `dump_windows.py` make the passages in `src/soccer/71_realdata.js`.
- Ours against those matches: length off the ball 25 to 26.5 m (29 to 33), back four's spread 5.2 to 5.8 m (6.3), nearest marker in the last third 4.2 to 4.5 m (3.2), the ball's travel in ten seconds 17 m (33; the match engine's, left alone).
- Not usable: NFL Big Data Bowl and OpenBiomechanics (non-commercial), Bones SEED, Metrica, PFF, 3D Shot Posture, Mixamo's raw files. No open positions of whole teams were found for football or baseball.
