# OVERNIGHT PLAN, REWRITTEN 22:12 on 10 December 2026 after Ian said the last one was tinkering again.
He is right. I scoped tonight as a display-and-navigation bug batch because engine 46 is live and testers hold
46 careers. That was wrong: **the engine gate exists so ambitious features CAN ship.** New behaviour is gated
on `ENGINE_NOW=47`, a season in progress plays on its own engine, and a career adopts 47 at its next summer
(`99_app.js:1503`). That is how every feature has shipped. So tonight is THREE headline builds, each one a
thing all three reviewers asked for, with the small high-value fixes folded in rather than made the work.

## The three builds, with their timestamps
**BUILD 1, 22:12 to 01:15. Soccer's cups become a story you can find and follow.**
Muse's lowest score in the suite (6/10) and her acceptance test 4; Instinct's first soccer item; the whole of
Grokbot's cup section. The cups exist in the build and a player hunting six screens could not find them.
Ships: the next tie and its date on the hub from day one; a draw-night reveal card per round naming the
opponent, their tier and ground; the bracket on the hub from round one, not from the quarter-finals; giant-
killing flags and headlines when a lower tier knocks out a higher one; prize money per round, visible, feeding
the transfer budget (soccer shows NO money figure anywhere today). Folded in: the "undefinedth of 164" rank on
European opponents, which Instinct says to fix before anything else in soccer, and the recap that dropped the
79th-minute match-winner.

**BUILD 2, 01:15 to 03:15. The decisive moment is never missed, all seven games.**
The #1 convergent item across all three reports. Muse: the only goal of her match happened between calls and
"Skip to next call" jumped straight past it to full time, so in Full Match mode the player never saw the goal.
Her words: the cardinal sin. Ships: a next-big-moment detector (score, lead change, turnover, injury,
red card, goalie pull) that every skip and sim respects, so no skip can ever cross a score; the decisive play
staged when it lands instead of scrolling by; a blowout condensed rather than played out flat.

**BUILD 3, 03:15 to 05:15. Morale becomes people, all seven games.**
First on every one of the three reports' priority lists. Morale is the single word SETTLED in all seven games.
Ships: a reason line in WORDS on every morale move ("the room loved that you started Guzman"), the two or
three players who are actually driving the room named, and a consequence the player can see. Deliberately NO
numeric gauge, though Muse asks for one three times: Ian's principle is to describe effects in words, not show
the engine's numbers, and a reason line is what Instinct actually asks for.

**BUILD 4, added 22:25 after Ian asked whether I could do more. The offseason stops punishing the player who
trusts it, and becomes visible in-season, all seven.**
Instinct's prerequisite and the most serious item in the whole triage. The default "everything is already set"
plan quietly fields a worse team in three of seven games: college football kept 14 men for $5.9M of a $15.4M
use-it-or-lose-it budget with zero portal offers (flagged 4 December, still live), college basketball left
$14.5M of $17.6M unspent, and **pro basketball re-signed four men and went $9M over the owner's limit, on
course for a $33M tax bill, which is an illegal default under any reading.** It also breaks Ian's own rule
that players who sim are not punished.
**Note honestly why this is suddenly in scope:** I deferred it to engine 47 BECAUSE it moves goldens. Tonight
moves goldens anyway, so that justification is gone. It was my own excuse, not a real constraint.
Ships: the staff plan is competitive and can never break a rule (no cap, apron or owner-limit breach, ever);
under-use is allowed but never silent, so the screen states the cost before committing ("you are leaving
$14.5M unspent, rivals are not") and the player chooses; and a lookahead panel in the other six games, modelled
on baseball's OFFSEASON LOOKAHEAD, which is Muse's acceptance test 6.

## Then, and the freeze does not move
- **05:15 FREEZE.** No source change after it, whatever is unfinished.
- **05:15 to 07:45** soccer and the touched sports' goldens re-recorded with notes, the old-engine proof
  (44, 45, 46 identical to the root pages, field by field), and the fast tier.
- **07:45 to 08:00** the round entry and the report for Ian.
- **Cut order:** BUILD 3's non-soccer games first, then BUILD 4's lookahead panel, then BUILD 2's non-soccer
  games, then BUILD 1's prize money. BUILD 4's illegal-default fix is NOT cuttable: it is the worst bug found. Never the freeze, never the tier, never the old-engine proof.

## Parallelism, measured against Ian's question about his testers' speed
His four reviewers ran in parallel. My bottleneck is not writing, it is his Mac: four workers, two browsers,
and nothing beside a tier. Four parallel builds would contend for exactly that and the tier would be
untrustworthy (CLAUDE.md records a contaminated tier costing an hour to disbelieve). So the speed comes from
writing all four builds' code before the tier ends and paying ONE verification pass at the end, per the batch
rule, not from running four of anything at once.

## A CLAIM OF MINE THAT IS NOT MEASURED, 23:30 (the advisor caught it)
cccdf6f's message says the subtle part of the Skip fix is clearing live.ff BEFORE the playback and highlight
decisions, since clearing it after would halt the skip on the goal's stretch and still show nothing. TRUE OR
NOT, NO PROBE OF MINE COULD SEE IT: skip-goal.js scores the wrong placement 0 as well. The in-harness version
reported "0 of 14 goal-stops hold the score" and that was the probe being BLIND, not a fault: hlCan() and
pbOn() are both false under the node harness, so no stop of any kind sets live.hold there. Only one place in
all of src/ sets live.ff true (99_app.js:651, skipLive), so no other control can be broken by the change.
tools/measure/skip-clip-br.js settles it in a real Chromium with highlights on, modelled on test/hl-suspense.js.
RUN IT ALONE. Until it has run, the stop is measured and the clip is not.

## MEASURED, 23:33: the dressing room speaks twice a season
peopleNews over 30 steps of a Barnsley season: {"room":2}. The big moves (a benching, a promise kept or broken,
a leader calling a meeting) are all written and all rare, which is exactly Instinct's "five correct reads in a
Champions League win earned a badge and a shrug". So BUILD 3's per-step reason does not duplicate them; it
fills the 28 steps a season where morale moved and nothing was said.

## BUILD 4, MEASURED 23:30, and Instinct's pro-basketball case did NOT reproduce
default-plan.js on the released build, three Orlando seeds, first offseason: limit 200.4/209.0/200.4, payroll
181.2/176.6/194.8, squad 15 -> 15. Every one of them 5.6 to 32.4 UNDER the owner's limit. So I cannot yet show
the $9M breach, and nothing gets "fixed" until I can: 26_offseason.js:67 does check `pay+ask<=lim-ROOKIE_ROOM`.
The untested state is a LATER season, because 24_cap:107 cuts an owner's limit to the tax line after he pays
tax for a losing season; my probe commits at the first offseason, where that has not happened.
THE COLLEGE HALF IS CONFIRMED AT THE SOURCE, and it is simpler than I expected: cfb/26_offseason.js:328,
`open()` returns `picks:{recruit:"balanced", keep:{}, offers:[]}`. The default plan makes ZERO offers and marks
NOBODY to keep, against a real market budget (pxBudget). That is Instinct's "zero portal offers" exactly.
Also: my own group B first used budgetLeft() and reported "pool 0.0 ... fine" four times out of four. With the
market on, open() returns pool 0 BY DESIGN, so the bucket pool has not existed since engine 26. That is the
second probe of the night that scored an unreadable figure as a pass.

## THE OLD-ENGINE PROOF IS DONE, 23:40, and it passes (the advisor said do it now, not at 05:15: right call)
`tools/fp-dump.sh` on the released root pages and on this build, soccer and pro basketball, engines 44, 45, 46,
then `fp-compare.py`. 54 field comparisons (9 hashed fields a season: games, post, champion, rec, poll, heis,
history, universe, screens). ONLY `screens` differs, in both games at all three engines. Every simulation field
matches, which is the documented pattern for UI work (CLAUDE.md: screens is the markup hash and is not
engine-gated) AND is the independent confirmation of BUILD 3's "numerically inert" claim: had a single morale
value moved, `games` and `universe` would differ. BUILD 1's prize gate holds too: no money moves on 44-46.
Caveat: these dumps were taken BEFORE BUILD 4 went in, so they cover BUILDS 1-3 only. Re-dump after BUILD 4.
TRAP, and it is the third vacuous check of the night: `fp-compare.py <base> <new>` defaults to engines 41,42,43,
so with 44/45/46 dumps it printed NOTHING and exited 0. Pass the engines: `fp-compare.py A B 44,45,46`.

## Running: the fast tier on the RELEASED build, started 21:41, due about 23:40.
Log: `/private/tmp/claude-501/s/085514742691/scratchpad/tier.log`. 17 passed; its one failure, "long careers
hold the league's shape", is the known one that fails on the published build too (ROUND136-OVERNIGHT.md).
It is the baseline that makes the MORNING tier's failures attributable, so it runs to the end.
**Nothing runs beside it and nothing is written to `dist/`.** Writing source files is neither, so BUILD 1's
code is written now and built at 23:40.

## Done so far tonight (code WRITTEN, none of it measured: the tier owns the machine until about 23:40)
- Engine bumped to 47. This is what makes tonight features: a season in progress keeps its own engine.
- BUILD 1 (5f21a1d): hub Cups and Europe panel with each competition's next round, its WEEK and the opponent,
  each row opening that competition; the Carabao bracket from the round you enter instead of the quarter-finals;
  giant-killings flagged as the FA Cup has flagged them since round 97; prize money for both cups paid to EVERY
  club into u.kitty, which tKitty already spends in the summer. Folded in: the undefined European ordinal in
  both the pre-game panel and the post-match verdict, and the recap that dropped the match-winner.
- BUILDS 2 and 3 (da4b6c8): no skip can cross a goal, per sport, with the flag cleared BEFORE the highlight
  decision so the goal is actually shown; and morale says WHY it moved, in words, naming who rose and fell,
  numerically inert by construction.
- Probes written, none run: cup-reach.js (Muse's test 4 AT STEP 0), skip-goal.js (goals shown vs goals scored
  driving a match with nothing but Skip), default-plan.js (the committed offseason against the owner's limit).
  EACH MUST FAIL ON THE RELEASED BUILD before it is worth anything.
- Tier so far: 84 ok, 4 FAIL, and all four are the known ones at docs/RESUME.md:399-401 (polish, fb-full,
  boxscores, longrun). Nothing new.

## BUILD 4's first step is a MEASUREMENT, not a fix
nflResignPlan already checks `pay+ask<=lim-ROOKIE_ROOM` (nba/26_offseason.js:67), so Instinct's $9M breach has
another cause. The likeliest is line 59 falling back to `TAX_LINE` when u/t do not resolve, and an owner's
limit can sit BELOW the tax line (24_cap: an owner who paid the tax for a losing season cuts it to the tax
line). That is a hypothesis. default-plan.js settles it by measuring the COMMITTED state. Do not patch line 59
on the strength of the reasoning above.

## MEASURED, 23:18 (every figure a run on this build against the released pages)
- Tier FINISHED at 84 minutes: 174 ok, 5 failing tests, all five on the known list at docs/RESUME.md:422-426.
  Nothing new on what Ian shipped. (Two further FAIL greps are detail lines inside those five.)
- Cups: cup-reach.js 27 of 54 released -> 54 of 54 here, six cells. MY FIRST DIAGNOSIS WAS BACKWARDS: the three
  failing "shows a shape" cells are all ASTON VILLA (tier 1) at 303 characters, an empty screen, while Barnsley
  (tier 3) passed all three. A lower-division club is drawn in round one at init; a top-flight club enters in
  round two or three and sees nothing for weeks. The hub named the Carabao for no club at any step, which is why
  Muse found no cups. The probe also reproduced Instinct's exact "leans undefinedth of 164 (middling)".
- Skip, goals crossed inside a skip, released -> here: soccer 8/16 -> 0, hockey 11/18 -> 0, pro football 6 -> 0,
  baseball 3 -> 0, basketball 1 lead change -> 0. Basketball's stretches-seen 30 -> 31, so Skip stays a skip.
- Morale: released shows "Dressing room: settled, Fans: content" and nothing more; here every one of ten steps
  in all seven games carries a reason, e.g. "That defeat hurt. Watkins took it badly: left out."
- All seven pages built and parse-checked clean. Commits: 5f21a1d, da4b6c8, cccdf6f on round147.
- TWO PROBE FAULTS fixed, both caught by a number moving under an unchanged verdict (see cccdf6f's message).
  The lesson for the rest of the night: read the counts, not only the verdict.

## Running
`node tools/measure/default-plan.js` (BUILD 4's measurement), started 23:18, log
/private/tmp/claude-501/s/085514742691/scratchpad/defaultplan.log, timeout 5400s. It plays a whole season per
case so it is slow. DO NOT start a second copy.

## Next action, in order:
1. Read defaultplan.log. It measures the COMMITTED offseason against the owner's limit, which is the one thing
   that says whether Instinct's $9M breach is 26_offseason.js:59's TAX_LINE fallback or something else.
2. At 23:40 read the tier, then build soccer and measure BUILD 1 against Muse's test 4 AT STEP 0, which must
   fail on the released build first.
3. BUILD 2, then BUILD 3, per the timestamps.
4. 05:15 freeze. Goldens, old-engine proof, tier.
5. Report by 08:00: what landed, what was measured, what was cut.

## Standing rules, unchanged
Never push to main, never publish, never merge: Ian does those. **Branch `round147`** (this session was on
main with two commits at 21:50, round 142's trap repeated; they were moved). Check `git branch --show-current`
before every commit. Four workers, two browsers. Verify by measurement, not by reading code.

---
# HISTORY BELOW THIS LINE. Expired plans and their measurements. Not instructions.
# OVERNIGHT PLAN, written 23:28 on 9 December 2026, replacing the earlier one

## Ian's instruction, verbatim, because this plan exists only because he rejected the last one
> "I am going to bed soon. Come up for an ambitious plan for what you can take on independently and complete
> overnight by about 8am"
> "Once again you seem to be tinkering at the edges and running tests rather than taking on any ambitious builds.
> Is this really the best you can do?"

He is right. Round 145 shipped Europe and then the night went on verification, much of it correcting my own
measurement errors. The verification found two real bugs and is not a night's work.

## BUILD 1, the whole night: European nights become matches you can WATCH
Measured tonight (`tools/measure/euroreach.js`): **0 of 144 European ties carry live drives**, and 0 of 3855
games in the season's own week containers involve a continental club. Europe is resolved from its own dice
(`euroScore`), so a tester can qualify, win it and lift the trophy without watching a minute. Against Ian's
stated aim (full matches worth watching, beat Football Manager) that is the biggest hole in what I shipped, and
I first reported it as a curiosity.
**Scope, deliberately narrow so the blast radius is small:** only THE USER'S OWN ties go live, at most 17 a
season. Every other tie stays on the dice and must be bit-identical, which is an assertion, not a hope: keep
drawing and discarding the user's fixture from `E.rng`.
Hold the tie's game in `sea.euro`, NOT in `SEA.weeks`: putting a non-NAMES club into the week containers would
invert tonight's roster-keys fault across every reader of them.

## The go/no-go spike, answered by 01:30
Strength is the risk that kills this. The dice use club Elo; the live engine uses squad attributes, and NOBODY
HAS MEASURED the continental squads on the player scale. The round entry already records that the player scale
once made Bayern Munich weaker than a sixth-tier amateur side.
  play Arsenal against each of the 31 headless over many seeds; set W/D/L and goals beside `euroScore` at the
  same Elo gap; if they do not track, re-rate the continental squads FROM Elo, fitting on the English clubs,
  which are the only ones with both. Target: a simmed user club goes about as far as it does on dice today.
NO-GO means: say so in the morning status, keep the dice, and spend the rest on Build 2.

## Clock, REVISED 23:40 after Ian said: "the deadline is 1pm tomorrow for way beyond what we initially set,
## we'll just keep working you know" and "we actually just got a lot more compute so we can go hard we have to
## use as much as possible by 1pm tomorrow within the confines of my computer"
So: no 08:00 freeze. Work to 1pm, use the machine hard, and keep the builds finished rather than half-done.
MACHINE LIMITS, from tonight's own measurements, not guesses: 4 workers + 2 browser tests ran at load 26 with
40% memory free and no swapping (comfortable); 7 concurrent FULL GOLDENS hit load 96 WITH SWAPPING (harmful).
Memory is the binding constraint. So: 8-10 parallel for small headless work (a match sim, a dice draw), and
HOLD GOLDENS TO 4. Check pageouts, do not assume.
  23:40  calibration grid at real N (8 cells at a time), because N=40 gave a NON-MONOTONIC engine curve
  then   Build 1 (the user's European tie, live), Build 2 (Europa + Conference), Build 3 (cup competitions for
         the other sports: the NBA in-season tournament and college basketball's early-season tournaments are
         real, so "cup competitions" need not stop at soccer)
  then   verification at scale, which is what the compute is really for: every claim from a population, not a
         sample. Goldens 4 at a time, then the fast tier alone.
  12:30  status for 1pm

## SETTLED, and I was wrong: there is NO engine slot bias (03:10)
I raised "the match engine favours its second side, so every neutral-venue game in seven sports is unfair" as a
possible shipped bug. It is not one. The control arm settles it: the deficit FOLLOWS THE USER, not the slot.
  soccer    user home: slot two +8.8   user away: slot two -14.0   (sign flips)
  football  user home: slot two +7.0   user away: slot two -18.4   (sign flips)
  basketball +1.8 / +2.2, hockey -0.2 / +3.2  (no effect either way, and no real prompts to answer)
  baseball  -5.6 / -7.6, slot one better in BOTH arms: the home side bats last, which is correct
The cause was my own probe answering every in-match prompt with opts[0], which handicapped whichever side the
user was on. The advisor flagged exactly this confound before I acted on it, and it was right.
Consequences: EURO_TILT was NOT changed, and must not be on that evidence. The engine curve from the same loop
(gap 400 58.2% W, gap 700 80.0% W) is still sound for judging monotonicity, which is all it was used for.
THE BY-PRODUCT IS WORTH MORE THAN THE FALSE ALARM, and is a real figure for Ian: answering the in-match prompts
badly costs 8 to 18 points of win rate in soccer and football, and nothing measurable in the other three. That
is a direct measurement of how much in-match decisions are worth, which is the design aim ("only excellent
in-game decisions beat the sim"). tools/measure/slot-bias.js, N=500 mirrored pairs a sport, USERHOME=0/1.

## THE OVERNIGHT PLAN IS SPENT (noted 15:55, 10 Dec). Its clock ran to a 1pm deadline that has passed, and
## Ian has been directing work in person since. What governs now is his instruction of this afternoon, verbatim:
## "What in the world? Let's build those and chop Chop please it's been taking you too long", after he asked
## "I'm assuming we have uefa cup and Carabao cup built right? We've been on this for days" and the honest
## answer was no: soccer had the league, the FA Cup and the Champions League, and nothing else.
## So round 146 Build 2 is being BUILT now, not deferred, and the Carabao Cup with it. My testers-now
## recommendation is withdrawn; he overruled it and he was right that the gap was bigger than I had framed it.

## AFTER column, measured: theirs 34 of 34 named (100%), no "a forward" anywhere. Before was 10 of 25 (40%),
##   with 0 of 9 in the Europa League and 0 of 6 in the Conference League. TWO fixes were needed and the first
##   one silently did nothing: euroBuildPool wrote 24 men per club into u.roster, but sea.roster is a deep copy
##   taken at season construction (80_season.js:34) and the screen reads that copy, so every goal still said
##   "a forward". Had I called it done off the code change I would have told Ian the opposition was named while
##   none of it was. The squads are copied into the season now. NOTE: goal totals moved 25 -> 34, because real
##   squads change how the matches play out (the build sets program, perceived and trueBase too).

## BUILD 2 IS DONE AND MEASURED (18:15). Europa and Conference Leagues work end to end: the right clubs, the
## right words, named opponents, five knockout rounds, a champion, the rollover into season two through the
## real euroBank, an identical reload, and engines 44 and 45 unmoved (identical to d55d9a1, the commit before
## Build 2). Nine phone shots at 390px in all three competitions, no page errors.
## Faults found and fixed in Build 2, every one of them by measuring or LOOKING, none by reading code:
##   1. a Europa season seated none of its 35 clubs, so the first match threw inside Talent.eff
##   2. the opposition's scorers were "a forward" (0 of 15 named); now 34 of 34
##   3. the first fix for that did nothing, because sea.roster is a copy taken at season construction
##   4. the fixture title said "Europe" in every competition
##   5. the tab and its heading said EUROPE in a Conference League career
##   6. the action button said "Play the champions league", lowercased, in Build 1 too
## Three bugs the advisor caught BEFORE any of it ran: top four to the Champions League where this game gives
## England five, a club in nothing losing Europe entirely, and the banked order cut to eight.

## ROUND 146 CUPS: ALL FOUR COMPETITIONS WORK (21:10). Measured, every number from a run:
##   cups-all.js       48 of 48. Three careers (ucl/uel/uecl), a whole season each: the right competition, a
##                     champion in Europe, a winner in BOTH domestic cups, no swallowed errors, and all four
##                     screens rendering with no undefined or NaN.
##   lcup.js           16 of 16. Carabao ties per round 36, 24, 16, 8, 4, 2, 2, 1 over the real 92-club field
##                     (tiers 1-4), nobody drawn twice, nobody below the fourth tier, two-legged semis.
##   lcup-screen.js    14 of 14. The tab, your road, the bracket to Wembley, the winner named.
##   lcup-feel.js      6 seeds: 1.3 giant-killings a season (range 0-5), 4 distinct winners of 6, both domestic
##                     cups to one club in 1 of 6. Believable; Ian's target was "as rare as real life". No tuning.
##   euro-full/roll    knockouts, champions, and season two through the REAL euroBank.
##   euro-reload.js    9 of 9, all 231 rosters: a reloaded career is identical.
##   engines 44 and 45 IDENTICAL to d55d9a1, the commit before this work. Old careers untouched.
##
## What cost time tonight, so it is not repeated: about two hours proving the Carabao Cup changes nothing in the
## other competitions. It was never required. The cup is gated on engine 46, which is unreleased, so no career
## anyone holds can have it; the engine 44/45 fingerprints were the proof that mattered and they were already
## green. Ian stopped it with one question. The lesson is to ask who is affected by a difference before proving
## the difference is absent.
##
## THREE of my own probes passed or failed on nothing tonight, which is more than the game's own faults:
##   - the label probe reported "0 distinct" because buttonLabel() needs sea.half set; it measured nothing
##   - the history probe read U.history where the history lives on S.history, and I reported a bug that was not
##     one (the entry records its competition correctly: comp "uel", champion, runner-up and the player's fate)
##   - lcup-feel passed the seed FOURTH where newDynasty takes it SECOND, so "four seeds" was one season printed
##     four times, which is the whole reason Arsenal appeared to win every trophy
## A probe that cannot reach its case must FAIL. CLAUDE.md says so; I broke it three times in one evening.

## Running: nothing.

## NEXT, in order:
##   1. LOOK at a European night in a browser at 390px, in all three competitions. STILL not done, and it is
##      the one thing no harness check covers. The advisor called it the real risk for a watchable-match feature.
##   2. Soccer's goldens: engine 46 WILL move (new U keys euroOrder/euroCupWinner, and the new squads). Prove
##      45 and 44 do NOT move before re-recording 46.
##   3. The Carabao Cup, from scratch. The calendar is the hard part: soccer advances TWICE per step, so pick
##      weeks holding neither an FA Cup round nor a European night.

## OLD note, now answered: tools/measure/euro-scorers.js on the FIXED build (frozen3). The before
##   column is done and is in scorers.log. A previous attempt to queue this never ran: the waiter's own
##   `ps | grep 'euro-scorers'` matched its OWN command line, so it waited on itself forever. Never write a
##   process waiter whose pattern appears in its own command; poll for a marker the job itself writes.

## MEASURED, the before column (three careers, one per competition, 40 advances each, frozen build):
##   Champions League opponents: 10 of 10 goals NAMED (100%).
##   Europa League opponents:     0 of 9 named.
##   Conference League opponents: 0 of 6 named. It printed "a forward" instead (Rangers, Ajax, Olympiacos,
##   Athletic Bilbao). My club: 56 of 56 named in all three, so the fault was only ever the opposition.
##   CAUSE: euroBuild builds named squads into a career for EURO_FIELD only, so the 72 clubs of the two new
##   pools were enrolled in the talent engine with NO roster, and scPlayer (soccer/75_screens.js:16) returns
##   null without one. FIXED by euroBuildPool, called from euroRecomp, so a career builds only the pool it
##   actually enters: a Champions League career is untouched and a Europa one gains its own 35 clubs, not
##   some 1700 players nobody meets.
##   I was WRONG earlier and said the Champions League shared this fault, off a crude reader that counted
##   goalless games as nameless. It does not: 10 of 10.

## PREVIOUS job, finished: tools/measure/euro3-live.js against a frozen copy of the build
##   (/private/tmp/claude-501/s/085514742691/scratchpad/frozen), log live3.log. Four careers, one per
##   competition plus a control, each walking a season and reading the box score of every European game for
##   NAMES. Frozen because the first run was invalid: I rebuilt dist underneath it while it loaded dist per club.

## Next action, in order:
##   1. Read live3.log. The box-score names are the point: an unseated continental club is the empty European
##      box score this round already fixed once.
##   2. Look at a European night in a real browser at 390px, in all THREE competitions. Nothing in this round
##      has been seen rendered; every check so far is the node harness, markup or hashes.
##   3. Soccer's goldens will move: careers now bank two new U keys (euroOrder, euroCupWinner). Engines 45 and
##      44 must NOT move; prove that before re-recording 46.
##   4. The Carabao Cup, from scratch. Its hard part is the calendar, not the cup: soccer already runs a league
##      match, an FA Cup round and a European night through weeks that advance TWICE per step, so pick weeks
##      with neither an FA Cup round nor a European night in them.

## DONE this afternoon, measured: the Europa and Conference Leagues (cd14773). A career is in at most one, so
## sea.euro stays one record and only its identity changes. 19 of 19 in tools/measure/euro3.js. Three bugs the
## advisor caught before it ran: the rule sent the top FOUR to the Champions League where this game gives
## England five (a fifth-place career would have been moved DOWN); a club in no competition returned null,
## taking Europe from 12 of 20 clubs; the banked order was cut to eight, hiding a cup winner placed ninth or
## lower. My own probe found both new pools out of coefficient order, so the draw dropped arbitrary clubs.
STOPPED at 14:09, two minutes in, because Ian asked whether it was essential and it was not. His notes make
the fast tier the RELEASE gate, run on the build being released, which is his merge and not my branch push.
Everything changed in this round has already been run alone and passes, and the core guard carries seven fast
and seven full goldens with unchanged hashes. I should have sized the gap before starting a two-hour job.
The one real gap was that no golden walk draws a dressing-room talk card, so the guard's own surface was
uncovered. Exactly TWO tests in the tier touch the changed code (grep for talkHTML, answerTalk, attentionHTML,
ppl.pend, talkOpts, roomLine, personHTML over test/): test/morale.js and test/regressions.js.

DONE, 14:39 and 15:08:
- test/morale.js MATCH, 54 checks. That is the test that exercises the code the guard sits in, and the gap
  the goldens could not cover (no golden walk draws a dressing-room talk card).
- test/regressions.js MISMATCH, 4 of 11183 checks, and the PRE-ROUND build (a9a50c9) fails the IDENTICAL
  four, word for word, same 4 of 11183. So none of them belong to this round:
    basketball-coach-pro: a payroll of 224.3 past 221.686
    college basketball: promoting the healthy backup cost strength (1703 to 1675)
    baseball-coach-pro: the chance shown against the engine, mean 6.1 points, Cincinnati gap 31
    soccer: sim-ahead stops start ticked ({"deadline":true})
  I suspected the soccer one, since the transfer deadline is a sim-ahead stop and this round touched soccer's
  calendar. It fails the same on both builds, so that suspicion was wrong.
  WORTH KNOWING: regressions.js is NOT in the fast tier. It is the release smoke test (CLAUDE.md step 8, run
  against the root build), so no tier run tonight or in round 145 would have shown these four, and they have
  been failing for at least as long as a9a50c9. They will meet you at release time. Nobody owns them.

So round 146 is verified as far as it can be without Ian's decisions: every changed test run alone and
passing, seven fast and seven full goldens unchanged, the one test covering the core guard passing, and the
release smoke test proven unchanged by the round.

## Next action, in order
1. DONE at b7aca37 (Ian said "update them now", 10 December, 08:15). months.js walks to week 14 instead of
   14 presses and prints both ("week 14 of 14 in 17 presses"); trades.js re-opens the transfer window after
   its three settling advances. Both MATCH.
   The fixed trades.js then reached a real trade for the first time and found a GAME fault: a pending
   dressing-room talk about a man you then trade killed the team screen. Guarded at c1fa3a2. Gate: all seven
   fast goldens MATCH, hashes unchanged, soccer 93f3df03c9170e70 identical to the morning recording.
   IT IS LIVE IN THE PUBLISHED BUILD, measured 10 December 13:26, correcting what I said earlier.
   tools/measure/talk-gone.js with DIST at the pre-round build THREW the same "Cannot read properties of
   null (reading 'mo')" on the team screen: REACHABLE. My earlier line, that the patched trades.js passes
   pre-round so the walk does not reach it, was about that TEST's walk and I let it stand as if it were
   about the game. Construct the state and BOTH builds crash. So this round did not introduce the fault; its
   test fix uncovered one that has been shipped. Anyone who trades a man with a pending dressing-room talk
   loses the team screen.
   STILL OPEN, Ian's call: answerTalk throws on the same stale state (5 of 5 answers, contract and captain).
   Not reachable by a player now, because the card is not drawn and playing on is safe (ADVANCE SAFE). What
   should happen to a talk when the man leaves is a design decision.
   RUN ON BOTH BUILDS, 10 December, alone (Ian said "let them finish"):
   - hl-setting.js PASSES on the current build: MATCH, 89 checks, Full over 3 sports and Off over all 7. Its
     tier detail (no baseball Settings button, only 6 of 7 sports reached for Off) was the contention, not a
     fault. So nothing about baseball or the other six waits on it.
   - hl-hurt.js: MISMATCH on the current build, MATCH on the pre-round build (a9a50c9). The difference is
     soccer and nothing else. Before: 26 games, 3 with someone hurt. After: 27 games, 0 with someone hurt.
     The test needs one hurt man to have a case, so it fails honestly on an empty group, the way
     bowl-gate.js and goals.js are built to.
     OPEN, and this is the real question of it: did this round stop soccer players getting hurt, or is 0 of
     27 chance? If the rate were unchanged at 3 in 26, 0 in 27 has probability about 3.6 per cent, so it is
     suggestive and one walk cannot settle it. The other six sports still report hurt men (football 11 of 13,
     baseball 3 of 30), so any effect is soccer's alone.
     SETTLED, 10 December 12:37 (Ian: "measure it"), tools/measure/sc-hurt-rate.js, 5 seeds x 40 advances,
     same seeds and same length on both builds:
       pre-round (a9a50c9): 170 games, 57 with someone hurt (33.5%), 25 with one of mine (14.7%), 0 games
         against a club outside the league, 2 injury entries for my club
       current  (c1fa3a2): 178 games, 43 with someone hurt (24.2%), 15 with one of mine (8.4%), 39 games
         against a club outside the league, 2 injury entries for my club
     The injury system is NOT broken on this build: seed 42 alone gives 19 of 35 games with someone hurt, 11
     of them mine. So the game is fine and the test is thin.
     I am NOT claiming the rate dropped, even though the percentages fell. My club had TWO injury events on
     each build. mineG counts GAMES that fall inside an injury's window, so 15 against 25 is one or two
     injuries lasting different lengths, not a change in how often men get hurt. Two events a side cannot
     support a rate claim, and saying "injuries fell by a third" off these numbers would be the same error as
     the one-walk conclusions earlier in this round.
     What IS mechanical: active(t) returns [] for a club with no injury list (20_engine.js:286), so a
     continental opponent always reports nobody hurt, and 39 of 178 games now have such an opponent. That
     dilutes hl-hurt's own metric, which counts EITHER club, without any injury going missing.
     hl-hurt's 0 of 27 is its walk, not the game: it answers the LAST live option, my probe answered the
     FIRST, and at the same seed 5 mine saw 5 of 36 games with someone hurt where its walk saw none.
     FIXED at a30624b (Ian: "fix hl-hurt"). hl-hurt now builds the case for SOCCER ONLY: a healthy starter
     of mine is marked hurt before each soccer game, in the engine's own entry shape (20_engine.js:317), and
     the assertion is unchanged. A `made` counter records the constructions the game itself reported hurt, so
     it cannot pass on a construction that did nothing. MATCH on BOTH builds: soccer 27 of 27 built, 152
     clips, 0 naming a hurt man (26 of 26 and 129 clips on the pre-round build). The other five sports print
     identical lines on both builds and still reach the case on their own.
     OPEN, and worth someone's time: building the case in ALL SIX sports made pro basketball FAIL on 3
     clips and baseball on 4, both naming a man the test held to be hurt. I could not explain it and did not
     ship it, so the construction is confined to soccer. What was ruled out: the slot being reused by a fit
     replacement (measured, 0 of 57 injury entries had their slot taken by another man, so e.who and
     R[e.idx].n agree), and a namesake on the same club (the diagnostic enumerated every slot carrying that
     surname: only slot 0, reading FIT at the time of the hit). So under a heavier injury load than a normal
     career produces, those two sports MAY be naming a hurt man in a clip, which is what this test exists to catch, but the
     flagged man read FIT at the moment of the hit and that is not explained. Reproduce with the all-six version: mark a healthy starter hurt before every game.
     OPEN DESIGN QUESTION for Ian, separate from the test: should continental clubs carry injuries at all?
     Today they carry none, so a European opponent is never missing anyone.
2. DONE at 5089544: "golden in short" raised from the 600000 default to 1200000, with the measured figure
   in the note (255 s alone, real 255.21, MATCH 93f3df03c9170e70, past 600 s beside three other workers).
   NOT verified by a tier: two hours to confirm a timeout cap would cost more than it proves.
3. Build 2 on branch round146-build2: four self-checked pieces, out of the build. Its gate is qualification
   reach over 24 careers, which needs the game.
4. The round 145 tier's other known failures are unchanged and still unowned: longrun, polish, fb-full,
   boxscores, injury-games.

## Done and pushed: origin/cups at 10cae95, twelve commits, never main
- Build 1 complete, with one real fault found by the tier and fixed (the European box score had nobody in it)
- all six other games MATCH on fast AND full goldens, same hashes as before the fix
- an engine-44 and engine-45 soccer career is byte-identical to the pre-round build (2ae209ff871c91d8)
- soccer re-recorded on 76c8c6b: fast 93f3df03c9170e70, full 8f8d24a95424d252, and the two agree on the
  season they share. The hashes did NOT move, because neither walk draws a European box score.
- one-number.js fixed (the cup discriminator CLAUDE.md prescribes): MATCH 112 checks across 7 sports
- the known tier failures did not get worse; boxscores 2 of 51 to 1 of 51, injury-games 23 to 13, though that
  line prints no total so the drop may be fewer cases reached rather than more passing
- the morning status is at /private/tmp/claude-501/s/085514742691/scratchpad/status.md

## Where Build 1 stands at 04:00
FIXED and committed at 38725f8: the European box score had nobody in it. boxLines built its pool from NAMES,
the league's own clubs, so a continental club was never scanned. boxscore.js now MATCHes all 3288 checks.
The test under-reported it: it named three games and all TEN were affected, the other seven passing only
because a scorer's name shows up elsewhere in the loose substring check.

STILL FAILING, all three soccer, each one its own fault and none of them explained yet:
  one-number.js  1 of 112: "epl game 5: the card says 46% for Arsenal, the chart starts at 49% Brighton
                 (wanted 54)". The card and the chart disagree by five points.
  sc-ledger.js   SOLVED and FIXED at 890b33a. The live panel names a man by SURNAME, and Manchester City
                 signed Thiago Martins in the January window while Tiago Martins was already in the squad. The
                 panel's one row "Martins = 1 shot" was read as BOTH men's line: Thiago's own figure passed
                 and Tiago, a substitute with 20 minutes and no shot, failed against it. CLAUDE.md's
                 roster-slot trap, and the panel gives no slot to match on, so the comparison is not available
                 for either man. Ambiguous men are skipped and COUNTED: 24822 checks with 8 failing became
                 24781 with 0, and the summary says "32 skipped".
                 TWO THINGS WORTH KEEPING. I ruled this trap out earlier on a sound measurement and an
                 over-wide conclusion: I checked for duplicate surnames at ONE point in the season, found
                 none, and treated that as settling the season. A transfer window creates the clash later.
                 And it did NOT reproduce at WEEKS=35 (15211 checks, 0 failed), so a short run would have
                 called it clean, while it reproduced identically alone, so it was never contention.
  months.js      1, and EXPLAINED: "months done after 14 weeks: Aug, Sep". Soccer plays TWO advances on a cup
                 week, so a walk counted in ADVANCES now covers fewer calendar weeks. Measured on the same
                 34 advances: the pre-round build reached step 32, this one reaches step 25. CLAUDE.md already
                 records this shape ("any window arithmetic done in steps is wrong for soccer alone"). This is
                 a test expectation and whose round updates it is Ian's call, like injury-games.
SOCCER'S GOLDENS ARE NOT RE-RECORDED and will MISMATCH. That is deliberate: re-record once, LAST, after the
remaining failures are settled or explicitly deferred, never in the middle of a piece. Three attempts were
wasted tonight by re-recording too early.

## The tier's result, read at 03:24
175 ok, 13 FAIL. Five of the thirteen are the known list, and fb-header PASSED this time at 211s after timing
out at 1363s in the 21:59 tier, which settles that one as contention and not a fault.
  KNOWN   long careers hold the league's shape (longrun)
  KNOWN   playtest slips stay fixed (polish)
  KNOWN   football's full match plays every drive snap by snap (fb-full)
  KNOWN   box scores, leaders and awards against the real leagues (boxscores.js)
  KNOWN   an absence is counted in the club's own games (injury-games)
  TIMEOUT golden in short epl: the log says TIMEOUT at 600s, NOT a mismatch. Alone on the same build it
          recorded MATCH 93f3df03 in about three minutes, so this is tier load. Worth raising its timeout.
  UNLISTED, being classified now, with the file each one lives in:
    trades.js        trades in the season: offers, asks, kept, replayed, shut at the deadline, carried on
    one-number.js    one number before the game  (detail names SOCCER: "epl game 5: the card says 46% for
                     Arsenal, the chart starts at 49% Brighton")
    sc-ledger.js     soccer's one ledger  (detail: "man live vs box: 8", Brighton v Manchester City)
    months.js        soccer's monthly awards are true
    boxscore.js      box scores add up, big moments are true
  UNLISTED, browser, still to run after the node batch:
    hl-setting.js    Highlights set to Full survives a watch (detail: baseball "no Settings button (#hlp)",
                     "only 6 of the 7 sports were reached for Off")
    hl-hurt.js       a hurt man is never in a clip (detail: "soccer-coach.html: 27 games (0 with someone
                     hurt), 157 clips, 0 naming a hurt man" which reads like an EMPTY GROUP failing honestly,
                     exactly what CLAUDE.md says such a group must do)

## Next action, in order
1. Read the tier when it finishes. Classify every failure against the known list above; re-run fb-header.js
   ALONE before believing it either way.
2. Morning status for Ian: /private/tmp/claude-501/s/085514742691/scratchpad/status.md has the draft.
3. Build 2 is authored to four self-checked pieces on branch round146-build2 and is NOT in the build. Its
   next step needs the game (qualification reach over 24 careers), so it waits for the tier to finish.

## BUILD 1 IS NOT VERIFIED. Read this before merging or believing the commit messages.
Five tests pass on 6077688 and FAIL on e7c5bdf under the same load, measured at 03:38. Three of them are
internal-CONSISTENCY checks, not rate checks, so they are not explained by Europe's results having moved on
purpose. My earlier hypothesis in this file said they probably were, and that was wrong; it has been removed.
  boxscore.js   3 of 3288: "the box score has no players' lines" on Arsenal at Villarreal, Arsenal at PSV
                Eindhoven, and Porto at Arsenal. All three are EUROPEAN games. This is user-visible: play a
                European night and the box score has nobody in it.
  one-number.js 1 of 112: "epl game 5: the card says 46% for Arsenal, the chart starts at 49% Brighton
                (wanted 54)". The card and the chart disagree, which is a consistency fault.
  sc-ledger.js  8 of 24822: "man live vs box" on Brighton v Manchester City, step 28, a LEAGUE game, so the
                fault is not confined to European fixtures.
  months.js     1: "months done after 14 weeks: Aug, Sep". Either the walk is slower or a month did not close.
  trades.js     FAILS ALONE TOO, so it is not load, and the advisor was right that a specific wait never
                came true. It is a BROWSER test. Its last line before dying is soccer:
                  "soccer-coach.html  Jan 8 (Not in the middle of a cup week: after its second game.)
                   offers 13 for 24 pl..."
                then: page.click timeout waiting for locator('[data-tdshop="0"]'), the trade shop.
                So on soccer the test walks to a date it believes is NOT inside a cup week, and the trade shop
                never appears there. This round added a midweek European night to weeks that previously had
                only a league game, so the test's idea of "after its second game" may now land inside a tie.
                THE PLAYER-FACING QUESTION, which must be answered before this is called a test-only fault:
                can the user still reach the transfer shop in a week that holds a European night? If not, that
                is a real fault and the bigger one of the two. Measure it on a screen, do not reason about it.
cdbac26 IS PUSHED and its commit message claims Build 1 was checked. That claim is now wrong and the next
commit says so. Nothing has been merged, and nothing should be.

## Done tonight and still true
- the branch is pushed: origin/cups at cdbac26, ten commits. Never pushed to main.
- all six other sports MATCH on fast AND full goldens, after four core files were touched
- an engine-44 and engine-45 soccer career is byte-identical to the pre-Build-1 build (2ae209ff871c91d8)
- a reload replays Europe identically on four careers, including one with 250 answered in-match prompts
- fairness over 24 paired seeds: 75.83 against 75.83, a paired difference of +0.00
- every stake line read off a real rendered screen on four careers, the final included
- soccer re-recorded, fast 93f3df03 and full 8f8d24a9, and the two records agree on the season they share
- the rivalries merge check answered: 137 euro fixtures over 12 careers, none missing g.cup


## What is already proved about Build 1, so nobody re-measures it
- all six non-soccer fast goldens MATCH on properly rebuilt pages (four core files were touched)
- a reload replays Europe identically on four careers (the season is replayed, not saved, so this matters)
- fairness over 24 paired seeds: 75.83 against 75.83, paired difference +0.00
- every stake line read off a real screen on four careers, the final included

## Build 2 (Europa and Conference League) NOT started, on purpose
A finished Build 1 beats Build 1 plus half a Build 2. It needs about 70 more continental clubs, three
competitions, qualification by league position and the FA Cup, their own trophies, history and screens. The
machinery it would build on now exists and is measured.

## Not mine while he sleeps
Never merge, never push to main, never publish. Do NOT update `injury-games` (round 143's piece, twice put to
Ian). Do NOT decide the Champions-League-only design call.

## Round 145, European cups (branch `cups`)

Ian's rule, in his words: "The teams that are in Europe should be based on who starts in Europe in this season
in real life (for the first season, after that it should be all based on where you finished)."

Done and measured
- The REAL 2026-27 Champions League league phase, 36 clubs: the 31 non-English ones in `88_euro.js` under their
  own real names (this game uses real club names and invents only players' names), plus the five England sends.
- Season one's English five are the real ones: Arsenal, Aston Villa, Liverpool, Manchester City, Manchester
  United. Aston Villa is NOT a top-five club by strength, so the list is written down, not derived.
- After season one it is where you finished, banked at season end by `euroBank` from `LEAGUE.position` while the
  finished season is still in SEA. Proved on a played season: positions 1-5 gave Arsenal, Manchester City,
  Manchester United, Tottenham, Brighton.
- Strengths from the real UEFA coefficients, fitted on the five clubs in both lists: 1626.9 + 4.040 * coeff.
  Matches are played on `u.perceived` (80_season.js:32), and perceived equals program for these clubs at career
  start, so the fit is on the right scale (measured, not assumed).
- Name pools: Turkish and Ukrainian are new, Greek connected to the pool it already had, Belgium splits Flemish
  and French, Azerbaijan borrows Turkish as a stated approximation.
- The draw: circle method, 8 games each, 8 nights clear of cup weeks and the transfer deadline.

Four bugs this round, each found by a control and NOT by the feature probe
1. Strengths were on the PLAYER scale (58-74) where club Elo is wanted (Arsenal 2176): every European club was
   built weaker than a sixth-tier amateur side. The probe only asked whether men existed.
2. `u.history` DOES NOT EXIST in this game. History is `S.history` and holds only the coach's own club, so the
   "where you finished" branch was dead code and every season would have sent the same five clubs forever.
3. Naming a man's country took three attempts: putting the new countries in `LEAGUE.nat.mix` changed English
   name GENERATION (natName falls back on it) and moved soccer's engine-45 golden; concatenating them inside
   `natOf` changed what existing men are LABELLED (the list is weighted, a longer list picks differently). Only
   a last resort, read for a man natOf could not name at all, leaves every old answer identical.
4. A probe that passed vacuously: the bank's ordering check passed on an alphabetical list, because at career
   start `LEAGUE.position` is 0 for every club. Only playing the season out with `doAdvance` showed it.

The design fork for playing the matches, priced by `tools/measure/euro-spike.js`
Routing a European game through the engine's own `_resolve` needs 31 clubs that are deliberately NOT in NAMES to
carry per-club state. Found in order, each by the throw it caused: `talent.inj`, `talent.slope`, `hfa`,
`staffAdj`, `confrec`, `rec`. With those six seeded the match plays, and the next throw moves downstream into the
people system. So the cost is every subsystem keyed on NAMES, each of which then feeds screens, stories and the
ledger: the same invariant whose violation caused the `styleTable` bug.
RECOMMENDED and being built: settle European matches on Europe's own dice, outside `_resolve`. Near-zero blast
radius on the English game. It costs goalscorers and injuries in European games, which is a real reduction in
ambition and is written down here as one, and it can be upgraded later for the user's own games alone.
Also found: `80_season.js:20` logs goals as `NAMES.indexOf(opponent)`, which is -1 for a continental club, so the
goal log could not describe a European game even if the match were played through the engine.

The matches are PLAYED (round 145, on Europe's own dice)
- 144 ties a season, every club eight, a 36-club table whose arithmetic is proved against its own results.
- Calibrated on this game's own football, measured over 3692 league games: goals a game 2.51 against the
  league's 2.51, home 1.35 against 1.37, away 1.16 against 1.14, home wins 43% against 41%.
- KNOWN LIMITATION, not hidden: draws 24% against the league's 31%. Goals settled on dice are too rarely level,
  and the shared tempo that lifts draws distorts the scorelines (at 0.45 draws reached 26% but 0-0 became the
  commonest score at 14% against the league's 11%, and 1-1 fell out of the top four). The probe guards the
  measured 24% rather than a band loose enough to hide the gap.
- Two modelling bugs found by measurement, not reading: home advantage counted twice (the 1.37/1.14 split IS the
  home advantage, and `LEAGUE.tuning.hfa` was added on top: 1.78 home goals), then the Elo tilt inflating the
  total, since 1.37m + 1.14/m rises either side of m=1 (1.59 home goals). Normalising the pair fixed both.
- Engine control: engine 45 MATCH, engine 46 `universe` alone, so no career in progress gains European football.

The surface is DONE (round 145)
- A Europe tab on the Table screen, behind `LEAGUE.ui.extraTab` so core carries no soccer-specific code and
  `nextUpHTML` (the rivalries session's region) is untouched. `on()` hides it in a career with no European
  football, which is why engine 45 still MATCHes.
- It opens with where your club stands ("Arsenal are 23rd on 8 points from 8 games"), then the 36-club table
  with the top eight marked through and nine to twenty-four in the play-off places, then the latest matchday.
- Continental clubs render as PLAIN TEXT, never `TL()`: a team link to a club with no team page is a dead end.
  The probe checks all 31. It borrows none of the FA Cup's round names, checked against the real names.
- What the golden covers, exactly: the walk renders the Table screen twice and so sees the tab's EXISTENCE (the
  word "Europe" in the subtab bar, which is what moved soccer's `screens` on engine 46). It never opens the
  tab, so the table's CONTENTS are covered only by tools/measure/euro-screen.js.
- A trap worth remembering: the SCREENS dump is HTML-STRIPPED TEXT. Grepping it for `data-sttab="euro"` or
  `>Europe<` finds nothing and looks like proof the surface is invisible. Grep for the words a player reads.
  Also, SCREENS must be a DIRECTORY, not a file, or the run crashes and prints nothing at all.

The knockout is DONE (round 145), and there is a champion
- League phase on eight nights at steps 4, 6, 9, 12, 16, 19, 22, 24, all before the window shuts at 28. Then
  nine knockout nights, 35 to 44: play-off, last 16, quarters and semis over two legs, the final alone at 44.
- Pairings use NO dice: the play-off is 9 v 24 down to 16 v 17 off the league table, later rounds pair survivors
  by league-phase rank, and the higher-ranked club is home in the second leg. Penalties when level on aggregate,
  recorded on the tie. The final is neutral.
- Measured over 30 seasons: rounds of 8, 8, 4, 2, 1; one champion every season; no club twice in a round;
  champions average strength rank 3.4 of 36 (best 1, worst 18), which is also the Elo tilt calibration.
  Winners read as real football: PSG, PSG, Bayern, PSG, Bayern, Bayern, Real Madrid, Inter.
- The trophy, the history entry and the season card all CHAIN 87_cup.js rather than replacing it. The history
  key is OMITTED entirely when a career has no European football, since even `euro:null` would move the golden
  `history` hash for careers in progress.
- The tab shows the champion, then the bracket with aggregates and penalties, then the table.

Two core bugs this piece, both found only by the FULL golden
- `attrRecentre26` (93_attrs.js) took a group-wide attribute shift over every key in `u.roster`, so the 31
  continental clubs moved all 164 English clubs. Measured: 164 of 164 changed. It runs on a summer only, which
  is why season one was clean and season two moved games, post, champion, rec, poll, heis and history. Second of
  this family in that one file after `styleTable`. Fourteen FAST records passed while it was live.
- Every career got the IDENTICAL Europe: both RNGs were seeded from the year alone and season one's field is
  fixed. Now seeded from S.seasonSeed. Half of that fix silently failed to apply first time and the probe passed
  anyway, because a different draw alone makes results differ: the check now tests the seed itself.

Left on this feature
- The user's own European night has no next-up line, since `nextUpHTML` belongs to the rivalries work.
- "In Europe" is the Champions League only: no Europa or Conference League. Ian's call.
THE CORE FIX IS CLEARED, by the seven FULL goldens (multi-season, summers reached), round 145
- ENGINE 45, all seven MATCH: football-coach-pro 8dc6da3b165d4cf8, football-coach 928e52e98037e151,
  basketball-coach-pro 64fed6402ee4e86c, basketball-coach 81c2c8af23f2b3dc, hockey-coach-pro 2615ab50c9c7334c,
  soccer-coach 444f0e36ed28712e, baseball-coach-pro 13cde6361b250ba5. So attrRecentre26 reading NAMES changes
  nothing for any season already in progress, in any of the seven, across summers.
- ENGINE 46 full: the six non-soccer games move `universe` only; soccer moves `history`, `screens`, `universe`.
- And the MECHANISM, which is why those matches are not luck (`tools/measure/roster-keys.js`): six sports keep
  EXACTLY NAMES in u.roster (32, 132, 30, 365, 32, 30 keys, none outside), so reading NAMES rather than the map's
  keys is a no-op there. Soccer alone holds 195 keys for 164 clubs, the 31 continental clubs outside by design.
- All four soccer probes MATCH on the finished build, so the bracket's printed order is fixed and measured.

(superseded) A final FULL golden on the finished build was OWED, and it was the one real gap. The fast controls pass for all
  seven, but the FAST walk is ONE season and `attrRecentre26` runs on a SUMMER only, which is exactly the
  blindness that hid the original bug. Only the seven full goldens clear a core change. `tools/measure/
  roster-keys.js` is the cheap version of the same question (does any sport keep anything in `u.roster` that is
  not in `NAMES`) and has not been run yet.
- The bracket's printed order was wrong and is fixed but NOT yet re-measured on a build: legs printed in the
  ground's order under an "a v b" label, so "A v B 0-2, 1-0" could sit beside an aggregate of 3-0, and the
  champion line printed the loser's goals first when the winner played away.

Pre-existing failures, NOT round 145's (measured on a round144 base build with none of my code)
- `test/migrate.js` MISMATCH 60 of 2253 ("Alabama#1 after 2026: tab 1 differs" and the like).
- `test/boxscores.js` MISMATCH 2 of 51: the three-point leader band (3.2 against a 3.2 floor) and soccer's deputy
  keeper never starting (0 starts).
- `test/sc-pb.js` **WITHDRAWN IN FULL. My "six ways" were ONE page read six times.** sc-pb.js:10 hardcodes
  `path.join(__dirname,'..','dist','soccer-coach.html')` and contains ZERO occurrences of DIST (only 97 of 242
  test files read it), so every DIST I passed was ignored. Run the only way that works, from inside each
  checkout: main MATCH 106791, round143-rivals MATCH, dbe273a MATCH, round144 MATCH, cups MISMATCH. A REGRESSION,
  AND MINE. Bisected to 65d94f2 (commit 1 b2aca85 MATCH, commit 2 MISMATCH). Fixed; see ARCHITECTURE round 145.
- `test/fb-full.js` the football browser test: MISMATCH on main too, and it fails ALONE, so contention is not it.
- `test/migrate.js` MISMATCH 60 of 2253: on main as well, and the rivalries session measured the same 60 on its
  own build and on e61fdbc.

**ROUND 145's REAL BUG, found on the tester's path and fixed (21:09).** Nothing else covered it: an existing
career made on engine 45 adopts 46 at its next summer, and `euroBank` refused because it is gated on the
career's own engine while the engine flip happens 43 lines LATER (99_app.js:1631 banks, 1674 flips). So a
migrated career banked nothing, `euroEnglish` found no order, and fell back to the written-down real 2026 five
in whatever year the save had reached. That breaks Ian's rule (real five in season one, where you finished after
that) for EVERY career a tester already has.
Fix: bank when the career is adopting this engine too, since the flip at 1674 is unconditional.
  `tools/measure/euro-migrate.js`  MATCH all checks; entrants now Arsenal, Man City, Man Utd ... as the table says
  engine 45 soccer fast           29353b3ffff6bc36 before AND after, so old careers are untouched
  engine 46 soccer fast           MATCH 5a630d506e243353, unchanged, so no re-record is needed
- A TRAP I nearly published: `cut -c1-55` on the before-run truncated its 56-character line and dropped the last
  digit of the hash, which read as a one-character difference between the engines. Counting the characters is
  what caught it (15 against 16). Never pipe a fingerprint through `cut`.

**MEASURED ON MAIN, 384e9f4, built from a clean git archive (20:56). This is the list that counts:**
  longrun    MISMATCH 1 band out      pre-existing
  polish     MISMATCH 1 check         pre-existing
  boxscores  MISMATCH 2 of 51         pre-existing
  migrate    MISMATCH 60 of 2253      pre-existing
  fb-full    MISMATCH                 pre-existing
  sc-pb      **A REGRESSION, MINE, FIXED**  see the WITHDRAWN note below: my seven builds were one page
  injury-games  **MATCH on main**     fails 23 here, all hockey: A STALE TEST, NOT A PRODUCT BUG (below)

- **HOW I GOT injury-games WRONG, and it is a method fault, not a slip.** I called it pre-existing because it
  failed identically on my round144 base. But round144 CONTAINS the round-143 commit that causes it, so the
  identical count was confirmation that both trees share the cause, not that the fault predates the round. The
  rivalries session put it best: an identical count is not an identical failure. I used matching counts as
  clearance for four of the five and only diffed the failure sets for one. A base is not a base unless the
  suspect commit is absent from it: `git merge-base --is-ancestor <commit> origin/main`.
- **WHY THIS ONE MATTERS MORE THAN THE NUMBER.** The release procedure treats everything on the known-failures
  list as acceptable and investigates only what is NOT on it. So a regression written down as a known failure
  ships unexamined.
- **AND THEN THE REGRESSION TURNED OUT NOT TO BE ONE. Measured, not read.** Bisect: dbe273a^ MATCH, dbe273a
  MISMATCH 23. So the commit is the cause. But the cause is a DELIBERATE change and the badge it produces is
  CORRECT:
    hockey's season is 194 steps; the failing men are out 226 or 97 steps with 108 or 88 left
    `tools/measure/injwhy.js`  prints injSeason's own inputs for them
    `tools/measure/injback.js` watched one to the end: Calgary's Cam Lowe, badge "OUT season" at step 86,
      season ended at step 222 WITH HIM STILL OUT. The badge was right.
  The roster screen's "out 46 games" and the badge's "out for the season" are BOTH true; they differ in form,
  not in fact. injury-games asserts the badge must print the count, which is what dbe273a set out to change.
  So the test's expectation is stale and the product is fine. It still must not sit on the known-failures list,
  because the list is the thing nobody investigates.
- **SETTLED on 30 men, not 1 (21:26).** The rivalries session refused my Cam Lowe measurement as a
  generalisation and was right to: n=1 standing in for 23 is the most persuasive possible form of the
  read-the-first-few error. `tools/measure/injback-all.js` watches EVERY man the badge is shown to, across every
  club, to the end of the season including the playoffs. Edmonton 0 of 11, Toronto 0 of 10, Calgary 0 of 9: true for
  all 30, BUT those three runs were ONE SEED (SEED defaults to 1 and I never set it; the sweep is NAMES.forEach
  either way), so they are three careers at one seed, not three clubs. The weight belongs to the rivalries
  session's 51 men over three distinct seeds on its own build and loader. 81 men, four seed conditions, 0 lies.
  AND ITS FIRST VERSION SAID THE OPPOSITE: 1 of 11, 2 of 10, 1 of 9 "came back", which would have made dbe273a a
  real fault. Every one of them was at step 222, the SAME step in three separate runs, because the probe recorded
  a man as back on the advance where he leaves the list and the season-end transition CLEARS that list. Four
  independent recoveries do not coincide on one step. A return now counts only before the closing step, and the
  probe prints how many left at it. I nearly published a confident correction of a conclusion that was right.
  This reconciles their figure too: hockey's 9 still out at the end against my 10-11 told "season" is the same
  population; the 19 who came back are men whose badge never said it. No contradiction.
- Both sessions got this wrong in opposite directions and for the same reason: neither of us asked whether the
  man comes back. I called it pre-existing off a matching count; the rivalries session called it a product
  regression off the badge disagreeing with a number that is also correct. The question that settled it in one
  run was "does he ever play again this season", and it took one probe.
- **A TRAP, and the best thing this round found.** Two runs that make a DIFFERENT NUMBER OF CHECKS are not the
  same walk, so neither can confirm nor refute the other, and the MATCH/MISMATCH line hides that completely.
  103461 against 106791 is what exposed this; read the check count before the verdict.
- **BUILD_ID IS NOT A GIT HASH.** `build.py:55` sets it to `sha1(head+js+tail)[:7]`, a fingerprint of the page's
  own content. I saw seven hex characters in the published page, took it for a commit, and "verified" it with
  `git merge-base --is-ancestor d0645e1 origin/main 2>/dev/null && echo yes || echo no`, which printed **no**.
  That no was exit code 128, the object does not exist, with the fatal swallowed by 2>/dev/null. An error read as
  a negative answer, which is this round's recurring fault in its purest form.
  Used properly it is a better tool than a commit id: the repo-root page stamps **d0645e1** and MY OWN BUILD OF
  origin/main stamps **d0645e1**, so the published pages ARE main, byte for byte by content. (round143-rivals
  6ef1d2a, round144 a99b6f4, cups 119d63c.) So "it fails on the published build" WAS evidence about main after
  all, and my retraction of it was the mistake, not the claim.
- Never put backticks inside a double-quoted `git commit -m`: the shell runs them. One commit message here lost a
  line that way and printed a git fatal into the terminal instead. Use a quoted heredoc.
- Both identical three ways: on cups at engine 46, on cups forced to engine 45, and on the round144 base. Forcing
  engine 45 alone does NOT clear my code, since attrRecentre26 is not engine-gated; the base build is what settles
  it. Soccer's keeper was the one to suspect, because the fix deliberately moves soccer's attributes on engine 46.

Engine controls, round 145 (fast, on 787737c)
- ENGINE 45, all seven MATCH: football-coach-pro 0e0354d8d384ef42, football-coach a019da2d15dc688b,
  basketball-coach-pro 4d5be7e2b860eca3, basketball-coach 605ccab003d46445, hockey-coach-pro c5ccbf0c434c7996,
  soccer-coach 29353b3ffff6bc36, baseball-coach-pro 6ece7aca702aec1e. So no season in progress changes.
- ENGINE 46: the six non-soccer games move `universe` only; soccer moves `history`, `screens` and `universe`.
  The `history` move is the proof the European result reaches the history book rather than being dropped.

Two process traps this round, both mine
- `wait -n` does not exist in macOS /bin/sh (bash 3.2), so a guard written as
  `while [ $(jobs -p|wc -l) -ge 4 ]; do wait -n || break; done` breaks out and launches EVERY job at once. Use
  explicit batches with a plain `wait`.
- The built pages are football-coach-pro, football-coach, basketball-coach-pro, basketball-coach,
  hockey-coach-pro, soccer-coach, baseball-coach-pro. A control written with the build.py ARGUMENT names
  (nfl-coach, cfb-coach, nba-coach, ncaab-coach, mlb-coach) dies on ENOENT, and five of seven controls read as
  crashes rather than as a typo.
- The cap is the MACHINE's, not a session's: the rivalries session and I reached 11 golden processes between us
  at load 6.8. Take turns.
- Still unrun from the advisor's list: the existing tests that touch natOf, NAT_POOLS, sttab and standTab; the
  `LEAGUE.nat.also` engine-gate diff; the multi-season squad check for the continental clubs.
- Continental clubs are absent from the style table (`93_attrs.js`), right while they are only opponents and
  wrong once they play.
- "In Europe" is read as the Champions League only, so real Europa and Conference League clubs get nothing in
  season one. Ian's call.

# RESUME

## Round 145's tier (HISTORY, not running)
Started 21:59 and superseded: source changed after it, including core. Its log is at
/private/tmp/claude-501/s/085514742691/scratchpad/tier-r145.log. Kept only so nobody re-reads it as current.
Round 146's own tier has NOT started yet; it is step 2 of Next action.

## Round 144, in progress: the trade deadline as a day you are handed

Branch `round144`, cut from `round143` at e61fdbc. `round143` was put back to e61fdbc after I committed 96d9b89
onto it by mistake; nothing was pushed wrongly.

### Done and measured
- **The sim stops on the last day the window is open**, in the five leagues that have one. `tools/measure/
  deadline-stop.js`: 5 of 5 stop once, on their own last open day, market open, season still completes; both
  colleges 0; published build 0 of 5. The day is found from `tdLastOpen()`, which already existed (I wrote a
  duplicate of it first and removed it), not from `tdState().open`, which also shuts on a cup week and once you
  have used your three deals.
- **It is the fifth sim-sheet switch, and the only one that starts on.** The first cut was unconditional and
  `test/sim-ahead.js` failed it 5 of 33: with every stop off, simming must reach the end (Ian's rule, "sim ahead
  should just sim"). Now MATCH 33 of 33. Measured per league: untouched save has the row ticked, unticked never
  stops and still reaches the end, sheet draws 5 rows in the pros and 4 in both colleges.
  **Ian's to overturn:** starting ON reverses the recorded "they start off too" for this one switch. A switch that
  starts off is a feature no tester would meet.
  The v3 save upgrade keeps a v2 save's four switches and does NOT keep an unversioned save's, because those had
  all four on and the v2 bump turned them off deliberately. The first version of that line copied them for both
  and would have undone Ian's decision for the oldest saves; caught in review, fixed, and measured on built saves
  (`/private/tmp/.../sv.js`, five checks).
- **Flow, not dice.** A full season simmed through `simRun` with every stop taken gives identical club records on
  both builds, in all five leagues (nfl and nhl confirmed; the other three are the job above). No engine gate.
- **The day was already furnished, and only soccer was not.** `tdReminder()`, `tdIncoming()`/`tdOfferCard()` and
  `cpuTradesHTML()` already existed; the gap was the stop. Soccer alone drew no card, excluded by its own
  `T.window`, so the one day its window was shutting it had nothing to say. Fixed, in its own words (transfers,
  matches). Pro basketball still draws no shared card and should not: it sets `trade.on` and has its own front
  office screens.
- **A published fault, found on the way and fixed.** Soccer's state line read "The January window: open until
  Feb 2", a real-world date the game never reaches: the window closes as soon as the month leaves `T.window`, the
  last league step inside January is Jan 26, and the next is Feb 1, already shut. It promised six days that do not
  exist. Both that line and the card now name the last step you can really deal on, from `tdLastOpen()`.

### Measured and NOT covered by the goldens
All seven fast goldens MATCH untouched, and that proves less than it looks: the golden walk draws no trade surface
at all. A `SCREENS=` dump of pro football's fast walk is 66KB with 34 hits of ordinary screen text and **zero**
occurrences of "trade" or "deadline". So the goldens cannot see this change either way, no re-record is needed,
and the only cover is `tools/measure/deadline-stop.js`, `tools/measure/deadline-day.js` and `test/sim-ahead.js`.

### Pre-existing failures, identical on the published build (not mine)
- `test/polish.js` ncaab: "no one with 10+ games is without a rebound" (UMass Lowell Caleb Sakamoto, 17 games, 0).
- `test/stakes.js` soccer: "the title caught only on the last day".
- `test/recruiting.js`: MISMATCH 2 of 2 games, both builds (carried over from round 143).

### Next action
1. Soccer's European cups, the third feature Ian asked for. Branch `cups`, cut from `round144` at 252b6d9.
   Scoped and measured, NOT yet built. Europe today is a promise and nothing more: the table paints Champions League places and a club objective reads "A top-seven finish and a
   European place", and no European match is ever played. The constraints found while orienting: core reads
   `LEAGUE.cup` as singular (pro basketball reads it too, and `LEAGUE.cup.rounds[g.round+1]` would print FA Cup
   round names on a European result), `SEA.half` is a boolean that `planKey` and `tdState()` both read so every
   step must stay two parts, no European night may fall on a `CUP_ROUNDS` week or on `tdLastOpen()` (which would
   make deadline day a half-step and fail `deadline-day.js`), and opponents from outside the league's divisions
   leak into tables, transfers, `tdClubs()`, awards, records, nation mix and `rankMap`.

   **Measured rather than assumed (`tools/measure/foreign-club.js`, `tools/measure/soccer-calendar.js`):**
   - Squads are NOT a data build. `15_real.js` authors the twenty Premier League clubs only and says so: "The
     pyramid below the twenty stays generated." All 144 clubs in tiers 2 to 6 are generated from a strength, so a
     continental club is a name, a nation and a strength. The nation mix is per tier and England-centric
     (`21_natmix.js`), so a foreign club needs its own mix, which is the one real data piece.
   - The calendar has room. A soccer season is 46 steps; the club plays 38; the FA Cup already owns weeks
     7, 10, 13, 17, 21, 25, 29, 33, 38 and 45; the window shuts on step 28. That leaves **28 free nights**, and a
     modern league phase of eight plus a knockout needs about fifteen.
   - The leak, for a club in no division, is small and specific: `cupTier()` THROWS on `DIVS[CONF[t]].tier`;
     `LEAGUE.position()` quietly returns 0, which is worse than nothing because it can render as a position;
     `CONF`, `rankMap`, `SEA.rec` and `SEA.roster` return undefined; and `tdClubs()` is already correct, keeping
     its 19 and excluding the stranger, so transfers will not offer deals abroad.
   - So the shape: European clubs get entries in `SEA.roster` and `SEA.rec` but stay OUT of `NAMES`, so tables,
     transfers and awards never see them, and the two division lookups get a guard. The invariant to hold is that
     the tables still count 164 clubs while the roster holds 164 plus the European field.
   **Built and measured (branch `cups`): the continental field exists.**
   - 31 continental clubs in `src/leagues/epl/88_euro.js`, each a name, a country and a strength, with squads from
     `LEAGUE.offseason.newRoster` on a SEPARATE rng stream so the career's own draws cannot move. Engine-gated at
     46, and `ENGINE_NOW` is now 46 (this piece claims that number; the rivalries session was told not to).
   - Measured (`tools/measure/euro-field.js`): 31 of 31 squadded, 24 rated men each, Bayern 19 Germans of 24,
     them, and `LEAGUE.position` no longer throws on one.
   - **Old careers never change, proved:** `ENGINE_NOW=45` reproduces all seven committed golden hashes exactly.
     On engine 46 every sport moves `universe` and NOTHING else, soccer included.
   - **A latent core bug this found, and fixed:** `styleTable()` in `src/core/93_attrs.js` took a mean and
     deviation of style scores over EVERY key in `sea.roster` and z-scored each club against them, so any club in
     the roster map reweighted every other club's tactics. With the field present, soccer's whole season moved
     (games, post, rec, poll, heis, history, screens) while the six other sports moved only `universe`; with the
     field emptied on the same build, soccer moved only `universe` too, which pinned it. It now reads the league's
     own clubs (`NAMES`), a no-op for all seven today, and the engine-45 run above is the proof. The bug predates
     this feature: any sport that ever put a non-league club in the roster map would have reweighted itself.
     Consequence to revisit: continental clubs are absent from the style table, which is right while they are only
     opponents and wrong once they play.
   - Three mistakes of mine, for the record: a double gate (the outer `LEAGUE.euro.on()` reads the global
     `ENGINE_V`, still 1 while a universe is built, so nothing was made at all); squads drawn off the career
     engine, so names-by-origin was off and a Spanish club read "Tariq Nakamura" with no country for any of its
     24 men (fixed with `atEngine(u.engV,...)`, the pattern two lines below); and a probe that crashed instead of
     failing when a squad was missing.

   **The league-phase draw is built and proved legal (not yet played).** 36 clubs (five English places plus the
   31), 144 games, every club exactly eight, no pair twice, nobody out twice on a night, nights spread at steps
   1, 5, 11, 16, 23, 30, 35 and 40, clear of all ten FA Cup weeks and of the step the window shuts.
   `tools/measure/euro-draw.js`, 12 checks. The five English places read Arsenal, Manchester City, Liverpool,
   Chelsea, Manchester United at seed 1.
   Entry is last season's top five by the same rule that paints the table zone; season one has no last season, so
   it takes the five strongest and **whether a new career should instead start outside Europe is Ian's call**.
   The draw uses the circle method so those properties hold by construction. The first version paired by
   shuffling and searching and chose home and away with two separate coin flips, so a club could be drawn as both
   sides; the probe caught 69 pairs drawn twice, clubs playing between three and twelve games, 54 clubs out twice
   on a night, and every night inside the opening nine weeks.

   **Next, not started: playing them.** The matches themselves, a standing of its own, and a result card that
   does not borrow the FA Cup's round names. Recommended: the
   Champions League only, entry from the same constant that paints the
     table zone, a league phase of eight nights on free midweek steps, results and a standing of its own, no
     knockout yet. Engine-gated on the next `ENGINE_NOW`, since extra matches run `talent.advance` and so move
     injuries, bans and therefore league results. Seeding season one's entrants so testers meet it immediately is
     Ian's call.
   - Not yet measured: whether soccer's golden `CASES[0]` club is an entrant. If it is not, the golden walk is
     blind to the whole competition, the way it is blind to the trade surfaces.
2. Not yet run for this change: the fast tier. Six trade tests pass (`nba-fo`, `hotseat-moves`, `picks`, `lines`,
   `careers-moved`, `nba-stability`) and the five sim-sheet tests pass (`sim-ahead`, `stakes`, `polish`,
   `stalepane`, `reload-browser`, with stakes and polish failing identically on the published build).
5. Soccer's European cups, the third feature Ian asked for, is not started. It shares an `ENGINE_NOW` bump with
   any gated work, so it must not run beside one.

### Round 143, parked (branch `round143`, pushed, head e61fdbc)
Injury badge one-source-of-truth fix and market nation tags. Built, measured, golden-proved display only, NOT
gated by a tier. Unverified: the six squad tests never ran, five market "offer" sites unexercised, draft night
unmeasured, and the "45" in the `outFor` comment is weekly sightings, not 45 distinct men.
