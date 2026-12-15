# OVERNIGHT PLAN, 14 December 20:35 to 15 December 08:00. Clock, scope and defaults.

HEADLINE: **ROUND 154, ENGINE 54, THE MATCH RECORD IS ONE LEDGER.** Both testers put this at the top of their
lists this evening, independently, and round 153's own tier found the same fault from the other end. The game
already simulates events honestly; what is broken is that the screens do not all read from them. That is the build.

Defaults while Ian sleeps, so nothing waits on him:
- Work on round154, branched off round153. NEVER merge, never push main, never release. Those stay Ian's.
- Four workers, four browsers (CLAUDE.md records Ian's own 14 December decision; the heartbeat text still says two).
- Nothing runs beside a tier. Nothing is written to dist/ once a tier has started.
- Every background wait carries a timeout. Every claim comes from a run, never from reading code.
- If a phase overruns, DROP SCOPE FROM THE BACK, never the freeze and never the tier.

THE CLOCK
- 20:35-22:00  Phase 1, the spoiler fix, all seven. Instinct's #5, aimed at round 152, which we have merged and
  testers are playing. The board's two numbers are the only score surface that ignores live.hold: the clock, the
  stats strip and the momentum bars all honour it. One line per sport file. test/board-hold.js is written and its
  BEFORE run is going now, so the fix has a number on both sides.
- 22:00-02:00  Phase 2, THE LEDGER. _creditV4 (80_season.js:140) is teamLines' only caller and it hands over the
  LIVE roster, so on reload a past match is recredited against today's squad and a man sold in January stops having
  played in October. Fix: the game's own record carries the men who played, by something stable, not by roster
  slot. Then the stat gaps that are the same fault seen from the screens: football credits no man a TACKLE MADE
  (measured: 0 in six sides, only 5-8 of 20 defenders get any line), hockey has no minutes played, baseball shows
  "0 for 1" beside "No at bats this season".
- 02:00-03:30  Phase 3, soccer. Show the offsides the engine already makes (Instinct measured 3.43 a match produced,
  0 shown, while fouls from the same mechanism do show), and move team stats below, which is Ian's own Tier 3 note:
  "shots and shots on target, corners, fouls, offsides etc are all above right now, i don't read them above".
- 03:30-05:00  Phase 4, freeze, then record all fourteen goldens, then start the ONE tier for engine 54.
- 05:00-08:00  Phase 5, read the tier, fix what is genuinely new, write ARCHITECTURE and the tester note for 153+154.

STRETCH, only if the tier is clean and it is before 04:00: Instinct's #1, both footballs' real overtimes (they
measured 110 of 177 college and 124 of 190 pro OT games ending on ONE possession), plus Super Bowl LXI not LXII and
the 55-yard kicking wall against a real record of 68. If there is any doubt, this becomes round 155 and the night
ends with a clean engine 54 instead of two half-built ones.

At 08:00 Ian should find: round 153 ready to merge as it is now, round 154 built, tested and frozen with its tier
read, both tester notes written, and a plain list of what was dropped and why.

# RESUME

## OVERNIGHT PLAN, 13-14 December 2026. Rewritten at 22:15 after Ian: "The plan seems not nearly ambitious enough, no?"

He was right, and it is the fault CLAUDE.md names: I took a real constraint (the standing order was broken) and let
it become the night's work. A default setting and three dials is plumbing.

**THE BUILD: a real tactical system, engine 51, in all seven. Shape, fit and counter.**

Ian, 0.2: "This team and tactics should be improved across all games and not just soccer it is a key lever in
controlling the game", "There should also be many more tactics that you can set that impact gameplay (as football
manager does)". The aim in CLAUDE.md is to beat Football Manager at bottom-up play, and this is the lever.

**The pattern already exists and is proven: hockey's ice time (engine 28).** `S.deploy` is a coach's own persistent
setting, saved in COACH_FIELDS, recorded per step as a change (`CL.ch`, kind "d") and replayed, which reaches the
SIM through `deployEdge(sea,team)` in `80_season.js:88` and `:160` and carries a real cost through
`deployHazard(t)` in `20_engine.js:308`. The edge is computed from the actual roster: the units' ratings at the
chosen shares against balanced's, less the legs it costs the top unit. That is exactly what a tactic should be, and
six sports do not have it.

So: generalise it. `S.tac`, the same recorded-and-replayed contract, named axes per sport, each option a TRADE with
its edge computed from the roster, and the engine reading the axes where they belong.

| Phase | What |
|---|---|
| 1 | The standing order, finished and measured in all seven. It is the state the system persists in. |
| 2 | **The core contract**: `S.tac` in COACH_FIELDS, recorded per step beside `deploy`, replayed, and `tacEdge` in the two `80_season.js` sites so the sim and the engine never disagree. |
| 3 | **Football first, both games, depth not breadth**: axes wired to `FB14.pw` and the unused `B.tw` target-share hook, so the run and pass mix and who gets the ball really move. Measured in the box score. |
| 4 | **Fit**: an axis asks for particular attributes, and each sport already has about 24 a man. Your men fit your system or they do not, said in words on the team page, never as a number and never as "this one is best". This is the part Football Manager has and Coach does not: a reason to play the second receiver, and a reason to sign a man. |
| 5 | **The counter**: computer managers pick axes from their own roster and counter yours, through the same picker, with no new draw on the game's dice so simmers are not punished. |
| 6 | Basketball next (pace, three-point lean), then hockey, soccer, baseball, each only where its engine really reads it. |
| 7 | Tap a man on and off for substitutes: its own build, on `data-promo`, `swapDepth` and `coachMoves`, which already record and replay. |
| 8 | Seven full goldens; ONE fast tier at the end; notes; branch pushed, release-ready for Ian. |

**Rules for every phase: a tactic is a TRADE, never a buff, and `test/plans.js` holds the axes equal at even
strength. Gate on 51. Run the `ENGINE_NOW=50` fp-compare after the core contract and again at the end. Draw no
control for a sport whose engine does not yet read it.**

**No freeze.** A heartbeat may name a 06:15 fallback; Ian struck it on 13 December and it must not come back. Only
merging, pushing to main, publishing and the tester message wait, and they wait for Ian.

### Where the build is, 14 December 02:00. Running: the round's ONE fast tier, started 01:57
(`WORKERS=4 BROWSERS=2`, log `/private/tmp/claude-501/s/085514742691/scratchpad/tier151.log`,
about two hours). Nothing else runs beside it. Known failures to expect: longrun, polish,
fb-full, boxscores, injury-games, and `fb-miss`, which is the open defect below.

Done tonight, each measured and committed on `round151`:
- The standing order, all seven, applied where a plan is chosen.
- The team page draws the whole side (22 men in football, where Ian counted ten); a man's face opens his page.
- The core tactics contract: `S.tac` in COACH_FIELDS, recorded per step beside `deploy`, replayed, and `tacEdge`
  at both `80_season.js` sim sites.
- **Football's three axes** (attack, the ball, pressure), wired to the pass rate, the receiving share and the sack
  rate. Pass rate 49 / 57 / 65 per cent; sacks 8 / 13 / 16; record identical in all nine runs.
- **Basketball's three axes** (pace, shot selection, defence), wired to possessions, the three-point share, the
  turnover rate, the rim and the line. 106.9 / 119.5 / 124.9 points a game; 33 / 47 / 56 per cent of shots from
  three. Calibrated over four rounds to a real choice: `test/tac-fair.js` MATCHes at 5,000 games a column.
- Engine 50 proved untouched, field by field against the published build: only `screens` differs.

- **Hockey's system is the player's to set**: forecheck / cycle / trap, which the engine has read since engine 43
  and a human side could only reach through its plan. Fair at even strength: 49.5 / 50.5 / 50.5 / 50.0 over 4,000.
- **Substitutes**: tap a man to pick him up, tap another to exchange them, with a bench row of each starter's
  backup. Measured in five games, all PASS.
- **The standing order is fixed, measured in all seven**: set "safe" and the next game plays safe
  (docs/measure-151-tac-def.log). Three runs before the fix reported it ignored at kickoff.

Done since: **baseball's axes** (walks 778 / 752 / 703, stolen bases 29 / 83 / 171 over 149 games, fair at even
strength), **two fits that were reading nothing** (baseball's attributes are an indexed array read by `attrOf`;
hockey's skater deviations are under `.sk`), **engine 50 proved untouched** field by field against the published
build in all five changed pages (only `screens` differs), **fast and full goldens re-recorded** for those five
(hockey and soccer MATCH on both walks), and **the round notes** (ARCHITECTURE.md build 12, 0.2 marked done in the
triage with the four pieces that are NOT built said plainly).

Next action:
1. Read the tier when it finishes. Anything failing that is not on the known list gets investigated.
2. The fb-miss credit defect below, which is the one thing this round leaves broken.
3. Ian merges, pushes and releases. Nothing of that is mine.

### KNOWN DEFECT, open: fb-miss credits 121 of 123 (football, engine 51, unreleased)

`node test/fb-miss.js pro` on the current build: 20 games, 152 missed tackles, **the box credits the record 121 of
123, MISMATCH**. Both losses are in pro seed 11 game 6, and both men gained 0 against a record of 1: Amari Nygaard
(roster place 8, CB, a starter) and DeAndre Carrasco (place 16, past POS, a backup), both of Detroit. On the build
before the tactical axes the same run was 20 games, 160 missed tackles, **129 of 129, MATCH**, so the axes did not
break the credit: they moved the play mix, and a hole that 129 draws had missed came up twice in 123.

What is measured:
- Neither man was hurt in that game (`SEA.talent.active('Detroit')` held places 6 and 5).
- Detroit carry no two men of one name, so the test's name-keyed snapshot is not the cause here.
- CLOSED, 14 December, and the advisor's lead was the cause. The play script read `tacOf(SEA, club)`, which read the
  roster and the injury list AS THEY STOOD when it was called, while the season credits from the stamp written at the
  whistle. So the test's recompute and the stored credit disagreed whenever the roster had moved. A computer club's
  axis is now fixed for the season, from its name and the year alone, and `node test/fb-miss.js pro` reads MATCH:
  157 missed tackles, 70 to first-choice men, the credit spread over 66 men. Nothing about the X map or the POS loop
  came into it, and both of my readings of that code were wrong.

Two of my own probes gave false findings on the way, both recorded here so the next session does not repeat them:
- reading `live.drives` for the stamp. The stamp is written onto the SEASON's copy at the whistle
  (`99_app.js:539`, `r.pn=HL_SPORT.recAll(live,d)`), never onto the live drive, so every drive read "pn none" and it
  looked as though a whole game had lost its stamps.
- adding an extra `doAdvance()` per game to settle the credit. The season moves two steps an iteration then, so the
  schedule diverges from the test's and the opponents are not the same games at all.

Not shipped as fixed, and not worth a blind patch: crediting the season line directly from the stamp risks double
counting against the loop that already credits a starter.

### Done today on `round151` (17 commits, all pushed, none merged)
- **Flags, not codes** (Ian: "Flags not codes"): measured on real rosters, soccer 4,608 of 4,680 men,
  baseball 780/780, hockey 768/768, basketball 450/450; NIR alone keeps letters (no emoji exists).
  Checked in a browser at 390px: ENG, SCO, WAL, PT, IE all 16x13px, no page errors.
- **The missed tackle is the real man.** `d.pn` carries the defender's place, so the pitch, the feed
  and the box name the same man. Pro: 160 missed tackles over 20 games, 44 on the scoring play.
  Then THREE faults the advisor found in it, all fixed and measured:
  (1) gating it on 51 took round 114's broken tackle off the pitch for engine-50 careers, which is
  what the testers hold; (2) the touchdown recorded the man and never drew him, so the box and feed
  named someone the player never saw beaten; (3) the weight table listed only six clip slots, every
  one a second or third choice, so the first-choice EDGE, DT, LB, CB and S could never miss a tackle
  all season. First-choice men credited went 0 to 71 of 160, distinct men 51 to 67.
- **Football's offence fields eleven** (Ian, tier 0.1). The tight end and the centre are named men
  computed from the club, the role and a four-year generation, no rating, no weight, POS.length
  untouched. Both games read "22 men, 11 on offence, 11 on defence", and the PITCH draws them: slot 4
  held a fourth receiver and slot 10 an invented man called Merritt, and both now carry the two the
  roster screen names.
- **A save defect caught and fixed.** Keeping them on `u.off51` was not untidiness: `99_app.js:1749`
  re-snapshots `S.uStart` from the live universe at the summer commit, so a man created the first time
  a roster screen was drawn reached the SAVED universe, and two saves of one career differed by whether
  the player had opened that screen. They are computed now; `universe` is identical to the
  pre-tight-end record in all 32 season slots.
- **Engine 50 proved three times** on both football games: `screens` differs, every result field
  identical. The other five sports MATCH their goldens unchanged after the core edit.
- **At engine 51, pro football's later seasons DO move** (champion, games, poll, post, rec, heis over
  14 seasons) while its one-season walk moves no result. The only season-one difference in the whole
  history entry is one key in 609, `cbw.lo`, 0.0857034 to 0.0857084: the lowest live win probability
  in a comeback, which rounds to the same 8% on screen, but live win probability is the one number the
  games act on, so a shift that small can flip a borderline call later. Unreleased engine, so allowed,
  and written down rather than called display only.

- **The tight end plays, and he is a roster man.** He is the receiver spot's SECOND man, the one the
  clip already stands at slot 4, so he carries a rating, a player page, season stats and development.
  Measured with the rule I had written for him switched OFF: 18 of 78 catches, 23%, so he was already
  catching from the game's own target weights and the rule was deleted. The first version also put the
  WR2 starter in the eleven twice (21 distinct of 22); both games now read 22 of 22.
- **The whole offence piece is display only after all.** Against the record from before the pitch change,
  all four football goldens differ in `screens` and NOTHING else: every result field, the universe and
  the stats are back where they were. The champion/games/poll movement I reported earlier was caused by
  my own cleared roster place at slot 4, and the redesign removed it.

- **Defensive players are in football's in-game stats** (Ian: "There are no defensive players in the
  in game stats"). The panel named men on offence only and carried no defensive field at all. It now
  names the man who missed the tackle and the man who made the sack or took the ball away, both from
  the RECORD the box score reads, so the two cannot disagree; the record carries the sacker as a sixth
  element at 51. Measured live: pro 11 defensive lines of 25, college 13 of 27, and the panel's own
  markup carries sacks and missed tackles in both. Tackles are deliberately absent: the record has no
  tackler and an invented count would not match the box. Moved NOTHING in any golden field.
  Two faults the measurement caught: my first edit went into the fallback path and did nothing, and
  once the rows existed the panel still showed no defender, because it draws four men a side and every
  defensive line is shorter than a receiver's yardage. The best two a side are lifted in now.

### Next action, none of it waiting on Ian
3. One fast tier over all of round 151, once the building stops.
4. Waits on Ian only: the merge, the push to main, the release, the tester message.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
Nothing.

## Next action: round 152, the rest of Ian's item 3
**DONE, the player-stats half.** At a break you now see the men's lines as well as the team table, in all five games
with a live match and in all four viewing modes. test/live-both.js is in the fast tier and fails 19 of 20 on the
published root build.
- What was wrong, measured rather than guessed: the men's lines already existed in every sport (`HL_SPORT.liveStats`)
  and core already rendered them (`hlStatHTML` -> `#lstats`), but that was called only from `hlFeedHTML`, which
  returns nothing unless the play-by-play is on or the mode is Full match. So the two panels were mutually
  exclusive: the team table without the men in key, goals and all, and the men without the team table in full.
- Three things fixed it: the men now ride inside the live stats panel that every render appends; the panel is put up
  in Full match, where the screen patches in place instead of re-rendering and so never had it at all; and the
  patcher writes only into the team table's own container, where it used to set the whole panel's innerHTML and wipe
  the men beside it (basketball's court patches a box as it plays, which is why it showed there alone).

**DONE, the access half.** At a break you can now reach the team and tactics page or leave the game, in all five,
and come back to the same break. test/live-access.js is in the fast tier and fails 10 of 10 on the published build.
- Two faults, both measured: the Team and tactics button asked for `sportTacticsView` AND `live.eng.XI`, which is
  soccer and nothing else, though every sport has had a tactics page since round 151 and the roster screen's own
  button allows `sportTacticsView || teamPageView`. And the whole bar was hidden while `live.ask` was set, which is
  exactly what a break is, so a break offered neither the tactics page nor a way out. 9 of 10 cases on the
  published build were missing a control, the break missing both in all five.
- A third fault was mine, caught by the test and not by reading: the `onPress` pass sits inside the no-call branch
  (`}else{`), so once the bar was allowed at a break its buttons were drawn and never wired. 10 of 10 presses moved
  nothing. They are bound where the bar is built now, in both branches.
- What the test asserts, at a REAL in-game break and not the pre-match plan: the button is there, pressing tactics
  opens the tactics page, pressing leave parks the game, and coming back restores the same call with the same score
  and the same drives. Football 0-14 after 5 drives, basketball 39-38 after 2, hockey 1-1 after 4, baseball 2-3
  after 3, soccer 0-1 after 5.

**DONE, the panel reworked after reading it on screen.** The first version was wrong in a way no assertion caught:
the men went INSIDE a `<details>` that starts closed, and a closed panel's children are hidden by the UA stylesheet
only where they do not carry their own display. `.lstats` is `display:grid`, so the block was laid out and then
left outside the document's own scroll height: panel 26px, the block 213px at y=1375, document 1115 tall, drawn
where no scroll could reach it. A rect-based probe called that "visible", which is the exact trap this repo's notes
record. Drawn as a sibling instead it sat flush to the page's left edge under a second heading with its last row
behind the action bar. What ships: ONE panel, open while a match is on (`liveStatsOpen` starts true), holding the
team table and then the men, and the men's block drops the team totals it was repeating. Read on screen at 1280.
- test/live-both.js now counts MEN WITH A LINE, not just the block: 3 to 8 a side in football, basketball, hockey
  and baseball, 2 in soccer, in all four modes. 20 of 20 here, 18 of 20 fail on the published build.

**DONE, coming back actually resumes the match.** Leaving pauses it, which is what the button promises ("The
game waits, paused, until you come back"), but `backToLive` only restored the pages: `live.paused` stayed true, the
timer stayed cleared and the playback clock stayed frozen. Measured at a break in football: paused with no timer
after coming back, still so 1.5 seconds later, and answering the call moved one drive and stopped again. It now
resumes exactly as the Pause button does, and only when the pause was the leaving and not the player's own; coming
back to a call lands ON the call and lets the answer start the clock, because ticking there played a drive with the
call still on screen.

**MEASURED, the engine question. One of my earlier readings was wrong and is corrected here.**
I first reported that football, basketball and hockey all ignore an axis changed mid-match. That came from
comparing the TEAM BOX, and football's axes never move the team box: a football drive stores no plays at all
(its keys are home, q, start, pts, kind, h, a, n, aggr, note, converted, togo, lost, retTo), so the box is built
from drive summaries while the axes shape the plays the highlight layer makes under FBTAC, and through them the
men's lines. Measured on the right instrument, football follows a mid-match change in 3 of 3 seeds.

Where each sport stands, axis set BEFORE KICKOFF against AT A BREAK:
- **football** (`lean=run`): the men's lines move both ways, 3 of 3 seeds. The team box never moves either way,
  by design (round 151: the axes move the stat lines and the fit edge, not the scoreline). WORKS.
- **baseball** (`plate=work`): the team box moves both ways, and `rebuild()` reproduces all 15 games of the step,
  yours included at 2-7, 0 moved. WORKS, and replays.
- **basketball** (`pace=slow`): the box moves when set before kickoff and NOTHING moves when set at a break,
  neither the box nor the men. DOES NOT FOLLOW.
- **hockey** (`sys=forecheck`): the same, moves before kickoff, nothing at a break. DOES NOT FOLLOW.
- **soccer**: its live tactics page is `sportTacticsView`, a different surface from the shared `teamPageView`, and
  carries no `[data-tacax]` buttons at all, so there is no axis to change from a match.
- Play before the flip is identical in all five, so opening the page mid-match disturbs nothing already played.

**NEXT:** the gap is narrower and sharper than I first wrote: **basketball and hockey** ignore an axis changed
mid-match, and **soccer** offers no axes from a match at all. Football and baseball already work. So: have those
two re-read their axes during a match, gated on engine 52, with football and baseball as the proof that a
mid-match change replays safely; and give soccer's live page its axes. Everything needed to judge the result is
in tools/measure/tac-three.js, fb-lean-break.js and tac-break-men.js.

**DONE, Back returns to the match, and two checks the advisor asked for.**
- **A mid-match change never rewrites what was already watched** (tools/measure/tac-rewrite.js). At the break,
  snapshot the men's lines and the team box, flip an axis through the page, come back, snapshot again before any
  further play: identical in football, baseball, basketball and hockey, with the drive count and score unmoved. So
  football's "follows" is a real effect on what is still to come, not the match being regenerated under the new
  axis. That was worth proving: my A/B could not have told the two apart.
- **Back used to leave a parked match parked** (tools/measure/tac-back.js). Pressing the tactics page's own
  "Back" cleared the page and rendered, landing you on the team page with the match still waiting: 4 of 4 sports
  that use the shared page. There was always a way on from there, a "Back to the game" button, so it was two taps
  and not a dead end, but Back now returns straight to a waiting match. 5 of 5 land back in the match or on a page
  that offers it. (An earlier run of this probe reported soccer as having NO way back: that was the probe reading
  state after a click it never made, and soccer's own page carries "Back to the game".)
- **The second-by-second patch was undoing the panel's trim**: `hlStatNow` called `hlStatRows()` with no flag, so
  the duplicated team totals would have come back within a second of every redraw. It passes the flag now, and
  live-both is still 20 of 20.

**DONE, engine 52: a change at a break reaches the rest of the match in every sport that has axes.**
The gap was far narrower than I first reported, and finding that out took correcting myself twice.
- **Basketball already followed on two of its three axes.** `styleMod` and `bbTacShare` are recomputed inside
  `playSeg` every segment, so `shot=paint` and `def=pack` set at a break both move the box AND the men. Only
  `pace` did not, because the game's possessions are drawn ONCE at the tip from `rng.gauss(BB.pace*tempo,...)`.
  I had flipped `pace` and written off the whole sport.
- **basketball, pace (engine 52):** nothing is redrawn. At a quarter break the possessions STILL TO PLAY are
  scaled by the new tempo over the old, which is exactly 1 when nothing changed, and the segments already played
  keep theirs. Measured: pace at a break now moves the box and the men.
- **hockey, sys (engine 52):** your own system is re-read at each intermission (segments 4 and 8) and assigned
  directly, never through `pickSys`, whose computer branch draws from rng. Measured: moves the box and the men.
- **The invariant holds.** `ENGINE_NOW=51` against the committed goldens, six leagues: nfl, nhl, nba, ncaab and
  mlb differ in `screens` ALONE, which is this round's panel markup, and epl MATCHes outright. Every simulated
  field (universe, games, post, champion, rec, poll, history) matches, so neither change costs a draw.
- A mid-match change still never rewrites what was already watched (tac-rewrite.js, re-run after this work).

**NEXT:** the one real gap left is **soccer**, whose live tactics page is its own surface and carries no axis
buttons at all. Then the round is closed and it is freeze, re-record, one tier.

**DONE, a spoiler I introduced and then fixed (the advisor asked for this check; it was right to).** Opening the
stats panel for the whole match put it on screen during every highlight, and Ian's rule is that a highlight never
reveals a goal before the ball arrives. test/live-spoiler.js samples the panel against the LIVE SCOREBOARD read
off the screen (`.wside .wn`, the same markup in all five sports), 1400 frames a run, five sports, four modes.
- Full match, before the fix: the box led the board in **753 frames in hockey and 1338 in baseball**. Mine: the
  published build draws no team box in Full match at all, and I added one. `liveStatsHTML` built it from
  `live.drives`, which in Full match holds the play being narrated, while `liveBoxPatch` has always used
  `liveShown()` (the drives the player has been shown: `99_app.js:230`, capped by `live.hold.n` and the
  play-by-play's own drive). One word, and the two paths now agree. Also holds the SCORE as the patch does, since
  `liveH()` does not read `live.hold` at all (measured: it returned 0-1 in soccer while the hold and the board
  both said 0-0).
- After: **0 spoilers in 7000 frames** in Full match, all five sports.
- Instrument note, in the file: the first version compared the panel against `live.hold`, which in Full match is
  set in 1396 frames of 1400 and is NOT what the board shows. It reported 2104 spoilers that were its own fault.
  Read the scoreboard off the screen.

**WRONG, and corrected: soccer's mid-match substitution WORKS.** I reported it as a shipped bug. It is not one.
The engine has handled a specific pair since engine 30 (`st.act`, soccer 50_game.js:895: `s<unit>:<in>:<out>` ->
`doSub30x`), and `setActMidGame` accepts it through `actOk`. Measured on dist AND on the published root build:
a swap in unit 1 records `live.pm` `[]` -> `[[1,"away","act:s1:13:1"]]`. It registers.
- What I actually did was pick **unit 0, the goalkeeper**. `actsFor` offers changes for units 1 to 5 only
  (50_game.js:887), so the engine refused, correctly, and I read a correct refusal as a silent failure. That is
  the fifth instrument error of this round and the one that cost most, because I reported it to Ian as something
  his testers were holding.
- **DONE, the narrow fault that was real**: the squad page OFFERED that swap. During a match you could pick the
  goalkeeper and a bench keeper, press, and nothing happened and nothing said why (`s0:6:0` leaves `live.pm`
  empty on both builds). Now, while a match is on, the page asks the engine which units it will change
  (`actsFor` -> s1..s5) and a bench man it would refuse is not pressable, with the reason on the page: "No
  change at Keeper while the game is on."
  The gate asks `actOk` about the PAIR, which is what the act itself goes through, not the `actsFor` list: the
  two disagree, since actOk takes any legal pair while actsFor also drops a unit it has already changed, so
  gating on the list would have hidden a swap the engine would accept. That was the advisor's catch, and the
  first version of this fix had it wrong.
  test/sc-subgate.js, in the fast tier, 18 checks AT A REAL BREAK (not open play, which is all the first version
  tested): between games 13 bench men and 0 disabled, so nothing is lost there; at the break the page and the
  engine agree on all 13 bench men in three states, fresh, with a swap pending, and with the substitutions used
  up; the keeper's 3 are dead with "No change at Keeper while the game is on." on the page; a swap records
  `live.pm` `[[5,"away","act:s1:13:1"]]`; AT THE NEXT BREAK that unit reads `[13,7]`, so the man I sent on is on
  and the man I took off is off; and the match finishes. (There was a "a reload reproduces it" line here; the check behind it could not fail, so it is struck and the check removed rather than left standing.)
  Read the unit at the next break and not at the final whistle: the assistant keeps making changes of its own,
  and the first run of this test read `[19,7]` at full time and called a change that had happened a failure.
  On the published build the test stops at once: there is no tactics button at a break there at all.
  Soccer's golden still MATCHes on engine 51, so no re-record is owed.

**DONE meanwhile, soccer's Back.** Its page uses `[data-tacback]`, not the shared `[data-tpback]`, so the Back fix
earlier in the round missed it and a match parked behind the squad page stayed parked. Fixed the same way, and a
match now runs to the final whistle after a visit (18 drives in both the control and the visited run, where the
visited one used to stop at 6).

**Then, once the round is frozen:** the seven fast goldens (this changed markup inside the app, so the `screens`
hash may move; CSS would not have), the five fulls, and ONE fast tier at `WORKERS=4 BROWSERS=4`. Not before the
build list is closed: that is the rule Ian set on 14 December and it is in CLAUDE.md.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
Nothing. Round 151 is released: merged to main as a fast-forward (fbfccb3b), pushed, and all seven pages verified
live and byte-identical at ianbott1.github.io/coach. Work continues on branch `round152`.

## Next action: round 152, the headline build
**Breaks are decision points** (Tier 1 item 3). Ian's words, read in full and not from the truncated line I first
quoted: "At breaks in the game (like end of quarter, half time) you should always be able to see not only team stats
but also player stats. These are also natural points to change team and tactics so it should be easy to access that
page or leave the game and come back". So the ask is mostly ACCESS, and it is narrower than a new in-match decision
system: at a break, the player stats as well as the team ones; from the break, the team and tactics page a tap away;
and leaving a match and coming back to it. The engine part is only what follows from changing an axis mid-match:
the rest of the match plays on it and a reload reproduces it. Gate it on engine 52.

Measured before starting (tools/measure/rewatch-tac.js, against the RELEASED root build): changing your tactics does
NOT change a game you already played when you watch it again. Football, basketball and baseball all come back with
the same drives and the same events. replayGame refuses a replay whose score differs, and the rest holds too.

### What the orientation established, so the build starts from fact
- **Why player stats are missing at a break, measured by reading the two paths.** `boxHTML` draws the team table
  (`sportBox`) AND the players' lines (`boxLines` -> `sportBoxPlayers`). `liveStatsHTML` ("Game stats so far")
  draws the team table ONLY. The reason is real and not an oversight: `boxLines` reads each man's packed game log,
  which is written at the whistle, so mid-match there is nothing for it to read. Basketball alone solves it, with
  `HL_SPORT.liveLines` (src/basketball/72_highlights.js:415), which builds the lines from the stretches shown.
- **So the build is a live line builder per sport**, on basketball's model: walk the drives played so far and tally
  each man, for football, hockey, baseball and soccer. That is the substance of Ian's item 3 and it is per-sport
  work, not a core tweak.
- **The access half is separate and small**: a way to the team and tactics page from the live screen, and back to
  the match, plus leaving a match and returning to it. `tacticsOpen` already outranks `view` in the render chain.
- **The replay contract, read in full.** `S.calls[ckey]` is an ordered per-game array of the coach's answers,
  replayed through `SEA.decideHook`, but line 821 says that hook runs only for old saves with no stored result: a
  watched game reloads from `S.played` through `forcedList`, and a computer game is re-played by `replayGame` from
  its own dice, which REFUSES a replay whose score differs. `SEA.half` is soccer's cup week, not a match half, so
  `planKey(step,half)` is two games in one step and NOT an existing mid-match decision point. There is none today.
- **If a break is ever allowed to change an axis mid-match**, the change must be match-scoped and recorded against
  the break it was made at, never written to `S.tac` through `noteChoice`, which is per step and replays BEFORE the
  step's game, so it cannot hold "first half A, second half B". Check each sport's reader first: football sets
  FBTAC per drive, so it would follow a mid-match change, while basketball's modifiers look computed once at tip-off.



Everything else in Tier 1 (attribute movement, flags, all-star games and real awards, weather, players clickable
everywhere, a card and offside indicator, why a game is game of the week, local character) is smaller and folds in
around it.

docs/TESTERS-round151.md is drafted for Ian to send. Sending it is his.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
Nothing. Round 151 is finished and measured.

## Next action: Ian merges
Nothing waits on me. The round is on `round151`, pushed, not merged.
- Built: team and tactics as a real tactical system in all seven (the eleven on the pitch, a man taps through to
  his player page, two-tap substitutes, tactics outside a game, a standing order that holds at kickoff, and axes
  that move football, basketball, hockey and baseball), plus computer clubs picking from their own squads, decided
  once when a season is built so a reload reproduces the table exactly.
- Measured: test/tac-cpu.js, tools/measure/tac-trade.js, test/tac-replay.js, test/trades.js, test/bs-manager.js over
  three seed pairs, test/fb-miss.js pro, and all seven fast goldens (five re-recorded, nhl and epl MATCH untouched).
  The five full goldens are recorded: nfl, cfb, ncaab, mlb and nba 5aa7e1cc3b58114a.
- Two engine faults the 05:18 tier caught, both fixed: a trade moved the score of a game already played, and the
  even draw handed 15 of 30 clubs an undefined axis that read as the middle. The same fix closed fb-miss.
- NO second tier, on Ian's instruction of 14 December: the full tier only when the engine changed and then once at
  the end, browsers at 4, and the testers carry the risk on display and wording work. Everything a second tier
  would add here is display and wording that nothing in this round touched. CLAUDE.md records the rule.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
The five FULL goldens for the sports with axes (nfl, cfb, ncaab, mlb together, then nba alone, then nhl and epl
checked untouched), started 08:08, logs /private/tmp/claude-501/s/085514742691/scratchpad/M5-<page>.log and
M5c-<page>.log, done flag M5.done. Nothing runs beside them.

## Next action: round 151, engine 51, the one re-gate
1. When the full goldens report, check each wrote (git status test/) and that no log is empty. An empty log with a
   done flag means the shell died before node ran: that happened twice tonight from note prose with apostrophes
   inside a nested `sh -c`. The note goes in a file and the runs are background jobs with `wait`.
2. Then ONE fast tier on the final build, nothing beside it:
   `WORKERS=4 BROWSERS=2 node test/run-all.js --fast` (about two hours). Expect the five known failures
   (longrun, polish, fb-full, boxscores, injury-games) and nothing else. The four the 05:18 tier found are all
   resolved and measured: trades and bs-manager were real faults, gamepage-click passes, and bs-call-hold passes
   alone, which is the browser-test-in-a-tier hazard.
3. Then Ian merges, pushes and releases. None of that is mine.

Nothing in this list waits on Ian.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running
The five FULL goldens for the sports whose engine moved (nfl, cfb, ncaab, mlb together, then nba alone),
started 07:27, logs /private/tmp/claude-501/s/085514742691/scratchpad/F5-<page>.log, done flag F5.done.
Nothing else runs beside them.

## Next action: round 151, engine 51, the one re-gate
1. When the five full goldens report, check each wrote (git status test/) and that none is empty: a note with
   apostrophes inside a nested `sh -c` kills the shell before node runs and writes an empty log, which happened
   twice tonight. The note goes in a file and the runs are background jobs with `wait`, never `xargs sh -c`.
2. Then ONE fast tier on the final build, nothing beside it:
   `WORKERS=4 BROWSERS=2 node test/run-all.js --fast` (about two hours). Expect the five known failures
   (longrun, polish, fb-full, boxscores, injury-games) and nothing else. The four new ones the 05:18 tier found
   are all resolved: trades and bs-manager were real faults, now fixed and measured; gamepage-click and
   bs-call-hold pass (the second only when run alone, which is the browser-test-in-a-tier hazard).
3. Waits on Ian, and only this: whether to restore fit-based tactics for COMPUTER clubs. They now pick by name
   and year, which is replay-safe but a step back from the round's own promise of shape, fit and counter for the
   opposition. The replay-safe way to restore it is to compute each club's shape once when the season is built,
   which a reload reproduces exactly. Your own fit and counter are untouched either way.
4. Ian merges, pushes and releases. None of that is mine.

## Where things are, 12 December 2026, 18:46

**Rounds 149 and 150 are LIVE.** Ian merged both and pushed; `origin/main` is at `899f7719`,
which is round 150's release commit. Nothing below is waiting on either of them. The older
sections of this file describe those rounds and are history now, kept for their measurements.

**No overnight plan or clock is in force.** A heartbeat may refer to one at the top of this
file; there isn't one tonight. Work is proceeding piece by piece on round 151, and the
standing rules still hold: Ian merges, pushes, publishes and releases.

## Round 151 is in progress, branch `round151`, engine 51

Branched off main (`899f7719`) after the advisor caught this checkout sitting ON main, which
is the round 142 trap. Check the branch before every first commit.

**Build 1, committed `3e4c2621`: draft night's room reacts to the picks.**
`dnRoomLines` in `src/core/91_draftnight.js` interleaves up to two lines with the pick
ticker, from facts that already existed (your board in your order, your scouts' reads, the
picks): a man off your board taken, a run when three of the last five share a position, and
failing both, who just went. Measured in pro football and hockey.

**UNGATED, Ian's decision, 12 December 2026.** `dnRoomV51()` returns true on every engine.
Gating would have cost testers a whole draft, since the engine is adopted when the summer
commits and the draft runs before that. Verified by measurement: an `ENGINE_NOW=50` career
draws the room in both sports. The cost is that the old-career proof will show `screens`
moving wherever a draft is drawn; that is expected and must be measured and named, not
waved through. Round 149 set the precedent with the h2h line.

### Running

Nothing.

## Done, 13 December (third piece: one missed tackle, one man)

Ian said "Flags not codes", then "Yes, build it" for crediting the missed tackle to the real man.

Reading the source first showed the premise was not reachable as stated, and why:
  - a touchdown is its own CLIP, not one of the drive's plays, so round 114's rule never fired on a scoring
    play: the pitch's label and the feed's line were about different plays;
  - FB44_DF maps clip slot 4 and slot 6 both to roster spot 7 (LB), and round 114 picks 4 on every run and 6
    on every pass, so every missed tackle a club conceded all season fell on two linebackers;
  - the frame's play index runs over P.plays unfiltered while the record is mapped after a filter, so the rule
    cannot be re-derived from the record.

So it is ONE fact, stamped where the plays are built and read by all three. Measured, test/fb-miss.js:
  pro      160 missed tackles, 44 on the scoring play, 51 men | stamp 160/160, man real 160/160,
           box credits the record 110/110, feed names the same man 20/20       MATCH
  college  177, 43 on the scoring play, 52 men | 177/177, 177/177, 115/115, 19/19                MATCH
  published build   MISMATCH, every group with no cases, which is what it must do
Goldens re-recorded: cfb fast 008c1c37cc621000 full e96bb2ab02d4147b, nfl fast e9af5aa00467dfd6 full
d6dcc1c87fa49969. Only `universe` moved, which is ARCHITECTURE.md's open oddity (uStart shares its player
objects with the live universe, so a man gaining a season stat moves that hash); every result field is
identical, so the seasons played exactly as they did.

## Done, 13 December (fourth piece: football's starting elevens, tier 0.1)

Ian, pro: "I only count 10 total players starting but shouldn't it be 11 starters on offense and 11 on
defense?" College: "Only six players are making tackles in a game which seems wrong."

Both counts were one expression: rosterOf's starters group was `R.slice(0,POS.length)`, the first man of each
position TYPE. Soccer's six was the same line and shipped in build 8; this is the other half, through the same
sportXISlots contract. Measured first on a live pro game: the record names SEVEN distinct men on offence and
spreads missed tackles over three to four defenders, because FB44_DF maps only six clip slots to real roster
spots. That is his six tacklers.

Now: Starters, 20 men, 9 on offence and a TRUE ELEVEN on defence (2 EDGE, 2 DT, 3 LB, 2 CB, 2 S), 20 distinct
men with 0 repeated slots in both games, read through fbFit, which is what the game uses to pick who plays.
The offence stops at NINE and says nine rather than padding it: POS carries no TE and one line label where a
line needs five men. Display only, proved field by field against the previous goldens: `screens` moved and
nothing else, over 1 and 14 seasons in all four files. Goldens: cfb fast 85fac9fad086a31b full
002fa58db0f1b69d, nfl fast 62cd2ebd115f3382 full 690bbc38a9ccbd07.

## Next action

1. NEXT BUILD, and it is the ambitious one: football's offence cannot reach eleven from the roster it has.
   POS has no TE at all and ONE line label (OT, four deep) where a line needs five men. That is a roster-shape
   change on a new engine (52), with every position reader handling both shapes because a career adopts an
   engine only at its summer, and the ten weights resummed to 1.00. Consult the advisor before committing to
   an approach: CLAUDE.md requires it for engine work.
2. DONE, 15:42, eight targeted football tests, about 25 minutes against a tier's two hours:
     fb-ledger PASS | real PASS | statsum PASS | attrs-fb PASS | live-stats PASS | highlights PASS
     boxscores FAIL and fb-full FAIL, both KNOWN: boxscores on a basketball three-point band (3.2 against
     3.7-4.5, nothing to do with football), and fb-full on Clemson, which the PUBLISHED build fails on the
     identical case, measured here rather than assumed because fb-full is the one test that exercises the
     full-match path this change touches.
2. A fast tier over all of round 151 is release prep and costs two hours of building time, so it waits on
   Ian: he releases, and he has said twice today that the measuring is eating the build.
3. Waits on Ian only: the merge, the push to main, the release.

## Done, 13 December (second half)

- **The ten yards, named.** fb-ledger failed in the tier with six `scorer ""`, and MATCHes on the published
  build, so it was mine. `src/football/72_highlights.js:169` builds the touchdown CLIP by parsing the drive's
  own text with anchored regexes; my appended clause broke the match, so the clip kept `who:""` and a RANDOM
  `len` instead of the real yards. The drive text is a parsed field, not prose. The missed tackle now rides in
  its own `miss` field on the script row and the feed draws it after the text. Proved on one build: narration
  suppressed and narration on both give cfb fast `71d3d6ace20246ad`, so the engine gate is gone.
- **Flags instead of codes** (Ian: "Flags not codes"). Measured on the real rosters: soccer 4,608 of 4,680 men,
  baseball 780 of 780, hockey 768 of 768, basketball 450 of 450. Only Northern Ireland keeps its letters, because
  no flag emoji exists for it. Verified in a browser at 390px by LOOKING at the pixels, since width cannot tell
  England's flag from a black flag: St George's Cross, the Saltire, the dragon, Portugal's own, no page errors.
  `tools/measure/flag-render.js`.
- **sc-ledger follows Ian's move**: the panel carries the five and equals the box, the strip draws none of them,
  and reaching the strip is its own assertion. MATCH, 28,702 checks.
- **real.js** on pro football: MATCH. **fb-ledger**: MATCH, 0 name failures.
- **All fourteen goldens** re-recorded, exit 0 each.
- **Engine 50 proved for all seven**: `screens` differs and every result field is identical, so old careers play
  exactly as they did.

## Next action

1. Read the 13:38 fast tier. Known failures: longrun, polish, fb-full, boxscores, injury-games. Anything else is new.
2. Then the next headline build, which does not wait on Ian: credit the missed tackle from round 114's own
   deterministic rule (`d.pn` carries kind, roster index, yards and the passer's place for any game watched in
   full) so the pitch, the play feed and the box score name the SAME man on the same play. Today's stat is drawn
   from a seeded count per game; this would make it the real one.
3. Waits on Ian only: the merge, the push to main, the release.

## Next action, in order. None of it waits on Ian.

1. **Football's live in-game stats panel**, measured and specified in FEEDBACK 0.3c. Give
   `liveStats` (src/football/72_highlights.js:611) defensive rows from the ledger the box
   score now uses, so the live panel, the box score and the season line agree. This is the
   SECOND HALF of Ian's football complaint: build 10 fixed the box score and season line,
   and measurement showed the live panel carries no defensive field at all (7 fields on a
   row, none defensive; 5899 chars of markup with no "tackle", "sack" or "INT" in it).
   It moves `screens` in both footballs, so it needs the fast goldens and a tier behind it:
   start it with a full clock ahead, not at the end of a night.
2. **Flags, not country codes** (FEEDBACK Overall 2), groundwork measured tonight: football
   shows NO country tags at all (`natOn=false` in both), so this touches five sports. The
   code set on real universes is about 58, well past `NAT_NAME`'s 37, so names are missing
   too (POR's hover title is "POR" today). Decide the four UK home nations FIRST: ENG, SCO,
   WAL and NIR are 3,078 of soccer's 4,680 men, none has a regional-indicator pair, three
   exist only as emoji tag sequences and NIR has no emoji at all. Emit flag AND code in
   platform-independent markup so the `screens` hash cannot depend on the machine, and
   verify in a browser, since the harness cannot tell whether a glyph renders.
3. **Football's offence**, design path proven in FEEDBACK 0.2a: add the guard, centre and
   tight end the way the kicker and punter already exist (`U.spec`, their own hash stream,
   no weight, drawn under their own heading), so `POS.length` and every stored index stay
   put. That gives Ian his eleven on offence without renumbering `S.featured`, injury `idx`
   or the stat slots.
4. Tier 0.2's team-and-tactics overhaul across the seven, then tier 3's book contradictions
   and tier 4's eight named defects.


### Waits on Ian
- The URL question (his name in `ianbott1.github.io/coach`, and hardcoded in five pages).
- The tester message for rounds 149 and 150; `docs/ROUND150-TESTERS.md` now carries the seven
  build stamps and is ready to send as it stands.

---

## History below this line

## TWO BRANCHES. Round 149 is what Ian merges; round 150 is where work continues.
`round149` ends at its release commit `a0fc916f`, 31 commits above main. `round150` sits on
top of it with engine 50's builds. **Round 150's first two builds were committed onto
round149 by mistake and split off on 12 December**: the round 142 trap this repo already
records, caught by checking the branch before telling Ian the work was separate. Check the
branch before every first commit.

## Round 149 is release-ready, 12 December 2026
Branch `round149`, engine 49. Ian merges; never me.

```
git checkout main && git merge --ff-only round149 && git push origin main
```

### The gate, fully closed
- **Fast tier on the released build**: 158 of 163, 4382s. Five failures, all round 148's known list.
- **Old careers**: `ENGINE_NOW=48`, no result field moved in any of the seven. `screens` differs in five
  (the h2h line, because the `h2hBank` fix is intentionally ungated so released careers remember rivals too);
  ncaab and epl are identical to the published build. Build 5 is hash-identical in all seven, so this covers
  all five builds.
- **Goldens**: seven fast and seven full re-recorded. Only `screens` and `universe` moved, no result field in
  any sport over any season.
- **Phone**: 28 shots, no MISSING. The bare "T" coach name is the shot script's own (`newDynasty(t,5,'T')`).
- **Root**: byte-identical to the tested build in all seven, every `version.json` stamp matching its page,
  `_stampcheck` MATCH on all seven title screens.
- **Smoke**: `regressions` MISMATCH 5 of 11183, the five FAIL lines IDENTICAL line for line to 11 December's
  pre-round-149 run. `confirm-taps` MATCH 195 checks.

## Round 150 so far, on branch `round150`, engine 50
- **Build 1 `fe065ff5`, the milestone the game recorded and threw away.** noteGame writes
  every crossed milestone to SEA.miles; milestoneNews showed only the single step just
  played, and a plain advance covers several steps whenever the league has off days
  (hockey: 65 multi-step advances in 90 stops). Baseball 48 headlines to 52, hockey 22 to
  37, 0 of the coach's own unshown against 1 each on 49. `test/milestones.js`.
- **Build 2 `193809d6`, the night before the one that ends it.** One more defeat and the
  room gets the moment, with the captain you named on his feet and one line to pick.
  Three sports, fires 9, quiet 3, last 3, face 3. `test/decider.js`.
- **Build 3 `e7571ed2`, one real fact about HOW they beat you.** The scout names the man out
  of his own box scores, from `pl.gl`, which already existed. Muse's ask, wrongly marked met
  this morning, reopened, and now actually met. `test/nemman.js`: man 2, volume 2, words 2.
- **Build 3 corrected `e3f01f8b`.** Two faults the advisor found, both mine. `statProd` is a
  TOTAL, not a rate (measured: an nfl RB line doubled scores exactly double), so build 3's
  rate*games squared the games and named the right man by accident; the real fault is that
  statProd is not comparable across positions, and the fix is a turned-up-for-the-series
  floor with no multiply. And the volume group tested one club per sport, where no
  higher-scoring man existed to exclude, so it would have passed on the faulty ranking: the
  trap CLAUDE.md records. It now sweeps every club met (78 checks a group) and FAILS if no
  discriminating case appears. A false claim in the source comment, that the standout is
  banked into the h2h ledger, is struck; nothing banks it.
- **Build 4 `e33b3851`, the chase outranks the chatter.** The testers' unremarked near-miss
  and their 250-point countdown going quiet were NOT the milestone code: `starsHTML` shows
  four stories (two in pro football) sorted by player RATING, so a career chase loses to any
  four better-rated team-mates with anything to say. Engine 49, one season each: 348 of 470
  chase-steps crowded out in baseball, 223 of 333 hockey, 198 of 247 pro football, and the
  men never shown were Micah Villa at ONE from 50 home runs, Owen Pike at TWO from 250 points
  (their own countdown) and Isaiah Hoffmann at one from 10 interceptions. Half the slots are
  now reserved for the chase, closest first. `test/chase.js`: closest 0 on 50 against 99
  steps on 49, cap held, variety on every step.
- **The gate, three of four steps closed.**
  - **Engine 49: 7 of 7 MATCH.** Forced to `ENGINE_NOW=49`, this build is hash-identical to
    round 149's record in every sport and every field, `screens` included. All four builds
    are fully gated; nothing leaks into a tester's career. Stronger than round 149's own
    proof, which had `screens` moving in five on engine 48.
  - **The `universe` alarm, explained by measurement not argument.** All seven moved
    `universe`, which is not a display field. `S.uStart` carries `engV`: forcing 49 returned
    the exact hash the golden expected (hockey `1c8602dfffbe3faf`). The engine stamp, nothing
    more.
  - **Goldens re-recorded, fast and full, all seven.** Only `screens` and `universe` move,
    over every season of a multi-season career, NO RESULT FIELD in any sport. The free
    staleness check passes in all seven: each full record's first season is field-for-field
    EQUAL to its fast record's only season.
  - **Fast tier: 158 of 163, 4358s, MATCH no new failures.** The same five known failures as
    round 149's run, all of which the published build fails too.
- **Notes written**: round 150's ARCHITECTURE.md entry (the four builds, the gate, five
  faults of mine) and `docs/ROUND150-TESTERS.md`.
- **Running**: nothing.
- **Round 150 RELEASE prepared, branch `round150-release`, commit `d9426ada`, 1 above main.**
  Ian pushes; never me. `git checkout main && git merge --ff-only round150-release && git push origin main`
  - Root byte-identical to the tested build in all seven, `version.json` too, all seven
    stamps matching their page's own BUILD_ID, `_stampcheck` MATCH.
  - `confirm-taps` MATCH 195. `regressions` MISMATCH 5 of 11321, the five FAIL lines
    IDENTICAL line for line to round 149's run AND the 11 December pre-round-149 baseline.
  - Phone: SHOTS 28 no MISSING, plus `tools/phone-round150.js`, new, because the standard 28
    open FRESH careers at 0-0 and draw none of this round's rows. Targeted: baseball 4 rows
    2 chase, hockey 4/2, football 2/1. Micah Villa leads at "1 FROM 50 CAREER HOME RUNS".
- **The one tier ran (15:20, WORKERS=4 BROWSERS=4): 5 new failures, 5 known.** Two are fixed and verified alone:
- `live-both` failed on baseball/full: with the box built from `liveShown()` the held drives leave the line score
  empty, and `liveStatsHTML` returned "" on an empty box, which dropped the MEN as well. An empty box no longer
  takes the men with it. Back to 20 of 20.
- `livepanel` ran 0 checks in every group, then failed on content and typography. Both were real:
  (a) it looks inside `#lstats`, where the team table no longer sits; it now reads the whole panel.
  (b) I had suppressed the live TEAM SUMMARY in the panel as a duplicate of the box. Measured, it is not one:
      the two share only Turnovers and Drives, while the summary alone carries total yards, passing, rushing and
      possession. Suppressing it had quietly removed those from the live UI. The summary is back.
  (c) mono beside proportional "reads as two screens", which is Ian's own words from round 137 about this very
      block. Merging the box into the panel reintroduced it; the box in the panel now takes Barlow, the fix round
      137 made for `.lstable`. livepanel MATCHes with every group running.

**The tier is triaged and the round is closed.** 5 new failures, 5 known.
- Two were mine and are fixed and verified alone: `live-both` (an empty box dropped the men in baseball/full) and
  `livepanel` (it reads the whole panel now; the live team summary is back, since measured it shares only
  Turnovers and Drives with the box while carrying total yards, passing, rushing and possession on its own; and
  the box in the panel takes Barlow, because mono beside proportional "reads as two screens", Ian's words from
  round 137 about this same block).
- Three fail IDENTICALLY on the published build, so they are not this round's: `call-pixel` (2 failed),
  `game-page` (7 of 4583), `hl-hurt`. Not investigated, same rule as the other known failures.
- The men's lines do NOT leak a goal: measured with the parser verified (427 frames parsed in hockey, 533 in
  soccer), 0 spoilers. They read `live.drives` rather than `liveShown()`, so this was worth checking, and the
  answer is that nothing shows.
- The "From your next game" line is DRAWN, not just coded: `test/eng51-note.js`, 10 checks. Hockey carries it on
  `sys` alone, basketball on `pace` alone and not on `shot` or `def`, and neither carries it at engine 52.
- Goldens: seven fast and seven full (cfb's full was missed first time and is now recorded), all MATCH the final
  build, so nothing went stale behind the last fixes.

**Running:** nothing.

## WHERE THE LEDGER FAULT LIVES, traced 20:25. One call site, and the code states the intent it breaks.

teamLines has exactly ONE caller in the whole engine: `_creditV4` at src/core/80_season.js:140, and it hands over
`R: R` where `const R=this.roster[tm]` on line 135, the roster AS IT IS WHEN THE CREDIT RUNS.

Its own comment, line 127, states the intent: "the players' lines come from the game's own record ... They draw on
their own numbers (seeded by the game), never the season's: a change to how lines are drawn moves no result." The
seeding is honoured, `new RNG(strHash(year|step|a|b|side))`. The ROSTER is not: it is read live, and it is not part
of the game's own record.

Now put that beside the replay contract already written up in ARCHITECTURE: `_rp` is NOT saved, so a load replays
the season. So on every reload a past match's lines are recomputed against TODAY's squad. A man sold in January
stops having played in October. That is the whole of it, and it is one line of data flow, not a redesign.

What is measured: the game's own teamLines returns 14 Everton men with no Morgan, while the panel built from events
names him with 2 goals and the team box counts his 2 shots. What is reasoned from the source, not yet run: that the
game page a player opens shows the same gap, since this is the only caller.

## CORRECTION, and what soccer's ledger failure actually is. 20:16, measured.

I told Ian earlier that Everton's live panel "credits an opponent with two Everton goals". THAT WAS WRONG, and the
error was mine: my probe matched men by SURNAME, Arsenal happen to have a Joe Morgan, so I read a false positive as
proof. Measured properly, Marcus Morgan's own record says {"y":2025,"t":"Everton","p":"ST","s":{"g":17,"goals":9}}.
He was EVERTON'S OWN STRIKER. He scored those two goals, and he is now at Leeds United #5.

So the game recorded the match correctly. What loses him is the BOX SCORE. At engine 26 and up, soccer's teamLines
takes the XI stored in the game's own drives (d.xi0) and that XI holds ROSTER INDICES, then resolves them against
the roster handed in as c.R. When a man leaves the club the roster re-packs, so the stored indices no longer point
at the men who played, and a transferred scorer falls out of the box of a match he played in.

That is CLAUDE.md's named roster-slot trap: "match a man by his roster slot, not his name" cuts both ways, because
a slot is only stable while the squad is. It is also exactly what BOTH testers put at the top of their lists this
evening (see docs/FEEDBACK-2026-12-14-evening.md): one event ledger that every screen reads from.

MEASURED: the test calls the game's OWN teamLines and gets 14 men for Everton, none of them Morgan, while the live
panel (built from events) names him with 2 goals and the team box counts his 2 shots. NOT YET MEASURED: whether the
game page a player can open shows the same gap. It calls the same function with the current roster, so it should,
but I have not run it and will not claim it until I have.

Weather did not cause this and does not touch it. Weather changed the course of that match, and the new course put
a transferred man's goals into a fixture the test checks.

## THE TIER ON ROUND 153: read, 19:26. 5 new failures, 4 known. Here is every one, measured.

The five were re-run against the PUBLISHED root build (BUILD_ID 607070c, zero weather markup) to separate mine from
pre-existing. That control run is the evidence for each line below.

PRE-EXISTING (fail on the published build too; now written into test/known-failures.json so no tier re-reads them):
- every played game opens its own page: published MISMATCH 7 of 4583 checks, mine 8 of 4530.
- a tap where a live control was is not a call (390px): published MISMATCH 2 failed, mine the same 2.
- a hurt man is never in a clip (six games): published MISMATCH, mine the same, baseball's leg.
Also taken OUT of known-failures.json: "long careers hold the league's shape" now PASSES, so the tier said so.

MINE, FIXED: a baseball call inside an inning, the score never steps back. The guard this file exists for,
back===0, passed with 0 violations in 72 calls. It failed on `mid>=2`, a SAMPLE FLOOR: 24 games gave 6 calls inside
an inning on the published build and only 1 on mine, because weather takes hits off and fewer men reach base, so
fewer calls arrive mid-inning (8.6% of calls down to 1.7%). The test now plays 100 games: 266 calls, 4 inside an
inning, 143 held, 0 stepped back, MATCH. 44 games landed exactly on the floor of 2 and would have flaked again.

MINE, NOT FIXED, and the honest statement of it: soccer's one ledger, 2 of 28,394 checks, one fixture.
Everton v Arsenal, step 28, in the live panel Everton's row reads "Morgan, 2 goals, 2 shots". Measured:
- Everton's 24-man roster contains NO Morgan. Its 14 men in the box account for 3 goals and 8 shots.
- The team box says 10 shots. The 2 missing shots are exactly Morgan's.
- Arsenal, the OPPONENT in that fixture, is #17 Joe Morgan. So the panel credits an opponent with two Everton goals.
- Soccer has no own goals (the only "own goal" in the source is a goal LINE), so that explanation is dead.
- The panel names men from the highlight CLIPS, not from the goal events: the events carry no player index at all
  (j=undefined on all 7 goals). `liveStats` keys a row on c.tm+"|"+c.who, so a clip arrived carrying Everton as its
  team and an Arsenal man as its who.
What I can and cannot claim: the code I wrote for weather does not touch clip naming, rosters or sides at all; it
multiplies the scoring rate. Weather changed the course of this match and the new course hits a defect in how a clip
names its man. I have NOT proven that defect predates weather, only that my own change does not contain it, and the
published build passed all 28,702 of its checks on its own seed.

**Next action: Ian's call. Either dig out the clip-naming defect now, or carry it as the first item of round 154,
whose whole subject is the game reporting what it simulated. The defect sits in highlight code shared by all seven
games, so it deserves a round rather than a patch onto a frozen build.**

## ROUND 154 (Ian chose it, 14 December ~18:40): the match record. NOT STARTED, and here is why.

The build is Tier 3, "stats and screens that are wrong or incomplete". Before writing anything I checked the ten
items against the record, and the TRIAGE IS STALE: at least two are already done and still listed as open.
- "Football, top performers is not top performers" -> DONE. ARCHITECTURE line 6689, round 151's build 11: "top
  performers is the top man at each role, across both sides", and `src/football/74_box.js:39` quotes Ian's own
  sentence back.
- "Hockey, missing stats ... not assists" -> the assists half is DONE. ARCHITECTURE line 7662: "Hockey's live panel
  gains assists, in the team block and per player, ordered by points". Hockey has tracked assists since round 74
  (`10_players.js:63-68`). The "minutes played" half is unmeasured.
- "Football, no defenders in the live stats" -> PARTLY. Measured today: the panel now shows sacks, interceptions
  and missed tackles where round 151 found none of those words in it, but no man is credited with a tackle MADE,
  and only 5 to 8 of 20 defenders get any line.

So the first step is NOT a build. It is one measurement pass over all ten items on the current build, marking each
done, partly done or open with the figure that says so, and only then choosing the build from what is genuinely
broken. This is the third time today that reading the record first would have saved work, and the first two cost
Ian an hour between them.

That pass needs browsers, and nothing runs beside a tier, so it waits for round 153's tier (due about 19:50).

**Next action: when the tier lands, read it; then measure all ten Tier 3 items and mark the triage honestly.**

**ROUND 152 IS FULLY MERGED AND LIVE.** main was already at the release commit 9cd13966 before today's last
heartbeat, so Ian had merged it earlier; the games the testers load have been round 152 since then. The one commit
left on the branch was 66be5ef1, ten lines of ARCHITECTURE.md correcting the record about the tier, with no page and
no version.json in it. Ian asked for it to be pushed and then said to push it, so it went up as a fast-forward
(9cd13966..66be5ef1) with `git push origin round152:main`, deliberately WITHOUT a checkout: round 153's tier is
running on this working tree and switching branches under it would have thrown away the run. Nothing on the site
changed, since the commit carries no built page.

## ROUND 153 IS BUILT AND FROZEN. Engine 53, weather, in the four outdoor games.

Done: the pure generator (core/16_weather.js), climate per league with roofed grounds listed apart, effects in
football, soccer and baseball, three surfaces (the card before kick-off, the live board, the game page),
test/weather.js with eight counted groups in the tier, all fourteen goldens recorded, and the round's notes.

Measured and recorded in ARCHITECTURE: engine 52 MATCHES OUTRIGHT in all seven, the three indoor games differ in
the engine stamp alone, and the season drift is 0.14 points a game against a target of about 54.

Left: read the tier, then Ian merges. Nothing else is owed.

## ROUND 153, started 14 December 16:39. THE BUILD: weather, engine 53.

Ian, Tier 1 item 5: "Is weather built into the games? It should be if not. I haven't seen it." Measured before
starting: there is no weather anywhere. `grep -rilE '\bweather\b|\brain\b|\bwind\b' src/` returns NOTHING
("snow" is a surname in 21_names.js, "cold" is morale wording). So this is a clean build, not an improvement.

Why this and not the team sheet, which Ian approved first: the team sheet he asked for is largely BUILT. Measured,
`93_teampage.js:29` already places each man on the pitch by percentage, `:128` already has a swap mode for taking
men on and off, and `:129-140` already opens a man's player page when he is tapped. Two probes of mine said
otherwise and both were wrong, counting soccer's `data-tacon` in games that use `data-tpon`. What is actually
missing there is drag (it is tap-then-tap) and the per-player runs, which is a small build, not a headline. Told
Ian plainly, recommended weather, and started it under the standing default rather than idling for his answer.

**The default, which Ian can overturn with one word:** weather. If he says drag-and-runs instead, this branch is
set aside, not thrown away.

**MEASURED, and then CORRECTED against the triage doc I had not read. The honest version:**

I measured football's defence and wrote it up as a discovery. It is not one. `docs/FEEDBACK-2026-12-12.md` section
0.3 already measured this on 12 December, found the cause (`10_players.js:291`), and round 151's build 10 FIXED the
box score: 13 defender rows became 20, about ten a side, with Tkl/Sck/TFL/PD/INT columns. The doc also records what
was left open, in Ian's other words, "There are no defensive players in the in game stats": the LIVE panel, which
builds its own rows from the drive's plays and never carried build 10's season line.

So the measurement I ran today is not a new fault. What it does add, on the CURRENT build and in college football
rather than the doc's pro game:
- The live panel is no longer offence-only. Defender lines now read "2 sacks", "1 INT", "1 missed tackle", where
  round 151's measurement found no "tackle", "sack" or "INT" anywhere in 5899 characters.
- But NO man is credited with a tackle MADE, in six sides across three matches: `tools/measure/_tklcount.js`. Only
  5 to 8 of 20 defenders get any line at all.
- My first count said 3 to 6 rather than 0 because its regex read "1 missed tackle" as a tackle.

**What my season probe does NOT establish.** `_tklseason.js` read `hist[].s` and found only `g`, `pd` and `ints`.
Build 10 writes `st2`, a different field, so that probe says nothing about the season line and no claim should rest
on it. The box score is measured as fixed and I have not re-measured it.

**RECOMMENDED BUILD: finish the live panel's defence.** It is Ian's own second football complaint, it is the one
piece of 0.3 the doc leaves open, and it lands exactly on what round 152 shipped: a panel whose purpose is showing
player stats at a break. The sources the doc already names are `liveStats` in each sport's `72_highlights.js`, with
the tackler pool at `72_highlights.js:560-571` and the screens' matching pool at `75_screens.js:90`
(`I=[8,9,18,19,7]`, weights `[2.2,2.0,1.4,0.9,1.1]`).

**Next action: Ian chooses between finishing the live panel's defence and weather. Nothing is being built until he
answers. Also on the record for him: three of my probes today reported working features as broken, every one by
looking for the wrong field or attribute instead of printing what was there, and I started measuring 0.1 without
reading the triage section that had already measured it.**

**Next action: WAITS ON IAN.** The push is his. He asked separately whether the URL must
  carry his name (`ianbott1.github.io/coach`): it need not. Recommended a custom domain
  (CNAME file plus DNS, about 15 minutes of my work once he buys one); the free route is a
  GitHub org. His name is also hardcoded in links inside the seven pages and the landing
  page, so that is two jobs. NOT started: he has not chosen.
- **Still open**: `known-failures.json` matches on test NAME. Whether the scout's "against
  them in your games" is the career's record or this season's. Soccer's empty bordered box
  under "NEEDS A DECISION" on the phone.
- **Not yet run for round 150**: goldens (both builds move `screens`), the tier, the
  engine-49 proof against the round 149 build.

## Running
Nothing. Round 150 build 1 is committed (`fe065ff5`): the milestone the game recorded and
threw away, measured in baseball (48 headlines to 52) and hockey (22 to 37), silent on 49.

## Next action: round 150, engine 50, the two unbuilt Tier 1 threads
Ian said "yes, start it" on 12 December.

1. ~~**The milestone.**~~ DONE, build 1, `fe065ff5`. Kept below because the diagnosis is the
   point: the first fix read the digest range and measurement killed it (the jumps are plain
   advances with no range, not sim-aheads).
   MEASURED, and it is the same no-reader fault as the h2h bug: `noteGame` records every
   milestone into `SEA.miles`, but `milestoneNews` filters to `x.step===SEA.step-1`, the single step just
   played. A sim-ahead of five steps silently discards four steps' milestones. Probe on baseball, 120 stops:
   **168 milestones recorded, 48 headlines shown, and 1 of the coach's own 4 never shown at all**
   ("Jordan Fitzpatrick reaches 100 home runs", step 52, lost to a 5-step jump). That is the testers' "the
   50th home run passed with no announcement". The fix carries unshown milestones forward instead of
   dropping them, and `nextMilestone` already exists for the chase line.
2. **The biggest night.** No Game 7 room, no senior night, no veteran's last game. `lastYear(pl)` already
   returns "senior" or "contract", so the state exists and nothing stages the night.
3. **The nemesis correction.** Muse's "one real mismatch" is NOT met; `nemFact` gives an aggregate score and
   she asked how they beat you, out of the box scores. Needs a per-opponent box-score ledger.

Gate every one on `ENGINE_V>=50`, each with a counted test that is silent on 49.

## Open, not blocking
- `known-failures.json` matches on test NAME, so a new failing check inside a listed test would still print as
  known. Store each entry's verdict line and treat a changed one as new.
- Does a brand-new engine-49 career start with BOTH coordinators at tenure 0? If so every first season gets
  build 4's wider read and "new to your system", which is a design call of Ian's, not just a poached man's
  replacement. The staffnew spreads are all exactly x1.6, which is both counted new.
- Soccer draws an empty bordered box under "NEEDS A DECISION" on the phone. Untouched by round 149.
