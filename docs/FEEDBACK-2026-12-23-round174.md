# Round 174 feedback (23 Dec 2026): Ian's own play test, and three testers

Played on the released round 174 (`63070457`, engine 59). State is one of: open, reproduced, fixed, not a fault, needs Ian.
A state only changes on a run or on film, never from reading code.

## Ian

### Overall
| # | What Ian saw or asked | State |
|---|---|---|
| O1 | Player photos on first login still look 2D, not the updated ones | fixed: photos were behind the 3D match switch, which starts off; now on from the first screen in all seven (three-d-default) |
| O2 | Midfield logos could look cooler | fixed: club badge with ring, name and letters in every sport |
| O3 | Players should get a rating out of 10 for each game | fixed: marks out of 10 in every box score |
| O4 | Commentary calling the action, in a voice that sounds good, not a computer voice | built: recorded commentator in all seven, own switch; how natural it sounds is for Ian to judge |
| O5 | Sound is still weird: like wind most of the time except when the crowd cheers | fixed: recordings of real grounds under the game, bigger at a score |
| O6 | Should 3D be the default? | needs Ian. Recommended: 3D by default on computers, 2D by default on phones until it has been tried on real ones |

### Football
| # | What Ian saw or asked | State |
|---|---|---|
| F1 | MAJOR: quarterbacks look like they throw underhand or sidearm | fixed: overhand throws |
| F2 | Team punted from the opponent's 15. Recurring | fixed with the new engine only (built, waiting on Ian to switch it on) |
| F3 | Kicker not directly behind the holder on field goals and extra points; doesn't look like a kick | fixed: kicker lines up behind the holder and meets the ball |
| F4 | No big hits | fixed: big hits take the runner off his feet |
| F5 | A runner sometimes stops and falls instead of being tackled on the run | fixed: tackles on the run |
| F6 | Penalties should be against a named player | fixed: flag, official and a named man |
| F7 | Defenders sometimes run away from the ball carrier (seen on a touchdown run) | fixed: pursuit runs at the ball |
| F8 | Teams should be able to set a playbook for a game | built: 8 offensive and 6 defensive playbooks; the shapes show now, the effect on results with the new engine only (built, waiting on Ian to switch it on) |
| F9 | "The leaders" shows team stats; "Every player" shows only some, sorted by missed tackles. Tackles, sacks, picks, forced fumbles matter more | fixed: "Team stats" and players by tackles, sacks, interceptions; tackle counts with the new engine only (built, waiting on Ian to switch it on); forced fumbles still not in the live list |
| F10 | Opponent down 2 late in the fourth quarter did not go for two | fixed with the new engine only (built, waiting on Ian to switch it on) |

### Basketball
| # | What Ian saw or asked | State |
|---|---|---|
| B1 | Full game: no inbound passes, no bringing the ball up | fixed: inbounds and bringing it up, uncut at Normal in 3D |
| B2 | Show the shooter's free throw percentage | fixed: percentage at the line |
| B3 | After a notable play, flash up the player's picture and line for the day | fixed: card with photo and the day's line |
| B4 | "Turnover" should say steal or block when it is one | fixed: steal or block, by name |
| B5 | Tip-offs, and jump balls on occasion | fixed: tip-offs and held balls |
| B6 | Not every foul seems to be shown in full game | fixed: every foul whistled (bb-fouls) |
| B7 | Breakaways: the runner pauses and everyone catches up | fixed: breaks at full stride |

### Hockey
| # | What Ian saw or asked | State |
|---|---|---|
| H1 | Players freeze with the puck; real ones stickhandle | fixed: stickhandling |
| H2 | Puck carried between the legs, not out in front | fixed: puck out in front |
| H3 | Not enough passing back and forth, at speed | fixed: quick passing by the side's system |
| H4 | Text says off the post, replay does not show it | fixed: a shot said to go in off the post does |
| H5 | Cuts to a new scene instead of playing on, even in full game | fixed: Normal in 3D is the whole game uncut |

### Soccer
| # | What Ian saw or asked | State |
|---|---|---|
| S1 | One on one in the box, passed it backwards | fixed: he shoots or squares it |
| S2 | Players dawdle, worst near goal | fixed: urgency near goal |
| S3 | "Every player" cannot be scrolled down (other games too?) | fixed: the list scrolls, all sports |
| S4 | No headers seen; also chest, knee, the odd bicycle or scissors kick | fixed: headers, chest, thigh, volleys, rare overhead kicks |
| S5 | Ball does not follow physics: no bounce, odd turns | fixed: bounce, roll and spin in the full match |
| S6 | Ball occasionally moves around at random | fixed with S5 |

### Baseball
| # | What Ian saw or asked | State |
|---|---|---|
| M1 | Pitcher's head appears to come off while pitching | fixed |
| M2 | Necks look wrong (batter and pitcher, maybe others) | fixed |
| M3 | A triple doesn't look like one; some doubles look like outs | fixed: fielders reach the ball in the time the runner needed |
| M4 | Fielders look like they throw underhand | fixed: overhand |
| M5 | Are passed balls, wild pitches and pick-offs in the game? | they were not. Built with the new engine only (built, waiting on Ian to switch it on) |
| M6 | Batters missing part of an arm when holding the bat | fixed: both arms and hands on the bat |
| M7 | No name on the back, at least the pitcher's | fixed: names on backs |
| M8 | Arms disappear when running to home, maybe other bases | fixed: a bad movement recording used for every sprint in all seven sports |

## Testers (Grokbot, Instinct, Muse)
| # | Claim | State |
|---|---|---|
| T1 | Page jumps between plays | reproduced: football 164 px, baseball 689 px, basketball 33 px |
| T2 | Out of the Champions League reads "out of the FA Cup" | in the code, not yet run |
| T3 | Win chance disagrees between hub, bar and chart | not a fault: 35 of 35 games agree; the chart shows the home side |
| T4 | Dynasty > You has no Games button | in the code |
| T5 | Software 3D drops presses or freezes | not reproduced on too few presses |
| T6 | Baseball's past-season list stalls around weeks 13 to 16 | not reproduced: 162 of 162 games drawn in 41 ms at a sixth of this machine's speed, worst scroll frame 28 ms |
| T7 | Hockey glass camera not kept to the next game | not reproduced: the choice is still set in the next game (hockey, soccer); the camera drawn in play was not read |
| T8 | Football clock reads 15:00 in the header, 14:54 in the bug | fixed: the header reads the clock the score bug shows |
| T9 | Basketball fouls, attempts, threes too high; hockey assists; rotation 4-3-1; jersey numbers | open. boxscores.js agrees on pro basketball: threes and top scorers run high, on the released build too |

## Reference footage from Ian (23 December, evening)

Watched as stills in the browser, nothing downloaded; used to study movement and presentation only. None of their brands, logos or art go into ours.
Sources: FC 27 (hnfrQJbpjQg), NBA Live 27 (qWCm8hrazjo), NHL 27 (5H0OB9hkLe4), Madden 27 (r3Zk70kizyw), College Football 27 (gcYqwhaQL30), MLB The Show 26 (W91jlBOD2-0), NBA 2K27 (EDhwrj9eoOU), College Hoops 2K26 (bsri7RstDpg), and two browser hockey clips (x.com/Rubzem 2135524414813004248 and 2135879545454825812).

Ian on the NHL one: "You can also see in the NHL video how playstyles impact a game as they should for our games."

| # | Sport | What theirs does and ours does not | State |
|---|---|---|---|
| V1 | Hockey | A team's system shows on the ice. Ours (forecheck, trap, cycle) scales the shots and the full-match drawing never reads it: every side forechecks in one shape | built, not released: same game and puck, men round the puck deep in the other end 3.3 for a forecheck and 1.6 for a trap; across centre ice 2.8 and 4.0; `test/hk-styles.js` |
| V2 | Hockey | Skaters low, blade and puck out in front; bright ice that mirrors the boards, a lamp glare, markings under it; big centre logo; stick held out toward the lane | done, except the men are still a little small |
| V3 | Hockey | Bench full of men seen from behind, glass with the crowd against it | done |
| V4 | Soccer | Crisp mowing bands; a darker crowd that does not fight the players; photographers, stewards and ball kids round the pitch | done |
| V5 | Basketball | Full-colour apron with lettering, big centre logo (Ian's O2), near row seen from behind; a break strung out down the floor at full stride | done |
| V6 | Football | Down and distance painted on the grass; end zone lettering and logo; full sidelines with a chain crew; the camera behind the quarterback | done: down and distance on the grass, end zones, sidelines, chain crew, the camera behind the quarterback |
| V7 | Football | Playbooks with drawn plays (Ian's F8) | done (F8) |
| V8 | All | Style should be readable by watching in every sport: check each one the way V1 was | done: tests that a plan can be seen in hockey, basketball and soccer; playbooks in football |
| V9 | Baseball | Batter's hands together at the back shoulder with both elbows in view (Ian's M6); a name card with the season line for each hitter | done |
| V10 | Basketball | Whole bench along the side, coaches standing, men drawn larger; college: tournament floor and boards in March, the low camera behind the basket at the line, a ticker of other scores | part: benches, coaches and bigger men done; March floor and other scores not |
