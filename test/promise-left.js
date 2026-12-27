/* A contract promise, when you take another job. Your word is given to a man whose deal is up this summer; then you stay, or you go.
     STAYED   it is settled as before: kept or broken, and counts for or against your word.
     LEFT     it closes as "left", in the year you went; it counts as neither kept nor broken; his page says you left before it came due; and nothing about it changes the league.
   On the build before the promise stays open for ever, and this fails.     [DIST=folder] node test/promise-left.js [nfl epl ...]     last line: MATCH or MISMATCH */
const path=require('path'), {load}=require('./harness.js'); const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
const G={nfl:['football-coach-pro.html','Kansas City'],nba:['basketball-coach-pro.html','Boston'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Arsenal'],mlb:['baseball-coach-pro.html','Seattle']};
const want=process.argv.slice(2).filter(x=>G[x]), L=want.length?want:['nfl','nhl','epl']; const bad=[]; let done=0;
process.on('exit',()=>{ if(done!==L.length*2){ console.log('  FAIL it stopped after '+done+' of '+L.length*2); console.log('MISMATCH'); process.exitCode=1 } });
const EX=['S','SEA','U','POS','NAMES','newDynasty','simAdvance','commitOffseason','prMake','prBook','repOf','mtOn','mtSkip','memSync','memFact','memAdd','memWho'];
for(const lg of L)for(const go of [false,true]){ const [page,T]=G[lg], A=load({file:path.join(DIST,page),expose:EX,settable:['S'],keepNodes:true}); A.newDynasty(T,5,'T'); A.S.guide=false; const fail=s=>{ bad.push(s); console.log(`  FAIL ${lg} ${go?'left':'stayed'}: ${s}`) };
  let who=null, n=0; while(!A.S.off&&n++<500){ if(!who&&A.SEA.step>=5){ const R=A.SEA.roster[T], i=R.findIndex((p,i)=>p&&p.k&&p.k.yrs<=1&&i<A.POS.length); if(i>=0){ who=R[i].n; A.prMake(A.SEA,T,i,R[i],'contract'); A.memSync(); A.memAdd(A.memWho(R[i],i),{k:'word',w:'contract',y:A.SEA.year,s:A.SEA.step}) } } A.simAdvance() }
  if(!who){ fail('nobody to promise anything to'); done++; continue }
  const y=A.SEA.year, r=()=>Object.values(A.prBook()).find(x=>x.who===who&&x.team===T); if(r().status!=='open')fail('it was settled before the summer: '+r().status); if(A.mtOn())A.mtSkip(true); const w0=A.repOf(T);
  let to=null; if(go){ to=((A.S.off.jobs||[])[0]||{}).team||A.NAMES.find(t=>t!==T); A.S.off.move=to } A.commitOffseason(); const w1=A.repOf(T), q=r();
  if(go){ if(A.S.myTeam!==to)fail('he did not move'); if(q.status!=='left')fail('the promise reads '+q.status); if(q.endY!==y)fail('it closed in '+q.endY+', not '+y); if(JSON.stringify(w0)!==JSON.stringify(w1))fail('it counted: '+JSON.stringify(w1));
    const m=(A.S.mem&&A.S.mem.men||[]).find(m=>m.n===who), f=m?m.ev.map(e=>A.memFact(e)).join(' / '):''; if(A.NAMES.some(t=>A.SEA.roster[t].some(p=>p&&p.n===who))&&(!f.includes(`You left for the ${to} job before the talks you promised him came due.`)||/\u2014/.test(f)))fail('his page says: '+f) }
  else if(!/^(kept|broke|gone)$/.test(q.status))fail('the promise reads '+q.status);
  console.log(`  ${lg} ${go?'left for '+to:'stayed'}: ${who}, ${q.status}, his page: ${(A.S.mem&&A.S.mem.men||[]).filter(m=>m.n===who).map(m=>m.ev.map(e=>A.memFact(e)).join(' / '))||'nothing'}`); done++ }
console.log(bad.length?'MISMATCH '+bad.length:'MATCH a promise you leave behind counts as neither kept nor broken');
process.exitCode=bad.length?1:0;
