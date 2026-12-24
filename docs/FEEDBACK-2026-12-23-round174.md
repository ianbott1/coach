# Round 174 feedback (23 Dec 2026): Ian's own play test, and three testers

Played on the released round 174 (`63070457`, engine 59). State is one of: open, reproduced, fixed, not a fault, needs Ian.
A state only changes on a run or on film, never from reading code.

## Ian

### Overall
| # | What Ian saw or asked | State |
|---|---|---|
| O1 | Player photos on first login still look 2D, not the updated ones | open |
| O2 | Midfield logos could look cooler | open |
| O3 | Players should get a rating out of 10 for each game | open |
| O4 | Commentary calling the action, in a voice that sounds good, not a computer voice | open |
| O5 | Sound is still weird: like wind most of the time except when the crowd cheers | open |
| O6 | Should 3D be the default? | open |

### Football
| # | What Ian saw or asked | State |
|---|---|---|
| F1 | MAJOR: quarterbacks look like they throw underhand or sidearm | open |
| F2 | Team punted from the opponent's 15. Recurring | open |
| F3 | Kicker not directly behind the holder on field goals and extra points; doesn't look like a kick | open |
| F4 | No big hits | open |
| F5 | A runner sometimes stops and falls instead of being tackled on the run | open |
| F6 | Penalties should be against a named player | open |
| F7 | Defenders sometimes run away from the ball carrier (seen on a touchdown run) | open |
| F8 | Teams should be able to set a playbook for a game | open |
| F9 | "The leaders" shows team stats; "Every player" shows only some, sorted by missed tackles. Tackles, sacks, picks, forced fumbles matter more | open |
| F10 | Opponent down 2 late in the fourth quarter did not go for two | open |

### Basketball
| # | What Ian saw or asked | State |
|---|---|---|
| B1 | Full game: no inbound passes, no bringing the ball up | open |
| B2 | Show the shooter's free throw percentage | open |
| B3 | After a notable play, flash up the player's picture and line for the day | open |
| B4 | "Turnover" should say steal or block when it is one | open |
| B5 | Tip-offs, and jump balls on occasion | open |
| B6 | Not every foul seems to be shown in full game | open |
| B7 | Breakaways: the runner pauses and everyone catches up | open |

### Hockey
| # | What Ian saw or asked | State |
|---|---|---|
| H1 | Players freeze with the puck; real ones stickhandle | open |
| H2 | Puck carried between the legs, not out in front | open |
| H3 | Not enough passing back and forth, at speed | open |
| H4 | Text says off the post, replay does not show it | open |
| H5 | Cuts to a new scene instead of playing on, even in full game | open |

### Soccer
| # | What Ian saw or asked | State |
|---|---|---|
| S1 | One on one in the box, passed it backwards | open |
| S2 | Players dawdle, worst near goal | open |
| S3 | "Every player" cannot be scrolled down (other games too?) | open |
| S4 | No headers seen; also chest, knee, the odd bicycle or scissors kick | open |
| S5 | Ball does not follow physics: no bounce, odd turns | open |
| S6 | Ball occasionally moves around at random | open |

### Baseball
| # | What Ian saw or asked | State |
|---|---|---|
| M1 | Pitcher's head appears to come off while pitching | open |
| M2 | Necks look wrong (batter and pitcher, maybe others) | open |
| M3 | A triple doesn't look like one; some doubles look like outs | open |
| M4 | Fielders look like they throw underhand | open |
| M5 | Are passed balls, wild pitches and pick-offs in the game? | open |
| M6 | Batters missing part of an arm when holding the bat | open |
| M7 | No name on the back, at least the pitcher's | open |
| M8 | Arms disappear when running to home, maybe other bases | open |

## Testers (Grokbot, Instinct, Muse)
| # | Claim | State |
|---|---|---|
| T1 | Page jumps between plays | reproduced: football 164 px, baseball 689 px, basketball 33 px |
| T2 | Out of the Champions League reads "out of the FA Cup" | in the code, not yet run |
| T3 | Win chance disagrees between hub, bar and chart | not a fault: 35 of 35 games agree; the chart shows the home side |
| T4 | Dynasty > You has no Games button | in the code |
| T5 | Software 3D drops presses or freezes | not reproduced on too few presses |
| T6 | Baseball's past-season list stalls around weeks 13 to 16 | open |
| T7 | Hockey glass camera not kept to the next game | open |
| T8 | Football clock reads 15:00 in the header, 14:54 in the bug | open |
| T9 | Basketball fouls, attempts, threes too high; hockey assists; rotation 4-3-1; jersey numbers | open |

## Reference footage from Ian (23 December, evening)

Watched as stills in the browser, nothing downloaded; used to study movement and presentation only. None of their brands, logos or art go into ours.
Sources: FC 27 (hnfrQJbpjQg), NBA Live 27 (qWCm8hrazjo), NHL 27 (5H0OB9hkLe4), Madden 27 (r3Zk70kizyw), College Football 27 (gcYqwhaQL30), MLB The Show 26 (W91jlBOD2-0), NBA 2K27 (EDhwrj9eoOU), College Hoops 2K26 (bsri7RstDpg), and two browser hockey clips (x.com/Rubzem 2135524414813004248 and 2135879545454825812).

Ian on the NHL one: "You can also see in the NHL video how playstyles impact a game as they should for our games."

| # | Sport | What theirs does and ours does not | State |
|---|---|---|---|
| V1 | Hockey | A team's system shows on the ice. Ours (forecheck, trap, cycle) scales the shots and the full-match drawing never reads it: every side forechecks in one shape | built, not released: same game and puck, men round the puck deep in the other end 3.3 for a forecheck and 1.6 for a trap; across centre ice 2.8 and 4.0; `test/hk-styles.js` |
| V2 | Hockey | Skaters low, blade and puck out in front; bright ice that mirrors the boards, a lamp glare, markings under it; big centre logo; stick held out toward the lane | open |
| V3 | Hockey | Bench full of men seen from behind, glass with the crowd against it | open |
| V4 | Soccer | Crisp mowing bands; a darker crowd that does not fight the players; photographers, stewards and ball kids round the pitch | open |
| V5 | Basketball | Full-colour apron with lettering, big centre logo (Ian's O2), near row seen from behind; a break strung out down the floor at full stride | open |
| V6 | Football | Down and distance painted on the grass; end zone lettering and logo; full sidelines with a chain crew; the camera behind the quarterback | open |
| V7 | Football | Playbooks with drawn plays (Ian's F8) | open |
| V8 | All | Style should be readable by watching in every sport: check each one the way V1 was | open |
| V9 | Baseball | Batter's hands together at the back shoulder with both elbows in view (Ian's M6); a name card with the season line for each hitter | open |
| V10 | Basketball | Whole bench along the side, coaches standing, men drawn larger; college: tournament floor and boards in March, the low camera behind the basket at the line, a ticker of other scores | open |
