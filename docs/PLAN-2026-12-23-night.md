# Night of 23 December 2026: twelve hours, 22:00 to 10:00 CST

Aim (Ian): the best sports management games in the world, where a whole match can be watched and believed.
Test for every block: would a player notice it and tell a friend? Times are targets. Actual times go in the last column, from `date`.

| Target | Block | Done means | Actual |
|---|---|---|---|
| 22:00 to 23:30 | 1. Players who look like athletes: loose shirts and shorts with real folds and swing, muscle and joints, true proportions, goalie pads, football padding, faces and hair at match distance | Before and after pictures at match distance in all seven games; the difference can be seen without being pointed out | 21:45 to 22:03 |
| 23:30 to 01:15 | 2. Commentary: a recorded-quality voice calling the action in all seven sports, fitted to score, moment and player, never ahead of the ball | A stretch of each sport filmed with sound; a test that no line gives away a result early; page size reported; off switch | 22:03 to 05:39, mostly recording in the background |
| 01:15 to 02:45 | 3. The arena comes alive: full benches and sidelines, coaches, photographers, chain crew, ball kids, near-row fans, glass, pitch and floor patterns, celebrations and huddles | One wide and one low picture per sport, against the round 174 look; frame rate no worse | 22:17 to 22:24 |
| 02:45 to 04:00 | 4. Football playbooks: pick one before the game, see the play drawn, watch that play run; opponents show theirs | Shapes on film differ by playbook; each is a trade, no best one; saved and replayed correctly | 22:24 to 00:32 |
| 04:00 to 05:15 | 5. Baseball complete: wild pitches, passed balls, pickoffs, stolen base tries as live plays; batter's hands and arms, runner's arms, names on backs (M5 to M8) | Rates per game near the real ones; each one filmed | 00:14 to 02:11 |
| 05:15 to 06:15 | 6. Soccer and basketball flair: headers, chest, volleys, the rare bicycle kick; fast breaks at full stride, chase-down blocks, alley-oops; team styles visible in every sport as in hockey | Counts per match and film; a style test like hk-styles for each sport | 01:20 to 02:28 |
| 06:15 to 07:15 | 7. TV presentation: name cards, stat swaps on the score bug, halftime and full-time shows, player of the game | Seen on film in all seven at desktop and phone width | 02:28 to 03:02 |
| 07:15 | FREEZE. Nothing new goes in after this | | |
| 07:15 to 09:15 | 8. Watch a full match in each sport as a viewer and fix what looks wrong, then one gate: targeted tests, old careers identical at engine 59, engine 60 measured against the calibration targets | Every test named with its result | 03:07 to 07:07, frozen at 4dd13f3b |
| 09:15 to 10:00 | 9. dist/try11 to play, before and after pictures, a plain report | Ian can open it and play | 07:07 to 08:11, play copy built from 32970443 |

## The bar for watching (Ian, 21:45)
"For watching matches really look for anything that doesn't look 100% realistic. I want players to feel like they are watching a real game."
Real match footage may be looked up as well as the videos Ian shared (stills in the browser, nothing downloaded, none of it goes in the game).
So: each block ends by putting our picture beside a real one at the same distance, and writing down every difference before fixing the worst. Block 8 does this over a full match per sport.

## When the list is done (Ian, 21:50)
"Don't stop even if you think you've finished early. Just keep making the games as realistic and engaging as possible."
So there is no finished state before Ian is back. Loop: film a full match in the sport that looks weakest, put it beside real footage, list every difference, fix the worst three, test what they touch, commit, move to the next sport.
Feed the loop from: blocks cut short tonight, the open rows of FEEDBACK-2026-12-23-round174.md, then Ian's videos.
The play copy and report at 09:15 are made from the last tested commit; later work goes on after them and is listed apart as untested or tested.

## Defaults, so nothing waits
- Voice: the one in the sample Ian was sent, until he picks another. Commentary has its own on and off switch.
- Results: anything that changes a result is gated on engine 60 (the punt fix, two-point choices and tackle counts already waiting on "59.5" join it). Seasons in progress stay on their own engine. Switching it on is Ian's call at release.
- Goldens: not re-recorded without Ian's yes.
- If a block overruns by 45 minutes, ship the part that works, write down the rest, move on. Order of sacrifice: 7, then 6.
- No push to main, no release, nothing public. Work is committed and pushed on `playtest-3d` only.
- No real logos, brands or art. Reference videos are for study only.
- Real nicknames already in our text (NY Rangers, LA Lakers, "Bruins-Canadiens"): Ian's decision; nothing renamed tonight.

## If the session restarts
Read this file, `git log --oneline -20`, then start the first block with no actual time.
