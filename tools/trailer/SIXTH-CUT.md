# The sixth cut: Crunch Time Coach (2 January 2027)

Ian's yes to remaking it: 2 January. New name, new address, the newest scenes. 73 seconds (it was 65). Film from `main` 7a3a845 (engine 60.99998).

Done and seen in the cloud: the opening, the corner name and the ending (`comp.js`), music and sounds at 73 s (`aud.py`), `film.js`'s `st` (a start that goes straight to a moment) and `SOFT`, `scout4.js` (finds the new moves without drawing).

| Seconds | What | State |
|---|---|---|
| 0 to 6 | Owl, CRUNCH TIME COACH. | done |
| 6 to 12 | Pro football: a runner wrapped up and taken down (`N11_hit`, slow), then the touchdown in the snow (`N8_mob`) | new, kept |
| 12 to 18 | Pro basketball: drive and dunk (`N11_drive`), the man who did it (`N8_dj`, must be the same side as the dunk) | new |
| 18 to 24 | Soccer: diving header into the net (`N11_head`), the scorer runs off (same match, same man) | new |
| 24 to 30 | Hockey: shot, net, goalie's head down, celebration. Same four cameras, filmed again: the men move as real NHL men now, so find the goal again | film again |
| 30 to 36 | Baseball: diving catch (`N11_dive`), then a home run (`N8_swing`, `N8_fly`) | new, kept |
| 36 to 42 | College football: broken tackle and score (`N10_crun`), then the fans come over the wall (`N11_storm`) | kept, new |
| 42 to 48 | College basketball: a three from catch to net, the celebration | film again |
| 48 to 56 | The big nights, two seconds each: Selection Day, All-Star night, the press room, cutting down the nets (`big_*`; `big_press` has to be written) | new |
| 56 to 62 | Build the team, make the calls (a real decision card on the screen: `ui/w_call.png`), develop your players | one new |
| 62 to 73 | All seven owls, BUILD YOUR DYNASTY. FREE IN YOUR BROWSER. CRUNCHTIMECOACH.COM | done |

Rules
- Every seed plays another match on a new engine: look at the old shots before keeping them (`cuts.json` is a first guess for the new ones).
- No real school, club or league name readable on a board, a floor or an end zone, where another moment or angle avoids it. The boards round the ground can be changed while filming only (`nm=` in `97_match3d.js`). Say what is left. It says Selection Day, never Selection Sunday.
- No mascots.
- One play told from start to finish in each sport. Look at the ball in every contact sheet. Ian disliked: cuts inside a play, a runner nobody touches, a stuttering swing, a break in the music.
- Kit numbers on the owls are drawn in a serif face when the font is not there yet: check them.
