/* Round 121: the team page in the six games without soccer's own. From the roster, "Team page" opens it; every starter
   is on it (on the pitch or in the row under it), once; tapping one shows him against his backup, and Start hands the
   job over exactly as the roster's own button does (the two swap places). Soccer still opens its own team and tactics.
     node test/team-page.js     last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const GAMES=['football-coach','football-coach-pro','basketball-coach','basketball-coach-pro','hockey-coach-pro','baseball-coach-pro'];
(async()=>{ const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{ console.log((c?'  ok   ':'  FAIL ')+m); if(!c)bad++ };
  for(const f of GAMES){ const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
    await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),f+'.html')); await p.waitForTimeout(500); await p.click('#qstart'); await p.waitForTimeout(700);
    await p.evaluate(()=>{ S.guide=false; view='team'; teamTab='roster'; render() }); await p.waitForTimeout(200);
    const btn=await p.$('[data-tactics]'); ok(!!btn,`${f}: the roster offers the team page`); if(!btn)continue; await btn.click(); await p.waitForTimeout(200);
    let ids=await p.$$eval('[data-tpon]',a=>a.map(x=>+x.dataset.tpon));
    /* 27 December: football shows one side of the ball at a time, so the eleven and the eleven are read off the two */
    if(/football/.test(f)){ const one=ids; await p.click('[data-tpside="def"]'); await p.waitForTimeout(150); const two=await p.$$eval('[data-tpon]',a=>a.map(x=>+x.dataset.tpon)); const side=async()=>p.$$eval('.tppitch .tacman',a=>a.length); const nd=await side(); await p.click('[data-tpside="off"]'); await p.waitForTimeout(150); const no=await side(); ok(no===11&&nd===11,`${f}: eleven a side (${no} and ${nd})`); ids=[...new Set(one.concat(two))] }
    const nPos=await p.evaluate(()=>POS.length);
    const st=ids.filter(i=>i<nPos); ok(st.length===nPos&&new Set(ids).size===ids.length,`${f}: every starter on it once (${st.length} of ${nPos}, ${ids.length-st.length} on the bench)`);
    const before=await p.evaluate(()=>{ const R=SEA.roster[S.myTeam]; return [R[0].n,R[BK(0)].n] });
    /* round 151: a tap opens his page; under Make changes the first tap picks him up and the second is the man he swaps with */
    await p.click('[data-tpon="0"]'); await p.waitForTimeout(200); ok(await p.evaluate(n=>!!playerSel&&playerSel.name===n,before[0]),`${f}: a tap opens his page (${before[0]})`);
    await p.evaluate(()=>{ playerSel=null; tacticsOpen=true; render() }); await p.waitForTimeout(150);
    await p.click('[data-tpmode="swap"]'); await p.waitForTimeout(150); await p.click('[data-tpon="0"]'); await p.waitForTimeout(150);
    const bk=await p.evaluate(()=>BK(0)), pr=await p.$(`[data-tpon="${bk}"]`); ok(!!pr,`${f}: his backup is on the page to swap with`); if(pr){ await pr.click(); await p.waitForTimeout(250) }
    const after=await p.evaluate(()=>{ const R=SEA.roster[S.myTeam]; return [R[0].n,R[BK(0)].n] });
    ok(after[0]===before[1]&&after[1]===before[0],`${f}: two taps swap them (${before[0]} / ${before[1]} to ${after[0]} / ${after[1]})`);
    ok(await p.$('.tppitch')!==null,`${f}: still on the team page after the change`);
    ok(!errs.length,`${f}: no page errors ${errs.slice(0,2).join(' | ')}`) }
  { const p=await (await b.newContext({viewport:{width:430,height:900}})).newPage(); await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),'soccer-coach.html')); await p.waitForTimeout(500); await p.click('#qstart'); await p.waitForTimeout(700);
    const r=await p.evaluate(()=>{ S.guide=false; tacticsOpen=true; render(); return !!document.querySelector('.tacpitch')&&!document.querySelector('.tppitch') }); ok(r,'soccer: its own team and tactics page') }
  await b.close(); console.log(bad?'MISMATCH':'MATCH every starter, the swap the roster makes') })();
