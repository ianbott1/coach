# Grokbot's round 21 report, triaged (22 December 2026, branch `playtest-3d`)

Its scores: 223.5 of 350 (+2.0). Pro basketball lost 2 for "The last home game" locking a career. Its machine has no graphics chip, so it
played in 2D and its 3D section is a roadmap, not a playtest. "Ian" beside an item means he asked for it too.

## Tier 1: faults
| What it reported | What a run showed | State |
|---|---|---|
| "The last home game": Carry on does nothing (pro basketball) | Not reproduced as a lock (41+ states, scripted and with a real mouse). The press that raised the farewell was thrown away, so Carry on closed the card and nothing moved | Fixed: it goes on with the press (`signingPlay`) |
| The farewell comes before the Wild Card game | True: a home play-off was still possible | Fixed: pro farewells wait for the season's end |
| Names on game pages are plain text (0 of 70 open) | True | Fixed: box, top performers and the words above. 82 pressed in seven games, 82 opened (`tools/measure/names-back.js`) |
| BACK loses your place | True | Fixed: 117 of 117 returns to the same page within 20 px, rosters included |
| "The stronger plan before the game" contradicts the hub | True: the card ranks no plan and the line did | Fixed: it names your plan and ranks nothing (`test/plan-line.js` fails if it ever does) |
| Season 1 games undiscoverable | True: an unlabelled icon | Fixed: "Games" on each Dynasty row, "Past seasons" under Scores |
| A GOAL! banner over the decision panel | True | Fixed: taken down when a call comes up |
| Win chance: 81 against 91, hub 45 against bar 51 | Not reproduced: 56 of 56 games agree on card, bar and chart (four sports, all plans) | Watch |
| GAME PAGE opened the wrong game (Miami v Kansas) | True, and wider. This season, college basketball: 3 of 430 postseason games (two teams that met in a conference tournament and again in March). Past seasons, on the live pages: baseball 118 of 162, pro basketball 31 of 89, hockey 22 of 89, college basketball 1 of 32 opened another game of the same two teams | Fixed: 0 wrong in seven games (`gpKeyFor`, `archGame`; `tools/measure/key-opens-its-game.js`) |

## Tier 2: watching (its roadmap)
| Item | State |
|---|---|
| Cameras you choose, remembered (also Ian's list) | Built: TV, sideline, behind the goal, high, named for each sport (`m3Pick`). `test/three-d-cams.js` |
| A Replay button with pause, step and angle | Built (`m3Replay`): the match stands still behind it |
| `?3d=soft`, `?3d=1`, a row in Settings, more steps before giving up | Built. Without a graphics chip it draws 1 to 1.5 pictures a second: it runs and it is not watchable |
| Find the ball | A ring under the man on it (high and end cameras only; TV has none, as a broadcast has none), a puck that keeps its size from far off, a trail on a kick |
| Skinned bodies, contact, pre-snap motion, fast breaks, boards, depth of field | Open |

## Found while building it, on the live pages too
- **Football's Pause did not pause.** The play ran on, and Play then skipped to the next drive and dropped the rest of this one (clip 59 to 3,065 ms
  while "paused", then drive 1 to 2). The space bar the same. Fixed for every clip; hockey, soccer, basketball and baseball already held still in the full match.
- **The broadcast camera lost every kickoff**: 3.4 seconds of grass with the ball 20 m up. It goes up with the ball now (`M3.kup`).
- **A replay asked for ran half a second past what had been seen** (this branch only, found in review): it stops at the picture now, and Back to the
  game goes on from the very picture it left.
- A match closed in the middle opened from the start again (Muse). It reopens on the same stretch, score and plan, from "Back to the game"
  (`tools/measure/reload-match.js`; in 3D with the plan changed in the match, five sports: `reload-3d.js`).

## Open: reported, not measured yet
Trade-deadline banner over the cards; soccer paused at 97' after full time; the Season 1 record
shown for a moment in Season 2; SKIP on baseball's intro; Coach's note over hockey's hub card; garbled week 1 scouting text (pro football); a line left
under the captain card; "Skip to next call" wiping a home run banner; buttons that ignore the first press; Signing Day against squad news (Saavedra);
names in pro football's signing feed ("The first deal is signed") and in baseball's trade offers.

Measured, not faults: "Their ask" (pro football) is the offer already chosen and lit when the card opens, so pressing it changes nothing, and the other two
switch; the names in expiring contracts are links already (one of 84 in pro football is not: the kicker in the staff's note).
A second new career begun on the same page numbers its baseball relief pitchers differently from a first; it saves and reloads the same.
