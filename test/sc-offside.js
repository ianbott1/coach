/* Round 154 (Instinct, 14 December evening): "a 200-match seeded sample produces 3.43 offsides a match, and two
   full hands-on matches on the default watch view showed zero, with no offside commentary, while fouls from the
   same mechanism do appear."

   Reading the code says this should already work: spCounts increments off, spTally sums it, and the team stats
   panel carries an Offsides row. So this measures instead, over really-played games, taking three numbers for each:
     produced   the engine's own count from the stretches (spCounts)
     tallied    what spTally makes of them, which is what the live strip reads
     shown      the number the team stats panel actually prints
   A gap between produced and shown is the fault Instinct reported.

   Two earlier versions of this probe were wrong and are worth recording. The first called skipLive() and then read
   live.g, but skipLive CLEARS live, so it reported "0 matches read" on a working game. The second read SEA.weeks,
   whose finished games carry NO drives at all: once a match ends its stretches are gone, which is the replay
   contract. Playing the season in process, the way test/sc-ledger.js does, is the route that has the drives.

     node test/sc-offside.js [dist] [steps]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv.slice(2).find(a=>!/^\d+$/.test(a))||process.env.DIST||path.join(__dirname,'..','dist');
const STEPS=+(process.argv.slice(2).find(a=>/^\d+$/.test(a))||46);
const A=load({file:path.join(DIR,'soccer-coach.html'),settable:['live','teamLines'],
  expose:['S','SEA','U','newDynasty','doAdvance','live','HL_SPORT','teamLines','sportBox','ENGINE_V','POS','LOG_CUP','scTier']});
A.newDynasty('Arsenal',7,'T');

const games=[]; const seen=new Set(); const orig=A.teamLines;
A.teamLines=function(rng,c){ const out=orig(rng,c);
  try{ if(c&&c.drives&&c.drives.length&&!seen.has(c.drives)){ seen.add(c.drives);
    const sv=A.live, L={g:{home:c.home,away:c.away},drives:c.drives,done:true,step:0}; A.live=L;
    const had=c.drives.map(d=>d&&'_ev' in d);
    let prod=[0,0], ends={};
    c.drives.forEach(d=>{ let q=null; try{ q=A.HL_SPORT.spCounts(L,d) }catch(e){}
      if(q){ prod[0]+=q[0].off; prod[1]+=q[1].off }
      let P=null; try{ P=A.HL_SPORT.spPlan(L,d) }catch(e){}
      if(P&&P.moves)P.moves.forEach(m=>{ ends[m.end]=(ends[m.end]||0)+1 }) });
    let tal=null, shown=null;
    try{ const T=A.HL_SPORT.spTally(L,c.drives.length,null,null); tal=T&&T.o?[T.o[0].off,T.o[1].off]:null }catch(e){ tal='ERR' }
    try{ const T=A.HL_SPORT.liveStats(L), tt=T&&T.__team;
      if(tt){ const r=(tt[c.home]||[]).find(x=>x[0]==='Offsides'); shown=r?r[1]:'no row' } else shown='no team block' }catch(e){ shown='ERR '+e.message }
    c.drives.forEach((d,i)=>{ if(d&&!had[i])delete d._ev }); A.live=sv;
    games.push({h:c.home,a:c.away,prod:prod,tal:tal,shown:shown,ends:ends,dr:c.drives.length}) } }catch(e){ games.push({err:String(e.stack).slice(0,200)}) }
  return out };

for(let i=0;i<STEPS;i++){ try{ A.doAdvance() }catch(e){ break } }

const good=games.filter(g=>!g.err);
let prodT=0, talT=0, shownT=0, ends={}, nShown=0;
good.forEach(g=>{ prodT+=g.prod[0]+g.prod[1]; if(Array.isArray(g.tal))talT+=g.tal[0]+g.tal[1];
  if(typeof g.shown==='number'){ shownT+=g.shown; nShown++ }
  Object.entries(g.ends).forEach(([k,v])=>ends[k]=(ends[k]||0)+v) });
good.slice(0,6).forEach(g=>console.log(`    ${g.h} v ${g.a}: produced ${JSON.stringify(g.prod)}, tallied ${JSON.stringify(g.tal)}, panel ${g.shown}, stretches ${g.dr}`));
console.log('  move endings across the sample: '+JSON.stringify(ends));
console.log(`  games ${good.length}: produced ${prodT} offsides (${(prodT/Math.max(1,good.length)).toFixed(2)} a match), tallied ${talT}, panel printed ${shownT} over ${nShown} home columns`);
const fails=[];
if(!good.length)fails.push('no games read at all');
if(good.length&&prodT===0)fails.push('the engine produced no offsides in the whole sample');
if(prodT>0&&talT===0)fails.push('produced but spTally counted none');
if(prodT>0&&shownT===0)fails.push('produced but the panel printed none');
if(games.some(g=>g.err))fails.push('harness: '+games.find(g=>g.err).err);
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length) } else console.log('MATCH');
