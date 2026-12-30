# Plan: rivals who remember you (30 December 2026, paused before any code)

Paused at 9:05 AM Central so that the gameplay thread can have `after-184` to itself. Nothing in `src/` has changed.
Start again from the latest `after-184`. Words only, on at 60.5, no result moves.

## What is there already (build on it, no second memory)
- `S.rivals` (core `95_story`): your record against each coach by name, banked each summer. `rivalName`, `rivalLine` print it on the next-game card.
- `S.mem` (core `94_memory`): players, with `e.o` the club. A trade, a refusal or a man let go that involves a rival's club is his to bring up: read it from here.
- `youBoss`, `youPic` (core `97_you3d`): every coach already has a face. `m3Strap` writes under the coach's close-up; `bthTalkPre` and `bthTalk` are the desk's words; `memPost` is the slot under the result.
- `S.film`, `S.storyYr`, `bankStory`: calls and comebacks, for the season's story.

## Likely fault to check first (read in the code, not run)
`bankStory` runs after the coaching carousel, so games against a coach fired that summer look to be filed under the man who replaced him. Keep each opponent's name as the games are played and bank by that.

## The build: core `94_rivals.js`, store `S.riv` (add to COACH_FIELDS)
1. **Who.** Three at most. One from the start (the coach of the old rival, else of a division club). The others earn it: he signed a starter of yours, ended your season, you ended his, or beat you often. Heat per coach, cooled each summer, scaled down in daily leagues. A move to another club goes with him; a lost job ends it, and the first week says so in one line.
2. **Style.** What his roster ranks best at (`SEA._styles.rank`, already public in the scouting report), so it gives no read away. How he talks: needling, courteous, cold or quick-tempered, by a hash of his name.
3. **When he speaks.** On the next-game card (picture, record, why he is a rival) in place of `rivalLine`; a quote only when there is something new: he ended your season, has your man, the trade you refused, a heavy defeat, a run. Each once; in daily leagues at most one a month from each man; silent where a player already has the week's line. After a match only for the notable ones. One line on the desk, one under his close-up.
4. **His page.** What has passed between you, on the coach's page, and your rivals at the top of Coaches.
5. **The season's story.** Under 120 words at the top of the season's last page, kept with the season in Your seasons: what was asked and the run that turned it, the call, the man (from `S.mem`), the rival, how it ended.

## To prove
Same season with it on and off in all seven; every quote checked against the results; how often he speaks in a season; old careers open; a shared seat; 390 px.
