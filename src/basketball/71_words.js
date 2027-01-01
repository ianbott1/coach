/* ============ every trip is a named play (30 December 2026, Ian: "making sure we have all of the plays and skill moves and types of fouls and shots ... that you have in real life") ============
   The play by play said "scores", "misses" and "turns it over" and nothing else: 51 kinds of line in two games. What a shot was, who made it for him, how the ball was lost and what the
   foul was are now decided once for each act of a trip, from the act the engine gave, the way it is drawn and who the men are, and the picture, the banner, the referee and the play by play all
   read the same answer. Nothing here is an engine's draw, so no result can move. */
/* BBK: a shot by its kind. m: made, as it is told; n: what it was, for a miss or a block; b: the banner. %d is the man guarding him, %p the pass that made it */
const BBK={
  dunk:{m:["throws it down","slams it home","dunks it with authority","rises up and dunks it"],n:"a dunk",b:"throws it down!"},
  brk:{m:["runs the floor and dunks it","is all alone, and dunks it","finishes the break with a slam"],n:"a dunk",b:"dunks it on the break!"},
  poster:{m:["dunks it right over %d","puts %d on a poster","goes up through %d and dunks it"],n:"a dunk over %d",b:"dunks it over %d!"},
  oop:{m:["goes up for the lob and throws it down","finishes the alley-oop"],n:"the alley-oop",b:"alley-oop!"},
  layup:{m:["lays it in","takes it to the rim and lays it in","beats %d to the rim","gets all the way to the rim"],n:"a layup",b:"lays it in"},
  drive:{m:["drives on %d and lays it in","blows by %d for the layup","takes %d off the dribble and scores at the rim"],n:"a driving layup",b:"drives and scores"},
  brkl:{m:["lays it in on the break","beats everybody down the floor for the layup"],n:"a layup",b:"lays it in on the break"},
  glass:{m:["lays it in off the glass","kisses it off the glass"],n:"a layup",b:"off the glass"},
  roll:{m:["finger rolls it in","lets it roll off the fingertips, and in"],n:"a finger roll",b:"finger roll!"},
  rev:{m:["goes under the rim for the reverse layup","reverses it in on the far side"],n:"a reverse layup",b:"reverse layup!"},
  euro:{m:["euro steps round %d and lays it in","goes left, goes right, and lays it in past %d"],n:"a layup off the euro step",b:"euro step, and in!"},
  under:{m:["gets %d in the air, steps under and scores","goes up and under for two"],n:"an up and under",b:"up and under!"},
  dump:{m:["scores from right under the basket","drops it in from close range"],n:"a shot from right under the basket",b:"scores inside"},
  hook:{m:["drops in the hook over %d","makes the hook shot","rolls in a jump hook"],n:"a hook shot",b:"hook shot, good"},
  fade:{m:["hits the fadeaway over %d","falls away from %d and makes it"],n:"a fadeaway",b:"fadeaway, good"},
  tfade:{m:["backs %d down, turns and hits the fadeaway","makes the turnaround over %d"],n:"a turnaround fadeaway",b:"turnaround, good"},
  shake:{m:["shakes %d one way, turns the other and hits the fadeaway"],n:"a turnaround out of the shoulder fake",b:"shakes free, and good"},
  step2:{m:["steps back from %d and hits it","makes the step-back jumper"],n:"a step-back jumper",b:"step-back, good"},
  leg1:{m:["leans back off one leg over %d and hits it","makes the one-legged fadeaway"],n:"a one-legged fadeaway",b:"one-legged fadeaway, good"},
  float:{m:["floats one in over the big man","drops in the floater","makes the runner in the lane"],n:"a floater",b:"floater, good"},
  pull:{m:["pulls up and hits it from %f feet","stops on a dime and makes the jumper"],n:"a pull-up jumper",b:"pull-up jumper, good"},
  pop:{m:["pops out off the screen and hits the jumper","makes the pick-and-pop jumper"],n:"a pick-and-pop jumper",b:"pick and pop, good"},
  curl:{m:["curls off the screen and hits it from %f feet"],n:"a jumper off the screen",b:"off the screen, good"},
  jump:{m:["hits the jumper from %f feet","knocks down the %f-footer","makes the jumper"],n:"a %f-footer",b:"jumper, good"},
  bank:{m:["banks it in from %f feet"],n:"a %f-foot bank shot",b:"banks it in!"},
  c3:{m:["hits the three from the corner","buries the corner three","knocks down the corner three"],n:"a corner three",b:"three from the corner!"},
  step3:{m:["steps back behind the arc and hits the three","makes the step-back three over %d"],n:"a step-back three",b:"step-back three!"},
  pull3:{m:["pulls up for three and makes it","hits the three off the dribble"],n:"a pull-up three",b:"pull-up three!"},
  deep3:{m:["hits a three from %f feet","pulls up from way out and makes the three"],n:"a three from %f feet",b:"three, from way out!"},
  pop3:{m:["pops out and hits the three"],n:"a pick-and-pop three",b:"pops out for three!"},
  curl3:{m:["comes off the screen and hits the three","runs off the pin down and makes the three"],n:"a three off the screen",b:"three, off the screen!"},
  brk3:{m:["pulls up on the break and hits the three"],n:"a pull-up three",b:"three on the break!"},
  cs3:{m:["hits the three","catches and shoots, and hits the three","knocks down the three"],n:"a three",b:"from three!"},
  put:{m:["puts back the rebound","goes straight back up with it and scores"],n:"the putback",b:"puts it back!"},
  putd:{m:["throws down the putback"],n:"a putback dunk",b:"putback dunk!"},
  tip:{m:["tips it in"],n:"the tip-in",b:"two, tipped in"} };
/* what he does with the dribble before it, when he has made his man move. The 3D dribble does it (m3Drib), so it is only said of a trip where it was seen */
const BBMV={c:"crosses over %d",l:"goes between the legs",b:"goes behind the back",h:"freezes %d with a hesitation",i:"goes in and out on %d",s:"spins off %d"};
/* how it was lost. s: the official's sign, a: his call; f: the play by play; e: the banner. How often each: the order and the rough shares of the pros' and the colleges' play by play (travelling and
   illegal contact are far the commonest of the dead ones after a pass thrown away) */
const BBTO={
  pass:{f:["throws it away","throws the pass out of bounds","and %m are not on the same page, and it sails out of bounds"],e:"Bad pass, out of bounds"},
  lost:{f:["loses the handle, and it goes out of bounds","fumbles it out of bounds"],e:"Lost out of bounds"},
  walk:{f:["travels","is called for travelling","shuffles the feet and is called for travelling"],e:"Travelling",s:"walk",a:"Travelling"},
  line:{f:["steps on the sideline"],e:"Stepped out of bounds",s:"arrow",a:"Out of bounds"},
  key3:{f:["is in the lane too long: three seconds"],e:"Three seconds in the lane",s:"three",a:"Three seconds"},
  back5:{f:["backs in for five seconds, and that is a violation"],e:"Five seconds",s:"five",a:"Five seconds"},
  over:{f:["steps back over halfway: over and back","is pushed back across the line: over and back"],e:"Over and back",s:"arrow",a:"Over and back"},
  dd:{f:["picks it up and dribbles again: double dribble"],e:"Double dribble",s:"dd",a:"Double dribble"},
  palm:{f:["is called for a carry"],e:"Carrying the ball",s:"palm",a:"Carrying"} };
const BBIB={f5:["can't find anybody to throw it in to: a five-second violation","looks, and looks, and nobody is open: five seconds, and it goes over"],fs:["has the pass in picked off by %d","tries to throw it in, and %d gets there first"]};   /* 60.9998: the pass in, late on */
const BBOF={ /* offensive fouls */
  chg:{f:["runs over %d: that is a charge","charges into %d, who was there first"],a:"Offensive foul: charge",e:"Charge"},
  arm:{f:["pushes off on %d and is called for it"],a:"Offensive foul: pushed off",e:"Pushed off"},
  elb:{f:["clears out with an elbow: offensive foul"],a:"Offensive foul: elbow",e:"Offensive foul"},
  scr:{f:["loses it to an illegal screen by a team-mate"],a:"Offensive foul: illegal screen",e:"Illegal screen"} };
/* the whistles of engine 60.95 (50_game, BBX): f the play by play, c what the official says, s his sign, h how the shot is announced */
const BBX9={def3:{f:"Defensive three seconds on %d",c:"defensive three seconds",s:"three"}, tech:{f:"Technical foul on %d for arguing the call",c:"technical",s:"tee"}, hang:{f:"Technical foul on %d for hanging on the rim",c:"technical, hanging on the rim",s:"tee"}, slow:{f:"Technical foul on %t, delay of game",c:"technical, delay of game",s:"tee"},
  take:{f:"%d takes the foul to stop the break, one shot and the ball",c:"take foul",s:"hold"}, clear:{f:"%d grabs %w with nobody ahead: clear path, two shots and the ball",c:"clear path",s:"hold"}, flag:{f:"Flagrant foul on %d, two shots and the ball",c:"flagrant foul",s:"pi"}, lane:{f:"%d is into the lane too early, and the shot is taken again",c:"lane violation",s:"contact"} };
const BBCF=[["reaching in","hand checking","holding"],["blocking","blocking","blocking"],["pushing","a loose-ball foul","pushing"]], BBFT=[["on the arm","across the wrist","on the arm"],["block","body on the way up","block"],["push","push in the air","push"]];
/* o: {t, three, D (metres from the rim), y (across the floor, 0 to 1), sty, post, nm (the play), trans, oop, tp, qk, who, dunk, glass, asst, guard (metres to his man), mv, r (a number 0 to 1 by name), bq (the pros)} */
function bbKind(o){ const r=o.r;
  if(o.oop)return "oop"; if(o.tp)return "tip"; if(o.qk&&!o.three)return o.dunk?"putd":"put";
  if(o.three){ if(o.sty==="step")return "step3"; if(o.D>8.25)return "deep3"; if(o.trans)return o.D<6.95?"c3":"brk3"; if(o.y<0.09||o.y>0.91)return "c3"; if(o.mv||!o.asst&&/^(iso0?|pnr)$/.test(o.nm||""))return "pull3"; return o.nm==="pop"?"pop3":o.nm==="pin"?"curl3":"cs3" }
  if(o.sty==="hook")return "hook"; if(o.sty==="rev")return "rev"; if(o.sty==="euro")return "euro"; if(o.sty==="under")return "under"; if(o.sty==="shake")return "shake"; if(o.sty==="leg1")return "leg1"; if(o.sty==="fade")return o.post?"tfade":"fade"; if(o.sty==="step")return "step2";
  if(o.dunk)return o.trans?"brk":o.guard<1.5&&r("ps")<0.3?"poster":"dunk"; if(o.sty==="roll")return "roll"; if(o.sty==="float")return "float";
  if(o.D<2.6)return o.trans?"brkl":o.post||o.nm==="roll"&&r("dp")<0.4?"dump":o.glass&&r("gl")<0.4?"glass":/^(iso0?|pnr)$/.test(o.nm||"")&&!o.asst?"drive":"layup";
  if(o.glass)return "bank"; if(o.mv)return "pull"; return o.nm==="pop"?"pop":o.nm==="pin"?"curl":!o.asst&&r("pu")<0.7||/^(iso0?|pnr)$/.test(o.nm||"")?"pull":"jump" }
/* the pass that made it */
const BBAS={kick:["%p kicks it out","off the kick-out from %p"],roll:["%p finds the roller","pocket pass from %p"],cut:["%p with the backdoor feed","found on the cut by %p"],swing:["%p with the extra pass","swung round by %p"],post:["%p with the entry pass","fed inside by %p"],pin:["%p finds the shooter"],pop:["%p with the pass back out"],bb:["%p with a pass behind the back","wrapped round behind the back by %p"],nl:["%p with the no-look pass","%p finds him without a look"],brk:["%p with the pass ahead","%p leading the break"],any:["assist %p","assist %p","%p with the assist","set up by %p","%p finds the open man"]};
const bbFill=(s,o)=>s.replace(/%t/g,o.t||"them").replace(/%w/g,o.w||"him").replace(/%d/g,o.d||"the defender").replace(/%m/g,o.m||"a team-mate").replace(/%p/g,o.p||"").replace(/%f/g,String(o.f||16)), bbOf=(L,x)=>L[Math.min(L.length-1,Math.floor(x*L.length))], bbNo=n=>n.replace(/^(an?|the) /,"");
/* one shot in words. k its kind, o the names, x two numbers 0 to 1, a: {make, block, and1, asst, nm, trans, mv} */
const BBAK={2:{c:"puts %d on the floor with a crossover",b:"goes behind the back, and %d goes down",h:"puts %d on the floor with a hesitation"},1:{c:"has %d stumbling with a crossover",b:"loses %d with one behind the back",h:"has %d stumbling with a hesitation"}};
function bbTell(k,o,x,a){ const K=BBK[k]||BBK.jump, mv=a.mv?bbFill(a.ak&&BBAK[a.ak][a.mv]||BBMV[a.mv],o)+(a.make?" and ":", "):""; if(a.block)return `${o.w} is blocked by ${o.b}`+(k==="layup"||k==="jump"?"":` on ${bbFill(K.n,o)}`);
  if(!a.make)return `${o.w} ${a.mv?mv+"but misses ":"misses "}${bbFill(K.n,o)}`;
  const P=a.asst?bbFill(bbOf(a.nl?BBAS.nl:a.bb?BBAS.bb:x[1]<0.62?BBAS.any:BBAS[a.trans?"brk":a.nm]||BBAS.any,(x[1]*7.3)%1),o):""; return `${o.w} ${mv}${bbFill(bbOf(K.m,x[0]),mv&&mv.includes(o.d)?Object.assign({},o,{d:"him"}):o)}${a.and1?", and is fouled":""}${P?", "+P:""}` }
