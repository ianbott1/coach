/* ============ the game: baseball ============ */
/* A game is nine innings (more if level), played plate appearance by plate appearance: each one a strikeout, a walk,
   a hit of some kind or an out, from the hitters' and the pitcher's strength. The live view moves an inning at a time;
   your calls come between at-bats.
   - The starters: each side's starting pitcher tires (a little worse each batter past his eighteenth) and goes to the
     bullpen when he's spent or hit hard; the closer gets the ninth with a lead of one to three.
   - Their hitters' approach (pull, patient, contact), and your pitching plan against it: the read, as in the other
     games. The right plan takes something off their bats; the wrong one gives a little.
   - Your calls: the scouting report, the read after the third, pulling your starter when he's tiring in a close
     game, a pinch hitter late with men in scoring position, and sending the runner late in a one-run game.
   Calibrated (test/bs-calibrate.js) against MLB 2023-25: about 4.4 runs a side, home sides winning 53%, a game in
   four or five decided by a run, extras about one game in twelve. */
const SEGS=9;
/* round 72 (engV 3): a starter tires more gently past his 18th batter, so a dealing starter is sometimes worth keeping
   (Muse: the bullpen call graded "pull" 14 of 14; measured, leaving him in won more replays in 0 of 50 calls) */
const BS_TIRED3=+((typeof process!=="undefined"&&process.env&&process.env.BS_T)||0.03);
const BS_PEN3=+((typeof process!=="undefined"&&process.env&&process.env.BS_P)||-0.10);   // and a bullpen a shade further from a fresh starter, so the runs stay where MLB's are (4.38 a side, was 4.39; one-run 25%, extra innings 8%); measured, keeping him won 30% of the calls, 48% for a starter who hadn't allowed a run
/* round 75 (engV 5): the players show. A hitter's own rating moves his at-bats (hit: per point above or below his
   lineup's average, zero-sum, so a team's runs stay its own), and the lineup bats in order of ability (the third best
   leading off, the best second, then the rest down the order) where it batted by position (the catcher led off every game). It was the
   team's strength alone: a hitter's rating against his production read 0.16-0.21 (MLB 0.4+), the home run leader 31-39.
   A starter's place in the rotation counts less (q: per rating point from the rotation's average; at 0.012 the best
   starters ran 1.4-1.5 ERAs over 220+ innings, MLB's best 1.9-2.9), the bullpen is closer to a fresh starter (pen;
   its ERA ran 4.56, MLB 3.6-4.3, and starters took 66% of the wins), and the league's offence (x) holds the runs where
   MLB's are. Seasons begun before keep engine 3's. */
const BS5={hit:+((typeof process!=="undefined"&&process.env&&process.env.BS5_H)||0.013), q:+((typeof process!=="undefined"&&process.env&&process.env.BS5_Q)||0.005),
  pen:+((typeof process!=="undefined"&&process.env&&process.env.BS5_P)||-0.07), x:+((typeof process!=="undefined"&&process.env&&process.env.BS5_X)||0.01)};
const BS5_HX={hr:2.6, bb:1.6, s2:1.4, s1:0.5, k:1.0};   // how a hitter's own edge splits across his line
const BS_ORDER5=[2,0,1,3,4,5,6,7,8];   // batting slot k: the hitter ranked BS_ORDER5[k] (0 the best): the third best leads off, the best bats second
function bsV5(){ return ENGINE_V>=5 }
/* round 77 (engV 6): the running game and the bullpen, by name.
   Steals: a runner's speed sets how often he goes, not just whether he makes it (the computer had sent one in thirty,
   and only an 80 percent bet: the leaders stole 6-10, MLB's 40-70). Burners (one in twenty) go most chances and make
   it nearly nine in ten; the fast often; the average now and then; the slow never. The bet: a 70 percent chance,
   about where a steal starts paying in MLB.
   Starters face one batter fewer (they went 5.5 innings and took 64% of the wins), and the league's offence comes
   down a touch for the extra running (x).
   The bullpen: the third starter's backup is the long man (in early, two innings at most), the closer's backup the
   set-up man (the eighth, and the ninth when the closer rests); the rest are still "bullpen". Each by his rating.
   The decisions are the scorer's: the win to the pitcher of record when his side took the lead for good (a starter
   short of five innings gives it to the first reliever), the loss to the pitcher who was on when they fell behind for
   good, the save to the last man if he came in to protect one to three runs. */
const BS6={stamCut:+((typeof process!=="undefined"&&process.env&&process.env.BS6_SC)||1), x:+((typeof process!=="undefined"&&process.env&&process.env.BS6_X)||-0.005), send:+((typeof process!=="undefined"&&process.env&&process.env.BS6_SEND)||0.70), burn:+((typeof process!=="undefined"&&process.env&&process.env.BS6_BURN)||0.45), fast:+((typeof process!=="undefined"&&process.env&&process.env.BS6_FAST)||0.28), avg:+((typeof process!=="undefined"&&process.env&&process.env.BS6_AVG)||0.16)};
const BS_SPEED6=[["a burner",0.14,"burn"],["fast",0.08,"fast"],["fast",0.08,"fast"],["fast",0.08,"fast"],["fast",0.08,"fast"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],
  ["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["average",0,"avg"],["slow",-0.12,"slow"],["slow",-0.12,"slow"],["slow",-0.12,"slow"],["slow",-0.12,"slow"]];
function bsV6(){ return ENGINE_V>=6 }
/* round 87 (engine 10): the players' attributes (core 93_attrs) play. Each comes in through the game's context
   (gameCtx: ctx.at, by name, as ctx.rate does), never from a roster mid-game.
   - A hitter's edge over his lineup splits by attribute where engine 5 split it by rating: Power his home runs and a
     fifth of his doubles, Contact his singles, most of his doubles and half his strikeouts, Eye his walks and the other
     half. A hitter whose attributes all equal his rating bats exactly as on engine 9.
   - A pitcher's shape (against his own rating, so it adds nothing to how good he is): Stuff strikeouts and fewer hits,
     Control fewer walks and fewer home runs; Stamina how fast he tires past his eighteenth batter (letting a
     tiring starter face more batters was measured to cost runs: by then the bullpen is better).
   - The nine's Fielding (each man's against his rating) shades the singles they allow; Speed and a catcher's Arm set
     the steal, where a hash of the name did.
   Each term is recentred for its spread (exp is convex: a spread with no mean would add runs). Sizes by run value:
   two players of one rating are worth about the same however they lean (test/attrs-bs.js). */
const BS10={stf:+((typeof process!=="undefined"&&process.env&&process.env.BS10_S)||0.016), ctl:+((typeof process!=="undefined"&&process.env&&process.env.BS10_C)||0.0229),
  fld:+((typeof process!=="undefined"&&process.env&&process.env.BS10_F)||0.05), sta:+((typeof process!=="undefined"&&process.env&&process.env.BS10_T)||0.03),
  s2pow:0.2};
function bsV10(){ return ENGINE_V>=10 }
function bsSig(){ return (typeof attrScale==="function"?attrScale().s:5.8)*(typeof ATTR_SPREAD!=="undefined"?ATTR_SPREAD:0.8) }
const bsHalfVar=m=>0.5*m*m*bsSig()*bsSig();
// speed and arm from the attributes: about as many burners, fast, average and slow runners (and strong, average and
// weak arms) as the name hash gave, by where his attribute stands in the league
function bsZ(v){ const S=typeof attrScale==="function"?attrScale():{m:59,s:5.8}; return (v-S.m)/Math.sqrt(S.s*S.s+bsSig()*bsSig()) }
function bsSpeedAt(v){ const z=bsZ(v); return z>1.645?BS_SPEED6[0]:z>0.674?BS_SPEED6[1]:z<-0.842?BS_SPEED6[19]:BS_SPEED6[10] }
function bsArmAt(v){ const z=bsZ(v); return z>0.524?BS_ARM[0]:z<-0.842?BS_ARM[9]:BS_ARM[5] }
const BS6_RP=+((typeof process!=="undefined"&&process.env&&process.env.BS6_RP)||50);
function bsTired(){ return ENGINE_V>=3?BS_TIRED3:BS.tired }
function bsPen(){ return bsV5()?BS5.pen:ENGINE_V>=3?BS_PEN3:BS.pen }
const BS={
  // a plate appearance between average sides: strikeout, walk, hit by pitch, single, double, triple, home run (the rest an out in play)
  k:0.224, bb:0.080, hbp:0.011, s1:0.134, s2:0.043, s3:0.004, hr:0.028,   // round 57: 0.136 and 0.029 ran 4.52-4.57 a side in the real app
  edge:+((typeof process!=="undefined"&&process.env&&process.env.BS_E)||0.00031),   // per Elo point of gap: the log-odds a hit or walk shifts
  dp:0.12,            // an out in play with a man on first and fewer than two out: a double play this often
  sf:0.32,            // with a man on third and fewer than two out: a fly ball deep enough this often
  adv2:0.6,           // a single scores the runner from second this often; a double the runner from first
  tired:0.06,         // the starter, each batter past his eighteenth: this much worse
  stamina:[22,30],    // batters a starter faces before he's done, between these
  pen:-0.02,          // the bullpen against the side's own starter (a shade worse, the closer apart)
  closer:0.05,        // the closer, the ninth with a lead of one to three
  form:0.12,          // tonight's spread of a starter's form
  read:{right:-0.12, wrong:0.04},   // their hitters against your pitching plan
  steal:0.74, stealTry:0.035,       // a steal of second succeeds this often; the computer tries this often a chance
  pinch:0.1,          // a pinch hitter off the bench against a weak bat: this much better
  hfa:0.0             // home edge comes in the Elo
};
/* engine 26 (stats): walks 0.080 -> bb (a walk in about 9.5% of plate appearances, where the majors walked 8.2-8.6% in
   2023-25), a starter's day-to-day form 0.12 -> form, and x a small edge to the hitters that keeps the runs where they
   were: about one game in five had a shutout, where the majors had one in 13% of games in 2024 (321 in 2,429). Most
   of the scoreless games came from the starter's form and the plan read; the read is the game's own and stays.
   Round 112 follow-up, on the merged build with the dugout: bb 0.062 (8.4% of at-bats and walks), x 0.050 (4.4 runs a
   side over a career, 4.48 in a first season; MLB 2024 4.39, shutouts 13.6%), and g, the clubs' strength gap on the
   day, half of engine 25's: with a starter's form all but gone the day was less random and the spread of wins went
   from about 13.5 to 14.9 a season (MLB 2024 sd 12.3; now 12.2). */
const BS26R={bb:+((typeof process!=="undefined"&&process.env&&process.env.BS26_BB)||0.062), form:+((typeof process!=="undefined"&&process.env&&process.env.BS26_F)||0.02),
  x:+((typeof process!=="undefined"&&process.env&&process.env.BS26_X)||0.050), g:+((typeof process!=="undefined"&&process.env&&process.env.BS26_G)||0.5)};
// bsV26: defined with the dugout below (BS_V26, the same engine 26)
/* the chance shown before a game (core winProb), on engine 26: the clubs' gap counts wp of itself, the home edge whole,
   as the games now play it (g above, and a starter's form all but gone); fitted on test/realism.js mlb */
const BS26_WP=+((typeof process!=="undefined"&&process.env&&process.env.BS26_WP)||0.72);
function sportWpEdge(g,atHome,neutral){ if(!bsV26())return g; const h=neutral?0:(atHome?1:-1)*((LEAGUE.tuning&&LEAGUE.tuning.hfa)||0); return (g-h)*BS26_WP+h }
const APPROACH={
  pull:   {l:"Pull hitters, sitting on the fastball", counter:"away"},
  patient:{l:"Patient: working counts, taking walks", counter:"zone"},
  contact:{l:"Contact: putting everything in play", counter:"spin"}
};
/* the same three inside a sentence: "they came out putting everything in play", "built to put everything in play" */
const APP_ING={pull:"sitting on the fastball and pulling it",patient:"working counts and taking walks",contact:"putting everything in play"}, APP_TO={pull:"sit on the fastball and pull it",patient:"work counts and take walks",contact:"put everything in play"};
const APPROACH_KEYS=["pull","patient","contact"];
const ANSWERS={
  away:{beats:"pull",   l:"Pitch them away: soft stuff on the outer edge", d:"Live on the outside corner and make them go the other way"},
  zone:{beats:"patient",l:"Attack the zone: strike one, every hitter",     d:"Get ahead early; no free passes to hitters who wait"},
  spin:{beats:"contact",l:"Change speeds: spin and offspeed",              d:"Breaking balls and changeups to miss barrels and get weak contact"}
};
/* the evidence each approach leaves: the pulled share of balls in play, pitches an at-bat, swings and misses an
   at-bat (round 58: the third was the strikeout rate, which the approach never moved, so only two tells carried
   anything and the read after three innings was right 53% of the time, below the scouting report's 69%: "a coin
   flip", Muse). The plate appearance itself is unchanged; these are what your hitting coach counts. */
const BS_TELL={pull:[0.66,3.7,1.0],patient:[0.44,4.5,0.85],contact:[0.42,3.6,0.45]}, BS_TELL_SD={pit:1.1,wh:0.9};
const BS_TELL_AVG=[0,1,2].map(i=>APPROACH_KEYS.reduce((s,k)=>s+BS_TELL[k][i],0)/3);
/* what the call's screen marks as well off the league average: balls pulled, pitches an at-bat, swings and misses (1 above, -1 below). The screen's arrows and the card after the game read the same marks (Instinct, 30 December 2026: 50% pulled
   against a 51% average, and the card said the numbers had pointed to pull hitters) */
const BS_TELL_BAND=[0.08,0.25,0.15];
function bsMarks(T){ return [T.bip?T.pull/T.bip:null,T.pa?T.pit/T.pa:null,T.pa?(T.wh||0)/T.pa:null].map((v,i)=>v===null?0:v>BS_TELL_AVG[i]+BS_TELL_BAND[i]?1:v<BS_TELL_AVG[i]-BS_TELL_BAND[i]?-1:0) }
function bsSaid(T,k){ if(!T||!k)return ""; const m=bsMarks(T); return (k==="pull"?m[0]>0:k==="patient"?m[1]>0:m[2]<0)?"own":m.some(x=>x)?"mixed":"flat" }
/* the likeliest approach given the evidence (each approach's chance of producing exactly this) */
function bsRead(T){ if(!T||!T.n||!T.pa)return null; const L={};
  APPROACH_KEYS.forEach(k=>{ const t=BS_TELL[k], q=t[0];
    let ll=T.pull*Math.log(q)+(T.bip-T.pull)*Math.log(1-q);
    ll-=Math.pow(T.pit-T.pa*t[1],2)/(2*T.pa*BS_TELL_SD.pit*BS_TELL_SD.pit);
    ll-=Math.pow((T.wh||0)-T.pa*t[2],2)/(2*T.pa*BS_TELL_SD.wh*BS_TELL_SD.wh); L[k]=ll });
  return APPROACH_KEYS.reduce((a,k)=>L[k]>L[a]?k:a,"pull") }
const ASSIST=["normal","Leave it to your assistant"];
function scoutReport(fav,seed){
  const r=mulberry32(seed>>>0), rep={pull:0,patient:0,contact:0};
  for(let i=0;i<6;i++){ rep[r()<0.55?fav:APPROACH_KEYS[Math.floor(r()*3)]]++ } return rep }
function prepCall(rep,gp){
  return {k:"prep",gp:gp,h:"Before the first pitch: the scouting report",q:((typeof scoutPrior==="function")?scoutPrior(gp):{full:true}).full?"Their last six games, by how their hitters went at it. Set the plan, or wait and see?":"How this lineup is built, since there is no form on them yet. Set the plan, or wait and see?",
    opts:Object.keys(ANSWERS).map(a=>[a,ANSWERS[a].l]).concat([["normal","Wait and see: leave it to your assistant"]]),report:Object.assign({},rep)};
}
function readCall(T,cur){
  return {k:"read",h:"After three innings",q:"How are their hitters going at it? Pick the plan.",
    opts:(cur&&ANSWERS[cur]?[["keep","Keep your plan: "+ANSWERS[cur].l]]:[]).concat(Object.keys(ANSWERS).filter(a=>a!==cur).map(a=>[a,ANSWERS[a].l])).concat([ASSIST]),
    tell:Object.assign({},T), best:bsRead(T)};
}
function pullCall(inn,lead,P,on){
  return {k:"pull",inn:inn,h:`${ordw(inn)} inning, ${lead>0?"up "+lead:lead<0?"down "+(-lead):"tied"}`,
    q:`${P.n||"Your starter"} has faced ${P.bf} batters${P.ra?` and given up ${nOf(P.ra,"run")}`:""}.${on?" "+on:""} Go to the bullpen?`,
    opts:[["pen","Go to the bullpen"],["stay","Leave him in"],ASSIST], bf:P.bf, ra:P.ra, sp:P.n||null};
}
function pinchCall(inn,lead,who,bench,on){
  return {k:"pinch",inn:inn,h:`${ordw(inn)} inning, ${lead>0?"up "+lead:lead<0?"down "+(-lead):"tied"}`,
    q:`${on}. ${who||"Your number nine"} is up. Pinch-hit${bench?" with "+bench:""}?`,
    opts:[["pinch",`Pinch-hit${bench?": "+bench.split(" ").slice(-1)[0]:""}`],["let","Let him hit"],ASSIST]};
}
/* engine 26: the bullpen calls name the men (who, not whether) */
const bsScoreH=(inn,lead)=>`${ordw(inn)} inning, ${lead>0?"up "+lead:lead<0?"down "+(-lead):"tied"}`;
function pullCall26(inn,lead,P,R,on){
  return {k:"pull",inn:inn,h:bsScoreH(inn,lead),
    q:`${P.n||"Your starter"} has thrown ${P.np} pitches to ${P.bf} batters${P.ra?` and given up ${nOf(P.ra,"run")}`:""}.${on?" "+on:""} Go to the bullpen?`,
    opts:R.map(penOpt26).concat([["stay","Leave him in"],ASSIST]), bf:P.bf, ra:P.ra, np:P.np, sp:P.n||null, tto:Math.floor(P.bf/9)+1, pen:R.map(penInfo26), v26:1};
}
function penCall26(inn,lead,C,R,on){
  return {k:"pen",inn:inn,h:bsScoreH(inn,lead)+(on?"":""),
    q:`${C.n} has thrown ${C.np} pitches since coming in${C.outs?`${C.ra?",":" and"} got ${nOf(C.outs,"man","men")} out`:""}${C.ra?` and given up ${nOf(C.ra,"run")}`:""}. ${on} Make a change?`,
    opts:[["keep",`Leave ${C.n} in`]].concat(R.map(penOpt26)).concat([ASSIST]), cur:penInfo26(C), pen:R.map(penInfo26), v26:1};
}
function penuCall(inn,lead,X,R,want){
  return {k:"penu",inn:inn,h:bsScoreH(inn,lead),
    q:`You called for the bullpen. ${X.cur?X.cur.n+" has thrown "+X.cur.np+" pitches":(X.sp.n||"Your starter")+" has thrown "+X.sp.np+" pitches"}. Who comes in?`,
    opts:R.map(penOpt26).concat([["keep","Not yet"]]), cur:X.cur?penInfo26(X.cur):null, sp:X.cur?null:X.sp.n, np:X.cur?X.cur.np:X.sp.np, pen:R.map(penInfo26), want:want?want.n:null, v26:1};
}
function penOpt26(c){ return ["pen:"+c.n,`${c.n}: ${bsPenWords(c)}`] }
function penInfo26(c){ return {n:c.n,r:c.r,th:c.th,role:c.role,py:c.py||0,p2:c.p2||0,np:c.np,bf:c.bf,ra:c.ra} }
function pinchCall26(inn,lead,up,B,on,pn,th){
  return {k:"pinch",inn:inn,h:bsScoreH(inn,lead),
    q:`${on}. ${up||"Your hitter"} is up against ${pn||"their pitcher"}, a ${th==="L"?"left":"right"}-hander. Pinch-hit?`,
    opts:B.map(x=>["ph:"+x.n,`Pinch-hit with ${x.n} (${bsBatsWords(bsBats(x.n))})`]).concat([["let","Let him hit"],ASSIST]), pn:pn, th:th, v26:1};
}
function ibbCall(inn,lead,up,next,on){
  return {k:"ibb",inn:inn,h:bsScoreH(inn,lead),
    q:`${on}. ${up||"Their hitter"} is up, ${next||"a weaker hitter"} on deck. Walk him intentionally?`,
    opts:[["walk",`Walk ${up||"him"}`],["pitch","Pitch to him"],ASSIST], up:up, next:next};
}
function stealCall(inn,lead,runner,outs){
  return {k:"steal",inn:inn,h:`${ordw(inn)} inning, ${lead>0?"up "+lead:lead<0?"down "+(-lead):"tied"}`,
    q:`${runner||"Your runner"} on first, ${outs===0?"nobody":"one"} out. Send him?`,
    opts:[["send","Send him"],["hold","Hold him"],ASSIST]};
}
/* round 112 (engine 26): one plate appearance's pitches, from its own hash and its result (no game dice): the full
   match draws them pitch by pitch (72_highlights), and from engine 26 the engine counts them, so a pitcher's count on
   the screen is the count he tires by. A strikeout ends on strike three, a walk on ball four, a ball in play on the pitch
   the count leaves (MLB: about 3.9 pitches a plate appearance). */
function bsPitchSeq(q,z){ const r=mulberry32((z^0x9E3779B9)>>>0), o=q.o, out=[]; let b=0,s=0;
  const strike=()=>{ const x=r(); if(s===2)return x<0.55?"F":x<0.8?"C":"W"; return x<0.36?"C":x<0.62?"W":"F" };   // called, swinging, foul (a foul can't be strike three)
  const add=c=>{ out.push(c); if(c==="B")b++; else if(c==="F"){ if(s<2)s++ } else s++ };
  const pre=(stopP,maxB,maxS)=>{ for(let k=0;k<12;k++){ if(r()<stopP&&k>0)break; const ball=r()<(b<maxB?0.4:0); if(ball)add("B"); else { const c=strike(); if((c==="C"||c==="W")&&s>=maxS){ add("F") } else add(c) } } };
  if(o==="k"){ for(let k=0;k<14&&s<2;k++){ if(b<3&&r()<0.36)add("B"); else { const c=strike(); add(c) } } for(let k=0;k<3&&r()<0.22;k++){ if(b<3&&r()<0.4)add("B"); else add("F") } out.push(r()<0.25?"KC":"KS") }
  else if(o==="bb"){ for(let k=0;k<14&&b<3;k++){ if(r()<0.62||s>=2&&r()<0.8)add("B"); else { const c=strike(); if(s>=2&&c!=="F")add("F"); else add(c) } } out.push("B4") }
  else if(o==="hbp"){ pre(0.5,3,2); out.push("HBP") }
  else { pre(0.4,3,2); out.push("X") }
  return out }
function ordw(n){ return ["","1st","2nd","3rd","4th","5th","6th","7th","8th","9th"][n]||n+"th" }

/* ============ round 112 (engine 26): the dugout ============
   (design review, Nov 2026: baseball asked two questions a game and nobody managed a bullpen, wrote a lineup or
   pinch-hit for the platoon.) What a real manager decides, played by the engine:
   - Handedness. Every player bats left, right or both and throws left or right (from his name, so no dice move:
     about a third of hitters bat left and one in nine switch-hit; about 28% of plate appearances come against a
     left-hander, FanGraphs). A batter facing a pitcher of the other hand does better: the gap is FanGraphs' league
     platoon split (2012: left-handed batters .332 wOBA against right-handers, .291 against left-handers; right-handed
     batters .337 and .313; switch-hitters about even; blogs.fangraphs.com/basic-hitter-platoon-splits-2002-2012),
     centred on each batter's usual mix of pitchers, so his rating is still what he does over a season.
   - A named bullpen of nine: the closer, the set-up man and the long man from the roster, and six more arms (a
     second set-up man, the lefty specialist, three middle relievers and a mop-up man: bsCorps; with eight the
     busiest made 90-95 appearances, where MLB's busiest make about 80, clubs shuttling arms from the minors). Each pitches by his
     own rating. Rest carries between days: who pitched yesterday and how much (MLB relievers average 19 pitches an
     outing, baseball-reference 2024), and nobody goes three days running without paying for it (fastballs are about
     half a mile an hour slower on back-to-back days and more than two slower on a third straight day:
     tht.fangraphs.com/do-relief-pitchers-suffer-from-pitching-back-to-back-days).
   - A starter's pitches are counted (the full match's own pitches: bsPitchSeq) and he tires by them, and hitters do
     better each time through the order (MLB starters 2016-25: .713 OPS the first time, .747 the second, .780 the
     third; mlb.com/glossary/miscellaneous/third-time-through-the-order-penalty).
   - The manager's calls are the real ones: who comes in (not only whether), the pinch hitter (which one, by the
     platoon), the intentional walk. The computer and your assistant manage by the same rules (bsPenRank, penPlan). */
const BS_V26=26;   // the engine version these arrive with (core 20 ENGINE_NOW)
function bsV26(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=BS_V26 }
/* round 113: BS26_ENV read `false` as a setting in a browser (no `process`), so every value below read through it was 0
   on the page: the starter's limit in pitches was 0 and he came out before his first pitch, every game (13-15 pitchers a
   game: Muse), with no platoon, no tiring and no pace. The tests run in node, where it read right, so none saw it.
   Engine 27 reads the values as written, in the browser too; an engine 26 season replays on the page as it was played
   there (BS26_ZERO), and in node as it was measured. test/node-browser.js holds the two together. */
const BS26_PAGE=typeof process==="undefined";
const BS26_ENV=(k,d)=>{ const v=typeof process!=="undefined"&&process.env?process.env[k]:undefined; return typeof v==="string"&&v!==""&&isFinite(+v)?+v:d };
const BS26_ZERO=new Set();
const BS26_ENVZ=(k,d)=>{ BS26_ZERO.add(k); return BS26_ENV(k,d) };
const BS26={
  // the platoon gap (advantage less disadvantage) in the engine's log-odds, by the batter's hand; pL: the share of
  // plate appearances against a left-hander
  platL:BS26_ENVZ("BS26_PL",0.054), platR:BS26_ENVZ("BS26_PR",0.028), pL:0.30,
  // the starter: times through the order (each time from the second), tiring past p0 pitches (by his Stamina), and sp0
  // to hold the league's starters where they were
  tto:BS26_ENVZ("BS26_TTO",0.017), p0:BS26_ENVZ("BS26_P0",80), fat:BS26_ENVZ("BS26_FAT",0.004), sp0:BS26_ENVZ("BS26_SP0",-0.002),
  pPA:BS26_ENVZ("BS26_PPA",4.12),   // his limit in pitches, from his stamina in batters (set so starters average 86 pitches, AL 2024)
  // a reliever: rp0 at the league's usual reliever rating (BS6_RP), rq a point of rating
  rp0:BS26_ENVZ("BS26_RP0",-0.033), rq:BS26_ENVZ("BS26_RQ",0.008),
  b2b:0.02, b3:0.08, heavy:25, heavyPen:0.04,   // pitched yesterday; the third day running; a heavy day yesterday (25+ pitches)
  xPt:BS26_ENVZ("BS26_XPT",0.012),   // a rating point of hitting, in the platoon's log-odds (for choosing a pinch hitter)
  phMin:3, ibbGap:6, pace:BS26_ENVZ("BS26_PACE",0.5), paceK:BS26_ENVZ("BS26_PACEK",120),
  rest:BS26_ENVZ("BS26_REST",7), restC:BS26_ENVZ("BS26_RESTC",17), platMin:BS26_ENVZ("BS26_PLATMIN",2)   // the lineup card (bsLineup26)
};
// the values engine 26 had on the page (0), kept for its seasons there
// engine 43 (round 133): the step each time through the order a little smaller (0.017 to 0.015): with the families
// (10_players bsFam43) the third time read x1.154 against the real x1.094 (test/bs-manager.js)
const BS43_TTO=0.015;
/* engine 44 (round 136): the leans of the 20 (10_players w44). Each is a man's member against his family's read (bsFam44's
   d), so it is zero on average and moves only its own action: per rating point, in the action's log rate (x: the at-bat's
   edge, as the platoon's). A hitter's (his own at-bats): line drives, the other way, gap and pull power, bat speed, two-strike
   contact, pitch recognition, discipline; vs: his split (Vs left-handers less Vs right-handers) against the pitcher's
   hand, weighed by how rarely he sees it (so a split adds nothing over a season); clu: late and close with a man in
   scoring position. A pitcher's: velocity, fastball, breaking ball, putaway pitch, spin (strikeouts), movement, spin,
   deception, command, ground balls (hard contact), command (walks), changeup (against the other side), composure (late and
   close), mix (the step each time through the order), eff (his limit in pitches), fdp (comebackers), hld and pko (the
   steal). A catcher's framing (strikes and balls), the infield's turning two and the pitcher's ground balls (the double
   play), the fielders' throwing arms (singles), a runner's baserunning (the extra base) and stealing (the steal). */
const BS44={ld:0.003,opp:0.002,gap:0.012,pul:0.012,bsp:0.01,avk:0.012,prc:0.01,dis:0.01,vs:0.006,clu:0.006,
  vel:0.008,fbl:0.006,brk:0.008,put:0.006,spn:0.005,mov:0.012,dec:0.01,cmd:0.012,gbr:0.012,chg:0.002,cmp:0.006,mix:0.02,eff:0.006,fdp:0.004,
  frm:0.002,dp:0.01,tha:0.01,bsr:0.02,stl:0.006,hld:0.004};
{ const m=+((typeof process!=="undefined"&&process.env&&process.env.BS44_K)||1); if(m!==1)Object.keys(BS44).forEach(k=>BS44[k]*=m) }   // a test's scale (0: the families alone)
const BS26_V={}; ["platL","platR","tto","p0","fat","sp0","pPA","rp0","rq","xPt","pace","paceK","rest","restC","platMin"].forEach(k=>{ BS26_V[k]=BS26[k]; Object.defineProperty(BS26,k,{get(){ return BS26_PAGE&&typeof ENGINE_V!=="undefined"&&ENGINE_V<27?0:k==="tto"&&typeof ENGINE_V!=="undefined"&&ENGINE_V>=43?BS43_TTO:BS26_V[k] },enumerable:true}) });
const BS26_ROLE={cl:"closer",su:"set-up",su2:"set-up",lefty:"lefty specialist",mid:"middle relief",lr:"long relief",mop:"long relief",pos:"a position player"};
/* the hands, from the name (a hash, the same all career) */
// (kept by name: a replayed game asks them every plate appearance)
const BS_HANDK={b:new Map(),t:new Map()};
function bsBats(nm){ if(!nm)return "R"; let x=BS_HANDK.b.get(nm); if(x===undefined){ const h=strHash("bats|"+nm)%100; x=h<33?"L":h<44?"S":"R"; BS_HANDK.b.set(nm,x) } return x }
function bsThrows(nm){ if(!nm)return "R"; let x=BS_HANDK.t.get(nm); if(x===undefined){ x=strHash("throws|"+nm)%100<28?"L":"R"; BS_HANDK.t.set(nm,x) } return x }
const BS_HAND={L:"left",R:"right",S:"both sides"};
function bsBatsWords(b){ return b==="L"?"bats left":b==="S"?"a switch-hitter":"bats right" }
/* the batter's platoon term against a pitcher's hand (positive helps him); a switch-hitter always has the platoon side */
function bsPlat(b,t){ if(b==="S")return 0; const pL=BS26.pL;
  if(b==="L")return t==="R"?BS26.platL*pL:-BS26.platL*(1-pL);
  return t==="L"?BS26.platR*(1-pL):-BS26.platR*pL }
/* the six arms beyond the roster's three: a second set-up man, the lefty specialist, three middle relievers (one of them
   the arm a club shuttles up and down from its farm team) and the mop-up man. Their names and ratings come from the club and the years (a hash: an arm stays three seasons or so), the
   ratings about the league's usual reliever (BS6_RP), so they add nothing to any club on average */
const BS26_CORPS=[["su2","R",3],["lefty","L",1],["mid","R",0],["mid","L",0],["mop","R",-5],["mid","R",-3]];
function bsCorps(t,year,taken){ const out=[], seen=new Set(taken||[]);
  BS26_CORPS.forEach(([role,th,off],k)=>{ const r=mulberry32(strHash("corps|"+t+"|"+k+"|"+Math.floor((year+k)/3))>>>0); let n=null;
    for(let j=0;j<8&&(!n||seen.has(n));j++){ const f=PNAMES_F[Math.floor(r()*PNAMES_F.length)], l=PNAMES_L[Math.floor(r()*PNAMES_L.length)]; n=f+" "+(typeof wideLast==="function"?wideLast(f,l,PNAMES_L):l) }
    seen.add(n); out.push({n:n, r:Math.round(BS6_RP+off+(r()+r()+r()-1.5)*4), th:th, role:role}) });
  return out }
/* the season's pitching log, for rest between days: {team: {name: [[day, pitches], ...]}} (kept on the season, not saved:
   a load replays the season and keeps it again) */
function bsUse(sea){ if(!sea)return null; if(!sea._bsUse||sea._bsUse.y!==sea.year)Object.defineProperty(sea,"_bsUse",{value:{y:sea.year,t:{}},writable:true,configurable:true,enumerable:false}); return sea._bsUse }
function bsNoteUse(sea,t,B,step){ const U=bsUse(sea); if(!U||!B||!B.pit)return; const T=U.t[t]=U.t[t]||{}, D=U.d=U.d||{}, k=t+"|"+step;
  if(D[k])return; D[k]=1;   // once a game, however often the season credits it
  const S=(U.s=U.s||{})[t]=U.s[t]||{}, dec=B.dec||{};
  Object.keys(B.pit).forEach(nm=>{ const p=B.pit[nm]; if(!p||nm==="bullpen"||nm==="closer")return;
    if(p.np>0){ const L=T[nm]=T[nm]||[]; L.push([step,p.np]); if(L.length>3)L.shift() }
    if(nm===B.sp)return;   // the season's relief lines (the bullpen card): every reliever, on the roster or not
    const s=S[nm]=S[nm]||{g:0,outs:0,er:0,k:0,bb:0,np:0,w:0,l:0,sv:0,hld:0,bs:0};
    s.g++; s.outs+=p.outs||0; s.er+=p.er||0; s.k+=p.k||0; s.bb+=p.bb||0; s.np+=p.np||0;
    if(dec.w===nm)s.w++; if(dec.l===nm)s.l++; if(dec.sv===nm)s.sv++; if((dec.hld||[]).indexOf(nm)>=0)s.hld++; if((dec.bs||[]).indexOf(nm)>=0)s.bs++ }) }
/* a team's relievers this season, by name: {g, outs, er, k, bb, np, w, l, sv, hld, bs} */
function bsRelief(t){ const U=typeof SEA!=="undefined"&&SEA?bsUse(SEA):null; return U&&U.s&&U.s[t]||{} }
function bsRestOf(sea,t,nm,step){ const U=bsUse(sea), L=U&&U.t[t]&&U.t[t][nm]; let py=0,p2=0; (L||[]).forEach(([d,n])=>{ if(d===step-1)py+=n; else if(d===step-2)p2+=n }); return [py,p2] }
/* the bullpen today: [name, rating, throws left (1/0), role, pitches yesterday, pitches the day before] */
function bsPen26(t,step){ try{ if(typeof SEA==="undefined"||!SEA||!SEA.roster||!SEA.roster[t])return null; const R=SEA.roster[t], H=hurtSet(t), out=[];
    const cl=BS_CL, su=BK(BS_CL), lr=BK(BS_SP[2]), add=(p,role)=>{ if(p)out.push({n:p.n,r:p.r,th:bsThrows(p.n),role:role}) };
    const clOk=R[cl]&&!H.has(cl), suOk=R[su]&&!H.has(su);
    if(clOk){ add(R[cl],"cl"); if(suOk)add(R[su],"su") } else if(suOk)add(R[su],"cl");   // a hurt closer's set-up man closes
    /* 60.999: while he starts for a hurt man he is not in the bullpen on the day or the two before it (after it his pitches keep him out) */
    const turn=ENGINE_V>=60.999&&R[lr]&&[0,1,2].some(d=>{ const q=spCtx(t,step+d); return q&&q.n===R[lr].n });
    if(R[lr]&&!H.has(lr)&&!turn)add(R[lr],"lr");
    const PEN=bsPenOf(t);   // engine 31 (round 118): the club's own six (11_deep); before, the invented arms
    if(PEN)PEN.forEach(p=>{ if(p)out.push({n:p.n,r:p.r,th:bsThrows(p.n),role:p.role}) });
    else bsCorps(t,SEA.year,R.filter(Boolean).map(p=>p.n)).forEach(c=>out.push(c));
    // (and on a busy pace: more than half his club's games so far, where MLB's busiest relievers pitch about 80 of 162)
    const U=bsUse(SEA), Sg=U&&U.s&&U.s[t]||{}, gp=((SEA.rec&&SEA.rec[t])||[0,0]).slice(0,2).reduce((a,b)=>a+(b||0),0);
    return out.map(c=>{ const [py,p2]=bsRestOf(SEA,t,c.n,step), g=Sg[c.n]?Sg[c.n].g:0; return [c.n,c.r,c.th==="L"?1:0,c.role,py,p2,g>=12&&g>BS26.pace*gp?1:0] }) }catch(e){ return null } }
/* the bench today: the four best healthy backups not in the lineup (the backup catcher stays put) */
function bsBench26(t,lu){ try{ const R=SEA.roster[t], H=hurtSet(t), inLu=new Set(lu||[]), B=[], C=BS_HIT[0];
    BS_HIT.forEach(i=>[i,BK(i)].forEach(j=>{ const p=R[j]; if(!p||H.has(j)||inLu.has(p.n))return; if(i===C&&!(j===C&&!inLu.has(R[BK(C)]&&R[BK(C)].n)))return; B.push(p) }));
    return B.sort((a,b)=>b.r-a.r).slice(0,4).map(p=>p.n) }catch(e){ return [] } }
/* engine 26: the lineup card. The nine by position as before, with two of a manager's daily choices:
   - a day off: a regular sits about one day in fourteen, a catcher about one in six (MLB regulars start about 150 of
     162 games, catchers 120-130). Resting buys almost nothing at the plate (a hitter playing five days in seven
     against seven loses about 3 points of OBP: baseballprospectus.com/news/article/21090), so it's a schedule, not a
     tonic: by a hash of the day, no draws.
   - the platoon: a backup who bats from the other side starts against a starter of the hand the regular hits worst,
     when he's the better bat against him by BS26.platMin points (the same worth the pinch hitter is weighed by).
   The order is by ability against today's starter (engine 5's order: the third best leads off, the best bats second;
   the best orders gain about a win a season over a typical one, blogs.fangraphs.com/how-significant-is-batting-order,
   so the order is the book's and isn't asked). Returns {lu, c: the catcher, why: [[name in, name out, reason]]}. */
function bsLineup26(t,step,opp){ try{ const R=SEA.roster[t], H=hurtSet(t), y=SEA.year, sp=opp?spCtx(opp,step):null, th=sp?bsThrows(sp.n):"R", why=[];
    const v=p=>p.r+bsPlat(bsBats(p.n),th)/BS26.xPt;
    const P=BS_HIT.map((i,k)=>{ const reg=R[i], bk=R[BK(i)], regOk=reg&&!H.has(i), bkOk=bk&&!H.has(BK(i));
      if(!regOk)return bkOk?bk:reg||null;
      if(bkOk){ const rest=strHash("rest|"+t+"|"+i+"|"+y+"|"+step)%100<(i===BS_HIT[0]?BS26.restC:k===8?0:BS26.rest);
        if(rest){ why.push([bk.n,reg.n,"rest"]); return bk }
        if(i!==BS_HIT[0]&&bsBats(bk.n)!==bsBats(reg.n)&&v(bk)-v(reg)>=BS26.platMin){ why.push([bk.n,reg.n,"platoon"]); return bk } }
      return reg });
    const c=P[0]?P[0].n:null, rk=P.map((p,k)=>({p:p,k:k,v:p?v(p):0})).sort((a,b)=>(b.v-a.v)||(a.k-b.k));
    return {lu:BS_ORDER5.map(j=>rk[j]&&rk[j].p?rk[j].p.n:null), c:c, why:why, th:th} }catch(e){ return null } }
/* the relievers in order for a moment (sit: save, tie, eighth, high, early, blowout, other; lefties: the next three
   batters are mostly left-handed), the rested first */
const BS26_ORDER={save:["cl","su","su2","mid","lefty","lr","mop"], tie:["cl","su","su2","mid","lefty","lr","mop"], eighth:["su","su2","mid","lefty","cl","lr","mop"],
  high:["su2","su","mid","lefty","lr","mop","cl"], early:["lr","mop","mid","lefty","su2","su","cl"], blow:["mop","lr","mid","lefty","su2","su","cl"], other:["mid","lefty","mop","lr","su2","su","cl"]};
function bsPenFat(c){ return (c.py>0&&c.p2>0?BS26.b3:c.py>0?BS26.b2b:0)+(c.py>=BS26.heavy?BS26.heavyPen:0) }
function bsPenOk(c){ return !(c.py>0&&c.p2>0)&&c.py<BS26.heavy }
function bsPenRank(pen,used,sit,lefties){ const ord=BS26_ORDER[sit]||BS26_ORDER.other, o=lefties&&sit!=="save"&&sit!=="tie"?["lefty"].concat(ord.filter(r=>r!=="lefty")):ord;
  // in the low-leverage innings a man who pitched yesterday waits behind the next role (a long season: MLB's busiest
  // relievers make 75-80 appearances)
  const lo=sit==="early"||sit==="blow"||sit==="other", K=[], N=[];
  for(const c of pen){ if(used[c.n])continue; const x={c:c,k:o.indexOf(c.role)*100-c.r+(lo&&c.py>0?150:0)+(c.hv&&sit!=="save"&&sit!=="tie"?BS26.paceK:0)}; if(bsPenOk(c))K.push(x); else { x.f=bsPenFat(c); N.push(x) } }
  K.sort((a,b)=>a.k-b.k); N.sort((a,b)=>a.f-b.f||a.k-b.k);
  return K.concat(N).map(x=>x.c) }
function bsPenWords(c){ return `${BS26_ROLE[c.role]||"relief"}, ${c.th==="L"?"left":"right"}-handed${c.py>0&&c.p2>0?", third day running":c.py>=BS26.heavy?`, ${c.py} pitches yesterday`:c.py>0?", pitched yesterday":""}` }

function makeLiveGame(rng, eloH, eloA, planH, planA, humans, playoff, ctx){
  ctx=ctx||{}; const fav=ctx.fav||{};
  // engine 10: a player's attributes from the game's context (by side and name), and his rating
  const AT=bsV10()&&ctx.at?ctx.at:null, atMemo={home:{},away:{}};
  const atOf=(side,nm)=>{ if(!AT||!AT[side]||!nm)return null; const M=atMemo[side]; if(M[nm]!==undefined)return M[nm]; const v=AT[side][nm];
    if(!v)return (M[nm]=null); if(!Array.isArray(v))return (M[nm]=v); const o={}; attrKeys(v[0]).forEach((k,j)=>o[k]=v[j+1]); return (M[nm]=o) };
  const rOf=(side,nm)=>ctx.rate&&ctx.rate[side]&&nm?ctx.rate[side][nm]:null;
  const spTire=sd=>{ const n=ctx.sp&&ctx.sp[sd]&&ctx.sp[sd].n, a=atOf(sd,n), r=rOf(sd,n); return a&&a.sta!=null&&r!=null?Math.exp(-BS10.sta*(a.sta-r)-bsHalfVar(BS10.sta)):1 };   // engine 10: how fast he tires
  if(typeof humans!=="object"||humans===null)humans={home:!!humans, away:!humans};
  // engine 25 (review round): the gap counts LEAGUE.tuning.gap25 of itself (core gapScale25): clubs were spread wider than
  // MLB's (wins sd 14.6-15.2, the best record 111 on average; MLB ~13 and ~104) and favourites won 59% where 57% was shown
  const gap=(eloH-eloA)*(typeof GAP_SCALE!=="undefined"?GAP_SCALE:1)*gapScale25();
  // engine 26: the clubs' strength gap counts for g of itself on the day (BS26R), the home edge in it whole
  const gapSc=(typeof GAP_SCALE!=="undefined"?GAP_SCALE:1)*gapScale25(), hfaE=(LEAGUE.tuning&&LEAGUE.tuning.hfa||0)*gapSc,
    gap26=bsV26()?(gap-hfaE)*BS26R.g+hfaE:gap;
  const other=s=>s==="home"?"away":"home";
  const SPc=(ctx.sp)||{};
  const side0=sd=>({app:null, ans:null, prepd:false, sp:{n:(SPc[sd]&&SPc[sd].n)||null, q:(SPc[sd]&&SPc[sd].q)||0, form:rng.gauss(0,bsV26()?BS26R.form:BS.form), bf:0, ra:0,
      stam:BS.stamina[0]+rng.int(BS.stamina[1]-BS.stamina[0]+1)-(bsV6()?BS6.stamCut:0), tm:spTire(sd)}, pen:false, closer:false, bat:0,
    tell:{pull:0,bip:0,pit:0,pa:0,k:0,wh:0,n:0}});
  const st={h:0,a:0,drives:[],seg:0,humans:humans,lines:{h:blankTeamLine(),a:blankTeamLine()},
    mode:{home:planH,away:planA}, late:{}, asked:{}, queue:[], ask:null, ot:0, done:false, playoff:!!playoff, S:{home:side0("home"),away:side0("away")}};
  st.gap=gap;
  const pickApp=side=>{ if(fav[side]&&rng.r()<0.6)return fav[side]; return APPROACH_KEYS[rng.int(3)] };
  st.S.home.app=pickApp("home"); st.S.away.app=pickApp("away");
  // engine 26: the named bullpen, its rest, and the starter's pitch count (no draws: everything below is read off the game)
  if(bsV26()&&ctx.pen26)["home","away"].forEach(sd=>{ const X=st.S[sd], L=ctx.pen26[sd]; if(!L)return;
    X.v26=true; X.pen26=L.map(a=>({n:a[0],r:a[1],th:a[2]?"L":"R",role:a[3],py:a[4]||0,p2:a[5]||0,hv:a[6]||0})); X.used={}; X.cur=null; X.bfAll=0; X.holdTo=0; X.want=false;
    X.th={}; X.pen26.forEach(c=>{ X.th[c.n]=c.th }); if(X.sp.n)X.th[X.sp.n]=bsThrows(X.sp.n);
    X.sp.np=0; X.sp.stamP=Math.round(X.sp.stam*BS26.pPA);
    if(bsV44()){ const q=(atOf(sd,X.sp.n)||{}).d||{}; X.sp.stamP=Math.round(X.sp.stam*BS26.pPA*Math.exp(BS44.eff*(q.eff||0))); X.sp.mx=Math.exp(-BS44.mix*(q.mix||0)) } });   // engine 44: Efficiency, Pitch mix
  // who comes in late, and the intentional walk, are asked only where a choice gains on your assistant (core 94's gate,
  // as the starter's pull is); the bullpen you call for yourself (penu) is always asked
  if(bsV26()&&typeof SPREAD_KINDS!=="undefined"){ SPREAD_KINDS.pen=1; SPREAD_KINDS.ibb=1 }
  const MO9=!!(ctx&&ctx.mom)&&bpOn();   /* The Moment is shorter, and asks from the seventh */
  st.k26=0;   // the at-bat's place in the inning's log (the full match's index: its pitches are drawn from it)
  const lead=side=>side==="home"?st.h-st.a:st.a-st.h;
  const queueCall=(side,dp)=>{ const key=dp.k+(dp.h||"")+side; if(!humans[side]||st.asked[key])return false; st.sit=H?{bat:H.bat,outs:H.outs,b:H.b.map(x=>x?1:0)}:null; /* the men on and the outs when it was asked, for the win chance (core 94) */
    st.asked[key]=true; st.queue.push({side:side,dp:dp}); if(dp.k!=="prep"&&dp.k!=="read"&&inn()>=8)(st.lateGot=st.lateGot||{})[side]=true; return true };
  const readIt=(side,p)=>{ if(rng.r()<p){ st.S[side].ans=APPROACH[st.S[other(side)].app].counter; st.S[side].prepd=false } };
  // the pitcher's edge for the side in the field: starter (form, fatigue, his place in the rotation) or the bullpen
  // engine 6: who's pitching out of the bullpen, by name (the long man early, the set-up man late), and his edge
  const relOuts=(fs,nm)=>{ const B=st.box&&st.box[fs]; return B&&B.pit[nm]?B.pit[nm].outs:0 };
  const relief=fs=>{ const X=st.S[fs], R=ctx&&ctx.pen&&ctx.pen[fs]; if(!R)return {n:"bullpen",q:0};
    if(R.setup&&(X.setupClose||(inn()>=8&&relOuts(fs,R.setup.n)<3)))return (X.rel=R.setup.n,R.setup);
    if(R.long&&relOuts(fs,R.long.n)<6&&(X.rel===R.long.n||(!X.rel&&inn()<=6)))return (X.rel=R.long.n,R.long);
    X.rel="bullpen"; return {n:"bullpen",q:0} };
  let pNow=null;   // engine 10: who is pitching this plate appearance (set by pitEdge)
  // engine 26: a reliever by his own rating and rest, and how many pitches he has thrown today; the starter by times
  // through the order and his pitch count
  const lobV=bsLobV(ctx);
  const pitEdge26=X=>{ const C=X.cur; if(C){ pNow=C.n; const long=C.role==="lr"||C.role==="mop";
      return BS26.rp0+(C.r-BS6_RP)*BS26.rq-C.fat-(lobV?C.role==="pos"?0:Math.min(BSL9.cap,Math.max(0,C.np-(long?55:30))):Math.max(0,C.np-(long?55:30)))*BS26.fat }
    const P=X.sp; pNow=P.n; return P.q+P.form+BS26.sp0-BS26.tto*Math.min(3,Math.floor(P.bf/9))*(P.mx||1)-Math.max(0,P.np-BS26.p0)*BS26.fat*(P.tm||1) };
  const pitEdge=fs=>{ const X=st.S[fs]; pNow=null; if(X.v26)return pitEdge26(X); if(X.closer)return BS.closer; if(X.pen){ const R=bsV6()?relief(fs):null; if(R&&R.n!=="bullpen")pNow=R.n; return bsPen()+(R?R.q:0) }
    pNow=X.sp.n;
    const P=X.sp; return P.q+P.form-Math.max(0,P.bf-18)*bsTired()*(P.tm||1) };
  // the plan's effect on their bats: right read, wrong read
  const readEdge=(bat,fs)=>{ const A=st.S[bat].app, X=st.S[fs]; if(st.tn&&st.tn[bat])return tnWorth(st,bat,A);   /* 60.98: they have changed how they pitch you (core 58_turn.js) */ if(!X.ans)return 0; return ANSWERS[X.ans].beats===A?BS.read.right:(APPROACH[A].counter===X.ans?0:BS.read.wrong) };
  const modeMul=sd=>{ const m=st.mode[sd]; return m==="aggressive"?{hr:1.25,k:1.12,s1:0.94,bb:1}:m==="safe"?{hr:0.82,k:0.88,s1:1.06,bb:1.04}:{hr:1,k:1,s1:1,bb:1} };
  /* round 151: the plate axis multiplies the plan's own factors, so a coach's standing approach and the week's plan
     stack instead of one replacing the other. With no axis set every factor is 1 and this is the plan alone. */
  const bsTacM=(M,sd,c)=>{ try{ if(typeof bsTacPlate!=="function"||!c||!c.tm)return M;
    const T=bsTacPlate(sd==="home"?c.tm[0]:c.tm[1]);
    return {hr:M.hr, k:M.k*T.k, s1:M.s1*T.s1, bb:M.bb*T.bb} }catch(e){ return M } };
  /* one plate appearance: the batting side (bat), the side in the field (fs) */
  const bsTacG=(sd)=>{ try{ return (typeof bsTacGo==="function"&&ctx&&ctx.tm)?bsTacGo(sd==="home"?ctx.tm[0]:ctx.tm[1]):1 }catch(e){ return 1 } };
  let paNm=null;   // engine 26: the batter, for the platoon
  const thOf=(fs,n)=>{ const X=st.S[fs]; return X.th&&X.th[n]||bsThrows(n) };
  function pa(bat,fs,extra,hx,raw){
    const e=(bat==="home"?gap26:-gap26)*BS.edge, pe=pitEdge(fs), re=readEdge(bat,fs), M0=modeMul(bat), M=bsTacM(M0,bat,ctx);
    const x=e-pe+re+(extra||0)+(st.S[fs].v26?bsPlat(bsBats(paNm),thOf(fs,pNow)):0)+(bsV5()?BS5.x:0)+(bsV6()?BS6.x:0)+(bsV26()?BS26R.x:0)+(AT&&bsV44()?lean44x(bat,fs):0), up=Math.exp(x*2.2), dn=Math.exp(-x*1.6);
    const p={k:BS.k*dn*M.k, bb:(bsV26()?BS26R.bb:BS.bb)*up*M.bb, hbp:BS.hbp, s1:BS.s1*up*M.s1, s2:BS.s2*up, s3:BS.s3, hr:BS.hr*up*M.hr};
    // engine 17 (round 94): the plan your lineup suits, through its own outcomes (one-sided: twice the gap's log-odds a point)
    if(planAmpV()){ p.s1*=BS17.g; p.s2*=BS17.g; p.s3*=BS17.g; p.hr*=BS17.g; p.bb*=BS17.g }
    if(st.S[fs].posp&&pNow===st.S[fs].posp){ p.k*=0.4; p.hr*=1.15 }   /* nobody swings through a lob */
    bsWxP(p);   /* round 153: the weather, on how far the ball carries */
    if(bsParkOn(ctx))bsParkP(p,ctx.team.home,paNm,thOf(fs,pNow));   /* 60.994: the park it is played in (71_parks.js) */
    if(ENGINE_V>=59.5){ p.s1*=BSL.hit; p.s2*=BSL.hit }   /* the runs that come home on wild pitches are paid for here */
    if(ctx.lz&&planAmpV()){ const pl=st.mode[bat], E=ctx.spz&&humans[bat]&&planVsV()?planVsTot(bsFitZ(ctx.lz[bat],pl),-bsVsZ(ctx.spz[fs],pl),BS17.cap):bsFitZ(ctx.lz[bat],pl), xe=2*E*BS.edge,   /* engine 23: a person's plan against the day's starter */ w=BS17.w, Ef=ctx.spz&&humans[fs]&&planVsV()?planVsTot(bsFitZ(ctx.lz[fs],st.mode[fs]),-bsVsZ(ctx.spz[bat],st.mode[fs]),BS17.cap):bsFitZ(ctx.lz[fs],st.mode[fs]),
        xg=(1-w)*BS17.u*((1-BS17.d)*xe-BS17.d*2*Ef*BS.edge);
      if(xg){ p.s1*=Math.exp(xg*2.2); p.s2*=Math.exp(xg*2.2); p.hr*=Math.exp(xg*2.2); p.bb*=Math.exp(xg*2.2); p.k*=Math.exp(-xg*1.6) }
      if(E&&w&&pl==="aggressive")p.hr*=Math.exp(w*BS17.ga*2.2*xe); else if(E&&w&&pl==="safe"){ p.s1*=Math.exp(w*BS17.gs*2.2*xe); p.bb*=Math.exp(w*BS17.gs*2.2*xe); p.k*=Math.exp(-w*BS17.gs*1.6*xe) } }
    // engine 5: the hitter's own edge (hx) shows most in his power and his eye, least in his singles (a star's .385 was all singles)
    if(hx&&typeof hx==="object"){ const H5=BS5_HX, h=BS5.hit, q=BS10.s2pow;   // engine 10: by attribute, each term recentred for its spread
      p.hr*=Math.exp(hx.pow*H5.hr-bsHalfVar(H5.hr*h)); p.s2*=Math.exp((q*hx.pow+(1-q)*hx.con)*H5.s2-bsHalfVar(H5.s2*h)*(q*q+(1-q)*(1-q)));
      p.s1*=Math.exp(hx.con*H5.s1-bsHalfVar(H5.s1*h)); p.bb*=Math.exp(hx.eye*H5.bb-bsHalfVar(H5.bb*h)); p.k*=Math.exp(-(hx.con+hx.eye)*0.5*H5.k-bsHalfVar(H5.k*h)*0.5) }
    else if(hx){ p.hr*=Math.exp(hx*BS5_HX.hr); p.bb*=Math.exp(hx*BS5_HX.bb); p.s2*=Math.exp(hx*BS5_HX.s2); p.s1*=Math.exp(hx*BS5_HX.s1); p.k*=Math.exp(-hx*BS5_HX.k) }
    if(AT){ const a=atOf(fs,pNow), r=rOf(fs,pNow);   // the pitcher's shape: against his own rating
      if(a&&r!=null&&a.stf!=null){ const sx=(a.stf-r)*BS10.stf, cx=(a.ctl-r)*BS10.ctl, vs=bsHalfVar(BS10.stf), vc=bsHalfVar(BS10.ctl);
        p.k*=Math.exp(sx-vs); p.s1*=Math.exp(-0.5*sx-0.25*vs); p.s2*=Math.exp(-0.6*sx-0.36*vs); p.bb*=Math.exp(-cx-vc); p.hr*=Math.exp(-0.6*sx-0.3*cx-0.36*vs-0.09*vc) }
      p.s1*=Math.exp(-BS10.fld*(fldDev[fs]||0));
      if(bsV44())lean44p(p,bat,fs); if(bsErrV())p.s1*=BSE.s1 }
    if(bpOn())st.p9=p;   /* 60.97: kept for a call that is overturned */ if(raw)return p;
    let u=rng.r(), o="out"; for(const k of ["k","bb","hbp","s1","s2","s3","hr"]){ if(u<p[k]){ o=k; break } u-=p[k] }
    return paSeen(bat,fs,o) }
  function paSeen(bat,fs,o){
    // the evidence their approach leaves (for your read): pitches seen, pulled balls in play, strikeouts
    const T=st.S[bat].tell, tl=BS_TELL[st.S[bat].app]; T.pa++; T.pit+=Math.max(1,Math.round(rng.gauss(tl[1],BS_TELL_SD.pit)));
    T.wh=(T.wh||0)+Math.max(0,Math.round(rng.gauss(tl[2],BS_TELL_SD.wh)));
    if(o==="k")T.k++; else if(o!=="bb"&&o!=="hbp"){ T.bip++; if(rng.r()<tl[0])T.pull++ }
    st.S[fs].sp.bf+=st.S[fs].pen||st.S[fs].closer?0:1;
    return o;
  }
  // the half-inning in progress
  let H=null;   // {bat, fs, outs, b:[r1,r2,r3], runs, ev}
  const startHalf=(bat)=>{ st.n9=null; if(st.box&&st.box[other(bat)])st.box[other(bat)].resp={};   // round 74: runners left on are gone
    H={bat:bat, fs:other(bat), outs:0, b:[0,0,0], bn:[null,null,null], runs:0, ev:H&&H.bat==="away"?H.ev:[], hits:0, n:0};
    if(st.seg>=SEGS&&!st.playoff){ H.b[1]=1; H.bn[1]=who(bat,(st.S[bat].bat+8)%9) }   // extra innings: a runner on second (the last man up)
  };
  let D=null;   // the inning's drive
  const inn=()=>st.seg+1;
  const score=(n,how)=>{ if(H.bat==="home")st.h+=n; else st.a+=n; H.runs+=n;
    if(st.S[H.fs].pen===false&&!st.S[H.fs].closer)st.S[H.fs].sp.ra+=n; else if(st.S[H.fs].cur)st.S[H.fs].cur.ra+=n };
  const walkoff=()=>H.bat==="home"&&st.seg>=SEGS-1&&st.h>st.a;
  const onDesc=()=>{ const b=H.b; const n=b.filter(Boolean).length; if(!n)return "Bases empty";
    if(n===3)return "Bases loaded"; return (b[0]&&b[1]?"Men on first and second":b[0]&&b[2]?"Men on first and third":b[1]&&b[2]?"Men on second and third":b[0]?"A man on first":b[1]?"A man on second":"A man on third")+(H.outs===2?", two out":H.outs===1?", one out":", nobody out") };
  // the computer's manager: the bullpen when the starter is spent or hit hard; the closer for a save
  const cpuPen=fs=>{ const X=st.S[fs], P=X.sp; if(X.pen)return; if(P.bf>=P.stam||P.ra>=5||(P.bf>=18&&P.ra>=4))X.pen=true };
  // engine 5: the closer is rested one night in four (by the day, no draw): a set-up man takes that save (one man had
  // every save chance, 57 a season; MLB's leaders 35-50)
  const clRest=fs=>bsV5()&&((((ctx&&ctx.seed)||0)>>>(fs==="home"?3:7))&3)===0;
  const cpuCloser=fs=>{ const X=st.S[fs], L=lead(fs); if(inn()>=9&&L>=1&&L<=3&&!X.closer){ if(!clRest(fs)){ X.closer=true; X.pen=true }
      else if(bsV6()&&ctx&&ctx.pen&&ctx.pen[fs]&&ctx.pen[fs].setup&&!X.setupClose){ X.setupClose=true; X.pen=true } } };   // (engine 6: the set-up man closes when the closer rests)
  // the bullpen call: three batters before he's spent from the 5th (within three runs), and in a close game from the 6th
  // six batters before (round 58: it came in 18% of live games; Muse's first was game 114, "the best call in the game")
  // (round 59: after "leave him in", not again until he's faced three more or given up a run: it asked in back-to-back
  // innings, Instinct)
  const pullDue=fs=>{ const X=st.S[fs], P=X.sp; if(X.pen||inn()<5||inn()>8)return false; const L=Math.abs(lead(fs));
    if(P.stayBf!==undefined&&P.bf<P.stayBf+3&&P.ra===P.stayRa)return false;
    return (L<=3&&P.bf>=Math.max(18,P.stam-3))||(L<=2&&inn()>=6&&P.bf>=Math.max(15,P.stam-6)) };
  // round 56: every event names its man, from the day's lineup, and a pinch hitter stays in the slot for the rest of the
  // game (the log named a slot's starter or his backup at random, play by play: "three Devontes", Muse)
  const LU=side=>(ctx&&ctx.lineup&&ctx.lineup[side])||[], sub=st.sub={home:{},away:{}}, onFirst={home:null,away:null};
  const who=(side,slot)=>sub[side][slot]||LU(side)[slot]||null;
  const rateOf=(side,nm)=>ctx&&ctx.rate&&ctx.rate[side]&&nm?ctx.rate[side][nm]:null;
  const catcherOf=side=>bsV5()&&ctx&&ctx.catcher&&ctx.catcher[side]?ctx.catcher[side]:who(side,0);   // (engine 5: the order isn't by position)
  // engine 5: each hitter against his lineup's average (the day's nine), by rating
  const luMean={}; ["home","away"].forEach(sd=>{ const R=LU(sd).map(n=>rateOf(sd,n)).filter(x=>x!=null); luMean[sd]=R.length?R.reduce((a,b)=>a+b,0)/R.length:null });
  /* 60.993: a star hurt in a big game (core 59_playhurt.js): a hitter, between innings. Once he is out he is out */
  const PX=st.ph=bsV5()&&ctx&&ctx.bench26&&typeof phDeal==="function"?phDeal(ctx,humans):null, pxE=[], pxSlot=()=>{ for(let i=0;i<9;i++)if(who(PX.side,i)===PX.n)return i; return -1 };
  const pxIn=()=>bench26(PX.side).filter(n=>rateOf(PX.side,n)!=null).sort((a,b)=>rateOf(PX.side,b)-rateOf(PX.side,a))[0]||null;
  const pxOff=()=>{ const i=pxSlot(), z=pxIn(); if(i<0||!z)return; sub[PX.side][i]=z; PX.bk=z; if(onFirst[PX.side]===PX.n)onFirst[PX.side]=null };
  const pxLame=(sd,nm)=>!!PX&&PX.st==="on"&&PX.side===sd&&PX.n===nm;
  const pxSeg=d=>{ if(!PX||!d)return d; const s=d.seg; d.ev=d.ev||[];
    if(!PX.st){ if(s+1===PX.at&&pxSlot()>=0&&pxIn()&&Math.abs(st.h-st.a)<=PH.baseball.reach){ PX.bk=pxIn(); d.ev.push(Object.assign({inn:s+1},phDown(PX,st.drives.length+1))) } else if(s+1>=PX.at)PX.at=-1 }
    else if(PX.st==="on"){ if(pxSlot()<0)PX.st="ok"; else if(s+1<SEGS&&pxIn()&&phAgain(PX,PX.left)){ pxOff(); d.ev.push(Object.assign({inn:s+1},phBreak(PX,st.drives.length+1))) } }
    return d };
  const pxDue=s=>{ if(!PX||PX.st!=="ask"||PX.asked)return false; const sd=PX.side; PX.left=SEGS-s;
    if(!humans[sd]){ PX.st=phRule(PX,lead(sd),2); if(PX.st==="off")pxOff(); pxE.push(Object.assign({inn:s+1},phEv(PX,PX.st==="on"?"stay":"off",{stay:1}))); return false }
    PX.asked=1; queueCall(sd,phCard(PX,{at:`He pulled up at the end of the inning. ${PX.bk} is ready to go in for him.`})); return st.queue.length>0 };
  const hitEdge=(bat,nm)=>{ const e=hitEdge0(bat,nm); if(!pxLame(bat,nm))return e; const z=PX.bk&&rateOf(bat,PX.bk), l=phLose(PX)*Math.max(6,(rateOf(bat,nm)||0)-(z||0))*BS5.hit; return typeof e==="object"?{pow:e.pow-l,con:e.con-l,eye:e.eye-l}:e-l };
  const hitEdge0=(bat,nm)=>{ const r=rateOf(bat,nm), m=luMean[bat]; if(r==null||m==null)return 0;
    const a=atOf(bat,nm); if(a&&a.pow!=null)return {pow:(a.pow-m)*BS5.hit, con:(a.con-m)*BS5.hit, eye:(a.eye-m)*BS5.hit};   // engine 10
    return (r-m)*BS5.hit };
  // engine 10: the nine's fielding, each man's against his own rating (the DH fields nothing)
  const fldDev={}; ["home","away"].forEach(sd=>{ const L=LU(sd).map(n=>{ const a=atOf(sd,n), r=rateOf(sd,n); return a&&a.fld!=null&&r!=null?a.fld-r:null }).filter(x=>x!=null);
    fldDev[sd]=L.length?L.reduce((x,y)=>x+y,0)/L.length:0 });
  // engine 44 (BS44): the infield's turning two and the nine's throwing arms, each man's lean on his own family's read
  const dpDev={}, thaDev={}; if(bsV44())["home","away"].forEach(sd=>{ const m=k=>{ const L=LU(sd).map(n=>{ const a=atOf(sd,n); return a&&a.d&&a.d[k]!=null?a.d[k]:null }).filter(x=>x!=null); return L.length?L.reduce((x,y)=>x+y,0)/L.length:0 };
    dpDev[sd]=m("dp"); thaDev[sd]=m("tha") });
  const dOf=(sd,n)=>{ const a=atOf(sd,n); return a&&a.d||{} };
  // the at-bat's edge: his split against the pitcher's hand, the changeup against the other side, clutch and composure late and close
  function lean44x(bat,fs){ const D=dOf(bat,paNm), Q=dOf(fs,pNow), b=bsBats(paNm), t=thOf(fs,pNow); let x=0;
    if(D.vsl!=null&&D.vsr!=null)x+=BS44.vs*(D.vsl-D.vsr)*(t==="L"?1-BS26.pL:-BS26.pL);
    if(Q.chg!=null&&(b==="S"||b!==t))x-=BS44.chg*Q.chg;
    if(H&&inn()>=7&&Math.abs(lead(bat))<=2&&(H.b[1]||H.b[2]))x+=BS44.clu*(D.clu||0)-BS44.cmp*(Q.cmp||0);
    return x }
  function lean44p(p,bat,fs){ const D=dOf(bat,paNm), Q=dOf(fs,pNow), C=dOf(fs,catcherOf(fs)), K=BS44, v=k=>D[k]||0, q=k=>Q[k]||0, fr=C.frm||0;
    // a strikeout more or less is a ball in play less or more, of the at-bat's own mix (hits too, not only outs)
    const fk=Math.exp(-K.avk*v("avk")-K.prc*v("prc")+K.vel*q("vel")+K.fbl*q("fbl")+K.brk*q("brk")+K.put*q("put")+K.spn*q("spn")+K.frm*fr), bip=1-p.k-p.bb-p.hbp, sc=bip>0?Math.max(0.5,1-p.k*(fk-1)/bip):1;
    p.k*=fk; p.s1*=sc; p.s2*=sc; p.s3*=sc; p.hr*=sc;
    p.s1*=Math.exp(K.ld*v("ld")+K.opp*v("opp")-K.fdp*q("fdp")-K.tha*(thaDev[fs]||0));
    p.s2*=Math.exp(K.gap*v("gap")+0.5*K.ld*v("ld")-K.dec*q("dec"));
    p.hr*=Math.exp(K.pul*v("pul")+K.bsp*v("bsp")-K.mov*q("mov")-0.5*K.spn*q("spn")-0.5*K.cmd*q("cmd")-K.gbr*q("gbr")-0.5*K.dec*q("dec"));
    p.bb*=Math.exp(K.dis*v("dis")-K.cmd*q("cmd")-K.frm*fr) }
  // the extra base (his Baserunning) and the double play (the infield's and the pitcher's)
  const adv44=(pr,bat,nm)=>AT&&bsV44()&&nm?Math.min(0.95,pr*Math.exp(BS44.bsr*(dOf(bat,nm).bsr||0)+(st.pr9&&st.pr9[nm]||0))):pr;   /* pr9: a pinch runner, for how much quicker he is (58_bench.js) */
  const dp44=fs=>AT&&bsV44()?BS.dp*Math.exp(BS44.dp*(dpDev[fs]||0)+BS44.gbr*(dOf(fs,pNow).gbr||0)):BS.dp;
  const pitN=fs=>{ const X=st.S[fs]; return X.cur?X.cur.n:X.sp.n };
  // the pinch hitter is worth it: he's the better hitter, and you're not ahead (the computer's rule, and your assistant's)
  // round 79 (engine 7): a man who has pinch-hit is in the game, so he can't pinch-hit again (Ian: asked twice in a game,
  // the same man both times)
  const benchFree=bat=>{ const ph=ctx&&ctx.bench&&ctx.bench[bat]; return !!ph&&!(ENGINE_V>=7&&Object.keys(sub[bat]).some(k=>sub[bat][k]===ph)) };
  const pinchWorth=(bat,slot)=>{ const ph=ctx&&ctx.bench&&ctx.bench[bat], b=rateOf(bat,who(bat,slot)), r=rateOf(bat,ph); return benchFree(bat)&&lead(bat)<=0&&(b==null||r==null||r>b) };
  /* ---- engine 26: the dugout (BS26). The computer's manager and your assistant follow the same rules; you are asked
     the ones that matter (callsDue) ---- */
  // the moment, for who comes in: a save (the ninth, up one to three), a tie late, the eighth with a lead, a close game
  // from the seventh, early, a blowout
  const sit26=fs=>{ const L=lead(fs), i=inn(); if(i>=9&&L>=1&&L<=3)return "save"; if(i>=9&&L===0)return fs==="home"||i>=10?"tie":"high";
    if(i===8&&L>=0&&L<=3)return "eighth"; if(Math.abs(L)>=5)return "blow"; if(i<=5)return "early"; if(i>=7&&Math.abs(L)<=2)return "high"; return "other" };
  // the next three batters: mostly left-handed (a switch-hitter doesn't count: he bats right against a lefty)
  const nextBats=bat=>{ const X=st.S[bat]; return [0,1,2].map(k=>bsBats(who(bat,(X.bat+k)%9))) };
  const lefties26=bat=>nextBats(bat).filter(b=>b==="L").length>=2;
  const penRank=fs=>bsPenRank(st.S[fs].pen26,st.S[fs].used,sit26(fs),lefties26(other(fs)));
  const halfStart=()=>H&&H.outs===0&&H.n===0;
  // who the computer would bring in now, or null to stay
  // (the ranking is read only when he'd make a change: it was a tenth of a replayed game)
  const penPlan26=fs=>{ const X=st.S[fs]; if(!X.v26||!H)return null; const L=lead(fs), i=inn(), hs=halfStart(); let c0;
    const top=()=>c0!==undefined?c0:(c0=penRank(fs)[0]||null);
    if(!X.cur){ const P=X.sp; let go=P.np>=P.stamP||P.ra>=5||(P.bf>=18&&P.ra>=4);
      if(!go&&hs&&i>=6&&P.np>=P.stamP-15)go=true;                       // he won't get through another inning
      if(!go&&hs&&i>=9&&L>=1&&L<=3)go=true;                             // the closer's inning
      if(!go&&i>=6&&P.bf>=18&&Math.abs(L)<=2&&(H.b[1]||H.b[2])&&P.np>=P.stamP-25)go=true;   // third time through, trouble, a close game
      return go?top():null }
    const C=X.cur, long=C.role==="lr"||C.role==="mop", sit=sit26(fs);
    if(C.bf<3&&!hs)return null;   // the three-batter rule: three batters, or the end of an inning
    if(C.bf<1&&eng44())return null;   // round 136 (engine 44): a man brought in faces a batter (Muse: the reliever you chose was announced, then taken out at the inning's start before a pitch: 64 of 439 chosen men never pitched)
    let go=false;
    if(hs){ if(C.outs>=(long?(sit==="blow"?9:6):3)||C.np>=(long?45:22))go=true;
      else if(sit==="save"&&C.role!=="cl"||sit==="eighth"&&!/^(su|su2|cl)$/.test(C.role)||long&&i>=7&&Math.abs(L)<=3)go=true }
    else if(C.np>=(long?65:35)||C.ra>=3)go=true;
    else if(C.role==="lefty"&&bsBats(who(other(fs),st.S[other(fs)].bat%9))!=="L")go=true;   // his lefties are done
    else if(C.th!=="L"&&i>=7&&Math.abs(L)<=2&&(H.b[1]||H.b[2])&&lefties26(other(fs))&&top()&&top().th==="L")go=true;   // the lefty for the lefties
    const c=go?top():null; if(!c||c.n===C.n)return null;
    if(!bsPenOk(c)&&C.np<40&&C.ra<3)return null;   // nobody rested: he stays
    return c };
  const bringIn=(fs,c)=>{ const X=st.S[fs]; if(!c||X.used[c.n])return false; const was=X.cur?X.cur.n:X.sp.n;
    X.cur={n:c.n,r:c.r,th:c.th,role:c.role,bf:0,np:0,outs:0,ra:0,fat:bsPenFat(c),py:c.py,p2:c.p2}; X.used[c.n]=true; X.pen=true;
    if(H)H.ev.push({k:"pc",side:fs,inn:inn(),nm:c.n,was:was,role:c.role,th:c.th,u:(st.seg*31+X.bfAll*7)%100});
    return true };
  const findPen=(fs,n)=>(st.S[fs].pen26||[]).find(c=>c.n===n&&!st.S[fs].used[n])||null;
  // your starter is tiring (asked before the computer would take him out), in pitches
  const pullDue26=fs=>{ const X=st.S[fs], P=X.sp; if(X.cur||inn()<5||inn()>8)return false; const L=Math.abs(lead(fs));
    if(P.stayBf!==undefined&&P.bf<P.stayBf+3&&P.ra===P.stayRa)return false;
    return (L<=3&&P.np>=Math.max(70,P.stamP-12))||(L<=2&&inn()>=6&&P.np>=Math.max(60,P.stamP-24)) };
  // the pinch hitter by the platoon: a hitter's worth against this pitcher, in rating points
  const vsVal=(bat,nm,fs)=>{ const r=rateOf(bat,nm); return r==null?null:r+bsPlat(bsBats(nm),thOf(fs,(st.S[fs].cur?st.S[fs].cur.n:st.S[fs].sp.n)))/BS26.xPt };
  const bench26=bat=>{ const B=(ctx.bench26&&ctx.bench26[bat])||[], used=new Set(Object.keys(sub[bat]).map(k=>sub[bat][k])); return B.filter(n=>!used.has(n)&&n!==st.S[bat].posp) };
  const phPick=(bat,slot)=>{ const fs=other(bat), cur=vsVal(bat,who(bat,slot),fs); let best=null;
    bench26(bat).forEach(n=>{ const v=vsVal(bat,n,fs); if(v!=null&&(!best||v>best.v))best={n:n,v:v} });
    return best&&cur!=null&&best.v-cur>=BS26.phMin&&lead(bat)<=0?best.n:null };
  // the intentional walk: first base open, a man in scoring position, late and close, and the next man a much weaker hitter
  const ibbGap=fs=>{ const bat=other(fs), X=st.S[bat], a=rateOf(bat,who(bat,X.bat%9)), b=rateOf(bat,who(bat,(X.bat+1)%9)); return a==null||b==null?0:a-b };
  const ibbOpen=fs=>H&&!H.b[0]&&(H.b[1]||H.b[2]);
  const ibbSpot=fs=>ibbOpen(fs)&&inn()>=8&&Math.abs(lead(fs))<=1;   // asked of you
  const ibbWorth=fs=>ibbOpen(fs)&&inn()>=7&&Math.abs(lead(fs))<=2&&ibbGap(fs)>=BS26.ibbGap;   // the computer's rule, and your assistant's
  const pinch26=(bat,slot)=>{ const fs=other(bat), up=who(bat,slot), B=bench26(bat).map(n=>({n:n,v:vsVal(bat,n,fs)})).sort((a,b)=>(b.v||0)-(a.v||0)).slice(0,3), pn=st.S[fs].cur?st.S[fs].cur.n:st.S[fs].sp.n;
    const dp=pinchCall26(inn(),lead(bat),up,B,onDesc(),pn,thOf(fs,pn)); dp.k26=1; dp.pick=phPick(bat,slot); dp.best=B[0]?B[0].n:null; dp.upV=vsVal(bat,up,fs); dp.upR=rateOf(bat,up);
    dp.vals=B.map(x=>[x.n,Math.round(x.v||0),rateOf(bat,x.n),bsBats(x.n)]); dp.upBats=bsBats(up); return dp };
  const stay26=X=>{ X.holdTo=X.bfAll+3; if(!X.cur){ const P=X.sp; P.stamP=Math.max(P.stamP,P.np+12); P.stayBf=P.bf; P.stayRa=P.ra } };
  /* 60.95: a game that is gone: down eight or more going out for the last time (the ninth at home, the eighth away), a man off the bench who has never pitched is sent out to save the arms, lobs it in and finishes the game. By the day, no draw. The majors: about one game in twenty */
  const posPit=fs=>{ if(!bsErrV()||humans[fs]||!halfStart()||lead(fs)>-8||inn()<8)return null; const X=st.S[fs]; if(X.posp||strHash("posp|"+(ctx.seed||0)+"|"+fs)%100>=(inn()>8||fs==="away"?70:20))return null; const n=bench26(fs).slice(-1)[0]; return n?{n,r:BS6_RP-22,th:bsThrows(n),role:"pos",py:0,p2:0}:null };
  const cpu26=fs=>{ const X=st.S[fs]; if(X.posp&&!(lobV&&(!X.cur||X.cur.n!==X.posp||X.cur.ra>=BSL9.ra)))return; if(X.v26&&H){ const m=posPit(fs); if(m&&bringIn(fs,m)){ X.posp=m.n; return } } if(humans[fs]&&X.holdTo>X.bfAll)return; const c=penPlan26(fs); if(c)bringIn(fs,c) };
  st.actsFor=function(side){ const X=st.S[side]; if(!X||!X.v26||!humans[side]||st.done)return [];
    const left=(X.pen26||[]).filter(c=>!X.used[c.n]).length, A=left?[{id:"pen",l:"Go to the bullpen",on:X.want?true:undefined,pend:"Called: when you next take the field"}]:[]; if(!bpOn())return A;
    if(visLeft(side)>0)A.push({id:"visit",l:"Go out to the mound",left:visLeft(side),on:X.wantV?true:undefined,pend:"Called: when you next take the field"});
    if(!(humans.home&&humans.away))[["","Off"],["pit","Your pitcher"],["hit","Your hitters"],["both","Both"]].forEach(([k,l])=>A.push({id:"pbp:"+(k||"off"),l,grp:"Call every pitch",on:(st.pbp||"")===k,pend:l+": from the next inning"}));
    return A };
  st.act=function(side,id){ const X=st.S[side]; if(!X||!X.v26||!humans[side]||st.done)return false; if(bpOn()&&id==="visit"){ X.wantV=true; return true } if(bpOn()&&id.indexOf("pbp:")===0){ st.pbp=id.slice(4)==="off"?"":id.slice(4); return true } if(id!=="pen")return false; X.want=true; return true };
  /* 60.97: the challenges and the visits each side has left */
  st.abs9={home:BP.chN,away:BP.chN}; st.vis={home:0,away:0};
  const absLeft=sd=>st.abs9[sd]||(st.seg>=SEGS&&st["absx"+sd]!==st.seg?(st["absx"+sd]=st.seg,st.abs9[sd]=1):0), visLeft=sd=>BP.visN-st.vis[sd];
  /* a visit is worth asking about: a close game, men on, runs in or more coming, and nobody has been out to him this inning */
  const visDue=fs=>{ const X=st.S[fs], n=H.b.filter(Boolean).length; if(X.posp||visLeft(fs)<1||st.asked["vis"+st.seg+fs]||H.outs>=3)return false; if(X.wantV)return true;
    return !st.visA&&!pullDue26(fs)&&!(X.cur&&penPlan26(fs))&&inn()>=(ctx&&ctx.mom?1:3)&&Math.abs(lead(fs))<=4&&(n>=2&&(H.runs>0||H.outs<2)&&H.n>=3||n>=1&&H.runs>=2) };
  /* 60.97 (57_pitches.js): who is calling the pitches of this at-bat, if anybody; and the visit to the mound that is still in his ears */
  const pbSide=(bat,fs)=>{ if(!bpOn()||!st.S[fs].v26||humans[bat]&&humans[fs])return null; const w=humans[fs]&&/pit|both/.test(st.pbp||"")?fs:humans[bat]&&/hit|both/.test(st.pbp||"")?bat:null; return w&&st.pbOff!==st.seg+bat?w:null };
  const visNow=fs=>{ const v=st.vis9; if(!v||v.fs!==fs||v.key!==st.seg+H.bat||v.pn!==pitN(fs)||v.n>=BP.visBat)return 0; v.n++; return v.x };
  /* the pitches of an at-bat that is thrown one at a time, until somebody has to be asked: null then, else what came of it */
  const throwOn=(R,bat,fs)=>{ const p=R.p, K=ctx&&ctx.mom?BP.kMom:BP.k; for(let g=0;g<40;g++){
      if(R.w&&!R.auto){ if(R.v===undefined){ R.deal=bpDeal(ctx&&ctx.seed,[st.seg,bat,H.n,R.sq.length,st.h,st.a].join(),R,R.att);
          const lw=lead(R.w); st.queue.push({side:R.w,dp:bpCard(R,{att:R.att,inn:inn(),pn:pitN(fs),on:onDesc(),bats:bsBats(R.nm),outs:H.outs,on3:H.b.slice(),lead:lw})}); return null } }
      const v=R.v, D=R.deal; R.v=undefined; const pt=v?(R.att?D.t:v):bpPick(bpMix(R.b,R.s,"",R.pt),rng.r()), lk=v?(R.att?v:D.t):null, m=v?bpM(pt,lk,K):null, c=bpThrow(R.rt,R.b,R.s,m,rng.r()); R.pt.push(pt);
      if(c==="B"){ if(rng.r()<R.rt.h){ R.sq.push("HBP"); return "hbp" } if(++R.b===4){ R.sq.push("B4"); return "bb" } R.sq.push("B"); continue }
      if(c==="F"){ R.sq.push("F"); if(R.s<2)R.s++; continue }
      if(c==="S"){ const look=lk==="take"||rng.r()<(R.s===2?0.24:0.55)&&lk!=="prot"; if(++R.s===3){ R.sq.push(look?"KC":"KS"); return "k" } R.sq.push(look?"C":"W"); continue }
      R.sq.push("X"); return bpContact(p,m?m[4]:0,rng.r()) }
    R.sq.push("X"); return "out" };
  const doAB=()=>{
    const bat=H.bat, fs=H.fs, X=st.S[bat], R9=st.hold; st.hold=null;
    const slot=R9?R9.slot:X.bat%9; if(!R9)X.bat++;
    let extra=st.n9?bs9Edge(st.n9):0; if(bpOn()&&!R9)extra+=visNow(fs); if(st.late[bat+"pinch"]){ st.late[bat+"pinch"]=false; const was=who(bat,slot), ph=ctx&&ctx.bench&&ctx.bench[bat];
      extra=bsV5()?extra:bsPinchEdge(rateOf(bat,was),rateOf(bat,ph));   // (engine 5: his own rating, below)
      if(ph)sub[bat][slot]=ph; H.ev.push({k:"ph",side:bat,u:rng.int(100),inn:inn(),slot:slot,nm:ph||null,was:was}) }
    if(st.late[bat+"ph"]){ const ph=st.late[bat+"ph"], was=who(bat,slot); st.late[bat+"ph"]=null;   // engine 26: the man you chose
      sub[bat][slot]=ph; H.ev.push({k:"ph",side:bat,u:rng.int(100),inn:inn(),slot:slot,nm:ph,was:was}) }
    const ibb=!!st.late[fs+"ibb"]; if(ibb)st.late[fs+"ibb"]=false;   // engine 26: the intentional walk (no pitches, no dice)
    const nm=who(bat,slot), pre=H.bn.slice(), preB=H.b.slice(), ev0=R9?R9.ev0:H.ev.length, out0=H.outs;
    const run0=bat==="home"?st.h:st.a;   // round 74: the box score, counted
    paNm=nm; if(ibb){ if(!st.S[fs].pen)st.S[fs].sp.bf++; H.ev.push({k:"ibb",side:fs,u:(slot*29+st.seg*13)%100,inn:inn(),slot:slot,nm:nm}) }
    const pbW=R9?R9.w:ibb?null:pbSide(bat,fs);
    if(pbW&&!R9){ const p=pa(bat,fs,extra,hitEdge(bat,nm),1), att=pbW===bat; st.hold={kind:"pit",w:pbW,att,p,rt:bpSolve(p),b:0,s:0,sq:[],pt:[],slot,nm,ev0,zz:strHash("bs|"+st.seg+"|"+st.k26+"|"+(nm||"")),hab:bpHabit(ctx&&ctx.seed,att?pitN(fs):nm,att)}; st.n9=null; return doAB() }
    let sq9=null, ab9=R9&&R9.ab||null; if(R9&&!R9.o){ const o1=throwOn(R9,bat,fs); if(o1==null){ st.hold=R9; return } R9.o=R9.seen?o1:paSeen(bat,fs,o1); R9.seen=1 }
    let o=R9?R9.o:ibb?"bb":bsV5()?pa(bat,fs,extra,hitEdge(bat,nm)):pa(bat,fs,extra-(slot>=6?0.02:slot<=3?-0.02:0)), L=st.lines[bat==="home"?"h":"a"];
    st.n9=null; if(R9)sq9=R9.sq;
    /* 60.97: strike three looking, or ball four, and it was close: the man on the wrong end of it can have it looked at (absBall) */
    if(bpOn()&&!ibb&&(o==="k"||o==="bb")&&!(R9&&R9.abs)&&st.S[fs].v26&&pNow!==st.S[fs].posp){ const z=strHash("bs|"+st.seg+"|"+st.k26+"|"+(nm||"")), Q=sq9||bsPitchSeq({o:o},z), last=Q[Q.length-1], side=last==="KC"?bat:last==="B4"?fs:null, A=side&&absLeft(side)>0?absBall(ctx&&ctx.seed,[st.seg,st.k26,nm].join(),last==="KC"?"K":"B"):null;
      if(A){ A.k=last==="KC"?"K":"B"; A.side=side; const R=R9||{slot,nm,ev0,w:null,p:st.p9,pt:[],seen:1}; R.abs=A; R.o=o; R.sq=Q.slice(); const late=inn()>=8&&Math.abs(lead(side))<=2;
        if(humans[side]&&!(ctx&&ctx.sim)){ st.hold=R; st.queue.push({side,dp:absCard(A,{inn:inn(),on:onDesc(),up:nm,left:absLeft(side)})}); return }
        A.v=absWorth(A,late)?"chal":"let"; st.hold=R; return doAB() } }
    if(R9&&R9.abs&&!R9.abs.done){ const A=R9.abs; A.done=1; if(A.v==="chal"){ const i=R9.sq.length-1; ab9={i,s:A.side===bat?"bat":"fld",ok:A.wrong?1:0,d:Math.round(A.d*10)/10,e:A.e,al:Math.round(A.al*100)/100,k:A.k,u:humans[A.side]?1:undefined}; st.abs9[A.side]-=A.wrong?0:1;
        H.ev.push({k:"abs",side:A.side,ok:!!A.wrong,c:A.k,u:(slot*31+st.seg*7)%100,inn:inn(),nm,p:pNow});
        if(A.wrong){ /* the count goes on from there */ let b1=0, s1=0; R9.sq.slice(0,i).forEach(c=>{ if(c==="B")b1++; else if(c!=="F"||s1<2)s1++ }); s1=Math.min(2,s1); b1=Math.min(3,b1); const now=A.k==="K"?(b1===3?"bb":null):(s1===2?"k":null); R9.sq[i]=A.k==="K"?(now?"B4":"B"):(now?"KC":"C"); if(R9.pt.length&&R9.pt.length<=i)while(R9.pt.length<=i)R9.pt.push("fe");
          if(now){ o=now } else { R9.b=A.k==="K"?b1+1:3; R9.s=A.k==="K"?2:s1+1; R9.rt=R9.rt||bpSolve(R9.p); R9.o=null; R9.v=undefined; R9.ab=ab9; if(R9.w&&R9.auto===undefined)R9.auto=false; st.hold=R9; return doAB() } } } sq9=R9.sq }
    const b=H.b;
    let ef=0; if(o==="out"&&bsErrV()&&rng.r()<BSE.p*Math.exp(-BSE.hands*(fldDev[fs]||0))){ o="e1"; const u=rng.r(); ef=BSE.who.find(x=>u<=x[1])[0]; st.errs=st.errs||{home:0,away:0}; st.errs[fs]++; H.errs=(H.errs||0)+1 }
    /* engine 60.95 (30 December 2026, the realism audit): what else can happen to a man at the plate. The bat catches the catcher's mitt and he is given first; strike three gets away with first base open and he beats it
       out; he lays one down to move the men up; and on a ground ball the force is at second, so it is the batter who is on */
    let tp9=0, x9=null; if(bsErrV()&&!ibb){ if(o==="out"&&rng.r()<BSX.ci){ o="hbp"; x9="ci" } else if(o==="k"&&(!b[0]||H.outs===2)&&rng.r()<BSX.d3)x9="d3"
      else if(o==="out"&&H.outs===0&&!b[2]&&(b[0]||b[1])&&inn()>=7&&Math.abs(lead(bat))<=1&&(rateOf(bat,nm)||0)<=(luMean[bat]||0)&&rng.r()<BSX.sh)x9="sh"
      /* the squeeze: a man on third, late and close, and a bat that will not drive him in. He goes with the pitch and the bunt only has to be down */
      else if(o==="out"&&H.outs<2&&b[2]&&!(b[0]&&b[1])&&inn()>=7&&Math.abs(lead(bat))<=1&&(rateOf(bat,nm)||0)<=(luMean[bat]||0)&&rng.r()<BSX.sq)x9="sq"
      else if(o==="out"&&b[0]&&!(b[1]&&b[2])&&rng.r()<BSX.fc)x9="fc" }
    st.unearned=!!H.errs&&out0+H.errs>=3;
    // the strikeout that strands a rally: once a half-inning (round 56: four times in one inning, Muse)
    if(x9==="d3"){ L.k++; let n=0; if(b[0]){ if(b[1]){ if(b[2])n=1; b[2]=1 } b[1]=1 } b[0]=1; onFirst[bat]=nm; const r1=n?pre[2]:null; if(n)score(n); H.ev.push({k:"d3",side:bat,n:n,r1:r1,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
    else if(x9==="sh"){ H.outs++; if(b[1]){ b[2]=1; b[1]=0 } if(b[0]){ b[1]=1; b[0]=0 } H.ev.push({k:"sh",side:bat,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
    else if(x9==="sq"){ H.outs++; b[2]=0; if(b[1]){ b[2]=1; b[1]=0 } if(b[0]){ b[1]=1; b[0]=0 } score(1); H.ev.push({k:"rbi",side:bat,n:1,hit:-4,r1:pre[2],u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
    else if(o==="k"){ H.outs++; L.k++; if(b[0]+b[1]+b[2]>=2&&rng.r()<0.6){ const u=rng.int(100); if(!H.kkSaid){ H.kkSaid=true; H.ev.push({k:"kk",side:fs,u:u,inn:inn(),on:b[0]+b[1]+b[2]}) } } }   // the same draws as before
    else if(o==="bb"||o==="hbp"){ L.bb++; if(b[0]){ if(b[1]){ if(b[2]){ score(1); H.ev.push({k:"rbi",side:bat,n:1,hit:x9==="ci"?-3:o==="hbp"?-2:-1,u:(st.h*7+st.a*13+slot*3)%100,inn:inn(),slot:slot,nm:nm}) } b[2]=1 } b[1]=1 } b[0]=1; onFirst[bat]=nm }
    else if(o==="s1"){ L.h++; H.hits++; let n=b[2]; b[2]=0; if(b[1]){ if(rng.r()<adv44(BS.adv2,bat,H.bn[1]))n++; else b[2]=1 } b[1]=0; if(b[0]){ if(!b[2]&&rng.r()<adv44(0.3,bat,H.bn[0]))b[2]=1; else b[1]=1 } b[0]=1; onFirst[bat]=nm;
      if(n){ score(n); H.ev.push({k:"rbi",side:bat,n:n,hit:1,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) } }
    else if(o==="s2"){ L.h++; H.hits++; let n=b[2]+b[1]; b[2]=0; b[1]=0; if(b[0]){ if(rng.r()<adv44(BS.adv2*0.7,bat,H.bn[0]))n++; else b[2]=1 } b[0]=0; b[1]=1;
      if(n){ score(n); H.ev.push({k:"rbi",side:bat,n:n,hit:2,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) } }
    else if(o==="s3"){ L.h++; H.hits++; const n=b[0]+b[1]+b[2]; b[0]=b[1]=0; b[2]=1; if(n){ score(n); H.ev.push({k:"rbi",side:bat,n:n,hit:3,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) } }
    else if(o==="hr"){ L.h++; L.hr++; H.hits++; const n=1+b[0]+b[1]+b[2]; b[0]=b[1]=b[2]=0; score(n); H.ev.push({k:"hr",side:bat,n:n,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
    else if(o==="e1"){ let n=0; if(b[2]&&(b[0]&&b[1]||rng.r()<BSE.home+0.3*(H.outs===2?1:0))){ n=1; b[2]=0 } if(b[1]&&!b[2]){ b[2]=1; b[1]=0 } if(b[0]&&!b[1]){ b[1]=1; b[0]=0 } b[0]=1; onFirst[bat]=nm; const r1=n?pre[2]:null; if(n)score(n);
      H.ev.push({k:"err",side:bat,n:n,ef:ef,r1:r1,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
    else{ // an out in play
      if(b[0]&&H.outs<2&&rng.r()<dp44(fs)){ if(bsErrV()&&H.outs===0&&b[1]&&rng.r()<BSX.tp)tp9=1; /* three on one ground ball: about one a week in the whole league */ H.outs+=2+tp9; b[0]=0; if(tp9)b[1]=0; if(H.outs<3&&b[2]&&rng.r()<0.4){ score(1); b[2]=0 } H.ev.push(Object.assign({k:"dp",side:fs,u:rng.int(100),inn:inn()},tp9?{tp:1}:null)) ; if(x9==="fc")x9=null }
      else if(b[2]&&H.outs<2&&rng.r()<BS.sf){ if(x9==="fc")x9=null; H.outs++; b[2]=0; score(1); H.ev.push({k:"rbi",side:bat,n:1,hit:0,u:rng.int(100),inn:inn(),slot:slot,nm:nm}) }
      else if(x9==="fc"){ H.outs++; if(b[1]){ b[2]=1; b[1]=0 } onFirst[bat]=nm }
      else{ H.outs++; if(H.outs<3&&b[1]&&!b[2]&&rng.r()<0.3){ b[2]=1; b[1]=0 } } }
    if(H.outs>=3)L.lob+=b[0]+b[1]+b[2];
    // round 70, for the highlights only (no draws, nothing the game reads): who was on, who pitched, the game's last out
    const dp=H.ev.slice(ev0).some(e=>e.k==="dp"), q=[2,1,0].filter(i=>preB[i]).map(i=>pre[i]);
    if(dp){ const j=q.lastIndexOf(pre[0]); if(preB[0]&&j>=0)q.splice(j,1); if(tp9){ const j2=q.lastIndexOf(pre[1]); if(j2>=0)q.splice(j2,1) } }
    if(o==="bb"||o==="hbp"||o==="s1"||o==="s2"||o==="s3"||o==="e1"||x9==="d3")q.push(nm); if(x9==="fc"){ const j=q.lastIndexOf(pre[0]); if(j>=0)q.splice(j,1); q.push(nm) }
    const occ=[2,1,0].filter(i=>b[i]); while(q.length>occ.length)q.shift(); H.bn=[null,null,null]; occ.forEach((i,k)=>{ H.bn[i]=q[k]||null });
    const Xf=st.S[fs], pn=Xf.v26?(Xf.cur?Xf.cur.n:Xf.sp.n):Xf.closer?"closer":Xf.pen?(bsV6()?relief(fs).n:"bullpen"):Xf.sp.n;
    H.ev.slice(ev0).forEach(e=>{ if(e.k!=="ph"){ e.r=[preB[0]?pre[0]:null,preB[1]?pre[1]:null,preB[2]?pre[2]:null]; e.p=pn } });
    bsCount(st,bat,fs,nm,o,run0,pre,preB,H.outs-out0,pn,H.ev.slice(ev0),inn()+bat);
    if(x9){ const Fr=bsBoxSide(st,fs).resp, bx=bsBoxSide(st,bat).bat[nm]; if(x9==="d3"&&Fr)Fr[nm]=pn; if(x9==="fc"&&Fr){ Fr[nm]=Fr[pre[0]]||pn; delete Fr[pre[0]] } if((x9==="sh"||x9==="sq")&&bx)bx.ab-- }
    H.n++;
    if(Xf.v26){ const np=ibb?0:sq9?sq9.length:bsPitchSeq({o:o},strHash("bs|"+st.seg+"|"+st.k26+"|"+(nm||""))).length, Pp=bsBoxSide(st,fs).pit[pn];   // the full match's own pitches
      (Xf.cur||Xf.sp).np+=np; if(Pp){ Pp.np=(Pp.np||0)+np; Pp.bf=(Pp.bf||0)+1 } Xf.bfAll++; if(Xf.cur){ Xf.cur.bf++; Xf.cur.outs+=H.outs-out0 } }
    st.k26++;
    // round 101: the full match's at-bat log (the game on screen only; read off what just happened, no draws)
    if(D&&D.pl){ const E=H.ev.slice(ev0), ph=E.find(e=>e.k==="ph");
      D.pl.push(Object.assign({t:"pa",s:bat==="home"?0:1,nm:nm,slot:slot,o:o,dp:dp,sf:E.some(e=>e.k==="rbi"&&e.hit===0),out0:out0,outs:H.outs,
        pre:[preB[0]?pre[0]:null,preB[1]?pre[1]:null,preB[2]?pre[2]:null],post:[b[0]?H.bn[0]:null,b[1]?H.bn[1]:null,b[2]?H.bn[2]:null],
        runs:(bat==="home"?st.h:st.a)-run0,p:pn,ph:ph?ph.was:null,h:st.h,a:st.a,ibb:ibb?1:undefined,ef:ef||undefined,x9:x9||undefined,tp:tp9||undefined},sq9?{sq:sq9}:null,R9&&R9.w?{pk:R9.pt.slice(),pc:R9.w===bat?"bat":"fld"}:null,ab9?{ab:ab9}:null,st.vs9===st.seg+bat+(H.n-1)?{vs:1}:null)) }
    if(H.outs>out0&&st.seg>=SEGS-1)st.lastOut={k:"end",side:fs,bat:bat,nm:nm,slot:slot,how:o==="k"?"k":dp?"dp":(slot+st.seg)%2?"fly":"gb",r:[preB[0]?pre[0]:null,preB[1]?pre[1]:null,preB[2]?pre[2]:null],p:pn,outs:out0,u:(slot*37+st.seg*11)%100,inn:inn()};
  };
  const steal=(side)=>{ const ok=rng.r()<bsStealP(onFirst[side],catcherOf(other(side)),atOf(side,onFirst[side]),atOf(other(side),catcherOf(other(side))),atOf(other(side),pitN(other(side)))); const b=H.b; b[0]=0; if(ok){ b[1]=1; H.bn[1]=H.bn[0] } H.bn[0]=null; if(!ok){ H.outs++; st.lastOut=null } H.ev.push({k:ok?"sb":"cs",side:side,u:rng.int(100),inn:inn(),nm:onFirst[side]});
    if(D&&D.pl)D.pl.push({t:ok?"sb":"cs",s:side==="home"?0:1,nm:onFirst[side],outs:H.outs,post:[H.b[0]?H.bn[0]:null,H.b[1]?H.bn[1]:null,H.b[2]?H.bn[2]:null],h:st.h,a:st.a});
    bsCountSteal(st,side,ok,onFirst[side]); st.k26++; if(!ok){ const Xf=st.S[other(side)]; bsCountOuts(st,other(side),Xf.v26?(Xf.cur?Xf.cur.n:Xf.sp.n):Xf.closer?"closer":Xf.pen?"bullpen":Xf.sp.n,1); if(Xf.cur)Xf.cur.outs++ } };
  /* engine 59.5 (24 December 2026, Ian: "make sure that passed balls, wild pitches, pick offs are all part of the game"): what happens between the at-bats. A pitch that gets away moves the men
     up a base (the pitcher's control, the catcher's blocking), a man leaning is picked off (the pitcher's move against how big a lead his legs let him take), and a quick man on second goes for
     third. Each is one line in the full match's log, shown as a play of its own */
  const bsLoose=()=>{ if(ENGINE_V<59.5||!H||H.outs>=3)return; const bat=H.bat, fs=H.fs, b=H.b; if(!(b[0]||b[1]||b[2]))return;
    const pn=pitN(fs), cn=catcherOf(fs), pa_=atOf(fs,pn)||{}, ca=atOf(fs,cn)||{}, Z=v=>v==null?0:Math.max(-2.5,Math.min(2.5,bsZ(v))), pd=pa_.d||{}, cd=ca.d||{};
    const on=()=>[b[0]?H.bn[0]:null,b[1]?H.bn[1]:null,b[2]?H.bn[2]:null], run0=bat==="home"?st.h:st.a, pre=on(), log=q=>{ st.k26++; if(D&&D.pl)D.pl.push(Object.assign({s:bat==="home"?0:1,p:pn,c:cn,pre,post:on(),outs:H.outs,runs:(bat==="home"?st.h:st.a)-run0,h:st.h,a:st.a},q)) };
    const outBy=()=>{ H.outs++; st.lastOut=null; bsCountOuts(st,fs,pn,1); const Xf=st.S[fs]; if(Xf.cur)Xf.cur.outs++ };
    /* the pickoff: at first, where the big leads are */
    if(b[0]&&!b[1]){ const nm=H.bn[0], k=bsSpeed(nm,atOf(bat,nm))[2], pr=BSL.po*(k==="burn"?1.9:k==="fast"?1.4:k==="avg"?0.8:0.35)*Math.exp(0.045*((pd.pko||0)+(pd.hld||0)));
      if(rng.r()<pr){ b[0]=0; H.bn[0]=null; outBy(); H.ev.push({k:"po",side:fs,u:rng.int(100),inn:inn(),nm:pn,r1:nm}); log({t:"po",nm}); return } }
    /* a balk (60.95): everybody up one, a man on third comes in */
    if(bsErrV()&&rng.r()<BSX.bk*Math.exp(-0.2*Z(pa_.ctl))){ const sc=b[2]?H.bn[2]:null; b[2]=0; H.bn[2]=null; if(b[1]){ b[2]=1; H.bn[2]=H.bn[1]; b[1]=0; H.bn[1]=null } if(b[0]){ b[1]=1; H.bn[1]=H.bn[0]; b[0]=0; H.bn[0]=null }
      if(sc){ score(1); bsCountLoose(st,bat,fs,sc,pn,!(H.errs&&H.outs+H.errs>=3),inn()+bat) } H.ev.push({k:"bk",side:bat,u:rng.int(100),inn:inn(),nm:pn,n:sc?1:0,r1:sc}); log({t:"bk",nm:sc||pre[1]||pre[0]}); return }
    /* second to third */
    if(b[1]&&!b[2]&&H.outs<2){ const nm=H.bn[1], ar=atOf(bat,nm), k=bsSpeed(nm,ar)[2], pr=pxLame(bat,nm)?0:(k==="burn"?BSL.s3:k==="fast"?BSL.s3*0.45:0)*bsTacG(bat);
      if(pr>0&&rng.r()<pr){ const ok=rng.r()<Math.min(0.93,bsStealP(nm,cn,ar,ca,pa_)+0.03); b[1]=0; H.bn[1]=null; if(ok){ b[2]=1; H.bn[2]=nm }else outBy(); H.ev.push({k:ok?"sb":"cs",to:3,side:bat,u:rng.int(100),inn:inn(),nm}); log({t:ok?"sb":"cs",to:3,nm}); bsCountSteal(st,bat,ok,nm); return } }
    /* the one that gets away */
    const wp=BSL.wp*Math.exp(-0.32*Z(pa_.ctl)-0.03*(cd.blk||0)-0.12*Z(ca.fld)), pb=BSL.pb*Math.exp(-0.05*(cd.blk||0)-0.3*Z(ca.fld)), u=rng.r(); if(u>=wp+pb)return;
    const kind=u<wp?"wp":"pb", third=b[2]?H.bn[2]:null, go=!third||rng.r()<BSL.home; let sc=null;
    if(third&&go){ b[2]=0; H.bn[2]=null; sc=third } if(!b[2]&&b[1]){ b[2]=1; H.bn[2]=H.bn[1]; b[1]=0; H.bn[1]=null } if(!b[1]&&b[0]){ b[1]=1; H.bn[1]=H.bn[0]; b[0]=0; H.bn[0]=null }
    if(JSON.stringify(on())===JSON.stringify(pre))return;   /* nobody could move: it is only a ball in the dirt */
    if(sc){ score(1); bsCountLoose(st,bat,fs,sc,pn,kind==="wp"&&!(H.errs&&H.outs+H.errs>=3),inn()+bat) }
    H.ev.push({k:kind,side:bat,u:rng.int(100),inn:inn(),nm:kind==="wp"?pn:cn,n:sc?1:0,r1:sc}); log({t:kind,nm:sc||pre[1]||pre[0]}) };
  st.log=[];
  const apply=(side,dp,v)=>{
    const X=st.S[side];
    if(dp.k==="rule"){ const own=ruNamed(dp,v); if(dp.rk==="prun"){ const R=st.bnR, n=own?(String(v).indexOf("pr:")===0?String(v).slice(3):null):bnRRule(bnSee(side),R)?R.F[0][0]:null; if(n)bnRun(side,R,n); if(own)st.log.push(ruLog(side,dp,v,n?`${n} ran for ${R.nm}.`:`You left ${R.nm} out there.`)); else st.autoDid=n?`sent ${n} in to run`:`left ${R.nm} out there` }
      else{ const Z=st.bnG, z=own?(String(v).indexOf("gl:")===0?Z[+String(v).slice(3)]:null):bnGRule(bnSee(side),Z)?Z[0]:null; if(z)bnGlove(side,z); if(own)st.log.push(ruLog(side,dp,v,z?`${z.n} went into the field for ${z.nm}.`:"You left your bats in.")); else st.autoDid=z?`put ${z.n} in the field for ${z.nm}`:"left them as they were" } return }
    if(dp.k==="hurt"){ const R=phTake(PX,dp,v,lead(side),2); if(R.to!=="on")pxOff(); pxE.push(Object.assign({inn:st.seg+1},phEv(PX,R.to==="on"?"stay":"off",{stay:1}))); if(R.log)st.log.push(Object.assign({side},R.log)); else st.autoDid=R.did; return }
    if(dp.k==="turn"){ const R=tnTake(st.tn[side],dp,v); X.app=R.to; if(R.log)st.log.push(Object.assign({side},R.log)); else st.autoDid=R.did; return }
    if(dp.k==="prep"){ if(ANSWERS[v]){ const t=st.S[other(side)].app; X.ans=v; X.prepd=true;
      st.log.push({side:side,h:dp.h,k:"prep",pick:v,truth:t,right:ANSWERS[v].beats===t,split:(()=>{const a=Object.values(dp.report).sort((x,y)=>y-x);return a[0]===a[1]?a.filter(x=>x>0).join("-"):false})()}); { const L=st.log[st.log.length-1]; if(L.split)L.unclear=true } { const L=st.log[st.log.length-1], ks=Object.keys(dp.report).sort((a,b)=>dp.report[b]-dp.report[a]); if(!L.split&&ANSWERS[v]&&ANSWERS[v].beats===ks[0]){ L.followed=true; L.fav=ks[0] } }   /* round 71: set up for what the report said most */ }   // round 71: a split report isn't graded, so it isn't counted right either (Muse: a 2-2-2 read counted as right)
      else if(v!==undefined&&dp.report){ const t=st.S[other(side)].app, ks=Object.keys(dp.report).sort((a,b)=>dp.report[b]-dp.report[a]);
        st.log.push({side:side,h:dp.h,k:"prep",pick:"wait",waited:true,fav:ks[0],truth:t,right:ks[0]!==t,unclear:dp.report[ks[0]]===dp.report[ks[1]]}) } return }
    if(dp.k==="read"){ const t=st.S[other(side)].app, pick=v==="keep"?X.ans:ANSWERS[v]?v:null;
      if(pick){ st.log.push({side:side,h:dp.h,k:"read",pick:pick,truth:t,right:ANSWERS[pick].beats===t,evid:dp.best,sig:bsSaid(dp.tell,dp.best),fe:ANSWERS[pick].beats===dp.best}); if(pick!==X.ans)X.prepd=false; X.ans=pick }
      else { const was=X.ans; readIt(side,0.45); st.autoDid=X.ans!==was&&ANSWERS[X.ans]?"read them himself and switched to "+ANSWERS[X.ans].l.split(":")[0].toLowerCase():"read them himself and kept the plan as it was" }
      return }
    if(X.v26&&(dp.k==="pull"||dp.k==="pen"||dp.k==="penu")){ const c=typeof v==="string"&&v.indexOf("pen:")===0?findPen(side,v.slice(4)):v==="pen"?penRank(side)[0]:null;
      if(c){ bringIn(side,c); if(dp.k==="penu")X.want=false; return }
      if(v==="stay"||v==="keep"){ stay26(X); X.want=false; return }
      const w=penPlan26(side); if(w)bringIn(side,w); st.autoDid=w?`brought in ${w.n}`:X.cur?`left ${X.cur.n} in`:"left him in, by the computer's rule"; return }
    if(dp.k==="pitch"||dp.k==="swing"){ const R=st.hold; if(!R)return; if(v==="rest"){ st.pbOff=st.seg+H.bat; R.auto=true; st.autoDid="took it from there for the inning" } else if(!BP_L[v]){ R.auto=true; st.autoDid=dp.k==="pitch"?"left it to the catcher":"let him hit his own way" } else { R.v=v; st.log.push(Object.assign({side},bpLog(R,dp,v))) } return }
    if(dp.k==="abs"){ const A=st.hold&&st.hold.abs; if(!A)return; if(v==="chal"||v==="let"){ A.v=v; st.log.push(Object.assign({side},absLog(A,dp,v))) } else { A.v=absWorth(A,inn()>=8&&Math.abs(lead(side))<=2)?"chal":"let"; st.autoDid=A.v==="chal"?"challenged it":"let it go" } return }
    if(dp.k==="visit"){ const D9=st.visD; if(!D9)return; const go=v==="calm"||v==="plan"||v==="fire"; if(go||v==="let")st.log.push(Object.assign({side},visLog(D9,dp,v))); if(go){ st.vis[side]++; st.vs9=st.seg+H.bat+H.n; st.vis9={fs:side,key:st.seg+H.bat,pn:pitN(side),n:0,x:visEdge(D9,v)}; H.ev.push({k:"visit",side,u:(H.n*17+st.seg*5)%100,inn:inn(),nm:pitN(side),v}) } else if(v!=="let")st.autoDid="stayed in the dugout"; return }
    if(dp.k==="atbat"||dp.k==="pitchto"){ const e=bs9Log(st.n9,dp,v); if(st.n9)st.n9.v=e?v:null; if(e)st.log.push(Object.assign({side},e)); else st.autoDid=dp.k==="atbat"?"let him hit his own way":"left it to the catcher"; return }
    if(dp.k==="ibb"){ const go=v==="walk"||(v==="normal"&&ibbWorth(side)); if(go)st.late[side+"ibb"]=true; if(v==="normal")st.autoDid=go?"put him on":"pitched to him"; return }
    if(dp.k==="pinch"&&st.S[side].v26&&ctx.bench26){ const ph=typeof v==="string"&&v.indexOf("ph:")===0?v.slice(3):v==="pinch"?(dp.best||null):v==="normal"?dp.pick:null;
      if(ph&&bench26(side).indexOf(ph)>=0)st.late[side+"ph"]=ph; if(v==="normal")st.autoDid=ph?`sent up ${ph}`:"let him hit"; return }
    if(dp.k==="pull"){ if(v==="pen")X.pen=true; else if(v==="stay"){ X.sp.stam=Math.max(X.sp.stam,X.sp.bf+3); X.sp.stayBf=X.sp.bf; X.sp.stayRa=X.sp.ra } else { cpuPen(side); st.autoDid=X.pen?"went to the bullpen":"left him in, by the computer's rule" } return }
    if(dp.k==="pinch"){ if(v==="pinch"||(v==="normal"&&dp.worth))st.late[side+"pinch"]=true; if(v==="normal")st.autoDid=st.late[side+"pinch"]?"sent up the pinch hitter (he's the better bat)":"let him hit"; return }
    if(dp.k==="steal"){ const go=v==="send"||(v==="normal"&&dp.p>=BS_SEND); if(v==="normal")st.autoDid=go?"sent him (a good jump to be had)":"held him"; if(go&&H&&H.b[0]&&!H.b[1])steal(side); return }
  };
  /* the calls due before the next at-bat (people only; the computer manages as above) */
  /* a pinch runner, a late glove (58_bench.js): who goes, and what it changes */
  const bnSee=(sd,o)=>Object.assign({H,inn:inn(),L:lead(sd),px:PX&&PX.st&&PX.side===sd?PX.n:null,c:catcherOf(sd),bench:bench26(sd),at:n=>atOf(sd,n),rate:n=>rateOf(sd,n),score:bsScoreH(inn(),lead(sd)),slot:n=>{ for(let i=0;i<9;i++)if(who(sd,i)===n)return i; return -1 }},o||{});
  const bnRun=(sd,R,n)=>{ const f=R.F.find(z=>z[0]===n); if(!f||!H||H.bn[R.i]!==R.nm)return; sub[sd][R.slot]=n; H.bn[R.i]=n; if(onFirst[sd]===R.nm)onFirst[sd]=n; (st.pr9=st.pr9||{})[n]=BBN.run*f[1]; const Q=bsBoxSide(st,other(sd)).resp; if(Q&&Q[R.nm]){ Q[n]=Q[R.nm]; delete Q[R.nm] } H.ev.push({k:"prun",side:sd,nm:n,was:R.nm,inn:inn(),u:(st.seg*13+H.n*7)%100}) };
  const bnGlove=(sd,z)=>{ if(who(sd,z.slot)!==z.nm)return; sub[sd][z.slot]=z.n; fldDev[sd]=(fldDev[sd]||0)+z.d/9*BBN.fld; H.ev.push({k:"glove",side:sd,nm:z.n,was:z.nm,inn:inn(),u:(st.seg*17+3)%100}) };
  function bnDue(){ if(!AT||!ctx.bench26||inn()<BBN.from||!ruOn(ctx,humans))return false; const bat=H.bat, fs=H.fs, Q=st.bnQ=st.bnQ||{};
    if(!Q["r"+bat]&&H.outs<3){ const o=bnSee(bat), R=bbnRunner(o); if(R){ if(humans[bat]){ Q["r"+bat]=1; st.bnR=R; st.queue.push({side:bat,dp:bbnRunCard(R,o)}); return true } if(bnRRule(o,R)){ Q["r"+bat]=1; bnRun(bat,R,R.F[0][0]) } } }
    if(!Q["g"+fs]&&halfStart()&&lead(fs)>0&&lead(fs)<4){ const o=bnSee(fs,{lu:[0,1,2,3,4,5,6,7,8].map(i=>who(fs,i)),pos:n=>(bsPlayer(ctx.team&&ctx.team[fs],n)||{}).p}), Z=bbnGlove(o); if(Z){ if(humans[fs]){ Q["g"+fs]=1; st.bnG=Z; st.queue.push({side:fs,dp:bbnGloveCard(Z,o)}); return true } if(bnGRule(o,Z)){ Q["g"+fs]=1; bnGlove(fs,Z[0]) } } }
    return false }
  const bnRRule=(o,R)=>R.F[0][1]>=BBN.rule&&(o.inn>=9||bbnHit(o,R.nm)-bbnHit(o,R.F[0][0])<=8), bnGRule=(o,Z)=>Z[0].d>=BBN.grule&&(o.inn>=9||o.L===1);
  function callsDue(){
    const bat=H.bat, fs=H.fs; if(typeof bbnRunner==="function"&&bnDue())return true;
    // engine 26: your bullpen. Who comes in when you call for him (the button), when your starter tires, and when your
    // reliever is done late in a close game; and the intentional walk
    if(humans[fs]&&st.S[fs].v26){ const X=st.S[fs], sc=lead(fs);
      if(bpOn()&&visDue(fs)){ const mine=!!X.wantV; X.wantV=false; if(!mine)st.visA=true; st.asked["vis"+st.seg+fs]=true; st.visD=visDeal(ctx&&ctx.seed,[st.seg,fs,H.n,st.h,st.a].join()); st.queue.push({side:fs,dp:visCard(st.visD,{inn:inn(),mine,score:bsScoreH(inn(),sc),on:onDesc(),pn:pitN(fs),np:X.cur?X.cur.np:X.sp.np,left:visLeft(fs)})}); return true }
      if(X.want&&halfStart()&&!st.asked["penu"+inn()+fs]){ st.asked["penu"+inn()+fs]=true; X.want=false; const R=penRank(fs).slice(0,3);
        if(R.length&&queueCall(fs,penuCall(inn(),sc,X,R,penPlan26(fs))))return true }
      if(!(X.holdTo>X.bfAll)){
        if(pullDue26(fs)&&!st.asked["pull"+inn()+fs]){ st.asked["pull"+inn()+fs]=true; const R=penRank(fs).slice(0,2);
          if(R.length&&queueCall(fs,pullCall26(inn(),sc,X.sp,R,H.b.some(Boolean)?onDesc()+".":"")))return true }
        if(X.cur&&inn()>=7&&Math.abs(sc)<=3){ const w=penPlan26(fs), key="pen"+inn()+fs+X.cur.n;
          if(w&&!st.asked[key]){ st.asked[key]=true; const R=[w].concat(penRank(fs).filter(c=>c.n!==w.n)).slice(0,2);
            if(queueCall(fs,penCall26(inn(),sc,X.cur,R,onDesc()+".")))return true } } }
      if(ibbSpot(fs)&&ibbGap(fs)>=6&&!st.asked["ibb"+inn()+fs]){ st.asked["ibb"+inn()+fs]=true; const B=st.S[bat];
        const dp=ibbCall(inn(),sc,who(bat,B.bat%9),who(bat,(B.bat+1)%9),onDesc()); dp.gap=ibbGap(fs); dp.worth=ibbWorth(fs); dp.team=ctx.team&&ctx.team[bat];
        if(queueCall(fs,dp))return true } }
    // your starter, tiring in a close game, with you in the field
    if(humans[fs]&&!st.S[fs].v26&&pullDue(fs)&&!st.asked["pull"+inn()+fs]){ st.asked["pull"+inn()+fs]=true; const X=st.S[fs];
      if(queueCall(fs,pullCall(inn(),lead(fs),X.sp,H.b.some(Boolean)?onDesc()+".":"")))return true }
    if(humans[bat]&&inn()>=7&&Math.abs(lead(bat))<=2){ const X=st.S[bat], slot=X.bat%9;
      // tied or behind only (round 56: the help says "when you're chasing", and a third of the calls came with a lead: Instinct)
      // round 58, measured on replays: a pinch hitter is worth asking you about tied or down one from the 8th (about 4
      // points on your assistant); in the 7th, or down two, about 2: those go to him
      if((H.b[1]||H.b[2])&&slot>=6&&lead(bat)<=0&&lead(bat)>=-1&&inn()>=8&&!st.asked["pinch"+inn()+bat]&&(X.v26&&ctx.bench26?bench26(bat).length>0:ENGINE_V<7||benchFree(bat))){ st.asked["pinch"+inn()+bat]=true;
        const dp=X.v26&&ctx.bench26?pinch26(bat,slot):pinchCall(inn(),lead(bat),who(bat,slot),ctx.bench&&ctx.bench[bat]||null,onDesc()); if(!dp.k26){ dp.worth=pinchWorth(bat,slot) } dp.team=ctx.team&&ctx.team[bat];
        if(queueCall(bat,dp))return true }
      // the steal: asked tied from the 8th (3 to 4 points on your assistant, measured); elsewhere he decides (1 to 2)
      if(H.b[0]&&!H.b[1]&&H.outs<2&&lead(bat)===0&&inn()>=8&&!st.asked["steal"+inn()+bat]){ st.asked["steal"+inn()+bat]=true;
        const rn=onFirst[bat], cn=catcherOf(other(bat)), dp=stealCall(inn(),lead(bat),rn,H.outs);
        dp.p=bsStealP(rn,cn,atOf(bat,rn),atOf(other(bat),cn),atOf(other(bat),pitN(other(bat)))); dp.runner=rn; dp.catcher=cn; dp.speed=bsSpeed(rn,atOf(bat,rn))[0]; dp.arm=bsArm(cn,atOf(other(bat),cn))[0]; dp.team=ctx.team&&ctx.team[bat];
        if(queueCall(bat,dp))return true } }
    // one decision guaranteed in a one-run game from the 8th (round 59, Ian: "in a one-run game the player should never
    // be a spectator for three innings", Muse). If nothing worth asking has come by then, the first pinch-hit or steal
    // chance is yours, even where the replays put it under 3 points on your assistant.
    if(humans[bat]&&inn()>=8&&Math.abs(lead(bat))<=1&&!(st.lateGot&&st.lateGot[bat])){ const X=st.S[bat], slot=X.bat%9;
      if((H.b[1]||H.b[2])&&slot>=5&&ctx.bench&&ctx.bench[bat]&&!st.asked["pinch"+inn()+bat]&&(X.v26&&ctx.bench26?bench26(bat).length>0:ENGINE_V<7||benchFree(bat))){ st.asked["pinch"+inn()+bat]=true;
        const dp=X.v26&&ctx.bench26?pinch26(bat,slot):pinchCall(inn(),lead(bat),who(bat,slot),ctx.bench[bat],onDesc()); if(!dp.k26){ dp.worth=pinchWorth(bat,slot) } dp.team=ctx.team&&ctx.team[bat];
        if(queueCall(bat,dp))return true }
      if(H.b[0]&&!H.b[1]&&H.outs<2&&!st.asked["steal"+inn()+bat]){ st.asked["steal"+inn()+bat]=true;
        const rn=onFirst[bat], cn=catcherOf(other(bat)), dp=stealCall(inn(),lead(bat),rn,H.outs);
        dp.p=bsStealP(rn,cn,atOf(bat,rn),atOf(other(bat),cn),atOf(other(bat),pitN(other(bat)))); dp.runner=rn; dp.catcher=cn; dp.speed=bsSpeed(rn,atOf(bat,rn))[0]; dp.arm=bsArm(cn,atOf(other(bat),cn))[0]; dp.team=ctx.team&&ctx.team[bat];
        if(queueCall(bat,dp))return true } }
    /* 60.95: the hitter, or how to pitch to him (56_ninth.js) */
    if(bs9On()&&st.S[bat].v26&&!pbSide(bat,fs)&&inn()>=(MO9?7:9)&&H.outs<3&&!walkoff()&&(humans[bat]||humans[fs])&&!st.late[fs+"ibb"]&&st.n9k!==st.seg+bat+H.n){ st.n9k=st.seg+bat+H.n; const L=lead(bat), n=H.b.filter(Boolean).length, w=humans[bat]?bat:fs, hk=st.seg+bat, N=st.n9n=st.n9n||{all:0};
      if(L<=0&&L>=-1-n&&(L<0||H.b[1]||H.b[2]||H.outs===2)&&(H.b[1]||H.b[2]||H.outs===2||L<0&&-L===1+n)&&(N[hk]||0)<(MO9?4:BS9.half)&&N.all<(MO9?12:BS9.game)){ cpu26(fs); if(!humans[fs]&&ibbWorth(fs))return false; N[hk]=(N[hk]||0)+1; N.all++; cpuPinch(bat); const C=bs9Look(ctx&&ctx.seed,[st.seg,bat,H.n,st.h,st.a].join(),w===bat), lw=lead(w); st.n9=C;
        if(queueCall(w,bs9Card(C,{inn:inn(),lead:lw,score:bsScoreH(inn(),lw),up:st.late[bat+"ph"]||who(bat,st.S[bat].bat%9),pn:pitN(fs),on:onDesc()+(H.b.some(Boolean)?"":H.outs===2?", two out":H.outs===1?", one out":", nobody out"),walk:bat==="home"&&inn()>=SEGS})))return true; st.n9=null } }
    return false;
  }
  function cpuTurn(){
    const bat=H.bat, fs=H.fs;
    // yours: the computer's rule too, except while the pull call is still to be asked this inning (round 53: once
    // it had been asked, nothing took a spent starter out until the inning ended; leaving it to the assistant gave
    // up a run a game more than the computer, and won 39% to its 49%)
    if(st.S[fs].v26){ cpu26(fs); if(!humans[fs]&&!st.late[fs+"ibb"]&&ibbWorth(fs))st.late[fs+"ibb"]=true }
    else{ if(!humans[fs]||st.S[fs].pen||!pullDue(fs)||st.asked["pull"+inn()+fs])cpuPen(fs);
      cpuCloser(fs) }
    // the computer's steal: a chance like any other, taken only when the runner should make it (round 58)
    // (yours too, wherever you weren't asked: your assistant plays the computer's rule)
    if((!humans[bat]||!st.asked["steal"+inn()+bat])&&H.b[0]&&!H.b[1]&&H.outs<2&&!pxLame(bat,onFirst[bat])&&(bsV6()?rng.r()<bsTryRate(onFirst[bat],atOf(bat,onFirst[bat]))*bsTacG(bat)&&bsStealP(onFirst[bat],catcherOf(fs),atOf(bat,onFirst[bat]),atOf(fs,catcherOf(fs)),false)>=BS6.send:rng.r()<bsTacG(bat)*BS.stealTry&&bsStealP(onFirst[bat],catcherOf(fs))>=BS_SEND))steal(bat);
    cpuPinch(bat);
  }
  // and its pinch hitter, in the spots you're asked about (round 58: it never pinch-hit, while your assistant did)
  function cpuPinch(bat){
    if(st.n9&&ENGINE_V>=60.994&&!(ctx&&ctx.mom))return;   /* the card has just named this man and asked about him: he bats (a runner stole second, and a pinch hitter came up in his place) */
    if(inn()>=7&&Math.abs(lead(bat))<=2&&(H.b[1]||H.b[2])&&(st.S[bat].bat%9)>=(st.S[bat].v26?5:6)&&!st.asked["pinch"+inn()+bat]){ st.asked["pinch"+inn()+bat]=true;
      if(st.S[bat].v26&&ctx.bench26){ const p=phPick(bat,st.S[bat].bat%9); if(p)st.late[bat+"ph"]=p }   // engine 26: the best bat on the bench against this pitcher
      else if(pinchWorth(bat,st.S[bat].bat%9))st.late[bat+"pinch"]=true }
  }
  function finishHalf(){
    st.lines[H.bat==="home"?"h":"a"];
    if(H.bat==="away"){ D.a=H.runs; D.ev=H.ev.slice() } else { D.h=H.runs; D.ev=H.ev.slice() }
  }
  st.next=function(){
    const fin=()=>({done:true,h:st.h,a:st.a,drives:st.drives});
    if(st.done)return fin();
    if(st.pendingSide){ const P=st.pendingSide, v=st.answer; st.pendingSide=null; st.answer=null; st.autoDid=null; apply(P.side,P.dp,v) }
    if(st.queue.length){ const Q=st.queue.shift(); st.pendingSide=Q;
      const r={ask:Q.dp,mine:Q.side==="home"?st.h:st.a,theirs:Q.side==="home"?st.a:st.h,q:st.seg,side:Q.side}; st.waiting=r; return r }
    if(st.seg===0&&!st.p0){ st.p0=true; ["home","away"].forEach(sd=>{ const o=other(sd);
      if(humans[sd]&&!humans[o]&&fav[o])queueCall(sd,prepCall(scoutReport(fav[o],(ctx.seed||0)+(o==="home"?1:2)),ctx&&ctx.gp?ctx.gp[o]:null)) });
      if(st.queue.length)return st.next() }
    if(st.seg===3&&!st.r1&&!H){ st.r1=true; ["home","away"].forEach(sd=>{ if(!humans[sd]){ readIt(sd,0.45); return } const O=st.S[other(sd)]; O.tell.n=1; queueCall(sd,readCall(O.tell,st.S[sd].ans)) });
      if(st.queue.length)return st.next() }
    if(!H&&!D&&pxDue(st.seg))return st.next();
    if(st.seg===5&&!st.tnq&&!H&&!D){ st.tnq=true; if(typeof tnOn==="function"&&tnOn(ctx,humans))["home","away"].forEach(sd=>{ if(!humans[sd])return; const fs=other(sd), X=st.S[sd], O=st.S[fs], T=X.tell, ans=APPROACH[X.app].counter, P=atOf(fs,O.sp.n)||{}, pr=rOf(fs,O.sp.n)||0, d=k=>P[k]!=null?P[k]-pr:0;
        const lu=(ctx.lineup&&ctx.lineup[sd]||[]), av=k=>{ let t=0, n=0; lu.forEach(nm=>{ const a=atOf(sd,nm), r=rOf(sd,nm); if(a&&a[k]!=null&&r!=null){ t+=a[k]-r; n++ } }); return n?t/n:0 };
        const C=tnDeal({seed:ctx.seed,side:sd,cur:X.app,known:O.ans===ans,L:lead(sd),raw:{pull:av("pow")*2-d("stf")*0.4,patient:av("eye")*2-d("ctl")*0.4,contact:av("con")*2-d("stf")*0.4}}); if(!C)return; (st.tn=st.tn||{})[sd]=C; O.ans=ans; O.prepd=false;
        queueCall(sd,tnCard(C,"They've changed how they pitch you",X.app==="pull"?`You've pulled ${T.pull} of the ${T.bip} balls you've put in play.`:X.app==="patient"?`You've made them throw ${T.pa?(T.pit/T.pa).toFixed(1):0} pitches to a hitter.`:`You've put ${T.bip} balls in play, and struck out ${T.k} time${T.k===1?"":"s"}.`)) });
      if(st.queue.length)return st.next() }
    // the inning
    if(!D){ D={seg:st.seg,h:0,a:0,sh:st.h,sa:st.a,ev:[]}; if(st.plog)D.pl=[]; st.k26=0; startHalf("away"); if(pxE.length)H.ev.push(...pxE.splice(0)) }
    let guard=0;
    while(guard++<200){
      if(!st.hold){ if(callsDue())return st.next();
      cpuTurn();
      if(H.outs<3)bsLoose() }
      if(H.outs<3&&!walkoff())doAB();
      if(st.queue.length)return st.next();   /* 60.97: a pitch to call, or a call to challenge, in the middle of an at-bat */
      if(H.outs>=3||walkoff()){
        const wasBat=H.bat; const evs=H.ev; finishHalf();
        if(wasBat==="away"){
          // the home side needn't bat in the ninth (or later) if it's ahead
          if(st.seg>=SEGS-1&&st.h>st.a){ D.ev=evs; break }
          startHalf("home"); H.ev=evs; continue }
        break }
    }
    D.sh=st.h; D.sa=st.a; D.ev=H.ev; D.hits=[st.lines.h.h,st.lines.a.h]; if(bsErrV()){ const E9=st.errs||{home:0,away:0}; D.hits.push(E9.home,E9.away) } /* and each side's errors */
    const walked=H.bat==="home"&&H.outs<3&&walkoff(), lo=st.lastOut; st.lastOut=null;
    pxSeg(D); st.drives.push(D); const out=D; D=null; H=null; st.seg++;
    if(st.seg>=SEGS&&st.h!==st.a){ st.done=true; if(lo&&!walked)out.last=lo }   // the out that ended it (round 70: the highlights' last moment)
    else if(st.seg>=SEGS){ st.ot=st.seg-SEGS+1 }
    if(st.seg>=30){ st.done=true }   // never, in practice
    if(st.done)out.box=bsBoxDone(st);   // round 74: the game's own box score, on its last inning
    return {drive:out,h:st.h,a:st.a};
  };
  st.reply=function(v){ st.answer=v; st.waiting=null };
  st.partial=function(){ return D };   // round 101: the inning under way (its at-bats so far), for a call that comes inside it
  return st;
}
/* each club's usual approach at the plate this season, and the seed for its scouting report */
function clubStyle(t,year){ return rosterStyle(t,year)||APPROACH_KEYS[strHash(t+"|"+year)%APPROACH_KEYS.length] }
/* round 92: the lineup's lean (the nine regulars, by position weight): pull hitters from Power, patient from Eye, contact from Contact */
const sportStyleAttrs={pull:"Power",patient:"Eye",contact:"Contact"};
function sportStyleScores(R){ const o={pull:0,patient:0,contact:0}; if(!R||typeof attrOf!=="function")return o;
  BS_HIT.forEach(i=>{ const p=R[i], A=p&&attrOf(p); if(!A)return; const w=POS[i].w; o.pull+=w*((A.pow||p.r)-p.r); o.patient+=w*((A.eye||p.r)-p.r); o.contact+=w*((A.con||p.r)-p.r) }); return o }
/* the day's starters: the rotation turns one a game (the fourth and fifth men are the starters' backups) */
function spCtx(t,step){
  try{ if(typeof SEA==="undefined"||!SEA||!SEA.roster||!SEA.roster[t])return null; const R=SEA.roster[t];
    // round 93 (engine 16): a postseason series opens with the ace and turns four men (a tester's Game 1 went to his fifth
    // starter); the regular season turns all five
    const ph=ENGINE_V>=16&&typeof LEAGUE!=="undefined"&&LEAGUE.post&&LEAGUE.post.phases&&step>=LEAGUE.weeks?LEAGUE.post.phases[step-LEAGUE.weeks]:null, gk=ph?+(/g(\d+)$/.exec(ph)||[])[1]:0;
    /* engine 59.5 (24 December 2026, Muse: "no ace starting as the ace should"): the rotation goes by rating, and it starts from the top on Opening Day. It used to start anywhere: a club's opener was as likely its fifth man as its first */
    let ro=ENGINE_V>=59.5?[BS_SP[0],BS_SP[1],BS_SP[2],BK(BS_SP[0]),BK(BS_SP[1])].filter(i=>R[i]).sort((x,y)=>R[y].r-R[x].r||x-y):null;
    /* 60.999: a hurt starter misses his turns (he made every start he was hurt for: measured 31 December 2026). The long man out of the bullpen takes his place in the turn, so the other four keep their days; a second
       hurt man's place is left out and the rest come round sooner. In a series the fit ones go first. What he costs his club is already in its strength (Talent), so the day's man is measured against the men who turn */
    let fit=null; if(ro&&ENGINE_V>=60.999){ const H=hurtSet(t), f=ro.filter(i=>!H.has(i)), lm=BK(BS_SP[2]); if(f.length<ro.length&&(f.length||R[lm]&&!H.has(lm))){
      if(R[lm]&&!H.has(lm)){ if(gk)f.push(lm); else f.splice(ro.findIndex(i=>H.has(i)),0,lm) } ro=fit=f } }
    /* engine 60.99998: a sixth starter. Five men started all 162 games for every club, and 177 pitchers reached 162 innings (46 in the real league): the long man takes a turn every sixth to tenth game, by club, and the other five come round a day later */
    const lm6=BK(BS_SP[2]), N6=ro&&!fit&&!gk&&truV()&&R[lm6]&&!hurtSet(t).has(lm6)?6+(strHash("six|"+t+"|"+SEA.year)>>>0)%4:0;
    if(N6){ const all=ro.reduce((s,i)=>s+R[i].r,0)/ro.length, m6=(all*(N6-1)+R[lm6].r)/N6, p6=step%N6===N6-1?R[lm6]:R[ro[(step-Math.floor(step/N6))%ro.length]]; return {n:p6.n, q:(p6.r-m6)*(bsV5()?BS5.q:0.012)} }
    const k=gk?(gk-1)%4:fit?step%fit.length:ro?step%5:(step+strHash(t))%5, idx=ro?ro[k%ro.length]:k<3?BS_SP[k]:BK(BS_SP[k-3]), p=R[idx]; if(!p)return null;
    const mean=fit?fit.reduce((s,i)=>s+R[i].r,0)/fit.length:(R[BS_SP[0]].r+R[BS_SP[1]].r+R[BS_SP[2]].r+(R[BK(BS_SP[0])]||R[BS_SP[0]]).r+(R[BK(BS_SP[1])]||R[BS_SP[1]]).r)/5;
    return {n:p.n, q:(p.r-mean)*(bsV5()?BS5.q:0.012)} }catch(e){ return null } }
/* ============ round 94 (engine 17): the plan your lineup suits ============
   (design: Ian, after Grokbot: baseball had no fit at all.) The nine regulars' lean, Power against Contact and Eye (the
   scouting report's roster line reads the same: sportStyleScores), taken against the league's spread: a power lineup
   suits Swing for the fences (the extra plays as home runs), a contact-and-eye lineup Small ball (more singles and walks,
   fewer strikeouts). One spread is worth BS17.e Elo (8 points on baseball's curve, 680), held to 15 points (BS17.cap). */
const BS17_ENV=k=>typeof process!=="undefined"&&process.env&&process.env[k]?+process.env[k]:0;
const BS17={e:BS17_ENV("BS17_E")||80, cap:BS17_ENV("BS17_CAP")||146, gs:BS17_ENV("BS17_GS")||1.4, ga:BS17_ENV("BS17_GA")||2.3, g:BS17_ENV("BS17_G")||0.985, w:typeof process!=="undefined"&&process.env&&process.env.BS17_W!=null?+process.env.BS17_W:0, u:BS17_ENV("BS17_U")||0.79, d:typeof process!=="undefined"&&process.env&&process.env.BS17_D!=null?+process.env.BS17_D:0.5};   // g: the league's run level held (suited plans everywhere hit more on 17)
const SPORT_FIT_FROM=17;   // core: the plan is in the chance from engine 17 here (round 94)
function bsLeanOf(R){ const o=sportStyleScores(R); return o.pull-(o.patient+o.contact)/2 }
/* the league's spread of that lean, from the opening rosters (core styleTable, made in the Season constructor), so a
   promotion or a trade before the first game can't move it between a play and its reload */
function sportLeanSD(S,T){ const v=T.filter(t=>S[t]).map(t=>S[t].pull-(S[t].patient+S[t].contact)/2), m=v.reduce((a,b)=>a+b,0)/(v.length||1);
  return Math.sqrt(v.reduce((a,b)=>a+(b-m)*(b-m),0)/(v.length||1)) }
function bsLeanSD(){ return typeof SEA!=="undefined"&&SEA&&SEA._styles&&SEA._styles.leanSD||0 }
/* the lineup's lean in league spreads (positive: power) */
function bsLeanZ(t){ if(!planAmpV()||typeof SEA==="undefined"||!SEA||!SEA.roster||!SEA.roster[t])return 0; const sd=bsLeanSD(); return sd>0?bsLeanOf(SEA.roster[t])/sd:0 }
function bsFitZ(z,pl){ if(!z||!pl||pl==="balanced")return 0; const v=BS17.e*(pl==="aggressive"?z:-z); return Math.max(-BS17.cap,Math.min(BS17.cap,v)) }
function sportPlanFit(t,pl){ return planAmpV()?bsFitZ(bsLeanZ(t),pl):0 }
function sportPlanFitC(t,pl){ return sportPlanFit(t,pl) }
/* round 109 (engine 23): the plan against the day's starter (Grokbot: "real counters tied to the opponent's scouting").
   A power arm (Stuff over Control) punishes Swing for the fences; a control artist, who walks no one, Small ball. His
   lean in league spreads (r109 bsp.js, 450 starters over three seasons: Stuff less Control, mean 0.3, sd 6.96), a spread
   worth a spread of lineup fit (BS17.e), held with the fit to the cap. Kept with the game (ctx.spz) so a replay plays it */
function bsSpZ(t,step){ try{ const sp=spCtx(t,step), R=SEA.roster[t], p=sp&&R.find(x=>x&&x.n===sp.n), A=p&&attrOf(p); return A?Math.round((A.stf-A.ctl-0.3)/6.96*1000)/1000:0 }catch(e){ return 0 } }
function bsVsZ(z,pl){ return !z||!pl||pl==="balanced"?0:BS17.e*(pl==="aggressive"?-z:z) }
function sportPlanVsC(o,pl){ return planVsV()?bsVsZ(bsSpZ(o,cardStepFor(o)),pl):0 }
function sportPlanCap(){ return BS17.cap }
/* round 109 (engine 23): today's starter in the chance (the engine always played him: a team's strength is the rotation's
   average, so the card read the same whoever pitched). Measured (r109 spq.js, 20,000 games a cell, equal clubs): a
   starter's q is worth 853 Elo a unit, so ten rating points over his rotation's mean about 43 Elo, 4 points of chance */
const BS23_SPQ=853;
function sportTonightEdge(t){ if(!planVsV()||typeof SEA==="undefined"||!SEA)return 0; const sp=spCtx(t,cardStepFor(t)); return sp&&sp.q?BS23_SPQ*sp.q:0 }
function sportPlanVsWhy(o,k,v){ const sp=spCtx(o,cardStepFor(o)), nm=sp?plSafe(o,sp.n):"their starter", z=bsSpZ(o,cardStepFor(o));   // round 110: his lean, as the card says it (the old "doesn't miss many bats" read as his strikeouts: Muse, 7 in 5.2 innings)
  return `${nm} starts for ${esc(o)}, leaning to ${z>=0?"Stuff over Control":"Control over Stuff"}` }
const PLAN_LEAN={safe:"contact and eye",aggressive:"power"};
/* round 110: the scouting card's line on tonight's starter (his Stuff and Control as shown, 1-20, and which way he leans:
   a power arm punishes Swing for the fences, a control pitcher Small ball), with his season so far */
function sportPlanEvidence(o){ try{ const sp=spCtx(o,cardStepFor(o)), R=SEA.roster[o], p=sp&&R.find(x=>x&&x.n===sp.n), A=p&&attrOf(p); if(!A)return null;
  const z=bsSpZ(o,cardStepFor(o)), lean=z>0.25?"leans to Stuff: misses bats, which hurts Swing for the fences":z<-0.25?"leans to Control: walks few, which hurts Small ball":"no strong lean";
  return `${plSafe(o,sp.n)} starts for ${esc(o)}: Stuff ${attrShowP(p,'stf',A.stf)}, Control ${attrShowP(p,'ctl',A.ctl)}, ${lean} (${esc(bsSeasonLine(o,sp.n))})` }catch(e){ return null } }   // round 94: the reason line
function sportPlanFitLine(t,pl){ return planAmpV()?planFitWords(t,pl,{safe:"contact and eye",aggressive:"power"}):"" }
/* Round 153, engine 53: the weather. Baseball's weather is mostly about carry: a ball leaves the park in the heat
   and dies in the cold or against a wind, which is the real game's best known weather effect. Rain takes a little
   off everything. Both sides alike, and no postponements: the schedule fit is fragile and a dropped fixture would
   be a far bigger change than Ian asked for. */
let BS_WX=null;
const BS_WX_M={
  cold:[{hr:0.85,hit:1.00},{hr:0.74,hit:1.00}],
  heat:[{hr:1.08,hit:1.00},{hr:1.16,hit:1.00}],
  wind:[{hr:0.88,hit:1.00},{hr:0.79,hit:1.00}],
  rain:[{hr:0.95,hit:0.99},{hr:0.90,hit:0.98}],
  snow:[{hr:0.85,hit:0.98},{hr:0.78,hit:0.96}] };
function bsWxP(p){
  if(!BS_WX||typeof ENGINE_V==="undefined"||ENGINE_V<53)return;
  const row=BS_WX_M[BS_WX.kind]; if(!row)return;
  const w=row[Math.max(0,Math.min(row.length-1,(BS_WX.sev||1)-1))];
  p.hr*=w.hr; p.s1*=w.hit; p.s2*=w.hit; p.s3*=w.hit }

function gameCtx(h,a,year,step){ const _S=(typeof sea!=="undefined"&&sea)||(typeof SEA!=="undefined"?SEA:null), _gp={home:gamesPlayedBy(_S,h),away:gamesPlayedBy(_S,a)};  /* round 154: the opponent's real games, for the scouting prior */
   const K26=bsV26()?[bsLineup26(h,step,a),bsLineup26(a,step,h)]:null;   // engine 26: the lineup card
  /* round 151: which club is which, for the tactical axes */
  const TM=[h,a,year,step];
  const LH=K26&&K26[0]?K26[0].lu:lineupOf(h), LA=K26&&K26[1]?K26[1].lu:lineupOf(a), BH=benchBat(h), BA=benchBat(a);
  // engine 26: each bullpen by name with its rest, and each bench
  const G26=bsV26()?{ph:bsPen26(h,step),pa:bsPen26(a,step),bh:bsBench26(h,LH),ba:bsBench26(a,LA)}:null; if(G26&&!G26.ph&&!G26.pa)G26.ph=G26.pa=undefined;
  return {lob:bsLobDay(year,step)||undefined, tm:TM, gp:_gp, lz:planAmpV()?{home:Math.round(bsLeanZ(h)*1000)/1000,away:Math.round(bsLeanZ(a)*1000)/1000}:undefined, spz:planVsV()?{home:bsSpZ(h,step),away:bsSpZ(a,step)}:undefined, fav:{home:clubStyle(h,year),away:clubStyle(a,year)}, sp:{home:spCtx(h,step),away:spCtx(a,step)},
  lineup:{home:LH,away:LA}, bench:{home:BH,away:BA}, team:{home:h,away:a}, catcher:{home:K26&&K26[0]?K26[0].c:catcherName(h),away:K26&&K26[1]?K26[1].c:catcherName(a)},
  rate:{home:ratesOf(h),away:ratesOf(a)}, pen:{home:penCtx(h),away:penCtx(a)}, seed:strHash(h+"|"+a+"|"+year+"|"+step), at:bsV10()?{home:bsAttrs(h,step,LH,BH,G26&&G26.bh),away:bsAttrs(a,step,LA,BA,G26&&G26.ba)}:undefined,
  pen26:G26?{home:G26.ph,away:G26.pa}:undefined, bench26:G26?{home:G26.bh,away:G26.ba}:undefined} }
/* engine 10: the attributes of the men the engine reads today (the nine, the bench bat, the day's starter, the long man
   and the set-up man), by name, as [group, values in the group's order]: kept with each computer game for its replay
   (round 81), so short */
function bsAttrs(t,step,lu,bench,more){ try{ const R=SEA.roster[t]||[], want=new Set((lu||[]).concat([bench]).concat(more||[])); const sp=spCtx(t,step), pc=penCtx(t);
    if(sp)want.add(sp.n); if(pc){ if(pc.long)want.add(pc.long.n); if(pc.setup)want.add(pc.setup.n) }
    if(more&&R[BS_CL])want.add(R[BS_CL].n);   // engine 26: the closer pitches by his own attributes too
    const o={}; R.forEach(p=>{ if(!p||!p.n||!want.has(p.n)||o[p.n])return; const A=typeof attrOf==="function"?attrOf(p):null; if(!A)return; const g=attrGrp(p); o[p.n]=typeof bsV44==="function"&&bsV44()?bsFam44(p,A,g):typeof bsV43==="function"&&bsV43()?bsFam43(p,A,g):[g].concat(attrKeys(g).map(k=>A[k])) }); return o }catch(e){ return {} } }   // engine 43: the families the engine reads (10_players bsFam43)
/* engine 6: the named relievers: the long man (the third starter's backup) and the set-up man (the closer's), healthy,
   each with his edge by rating against the rotation's top three, as a starter's is */
function penCtx(t){ try{ if(typeof SEA==="undefined"||!SEA||!SEA.roster||!SEA.roster[t])return null; const R=SEA.roster[t], H=hurtSet(t), cl=POS.findIndex(P=>P.p==="CL");
    const lm=BK(BS_SP[2]), su=BK(cl), L=R[lm]&&!H.has(lm)?R[lm]:null, S=R[su]&&!H.has(su)&&!H.has(cl)?R[su]:null;
    // against the league's usual reliever (a backup's rating, ~BS6_RP), so naming them doesn't make the bullpen worse
    const q=p=>(p.r-BS6_RP)*BS5.q;
    return {long:L?{n:L.n,q:q(L)}:null, setup:S?{n:S.n,q:q(S)}:null} }catch(e){ return null } }
/* hitters' ratings by name, for the pinch hitter's edge */
function ratesOf(t){ try{ const o={}; (SEA.roster[t]||[]).forEach(p=>{ if(p&&p.n)o[p.n]=p.r }); return o }catch(e){ return {} } }
/* the day's nine: an injured regular's backup plays (round 56: the season's stats give his at-bats to the backup, and now
   the log does too); the bench bat is the best backup not already in it */
function hurtSet(t){ try{ return new Set(SEA.talent?SEA.talent.active(t).map(x=>x.idx):[]) }catch(e){ return new Set() } }
function lineupOf(t){ try{ const R=SEA.roster[t], H=hurtSet(t), P=BS_HIT.map(i=>{ const p=H.has(i)?R[BK(i)]:R[i]; return p||R[i]||null });
    if(!bsV5())return P.map(p=>p?p.n:null);
    // engine 5: in order of ability (ties by position, so the same nine always bat the same way)
    const rk=P.map((p,k)=>({p:p,k:k})).sort((a,b)=>((b.p?b.p.r:0)-(a.p?a.p.r:0))||(a.k-b.k));
    return BS_ORDER5.map(j=>rk[j]&&rk[j].p?rk[j].p.n:null) }catch(e){ return null } }
function catcherName(t){ try{ const R=SEA.roster[t], H=hurtSet(t), i=BS_HIT[0], p=H.has(i)?R[BK(i)]:R[i]; return p?p.n:null }catch(e){ return null } }
function benchBat(t){ try{ const R=SEA.roster[t], H=hurtSet(t); let b=null; BS_HIT.forEach(i=>{ if(H.has(i))return; const p=R[BK(i)]; if(p&&!H.has(BK(i))&&(!b||p.r>b.r))b=p }); return b?b.n:null }catch(e){ return null } }
/* the steal and the pinch hitter (round 58: neither call showed anything to decide on: "no runner speed, no catcher
   arm, no hitters' numbers", Muse). A runner's speed and a catcher's arm are his own (from his name: the same all
   career), and move the steal's odds; a pinch hitter helps by how much better a hitter he is than the man he bats
   for (or hurts, if he isn't). The computer, your assistant and the evidence you see all use the same numbers. */
const BS_SPEED=[["fast",0.08],["fast",0.08],["fast",0.08],["average",0],["average",0],["average",0],["average",0],["average",0],["slow",-0.12],["slow",-0.12]];
const BS_ARM=[["a strong arm",-0.08],["a strong arm",-0.08],["a strong arm",-0.08],["an average arm",0],["an average arm",0],["an average arm",0],["an average arm",0],["an average arm",0],["a weak arm",0.06],["a weak arm",0.06]];
function bsSpeed(nm,a){ if(a&&a.spd!=null)return bsSpeedAt(a.spd); return bsV6()?BS_SPEED6[strHash("spd|"+(nm||""))%20]:BS_SPEED[strHash("spd|"+(nm||""))%10] }
/* engine 6: how often the computer sends him, a chance (runner on first, second open, under two out) */
function bsTryRate(nm,a){ const k=bsSpeed(nm,a)[2]; if(ENGINE_V>=59.5)return BSL[k]&&k!=="hit"?BSL[k]:0;   /* 24 December: the burners ran on nearly every chance (a leader with 100, where the majors' has 45 to 70) and the rest hardly at all */
  return (k==="burn"?BS6.burn:k==="fast"?BS6.fast:k==="avg"?BS6.avg:0)*(bsV44()?BS44_TRY:1) }
/* engine 44: real men's running read from their steals alone (Baserunning from them too, where 43 drew it), so fewer read fast:
   steal attempts 0.74 a side to 0.69 (bs-players, MLB 2024 about 0.95); the computer sends a little more often */
const BS44_TRY=1.1;
function bsArm(nm,a){ if(a&&a.arm!=null)return bsArmAt(a.arm); return BS_ARM[strHash("arm|"+(nm||""))%10] }
function bsStealP(runner,catcher,ar,ac,ap){ const v=BS.steal+bsSpeed(runner,ar)[1]+bsArm(catcher,ac)[1]; if(!bsV44()||ap===false)return v;   // engine 44: his Stealing, the pitcher's move and hold (ap; false: the send, read on speed and arm as before: on the leans a threshold sent fewer, 0.72 attempts a side against 0.76)
  const d=ar&&ar.d||{}, q=ap&&ap.d||{}; return v+BS44.stl*(d.stl||0)-BS44.hld*((q.hld||0)+(q.pko||0)) }
const BS_SEND=0.80;   // the computer (and your assistant) send a runner only this likely to make it
function bsPlayer(t,nm){ try{ return (SEA.roster[t]||[]).find(p=>p&&p.n===nm)||null }catch(e){ return null } }
function bsPinchEdge(batR,benchR){ if(batR==null||benchR==null)return BS.pinch; return Math.max(-0.12,Math.min(0.15,(benchR-batR)*0.012)) }
/* ---- round 74: the box score, counted as the game is played (no draws: nothing here moves a game) ----
   Each batter's at-bats, hits, home runs, walks, strikeouts, RBI, runs and steals, by name; each pitcher's outs, runs,
   strikeouts and walks, by name ("bullpen" for the relievers the roster doesn't carry, "closer" for the closer). Who
   scored: the lead runners first, then the batter on a home run. The decisions at the end: the starter's win if he went
   five and left ahead and the lead held; his loss if he left behind and they never caught up; the closer's save if he
   came in to protect one to three runs and finished it. Read by the season (teamLines, baseball 10_players). */
function bsBoxSide(st,sd){ st.box=st.box||{home:{bat:{},pit:{},seq:[]},away:{bat:{},pit:{},seq:[]}}; return st.box[sd] }
function bsCount(st,bat,fs,nm,o,run0,pre,preB,outs,pn,evs,half){
  const B=bsBoxSide(st,bat), F=bsBoxSide(st,fs);
  const runs=(bat==="home"?st.h:st.a)-run0;
  if(nm){ const b=B.bat[nm]=B.bat[nm]||{ab:0,h:0,hr:0,rbi:0,r:0,bb:0,sb:0,k:0};
    if(o==="bb"||o==="hbp")b.bb++; else b.ab++;
    if(o==="s1"||o==="s2"||o==="s3"||o==="hr")b.h++; if(o==="hr")b.hr++; if(o==="k")b.k++;
    evs.forEach(e=>{ if((e.k==="rbi"||e.k==="hr")&&e.side===bat)b.rbi+=e.n||1 }) }
  // round 107 (engine 21): who put each runner on is kept for the half-inning only. A man left on base stayed down to the
  // pitcher who put him on, and when he next reached on an out and scored, the run went to that pitcher (Muse: a starter
  // charged a run over six scoreless innings, the 7th's two runs already his reliever's)
  if(ENGINE_V>=21&&half!=null&&F.respK!==half){ F.resp={}; F.respK=half }
  const P=F.pit[pn]=F.pit[pn]||{outs:0,er:0,k:0,bb:0}, resp=F.resp=F.resp||{};
  // a run is charged to the pitcher who put that runner on (a reliever's inherited runners are the starter's); the
  // extra-inning runner on second is nobody's, so his run is unearned
  if(runs>0){ const lead=[2,1,0].filter(i=>preB[i]).map(i=>pre[i]); const sc=o==="hr"?lead.slice(0,runs-1).concat([nm]):lead.slice(0,runs);
    sc.forEach(r=>{ if(!r)return; const x=B.bat[r]=B.bat[r]||{ab:0,h:0,hr:0,rbi:0,r:0,bb:0,sb:0,k:0}; x.r++;
      const who=r===nm&&o==="hr"?pn:resp[r]; if(who&&!st.unearned){ const Q=F.pit[who]=F.pit[who]||{outs:0,er:0,k:0,bb:0}; Q.er++ } delete resp[r] }) }
  if(nm&&(o==="bb"||o==="hbp"||o==="s1"||o==="s2"||o==="s3"))resp[nm]=pn;
  P.outs+=outs;
  P.k+=o==="k"?1:0; P.bb+=o==="bb"||o==="hbp"?1:0;
  // the score as each pitcher works, for the decisions: [pitcher, lead before this batter, lead after]
  const lead=s=>s==="home"?st.h-st.a:st.a-st.h, after=lead(fs), before=after+runs;
  F.seq.push([pn,before,after]);
  // engine 6: the batting side's pitcher of record when it went ahead, and who was pitching when the other fell behind
  if(runs>0&&before>=0&&after<0){ const own=B.seq[B.seq.length-1]; B.aheadP=own?own[0]:null; F.behind=pn }
}
/* a run on a wild pitch (earned) or a passed ball (not): his run, nobody's RBI, and the pitcher of record as on any other (bsCount) */
function bsCountLoose(st,bat,fs,nm,pn,earned,half){ const B=bsBoxSide(st,bat), F=bsBoxSide(st,fs), x=B.bat[nm]=B.bat[nm]||{ab:0,h:0,hr:0,rbi:0,r:0,bb:0,sb:0,k:0}; x.r++;
  if(F.respK!==half){ F.resp={}; F.respK=half } const who=(F.resp||{})[nm]; if(who){ if(earned){ const Q=F.pit[who]=F.pit[who]||{outs:0,er:0,k:0,bb:0}; Q.er++ } delete F.resp[nm] }
  F.pit[pn]=F.pit[pn]||{outs:0,er:0,k:0,bb:0}; const after=fs==="home"?st.h-st.a:st.a-st.h, before=after+1; F.seq.push([pn,before,after]); if(before>=0&&after<0){ const own=B.seq[B.seq.length-1]; B.aheadP=own?own[0]:null; F.behind=pn } }
/* engine 60.95: errors (29 December 2026, Muse: "errors column"). Nobody ever missed one: a ball in play was a hit or an out. Now a ground ball an infielder should have had gets by him, the batter is on first
   and the men move up; no hit, nobody's RBI, and what scores because of it is not charged to the pitcher (his own run, and everything after the third out there should have been). The surer the nine's hands,
   the fewer. The majors make about half an error a side a game. ef: where he plays (2 first, 3 second, 4 short, 5 third) */
const BSE={p:0.0275,hands:0.045,who:[[4,0.36],[5,0.66],[3,0.88],[2,1]],home:0.35,s1:0.95};
/* 60.95: a chance for each. The majors, a side a game: catcher's interference about 0.02, a balk 0.03, a man on first after a third strike 0.03, a sacrifice bunt 0.1; the force at second is about three in ten of the outs with a man on first */
const BSX={ci:0.0011,d3:0.0045,sh:0.4,sq:0.07,tp:0.035,fc:0.3,bk:0.0021};
/* engine 60.985 (31 December 2026): a game that is gone stays a ball game. The man off the bench was charged a tired arm for every pitch past 30, as a reliever is, and nobody ever came to get him: the more he was hit the
   longer he threw and the easier he was to hit, so 8 seasons in 32 had a side on 28 or more, and two games ended 1-221 and 1-207. He lobs it in, so he does not tire; after `ra` runs a real arm comes in to finish it if there is one
   left; and a reliever who has to stay because nobody is left is no more tired after `cap` pitches over. A season begun on 60.95 to 60.98 has it from the day after this build first opens it (S.lob, by step, so the days already
   played replay as they were). Not in The Moment: its games and its table were made without it (1 set of calls in 2,340 came out another way, 4-2 for 5-3), so take the ctx.mom test out when tools/moments.js next remakes them */
const BSL9={ra:7,cap:40};
function bsLobV(ctx){ return typeof ENGINE_V!=="undefined"&&!(ctx&&ctx.mom)&&(ENGINE_V>=60.985||!!(ctx&&ctx.lob)) }
function bsLobDay(year,step){ return bsErrV()&&ENGINE_V<60.985&&typeof S!=="undefined"&&!!S&&!!S.lob&&S.lob.y===year&&step>=S.lob.s }
function bsLobMark(){ if(S&&SEA&&U&&U.engV>=60.95&&U.engV<60.985&&!(S.lob&&S.lob.y===SEA.year))S.lob={y:SEA.year,s:SEA.step+1} }
function bsErrV(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=60.95 }
/* the rates, a chance with men on (engine 59.5): the majors' about 0.35 wild pitches, 0.05 passed balls and 0.07 pickoffs a side a game */
const BSL={wp:0.0196,pb:0.0034,home:0.62,po:0.0095,s3:0.11,hit:0.985,burn:0.16,fast:0.27,avg:0.25};
function bsCountOuts(st,fs,pn,n){ if(n>0){ const F=bsBoxSide(st,fs), P=F.pit[pn]=F.pit[pn]||{outs:0,er:0,k:0,bb:0}; P.outs+=n } }
function bsCountSteal(st,side,ok,nm){ const B=bsBoxSide(st,side); if(ok&&nm){ const b=B.bat[nm]=B.bat[nm]||{ab:0,h:0,hr:0,rbi:0,r:0,bb:0,sb:0,k:0}; b.sb++ } }
function bsBoxDone(st){
  const box=JSON.parse(JSON.stringify(st.box||{home:{bat:{},pit:{},seq:[]},away:{bat:{},pit:{},seq:[]}}));
  if(bsV26()&&st.S.home.v26)return bsBoxDone26(st,box);
  if(bsV6())return bsBoxDone6(st,box);
  ["home","away"].forEach(sd=>{ delete box[sd].resp; const F=box[sd], won=sd==="home"?st.h>st.a:st.a>st.h, sp=st.S[sd].sp.n, seq=F.seq; F.dec={};
    const spRows=seq.filter(x=>x[0]===sp), exit=spRows.length?spRows[spRows.length-1][2]:null, iExit=seq.map(x=>x[0]).lastIndexOf(sp);
    const later=seq.slice(iExit+1), held=later.every(x=>x[2]>0), caught=later.some(x=>x[2]>=0);
    const spOuts=F.pit[sp]?F.pit[sp].outs:0;
    if(sp&&won&&spOuts>=15&&exit!==null&&exit>0&&held)F.dec.w=sp;
    if(sp&&!won&&exit!==null&&exit<0&&!caught)F.dec.l=sp;
    const iCl=seq.findIndex(x=>x[0]==="closer");
    if(iCl>=0){ const lead0=seq[iCl][1], last=seq[seq.length-1][0];
      if(won&&lead0>=1&&lead0<=3&&last==="closer")F.dec.sv="closer";
      else if(!won&&lead0>=1&&!seq.slice(iCl).some(x=>x[0]!=="closer"))F.dec.l=F.dec.l||"closer" }
    delete F.seq });
  return box;
}
/* engine 6: the scorer's decisions (see BS6). F.seq: [pitcher, lead before, lead after] for each batter this side
   faced; F.aheadP: this side's pitcher of record when it last went ahead; F.behind: who was pitching when it last fell
   behind. F.sp: the starter. */
function bsBoxDone6(st,box){
  ["home","away"].forEach(sd=>{ const F=box[sd], won=sd==="home"?st.h>st.a:st.a>st.h, sp=st.S[sd].sp.n, seq=F.seq||[]; F.dec={}; F.sp=sp;
    const order=[]; seq.forEach(x=>{ if(order.indexOf(x[0])<0)order.push(x[0]) });
    if(won){ let w=F.aheadP||order[0]||sp; if(w===sp&&(F.pit[sp]?F.pit[sp].outs:0)<15)w=order[1]||"bullpen"; F.dec.w=w;
      const last=seq.length?seq[seq.length-1][0]:null;
      if(last&&last!==w&&last!==sp){ const i0=seq.findIndex(x=>x[0]===last), lead0=i0>=0?seq[i0][1]:0; if(lead0>=1&&lead0<=3)F.dec.sv=last } }
    else F.dec.l=F.behind||order[0]||sp;
    delete F.seq; delete F.resp; delete F.aheadP; delete F.behind });
  return box;
}
/* engine 26: the decisions by name, every reliever his own (no "bullpen"), and the holds and blown saves. The win: as
   engine 6 (the pitcher of record when his side went ahead for good; a starter needs five innings, or it goes to the
   first reliever). The save: the man who finished it, not the winner, who came in with a lead of one to three or pitched
   three innings. A hold: a reliever who came in with a lead of one to three, got an out, and left with the lead, and
   neither won nor saved it. A blown save: a reliever who came in with a lead of one to three and lost it. (MLB's rule
   also counts the tying run on deck; the box score's seq has no bases.) */
function bsBoxDone26(st,box){
  ["home","away"].forEach(sd=>{ const F=box[sd], won=sd==="home"?st.h>st.a:st.a>st.h, sp=st.S[sd].sp.n, seq=F.seq||[]; F.dec={}; F.sp=sp;
    const order=[], first={}, last={}; seq.forEach(x=>{ if(order.indexOf(x[0])<0){ order.push(x[0]); first[x[0]]=x[1] } last[x[0]]=x[2] });
    const outs=n=>F.pit[n]?F.pit[n].outs:0, fin=seq.length?seq[seq.length-1][0]:null;
    if(won){ let w=F.aheadP||order[0]||sp; if(w===sp&&outs(sp)<15)w=order[1]||sp; F.dec.w=w;
      if(fin&&fin!==w&&fin!==sp&&((first[fin]>=1&&first[fin]<=3)||(first[fin]>=1&&outs(fin)>=9)))F.dec.sv=fin }
    else F.dec.l=F.behind||order[0]||sp;
    const hld=[], bs=[]; order.forEach(n=>{ if(n===sp)return; const L0=first[n]; if(!(L0>=1&&L0<=3))return;
      const lost=seq.some(x=>x[0]===n&&x[2]<=0); if(lost){ bs.push(n); return }
      if(n!==fin&&n!==F.dec.w&&n!==F.dec.sv&&outs(n)>=1&&last[n]>=1)hld.push(n) });
    if(hld.length)F.dec.hld=hld; if(bs.length)F.dec.bs=bs;
    delete F.seq; delete F.resp; delete F.respK; delete F.aheadP; delete F.behind });
  return box;
}
function playGame(rng, eloH, eloA, planH, planA, opts){
  BS_WX=(typeof ENGINE_V!=="undefined"&&ENGINE_V>=53&&opts&&opts.wx&&!opts.wx.dome)?opts.wx:null;   /* round 153 */
  opts=opts||{};
  const humans=opts.decide?{home:!!opts.userIsHome,away:!opts.userIsHome}:(opts.userSide?{home:opts.userSide==="home",away:opts.userSide==="away"}:{home:false,away:false});   /* round 172: at 63 your club is your club whether you watch or sim */
  const e=makeLiveGame(rng,eloH,eloA,planH,planA,humans,opts.playoff,opts.ctx);
  let guard=0;
  while(guard++<400){
    const r=e.next();
    if(r.done)return {h:r.h,a:r.a,drives:r.drives,ot:e.ot,lines:e.lines};
    if(r.ask){ const v=opts.decide?opts.decide(r.ask,{mine:r.mine,theirs:r.theirs,q:r.q}):null;   /* round 172: at 63 your club is your club when you sim too, and then nobody is there to answer: the game's own fallback (its last option, the assistant) takes it */ e.reply(v||r.ask.opts[r.ask.opts.length-1][0]) }
  }
  return {h:e.h,a:e.a,drives:e.drives,ot:0,lines:e.lines};
}
