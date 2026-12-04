# Grokbot, round 17 playtest (3 December 2026, engine 43)

Transcribed from `round17-report-designer.pdf` (designer copy, 9 pages), which Ian sent on 3 December. It tests the
published engine 43 build, before round 136 landed, so some of it is already fixed: see the "already answered by round
136" list at the end, and docs/FEEDBACK-2026-12-03.md for the triage.

Builds tested: CFB 3B6F02A, PFB FE8B2FB, CBB D0AF176, PBB 6AE742F, NHL D87873A, Soccer E6F0412, MLB E2A3911 (the
published pages at the time). A machine restart ended four careers mid-round, so only College Football and Baseball
have a full rubric; the other five are marked provisional and are not a measured drop.

## Scores

    game                   fun  dec  real clar mob  total  /10   R16    season reached
    College Football       6    7    6    5    6    30     6.0   32     6-7, lost the New Orleans Bowl
    Pro Football           n/t  n/t  n/t  n/t  n/t  n/t    6.5*  6.5    6-2 after 8 games
    College Basketball     n/t  n/t  n/t  n/t  n/t  n/t    6.0*  6.0    37-2, national champions
    Pro Basketball         n/t  n/t  n/t  n/t  n/t  n/t    6.5*  7.5    3-2 after 5 games
    Hockey                 n/t  n/t  n/t  n/t  n/t  n/t    6.5*  7.0    51-20-13, playoff R1 G1
    Soccer                 n/t  n/t  n/t  n/t  n/t  n/t    6.5*  6.5    4th, 73 pts, lost the play-off
    Baseball               7    6.5  6    5    6    30.5   6.5   32.5   72-90

`*` provisional, from partial play. The two fully scored games each fell two points.

## Game-breaking

- College Basketball: men the sim said were "out for the season" (Kovacic, Todorovic) started and scored through the
  Big Ten and NCAA tournaments.
- Player histories that cannot happen, and career totals that do not add up: a closer with 51 G, 18.2 IP, 97 K in 2021
  and 244 career games in 91 innings; a starter with 19 K in 5.1 IP; a safety with 1 game and 97 tackles. Career games
  short of the season sum in every sport checked, exactly 5 short on several hockey and baseball pages.
- The right-hand panel goes stale after later games, in every sport checked: it keeps the game 1 box score (or the last
  player page opened) while the left side shows the new result.
- Soccer's play-off card read 41% to win, while the postgame said Sit deep 18% and Balanced 32%. The number matches
  nothing the engine reports.
- Hockey's Rec works against its own scouting, which was the better guide every time it was recorded.
- Basketball: the promised game cannot reliably be watched. Call cards hide the Highlights and Full game controls, the
  college game runs out at Normal in about a minute, and Highlights resets to Key moments every game.

## The round's three goals

1. One win number on the card: dropped as a goal, per Ian's 3 December note. Three checks instead. The wording reads as
   the matchup and the in-game number matched the card. But the postgame quotes a second "before the game" % for the
   plan played in almost every non-Balanced game (CFB 84 against 79, 78 against 70, bowl 69 against 55; PFB 60/54,
   63/71, 55/70, 67/53; CBB 98/97, 86/90; PBB 62/66, 77/73; NHL 62/66, 59/46, 87/58; Soccer 47/43; MLB 57/48), and two
   cards matched neither postgame figure (the soccer play-off, hockey game 2). The blurb under the number changes with
   the plan while the number stays ("You should win this one" and "A game you can win", both at 66%).
2. Depth that matters, no silent offseason failures: failed where tested. No third-choice man took real minutes because
   of injury in any sport. Injury integrity failed (above). Decision cards vanished with no confirmation in hockey,
   soccer and baseball. Soccer's season 2 recap shows wages of GBP 2.2M against a GBP 2.0M budget with no warning;
   baseball shows three payroll numbers.
3. Origin mix and tags: failed or not countable. Football has no nation or hometown tags at all. No acquisition list
   (free agents, draft, portal, recruits, market, academy) carries a tag in any sport. Illinois started four non-USA men
   of five against D1's roughly 85-90% USA.

## By game, the items not already covered above

College Football (6.0): 4-8 attributes by position and no hometown; named-play holes (QB sneaks credited to running
backs, punters unnamed, touchdown passes naming only the receiver, fumblers and sackers unnamed); speed will not hold
(Normal resets to Very Fast after every call card); box scores do not follow the bars (a 64-rated QB 31 of 40 for 364;
a Speed 12 third-down back with touchdown runs of 58 and 28); identical call-card defence numbers at two opponents,
which looks like placeholder data; the banner clock froze at Q2 12:11 for nine plays.

Pro Football (6.5 provisional): career totals wrong on every page opened (QB 92 against 100, DT 145 against 156); a
position subset, not 24; the postgame contradiction on every non-Balanced game; punts unnamed and an RB given a 21-yard
"QB sneak"; the first kickoff ran about three drives before Pause landed; the Highlights row sits below the drive chart
and the page shifts as drives are added, so clicks land on the wrong button; an Acceleration 5 back with touchdown runs
of 50, 50 and 63; the banner clock read Q1 0:00 while the play-by-play was in Q2.

College Basketball (6.0 provisional): the full 24-attribute grid is here and reads well, but archetypes fight the
numbers (a PG "Shot blocker" with 1.0 assists a game, a Shooting 18 SG called "Shot contester", a centre taking half his
shots from three); opponents averaged about 60 against a D1 norm of about 70; Sacramento State had no free-throw
attempts all game; assists are never named and stretches roll into one line; the card offers 3 plans where the game has
5; the hub opens on the season recap with the pregame card below it, and the sticky bar covers about 90 px.

Pro Basketball (6.5 provisional): archetypes contradict the numbers (an SG "Post scorer" with Shooting 7, a centre
"Perimeter stopper" with everything 2-8); no assists, no blocks and no shot type on twos; Slow is about real time (35
minutes); the pre-tip card appears right at Play and hides the controls; 20 threes by the fourth quarter; career totals
short by 3 to 5 games.

Hockey (6.5 provisional): the Rec against its own scouting, game after game (Skate with them was best or equal in all
eight, +1 to +13); sim scores are not hockey (5-2, 7-4, 8-4, 7-6, 6-7 OT, 3-9, 5-8 against live's 3.5 a team and an NHL
norm of 3.1); the season counted 84 games; 19 attributes, archetypes that do not fit; duplicate surnames make the ice
unreadable (Hansson, Hanson and Hanson on one shift; "Kowalski to Kowalski" self-passes); Normal is 35-45 minutes;
decision cards vanish with no confirmation; career GP exactly 5 short on every page opened; two season columns headed
"G" and TOI reading "-".

Soccer (6.5 provisional): the play-off card matching nothing; scoring out of the league's range (a 8-2 at Hornchurch
with two centre-backs scoring two each from set pieces; seven goals in the opener against a National League norm of
2.7; the sim 2.5 a game in the first half of the season and 3.9 in the second); offseason money that does not reconcile;
19 outfield attributes and 7 for keepers; inconsistent confirmation; the live "Stats so far" saves count off-target
shots (29 and 11) while the box says 7 and 4; the sticky Play bar overlaps the scouting text on scroll.

Baseball (6.5): impossible pre-career pitching rows; career games 5 short; sim scores that are not baseball (15-5,
3-19, 11-2 against live's 4.2 a team); the Rec rarely finding the better plan; 13-14 attributes for hitters and 8 for
pitchers, with bullpen names not clickable in season; the field graphic showing rested regulars (Villa at C and Evans at
2B while the box had Castile and Flores); three payroll numbers; a free-agent "best 25" listing two men; a five-round
draft; the season-by-season table clipping on the phone and needing a sideways scroll.

## Cross-game recommendations

1. One attribute standard: the full grid in every sport, or a position subset labelled as such, with the archetype
   generated from the top attributes.
2. Records you can trust: career rows computed from season rows, pre-career history inside each sport's limits, an
   injury flag the lineup builder obeys, and a line when a man returns.
3. One number, honest advice: the card worded as the matchup with the same blurb on every plan, the postgame saying
   which plan was better and by how much without a second "before the game" percent, and the Rec tied to the scouting
   lines it prints.
4. Watchable by default: mode and speed chosen before the start and remembered, controls never under a call card, one
   stable layout. Hockey and baseball at Very Fast (9 and 6-7 minutes) are the model.
5. One sport, live or simmed: check sim scoring against live scoring and the real league every build.
6. Names and panels: no duplicate surnames on the same field, never a pass from a man to himself, and refresh the
   right-hand panel to the game just played.
7. Origin at the point of acquisition: tags on every acquisition list, hometowns for football.

New ideas: "Why he's a Sniper", showing the three attributes that earned the archetype; an injury ledger listing every
man ruled out, his expected return and the games he has missed.

## Round 18 goals (pass/fail, Grokbot's wording)

1. No second "before the game" number: 0 contradictions in 8 watched games in each of the 7 sports.
2. Record and injury integrity: nobody listed out appears in a later lineup or box score; career G (and IP) equals the
   sum of the season rows on every page opened, pre-career history included; no pitcher row with K, BB or ER that
   cannot happen in that IP. 7 of 7 sports, 0 violations.
3. The attribute model matches the brief, and origin is visible where you acquire players: the full grid or a labelled
   subset, the archetype matching the numbers, tags on every acquisition list, the opening-day roster mix within 10
   points of the real league. 7 of 7 sports.

## Already answered by round 136 (engine 44, branch e43-ledger-ui, unreleased)

- Career totals that do not add up: round 93's carFix ran on every new career's first load and took a game a season off
  every real man. Engine 44 careers are born with carFix set; test/ledger-career.js checks 0 off as the career opens,
  reloads, banks a season and reloads again. This is the "exactly 5 short" Grokbot saw.
- Impossible pitcher histories and the 84-game hockey season: past ERA read three times too high because innings were
  stored where the game keeps outs (tools/real/mlb_games.py, REAL_G at engine 44: 0 seasons over 162, past ERA 3.68);
  hockey's real past seasons held playoff games (674 over 82), taken off at 44.
- Archetypes that fight the numbers: the old one-attribute tags are gone (core attrArchOf, src/<sport>/13_arch.js);
  test/arch-tags.js finds none in all seven. Grokbot's "Why he's a Sniper" idea is the natural next step on top.
- About 20 attributes for every position group in all seven, football by position and goalies, keepers and pitchers
  included (Ian's decision 1).
- The live panel, box score and season table as one ledger in all seven, which covers the soccer saves count (saves are
  saved shots now) and the football credit holes (every drive keeps its plays; QB sneaks and scrambles are the passer's).
- Football's own roster on the field: no "Tight ends and backs" bucket, no invented receivers or kickers, college
  kickers and punters per program.
- Several of Grokbot's Tier 3 items: Team Page, the rest call saying the time left, a played game opening its page by
  any press with Watch, box scores in team colours.

## Still open after round 136 (fold into the next round)

- The postgame's second "before the game" percent, in every sport. Grokbot's round 18 goal 1, and the clearest single
  fix in the report.
- Injury integrity: a man listed out for the season playing in a later game, and no third-choice man taking minutes
  because of injury.
- The stale right-hand panel after later games.
- Sim scoring against live scoring and the real league (hockey, baseball, soccer, college basketball all off).
- The Rec reading the scouting it prints (hockey worst, pro basketball and baseball next).
- Duplicate surnames on the same field, and self-passes.
- Watchability: mode and speed remembered from before the opening whistle, controls above every call card, per-sport
  speeds (college basketball's Normal running out in a minute, pro basketball's Slow at 35 minutes).
- Nation and hometown tags on acquisition lists, and any origin at all in football.
- Basketball's play-by-play naming the assist and the block.
- The phone: the season-by-season and box score tables clipping at 390px with nothing to scroll (measured on the engine
  44 build too: pro basketball 162px past the screen, college basketball 126, pro football 97).
