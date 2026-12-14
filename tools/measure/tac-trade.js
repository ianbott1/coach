/* Round 151: the case the tier showed was missing, and the advisor named. tac-replay.js changes an axis between its
   halves but never TRADES, and a computer club's pick is now fixed for the season, so what that test covers is the
   pick. The fit edge is the other half: tacEdge scores the axis against the roster AS IT STANDS when it is called,
   so a trade could still move a game that was played before it. Record every pre-trade game, trade, rebuild, and
   compare. */
const path=require('path'); const {load}=require(path.resolve(__dirname,'../../test/harness.js'));
const DIR=process.env.DIST||process.argv.slice(2).find(a=>a&&!a.endsWith('.js'))||'dist';
const GAMES=[['baseball-coach-pro.html','Boston',{plate:'work',run:'green'}],
             ['football-coach-pro.html','Green Bay',{lean:'pass',tgt:'star'}],
             ['basketball-coach-pro.html','Boston',{pace:'run',shot:'three'}],
             ['hockey-coach-pro.html','Boston',{sys:'cycle'}]];
let bad=0;
for(const [f,team,axes] of GAMES){
  const A=load({file:path.join(DIR,f),settable:['view','live','gameSel','playerSel'],
    expose:['S','SEA','newDynasty','doAdvance','noteChoice','rebuild','save','tdOffers','tdDo','tacOf','tacEdge','POS']});
  A.newDynasty(team,7,'T');
  const my=A.S.myTeam;
  Object.keys(axes).forEach(k=>{ const was=(A.S.tac||{})[k]||"bal"; A.S.tac=A.S.tac||{}; A.S.tac[k]=axes[k];
    if(typeof A.noteChoice==="function")A.noteChoice(k,was,axes[k]) });
  A.save();
  const mine=()=>{ const o=[]; (A.SEA.weeks||[]).forEach((w,wi)=>(w&&w.games||[]).forEach(g=>{
    if(g.home===my||g.away===my)o.push(wi+':'+g.home+'@'+g.away+' '+g.hp+'-'+g.ap) })); return o };
  /* play until there are games to compare, then trade */
  for(let i=0;i<14;i++)A.doAdvance();
  const before=mine();
  let did=null;
  const R=A.SEA.roster[my]||[];
  for(let i=0;i<R.length&&!did;i++){ if(!R[i])continue;
    let ds=[]; try{ ds=A.tdOffers(i)||[] }catch(e){}
    if(ds.length){ try{ A.tdDo(ds[0]); did=ds[0].t||'a club' }catch(e){} } }
  A.save();
  for(let i=0;i<4;i++)A.doAdvance();
  A.rebuild();
  const after=mine().slice(0,before.length);
  let moved=0; before.forEach((g,i)=>{ if(g!==after[i])moved++ });
  const ok=did&&before.length>0&&moved===0;
  if(!ok)bad++;
  console.log('  '+f.replace('-coach','').replace('.html','').padEnd(14)+(ok?'PASS':'FAIL')
    +'  '+Object.keys(axes).map(k=>k+' '+axes[k]).join(', ')
    +'  traded with '+(did||'NOBODY (no offer found)')
    +'  games before the trade '+before.length+', moved on replay '+moved);
  if(moved)before.forEach((g,i)=>{ if(g!==after[i]&&moved<=6)console.log('      was '+g+'   now '+after[i]) });
}
console.log('  games checked: '+GAMES.length+', failing '+bad);
console.log(bad?'MISMATCH':'MATCH');
