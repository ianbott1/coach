# Round 154: what is proven, and what is not

Written for Ian before the freeze, so the tester note claims only what was measured. Worst first.
The football items are the football session's own words; the weather ones are mine.

## Football

1. **The two-point conversion rate is not fitted to anything.** 0.455 taken from the real college rate and scaled
   by the Elo gap the way fourth down is. From the third overtime it decides college games outright, so it is the
   number with the most weight and the least evidence behind it. All that is measured is that it fires: 42 tries in
   178 overtime games over 4,000, 20 of them good. Nobody has checked what it does to who wins a long overtime.
2. **The pro safety rate is a chosen number.** A possession starting inside its own ten that scores nothing becomes
   a safety at 0.10, giving 5 safeties in 1,035 overtimes over 20,000 games, never compared against the real rate
   per drive. The first version was unreachable and fired 0 times in 4,000 games before it was caught; the branch
   is proven only because the test forces it.
3. **A college third overtime and a pro safety draw NO highlight clip.** Those series appear in the drive chart,
   the box score and the play feed, and nothing is animated in the Full game view. Measured: 6 two-point series
   across 22 overtime games in one replayed college season, so a player will hit this. The clearest known hole in
   round 154's football work.
4. **The ten-minute pro budget is a calibration, not the rule.** Three possessions gives 64 ties in 188 overtimes,
   1.6% of games against a real 0.5%, because the engine's overtime possessions are whole drives with no clock in
   them. It is set to five to hit the real rate. The honest statement is that the TIE RATE is right, not the clock.
5. **The tie is measured on standings, division order, seeding, champion and page errors over seven seasons.** It
   is NOT measured on the dynasty history pages, the board's season grade arithmetic, or the pregame win-chance
   panel, which shows no tie column because that panel is gated on the soccer draws flag rather than the new one.
   If a tie breaks anything it will be in one of those three.
6. **The coached overtime path has never ASKED the player anything.** It is asserted over 400 games a title with
   the first option always taken, because the decision points are driven by regulation drive indexes and do not
   reach past them. A person coaching a game gets the right overtime, but is never offered a call inside it, and
   whether he should be was not measured.
7. **The kicking ceiling moves the clamp only**, keeping the old mean and spread, giving about one made kick of 65
   to 69 yards per 272 pro games. About right by eye, not measured against a real rate of 60-plus attempts.

## Weather, and these are mine

8. **A rewatch drew a clear field while the text above it named snow.** Found by the football session, not by me,
   because my resolver read the live match alone. Fixed: the words and the sky now come from one function and
   cannot disagree, and a wet rewatch paints 96 particles with its tint. Baseball's rewatch found no replayable
   game in the probe, so that leg is soccer-proven only.
9. **A rewatch of an OLDER season would name the wrong sky**, since the year is taken as the season in progress.
   No path reaches one today, because only this season's games are replayable.
10. **Weather is seen on the clip surface and the football field, not on every surface.** Soccer's and baseball's
    `fieldSVG` is dead code and was never skinned; football's is live and takes the SVG layer.

## Soccer

11. **Added time has no 1 to 2 minute floor in practice**, so the base is a shade high: the spread runs 3 to 8 with
    a mean near 4.8.
12. **Added time is played at the end of the match only**, not at the end of each half.
13. **A 0.6% gap between offsides produced and tallied** (10,549 against 10,486 over 2,897 games), inside what a
    stretch boundary explains and not chased.

## The ledger, which did not ship

14. **Most men have no stable id.** `rid` is set in one place, for men loaded from real data; every generated man
    has none. So an event ledger keyed by id identifies some men and not others. The first step for a later round
    is giving every man an id at creation, with a migration for saved careers.

## One decision of Ian's that a tester asked us to reverse

15. **The graded calls now arrive OPEN after a game.** Instinct asked for it ("put the graded calls where they are
    seen"), and it was all seven sports, not the two he played. But round 136's own comment records that the shut
    dropdown was IAN'S decision: "no right/wrong rows after a game, only the dropdown". The change keeps his single
    surface and keeps it collapsible, so nothing is re-added outside the panel, but he should know a tester
    overruled him and it is one word to put back.

## How we found things, which is worth more than any single item here

16. **The count was green and the eye caught it.** Every weather claim was a pixel count: present, heavier when
    worse, deterministic, absent under a roof. All passing. Drawing the real surface and LOOKING showed snow
    falling on a diagonal corridor with a bare stripe through the middle, because two coordinates per flake came
    from hashes of strings differing by one character and so came out correlated. A count of pixels cannot see
    where they are.
17. **The eye overstated and the count corrected it.** The football session looked at the same field, judged that
    the light blue end zone was washing into the snowy grass, and then measured: its separation from the grass
    holds at 85.6 at heaviest snow, and at its worst, 66.2, it is still better separated than the dark navy end
    zone on a perfectly clear day at 51.7. The impression was wrong.
18. **And the pair found a real one together.** The count showed the field whitening 41 to 52% in heavy snow while
    the end zones whitened 1 to 14%, so the snow stopped dead at the goal lines; the eye confirmed it at a glance
    as a pale snowy field between two end zones in full summer colour. The cause is draw order, not colour: the
    end zones are painted after the weather and paint it back off.

    So neither method is the trump card. Tonight each one caught what the other missed, and the two faults above
    would both have shipped under a policy of trusting either alone.

## Two of the triaged stat gaps were already fixed, and one is real but costs a save format

19. **Baseball's "0 for 1" beside "No at bats this season" is FIXED, in round 151.** The card now says "No at-bats
    before today" when a man has batted only in today's game. The triage item was stale; nothing to build.
20. **Hockey DOES have minutes played, on the player page.** Measured over 40 advances: 21 Boston skaters played,
    19 of them carry season ice time, and a sample line reads 294 minutes over 14 games, which the page draws as
    21:00 a game. Two of the 21 carry none, which is worth a look but is not "no minutes played".
21. **CORRECTED. The real gap is ice time in a FINISHED game's box score, and it is CHEAPER than I first said.**
    My first note here claimed it needed either a new slot in the per-game log, which changes glStride and misreads
    every existing hockey save, or a name-to-minutes map on each game at roughly 900KB a season. That rested on a
    probe leg that printed "drives none" and which I never looked into. The leg was wrong, not the engine: I had
    passed the wrong week index. Measured properly, replayGame(game, weekIndex) returns a full 12 drives for a
    finished game.

    So the drives come back. What does not come back is the ice time on them. The minutes are worked out inside
    the lines pass (hockey 10_players.js, gated on engine 34 and up) and written onto drives[0], and the replay
    path never runs that pass, so a replayed game has its drives and no toi. That points at a small change on the
    replay path, with NO save-format change, NO stride change and NO storage cost at all, which is a completely
    different proposition from the one I put in front of Ian an hour ago.

    Not built, because the engine is frozen for round 154. It is a round 155 item and a cheap one. Season ice time
    already exists and is already drawn on the player page, so this is only the per-game column.

## A taste call in the weather that is yours, not ours

22. **Football's end zones now go as pale as the rest of the field in heavy snow.** Before the fix the snow stopped
    dead at the goal lines: the field whitened 47.5% while the end zones whitened 7.7% and 10.9%, a pale snowy
    field between two bookends in full summer colour. That was indefensible and it is fixed; all four strips now
    move together, 42.1% / 47.5% / 37.0% / 42.3%.

    What it costs: at the heaviest snow an end zone's separation from the grass falls to 32.5 for a dark kit and 34
    for a light one, where before it was 142.7 and 85.6. Both club names stay readable and severity 1 barely moves.
    The football session and I both think this is right, because it is what weather doing its job looks like, but
    it is a judgement and you may want the end zones to hold more of their colour. One number in the skin changes
    it.

## The rule the night actually taught us, in the football session's words

23. **A full group is not evidence, because a group is full when SOME of its members ran.** The thing to assert is
    that EVERY member ran. Our old empty-group rule catches a group nobody reached; it does not catch a league
    nobody reached inside a group the other leagues filled. That is why "reach" is now a counted group of its own
    in test/scout-prior.js rather than a printed note: my version printed "never reached a prep card" and carried
    on, so football could sit out the test entirely while the group still read 5 and the file still said MATCH.

24. **Three checks tonight said nothing while testing nothing, and not one was found by the check itself.** My
    scouting test asserted a helper no screen renders and passed while every card lied. The football session's
    playoff check passed a context its loader never exported, silently became a regular-season run, and failed
    loudly with a false result. My scouting test then skipped a whole league in silence. Every one was caught by
    something OUTSIDE the check disagreeing with it. Neither of us can prove the rest of the suite is free of the
    same thing, and that is the honest version of it.

## Old careers: proven on the frozen build, and one string moved

25. **Old careers hold.** The published build (main, engine 52) and the round 154 build were both built on this
    machine and fingerprinted field by field at engines 52, 51 and 50, all seven games, 21 pairs. Fifteen are
    IDENTICAL in every field. No game result, record, poll, champion or leader moves anywhere, in any sport, on
    any old engine. College football moves `screens` only, which is markup and expected, since round 154's UI work
    is not engine-gated.

26. **The one real movement: pro football's Super Bowl is renamed in old careers too.** Its `post` hash moves on
    all three old engines, and `post` hashes home, away, both scores and the game's TITLE. Every score and the
    champion are identical (Detroit, Super Bowl 34-44, all thirteen playoff games the same). The only difference
    is the name: the published build calls it Super Bowl LXII and round 154 calls it LXI. Football's numbering fix
    is not engine-gated, so a tester with an engine 52 career will see their Super Bowl renumbered. The new number
    is the right one, which is why the fix was made, but IAN SHOULD KNOW a past season's title changes under an
    existing career rather than only new ones.

27. **tools/fp-compare.py reported four of those files as MISSING/ERROR when they were identical.** Baseball at 50
    and 51 and soccer at 50 and 51 all parse and all match; its reader failed on them. A false negative in the
    tool that checks the engine rule is worth more care than most, so trust a hand comparison until it is fixed,
    and do not read its MISSING/ERROR as a difference.

## The one thing in round 154 I would look at next, and it is not what the tier called it

28. **SETTLED, at three times the sample. Soccer's late-career win spread narrows, and ROUND 154's ADDED TIME
    is the cause, not round 153's weather.** I attributed this twice from four-career runs and was wrong both
    times, first blaming both rounds evenly, then "correcting" that to blame the weather. Four careers is too
    noisy to attribute anything: at that size the early figure wandered between 6.1 and 7.1 and I read the wander
    as a finding.

    Twelve careers, the test's own reported numbers. Engine 52 is the published build; 53 and 54 are the SAME
    round 155 build with ENGINE_NOW forced, so the only difference between those two is the engine gate:

        engine 52 (published)   early 6.2   late 5.4   ratio 0.881
        engine 53 (weather)     early 6.3   late 5.4   ratio 0.868
        engine 54 (added time)  early 6.2   late 5.1   ratio 0.821

    Early-career spread is flat across all three, 6.2, 6.3, 6.2. Weather moved the ratio by 0.013, which is
    nothing. Added time moved it by 0.047, and it did so entirely by narrowing the LATE figure, 5.4 to 5.1, about
    6%. That is the whole effect, and it is mechanical rather than mysterious: more minutes at the end of a match
    means more late equalisers, and a late equaliser takes points off the better side more often than it gives
    them.

    **Every build passes the band at twelve careers** (0.881, 0.868, 0.821 against a floor of 0.800). The band
    misses that started this, including round 154's 0.799, were sample noise at four careers, on the published
    build as much as ours. Nothing here needs fixing, and no band should be touched.

    What it is worth knowing for the next round: added time flattens the late-career table by about 6%, and a
    third change pushing the same way would start to matter. Goals a match went from 2.60 to 2.72 against a 2.67
    target in exchange, which is the trade Ian asked for.

29. **That test is not a clean pass or fail, so do not read a single run of it either way.** The PUBLISHED build
    fails two soccer bands on both seed sets I tried: starters' 99th percentile at -4.3 and -3.1 against a -3..3
    band, best player at -4.3 against -4..4, and scoring a game at 0.949 against a 0.95 floor. Engine 53 fails the
    very band round 154 was accused of, 0.789, on seeds 8 to 11. Which band fails depends on the seed, on every
    build including the one that is live. I have deliberately NOT widened any band to make round 154 pass, and I
    have NOT added it to known-failures, because that would bury item 28.

## Snow with the players on, which is the check that was still missing

30. **Snow WITH the players on reads fine, and this is now done rather than assumed.** Every earlier weather check
    was a pixel count, and the one visual pass I had done was of an EMPTY pitch: no ball, no players, no
    scoreboard. That is not the question. The question is whether you can follow the play in a blizzard.

    Drawn through the app's own path (hlDraw on a real clip from a real match) at snow severity 2, with twenty-two
    players on: every shirt number and every name is legible, the two kits stay apart, both goalkeepers stand out
    against the pale ground, and the flakes fall over the play without settling on anyone. The GOAL! overlay reads
    normally. Ian has the shot, next to the same clip in clear weather.

    It took three wrong probes to get there. The first drew a clip that rendered nothing, the second never found a
    frame with players in it, and the third failed to capture the canvas it had just drawn. The first two reported
    "no players" in a way that could easily have been written up as "checked".

    Still NOT looked at with players on: baseball, and football's yard-numbered field, which the football session
    measured for contrast but nobody has viewed mid-play.

## I claimed the known-failures list was wrong. It is right, and I was wrong.

31. **WITHDRAWN AND CORRECTED. Items 31 to 36 as first written were false, and I had pushed them as "the headline
    finding of the night".** I ran each test with a directory as argv[2]. In all four of them argv[2] is `only`, a
    LEAGUE FILTER. A path matches no league, so every case was filtered out and the test exited reporting success
    over nothing: hl-hurt printed one bare "MATCH", boxscores printed "0 checks", game-page printed every count at
    zero. I read those as "passes alone on both builds" and built a conclusion on them.

    Re-run exactly as the tier runs them, no argument and the build by environment only, ALL FOUR fail on the
    PUBLISHED build:

        hl-hurt.js     MISMATCH   baseball: 30 games, 0 with someone hurt, 273 clips
        polish.js      MISMATCH   1 check failed, 68 lines of real output
        boxscores.js   MISMATCH   6 of 51 checks. Not "0 checks": 51.
        game-page.js   MISMATCH   7 of 4583 checks (lookup 7 of 1491, body 33, screens 3045)

    So every name on the known list earns its place, the file's rule has been kept, and "7 known" was accurate.
    There is no dead test, game-page is not hiding anything, and the tier is not partly noise. I invented all of
    that from four runs that did nothing, and the warning sign was in my own logs: a 159-second test finishing in
    under a minute with every count at zero.

32. **The one real finding that survives, and it is small.** Given a filter that matches nothing, these tests
    report MATCH rather than failing. boxscores literally prints "0 checks" and then MATCH. That is the rule this
    very file states as item 23, unapplied to the tests themselves: a run that checks nothing must fail, not pass.
    It did not cost anything tonight because the tier never passes a filter, but it is what let my mistake look
    like a result for an hour. A one-line empty guard in each, for round 155.

33. **What this says about me, which Ian should weigh.** The fault was not the wrong flag. It was that I got a
    result that overturned several rounds of other people's work, found it exciting, and wrote it up as a headline
    instead of asking why a test that takes 159 seconds had finished in forty. The advisor caught it from my own
    pasted logs. A finding that says everyone before me was careless deserves more suspicion than one that says
    they were right, not less.

## 34. `tools/measure/nfl-ties.js` fails on the published build too, and pro football makes no ties at all
Round 156, measured three ways. The tool reports `0 ties in 816 games (0.00%)` and then `FAIL 3 seasons produced no
tie at all, so none of this was exercised`, so its 15 checks on a tie standing, showing in the record and not
breaking the seeding are all vacuous.
NOT caused by round 156's clock. Identical on the published build (engine 52), on this build forced to engine 54,
and on this build at 55: zero ties, same MISMATCH, all three.
**CORRECTED, 15 December.** The reason I first gave was wrong. I wrote that overtime is 0.2 to 0.3% of games, so
816 would never show a tie. That figure came from the simmed finish baseline, not from overtime itself.
`tools/measure/fb-overtime.js` measures it directly over 4,000 games: **4.5% reach overtime** (178 games), which is
ten to twenty times what I claimed, so the sample is not the explanation. What that tool also shows is the real
reason: **0 of those 178 ended level**, 0 hit the 24-series cap, and 51 ran past the ten-minute budget. Since round
154 both sides always get the ball (possessions per overtime game {2:127, 4:41, 6:4, 8:4, 10:1, 16:1}), and
overtime keeps going until somebody is ahead, so a tie is close to unreachable BY DESIGN rather than by rarity. The tool is in the same family as hockey's two dead
calibration tools that round 156 fixed: it has been asserting nothing for as long as it has existed.
Left alone deliberately. Making ties reachable is an engine change with its own calibration, not part of this
round, and the honest fix may instead be for the tool to CONSTRUCT a tie rather than wait for one, which is what
this repo's own trap list says to do with a rare case.

## 35. `test/fb-full.js` fails on COLLEGE football, on the published build too
Round 156, measured three ways. `FAIL football-coach.html (Clemson): 24 of 24 drives kept their plays, plays off
the engine's spot 0, score went down 0, final [20,0]; 0 calls shown with the drive up to them`. So the walk is
sound and the fault is narrow: college football drew NO call card at all in that match, while pro football passes
the same check in the same run with one call shown.
NOT round 156's doing, which mattered because `decisionPoint` is shared by both footballs and this round edited it.
Identical failure, same team, same final score, on all three builds: the published build (engine 52), HEAD with
round 156's clock but not its ledger, and the finished round.
One trap worth recording, because it nearly produced the wrong verdict: an earlier line in the same run reads `ok
football-coach.html (Alabama)`, so reading the log before it finished showed a PASS on a different team. The test
walks several teams and only Clemson fails. Read the whole log, not the first college line.
Left for a round of its own. Finding why one team draws no call needs the call-eligibility path walked for that
match, which is its own piece of work, not a line in a frozen round.

## 36. Pro football's receiving yards leader runs far over its band, on the published build too
Round 156. `test/boxscores.js football-coach`: `FAIL receiving yards leader (1,708-1,799; the median of 32 seasons):
2499 (band 1450-2000)`. One check of thirteen; the other twelve pass, both footballs.
NOT round 156's doing. Measured on all three builds: the published build 2533, HEAD with the round's clock 2499,
the finished round 2499. Same check, same direction, about 25% over the top of the band in each.
The two numbers differ a little because the engine change moves pro football's seasons, which is expected and
gated; the FAILURE is in all three.
One trap: `argv[2]` here is a filename PREFIX filter, not a path, so `node test/boxscores.js dist/football-coach-pro.html`
matches nothing and reports `0 checks: nothing ran, so this proves nothing`. That guard is the test being honest,
not a fault. The right form is `node test/boxscores.js football-coach`, which covers both footballs.
Left for a round of its own: pulling the receiving leader back into band is a calibration change to pro football's
passing game, with the usual knock-on to the other twelve checks.

## 37. FIXED in round 159: the live header interpolated while the card quoted the real clock
(The original of this item was written on `round157`, which was cut before the release and is still unmerged, so
it never reached this file. Recorded here whole.)
Round 156 gave pro football a recorded clock and the rewatch showed it. The LIVE header did not: `75_screens.js`
built its time with `fbClock` when a card was up and `fbClockF` otherwise, both interpolations, so the screen and
the card could disagree about the time in the same frame. Measured over 400 games: 418 cards quote a time and the
header agreed with **0** of them.
Now 418 of 418. The card's number is `ctx.sec` (fbClockAt), so it travels on the decision itself, where it exists
exactly when a card is up.
Three things this turned up that reading the code had not:
- `onside`, `defend` and `rest` never go through `decisionPoint`; they are returned straight off the live path as
  `{ask:...}`, which is 278 of the 418. An edit at the decisionPoint call sites alone misses two thirds of them.
- The `rest` card quoted `fbClock(q,i,st.total)`, an interpolation of its own. That is the "11:28 left" I flagged
  as impossible earlier: it is coherent as time left in the THIRD quarter and simply was not the game's clock.
- Where there is no recorded clock, the card and header now share the card's own string, so they agree without
  either claiming a precision neither has.
My FIRST attempt (round 157) read the latest drive's recorded `left` and was reverted: measured, it fired in 35 of
1092 frames, every one at 0:00, because the ask response carries no drives.
`test/fb-headclock.js` is in the fast tier and FAILS on the build before this, 341 of 341 disagreeing. The goldens
cannot see any of this, which is why it went unnoticed: all seven stay unmoved either way.
Gated on `fbClockV()`, so engine 54 is untouched BY CONSTRUCTION and not merely by a walk that never draws this
screen. Both footballs byte-identical at 54.

## 38. RESOLVED, and it was the TEST, not draft night (15 December, round 158)
The 11 failures below are gone and the cause was never in the game. `confirm-taps` opened draft night and then
waited for a Draft button. The draft board, and with it every `[data-dnpick]` and `[data-dnwork]`, is drawn only
while you are ON THE CLOCK (`91_draftnight.js`, `if(D.stop&&!waiting)`). The room opens on the picks BEFORE yours,
offering "Start the draft" (one pick at a time) and "Skip to my pick". The test pressed neither, so it waited for
something that could not be there yet, in a shape that reads exactly like a broken draft night in three games.
Measured, pressing that one button turns 0 Draft buttons into 25 in pro football and 25 in hockey, with 25 Work
out buttons in football and none in hockey, which is correct since hockey has no workouts.
With `[data-dnskip]` pressed first, `node test/confirm-taps.js .` on the root build is `MATCH 195 checks`, every
one passing. So the test now really covers draft night in all three pro games instead of failing before it starts.
My own first probe repeated the same error in miniature: it queried five selectors and missed the two buttons the
room actually offers, which made the room look empty. Query every `data-dn*` in the DOM, not a list you guessed.

## 38a. The original report, kept because the shape is the lesson
Release prep for rounds 153 to 156. `node test/confirm-taps.js .` on the root build: `MISMATCH 11 of 195 checks
failed`. Measured on the published build the same hour: the SAME verdict, 11 of 195, and the same FAIL lines.
So it is pre-existing and none of it comes from these four rounds.
The shapes, both footballs and both basketballs: `workouts missing`, `nothing to draft`, `0 picks recorded after
one`, and `after a reload draft night is {"dn":true,"hand":0,"clock":""}, was {"hand":0,"clock":""}`. They cluster
on draft night and the workouts screen, which suggests one cause rather than eleven.
Not investigated here: it is pre-existing, the release does not change it, and chasing it would have held up the
hand-off. Worth a round of its own, starting with the reload shape, which names the exact key that appears.

## 39. regressions: 11 of its 12 failures are pre-existing, and the twelfth was a stale check
Triaged 15 December against the published build, the way CLAUDE.md asks: only what fails on the new build and NOT
on the old one is this week's doing. Root build MISMATCH 12 of 11350; published build MISMATCH 11 of 11332; the
FAIL lines were compared by name, not by count.

**Pre-existing, on both builds, none of them this week's:**
- `draft night not finished after every pick`, in pro football, pro basketball and hockey. Note this is a
  DIFFERENT check from the confirm-taps one closed in item 38; do not assume item 38 covers it.
- `baseball-coach-pro: the chance shown against the engine over 5 opponents, mean 5.1 points`
- `basketball-coach-pro: a backup 24 worse moved the chance shown 0.261 -> 0.161, the engine's to 0.159`
- `college basketball: promoting the healthy backup cost strength (1703 to 1675)`
- `college football: a milestone under "has fired you"`
- `soccer: 8 reads but 4 lines on the card`
- `soccer: sim-ahead stops start ticked`
- the two starters-average lines, which were a stale check and are fixed (same day, see the commit).

**The only one new, and it was the test:** `football-coach-pro: 8 of 8 late calls without the possessions left`.
It required the literal "Possessions left: N for you, N for them."; round 156 replaced that with the recorded
clock, and `test/fb-clock.js` asserts the opposite, so the two tests contradicted each other. Measured over 300
games: 245 late calls, 245 quoting the recorded clock, 0 with the old wording, 0 with neither. The check takes
either form now.

So nothing in rounds 153 to 156 broke anything regressions can see. The nine real pre-existing items above are
each worth a round; the draft-night one in three sports looks like one cause and would be the place to start.

## 20 December 2026: the "chance shown" items are measured as a HARNESS ARTIFACT, not a defect

The baseball entry here ("chance shown, mean 5.8 points out, worst Cincinnati shows 46%, wins 36%") was re-measured
from scratch with a calibration curve, bucketing games by the chance shown before each game and comparing each
bucket against the realized rate inside it (`tools/measure/bs-calib.js`, `tools/measure/bs-ai.js`).

Games played by the harness's own team came out 8 to 9 points over on nearly every bucket, at any club strength:
Seattle -7.9 in the 45-55 bucket, LA Dodgers -8.3, Cincinnati -12.7, mean absolute gap 9.5 points. But games
between two AI clubs, priced through the SAME `winProb` path, came out at a mean absolute gap of 1.3 points over
4,138 games, with the two largest buckets off by only 0.4 and 1.3 points against standard errors of 1.1 and 1.3.

The difference is the harness: it answers every live prompt with `opts[0][0]`, the first option, while every AI club
chooses properly, so the club it controls underperforms its projection by a near-constant amount. The shown chance
is not miscalibrated.

The college football entry ("chance shown, mean 0.6 points, worst Notre Dame shows 31%, wins 24%") was then
measured the same way: 3,120 AI-vs-AI games over four seasons came out at a mean absolute gap of 1.5 points, with
the two largest buckets, 717 and 1,357 games, off by only 0.3 and 1.3 points. That sport is calibrated too, and the
Notre Dame case is the same artifact on a 12-game season, where one club's dozen games cannot pin a probability.

Both entries are annotated rather than removed, because one real question remains and it is Ian's to answer:
whether the chance shown should assume the player plays as well as the AI would. That is a design call, not a bug.
