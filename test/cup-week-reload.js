/* A choice made between the two matches of a soccer cup week belongs to the second one (core 99, stepKey; 27 December 2026). The season plays the
   league match and the midweek tie on one step, and a reload replays the season: the choice was kept by the step alone, so it was replayed from before
   the league match, and results changed (7-0 came back 10-0).
   Four seasons, each making one kind of choice in every such gap: the man featured, a man started, the tactics, a coordinator let go. Saved, reopened from the title
   screen once in a gap and once at the end; every result of the season and the club's own list are compared.
     DIST=. node test/cup-week-reload.js        last line MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path'); const D=path.resolve(process.env.DIST||path.join(__dirname,'..','dist'));
(async()=>{ const b=await chromium.launch(); let bad=0;
  const one=async([kind,seed])=>{ const p=await (await b.newContext()).newPage(), er=[]; p.on('pageerror',e=>er.push(e.message)); await p.goto('file://'+path.join(D,'soccer-coach.html')+'?3d=0'); await p.waitForTimeout(300);
    const snap=()=>p.evaluate(()=>({g:JSON.stringify(SEA.weeks.map(w=>(w.games||[]).map(g=>[g.home,g.away,g.hp,g.ap]))),r:JSON.stringify(SEA.roster[S.myTeam].map(q=>q.n)),half:!!SEA.half,steps:S.steps}));
    const open=async()=>{ await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(700); const s=await p.$$('[data-slot],[data-load],.slotcard'); if(s.length){ await s[0].click(); await p.waitForTimeout(1500) } };
    let n=0, wrong=[]; await p.evaluate(sd=>{ newDynasty('Arsenal',sd,'T'); S.title=false; S.guide=false; S.watchMode='never'; save(); render() },seed);
    for(let part=0;part<2;part++){ n+=await p.evaluate(async([kind,part])=>{ let made=0; for(let k=0;k<60&&SEA.phase==='week';k++){ doAdvance();
          if(SEA.half){ const i=made+1; if(kind==='feature'){ const was=S.featured; S.featured=(3*i+part)%9+1; noteChoice('f',was,S.featured); SEA.featured=S.featured } else if(kind==='start')promote(POS.length+1+i%6); else if(kind==='tactics'){ const was=S.tac; { const TT=sportTacTable(), K=TT?Object.keys(TT):[]; if(!K.length)return -1; const ax=K[i%K.length], op=Object.keys(TT[ax].opts); S.tac=Object.assign({},S.tac||{},{[ax]:op[(i+part)%op.length]}) } noteChoice('t',was,S.tac); SEA.tac=S.tac } else { const L=JSON.stringify(S.fires||{}); fireCoord(part?'dc':'oc'); if(JSON.stringify(S.fires||{})===L)break } made++; if(made>=(kind==='coach'?1:3))break } } await save(); return made },[kind,part]).catch(e=>{ er.push(e.message); return 0 });
      const a=await snap(); await open(); const c=await snap(); if(a.g!==c.g)wrong.push(part?'results at the end':'results in the gap'); if(a.r!==c.r)wrong.push('the list'); if(part===0&&!a.half)wrong.push('never in a gap'); if(n<0)break }
    if(n<0){ console.log(`  --   ${kind}: this engine has no standing tactics in soccer, so there is nothing to replay`); await p.close(); return }
    const ok=n>=(kind==='coach'?2:6)&&!wrong.length&&!er.length; if(!ok)bad++; console.log(`  ${ok?'ok  ':'FAIL'} ${kind}, seed ${seed}: ${n} choices made between two matches; different after a reload: ${wrong.join(', ')||'nothing'}; errors ${er.length} ${er[0]||''}`); await p.close() };
  await Promise.all([['feature',7],['start',7]].map(one)); await Promise.all([['tactics',7],['coach',7]].map(one));
  await b.close(); console.log(bad?'MISMATCH '+bad:'MATCH a cup week comes back as it was played'); process.exit(bad?1:0) })();
