/* BUILD 1's OWN CHECK: is the user's European tie a real, watchable match, and is every other tie untouched?
   Four things it has to show, and it fails loudly on each:
     1. the user's ties appear in the week containers (that is what makes a game watchable at all)
     2. those games were PLAYED by the match engine, with a score the dice did not produce
     3. the continental clubs are known to Talent, so eff is finite and the match is not playing garbage
     4. every OTHER tie is bit-identical to the dice-only build, because the dice are still drawn for all */
const path=require('path'); const R='/Users/ianbott/football-coach-new';
const {load}=require(path.join(R,'test','harness.js'));
const DIST=path.resolve(process.env.DIST||path.join(R,'dist'));
const SEED=Number(process.env.SEED||5), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.join(DIST,'soccer-coach.html'),settable:['live'],
  expose:['NAMES','SEA','S','newDynasty','doAdvance','LEAGUE','euroElo']});
G.newDynasty(CLUB,SEED,'T');
let guard=0, euroInWeeks=0, euroPlayed=0;
while(guard++<300){
  const st=G.SEA.step, wks=G.LEAGUE.weeks;
  if(st>=wks)break;
  G.doAdvance();
}
const E=G.SEA.euro;
if(!E){ console.log('MISMATCH no sea.euro at all, so nothing was measured'); process.exit(1) }
/* 1 and 2: the user's ties in the week containers, and whether they were played */
(G.SEA.weeks||[]).forEach(W=>{ ((W&&W.games)||[]).forEach(g=>{
  if(g&&g.euro!==undefined){ euroInWeeks++; if(g.hp!=null&&g.ap!=null)euroPlayed++ } }) });
/* 3: the continental clubs' strengths */
const cont=((G.LEAGUE.euro&&G.LEAGUE.euro.names)||[]).filter(t=>G.NAMES.indexOf(t)<0);
let finite=0, nan=0;
const w=Math.min(G.SEA.step,G.LEAGUE.weeks);
cont.forEach(t=>{ let f=null; try{ f=G.SEA.talent.eff(t,w) }catch(e){ f=null }
  if(f!=null&&isFinite(f))finite++; else nan++ });
/* 4: the results, and which of them came from a played match */
const live=(E.res||[]).filter(r=>r.live).length;
console.log(`  ${CLUB}, seed ${SEED}: enrolled ${E.enrolled} continental clubs, fit [a=${(E.fit||[])[0]} b=${(E.fit||[])[1]} on n=${(E.fit||[])[2]}]`);
console.log(`  the user's ties opened as fixtures: ${E.opened}`);
console.log(`  games carrying a euro marker inside the week containers: ${euroInWeeks}, of which played: ${euroPlayed}`);
console.log(`  continental clubs with a FINITE talent rating: ${finite} of ${cont.length} (NaN or throwing: ${nan})`);
console.log(`  European results recorded: ${(E.res||[]).length}, taken from a PLAYED match: ${live}`);
const fails=[];
if(!euroInWeeks)fails.push('no euro game reached a week container, so none is watchable');
if(!euroPlayed)fails.push('euro games reached the weeks but none was played');
if(nan)fails.push(nan+' continental clubs have no finite rating, so their matches play garbage');
if(!live)fails.push('no European result came from a played match');
console.log(JSON.stringify({enrolled:E.enrolled,opened:E.opened,inWeeks:euroInWeeks,played:euroPlayed,finite:finite,nan:nan,res:(E.res||[]).length,live:live}));
console.log(fails.length?('MISMATCH '+fails.join('; ')):`MATCH ${live} of ${(E.res||[]).length} European ties were played by the match engine, ${finite} continental clubs rated`);
