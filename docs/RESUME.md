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

## Running
`$S/engproof2.sh` (S = /private/tmp/claude-501/s/085514742691/scratchpad), started 23:48: the old-engine
re-dump WITH BUILD 4 in, soccer plus both college games, engines 44 45 46, new build and released build.
Logs: $S/engproof2.log, $S/fp-new2.log, $S/fp-rel2.log. 9 files a side. DO NOT start a second copy.
Nothing else may run beside it except one light job: the dumps are 4 processes.

## Next action, in order:
1. When DUMPS2 DONE appears: `python3 tools/fp-compare.py $S/fp-rel2 $S/fp-new2 44,45,46`. PASS THE ENGINES, or
   it compares nothing and exits 0. Only `screens` may differ. If any simulation field differs in a college
   game, BUILD 4's gate is leaking and that outranks every other item: fix it or revert 8940376.
2. `node tools/measure/skip-clip-br.js` ALONE (no dump, no tier beside it). It is the only probe that can see
   whether the goal's CLIP plays, which cccdf6f's message claims and nothing has verified.
3. Re-record the fast goldens for all seven with a note, then the seven full goldens. Both moved: BUILDS 1-4
   all change `screens`, and BUILDS 1 and 4 change behaviour on engine 47.
4. The fast tier, `WORKERS=4 BROWSERS=2 node test/run-all.js --fast`. Known failures: the five at
   docs/RESUME.md:422-426 (longrun, polish, fb-full, boxscores, injury-games). Anything else is new.
5. Report to Ian by 08:00. Say plainly: BUILDS 1-4 in and measured, Instinct's pro-basketball $9M case NOT
   reproduced, and whether the clip probe passed.
