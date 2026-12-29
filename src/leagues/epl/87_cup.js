/* ============ the FA Cup ============ */
/* The oldest cup in the world, every club in the game in it. Its shape is
   the real one, compressed: the non-league clubs (tiers 5 and 6) fight
   through two qualifying rounds; Leagues One and Two come in at the first
   round, the Premier League and the Championship at the third. Every round
   is an open draw (the first club out of the hat is at home), so a National
   League North side can draw a Premier League club. Ties are midweek, in the
   week of a league round: a club still in it plays twice that week. Level
   after ninety minutes: extra time, then penalties. The semi-finals and the
   final are at Wembley.
   A cup tie never touches a league record or a table (Season._resolve skips
   records for g.cup; the soccer table counts league games only). */
const CUP_ROUNDS=[
  {k:"q3", name:"third qualifying round", short:"Q3",  week:7},
  {k:"q4", name:"fourth qualifying round",short:"Q4",  week:10},
  {k:"r1", name:"first round",            short:"R1",  week:13},
  {k:"r2", name:"second round",           short:"R2",  week:17},
  {k:"r3", name:"third round",            short:"R3",  week:21},
  {k:"r4", name:"fourth round",           short:"R4",  week:25},
  {k:"r5", name:"fifth round",            short:"R5",  week:29},
  {k:"qf", name:"quarter-final",          short:"QF",  week:33},
  {k:"sf", name:"semi-final",             short:"SF",  week:38, neutral:true},
  {k:"f",  name:"final",                  short:"Final",week:45, neutral:true}
];
const CUP_WEEKS={}; CUP_ROUNDS.forEach((r,i)=>CUP_WEEKS[r.week]=i);
/* round 146: a club with no division is not a league club. Soccer's continental clubs (88_euro) have no entry
   in CONF or DIVS, and this threw and took the whole team page down with it when the user's next fixture was a
   European tie (render0 -> myTeamView -> nextUpHTML -> cupStake). 0 for an unknown club, which reads as "no
   division gap" and is never used anyway, because cupStake now hands a European tie to euroStake first. */
const cupTier=t=>{ const c=DIVS[CONF[t]]; return c?c.tier:0 };
/* who comes in at each round, and how many of the third qualifying round's
   clubs play (the rest have byes): the numbers make 32 qualifiers, 80 clubs
   in the first round and 64 in the third */
function cupEntrants(k){
  if(k==="q3")return NAMES.filter(t=>cupTier(t)===6);
  if(k==="q4")return NAMES.filter(t=>cupTier(t)===5);
  if(k==="r1")return NAMES.filter(t=>cupTier(t)===3||cupTier(t)===4);
  if(k==="r3")return NAMES.filter(t=>cupTier(t)<=2);
  return [];
}
function cupTitle(i){ return "FA Cup "+CUP_ROUNDS[i].name }
/* draw round i from these clubs into the schedule */
function cupDraw(sea,i,pool){
  const R=CUP_ROUNDS[i], C=sea.cup, rng=C.rng;
  let clubs=rng.shuffle(pool.slice()), byes=[];
  // the third qualifying round: 16 clubs play, 32 go straight through
  if(R.k==="q3"){ byes=clubs.slice(16); clubs=clubs.slice(0,16) }
  C.byes[i]=byes;
  const ties=[];
  for(let j=0;j+1<clubs.length;j+=2){
    const g={week:R.week, home:clubs[j], away:clubs[j+1], cup:true, round:i, conf:false,
      neutral:!!R.neutral, title:cupTitle(i)};
    if(R.neutral)g.site="Wembley";
    ties.push(g); sea.sched.push(g);
  }
  C.draws[i]=ties.map(g=>[g.home,g.away]);
  C.next=i;
}
const _eplInit=LEAGUE.post.init;
LEAGUE.post.init=function(sea){
  _eplInit(sea);
  // the cup draws use their own dice, so the league's results don't change
  // because a cup tie was drawn
  sea.cup={rng:new RNG((sea.year*104729+0xFAC)>>>0), draws:{}, byes:{}, out:{}, played:{}, winner:null, next:0, finalist:null};
  cupDraw(sea,0,cupEntrants("q3"));
};
/* round 147. Grokbot's cup item 5 ("prize money feeding the budget: a run lifts the transfer budget so a good
   run changes the summer") and Muse's blunter finding: "no money or budget figure is visible anywhere in the
   game". Soccer HAS money, but only in the summer: budgetOf() sets a wage budget per tier and tKitty() builds
   the transfer kitty, and tKitty already adds `u.kitty[t]`, a carry-over pot. So prize money needs no new
   economy: it pays into that pot and the next window spends it.
   Paid to EVERY club that wins a tie, not just the user's. A bonus only the player collected would break Ian's
   rule that players who sim are not punished, in the other direction. Figures are £m on budgetOf's own scale,
   where a League Two club lives on 2 to 6 a year, so a long FA Cup run really does change its summer.
   Gated on engine 47: a season already in progress pays nothing and is unmoved. */
const CUP_PRIZE=[0.03,0.05,0.10,0.15,0.30,0.50,0.80,1.30,2.00,4.00];   // q3,q4,r1,r2,r3,r4,r5,qf,sf,final
function cupPrizeOn(){ return typeof ENGINE_V!=="undefined"&&ENGINE_V>=47 }
function cupPrizePay(sea,store,per,i,teams,half){
  if(!cupPrizeOn())return 0;
  const C=sea&&sea[store]; if(!C)return 0;
  C.paid=C.paid||{}; const key=i+(half?"r":""); if(C.paid[key])return 0; C.paid[key]=true;   // never twice
  let amt=per[i]; if(!amt)return 0; if(half)amt=Math.round(amt*50)/100;
  const u=(typeof U!=="undefined"&&U)?U:null;
  C.prize=C.prize||{}; let n=0;
  (teams||[]).forEach(t=>{ if(!t)return; n++;
    C.prize[t]=Math.round(((C.prize[t]||0)+amt)*100)/100;
    if(u){ u.kitty=u.kitty||{}; u.kitty[t]=Math.round(((u.kitty[t]||0)+amt)*100)/100 } });
  return n;
}
/* what a club has banked from both cups this season, for the screen */
function cupPrizeOf(sea,t){ const a=(sea&&sea.cup&&sea.cup.prize&&sea.cup.prize[t])||0,
  b=(sea&&sea.lcup&&sea.lcup.prize&&sea.lcup.prize[t])||0; return Math.round((a+b+((sea&&sea.etro&&sea.etro.prize&&sea.etro.prize[t])||0))*100)/100 }
LEAGUE.afterWeek=function(sea,w){
  const C=sea.cup; if(!C)return;
  const i=CUP_WEEKS[w]; if(i===undefined)return;
  /* round 146: a European tie is pushed as a cup game (it needs a cup's semantics: no league record, knockout
     rules) but it is NOT an FA Cup tie, so it must not be harvested as one. It carries `euro`. */
  /* round 146 Build 2: nor a Carabao Cup tie. Same fault, second competition: a cup-shaped game that is not
     this cup's must not be harvested as a round of it. */
  const games=(sea.weeks[w]&&sea.weeks[w].games||[]).filter(g=>g.cup&&g.euro===undefined&&g.lcup===undefined);
  C.played[i]=games;
  const win=[];
  games.forEach(g=>{ win.push(g.winner); C.out[g.loser]=i });
  cupPrizePay(sea,"cup",CUP_PRIZE,i,win);                       // everyone who won a tie banks the round's money
  if(i===CUP_ROUNDS.length-1){ C.winner=win[0]||null; C.finalist=games[0]?games[0].loser:null;
    cupPrizePay(sea,"cup",CUP_PRIZE,i,[C.finalist],true); return }   // the beaten finalist takes half
  const pool=win.concat(C.byes[i]||[]).concat(cupEntrants(CUP_ROUNDS[i+1].k));
  cupDraw(sea,i+1,pool);
};
/* where a club went out (or "winners"), for the history and the card */
function cupFate(sea,t){
  const C=sea&&sea.cup; if(!C)return null;
  if(C.winner===t)return "Winners";
  if(C.out[t]!==undefined)return C.out[t]===CUP_ROUNDS.length-1?"Runners-up":"Out in the "+CUP_ROUNDS[C.out[t]].name;
  return null;
}
/* the midweek date of a cup tie: three days after the league round's Saturday */
function cupDate(w){
  const d=LEAGUE.dates[w]||""; const m=d.split(" "), M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const mi=M.indexOf(m[0]); if(mi<0)return d;
  const dt=new Date(Date.UTC(mi>=7?2026:2027,mi,+m[1]+3)); return "Tue "+M[dt.getUTCMonth()]+" "+dt.getUTCDate();
}
/* the line on the next-up card: who they are, from where you stand */
function cupStake(my,opp,g){
  /* a European tie is pushed cup-shaped (it needs a cup's semantics), so it arrives here. It is NOT an FA Cup
     tie: it has no round in CUP_ROUNDS, so R.k threw as surely as cupTier did. Europe says its own piece. */
  if(g&&g.euro!==undefined&&typeof euroStake==="function")return euroStake(my,opp,g);
  const d=cupTier(opp)-cupTier(my), R=CUP_ROUNDS[g.round];
  if(!R)return `A tie between equals.`;
  const lvl=n=>n===1?"a division":n+" divisions";
  if(R.k==="f")return "The final. The oldest trophy in the world.";
  if(R.k==="sf")return "A semi-final at Wembley. One more win and you're in the final.";
  if(d<=-2)return `${esc(opp)} are ${lvl(-d)} above you. This is what the cup is for.`;
  if(d===-1)return `${esc(opp)} are a division above you. Upsets happen every round.`;
  if(d>=2)return `${esc(opp)} are ${lvl(d)} below you, and this is their cup final. Don't be the story.`;
  if(d===1)return `${esc(opp)} are a division below you. A banana skin.`;
  return `A tie between equals.`;
}
LEAGUE.cup={name:"FA Cup", tag:"FA CUP", rule:"Level after ninety: extra time, then penalties.", rounds:CUP_ROUNDS, fate:cupFate, date:cupDate, weeks:CUP_WEEKS, stake:cupStake,
  objective:my=>{ const tier=DIVS[CONF[my]].tier, want=tier<=2?7:tier<=4?4:2; return {k:"cup",round:want,l:`Reach the FA Cup ${CUP_ROUNDS[want].name}`} }};
/* a trophy to celebrate the moment it's won, not at the end of the season */
LEAGUE.trophyNow=(sea,t)=>sea&&sea.cup&&sea.cup.winner===t?{key:"facup",line:"FA Cup winners"}:null;
/* the season card: a cup win, or a final */
LEAGUE.cardLine=(h,team)=>{ const c=h&&h.league&&h.league.cup; if(!c||!c.mine)return null;
  return c.mine==="Winners"?"FA CUP WINNERS":c.mine==="Runners-up"?"FA Cup finalists":null };
/* a cup week is two turns: the league round, then the cup ties (Season.advance) */
LEAGUE.splitCup=true;
