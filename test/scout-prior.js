/* Round 154 (Instinct, 14 December: "label scouting priors until real history exists: hockey, baseball and college
   basketball all show a specific last 6 games split for opponents who are 0-0").

   The report itself is sound: scoutReport builds its six observations from the club's ROSTER, so it is a real read
   of how a side is built. What was false was calling it their last six games when they had played none.

   Groups, each counted and required:
     none   with no games played, the assistant does NOT claim a split of past games
     full   once six games are in, the split is claimed again
     built  with no games played, the assistant says what the squad is BUILT to do

     node test/scout-prior.js [dist]      last line: MATCH or MISMATCH */
const path=require('path'); const {load}=require('./harness.js');
const DIR=process.argv[2]||process.env.DIST||path.join(__dirname,'..','dist');
const GAMES=[['baseball-coach-pro.html','Boston'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['basketball-coach.html','Duke']];
const G={}, fails=[]; const ok=(g,c,m)=>{ G[g]=(G[g]||0)+1; if(!c)fails.push(g+': '+m) };
const lines=[];
for(const [f,team] of GAMES){
  const A=load({file:path.join(DIR,f),settable:['live'],expose:['S','SEA','newDynasty','doAdvance','scoutPrior','ENGINE_V']});
  A.newDynasty(team,7,'T');
  const p0=A.scoutPrior();
  ok('none', !!p0.none, `${f}: at step ${A.SEA.step} scoutPrior said ${JSON.stringify(p0)}`);
  ok('built', !p0.full&&/built/.test(p0.lead||''), `${f}: the no-games wording does not say what the side is built to do: ${p0.lead}`);
  for(let i=0;i<8;i++){ try{ A.doAdvance() }catch(e){ break } }
  const p1=A.scoutPrior();
  ok('full', !!p1.full, `${f}: after ${A.SEA.step} steps scoutPrior still said ${JSON.stringify(p1)}`);
  lines.push(`    ${f}: step 0 -> ${p0.none?'no games, "'+p0.lead+'"':JSON.stringify(p0)} | step ${A.SEA.step} -> ${p1.full?'the split is claimed':JSON.stringify(p1)}`) }
console.log(lines.join('\n'));
console.log('  groups '+JSON.stringify(G));
const empty=['none','full','built'].filter(k=>!G[k]); if(empty.length)fails.push('EMPTY GROUPS: '+empty.join(', '));
if(fails.length){ fails.forEach(f=>console.log('  FAIL '+f)); console.log('MISMATCH '+fails.length) } else console.log('MATCH');
