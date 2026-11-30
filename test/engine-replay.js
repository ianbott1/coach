/* A season begun on an older engine replays as it was played (round 74: players' lines moved to engine 4). Plays part of
   a season on an older build (OLD=dir of its pages; by default round 73's pages, from git), saves it, loads the save into this build and
   compares every game, the standings and every player's season line.
     OLD=dir node test/engine-replay.js [file-prefix]       last line: MATCH or MISMATCH */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const src=fs.readFileSync(path.join(__dirname,'golden.js'),'utf8');
const mk=()=>{const m={exports:{}};new Function('require','module',src.slice(0,src.indexOf('const args'))+'\nmodule.exports={load};')(require,m);return m.exports.load};
// the older build: OLD=dir, or the pages of the last engine-3 release (round 73, 787c225) out of the repository's history
// (round 75: and engine 4's, round 74 at 422d434: a season begun there replays too)
const OLD_REVS=['89c9f8b','9ea0017','8bafbc3','dc4c993','77d1f04','d167a0b','c3bda9d','787c225','422d434','d4e4511','ccb8bef','45aadc8','6ca161d','b56cce8','0be3e6a','953f097','30013f3','98999e1','a2b6b14','e8f58c2','446b6e3','796a941','49d1e29','d5adcd9','3ee1819'];   // engines 3 to 17 (rounds 73, 74, 76, 77, 79, 84, 86, 87, 88, 89, 90, 91, 92, 93, 94); c3bda9d: engine 24, round 111 (the merge of the review round broke it unseen); 77d1f04: engine 27, round 114 (round 115: hockey's twelve-man seasons replay on the full-squad build); 8bafbc3: engine 29, round 116 (round 117: soccer's twelve-man seasons replay on four deep); 9ea0017: engine 30, round 117 (round 118: baseball's seasons with the invented arms replay on the build with its own six)
const pages=rev=>{ const d=path.join(require('os').tmpdir(),'engine-replay-'+rev); try{ fs.mkdirSync(d,{recursive:true});
  for(const c of ['football-coach','football-coach-pro','basketball-coach','basketball-coach-pro','hockey-coach-pro','soccer-coach','baseball-coach-pro']){ const f=path.join(d,c+'.html');
    if(!fs.existsSync(f))fs.writeFileSync(f,require('child_process').execSync(`git show ${rev}:${c}.html`,{cwd:path.join(__dirname,'..'),maxBuffer:64<<20})) } }catch(e){ return path.join(d,'missing') } return d };
const OLDS=process.env.OLD?[process.env.OLD]:OLD_REVS.map(pages);
const NEW=process.env.DIST||path.join(__dirname,'..','dist');
const only=process.argv.slice(2).find(a=>!a.startsWith('--'));
const h=o=>crypto.createHash('md5').update(JSON.stringify(o)??'undefined').digest('hex').slice(0,8);
const CASES=[['football-coach.html','Alabama',6],['football-coach-pro.html','Kansas City',7],['basketball-coach.html','Duke',12],['basketball-coach-pro.html','Boston',30],
  ['hockey-coach-pro.html','Boston',30],['soccer-coach.html','Arsenal',14],['baseball-coach-pro.html','Seattle',50]];
const step=api=>{api.doAdvance();let n=0;while(api.live&&!api.live.done&&n++<5000){api.live.ask?api.answerLive(api.live.ask.dp.opts[(n+api.SEA.step)%api.live.ask.dp.opts.length][0]):api.liveTick()}};
const state=api=>{ const E=api.SEA, lines={};
  Object.keys(E.roster||{}).forEach(t=>(E.roster[t]||[]).forEach(p=>{ if(p&&p.st2)lines[t+'|'+p.n]=p.st2 }));
  return {games:E.weeks.map(w=>w.games.map(g=>[g.home,g.away,g.hp,g.ap])),rec:E.rec,lines:lines} };
(async()=>{ let bad=0;
  for(const OLD of OLDS){ if(!fs.existsSync(OLD)){ console.log(`  no older build at ${OLD}`); bad++; continue } console.log(`  from ${path.basename(OLD)}`);
  for(const [f,team,steps] of CASES.filter(c=>!only||c[0].startsWith(only))){
    const A=mk()(path.join(OLD,f)); A.newDynasty(team,3,'T'); for(let i=0;i<steps;i++)step(A);
    const B=mk()(path.join(NEW,f)); await B.loadSave(JSON.stringify(A.S));
    const a=state(A), b=state(B), diffs=Object.keys(a).filter(k=>h(a[k])!==h(b[k]));
    // and on into the season, both builds: the old season keeps its old lines
    for(let i=0;i<4;i++){ step(A); step(B) }
    // round 110: the new build plays your days off as your game ends (skipOffDaysNow); the older one plays them on the
    // next Play. The same days, in the same order: bring the older one up to the same day before comparing
    // (with Play itself: an older build plays a day off a press at a time, so it can have played fewer of your games)
    { let g=0; while(A.SEA.phase==='week'&&A.SEA.step<B.SEA.step&&g++<40)step(A); g=0; while(B.SEA.phase==='week'&&B.SEA.step<A.SEA.step&&g++<40)step(B) }
    const a2=state(A), b2=state(B), d2=Object.keys(a2).filter(k=>h(a2[k])!==h(b2[k]));
    const ok=!diffs.length&&!d2.length; if(!ok)bad++;
    console.log(`  ${ok?'ok  ':'FAIL'} ${f}: ${steps} steps on the older build, reloaded here${diffs.length?' ('+diffs.join(', ')+' differ)':''}; 4 more on each${d2.length?' ('+d2.join(', ')+' differ)':''}`);
  } }
  console.log(bad?`MISMATCH ${bad}`:'MATCH an older season replays as it was played'); process.exit(bad?1:0) })();
