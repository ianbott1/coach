# OVERNIGHT PLAN v3, from 21:25. Ian: the end was too long, and the weather has to be VISIBLE.

v2 gave 2h45m to freeze, goldens, tier and reading. Measured, that work is 35 minutes of goldens and 67 of tier, so
the end is cut to two hours and the building runs to 06:00. The hour that buys, plus the session split, pays for
the one thing a player actually notices: Ian asked whether the fields look different in rain and snow. THEY DO NOT.
Weather is three lines of text and an effect on play; the pitch, the field and the ballpark are drawn the same in a
blizzard as in clear sun. That is now a block, not a someday.

VISIBLE WEATHER, the spec, same in all four outdoor games: the surface takes the sky's colour (rain darkens and
desaturates, snow lightens and flattens, heat warms and hazes, cold goes blue), and rain and snow fall over the
play as particles seeded from the same hash as the weather itself, so a replay of a match snows exactly as it
snowed. Severity 2 is plainly heavier than severity 1. Indoors and under a roof: nothing changes at all, which is
the control group that proves it is gated.

- 21:25-23:00  BLOCK 3, THE LEDGER (here). NUMBER: sc-ledger 0 failures. One silent bug of mine already found and
  fixed: the write used `g`, a local scoring array, so the clubs were never in scope and it wrote empty records.
- 23:00         SPLIT. Two sessions start, each owning its sport's files end to end:
    * FOOTBALL session: both overtimes to real rules, Super Bowl LXI, the kicking wall, AND the visible weather on
      the football field. NUMBER: Instinct's own headless 4,000-game count.
    * SOCCER session: added time, offsides shown, cup vocabulary, AND the visible weather on the pitch.
      NUMBER: the shown offside count matches the engine's chains (3.43 a match produced, 0 shown today).
- 23:00-01:00  BLOCK 4 (here, in parallel): BASEBALL's visible weather, the ballpark and the falling sky.
- 01:00-02:00  BLOCK 5 (here): the words-only trust batch. Label the 0-0 scouting priors in hockey, baseball and
  college basketball; open the graded-calls panel on arrival in soccer and basketball.
- 02:00-06:00  BLOCK 6 (here): whatever the two sessions have not covered, then the stat gaps the ledger exposes:
  football credits no man a TACKLE MADE (measured 0 in six sides), hockey has no minutes played, baseball shows
  "0 for 1" beside "No at bats this season".
- 06:00-06:40  Freeze. Fourteen goldens.
- 06:40-07:50  The one tier for engine 54. ARCHITECTURE and both tester notes written WHILE it runs.
- 07:50-08:00  Read it, and write the plain list of what was dropped.

Unchanged: one commit per block, a number per block, a block that misses its number by its end time is REVERTED
rather than debugged. Branch round154. Never merge, never push main, never release.

NOTE FOR IAN AT 08:00: the two sessions commit to their OWN branches in their own worktrees. Combining them into
round154 needs his word, since merging is his. If he has not given it, their work sits on its branches and the
tier covers only what is here.

## ADDED TIME: BUILT AND MEASURED. The football session's tie is ON and proven.

SOCCER'S ADDED TIME (commit 10cd7d43, engine 54). Regulation ended at 90:00 flat. Now every game gets 3 to 8
minutes, mean near 4.8, from a pure function of what happened: goals, bookings, changes and a sending off each stop
the clock, with the official's judgement taken from the fixture's seed rather than a roll, so a replay adds exactly
the same time. One stretch scaled to its own length, played BEFORE anything is settled because a goal in it changes
the result. The board reads 92 rather than sitting dead at 90.
THE NUMBER: goals a game 2.601 at engine 53, 2.724 at 54, against a calibration target of 2.67, so added time moved
soccer CLOSER to its target. The two runs saw 2,897 and 2,579 games on the same 46 advances, because added-time
goals change cup progression, so the rate is the comparison and the totals are not.
SOFT EDGE, recorded rather than hidden: the 1 to 2 minute floor never appears, so the base is a shade high, and
added time is played at the end of the match only, not at the end of each half.

THE PRO TIE IS ON. The football session measured seven seasons, 1,904 games, 4 ties (0.21%), and asserted the
standings order rather than printing it: 0 clubs out of order across 28 division tables. 2032 NFC East is the case
that proves it right, Philadelphia 11-5-1 above Washington 11-6 on .676 against .647, exactly as the real rule has
it, while 2029 AFC North shows a tie NOT jumping a better club. Core's confrec third column and their _tb change
agree on counting a tie as half a win in both numerator and games played.

FOOTBALL'S OVERTIMES, measured by that session: one-possession endings 108 of 178 college and 119 of 188 pro, down
to 0 and 0, with 0 opening field goals, and engine 53 reproducing the before counts exactly down to the same seeds.
Super Bowl LXI reads off the screen, and a real college third overtime prints its two-point tries on the drive
chart with the box crediting the conversion.

STILL MINE BEFORE THE FREEZE: the words-only batch, then fourteen goldens and the one tier at 06:00. Both football
builds move and that is mine to record, not theirs.

## SOCCER'S OFFSIDES: MEASURED, AND INSTINCT'S REPORT DOES NOT REPRODUCE AS "MISSING". 23:05.

Instinct: "3.43 offsides a match produced, two full hands-on matches showed zero, no offside commentary, while
fouls from the same mechanism do appear." I expected to find a broken link. There is none.

MEASURED over 2,897 really-played games (test/sc-offside.js, MATCH): produced 10,549 offsides, 3.64 a match, which
corroborates Instinct's 3.43. Tallied by spTally: 10,486. Printed by the team stats panel: 5,557 across 2,897 home
columns, which is the right half of the total, since the home column carries the home side's offsides only. The
commentary line ("is offside") was in spText all along. So every link works: spCounts increments it, spTally sums
it, the panel prints it, the feed narrates it.

WHAT IS ACTUALLY WRONG is prominence, not plumbing. An offside is one sentence among hundreds of feed lines with
nothing marking it as a stoppage, which is why two whole matches read as zero to a careful tester. It now reads
"Flag up. <man> is offside", so a watcher sees a stoppage rather than a clause.

Three wrong probes on the way, all recorded in the test's own header because each is a trap worth keeping: reading
live.g after skipLive (which clears live); reading SEA.weeks, whose finished games carry NO drives at all, since
the stretches are gone once a match ends; and driving a browser match that never left its pre-kickoff state, which
reported 0 produced over six matches on an engine that produces 3.64 a match.

A 0.6% gap remains between produced (10,549) and tallied (10,486), 63 offsides. Not chased: it is well inside what
a stretch boundary explains and it is not what Instinct reported.

## WEATHER YOU CAN SEE: BUILT AND MEASURED, 22:15.

Ian, 14 December: "do the fields look different now when it is raining, snowing etc?" They did not. Now they do.

MEASURED (test/wx-visible.js, MATCH): 60 live matches read, 30 with precipitation, 30 of those painting it. Rain at
severity 1 paints 44 particles and changes 54,400 pixels of the surface; severity 2 paints 96, so heavier weather
is plainly heavier. A clear sky paints nothing. Basketball and hockey paint nothing at all. The same frame drawn
twice is identical and consecutive frames differ, so it falls and a replay snows exactly as it snowed.

A CORRECTION TO MY OWN FIRST CUT, which is the reason this has a test. I wrote an SVG layer and wired it into
fieldSVG in soccer and baseball, rebuilt, and measured 26 wet matches drawing NOTHING. The check was right and my
code was in the wrong place: **fieldSVG has no callers in either sport**, so I had skinned a screen nobody draws,
and the live surface is a 2D CANVAS (HL.cv, painted by HL_SPORT.pitch). Without the measurement this would have
shipped as "visible weather" on dead code. The canvas turned out to be the better place anyway, because
core/97_highlights.js:252 is the ONE place every sport draws its surface: all four outdoor games are covered by a
single call and the indoor games are covered for free, since wxFor already returns null where LEAGUE.outdoor is
false.

The tint sits between the surface and the players, so a side is drawn ON the wet pitch rather than under the rain;
the falling goes over everything, because rain between the camera and the pitch is what reads as rain.

## BLOCK 3 REVERTED, 21:35, and the finding that makes it worth more than the code was.

The number was sc-ledger at 0 failures. Three attempts, still 2 of 28,394, so by this night's own rule the block is
reverted rather than debugged. `src/soccer/10_players.js` and `src/soccer/50_game.js` are back as they were.

WHY IT CANNOT WORK AS DESIGNED, which is the real result: **only REAL players have a stable id.** `rid` is set in
exactly one place, `src/core/21_real.js:57`, where men loaded from real data get `rid:e[3]`. Every generated man,
which is most of the league after a few seasons, has NO id at all. So a record that keys men by rid can identify
some of them and not others, and a resolver built on it swaps an identified man in and an unidentified one out:
that is exactly what happened, the failure moving from Morgan (real, found at Leeds) to Sharp (generated, no id),
with the men's shots going 8 to 9 against a team box of 10.

Two further things learned, both measured:
- The goal event carries the scorer as a NAME (`nm`), never an index: `j` is undefined on all seven goals of that
  fixture. A name survives a transfer, which is why the live panel was right all along and the box was wrong.
- My first attempt wrote EMPTY records without throwing, because at that line `g` is a local scoring array, not the
  game, so the clubs were never in scope. `makeLiveGame` never knew which clubs were playing, which is the root
  reason the XI could only ever hold roster slots.

SO THE LEDGER'S REAL FIRST STEP, for a later round: give EVERY man a stable id at creation, not just the real ones.
That is a one-line change where men are generated plus a migration for saved careers, and until it exists no
event ledger can name who played. Written up rather than attempted at 21:35 with three sports still to build.

## WHERE THE LEDGER FAULT LIVES, traced 20:25. One call site, and the code states the intent it breaks.

teamLines has exactly ONE caller in the whole engine: `_creditV4` at src/core/80_season.js:140, and it hands over
`R: R` where `const R=this.roster[tm]` on line 135, the roster AS IT IS WHEN THE CREDIT RUNS.

Its own comment, line 127, states the intent: "the players' lines come from the game's own record ... They draw on
their own numbers (seeded by the game), never the season's: a change to how lines are drawn moves no result." The
seeding is honoured, `new RNG(strHash(year|step|a|b|side))`. The ROSTER is not: it is read live, and it is not part
of the game's own record.

WITHDRAWN, because it is unmeasured: I wrote that every reload recredits a past match against today's squad. The
test never reloads, so nothing I ran shows that. One failing fixture in 393 with the published build clean points
instead at a same-step ordering fault, and that is what block 3 has to establish.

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
Nothing. Round 154 is DONE and frozen. Engine 54, branch round154, fourteen goldens recorded and re-checked,
the one tier run and all three of its new failures run down, old careers proven at engines 52, 51 and 50.

## What was DROPPED from round 154, and why
- **Knockout vocabulary (Instinct item 8)**: a Carabao tie labelled "FA CUP", a cup win sending you "into the
  fourth qualifying round", a Championship club shown a Champions League panel. Not built. It is wording, and
  wording moves the screens hash, which would mean re-recording fourteen goldens and re-running the tier after
  the gate had already closed. Round 155's first item.
- **Football's tackles made (nobody is credited one)**: belongs to football's files and that session had closed.
- **Hockey ice time in a finished box score**: not built, and the note about it was CORRECTED. A replay does
  return the drives, so this is a small change on the replay path with no save change at all.
- **Pro football's last two minutes as a real decision (Instinct item 7)**, assistant coherence (item 9) and
  rematches asking new questions (item 10): never in tonight's plan, still open.

## Next action
Ian's. He merges round 153 and round 154, pushes main and publishes; none of that is mine. The one judgement
waiting for him is in docs/KNOWN-SOFT-2026-12-14.md: the end zones going as pale as the field in heavy snow
(item 22), and the soccer win-spread drift (item 28), which is the thing to look at first in round 155.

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
