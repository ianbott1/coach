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

28. **Soccer's late-career win spread has drifted down across rounds 153 and 154, and that is worth more than the
    band the tier flagged.** The tier reported "1 band out", soccer's late/early wins spread at 0.799 against a
    floor of 0.800, which looks like a rounding miss. Measured properly it is neither noise nor a round 154
    regression on its own:

        seeds        published (52)   engine 53   engine 54
        0 to 3           0.874          0.825       0.799
        4 to 7             -            0.917       0.887
        8 to 11          0.880          0.789       0.772

    Each round narrows it a little, about 0.02 to 0.03 at a time, and the distance from the PUBLISHED build to
    now is about 0.09, which is not a rounding miss. Round 153's weather and round 154's added time both move it
    the same way. Nothing here says the game is worse, and more goals a match is what Ian asked for, but a league
    whose spread of wins keeps tightening late in a career is the shape of careers becoming less competitive over
    time, and it is a trend rather than a blip.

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

> **UNVERIFIED, BEING RE-RUN (items 31 to 36). Do not act on these.** I ran each test with a directory as
> argv[2]; the tier runs them with no argument. The logs show the runs did no work: hl-hurt printed a single
> "MATCH" where it prints a line per game, boxscores printed "0 checks", game-page finished with every count at
> zero. So the "MATCH on both builds" rows below are most likely tests that ran nothing, not tests that passed,
> and the conclusions drawn from them are not supported. Being re-run exactly as the tier runs them.

## The known-failures list is wrong, and one entry has been hiding a dead test since round 153

31. **Two of the three round 153 entries do not belong there, measured one at a time on both builds.** The file's
    own rule is that a name on it "must have been seen failing on the released build". That rule is not being kept,
    and the effect is that a tier can print "7 known" over something nobody has checked.

        call-pixel.js   published MISMATCH, 2 failed   CORRECTLY listed, a real failure on the live build
        hl-hurt.js      published MATCH, ours MATCH    WRONGLY listed: it passes alone on BOTH builds
        game-page.js    published MISMATCH, ours MISMATCH, and every count zero on both

32. **hl-hurt only fails inside a tier.** Alone it MATCHes on the published build and on ours. That is the trap
    CLAUDE.md already records for hk-ot: a browser test run beside others gets a starved render loop and reports
    what looks exactly like a regression. It does not belong on the known list at all; it belongs on the run-alone
    list beside hk-ot.

33. **game-page is a dead test, and this is the fourth of its kind tonight.** On BOTH builds it reports "the lookup
    check never ran (lookup 0, clicked 0, body 0, season2 0, screens 0)". Every count is zero, so it is not failing
    a check, it is running none. It has sat on the known list since round 153 looking like a known behavioural
    failure, which means "every played game opens its own page" has in truth been unchecked since then. That is
    exactly the shape of item 24, and it is the one that found a real hole: this test exists because round 137 found
    31 bowl cards and 27 playoff cards carrying no button at all, and nothing has verified that since round 153.

    NOT fixed tonight, because fixing it means finding out what it is really meant to reach and that is a build, not
    a note. It is the first item of round 155, ahead of the cup wording.

## The headline finding of the night: the gate is partly noise, and the known list legitimises it

34. **The headline. Of tonight's seven "known failures, not investigated", only two are known failures.** Each was
    run ALONE against the published build and against ours. The line the tier prints is not true:

        call-pixel.js    published MISMATCH (2 failed)        a real failure on the live build. Correct.
        injury-games.js  published MISMATCH (1114 failed)     a real failure on the live build. Correct.
        polish.js        MATCH on published, MATCH on ours    passes alone on both. Fails only in a tier.
        boxscores.js     MATCH on published, MATCH on ours    passes alone on both, AND runs 0 checks.
        hl-hurt.js       MATCH on published, MATCH on ours    passes alone on both. Fails only in a tier.
        game-page.js     MISMATCH on both, every count zero   runs no checks at all, on either build.
        fit.js           not checked

    So three tests fail ONLY inside the tier, and two run no checks whatever. Four of the seven have been waved
    through under a line that says someone checked them against the live build. Nobody had.

35. **And the tier throws away the evidence.** run-all.js writes `timings.json` and nothing else: a failing test's
    own output is discarded. So "known, not investigated" cannot be investigated afterwards, by me or by anyone.
    The only way to find out why polish failed tonight at 284s is to run the whole thing again. That is why four
    failures could sit behind one reassuring line for several rounds.

36. **What this costs Ian, plainly.** He pays about 80 minutes for a tier whose headline number includes three
    results that are not findings and two tests that check nothing, and the list that is supposed to separate real
    from known is itself unverified. The two real ones are real and both are old. Round 155's first job is not the
    cup wording: it is to keep each failure's output, re-verify every name on the known list against the published
    build, and move the ones that only fail under load onto the run-alone list beside hk-ot. Until that is done,
    read "N known" as "N unexamined".
