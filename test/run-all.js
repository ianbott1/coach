/* Every test with a verdict, in every game, in one command.
     node test/run-all.js           the full suite (the long-run history checks too)
     node test/run-all.js --quick   everything but the long-run history checks (before a release)
     node test/run-all.js --fast    the quick tier: fingerprints in short, and the cheap checks (on every change)
   Builds all five games first. Prints a table and the failures' last lines;
   exits 1 if anything failed. (Measurement reports - calibrate, advisors,
   calls, the engine harnesses, the long-run recorders - aren't verdicts, so
   they're run by hand.) */
const {spawn,execFileSync}=require('child_process'), path=require('path'), fs=require('fs');
const ROOT=path.join(__dirname,'..'), D=f=>path.join(ROOT,'dist',f);
const quick=process.argv.includes('--quick'), fast=process.argv.includes('--fast');   // --fast: the quick tier, run on every change (round 80)
const G={cfb:'football-coach.html', nfl:'football-coach-pro.html', ncaab:'basketball-coach.html',
         nba:'basketball-coach-pro.html', nhl:'hockey-coach-pro.html', epl:'soccer-coach.html', mlb:'baseball-coach-pro.html'};
const T=[];
// --only RE: just the tests whose script matches (round 113: a check of what a round touched)
// --resume LOG: skip the tests a previous run of the same build logged as ok (a restarted machine lost the rest)
const resumeLog=(i=>i>=0&&process.argv[i+1])(process.argv.indexOf('--resume')), done0=new Set(resumeLog?require('fs').readFileSync(resumeLog,'utf8').split('\n').map(l=>(l.match(/^  ok   (.*) \(\d+s\)$/)||[])[1]).filter(Boolean):[]);
const add=(name,args,opt={})=>{ if(!done0.has(name))T.push(Object.assign({name,args,timeout:600000},opt)) };   // one CPU, four at a time
/* round 151: a game already played must not move when an axis changes afterwards, a reload must replay every game
   to the same result, and the choice must survive. One run covers every game with axes. */
add('tac-replay',['tac-replay.js'],{fast:true,timeout:1800000});
/* round 151: a computer club's axes come from the squad it starts the season with, so they must be the same table
   on every load of that season and must not be the even draw in disguise. */
add('tac-cpu',['tac-cpu.js'],{fast:true,timeout:1800000});
/* round 152: at a break you must see the men's lines as well as the team table, whatever you are watching. The
   published build shows one or the other and never both, in all five games and all four modes. */
add('live-both',['live-both.js','dist'],{fast:true,browser:true,timeout:2700000});
/* round 152: at a break you must also be able to reach the tactics page or leave, and come back to the same break.
   The published build carries neither button at a break: 10 of 10 fail there. */
add('live-access',['live-access.js','dist'],{fast:true,browser:true,timeout:2700000});
/* round 152: soccer's squad page during a match. The engine changes units 1 to 5 and never the keeper, so his
   bench must not be pressable and the page must say why; a real swap must still register. The published build
   offers the keeper, says nothing, and the press does nothing. */
add('sc-subgate',['sc-subgate.js','dist'],{fast:true,browser:true,timeout:1800000});
/* round 152: hockey's system and basketball's pace reach a match in progress only from engine 52, and every
   tester is on 51 until their summer, so the team page must SAY so on those two axes and nowhere else. */
add('the older-engine line is drawn on the two axes engine 52 added',['eng51-note.js','dist'],{fast:true,browser:true,timeout:1800000});
/* round 153 (Ian, Tier 1 item 5): weather. Eight counted groups; it fails 22 of 31 checks on round 152's build. */
add('weather is generated, shown and kept out of the indoor games',['weather.js','dist'],{fast:true,browser:true,timeout:2700000});
// in every game
for(const [lg,f] of Object.entries(G)){
  add(`golden ${lg}`,['golden.js',D(f)],{timeout:1500000});   /* round 115: mlb at 1151-1196 s of 1200 */   /* round 79: mlb passed 600s beside the browser tests */
  add(`hotseat ${lg}`,['hotseat.js',D(f)],{timeout:2400000});   // round 56: baseball's is 4 min alone, past 600s beside the browser tests (round 77: 10 min alone, past 1200s beside them)
  add(`storage ${lg}`,['storage.js',D(f)],{fast:true});
  /* round 151: an axis must be a CHOICE at even strength, measured per sport. Four seeds a cell and both paths,
     so it is minutes a page: the full tier, not the fast one. */
  add(`tac-fair ${lg}`,['tac-fair.js',D(f),'450'],{timeout:1800000});
  add(`golden in short ${lg}`,['golden.js',D(f),'--fast'],{fast:true,only:'fast',timeout:1200000});   // round 80: one career, one season: the quick tier's fingerprint
  /* round 146: these ran on the 600000 default and soccer's TIMED OUT in the tier, which reads in the log
     exactly like a fingerprint mismatch and is not one. Measured after: 255 s alone (real 255.21, MATCH
     93f3df03c9170e70), past 600 s beside three other workers. Soccer is the slow one because a cup week plays
     two games on one step and this round gave it a European night in weeks that held one game. */
  add(`reload ${lg}`,['reload.js',D(f)],{timeout:1200000});   /* round 116: baseball 727 s alone */
}
// across games
add('saves (all six)',['saves.js'],{fast:true}); add('layouts (all six)',['layouts.js'],{timeout:1800000});   /* round 53: 559s with six games; a seventh passed 600s beside the others */
add('sim and skip (all six)',['sim-and-skip.js'],{fast:true}); add('sim ahead (all six)',['sim-ahead.js'],{fast:true}); add('objectives (all six)',['objectives.js','3']); add('goals and seat badge',['goals.js']);
/* round 137, the Tier 1 trust and safety checks; each one fails on the round 136 build */
add('one number before the game',['one-number.js'],{fast:true,timeout:1800000});
add('a suspension is not an injury',['susp-row.js'],{fast:true,timeout:300000});
add('every man drawn on a football field has a number and a name (cfb, nfl)',['fb-numbers.js'],{fast:true,timeout:900000});
add("the night's games and its digest are on every day's Scores (nhl, mlb, nba, epl, cfb)",['night-block.js'],{fast:true,timeout:1800000});
add('the game summary is a paragraph the box score can carry (all seven)',['game-story.js'],{fast:true,timeout:1800000});
add('the man to watch before the match: every line about him is in his record (all seven, browser)',['walkout.js'],{fast:true,timeout:900000});
add('commentary switched off stays off (browser)',['caller-off.js'],{fast:true,timeout:600000});
add('men who tackle, check and hold really touch each other (browser)',['touch3d.js'],{timeout:900000});
add('the call of the night is shown after the match, true and without a grade (all seven, browser)',['proof-call.js'],{timeout:900000});
add("the summer's hard choices and the short page: skipped changes nothing, answered shows on the page (nhl, nba)",['summer-meetings.js','nhl','nba'],{fast:true,timeout:1800000});
add("the summer's hard choices and the short page, the other five games",['summer-meetings.js','nfl','cfb','ncaab','epl','mlb'],{timeout:3600000});
add('engine 60: the man shoots what he is worth, and every finished game plays again (browser)',['men-shoot.js'],{fast:true,browser:true,timeout:900000}); add('a question about a traded man, and a promise kept (browser)',['word-kept.js'],{fast:true,browser:true,timeout:900000});
add("players with a memory: every line true by the save's own records, nothing else moves (hockey, pro basketball)",['player-memory.js','nhl','nba','-j2'],{fast:true,timeout:900000});
add("players with a memory, all seven games",['player-memory.js','-j2'],{timeout:1800000});
add("deadline day by phone: every call is a deal the Trades tab would do, and a day let go by changes nothing (pro football, hockey)",['deadline-calls.js','nfl','nhl','-j2'],{fast:true,timeout:900000});
add("a contract promise at a club you leave closes as left: neither kept nor broken, and his page says so (pro football, hockey, soccer)",['promise-left.js'],{fast:true,timeout:300000});
add("the season's reel: every play is the one that was watched, true words, 40 KB, and the season is the same without it (all seven, browser)",['season-reel.js'],{timeout:1800000});
add("deadline day by phone, the five pro games",['deadline-calls.js','-j2'],{timeout:1800000});
add("the summer's hard choices and the short page at phone width (browser)",['summer-meetings-phone.js'],{timeout:900000});
add('a choice made between the two matches of a cup week comes back after a reload (soccer, browser)',['cup-week-reload.js'],{fast:true,timeout:600000});
add('a call is weighed while the picture runs on, and the same calls stop the game (all seven, browser)',['weigh-slices.js'],{timeout:1800000});
add("the offseason's jump bar lists the screen's own sections (all seven)",['offnav.js'],{fast:true,timeout:1800000});
add("the offseason's jump bar scrolls to a heading you can read (phone, browser)",['offnav-tap.js'],{fast:true,timeout:900000});
add("a man's live numbers never go backwards (all seven, browser)",['live-mono.js'],{fast:true,timeout:1800000});
add('a postseason promises only its own games',['bowl-gate.js'],{fast:true,timeout:600000});
add('every played game opens its own page',['game-page.js'],{fast:true,timeout:2400000}); add('the pane follows the result, not the page you left open (all seven)',['stalepane.js'],{fast:true,timeout:2400000}); add('the pane follows the result in the wide layout, and the keyboard shortcuts reach it (cfb, nba, epl, browser)',['stalepane-wide.js'],{fast:true,timeout:1200000}); add('a played card on the Scores screen opens its own game',['post-cards.js'],{fast:true,timeout:2400000}); add('a tap where a live control was is not a call (390px, browser)',['call-pixel.js'],{fast:true,timeout:2400000}); add("the digest's rows never step backwards (all seven)",['digest-order.js'],{fast:true,timeout:1200000}); add("a shared seat's advance button says what the press does (mlb, nba, nhl)",['hotseat-day.js'],{fast:true,timeout:1200000}); add("a daily league's slate says why a date is missing (mlb, nba, nhl)",['slate-gaps.js'],{fast:true,timeout:900000}); add("an absence is counted in the club's own games (six games, not college basketball)",['injury-games.js'],{fast:true,timeout:1200000}); add('the in-game stats panel: two sides side by side, touchdowns, turnovers, possession (six games, browser)',['livepanel.js'],{fast:true,timeout:2400000});
add("Highlights set to Full survives a watch of your own game (football, basketball, baseball, browser)",['hl-setting.js'],{fast:true,timeout:900000});
add("The Players: the men alone, at least five a side, everybody on a tap, shots tried, plus/minus, marks that move (all seven, browser)",['men-live.js'],{fast:true,timeout:600000});
add("Every head coach and assistant has a 3D photograph, on all three pages; tie, shirt and trousers (browser)",['coach-photos.js'],{fast:true,timeout:300000});
add("a call on a phone: the answers and the number on the first screen (all seven, browser)",['call-phone.js'],{fast:true,timeout:600000});
add("football: linebackers', safeties' and linemen's tackles against real ones (engine 60.998)",['fb-front.js'],{fast:true,timeout:600000});
['nfl','cfb','nba','ncaab','nhl','epl','mlb'].forEach(lg=>add(lg+': injuries of its own in every career, college classes, hurt starters (engine 60.999)',['plain-faults.js',lg],{fast:true,timeout:600000}));
add("the score stays on screen where a match leaves the page on a phone (browser)",['score-phone.js'],{fast:true,timeout:300000});
add("the phone's live screen: the mini scoreboard clear of the one it copies, the celebration over the field (390px, browser)",['phone-live.js'],{fast:true,timeout:1200000});
/* round 142: a hometown on every player page, the same one every time (read from the name by hash, never
   stored), spread over the country's towns, and no man left showing a bare country name */
add("every player page says where he is from (all seven, browser)",['hometown.js'],{fast:true,timeout:900000});
add("the prep card: billed as the night's biggest call, with your own record under the report (all seven, browser)",['prep-card.js'],{fast:true,timeout:1800000});
add('baseball: a position player pitching, and a season begun before the fix',['bs-lob.js'],{fast:true});
add('baseball: a highlight card knows only what came before the at-bat (browser)',['bs-cards.js'],{fast:true,timeout:600000});
add('baseball: the batting order with on deck and in the hole, and today on both cards (browser)',['bs-order.js'],{fast:true,timeout:1800000});
add('team names in their club colour on the scores, the ranking tab and the leaders (seven games, browser)',['team-ink.js'],{fast:true,timeout:1800000});
add('column and stat-line labels say what they mean (all seven)',['labels.js'],{fast:true,timeout:1800000});
add('a club or a man whose name ends in s takes the apostrophe alone (four sports)',['poss.js'],{fast:true,timeout:900000});
/* round 137: split in two so they run beside each other; each plays a full season a sport to reach the screens */
add('names on the offseason screens open their man (cfb, nfl, ncaab, nba)',['deadnames.js','cfb','nfl','ncaab','nba'],{fast:true,timeout:2400000});
add('names on the offseason screens open their man (nhl, epl, mlb)',['deadnames.js','nhl','epl','mlb'],{fast:true,timeout:2400000});
add('a tap on a name opens his page and leaves the row alone (both footballs, browser)',['plclick.js'],{fast:true,timeout:1200000});   /* round 137 (Grokbot: a log line read "Rangers's") */
add('the objective card keeps up',['objective-card.js'],{fast:true,timeout:900000});
add('the plan played is the plan chosen',['plan-chosen.js'],{fast:true,timeout:1800000});
add('the board names one grade and one win target',['board-verdict.js'],{fast:true,timeout:1500000});
add('an absence reads the same wherever it is shown',['inj-lines.js'],{fast:true,timeout:900000});
add('a public post is deliberate, named by the player and reversible',['board-post.js'],{fast:true,timeout:600000});
add("hockey's goal log is the engine's order on a clock that counts down",['hk-goal-order.js'],{fast:true,timeout:900000});
add("a finished hockey game shows the ice time that was played",['hk-toi.js'],{fast:true,timeout:900000});
add("hockey's two calibration tools still start",['hk-tools-run.js'],{fast:true,timeout:900000});
add("pro football's last two minutes run on a real clock",['fb-clock.js'],{fast:true,timeout:900000});
add("pro football's drives carry the clock the game recorded",['fb-ledger.js'],{fast:true,timeout:900000});
add("pro football's header quotes the card's own clock",['fb-headclock.js'],{fast:true,timeout:900000});
add('migrate old saves (college football)',['migrate.js']);
// round 111: watchability (real-time pacing, the play by play, live stats, the race the log decided)
add('a speed change takes hold mid-stretch',['pb-rescale.js'],{timeout:900000}); add('the play by play in every sport',['pbp-feed.js'],{timeout:1200000});
// round 136 (engine 44): one ledger and the attributes, each sport's own check
add("football's top performers: the best of each role across both sides (both)",['fb-topperf.js'],{fast:true,timeout:900000});
add("football's one ledger (both)",['fb-ledger.js'],{fast:true,timeout:2400000}); add("football's twenty a group",['fb-attrs44.js'],{fast:true,timeout:1200000});
add("hockey's one ledger",['hk-ledger.js',D(G.nhl)],{fast:true,timeout:2400000}); add("soccer's one ledger",['sc-ledger.js'],{fast:true,timeout:3000000}); add('the chosen reliever pitches (mlb)',['bs-reliever.js',D(G.mlb)],{fast:true,timeout:2400000});
for(const lg of ['nhl','mlb','cfb'])add(`a career is its seasons' sum (${lg})`,['ledger-career.js',D(G[lg])],{fast:true,timeout:2400000});
for(const lg of Object.keys(G))add(`archetype tags from the grid (${lg})`,['arch-tags.js',D(G[lg])],{fast:true});
add('a game opens its page however you press it (all seven, browser)',['gamepage-click.js'],{fast:true,timeout:1800000});
add('live player stats add up',['live-stats.js'],{timeout:1800000}); add('run of play never ahead of the field',['runplay-sync.js'],{timeout:1500000}); add("basketball's one ledger: live panel, box score and season line, and every score on the page (both, browser)",['bb-ledger.js'],{fast:true,timeout:2400000});   /* round 136 */
add('baseball shows the race the log decided',['bs-plays.js'],{timeout:1500000});
// college football
add('h2h (cfb)',['h2h.js',D(G.cfb)]); add('moves (cfb)',['moves.js',D(G.cfb)]);
add('firing (cfb)',['firing.js',D(G.cfb)],{timeout:2700000});   /* ~410s alone; over 900s when it shares the CPU with the browser tests (round 38); round 94: 1365s alone, past 1500s beside them */ add('clinch marks (nfl)',['clinch.js',D(G.nfl),'120'],{fast:true});
add('plans (cfb)',['plans.js',D(G.cfb)],{fast:true}); add('the plan line after the game (all seven)',['plan-line.js'],{fast:true}); add('soccer\'s 80\' call is a read on their legs',['sc-final.js'],{fast:true,timeout:1500000});   /* round 131: 610 s on engine 43 */ add('a hurt man is never in a clip (six games)',['hl-hurt.js'],{fast:true}); add('a live football game names who is playing (cfb, nfl)',['fb-live-names.js'],{fast:true}); add("basketball's full match plays every possession (browser)",['bb-full.js'],{fast:true,timeout:1200000}); add("baseball's full match plays every at-bat (browser)",['bs-full.js'],{fast:true,timeout:1500000}); add("soccer's and hockey's full match on a running clock (browser)",['ev-full.js'],{fast:true,timeout:1500000}); add('the field fits above the action bar (all seven, laptop, desktop and phone, browser)',['fit.js'],{fast:true,timeout:900000}); add("soccer's full match touch by touch: the engine's crosses, long balls, balls won high and bookings; each move from the last; the move before a shot ends where it starts",['sc-pb.js'],{fast:true,timeout:900000}); /* round 154: added time makes a soccer match longer, and this test watches one on a running clock. Its recorded
   time was 1146s against a 1200s limit, 54 seconds of headroom; run ALONE on the engine 54 build it took about
   1233s and so blew its own tier timeout, which is why the tier reported it as a new failure while its assertions
   all passed. The content is fine (MATCH alone, both clubs, box assists differ 0). The limit was the fault. */
add("soccer's full match: the box's assists are the passes shown, paused it holds still (browser)",['sc-watch.js'],{fast:true,timeout:1800000}); add("hockey's full match touch by touch: the engine's forced giveaways, killed entries, cycles and penalties; a side short a man; each move from the last; the move before a shot on the shot's men",['hk-pb.js'],{fast:true,timeout:900000}); add("baseball's full match pitch by pitch: legal counts to the engine's result, about MLB's pitches",['bs-pitch.js'],{fast:true,timeout:900000}); add("baseball's full match: the line score's hits as they're played (browser)",['bs-watch.js'],{fast:true,timeout:1500000}); add("football's full match plays every drive snap by snap, the drive up to each call first (browser)",['fb-full.js'],{fast:true,timeout:1500000}); add("football's full match: the drive up to a call, and the drive after it (scripted)",['fb-leadup.js'],{fast:true,timeout:900000}); add('a baseball call inside an inning: the score never steps back (browser)',['bs-call-hold.js'],{fast:true,timeout:1200000}); add('the team card\'s figures open their pages (all seven, browser)',['golinks.js'],{fast:true,timeout:900000}); add('a conference title loss isn\'t the end of the season (cfb)',['cfb-conf.js'],{fast:true,timeout:900000}); add('rested starters leave the clips (cfb)',['fb-rest.js'],{fast:true,timeout:900000}); add('Full match plays each stretch before its moments, none lost (soccer, hockey, browser)',['full-order.js'],{timeout:4500000}); add('call verdicts (nfl)',['fb-verdicts.js',D(G.nfl),'60']); add('verdicts agree with the post-game line (nfl)',['verdict-agree.js',D(G.nfl)]); add('your players (all six)',['people.js'],{timeout:1200000});   /* round 115: past 600 s beside the browser tests (hockey's 24 men) */ add("soccer's full match moves smoothly: no man jumps, none off the pitch, the ball's man has it (browser)",['sc-motion.js'],{fast:true,timeout:1200000}); add("hockey's full match moves smoothly (browser)",['sc-motion.js','hockey'],{fast:true,timeout:1200000}); add("basketball's full match moves smoothly (both leagues, browser)",['bb-motion.js'],{fast:true,timeout:1500000}); add("soccer's full match: a shot grows out of the play and the play goes on from it (browser)",['sc-clipjoin.js'],{fast:true,timeout:1200000}); add("hockey's full match: a shot grows out of the play and the play goes on from it (browser)",['hk-clipjoin.js'],{fast:true,timeout:1200000}); add('soccer: the change buttons make one change, half-time too (browser)',['sc-subs-taps.js'],{fast:true,timeout:1200000}); add('soccer: who makes your changes, the assistant and you on top, until yours, or only you (engine 35, browser)',['sc-cm.js'],{fast:true}); add("baseball's full match moves smoothly (browser)",['bs-motion.js'],{fast:true,timeout:1500000}); add("football's full match moves smoothly: the men walk back to the line between snaps (both, browser)",['fb-motion.js'],{fast:true,timeout:1500000}); add('soccer: your changes, any time (engine 22)',['sc-subs.js'],{fast:true}); add('soccer\'s matchday: team sheet, shapes, five changes in three windows, condition and rotation, like the Premier League (engine 26)',['sc-manager.js'],{fast:true,timeout:900000}); add('a game is recorded once (cfb, nfl, epl)',['double-finish.js'],{fast:true});  add('the two-point call (cfb, nfl)',['two-point.js'],{fast:true}); add('postseason: only your own games (all six)',['postseason-gate.js']);
// pro football
add('rules (nfl)',['nfl.js',D(G.nfl),'3','8'],{timeout:1200000});   /* ~190s alone; ran 400-500s beside the browser tests and passed 600s in round 72 */ add('draft board (nfl)',['draftboard.js',D(G.nfl)]);
add('free-agent targets (nfl)',['fatargets.js',D(G.nfl)]); add('the real league under invented names (nfl, engine 36)',['real.js',D(G.nfl)],{fast:true}); add('the real league under invented names (nba)',['real.js',D(G.nba)],{fast:true}); add('the real league under invented names (nhl, engine 37)',['real.js',D(G.nhl)],{fast:true}); add('the real game under invented names (ncaab, engine 38)',['real.js',D(G.ncaab)],{fast:true}); add('the real game under invented names (cfb, engine 38)',['real.js',D(G.cfb)],{fast:true}); add('the real league under invented names (epl, engine 39)',['real.js',D(G.epl)],{fast:true}); add('the real league under invented names (mlb, engine 40)',['real.js',D(G.mlb)],{fast:true}); add('trades (nfl)',['trades.js',D(G.nfl)]);
// college basketball
add('bracket (ncaab)',['bb-bracket.js','12']); add('screens (ncaab)',['bb-screens.js']);
add('transfer portal (ncaab)',['bb-portal.js','4']);
add('the roster economy: revenue sharing, NIL and the transfer portal against the real sport (cfb)',['cfb-portal.js'],{fast:true});
add('March vs history (ncaab)',['bb-march.js','2','100'],{long:true,timeout:3600000});   /* round 116: bb-longrun counts seasons (two careers of 100), no wall clock */
// pro basketball
add('playoffs (nba)',['nba-playoffs.js','4']); add('screens (nba)',['nba-screens.js']); add('the front office: cap sheet, fifteen, trades, free agency, an old career (nba)',['nba-fo.js'],{timeout:1200000}); add('hockey\'s full squad: four lines, three pairs, names by origin, an old career fills at its summer (engine 28)',['hk-squad.js'],{fast:true,timeout:1200000}); add('basketball\'s full squads: fifteen, the end of the bench plays, names by origin, an old career fills at its summer (both, engine 29)',['bb-squad.js'],{fast:true,timeout:1800000}); add('basketball\'s fifteen in a browser: Move up, a reload, the summer (nba, browser)',['bb-moveup.js','nba'],{fast:true,timeout:900000}); add('basketball\'s fifteen in a browser: Move up, a reload, the summer (ncaab, browser)',['bb-moveup.js','ncaab'],{fast:true,timeout:900000}); add('hockey\'s full squad in a browser: Move up, the lines, a reload, the summer on 24 (engine 28, browser)',['hk-moveup.js'],{fast:true,timeout:900000}); add('pro football carries forty and they play: injuries as the NFL\'s, the third men play, the summer four deep, an old career gets its forty at its summer (engine 32)',['fb-squad.js'],{fast:true,timeout:900000}); add('baseball\'s bullpen made real: six of its own, names by origin, the summer, an old career gets its six at its summer (engine 31)',['bs-squad.js'],{fast:true,timeout:1500000}); add('soccer\'s full squad: four deep, the formation\'s eleven by name, names by origin by tier, an old career fills at its summer (engine 30)',['sc-squad.js'],{fast:true,timeout:1500000}); add('soccer\'s matchday on the full squad: sheets, shapes, changes, condition and rotation, like the Premier League (engine 30)',['sc-manager.js'],{fast:true,timeout:900000,env:{ENGINE_NOW:'30'},name2:'sc-manager 30'});
add('NBA history (nba)',['nba-history.js','2','100'],{long:true});
add('draft labels hold their bands (pro)',['draft-labels.js','16'],{long:true});
// pro hockey
add('playoffs (nhl)',['nhl-playoffs.js','3']); add('clinch marks (nhl)',['nhl-clinch.js','4']);
add('screens (nhl)',['nhl-screens.js']); add('NHL history (nhl)',['nhl-history.js','2','60'],{long:true});
// review round 2 (integrity): long careers. In short (6 seasons a game, two at a time, ~2 minutes): nothing past 99, no
// drift in the first seasons; in full (20 seasons, two careers a game, ~25 minutes on 4 cores): the late league against
// the early one and the real one, aging by age, franchises independent across careers
add('long careers hold the league\'s shape, in short (all seven)',['longrun.js','--short'],{fast:true,timeout:900000});
add('long careers: season 20 looks like the real league (all seven)',['longrun.js'],{long:true,timeout:5400000});
// English football
add('rules (epl)',['epl-rules.js','4']); add('screens (epl)',['epl-screens.js']); add('strength predicts the table (epl)',['epl-predict.js']); add('decisions (epl)',['sc-decisions.js']); add('FA Cup (epl)',['epl-cup.js','6']); add('transfer window (epl)',['transfers.js']); add('reads (nhl)',['hk-reads.js']); add('reads (ncaab)',['bb-reads.js','college']); add('reads (nba)',['bb-reads.js','pro']); add('reads (cfb)',['fb-reads.js','college','8000']); add('reads (nfl)',['fb-reads.js','pro','8000']);
add('players\' stats pages and leaders (all seven)',['stats.js'],{timeout:1800000});
add('box scores, leaders and awards against the real leagues (all seven)',['boxscores.js'],{fast:true});   // round 2 (stats): ~55s; the award split test/calibrate.js only printed
add('highlights keep the suspense (browser)',['hl-suspense.js'],{timeout:400000});
add('saves survive the browser closing the database (all seven)',['idb-close.js']);
add('a backup downloads from inside a career and from the title screen, and reads back (all seven, laptop and phone, browser)',['backup-reach.js'],{fast:true,timeout:900000});
add('a live plan change takes two taps on the same button (four games, laptop and phone, browser)',['plan-confirm.js'],{fast:true,timeout:900000});
add('a tap on Skip as a game ends never starts the next (phone, browser)',['stray-tap.js'],{fast:true,timeout:900000});
add('a baseball call is headed by its inning (phone, browser)',['bs-call-head.js'],{fast:true,timeout:900000});
add('a read answering a style the card marks is never graded wrong (soccer, basketball, hockey)',['read-marks.js'],{fast:true,timeout:900000});
add('a man keeps his shirt number through depth changes (all seven)',['shirts.js'],{fast:true});
add('moves before the day\'s game survive a reload (browser)',['promo-reload.js'],{fast:true,timeout:900000});
add('a decision card is seen above the pinned Play button (laptop and desktop, browser)',['side-decision.js'],{fast:true,timeout:900000});
add('the summer plan hires the candidate rated best (four games)',['staff-default.js'],{timeout:1800000});
add('a soccer save names the keeper who played',['sc-keeper.js'],{fast:true});
add("hockey's game day: the goalie pull at real benches' times, tonight's lines and legs, the timeout (engine 26)",['hk-gameday.js'],{fast:true,timeout:900000});
add('playtest slips stay fixed: wording, stats, the board, the bracket (all seven)',['polish.js'],{fast:true,timeout:1800000});
add('pro basketball: the win chance follows the score in overtime (browser)',['ot-wp.js'],{fast:true,timeout:900000});
add('hockey: no even-strength goal inside the other side\'s penalty',['hk-pp-goal.js'],{fast:true});
add('football: overtime drives say OT in the watched game, never Q5',['fb-ot-live.js'],{fast:true,timeout:900000});
add('hockey: the board ends where the match does, overtime too (browser)',['hk-ot-board.js'],{fast:true,timeout:600000});
add('hockey overtime is drawn three-on-three (browser)',['hk-ot.js'],{fast:true,timeout:1200000});
/* 25 December 2026: men move and stand as the real ones do. Round 178 fails the basketball, football and hockey ones, and round 177 soccer's */
add("soccer moves like twenty real matches (browser)",['sc-real.js','dist/soccer-coach.html'],{fast:true,browser:true,timeout:1200000}); add('a soccer plan shows on the pitch (browser)',['sc-styles.js','dist'],{fast:true,browser:true,timeout:600000});
add("basketball moves like ten real games (browser)",['bb-real.js','dist'],{fast:true,browser:true,timeout:1200000});
add("basketball: a second shot goes on from where the ten are (browser)",['bb-second.js','dist'],{fast:true,browser:true,timeout:900000});
add("basketball: a trip watched again is the same trip (browser)",['bb-rewatch.js','dist'],{fast:true,browser:true,timeout:900000});
add("stop the match and walk round it, in all seven (browser)",['free-look.js','dist'],{fast:true,browser:true,timeout:900000});
add("basketball: nobody is thrown across the court (browser)",['bb-jump.js','dist'],{fast:true,browser:true,timeout:900000});
add("football takes the seconds the league's tracking says (both games, browser)",['fb-real.js','dist'],{fast:true,browser:true,timeout:900000}); add("football's men go no faster than men do (browser)",['fb-pace.js','dist'],{fast:true,browser:true,timeout:900000});
add("hockey skates and stands as the real thing (browser)",['hk-real.js','dist'],{fast:true,browser:true,timeout:900000});
add("baseball's balls, runners and arms as the real thing (browser)",['bs-real.js','dist'],{fast:true,browser:true,timeout:900000}); add('fielders dive, and a throw home is seen from the plate (browser)',['bs-dive.js','dist'],{fast:true,browser:true,timeout:600000}); add("baseball's steals are a race between two men (browser)",['bs-steal.js','dist'],{fast:true,browser:true,timeout:900000});
add("soccer's men run where the ball is (browser)",['sc-follow.js','dist'],{fast:true,browser:true,timeout:900000}); add("a foot on every pass in soccer (browser)",['sc-touch.js','dist'],{fast:true,browser:true,timeout:900000}); add("hockey's lines change at a whistle or on the fly (browser)",['hk-oneshift.js','dist'],{fast:true,browser:true,timeout:600000}); add("every function has a name of its own",['one-name.js','dist'],{fast:true}); add("basketball: men at a run face the way they run (browser)",['bb-facing.js','dist'],{fast:true,browser:true,timeout:600000}); add("after a goal they run to him (browser)",['goal-run.js','dist'],{fast:true,browser:true,timeout:600000}); add("baseball's men have legs, and a foul ball is gone (browser)",['bs-legs.js','dist'],{fast:true,browser:true,timeout:900000}); add("footballers turn and run, and the picture keeps its pace (browser)",['fb-turns.js','dist'],{fast:true,browser:true,timeout:600000}); add("football's 2D view shows the 3D view's play (browser)",['fb-flat.js','dist'],{fast:true,browser:true,timeout:600000}); add("a kick return ends in a tackle (browser)",['fb-returns.js','dist'],{fast:true,browser:true,timeout:600000}); add("a foot that is down stays where it was put (browser)",['feet-hold.js','dist'],{fast:true,browser:true,timeout:900000}); add("the 3D men hold themselves, turn and stride as real ones (browser)",['body-real.js','dist'],{fast:true,browser:true,timeout:900000});
add('football: the header and the field line follow the drive on the field (browser)',['fb-header.js'],{fast:true,timeout:900000});
add('the browser plays what node measures (all seven)',['node-browser.js'],{timeout:1200000});   /* round 113: baseball's engine 26 settings read 0 on the page */ add('reported cases (all six)',['regressions.js'],{timeout:1800000});   /* ~375s alone; past 600s beside the browser tests (round 47) */ add('what your calls did (all six)',['call-impact.js']); add('recruiting board (cfb, ncaab)',['recruiting.js'],{timeout:1800000});   /* round 116: college's fifteen, 514 s alone */ add('lines and ice time (nhl)',['lines.js']); add('two-tap confirms in a browser',['confirm-taps.js']); add('PLAY with a kept plan starts the game, no expiring ask (all seven, browser)',['kept-plan-play.js'],{fast:true,timeout:1500000}); add('cards name only choices made (browser)',['card-honest.js']); add('late calls in close finishes (all six)',['late-calls.js']); add('the season story (four games)',['story.js']); add('full storage never hides a career (browser)',['storage-full.js']); add('simming plays like the computer coaches',['sim-parity.js']); add('what is at stake (all six)',['stakes.js']); add('the live chance is honest (all six)',['live-wp.js'],{timeout:1200000}); add('an old copy says so (browser)',['version.js']); add('no shared surname on a new roster (all six)',['names.js']); add('highlights play and change nothing (browser)',['highlights.js']); add('one clock: the header keeps a clip\'s time (all seven, browser)',['clocks.js','--check'],{timeout:1500000}); add('the fixed bar hides no control (five sports, laptop and phone, browser)',['bar-cover.js']); add('the score stays in sight at a call and after it (four sports, phone and laptop, browser)',['score-visible.js'],{timeout:900000}); add('the win chance on every call screen, as it stands (all seven, browser)',['callwp.js'],{timeout:900000}); add('the rewatch plays the game on the pitch (all seven, browser)',['rewatch.js'],{timeout:1200000}); add('box scores add up, big moments are true (all seven)',['boxscore.js'],{fast:true,timeout:1500000}); add('the coach\'s notes come, go, and stay gone (all seven, browser)',['guide.js'],{timeout:900000}); add('the box score opens however you press it, and under Rewatch (all seven, browser)',['boxclick.js'],{fast:true,timeout:1500000}); add('the roster sorts by any column (all seven, browser)',['rostersort.js'],{fast:true,timeout:900000}); add('game stats while a game is on (all seven, browser)',['livestats.js'],{fast:true,timeout:900000}); add('Skip stops for a close finish (all seven)',['skipfinish.js'],{fast:true,timeout:900000}); add('football\'s blockers have hold of their men in 3D (browser)',['fb-trench.js'],{fast:true,timeout:600000}); add('the 3D view is off until a player asks for it (all seven, browser)',['three-d-default.js'],{fast:true,timeout:600000}); add("soccer's shots and goalkeepers in the 3D view: hands where the ball is, a goal past them (browser)",['sc-shot3d.js','soccer-coach','Arsenal','11','3'],{fast:true,timeout:600000}); add('football: a ball that changes hands twice ends where the next drive starts (browser)',['fb-spot.js'],{fast:true,timeout:600000}); add('football clips show what happened: returns, conversions, pursuit (browser)',['fb-clips.js'],{fast:true,timeout:900000}); add('hockey puts the right men on the ice',['hk-lines.js'],{fast:true,timeout:900000}); add('basketball puts the right men on the floor',['bb-floor.js'],{fast:true,timeout:900000}); add('soccer\'s monthly awards are true',['months.js'],{fast:true,timeout:900000}); add('any game in the league replays to its score, names agree, nothing changes (all seven)',['replay.js'],{timeout:1800000}); add('watch any game in the league (all seven, browser)',['watchany.js'],{fast:true,timeout:1200000}); add('every box score toggle opens to a box (all seven, old seasons and postseasons)',['sheets.js'],{timeout:1500000}); add('players\' lines add up to the game, league-wide (all seven)',['statsum.js','--check'],{fast:true,timeout:3000000});   /* round 131: soccer's 43 takes 684 s alone, basketball 351 */ add('an older season replays as it was played (all seven)',['engine-replay.js'],{timeout:3600000});   /* round 115: thirteen old builds; past 2700 s beside other tests */   /* twelve old builds: past 1500s beside the browser tests (round 92) */ add('baseball plays like MLB',['bs-calibrate.js']); add("baseball's dugout: the bullpen by name with rest, the platoon, times through the order, the calls' worth (engine 26)",['bs-manager.js'],{fast:true,timeout:900000}); add('first-round picks in deals: held, made, drafted, replayed (browser)',['picks.js'],{fast:true,timeout:1500000}); add('player attributes: they sum to the rating, hold their shape, develop by age (all seven)',['attrs.js'],{fast:true,timeout:1500000}); add('a baseball rating means the same however a player leans',['attrs-bs.js'],{fast:true,timeout:900000}); add('a basketball rating means the same however a player leans, and a shape shows (both)',['attrs-bb.js'],{fast:true,timeout:1500000}); add('hockey and soccer ratings mean the same however a player leans, and shapes show',['attrs-hs.js'],{fast:true,timeout:1500000}); add('a football rating means the same however a player leans, and shapes show (both)',['attrs-fb.js'],{fast:true,timeout:1500000}); add('every club plays to its opening roster, the report says so (all seven)',['styles.js'],{fast:true,timeout:900000}); add('a shared seat replays both coaches\' promotions and trades (browser)',['hotseat-moves.js'],{fast:true,timeout:900000}); add('a moved man keeps his season in his career (browser)',['careers-moved.js'],{fast:true,timeout:900000}); add('trades in the season: offers, asks, kept, replayed, shut at the deadline, carried on (five pro games, browser)',['trades.js'],{fast:true,timeout:1500000}); add('baseball\'s pitchers trade jobs, kept and replayed (browser)',['bs-staff.js'],{fast:true,timeout:900000}); add('baseball\'s pitchers trade jobs, kept and replayed (browser)',['bs-staff.js'],{fast:true,timeout:900000}); add('baseball\'s players look like MLB\'s',['bs-players.js','--check'],{timeout:1800000}); add('every game speaks its own sport (all seven)',['wrong-sport.js'],{timeout:2400000});   /* round 116: 1317 s beside another test */ add('a reload in a real browser gives back the season (all seven)',['reload-browser.js'],{timeout:1500000});

(async()=>{
  const t0=Date.now();
  process.stdout.write('building all six games... ');
  for(const lg of Object.keys(G))execFileSync('python3',['build.py',lg],{cwd:ROOT,stdio:'ignore'});
  console.log('done');
  // round 80: as many at once as there are cores (it ran four on two: each took twice as long, and slow ones timed out
  // and had to be run again), one browser at a time (Chromium is several processes of its own), longest first by the
  // last run's times (test/timings.json), so the long ones don't start last
  const TIMES=(()=>{ try{ return JSON.parse(fs.readFileSync(path.join(__dirname,'timings.json'),'utf8')) }catch(e){ return {} } })();
  const isBrowser=t=>t.browser||/browser|layouts|cards name|two-tap|highlights play|one clock|score stays|fixed bar|win chance on every|rewatch|box score opens|roster sorts|game stats while|reload in a real/.test(t.name);
  const onlyRe=(i=>i>=0&&process.argv[i+1]?new RegExp(process.argv[i+1]):null)(process.argv.indexOf('--only')), todo=T.filter(t=>!(quick&&t.long)&&(fast?t.fast:t.only!=='fast')&&(!onlyRe||onlyRe.test(t.args[0]))).sort((a,b)=>(TIMES[b.name]||300)-(TIMES[a.name]||300)), results=[];
  const W=Math.max(1,Math.min(4,+(process.env.WORKERS||require('os').cpus().length)));
  let browsers=0;
  const run=t=>new Promise(res=>{
    const s=Date.now(), p=spawn('node',t.args.map((a,i)=>i===0?path.join(__dirname,a):a),{cwd:ROOT,env:Object.assign({},process.env,{TEAM:'',NODE_NO_WARNINGS:'1'/* round 173: node's own localStorage warning, printed after the verdict, read as a failure */},t.env||{})});
    let out=''; p.stdout.on('data',d=>out+=d); p.stderr.on('data',d=>out+=d);
    const kill=setTimeout(()=>{p.kill('SIGKILL'); out+='\nTIMEOUT'},t.timeout);
    p.on('close',()=>{clearTimeout(kill);
      const lines=out.trim().split('\n'), last=lines[lines.length-1]||'';
      const ok=/^(MATCH|AGREE)/.test(last)&&!/TIMEOUT/.test(out);
      results.push({name:t.name,ok,last,secs:Math.round((Date.now()-s)/1000),tail:lines.slice(-6).join('\n')}); res()});
  });
  // round 82: two browser tests at once on two cores (one at a time left a core idle once only browser tests were left:
  // the round 81 run took 112 minutes); BROWSERS=1 to go back
  const MAXB=Math.max(1,+(process.env.BROWSERS||1));
  const pick=()=>{ const i=todo.findIndex(t=>!isBrowser(t)||browsers<MAXB); return i<0?null:todo.splice(i,1)[0] };
  const worker=async()=>{ while(todo.length){ const t=pick(); if(!t){ await new Promise(r=>setTimeout(r,500)); continue }
    const br=isBrowser(t); if(br)browsers++; await run(t); if(br)browsers--;
    const r=results[results.length-1]; console.log(`${r.ok?'  ok  ':'  FAIL'} ${r.name} (${r.secs}s)`) } };
  await Promise.all([...Array(W)].map(worker));
  // the times for next run's order (a full run's; a fast run adds its own)
  try{ const out=Object.assign({},TIMES); results.forEach(r=>{ if(r.ok)out[r.name]=r.secs }); fs.writeFileSync(path.join(__dirname,'timings.json'),JSON.stringify(out,null,1)) }catch(e){}
  const bad=results.filter(r=>!r.ok);
  console.log(`\n${results.length-bad.length} of ${results.length} passed${fast?' (fast tier)':quick?' (quick: long-run history checks skipped)':''}, ${Math.round((Date.now()-t0)/1000)}s`);
  /* round 149: a failure that also fails on the published build is KNOWN, and the
     tier says so rather than leaving someone to read the log and remember. Anything
     not listed is NEW and still exits 1. A listed test that PASSES is reported too,
     because it has been fixed and belongs out of the file. */
  let KNOWN=[]; try{ KNOWN=(JSON.parse(fs.readFileSync(path.join(__dirname,'known-failures.json'),'utf8')).known)||[] }catch(e){}
  const knownName=n=>KNOWN.some(k=>k.name===n);
  const knownBad=bad.filter(r=>knownName(r.name)), freshBad=bad.filter(r=>!knownName(r.name));
  const fixed=results.filter(r=>r.ok&&knownName(r.name));
  freshBad.forEach(r=>console.log(`\n--- NEW FAILURE: ${r.name}\n${r.tail}`));
  if(knownBad.length)console.log(`\nknown failures (also fail on the published build), not investigated:`);
  knownBad.forEach(r=>console.log(`  known  ${r.name}`));
  fixed.forEach(r=>console.log(`  FIXED  ${r.name} -- passes now; take it out of test/known-failures.json`));
  console.log(freshBad.length?`MISMATCH ${freshBad.length} NEW failed (${knownBad.length} known)`
    :`MATCH no new failures (${knownBad.length} known, ${results.length-bad.length} passed)`);
  process.exit(freshBad.length?1:0);
})();
