/* Does the user PLAY their knockout legs and the final, and does the rest of the round keep its own results?
   The knockout is where Europe's drama is: a career that can watch the league phase but not the final would
   be the odd thing. Reports what was opened, what was played, and the champion. */
const path=require('path'); const R='/Users/ianbott/football-coach-new';
const {load}=require(path.join(R,'test','harness.js'));
const FILE=process.env.FILE||path.join(R,'dist','soccer-coach.html');
const SEED=Number(process.env.SEED||5), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(FILE),settable:['live'],
  expose:['NAMES','SEA','S','newDynasty','doAdvance','LEAGUE']});
G.newDynasty(CLUB,SEED,'T');
let g=0; while(g++<500){ if(G.SEA.step>=(G.LEAGUE.weeks+40))break; G.doAdvance() }
const E=G.SEA.euro||{};
let koInWeeks=0, koPlayed=0, koDrives=0;
(G.SEA.weeks||[]).forEach(W=>{ ((W&&W.games)||[]).forEach(x=>{
  if(x&&typeof x.euro==='string'&&x.euro.indexOf('ko:')===0){ koInWeeks++;
    if(x.hp!=null)koPlayed++; koDrives+=(x.drives||[]).length } }) });
let legs=0, liveLegs=0, rounds=[];
Object.keys(E.ko||{}).forEach(k=>{ const K=E.ko[k];
  let mine=null;
  (K.ties||[]).forEach(t=>{ (t.legs||[]).forEach(l=>{ legs++; if(l.live)liveLegs++ });
    if(t.a===CLUB||t.b===CLUB)mine=t });
  rounds.push(`${k}${mine?('(user v '+(mine.a===CLUB?mine.b:mine.a)+', agg '+mine.agg.join('-')+(mine.winner?', won by '+mine.winner:'')+')'):''}`) });
console.log(`  ${CLUB} seed ${SEED} | errors swallowed: ${E.err||0}`);
console.log(`  knockout legs opened as fixtures: ${E.koOpened||0}; in the weeks: ${koInWeeks}; played: ${koPlayed}; drives ${koDrives}`);
console.log(`  knockout legs recorded: ${legs}, of them taken from a played match: ${liveLegs}`);
console.log(`  champion: ${E.champion||'(none)'} | rounds: ${rounds.join(' ')}`);
console.log(JSON.stringify({koOpened:E.koOpened||0,koInWeeks:koInWeeks,koPlayed:koPlayed,koDrives:koDrives,legs:legs,liveLegs:liveLegs,champion:E.champion||null,err:E.err||0}));
