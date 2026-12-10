/* Does Build 1 leave every tie it does NOT play exactly as it was?
   The dice are still drawn for every fixture in the same order, so the answer should be yes, and this is the
   assertion rather than the hope. Prints a hash over the ties the user is NOT in, plus drive counts for the
   ones that were played, so watchability is measured and not assumed. Run it on both builds and compare. */
const path=require('path'),crypto=require('crypto'); const R='/Users/ianbott/football-coach-new';
const {load}=require(path.join(R,'test','harness.js'));
const FILE=process.env.FILE||path.join(R,'dist','soccer-coach.html');
const SEED=Number(process.env.SEED||5), CLUB=process.env.CLUB||'Arsenal';
const G=load({file:path.resolve(FILE),settable:['live'],
  expose:['NAMES','SEA','S','newDynasty','doAdvance','LEAGUE']});
G.newDynasty(CLUB,SEED,'T');
let g=0; while(g++<300){ if(G.SEA.step>=G.LEAGUE.weeks)break; G.doAdvance() }
const E=G.SEA.euro||{};
const mine=t=>t===CLUB;
const others=(E.res||[]).filter(r=>!mine(r.home)&&!mine(r.away))
  .map(r=>`${r.night}|${r.home}|${r.away}|${r.hp}|${r.ap}`);
const h=crypto.createHash('sha1').update(others.join('\n')).digest('hex').slice(0,16);
/* the user's own ties: were they really PLAYED, with a watchable match behind them? */
let played=0, withDrives=0, totalDrives=0;
(G.SEA.weeks||[]).forEach(W=>{ ((W&&W.games)||[]).forEach(x=>{
  if(x&&x.euro!==undefined){ played++; const d=(x.drives||[]).length; if(d){ withDrives++; totalDrives+=d } } }) });
console.log(`  ${path.basename(FILE)} | ${CLUB} seed ${SEED}`);
console.log(`  ties NOT involving the user: ${others.length}, hash ${h}`);
console.log(`  the user's euro games in the weeks: ${played}; carrying live drives: ${withDrives} (${totalDrives} drives in all)`);
console.log(`  of the user's results, taken from a played match: ${(E.res||[]).filter(r=>r.live).length}`);
/* Does the DOMESTIC league change? It must not. A cup week runs talent.advance twice (CLAUDE.md), so eight
   new cup-shaped nights could move injuries and development for all 164 clubs, which would mean the user
   entering Europe rewrote everyone else's domestic season. Hash the final table and the title race. */
const tbl=(G.NAMES||[]).map(t=>{ const r=(G.SEA.rec||{})[t]||[0,0]; const d=(G.SEA.drw||{})[t]||0;
  return `${t}|${r[0]}|${d}|${r[1]}` }).sort();
const th=crypto.createHash('sha1').update(tbl.join('\n')).digest('hex').slice(0,16);
let hurt=0; (G.NAMES||[]).forEach(t=>{ try{ hurt+=(G.SEA.talent.active(t)||[]).length }catch(e){} });
console.log(`  the domestic league: table hash ${th}, men currently out across the league ${hurt}`);
console.log(JSON.stringify({hash:h,others:others.length,played:played,withDrives:withDrives,drives:totalDrives,table:th,hurt:hurt}));
