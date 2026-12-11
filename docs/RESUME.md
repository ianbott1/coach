# RESUME

## Running
The fast tier on the ENGINE 48 build, started 12:43 on 11 December.
Log: /private/tmp/claude-501/s/085514742691/scratchpad/tier148.log
Nothing may run beside it, and nothing may be written to dist/ or to src/core/20_engine.js or
src/basketball/50_game.js while it runs (four tier tests read those two off disk).
Known failures to expect, from round 147's tier on the released build: longrun, polish, fb-full, boxscores,
injury-games. Anything else is new and gets investigated.

## ROUND 147 IS LIVE. Ian merged it himself at about 11:50; origin/main, main and round147 are all 73223e0.
The merge switched this shared checkout to main under me mid-task, which is worth knowing: my own files
briefly read as deleted. Nothing was lost, round148 was intact on its branch.

## Round 148, branch round148, 6 commits: STAGE THE MOMENTS, engine 48. VERIFIED.
What it does: a FLOOR under the moments a game stages. Only a stretch the player's own mode left with
NOTHING is escalated to "all" clips, and only when that stretch changed the lead or the game is behind a pace
of three. A game already staging moments is untouched.

Measured, same probe and seeds on both builds, byes excluded (tools/measure/moments.js):
  games staging fewer than three moments: published 147 = 8 of 68  ->  48 = 1 of 68
  hockey 14 clips median, pro football 15, college football 15 on BOTH, so nothing was inflated.

Three errors the advisor caught and one I caught, all fixed and all worth remembering:
1. The probe counted a BYE as a game that staged nothing. Pro football's alarming "min 0" was Kansas City's
   bye week, not a silent game.
2. The first rule escalated any stretch while behind pace and pushed hockey from 14 clips to 18 in games
   that were never short. It is a floor now.
3. hlWP and hlSwing (leverage as the win-chance swing) were never called by anything. I had told Ian, RESUME
   and a commit that this was the mechanism. Deleted; the rule is hlLead or hlBehind.
4. THE BUDGET COUNTED EACH STRETCH TWICE. hlWillPlay asks, then hlPlay asks again; six of seven sports reach
   hlClipsFor twice for one stretch (soccer 18 of 18). The floor was spent at twice the rate. The node harness
   CANNOT see this, because hlCan() is false there and hlWillPlay returns before it ever asks for clips, so
   every harness measurement was of a call path players never take. tools/measure/callpath.js drives a real
   browser and now reports MATCH 7: the budget counts each staged stretch exactly once.

Old careers, proven: at ENGINE_NOW=47 this build and the published 47 build both MATCH the old golden in all
seven. At 48 the only field that moves is `universe`, because the universe record stores engV
(20_engine.js:494); every result field still matches. Seven fast and seven full goldens re-recorded, all
MATCH, 0 stale.
CAUTION on my own first pass at this proof: I compared the EXPECTED hashes out of the logs, which come from
the golden file and are therefore always equal. It compared the golden to itself and proved nothing. The
real comparison is the "got" hash.

TWO GAPS LEFT, measured with the events printed, and NEITHER is quick (Ian asked):
1. Soccer, a 0-0 game staging nothing. Its whole 90 minutes contains sub:8 yellow:1 and no goal, save or
   miss at all. There is nothing to stage; staging something would be inventing it. This is match-engine
   chance generation, not highlights.
2. Basketball lead changes on free throws: every miss is a stretch whose events are "foul", "foul,cue" or
   none, and "all" yields 0 for all six. The picker only clips "three" and "inside", and mk() is built around
   a shot (a spot on the floor, passes, a shooter), so a free-throw clip is new choreography.

## ROUND 149 IS TRIAGED: docs/FEEDBACK-2026-12-11.md
Bich (19pp) and Muse (10pp) played full seasons independently and reached the same conclusion: the games
remember your calls and your structural decisions, and they do not remember the STORY. One Tier 1: the season
remembers, built to Muse's architecture (a receipt on a named person, a callback that is a DECISION not a
pop-up, working on the sim path, one thread end to end first).

## Next action
1. Read the tier against the five known failures. Anything else is new.
2. Then round 148 is ready for Ian: ARCHITECTURE.md round entry, and the release procedure if he wants it out.
3. Round 149 per the triage.

## Done, 11 December (the release prep)
- Release procedure steps 1,2,4,5,6,7,8,9 are done on the final build. Step 3 is the tier now running.
- The phone shots sent me to the hub's markup and found the Europe row wrong three ways. Fixed, 20 distinct
  rows over a season, 0 artefacts.
- regressions.js on the root build fails 5 of 11183. The published build, extracted from origin/main and run
  through the same test, fails the SAME 5 of 11183. Running it on both builds is what made it readable, and it
  caught a regression of mine: BUILD 4's seeded staff offers made the untouched college plan card say "your
  change". Fixed and measured both ways in both college games, 6 checks, 0 failed.
- Instinct's pro-basketball payroll case REPRODUCES on the published build: "a payroll of 224.3 past 221.686".
  It is real, it is live, and regressions.js is the reproduction. Not fixed; it wants its own piece of work.
- All 28 phone shots read. Goldens: soccer, cfb and ncaab re-recorded fast and full. 0 stale over 10 fields.
- Root pages are the tested build byte for byte, version.json matches all seven BUILD_IDs, stamps MATCH,
  confirm-taps MATCH 195.
- 21 commits on round147. Nothing pushed. main is still at origin/main.

## Next action
1. When the tier finishes, read its failures against the five known ones. Anything else is new.
2. If the tier is clean, the release is ready for Ian. He merges: git checkout main && git merge --ff-only
   round147 && git push origin main. Never me.
3. Then the next build. The triage's top item, named by all three reviewers, is STAGE THE MOMENTS: the engine
   stages one (baseball's grand slam) and Muse wants three a game, every game. The hook is HL_SPORT.clips
   (97_highlights.js:57), which picks clips per stretch; what is missing is a per-game moment budget ranked by
   leverage. Gate it on engine 48.
4. Two notes for the triage, both pre-existing, neither a blocker: the live screen states the score in two
   opposite orders (the rink bug draws home-first, 97_highlights.js:325; the run-of-play row draws away-first,
   hockey/75_screens.js:364), and college basketball's floating "YOUR 4 OPTIONS" pill sits over the
   league-average sentence at 390px.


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

## THAT CLAIM IS NOW SETTLED, 00:10, and the commit message overstated it
da4b6c8 says the subtle part of the Skip fix is clearing live.ff BEFORE the playback and highlight decisions,
and that clearing it after "would still not show the goal". Measured in a real Chromium with highlights on
(tools/measure/skip-clip-br.js; hlCan true, 0 page errors), four clubs:
  clear BEFORE the decisions (what ships):      13 of 13 goal-stops show the goal
  clear AFTER them (counterfactual, built+run): 11 of 13
So the placement is real and the wording was too strong: 2 goals in 13 are lost, not all of them. The
counterfactual build was reverted and `git status` is clean against the commit.
No node probe can see any of this: hlCan() and pbOn() are both false under the harness, so live.hold is never
set there and the in-harness attempt reported "0 of 14" while measuring nothing. Only one place in all of src/
sets live.ff true (99_app.js:651), so no other control can be broken by the change.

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

## BUILD 4 IS IN AND MEASURED, 23:48 (8940376). Its college half works; its pro-basketball half did not reproduce
CAUSE, found at the source after two wrong guesses of mine (both recorded in 8940376's message): the offers
list is the ONLY choice on the summer screen with no staff plan behind it. Every read in 92_market.js is
`(ch&&ch.offers)||[]`. The KEEP half has had a staff default since engine 26 (pxStaffKeep; pxKeepOf: "a person's
choices over the staff's, else the staff's"), so my earlier note that the default "marks nobody to keep" was
WRONG and reading that function is what stopped me reporting a bug that is not one.
FIX: pxStaffOffers, seeded once when the offseason opens (99_app.js, right after S.off is built, since the
ledger reads S.off.move). Engine 47. A starting plan the player can change, exactly like recruit:"balanced".
MEASURED: college football $6.0M budget 0 offers -> 2; college basketball $2.5M 0 -> 2; group B 0 of 4 on the
released build, 4 of 4 here.
OPEN, and NOT to be "fixed" blind: Instinct's $9M breach of the owner's limit did not reproduce in three Orlando
seeds at the first offseason (every one 5.6 to 32.4 UNDER the limit). The untested state is a LATER season:
24_cap:107 cuts an owner's limit to the tax line after he pays tax for a losing season. Either deepen the probe
to commit three offseasons, or ask Ian for the club and season from Instinct's report.

## OLD-ENGINE PROOF WITH BUILD 4 IN: PASSES, 00:06
fp-compare over soccer and BOTH college games at engines 44, 45, 46: 81 field comparisons, only `screens`
differs (9 cases). Every simulation field matches in all three games, so BUILD 4's engine-47 gate does not leak
into old careers, which was the one risk that outranked everything else tonight.

## GOLDENS DONE, 00:46, and they are not stale
All seven FAST and all seven FULL goldens re-recorded on engine 47 with the round 147 note. Staleness check
(tools/golden-stale.py, kept now rather than left in the scratchpad): all seven sports, 10 fields compared per
sport, every field agrees, 0 stale records. That is the check round 137 needed and did not have, when six stale
full records were read as 46 moved seasons.

## THE TIER CAUGHT A REGRESSION OF MINE, 01:46, and it is fixed in src/ but NOT yet built
FAIL "the game summary is a paragraph the box score can carry (all seven)", which is NOT on the known list, so
it is mine. test/game-story.js:60 requires every paragraph to be two to four sentences. BUILD 1's other-scorers
line pushed one sentence PER SIDE, and it did so BEFORE the existing `if(tf&&out.length<4)` guard at
96_moments.js:204, so a four-sentence recap became five.
FIXED in src/core/96_moments.js: one sentence at most, both sides merged, and only when out.length<4, which is
the idiom the line below it already uses. This is Ian's design rule, so the rule stands and my addition bends.
NOT YET BUILT OR RE-RUN: nothing may be written to dist/ while the tier runs. After the tier:
  python3 build.py epl && python3 build.py nhl   (soccer and hockey are the only sports the branch touches)
  node test/game-story.js                        (must pass, all seven)
and then the fast goldens for those two sports need re-recording AGAIN, because the recap text is in `screens`.

## THE TIER RAN AND CAUGHT TWO FAULTS OF MINE, both now fixed and measured (02:42)
182 ok, 7 failing tests: five known (longrun, polish, fb-full, boxscores, injury-games) and two mine.
1. The recap broke the two-to-four sentence rule (test/game-story.js:60) because BUILD 1's other-scorers line
   pushed one sentence PER SIDE before the out.length<4 guard. One merged sentence now: 63 checks, 0 failed.
2. The Europe row NEVER WORKED: it passed "EURO" as an `et` subtab, and no such subtab exists. Europe is round
   145's extraTab on the STANDINGS view keyed by standTab, which 99_app.js's data-cupview handler warns about
   in so many words, including why it was missed last time: "reading the markup instead of pressing the button
   failed to notice". All four rows pass stand:euro now. test/golinks.js was failing every new card link by
   default (its chain ended in `: false`) and judges them properly now: cup:CUP:ok cup:LCUP:ok cup:stand:euro:ok.
Re-verified on the FINAL build: cup-reach 54/54, skip-goal soccer 0 of 16 and hockey 0 of 18 crossed,
default-plan group B 4 of 4. Goldens: only soccer moved, re-recorded fast and full; staleness check 0 stale.

## THE NIGHT IS DONE, 04:07. Final tier CLEAN: 174 ok, five failing tests, all five KNOWN, none new
longrun, polish, fb-full, boxscores, injury-games. Both faults the 00:48 tier caught now PASS in the tier:
"the game summary is a paragraph" ok, and "the team card's figures open their pages" ok.

## Running
Nothing.

## Next action, in order:
1. Nothing is in flight and nothing is left that does not wait on Ian. The branch is `round147`, with all of
   tonight's commits on it and NOTHING pushed: main is still at origin/main. Ian merges and releases.
2. Waiting on Ian, in the order they matter:
   a. Merge round147 when he is happy with it. The release procedure is CLAUDE.md's, and step 10 is his.
   b. Instinct's pro basketball $9M case: the CLUB and SEASON from that report would settle in one run what
      three Orlando seeds at the first offseason could not reproduce (all 5.6 to 32.4 UNDER the owner's limit).
   c. Whether the cup prize money and the staff's market offers stay SYMMETRIC (every club, as built tonight,
      so simming is not punished in reverse) or apply to the player only. Built symmetric by the stated default.
3. If a heartbeat fires after this with nothing from Ian: there is nothing to start. Say so in one line and stop.
   Do not invent work.
