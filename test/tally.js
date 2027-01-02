/* The play counter in the games (core 15_tally; the counter itself is tools/counter). 30 December 2026.
   Each page is served as https://crunchtimecoach.com/ by the test itself, and the counter's address is answered
   here too, so nothing leaves the machine and nothing is ever counted.
     1 counted   open, career, each step of a season and the season arrive, once each, under one random number, with
                 nothing else in them but the site that sent them, on open alone; the start of a new career's screens too
     2 again     a reload the same day sends nothing; the next day sends again, under the same number
     3 moment    a Moment sends moment, and neither play nor career
     4 no matter with the counter answering, refusing, and never answering at all, the same career plays to the same
                 place, with no error, and the refused one stops asking
     5 left out  a test browser, a copy on another address, and a browser that said "Don't count me" send nothing
   DIST=<folder> [ONLY=nfl] node test/tally.js */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path');
const DIST=path.resolve(process.env.DIST||path.join(__dirname,'..','dist')), HOME='https://crunchtimecoach.com/', COUNTER='https://coach-counts.limitless-game.workers.dev/p';
const G=[['nfl','football-coach-pro.html','Green Bay'],['cfb','football-coach.html','Auburn'],['nba','basketball-coach-pro.html','Boston'],['ncaab','basketball-coach.html','Kentucky'],
  ['nhl','hockey-coach-pro.html','Winnipeg'],['epl','soccer-coach.html','Arsenal'],['mlb','baseball-coach-pro.html','Houston']].filter(g=>!process.env.ONLY||g[0]===process.env.ONLY);
let bad=0, checks=0; const ok=(c,m)=>{ checks++; if(!c)bad++; console.log(`  ${c?'ok ':'BAD'} ${m}`) };
(async()=>{ const b=await chromium.launch();
  async function open(f,o){ o=o||{}; const c=o.ctx||await b.newContext({viewport:{width:1000,height:800}}), sent=o.sent||[], errs=[];
    if(!o.ctx){ if(!o.robot)await c.addInitScript(()=>Object.defineProperty(Navigator.prototype,'webdriver',{get:()=>false}));
      if(o.off)await c.addInitScript(()=>localStorage.setItem('coach_count_off','1'));
      await c.route('**/*',r=>{ const u=r.request().url();
        if(u.startsWith(COUNTER)){ sent.push(r.request().postData()); return o.how==='refuse'?r.abort():o.how==='hang'?undefined:r.fulfill({status:204}) }
        const p=path.join(DIST,path.basename(new URL(u).pathname)); return /\.html$/.test(p)&&fs.existsSync(p)?r.fulfill({body:fs.readFileSync(p),contentType:'text/html; charset=utf-8'}):r.fulfill({status:404,body:''}) }) }
    const p=await c.newPage(); p.on('pageerror',e=>errs.push(e.message)); await p.goto((o.at||HOME)+f+(o.q||'')+(o.hash||'')); await p.waitForFunction(()=>typeof S!=='undefined'&&S&&(S._slots||(typeof MOM!=='undefined'&&MOM))); await p.waitForTimeout(150); return {c,p,sent,errs} }
  /* a season by its own presses, then the summer opened; what it came to */
  const season=(p,t)=>p.evaluate(async t=>{ const t0=performance.now(); newDynasty(t,5,'T'); S.title=false; S.watchMode='never'; simOnce=true; let n=0;
    while(SEA.phase!=='done'&&n++<900){ doAdvance(); simOnce=true } for(let i=0;i<9&&!S.off;i++)doAdvance(); await new Promise(r=>setTimeout(r,200));
    return {phase:SEA.phase,off:!!S.off,mark:JSON.stringify([SEA.champion,SEA.rec,S.steps]),ms:Math.round(performance.now()-t0)} },t);
  for(const [lg,f,t] of G){ console.log(lg);
    const A=await open(f), r=await season(A.p,t), say=A.sent.map(x=>x.split(' ')), ids=new Set(say.map(x=>x[0]));
    ok(r.phase==='done'&&r.off,`a season played and its summer opened (${r.ms} ms)`);
    ok(say.map(x=>x[2]).sort().join()==='career,g1,g5,half,open,play,season'&&say.every(x=>x.length===(x[2]==='open'?4:3)&&x[1]===lg)&&say[0][3]==='direct'&&ids.size===1&&/^[0-9a-f]{32}$/.test([...ids][0]),`sent once each: ${say.map(x=>x.slice(1).join(' ')).join(', ')}`);
    const n=A.sent.length; await A.p.close(); const B=await open(f,{ctx:A.c,sent:A.sent}); ok(A.sent.length===n,'the same day again sends nothing');
    await B.p.evaluate(()=>{ const r=JSON.parse(localStorage.getItem('coach_count')); r.day='2020-01-01'; localStorage.setItem('coach_count',JSON.stringify(r)) }); await B.p.close();
    const C=await open(f,{ctx:A.c,sent:A.sent}); ok(A.sent.length===n+1&&A.sent[n]===[...ids][0]+' '+lg+' open direct','another day sends again, under the same number'); await A.c.close();
    const Q=await open(f,{q:'?from=Twitter'}); await Q.p.evaluate(()=>document.querySelector('[data-slot]').click()); await Q.p.waitForFunction(()=>S.setup&&!S.title,null,{timeout:5000}).catch(()=>{}); await Q.p.waitForTimeout(100); await Q.p.evaluate(()=>document.getElementById('cgo').click()); await Q.p.waitForTimeout(150);
    ok(Q.sent.map(x=>x.split(' ').slice(2).join(' ')).join()==='open twitter,setup,pick'&&!Q.errs.length,`the screens of a new career, from a link of Ian's: ${Q.sent.map(x=>x.split(' ').slice(2).join(' ')).join()}`); await Q.c.close();
    const N=await open(f,{}), nk=()=>N.sent.map(x=>x.split(' ')[2]).join(); await N.p.click('#qnow'); await N.p.waitForSelector('#opngo',{timeout:20000}); await N.p.waitForTimeout(150); const n0=nk(); await N.p.click('#opngo'); await N.p.waitForTimeout(150); const n1=nk();
    await N.p.evaluate(()=>{ let g=0; while(live&&!live.done&&g++<6000){ if(live.ask){ live.ask.at=0; answerLive(live.ask.dp.opts[0][0]); continue } live.paused=true; liveTick() } }); await N.p.waitForFunction(()=>!live,null,{timeout:60000}).catch(()=>{}); await N.p.waitForTimeout(300);
    ok(n0==='open,mouse,career'&&n1==='open,mouse,career,play'&&nk()==='open,mouse,career,play,g1'&&!N.errs.length,`Play now sends: ${n0}; taking over: ${n1}; at the end: ${nk()} ${N.errs.join()}`); await N.c.close();
    const M=await open(f,{hash:'#moment'}); await M.p.evaluate(()=>{ document.querySelector('[data-momgo]').click() }); await M.p.waitForFunction(()=>MOM.scr==='live',null,{timeout:120000}); await M.p.waitForTimeout(150);
    ok(M.sent.map(x=>x.split(' ')[2]).join()==='open,moment',`a Moment sends: ${M.sent.map(x=>x.split(' ')[2]).join()}`); await M.c.close();
    for(const how of ['refuse','hang']){ const X=await open(f,{how}), q=await season(X.p,t); ok(q.mark===r.mark&&q.off&&!X.errs.length&&X.sent.length<=9,`counter ${how==='refuse'?'refusing':'never answering'}: same season, no error, ${X.sent.length} asked (${q.ms} ms)${X.errs[0]?' '+X.errs[0]:''}`); await X.c.close() }
    for(const [w,o] of [['a test browser',{robot:true}],['another address',{at:'https://example.com/coach/'}],["Don't count me",{off:true}]]){ const X=await open(f,o); await X.p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false; simOnce=true; doAdvance() },t); await X.p.waitForTimeout(200); ok(!X.sent.length&&!X.errs.length,`${w}: nothing sent${X.errs[0]?' '+X.errs[0]:''}`); await X.c.close() } }
  await b.close(); console.log(bad||!checks?`MISMATCH ${bad} of ${checks}`:`MATCH ${checks} checks`); process.exit(bad||!checks?1:0) })();
