# Two tester reviews, 30 December 2026 (the live build, engine 60.95): Instinct and Muse

Instinct: one simmed season in each game, 7.4 (soccer) to 8.4 (college football). Muse: one season and one watched match in each, 7.5 (hockey) to 8.5 (both footballs, soccer). Parts of both were pressed by a script.
Every fault below was reproduced first. All of it went live on 31 December 2026, the two that change results at engine 60.96.

## Fixed: words and pictures, no result moves
- [x] Muse 1, hockey and soccer: the panel and the play by play were behind the score. Hockey on key moments: 16 seconds of a match wrong, now 0; the full match 216 seconds, now 0. Soccer key moments: 5 seconds, now 0. `test/live-now.js`.
- [x] Muse 1, hockey: the pulled goalie. 147 goals into or from an empty net named him as still there; now 0.
- [x] Muse 1, hockey: "OT 5:00" on the clock at the end of regulation.
- [x] Muse 5, hockey: goalie ice time was blank (93 rows of a season), and a career's averaged about a minute (Muse saw 2:31). Every row has it, and a career averages 22 to 26 minutes.
- [x] Muse, pro basketball: "simmed series keep no box score". It was your own club's games only, in pro basketball, hockey and baseball. Every game of every series opens from the bracket (G1, G2...). `test/series-games.js`.
- [x] Muse, college basketball: the grey text was hard to read. Lighter on every page (contrast 4.7 to 6.5).
- [x] Instinct, soccer: two tables that disagreed. A week's table was made before that week's goals were counted (297 of 2,198 neighbours the wrong way round, now 0). Hockey's had the same fault on its tiebreak (20 of 392, now 0). `test/table-moods.js`.
- [x] Instinct, all seven: "Start him over X" asked to be swapped straight back, and a deep bench man asked to start. Only the next man up asks, and only when he is better.
- [x] Instinct, The Moment: overtime is on the result card and in the shared text ("Lost 19-26 after overtime"), and football says when the assistant takes over.
- [x] Instinct, baseball: the card after a game said the numbers pointed somewhere the panel had not. It only says so of a mark that was lit; otherwise it says nothing stood out, or that the numbers were mixed. All sports with reads.
- [x] Instinct, baseball: "He's cuts corners", and "head coach" where it is manager (soccer too).
- [x] Instinct, hockey: 40-37-7 was a "losing season". Only a year under half the points is (pro basketball and baseball: under .500).
- [x] Instinct, soccer: 50, then "scouts say ~44", then 46. Signing night showed his real rating as a scout's guess. It says "rated 44 after the summer", the number on the squad page. Ageing between seasons still moves it.
- [x] Instinct, hockey and soccer: a name tag over the caption. Hockey: 216 tags on the words in four minutes, now 2. Soccer: 1 before and 1 after, so its case was not seen here.

## Fixed: changes results (engine 60.96; a career picks them up at its next summer)
- [x] Muse, soccer: a level EFL Trophy group game went to extra time. The Trophy and the Carabao Cup go straight to penalties in every round but the final, as in life; the FA Cup is unchanged. The calls and the staff say penalties there too. `test/sc-straight-pens.js`: 191 of 720 coached ties ended level, none with extra time.
- [x] Instinct, soccer and pro football: retirement ages. In soccer one rating bar served all seven divisions, so in the lower ones 14 to 28 percent of 30-year-olds stopped every summer, against 3 percent in the Premier League. Now 0 to 1 percent at 30 and 0 to 7 at 31, in every division. Linemen last a year longer: none in 56 at 31, 2 percent at 32 (it was 7 percent at 30 and 18 at 32).

## Checked, left alone
- Instinct, soccer: the 42-rated fullback with 14 goals. Real but rare: 14 was the most by any of 985 regular fullbacks over two seasons, who average 1.8. Centre-backs average 2.2.
- Muse, hockey: a 48-rated defenceman with more minutes than starters. Minutes follow the pairs you set, by side, whatever a man is rated.
- Instinct, baseball: "pitching words for pitching calls". Nothing found wrong on the cards.
- Basketball, baseball and football play by play is written a stretch, an inning or a drive at a time by design, so it waits for that to end.

## Not done: additions, for Ian to choose
Penalties by player and type (football), pinning a call's options to the first screen, opponents who change plan (both already agreed as the next builds), line matching, personnel groups, staff carousel, cloud saves, "show me" beside grades (dropped 29 December), shorter grade cards, trades across positions.

## Needs a real screen
The lighter grey text on a phone (the G1, G2 buttons were seen at 390px and fit); the name tags in hockey moving off the caption.
