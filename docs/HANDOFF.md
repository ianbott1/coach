# Handoff: start here (29 December 2026)

**31 December 2026, afternoon:** engine 60.998 is live with everything that was on `after-184` and the pieces finished separately; the end of ARCHITECTURE.md says what and what was tested. Still off: 60.999 (realism fixes, own branch), the home screen part (docs/APP.md), and 61 to 63.

For the Coach project. `CLAUDE.md` has the working rules, `ARCHITECTURE.md` the reference, `docs/RESUME.md` the next action. This page says where things stand.

## Where the work is
- **Round 184 is LIVE** (30 December 2026, `main` at `8f535a0`, Ian's yes that day): engine 60.95 and the player counter (`tools/counter`). Ian decides every release.
- Engine 60.95 is on; 61 to 63 stay off.
- **The work is on `after-184`** (cut from `after-183`, pushed after every piece; a cloud thread, 28 to 29 December). Go on from there. Never commit to `main`. What is in it: `ARCHITECTURE.md`, "Round 184".
- On this Mac the checkout is `.claude/worktrees/match-3d`. `dist/site` is Round 183; the other pages in `dist/` are old: build your own (`bash tools/session/ba.sh <new folder> nfl cfb nba ncaab nhl epl mlb`, which reads `S` for the folder it builds into).
- Leave `after-182` (`a82a409d`) and `linemen` (`c3b6782a`) alone. Everything in them is in `after-183`.
- Small scripts from the last session that never earned a place in the repo: `dist/scratch-after-183/scripts.tgz` on this Mac (not in git).

## The player counter's second piece is LIVE (30 December, Ian's yes)
Where players came from and where they stop (`tools/counter/README.md`), released after Round 184 on its own. Nothing else changed: the fast fingerprints of all seven matched with and without it, `test/tally.js` MATCH in all seven on the released pages.

## The four builds of 31 December are LIVE (Ian's yes that day)
The 3D fixes, the game screens, The Moment with the playbooks, and the match shows, at engine 60.97, with the weekly leaderboard on (`MOMC.on`; its Worker and database are both `coach-moment`, apart from the player counter: tools/moment-worker/README.md). What each is: the end of ARCHITECTURE.md. The goldens were not re-recorded and are out of date in all seven; new ones need Ian's yes. Nobody has watched the 3D parts move on a real screen: the list below.

## Opponents who change their plan, and the analysts' new faces, are LIVE (31 December, Ian's yes)
Engine 60.98: the end of ARCHITECTURE.md. New goldens need Ian's yes. Football's opponents changing how they attack your defense: built 31 December at 60.995 on `claude/project-thread-mmcbl1`, not merged (end of ARCHITECTURE.md, with what has to move at merge). Not built: a spoken line for any of it (the analysts' voices are recorded on the Mac).

## Football, every play called: built, not released (31 December)
Branch `claude/project-thread-xm2kaq`, on top of the cornerbacks (60.99); no engine number. The end of ARCHITECTURE.md.

## Play now (31 December): built, NOT live, needs Ian's yes
New players open in the last minutes of a close first game: the end of ARCHITECTURE.md. When ENGINE_NOW moves, run `test/opening.js` and, where it says so, `tools/openings.js`. Seen in the cloud as stills in 2D; the opening game in 3D has not been seen.


## What Round 183 has
Ian's 91 notes of 27 December and the two tester reports, item by item in `docs/FEEDBACK-2026-12-27-ian.md`: crowds and bands, coaches reacting, injuries, spoken analysts, passes batted down, the game preview from the schedule, and more. Engine 60.5 is on.

Built, tested and OFF until Ian says yes: the new football linemen (60.7) and coach's challenges (60.8, which needs the linemen).

## Waiting on Ian
1. Ian said yes on 30 December to everything waiting at 60.95, all seven games, and to new gameplay that mirrors real life going in on. `ENGINE_NOW` is 60.95 on `after-184`, The Moment's rows are remade for it, and `test/carry-on.js` (`OLD=<folder of the released pages>`) shows that a career saved mid-season on the live build finishes that season exactly as before and plays on. 61 to 63 (two summer plans and the soccer, football and tactics pieces) stay off. **Published 30 December.** Each later release needs his yes and `main`. The goldens were re-recorded once with his yes (30 December, commit e6532055, short and long, all seven). Rivals came after and moves only their `screens` field, so a check says MISMATCH there: any other field is a result that moved.
2. Not urgent, not asked yet: a post crediting SkillCorner for the movement data; Blender (255 MB) for better models.

Re-recording goldens needs his yes each time. So does any data under a non-commercial licence (OpenBiomechanics, MLSE SPL-Open-Data) and any engine above 60.95.

## What Ian has decided (his words where they matter)
- No real logos, brands or art ("I don't think we can use the exact same logos by the way for copyright reasons"); no real schools' fight songs; no real players' names; voices are synthetic.
- "Every pixel of player movement and action should ultimately be determined by their rating."
- The 3D view leads and the 2D view follows it.
- Load on his Mac: "just monitor the usage and make sure I don't go over what's pretty easy to manage".
- One recommended option when a decision comes up, not a menu. Big builds first, fixes second. Keep working through unattended stretches.
- He did not want the status board page. Don't update or remake it.
- Green Bay is GB on the scoreboard (done).

## To look at on the Mac, with a graphics chip

- The March update (1 January, only stills): a whole selection show in each college game with sound (do the voices, the board and the cuts keep time; the jump when your name comes), and cutting down the nets (the climb, the net coming loose in your hand and following it, confetti, frame rate on a phone).
- Players' faces (1 January): a goal, a touchdown and a beaten side close up (brows, lids, mouth), the five new cuts from the side and behind, and the frame rate (tools/measure/head-fps.js), then a phone.
Built in the cloud and seen only drawn in software, or not at all. Nothing here changes a result.
- 2 January, falls and dives (software stills only; the switch `M3.oldFm=1` draws the old ones): a football tackle to the ground, a baseball slide and diving catch, soccer's slide tackle, diving header and a keeper who lands and gets up. Do hands and feet go through the ground, does the join from running to falling jump.
- 2 January, the same build: soccer's shape over a few minutes, the penalty's "HOW IT WAS WON", football's camera at the near sideline (`M3.oldBn=1` is the old one), a pinch runner and a late glove coming on, basketball's clock at the line and its captions, and the introduced five on the first trip.
- 2 January, real roster moves (core 63_moves, stills only at phone width): the minors on the Roster tab, the waiver wire and loans on the Trades tab, and their cards under Needs a decision.
- 2 January, mascots (core 97_mascot3d, software stills only): the walk and the dance in motion, how many frames it costs, whether he stands in the way of the chains, a photographer or a cheerleader; both footballs and both basketballs, a timeout in basketball, and a March game with two.
- 31 December, players' faces, second pass (only stills): eyes, brows, skin and coily hair in a match's close-ups, moving, and the frame rate there (`tools/measure/head-fps.js`).
- 31 December, ballparks (only stills): a homer over a high wall (Boston, left) and over a low one; a ball off a high wall and the outfielder playing it; robbed homers; the frame rate in the open parks with a city behind (San Francisco, Pittsburgh, Boston); the join of fence and stand where the wall turns sharply (Houston, Boston).
- 31 December, Ian's feedback of 30 December (what happened to each item: the end of docs/FEEDBACK-2026-12-30-ian.md). All seen only in stills or counted:
  - Football, "Call every play": a whole game of called plays in 3D (each plays as it does in the last minutes; seen only flat).
  - Football at 60.99: the third corner standing in for a linebacker, and a receiver who steps out by himself with nobody pushing him (counted, never looked at).
  - Football: the kickoff ball on its tee; free men diving at a runner (`m3Try`), most of all on a long return; a short run ending in a pile and one that moves forward as one; the camera swinging round on a turnover return; the fumble pile (close picture, two officials digging); the push at the sideline; referee's hands for delay of game; a quarterback sneak; a mishandled field goal snap.
  - Basketball: the tip-off's timing, the arm on the dribble, a save thrown back over the line, a scramble on the floor, the crowd round the band.
  - Hockey: pucks and passes at full speed (does anything still turn by itself?), the sprint of a counter-attack, two men on a loose puck, the organ before a faceoff (never heard).
  - Soccer: linesmen's flags, appeals, two men up for a long ball, the replay of a free kick at goal, the whistle (never heard).
  - Baseball: the bat between pitches, runners into second and third, the bubble and the sunflower seeds, a hurt man coming back after the break.
- 31 December, play him hurt? (engine 60.993): the cards were seen as stills on a phone. Never watched: the star going down and walking off (it uses the injury picture there already was), who stands in for him in the picture while he is off, and him coming back.
- 31 December, opponents who change their plan: the new cards were seen as stills on a phone and a wide screen. Whether the picture then shows the change (the zone, the two men at the ball handler, five round the net, your men playing the way you chose) has not been watched.
- 31 December, match shows and the press room (seen in stills drawn in software): the best plays at the break and at full time; the clips from other matches; the seven pairs at the desk; the words written under the picture, whether they stay long enough and cover nothing; the walk into the press room, hands going up, a reporter standing to ask, you talking, the flashes and the shutter (never heard).
- Recorded 31 December, live since the evening of that day (Central): a voice for each of the fourteen at the desk (every line, all seven games) and the commentators' stories. Test build: project files, `coach-test-build-31-dec-voices/`. Nobody has heard them in a match. Livelier shouts were recorded for Curtis, Rafael and Dre. The referee's nine missing calls are in: listen to "Illegal shift", which was heard as "a legal shift". The words in soccer's new commentator recordings were not checked. To add lines: `tools/voice/phrases3.js`, `tools/voice/cast_make/`, `pack3.py` (Mac only; the notes are in `~/.cache/coach-voice/cast/README.md`).
- 31 December, the playbooks and The Moment (seen only as stills of the flat picture): a called football play and basketball set in 3D; a called pitch, the challenge picture and the mound visit; soccer's corners to the near post, the far post and the edge; hockey's called rush, cycle, point shot and one-timer. In each: is it the play that was called?
- 31 December, game screens: Pearl and the bears a fifth smaller, at calls and on the touchline (never seen); the coaches' photographs and the tie, shirt and trousers (seen in software); the player's card that now waits until a call is answered; `test/tv-show.js`, which needs the chip.
- 31 December, from the reviews: name tags moving off the caption (hockey most), the lighter grey text, and the G1, G2 buttons under a playoff series at 390px.
- The catch at the sideline (60.9): the two low looks along the line, his feet and the paint.
- The highlights desk, the form board, and the half's best plays before the half-time show.
- Cheerleaders: sideline and baselines, the look at them after a pro touchdown, basketball timeouts, and the pro half-time routine.
- A missed tackle at 60.95: the man who dives is the man blamed.
- Soccer's lower camera, corners and dugouts; basketball's lanes up the floor; the marks on hockey's ice.
- The referee's three new signals (delay of game, face mask, ineligible man downfield), the goalkeeper up at the last corner (60.95), hockey's last minute (60.95).
- The 3D faces on press cards, bench cards and the Hall's pages.
- March (college basketball, `87_march`): a tournament game at a neutral floor. Both schools' bands and cheerleaders taking turns at their own ends, each school's fans behind its own band, and whether the noise climbs from the first round to the Final Four without drowning the announcers. The cloud has seen the two ends in their colors, drawn in software, and heard nothing.
- Pearl and the Bears, 8% smaller.
- Tests that need the chip: `test/show.js`, `test/fb-dive.js`, `test/three-d-cast.js`.
- Voices: every line of the desk's and every phrase of the referee's has a recording (29 December). Not recorded in the British caller's voice: the numbers from eleven up that `phrases.js` lists under "all"; whether soccer ever asks for one was not checked. Nobody has listened to the new ones. Not recorded since: two for the host (`hist` in `SHOWL.W`, `97_showdata.js`), for a match with a decision of yours in it.
- That match in 3D: the desk's words before it, the man to watch, and the last line of his card ("Boston could have had him in December."). The cloud has seen the desk and the card, drawn in software.
- Rivals (30 December, `94_rivals.js`): the look at a rival coach before a match with the words under him ("Charlotte · 3-1 against Pat Lowe"), and his picture on the pages made from the 3D head. The words and the pages have been read in the cloud; the match itself has not been seen. None of the host's rival lines was recorded; listen to what he says before a match with a rival.
- Adding voices: To add lines: write them in `97_showdata2.js`, `node tools/session/syncph.js`, `record.py`, `check2.py`, `pack2.py` (Mac only).

- The night of 30 December, gameplay (what it is: docs/REALISM-2026-12-30.md). Every item was seen in stills drawn in software; nobody has seen one move, or at what speed it runs on a graphics chip:
  - Benches (drawn only at full detail): basketball's jumping up, glove taps along hockey's, the baseball dugout line, football's drinks tub, the leap into the front row.
  - Stoppages that stop the match clock for a few seconds: football's coin toss, the measurement, the quarterback at the line, icing the kicker; hockey's scrum, hats, the centre thrown out, the goalie's bottle; soccer's substitutions, appeals and video checks; baseball's benches clearing and the ovation. Are there too many in one match, and does any drag?
  - Football: out of bounds and the shove, toe-taps, punts downed and out of bounds, squib kicks, fake kicks, strip sacks, stunts.
  - Hockey: dump-ins and the goalie behind his net, breakaways, the two-pad stack, the poke check (seen only from far off), the lacrosse goal.
  - Basketball: free throws and the hands between them, the double team, boxing out, the dive for a loose ball, a man put on the floor by a dribble.
  - Basketball stars (`55_stars.js`): the one-legged fadeaway (does the knee read?), the step-back and the walk out for a three from way out (do his feet keep up?), the hand in the air when he wants the ball. The no-look pass a passer is known for was counted, not looked at. Two men on the star late in a close game: does the second one arrive at a believable speed, and does he get back?
  - Soccer: the short corner, the free kick into the wall. Baseball: the hitter's routine, the sign shaken off, round the horn, the robbed homer and its camera, broken bats, a position player's lobs (60.95).
  - Seen in one still each: the pitchout and the bobbled grounder, the net shoved back on its posts, football's free play, basketball's flop, soccer's dummy. Soccer's players now let a long ball run onto the foot more often and take it on the chest less.
  - Every man's poses now ease into each other (`m3Soft`, `97_match3d.js`; `M3.oldSf=1` is the old way): do arms look late anywhere, a catch, a block, a goalkeeper? Football's crew on kickoffs and punts; the referee and the booked man in soccer.
  - The organ in the middle of the seventh: nobody has heard it.
  - The daytime pieces of 30 December. Football: the halfback pass, laterals on the last play, a missed field goal run back, the punter run into, a second turnover on the same play, the punt batted back at the goal line (moved since it was last seen). Soccer: free kicks under and round the wall, the scissors kick, the ball kept in at the line. Basketball: the save over the sideline, the poster. Baseball: the catch over the shoulder, the catch into the wall.

Whenever `ENGINE_NOW` or the players change: run `tools/moments.js` again, because each Moment is a real match from a fixed seed. The rows in `src/leagues/<lg>/98_mdata.js` are for 60.95 (30 December); `tools/moments-60.95/` held the earlier set and is gone (all seven MATCH; two to nine minutes a sport to make again). `test/moment.js` says so if they have gone stale.

Still open from before: `bs-full` (slow, never finished), the dive in the flat 2D view, `bb-moments` alone.

## Next, in order
1. On the Mac: the list above, then the open notes that need real 3D: more life in a soccer scorer's own celebration (he runs through it), hurdles (41), flips (26), running backs who walk to the line (42).
2. Fine in the cloud: the bigger ideas in I23, general managers who sound different (I5). The World Cup is ON HOLD (Ian, 29 December).
3. Then film a whole game, find what breaks the illusion, and build that.

Faults seen while filming, not fixed (two that were poses snapping in one frame were eased on 30 December, `m3Soft`): the college basketball camera whips round at the release until a head fills the picture, and steps about 1.8 s into a celebration; a football runner's closing burst is sometimes over 24 mph (one game in eleven); football's clock can run 50 to 56 seconds between two snaps of a drive the engine gave a lot of time and few plays (four gaps of thirty in one college quarter and a half): the drive's time is shared over its plays, and the rule is 40.

Not looked at yet: challenge clips in 2D, at the fast speeds and at phone width; bands at phone width and without a graphics chip; football 2D thirteen wide; the 390 px conversation card. Nobody but Ian has heard the music or the trailer's sound.

## Working in the cloud (Ian, 28 December: he wants to)
The movement tests run there too since 30 December: `SOFT=1` in front of any test that films with `m3-capture.js` (touch3d, sc-touch, feet-hold, fb-turns, hk-cage, goal-run, bs-legs), and `SOFT=1 NOPIC=1 node tools/measure/m3-capture.js <page> <team> <dir> 300 7` then `m3-pops.py <dir>` lists every body part that jumps. Fine there: engine and rules work, node tests, fingerprints, builds (`python3 build.py`), wording, screens, docs. `node_modules` is not in git: install Playwright for the browser tests.
Not proven there: the 3D picture. It wants a graphics chip; without one it draws in software (`?3d=soft`), slowly and plainer, so a cloud thread must say that it has not seen a 3D change on a real screen, and list it here for a check on the Mac.
Only on the Mac: filming the trailer, recording voices (`~/.cache/coach-voice`), everything in `dist/` (the 1080p trailer, `dist/scratch-after-183`).
Good first pieces for the cloud: the sideline catch's call and flag; the record blaming a tackler who was near; bench swaps with ratings. Leave cameras, basketball spacing and marks on the ice for the Mac.
Push the branch after every piece: a cloud thread's folder is not kept.

Keep the Mac usable: run `tools/session/room.sh` before a batch, use `nice`, and never go over six jobs or four browsers across all threads together. Two threads must never edit the same files.

## Known failures that are not new
- 31 December, left open by the 3D work: a saved penalty never comes back out to an attacker for a second shot (a result, so it needs an engine number; `sc42Stretch` in soccer's `50_game.js`, where `sp9.k==="pen"` and `o==="v"`). Who is credited with an interception in the box (`record`, the back the pitch puts on the route) is not always the man the words name; the picture follows the words now (`fbWho`), the credit was left as it was.
- `regressions-parts` on the Round 184 release: 4 of 11,323. Cases 9, 48 and 66 fail on Round 183 too. Case 76 (soccer) is the test's: the keeper-up card says what you chose in words of its own, not "You chose". It takes 41 minutes in the cloud at JOBS=4.
- The hard test of many seasons (30 December, end of Round 184 in ARCHITECTURE.md), still open (the cornerbacks' tackles are done at 60.99, not released: the end of ARCHITECTURE.md): soccer scores 6 to 14 in 100 less late in a ten-season career than early (`longrun.js` wants 5), though each year is inside the real range. Fixed at 60.996 on `claude/project-thread-loxog1`, not merged (the end of ARCHITECTURE.md).
- Short goldens since the recording of 30 December: `screens` moved in all seven (rivals' words, then this test's wording fixes), and soccer's results move from the second season on (its spread, `recentre26`). Not re-recorded: it needs a new yes from Ian.
- Evening of 30 December, at 60.95, each failing the same on that morning's build: `sc-touch` (one ball 34 pictures in a row more than 3 m from its man: the fault below), `bs-plays` (37 of 38), `bs-ninth` (Villa up), `hk-lastminute` (its simmed games are compared with another engine's), `fb-clips` (picks and punts brought back do not end where the next drive starts), `boxscores` in pro basketball (1 of 17). `goal-run` and `sc-shot3d` do not finish in the cloud.
- Soccer, seen 30 December 2026, not fixed: once or twice in a match (3 in 411 passes met with 60.95 on, 1 in 416 at 60.5) a pass goes to a spot its man can't reach in time, the ball waits up to 10 m from him or slides to him, then jumps back to the plan's spot when the next touch starts (`spWarp` moves the touches to where the men were on the first tracking pass; the second pass moves the men again). Older than the realism work. `test/sc-ball.js` had also been counting balls already over the line; it no longer does.
- Baseball: `bs-legs` misses two marks, the same two before and after the movement pass of 30 December 2026.
Found and fixed 29 December, off at 60.95 because it moves results: in the pro games a free agent who changed clubs skipped his birthday and his development that summer (`moversYear`). At 60.5 it is still so.
Old faults in checks, seen again on the build before the hard choices: `bb-screens` (the Selection Sunday reveal), `nba-screens` and `nhl-screens` (the record book's leaders), `transfers` (1 of 26, Bradford City), `bb-offseason-exit` in pro basketball (a farewell lies over the page), `hotseat`'s fingerprint. `polish` says 17 college basketball men with ten games have no rebound.
`fb-full` on Clemson; `boxscores` in pro basketball, 1 of 17; `call-impact`, 1 of 497; `sc-shot3d`, 1; `match-speed` in pro basketball; the punts in `fb-turns`. `proof-call` in soccer needs ten minutes. `bs-legs`, 2; `fb-dive`, its `seen` count in pro football (above); `confirm-taps` at 427x300 (NEW in Round 183: the Play bar takes 29% of a very short sideways screen, limit 20%; Round 182 passes. Small, and worth fixing). `sc-ledger`, 2 of about 29,000: a match on deadline day looked at again after a man is sold names his replacement in the live panel; the box is right from 60.95 (it had lost his shots). `deadline-calls` (a man "does not start there today", then a crash in the test) and `sc-line` and `hk-shots` in the cloud (no graphics chip: 0 of 0) fail the same on the build before. Compare anything else with a build of `a82a409d` before calling it new.
