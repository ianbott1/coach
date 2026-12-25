# Ian's notes, 24 December 2026 (after round 175 went live)

Word for word. Where each one stands on 25 December is in the table at the end.

## Overall
- Commentary is a good addition but the accent I'm hearing at the moment is more neutral or British. British is good for English soccer but for the other sports it should be American accents
- Of course commentary could be more dynamic with more phrases across games. Things like a pre-game half-time and end-of-game show could be good additions
- Players across the game still don't look fully real - their faces specifically. Let me know if there's anything we can install for this or any footage that you can look up or I can provide. Notice how much more realistic the players in the clips I've shared below look across all games. It is a stark difference
- A scores around the league feature would be cool where you can see the scores of other games around the league during the game you are watching
- Players should receive a rating out of 10 for each game - actually i see this in the box scores but it should be on their profile and ideally it should influence their development
- The music in the game still sucks, not sure if you can upgrade this now you are Opus 5.6
- The capybara should be smaller than the bears the capybara should be pretty small
- After calling a timeout it should show the team huddling and discussing plays, not just staring at the screen
- A manager should be able to build their own character (customize how they look) when signing up as a new coach in all games. Then that coach should appear on the sideline and at breaks etc.
- Assistant coaches should also have a look and attributes when you click on them
- In "play a season?" say tell me what you think instead of tell me where you wanted to stop
- Where appropriate, playbooks should be added to games

## Football
- Still a bug where the snap hold holds the ball behind their back instead of in front of them on kicks
- The referees should also call out penalties using their voice like they do in real life in addition to motioning
- It would be good to flash the pictures of players who make plays. Instead of just saying "Colombo to Mason" you could flash pictures of each and show their stats on the day like you do after a touchdown - feel free to push back if you don't think this is helpful. Same thing with showing defenders who make a tackle if appropriate (definitely sacks and tackles for loss)
- When there is a penalty it should show the picture of the offending player not just their name
- Sacks aren't celebrating enough - ideally there are replays and you should definitely show the player who made it
- Clicking "show everyone" in the game engine doesn't actually show everyone, show more players would be probably a better label there. Also it is still showing players by their number of missed tackles which is irrelevant. The defensive stats to track are tackles, sacks, forced fumbles, interceptions, touchdowns
- Gameplay examples: https://www.youtube.com/watch?v=hEalJurq3LE and https://www.youtube.com/watch?v=7KMCwC-xHFM

## Basketball
- After a player scores it should show their picture and their stats on the day. Same thing for other big things like steals, blocks
- Players on defensive should sometimes reach in trying to steal the ball (sometimes they are successful but sometimes not but still reaching)
- You should improve the view for bodying someone in the paint this happens quite often. In these cases the offensive player often has their back to the defender as they dribble
- We should add jump shuts and fadeaways if they aren't already in the game
- I haven't seen slam dunks or alley oops - these should be added if they don't exist already.
- We should also add layups and reverse layups if they don't already exist
- Balls should sometimes be deflected if that's not already built
- Balls should sometimes just go out of bounds (passed or deflected out of bounds) and then be inbounded
- Gameplay example: https://www.youtube.com/watch?v=8tk0kXlzLbo

## Hockey
- I haven't seen hits on the glass, these should be added into the game if not already
- Sometimes it looks like the puck gets an added boost out of nowhere when hit down the ice
- After a shot it says saved but the puck is just between the goalie's legs, it should be in their glove or at a minimum the goalie should pick it up from the ice
- The puck should sometimes be hit against the glass and bounce off, sometimes should be hit out of bounds, sometimes a player should catch a puck and put it down
- Are shots goals and saves the only stats that hockey typically tracks? I would have thought there are other things like minutes played, turnovers, I'm not sure you can tell me what is typical
- If a player is on a penalty shouldn't they be behind glass? I thought it was "in the box". You should also be able to see players skate out of the box when the power play is over like in real life
- You should also be able to see line changes where players go in and off the ice like in real life
- Gameplay footage: https://www.youtube.com/watch?v=YA-XEAycPR8

## Soccer
- Player throwing in looks like they are standing on the pitch when throwing in they should be behind the line
- The ball looks just slightly slightly too big in the game engine. Not a big deal but noticeable
- I just saw a goal kick where it looked before the like ball was still on the pitch. ball should clearly go out of bounds. This also happened on the sideline it should cross the line if it's a throw in
- Player was fouled with no one near them multiple times. Should be clear who fouled. Often when someone is fouled it will pan to the reaction of the person who committed the foul. Often fouls result from slide tackles but I'm not actually seeing slide tackles at the moment
- Sometimes players just kind of stand still for a few seconds for no apparent reason
- Sometimes the ball defies physics and still random does weird moves out of nowhere
- I see a free kick rather than a penalty even though it's a foul inside the box, not sure why
- Just saw a spot where the offside flag should have gone up but it didn't
- If a player misses a close chance it should show their reaction (like they just missed) and then show the replay
- Player is randomly waiting with the ball by the corner flag with no defenders closing them down. In real life defenders generall close in where possible
- If a defender is close to the ball then generally lunge for it to try to make the tackle
- Should be more physical clashes, players shoulder barging each other, players both going up for headers after long balls
- Not really seeing a lot of skill moves in the game - spins, kroif turns, inside cuts, outside cuts, scissors, matthew's and matthew's dummy etc. Fifa has a lot of these in the game
- Watching a free kick from just outside the box in a clear shooting position and the player did not shoot. They should always shoot from that kind of position
- Not really seeing much sprinting at pace with the ball, people often try to dribble at pace with the ball
- It just said "with only the keeper to beat" when the player shot from like 30 yards out with defenders in front of him
- Different kind of passing variations are missing: https://www.youtube.com/watch?v=8-MuZOoboh8
- Dribbling techniques that may help: https://www.youtube.com/watch?v=_3EHgQtifSc
- Tips on shooting: https://www.youtube.com/watch?v=Lz6LGQbij_8

## Baseball
- The swing doesn't always look like a swing right now. Game mechanics examples: https://www.youtube.com/watch?v=cleFA_CzYvE - obviously you don't need to make selections like they do in this game but to give you an idea of what the game can look like
- Pitchers often look like they are stepping to the side when pitching rather than forward

## Where each one stands (25 December, branch `playtest-3d`, not released)
Built means built and run; the figure is what was measured. "By ear" or "by eye" means only Ian can settle it.

| Note | State |
|---|---|
| American accents outside soccer | built: American callers in six games, 2,379 names; soccer stays English. By ear |
| More phrases; pre-game, half-time, end-of-game shows | built: 220 more phrases, three shows. 240 s a sport: 37 to 109 calls, none refused |
| Faces | built: head shapes, photographic skin and eyebrows, fine-haired beards, long hair off the forehead, warm skin in shade, necks and shoulders. By eye |
| Scores around the league | built: 0 of about 4,850 line scores disagree with the result |
| Rating out of ten on the profile, shaping development | on the profile now; shaping development from the next engine only |
| Music | built: 14 public domain recordings, two a sport. By ear |
| Capybara smaller than the bears | built |
| Huddle at a timeout | built in basketball and hockey, a call scene elsewhere; football's engine never spends a timeout |
| Your own coach | built in all seven |
| Assistants' look and attributes | built; three separate strengths act from the next engine, one overall mark until then |
| "Tell me what you think" | built, on the hub and all seven games |
| Playbooks | built: ten plays in basketball, seven in hockey and soccer; football had one; none in baseball |
| Football: holder | built, both sides |
| Football: referee's voice | built |
| Football: pictures of play makers | built for scores, sacks, tackles for loss, flags; not every pass, on purpose |
| Football: offender's picture on a flag | built |
| Football: sacks | built: celebration, his card, a replay |
| Football: "Show more players", defensive stats | built |
| Basketball: cards after scores, steals, blocks | built |
| Basketball: reach-ins, post-ups, jump shots, fadeaways, dunks, alley-oops, layups, reverse layups, deflections | built, chosen by the men's ratings; alley-oops not filmed close up |
| Basketball: out of bounds and inbounded | built |
| Hockey: hits on the glass, puck over it and off it, caught puck | built: two hits in three finish on the boards, about three pucks a game leave the rink |
| Hockey: puck's boost, saves | fixed: a loose puck only slows; a held save is held |
| Hockey: other stats | built: plus/minus, draws, hits, blocks, takeaways, giveaways, penalty minutes beside the ice time |
| Hockey: penalty box, line changes | built |
| Soccer: throw-ins, ball size, ball over the line, nobody near a foul, slide tackles, foul in the box, flag, near miss, "only the keeper" | built |
| Soccer: standing still, ball doing odd things | fixed where found (a ball now runs on past the line instead of stopping dead). By eye |
| Soccer: corner flag | better for two of three clubs filmed (Burnley 2.0 to 1.6 m, Arsenal 6.9 to 2.1 m), Southampton 4.9 to 5.8 m |
| Soccer: lunges, barges, aerial duels, skill moves, passing kinds | built: 26 to 34 take-ons a match (4 before) |
| Soccer: always shoot from a free kick just outside the box | not as asked: whether a shot comes is the engine's, so fouls right in front are drawn wider or deeper instead |
| Baseball: swing, stride | built from recorded movement; first base in 4.3 s |

## Added 25 December, from the trailer

| Note | State |
|---|---|
| The home run swing looks weird | fixed in the game: the hit was turning the batter as if he had thrown the ball |
| Celebrations are awkward, just jumping up and down | rebuilt in all seven: spike, knee slide, one-knee glide, arms round the scorer |
| Weather fix, and a game in the snow | on; snow lies and falls in 3D |
| Football's build-a-team page is crowded | TO DO: switch between offense and defense |
