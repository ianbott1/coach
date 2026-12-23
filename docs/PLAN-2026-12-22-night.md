# The night of 22 December 2026 (22:10 to 10:00): seven games you would believe

Ian: "come up with a game plan for the next ~12 hours for you to work independently on. I especially hope to make sure the 3D games are fully
realistic - perhaps doing loops of testing out full games and making sure everything looks like a real life game and that all features and details
are covered - and then building to improve it."

**The headline: men who move like men.** Their joints are posed by formulas today, which is the root of walking, sliding and stiffness. Tonight
the joints already drawn are driven by motion: recorded from real people if Ian has said yes to the download, better built by hand if not.
His ratings decide which clip a man gets and how well he does it: speed the stride and its rate, agility how sharp the cut, leaping the height.

**The loop, for each sport:** film one WHOLE game on the broadcast camera at real speed, look at it in strips, and score it out of 10 on a written
list. Count the real events the picture ever shows (fair catch, free throw, corner, line change, double play). Build the worst three. Film
the same game again, same seed; it goes in only if it scores higher. Round again.

| Target | What |
|---|---|
| 22:10 | Close tonight's tests. Whole games filmed in all seven, scored, events counted: the baseline |
| 23:30 | **Motion, part 1, every sport**: walk, jog, run, sprint, cut, hard stop, backpedal, side shuffle, jump |
| 01:30 | **Motion, part 2, by sport**: dribble, crossover, spin, jump shot, layup, free throw; pitch, swing, bunt; football throw and catch; soccer kick |
| 03:30 | Loops, worst score first, about 45 minutes each. By hand, since no recording covers them: hockey skating and checks, football tackles and piles, goalkeepers, slides |
| 09:00 | Second whole-game pass over all seven, scored again; the worst thing left gets built |
| 10:00 | Before and after films, both score tables, one test pass, `dist/try10`, the report |

Candidates (the baseline decides): football: pre-snap motion, kinds of tackle, piles, fair catch, huddle to line. Basketball: spacing, fast breaks,
rebounds fought for, dead balls. Hockey: boards, line changes, a puck you can follow, power play shape. Soccer: ball at the foot, headers, a line that
moves together. Baseball: relays, slides, double plays, the ball's flight and the fielder's route.

Targets, not stops: a piece that is not good enough goes on, a finished one starts the next. No freeze.

**Safe to wake up to:** new motion sits behind a switch until its film beats the baseline. A commit at every working step. `dist/try9` is not touched.
`dist/try10` is cut only from a build that scores higher. Engine stays 59: results do not change. Nothing pushed, merged or published.
Two browsers, eight processes.

**Default on the download:** no answer means built motion. Nothing waits for it.

**Credit for the motion:** CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, created with funding from NSF EIA-0196217. Taken as 233 `.fbx`
clips (31.6 MB) from huggingface.co/datasets/gbionics/cmu-fbx at revision d18e9d3d14c08318eaa6c0602a6ead7fac40e58c. Only the baked joint
angles are in the source (`src/core/97_gait3d.js`, `src/core/97_moves3d.js`), made by `tools/motion/bake_*.py`.
