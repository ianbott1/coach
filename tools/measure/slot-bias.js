/* IS THE MATCH ENGINE SYMMETRIC IN ITS TWO SIDES?
   The mirror test needs no calibration to read: play (A,B) and (B,A) on the SAME seed and score the STRONGER
   side each time. A symmetric engine gives mirrored records, so any difference IS the bias.
   Why it matters: matchupElo adds LEAGUE.tuning.hfa to the home side (120 in soccer) and the league's home win
   rate lands on its calibration target, so a slot bias would be absorbed there and invisible. It is NOT
   absorbed where a game is NEUTRAL, and matchupElo has a neutral branch: bowls, a national championship, a
   neutral-site play-off, a cup final, and a European final.
   CONFOUND, controlled: the loop answers in-match prompts with the first option, and prompts belong to the
   USER's side, which userIsHome places. If the deficit follows the user rather than the slot, the bias is the
   probe's. USERHOME=0 moves the user to the away slot; the asks are counted and printed either way.
   Loader: golden.js's own, with an expose list and NO stripping of the page's boot. An earlier version of this
   probe stripped the boot and evaluated in page scope; soccer tolerated it and the other six crashed inside
   render, because newDynasty renders and liveRec read state the boot sets up. */
const path=require('path');
const R='/Users/ianbott/football-coach-new';
/* test/harness.js is the loader that takes an options object with an expose list, which is what sc-pb.js and the
   other engine tests use. golden.js has its own loader that takes a bare path and exposes nothing, which is why
   the first version of this probe had to strip the page's boot and eval in page scope: that is what crashed six
   of the seven sports inside render. */
const {load}=require(path.join(R,'test','harness.js'));
const PAGE=process.env.PAGE||'soccer-coach';
const SEED=Number(process.env.SEED||5), N=Number(process.env.N||400);
const A=Number(process.env.A||1900), B=Number(process.env.B||1800);
const USERHOME=process.env.USERHOME==='0'?false:true;
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
const G=load({file:path.join(DIST,PAGE+'.html'),settable:['live'],
  expose:['NAMES','makeLiveGame','RNG','newDynasty','SEA','S']});
const TEAM=process.env.CLUB||G.NAMES[0];
G.newDynasty(TEAM,SEED,'T');
let ASKS=0;
function play(h,a,seed){
  const e=G.makeLiveGame(new G.RNG(seed),h,a,'balanced','balanced',USERHOME);
  let k=0,fin=null; while(k++<4000){ const q=e.next(); if(q.done){fin=q; break}
    if(q.ask){ ASKS++; e.reply(q.ask.opts?q.ask.opts[0]:0) } }
  /* the FINAL SCORE comes from the engine's own done result (h,a), never from the last drive's sh/sa: football's
     drives carry no sh/sa at all, so reading them there gave 0-0 and reported every game a draw. Verified per
     sport: done h,a equals e.h,e.a in all seven. */
  if(!fin)return {n:0};
  return {h:fin.h, a:fin.a, n:(e.drives||[]).length||1};
}
let fw=0,fd=0,fl=0, mw=0,md=0,ml=0, bad=0;
for(let i=0;i<N;i++){
  const sd=1000+i*37;
  const x=play(A,B,sd), y=play(B,A,sd);
  if(!x.n||!y.n){ bad++; continue }
  if(x.h>x.a)fw++; else if(x.h===x.a)fd++; else fl++;   /* stronger side sits in slot ONE */
  if(y.a>y.h)mw++; else if(y.a===y.h)md++; else ml++;   /* stronger side sits in slot TWO */
}
const n1=fw+fd+fl, n2=mw+md+ml;
if(!n1||!n2){ console.log(`MISMATCH ${PAGE}: no usable pairs (${bad} unusable), so nothing was measured`); process.exit(1) }
console.log(`  ${PAGE}, ${TEAM} seed ${SEED}: ${A} v ${B}, ${n1} mirrored pairs, ${bad} unusable`);
console.log(`    the user sits ${USERHOME?'HOME':'AWAY'}; ${ASKS} in-match prompts answered with the first option`);
console.log(`    stronger side in slot ONE: ${(100*fw/n1).toFixed(1)}% W ${(100*fd/n1).toFixed(1)}% D ${(100*fl/n1).toFixed(1)}% L`);
console.log(`    stronger side in slot TWO: ${(100*mw/n2).toFixed(1)}% W ${(100*md/n2).toFixed(1)}% D ${(100*ml/n2).toFixed(1)}% L`);
const p1=fw/n1,p2=mw/n2, sw=100*(p2-p1);
const se=100*Math.sqrt(p1*(1-p1)/n1+p2*(1-p2)/n2);
console.log(`    slot TWO is worth ${sw>=0?'+':''}${sw.toFixed(1)} points (standard error ${se.toFixed(1)}; ${(Math.abs(sw)/se).toFixed(1)} SE)`);
console.log(JSON.stringify({page:PAGE,team:TEAM,userhome:USERHOME,a:A,b:B,n:n1,slot1:p1,slot2:p2,swing:sw,se:se,asks:ASKS}));
console.log(Math.abs(sw)>3*se?`MISMATCH ${PAGE}: the engine is NOT symmetric in its two sides`
  :`MATCH ${PAGE}: no asymmetry beyond three standard errors`);
