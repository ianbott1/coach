/* Every one of baseball's five advice bands must actually reach a player.
   FAILS ON THE PUBLISHED BUILD by design: there the thresholds are 0.12/0.04 against fits that span
   -0.175..+0.206, so "Your men are built for this" fires on 1% of reads and "haven't got" on 2%, with 54% flat.
   Round 167 recalibrated them to 0.08/0.03, measured at 6% / 22% / 38% / 24% / 10%.
   It reads THE PAGE'S OWN WORDS through sportTacFit, never a threshold re-applied here: the first version
   recomputed the bands itself and so reported the old thresholds on a build carrying new ones.
     node test/bs-bands.js          last line: MATCH or MISMATCH

   What values does baseball's tactical fit actually take, and how often does each advice band fire?
   The bands were written for a /20 scale that had never run: measured over 30 clubs x 4 fitted options the fits
   span about -0.117..+0.117, so the two strong bands at |v|>0.12 CANNOT fire, and most reads come out flat. This
   prints the distribution so thresholds are chosen from data rather than guessed, and the band counts before and
   after a proposed set.
     node tools/measure/bs-bands.js            [SEEDS=3] */
const path=require('path');
const {load}=require(path.join(__dirname,'..','..','test','harness.js'));
const SEEDS=+(process.env.SEEDS||3);
const vals=[]; const words={};
for(let s=1;s<=SEEDS;s++){
  const A=load({file:path.join(__dirname,'..','..',process.env.DIST||'dist/site','baseball-coach-pro.html'),
    expose:['newDynasty','SEA','S','BS_TAC','bsTacShape','bsTacFit','sportTacFit','NAMES','ENGINE_V']});
  A.newDynasty('Seattle',s,'T');
  const teams=Object.keys(A.SEA.roster||{});
  const keep=A.SEA.userTeam;
  teams.forEach(t=>{
    const S0=A.bsTacShape(A.SEA,t); if(!S0)return;
    /* read the PAGE'S OWN words, never a threshold this file re-applies: the first version recomputed the bands
       here, so it reported the old thresholds on a build carrying new ones and could never have seen the change
       it was written to check */
    A.SEA.userTeam=t;
    Object.keys(A.BS_TAC||{}).forEach(k=>{
      const grp=A.BS_TAC[k]; if(!grp||!grp.opts)return;
      Object.keys(grp.opts).forEach(o=>{ if(!grp.opts[o]||!grp.opts[o].fit)return;
        vals.push(A.bsTacFit(S0,grp.opts[o]));
        const w=A.sportTacFit(k,o); if(w)words[w]=(words[w]||0)+1 }) });
  });
  A.SEA.userTeam=keep;
  if(s===1)console.log(`    engine ${A.ENGINE_V}, ${teams.length} clubs a season`);
}
vals.sort((a,b)=>a-b);
const q=f=>vals[Math.min(vals.length-1,Math.max(0,Math.round(f*(vals.length-1))))];
console.log(`    ${vals.length} fits measured over ${SEEDS} seeds`);
console.log(`    span ${vals[0].toFixed(4)} .. ${vals[vals.length-1].toFixed(4)}`);
console.log(`    percentiles  5% ${q(.05).toFixed(4)}  10% ${q(.10).toFixed(4)}  25% ${q(.25).toFixed(4)}  50% ${q(.50).toFixed(4)}  75% ${q(.75).toFixed(4)}  90% ${q(.90).toFixed(4)}  95% ${q(.95).toFixed(4)}`);
function bands(hi,lo,label){
  const n=vals.length;
  const strong=vals.filter(v=>v>hi).length, suits=vals.filter(v=>v>lo&&v<=hi).length;
  const flat=vals.filter(v=>v>=-lo&&v<=lo).length;
  const worse=vals.filter(v=>v< -lo&&v>=-hi).length, against=vals.filter(v=>v< -hi).length;
  const pc=x=>`${x} (${(100*x/n).toFixed(0)}%)`;
  console.log(`    ${label}: built for this ${pc(strong)}, suits ${pc(suits)}, flat ${pc(flat)}, better elsewhere ${pc(worse)}, haven't got ${pc(against)}`);
  return [strong,against];
}
console.log('');
console.log('    THE WORDS THE PAGE ITSELF RETURNED:');
const tot=Object.values(words).reduce((x,y)=>x+y,0)||1;
const ORDER=["Your men are built for this.","This suits your lineup.","Your men take this either way.","Your lineup is better suited to something else.","This asks your men for what they haven't got."];
ORDER.forEach(w=>console.log('      '+String(words[w]||0).padStart(4)+' ('+(100*(words[w]||0)/tot).toFixed(0).padStart(2)+'%)  '+w));
/* a strong band should be uncommon but real, so aim near the 10th and 90th percentile, and keep flat under half */
console.log('');
/* a band a player meets once in a hundred reads tells him nothing, so require each of the five to carry 3% */
const thin=ORDER.filter(w=>(words[w]||0)/tot<0.03);
console.log(thin.length?('MISMATCH '+thin.length+' of the 5 bands fire on under 3% of reads: '+thin.map(w=>w.slice(0,30)).join(' | ')):('MATCH all five bands fire on at least 3% of reads ('+tot+' reads)'));
process.exit(thin.length?1:0);
