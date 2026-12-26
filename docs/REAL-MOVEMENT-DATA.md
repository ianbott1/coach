# Real movement data, sport by sport (searched 25 December 2026)

What was found on GitHub, Hugging Face, Kaggle, Zenodo, Figshare and the open web, whether it may go in a public game, and what it is used for. "Not found" means not found in that search.

| Sport | Data | Licence | Use |
|---|---|---|---|
| Soccer | SkillCorner opendata, 20 A-League matches | MIT, credit | In the game since round 178 (`src/soccer/71_realdata.js`) |
| Soccer | SkillCorner opendata-bodypose, 29 joints a man, two matches | MIT | Not used yet: how a man runs, turns and strikes |
| Basketball | SkillCorner opendata-basketball, ten Spanish league games, ten men and the ball at 25 pictures a second, about 2,000 possessions marked up | MIT, credit | In both basketball games (`src/basketball/71_realdata.js`) |
| Basketball, soccer, handball | TeamTrack, university games filmed from above, every player boxed | MIT, as its author states it | A second source if one is needed |
| Hockey | HockeyAI and HockeyRink (Simula), about 2,000 single pictures of Swedish league games with every skater boxed, and 661 with the rink's marks | MIT | Next: where men stand. Single pictures, so no movement |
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
