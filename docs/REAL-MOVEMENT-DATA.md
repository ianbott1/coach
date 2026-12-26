# Real movement data, sport by sport (searched 25 December 2026)

What was found on GitHub, Hugging Face, Kaggle, Zenodo, Figshare and the open web, whether it may go in a public game, and what it is used for. "Not found" means not found in that search.

| Sport | Data | Licence | Use |
|---|---|---|---|
| Soccer | SkillCorner opendata, 20 A-League matches | MIT, credit | In the game since round 178 (`src/soccer/71_realdata.js`) |
| Soccer | SkillCorner opendata-bodypose, 29 joints a man, two matches | MIT | Not used yet: how a man runs, turns and strikes |
| Basketball | SkillCorner opendata-basketball, ten Spanish league games, ten men and the ball at 25 pictures a second, about 2,000 possessions marked up | MIT, credit | In both basketball games (`src/basketball/71_realdata.js`) |
| Basketball, soccer, handball | TeamTrack, university games filmed from above, every player boxed | MIT, as its author states it | A second source if one is needed |
| Hockey | HockeyAI and HockeyRink (Simula), about 2,000 single pictures of Swedish league games with every skater boxed, and 661 with the rink's marks | MIT | Where men stand in the attacking end (`tools/hockey/rink_map.py`, `test/hk-real.js`). Single pictures, so no movement. A wider rink than the NHL's |
| Hockey | Big Data Cup 2021, 2024, 2025, 2026 (Stathletes) | None stated | Not without their permission |
| Hockey | Big Data Cup 2027 | CC BY-NC-SA | Not in a game that may earn money |
| Hockey | The league's own goal replays | Its terms: private, non-commercial, no derivative works | Not used, not fetched |
| Football | NFL Big Data Bowl | Non-commercial, no redistribution | Not used. Published speeds and distances as targets |
| Baseball | SMT Data Challenge | Entrants only | Not used. Published Statcast averages as targets |
| Any | CMU motion capture | Free for all uses | Already in the games: how a body moves |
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

## Hockey's targets (read 25 December 2026)

No free data shows how real hockey players move from one moment to the next, so speeds are held to the NHL's published figures and places to still pictures.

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
