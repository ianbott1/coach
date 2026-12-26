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
