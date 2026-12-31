/* Ian, 30 December 2026: on a phone a call's answers and the number that matters are on the first screen, and the rest folds away. In a real browser at 390 by 664 and 375 by 553, each sport's calls through one match:
   every answer is inside the window with the page at its top, each is at least 44 pixels tall, a number is shown wherever the call has numbers, the staff open under their fold, and a real tap answers the call.
     node test/call-phone.js [league,league]     DIST=dir */
const {chromium,devices}=require('playwright'), path=require('path');
const G={cfb:['football-coach.html','Alabama'],nfl:['football-coach-pro.html','Kansas City'],ncaab:['basketball-coach.html','Duke'],nba:['basketball-coach-pro.html','Boston'],nhl:['hockey-coach-pro.html','Boston'],epl:['soccer-coach.html','Arsenal'],mlb:['baseball-coach-pro.html','Seattle']};
const only=(process.argv[2]||Object.keys(G).join()).split(','); let bad=0; const ok=(c,m)=>{ if(!c){ bad++; console.log('  FAIL '+m) } };
(async()=>{ const b=await chromium.launch(); const jobs=[]; only.forEach(k=>[[390,664],[375,553]].forEach(v=>jobs.push([k,v])));
 const run=async()=>{ for(let j;(j=jobs.shift());){ const [k,[w,h]]=j,[f,t]=G[k], c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:h},deviceScaleFactor:1}), p=await c.newPage(); const tag=`${k} ${w}x${h}`; p.on('pageerror',e=>ok(0,tag+' page error '+e.message));
  await p.goto('file://'+path.resolve(process.env.DIST||path.join(__dirname,'..','dist'),f)); await p.waitForTimeout(300);
  await p.evaluate(t=>{ newDynasty(t,5,'T'); S.title=false; S.guide=true; S.watchSpeed='fast'; S.highlights='off'; render() },t);
  for(let i=0;i<8;i++){ await p.evaluate(()=>doAdvance()); await p.waitForTimeout(60); if(await p.evaluate(()=>!!live&&!live.done))break }
  let n=0, taps=0, staff=0, nums=0;
  for(let i=0;i<700;i++){ const s=await p.evaluate(()=>{ if(!live||live.done)return 'done'; if(!live.ask)liveTick(); return live&&live.ask?'ask':'t' }); if(s==='done')break; if(s!=='ask')continue; n++;
   const r=await p.evaluate(()=>{ const e=[...document.querySelectorAll('[data-call]')].filter(x=>!x.closest('details:not([open])')).map(x=>x.getBoundingClientRect()), q=x=>!!document.querySelector(x); return {b:Math.max(...e.map(x=>x.bottom)),t:Math.min(...e.map(x=>x.top)),m:Math.min(...e.map(x=>x.height)),y:scrollY,k:live.ask.dp.k,has:q('.evid .evr'),num:q('.cpk .evr'),ov:document.documentElement.scrollWidth-innerWidth} });
   ok(r.b<=h&&r.t>=0&&r.y===0,`${tag} ${r.k}: answers end at ${Math.round(r.b)} of ${h}, page at ${r.y}`); ok(r.m>=43.5,`${tag} ${r.k}: an answer is only ${r.m} tall`); ok(r.ov<=0,`${tag} ${r.k}: the page is ${r.ov} too wide`); if(r.has){ nums++; ok(r.num,`${tag} ${r.k}: no number by the answers`) }
   if(n<=2){ staff+=await p.evaluate(()=>{ const d=document.querySelector('[data-cp="s"]'); if(!d)return 0; const was=d.open; d.open=true; const z=d.querySelector('.say'); const v=!!z&&z.getBoundingClientRect().height>20; d.open=was; return v?1:0 });
    await p.waitForTimeout(750); const key=await p.evaluate(()=>live.ask.dp.h); await p.tap('[data-call]:last-child'); if(await p.evaluate(()=>!!document.querySelector('[data-callarm]'))){ await p.waitForTimeout(300); await p.tap('[data-call]:last-child') }
    const gone=await p.evaluate(k=>!live||!live.ask||live.ask.dp.h!==k,key); ok(gone,`${tag} ${r.k}: a tap did not answer it`); if(gone)taps++; else await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])) }
   else await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])) }
  ok(n>=2&&nums>=1&&staff>=1&&taps>=1,`${tag}: only ${n} calls, ${nums} with numbers, ${staff} staff folds, ${taps} taps`); console.log(`  ${tag}: ${n} calls, ${nums} with numbers, ${staff} staff folds opened, ${taps} answered by a tap`); await c.close() } };
 await Promise.all([run(),run(),run()]); await b.close(); console.log(bad?`MISMATCH ${bad}`:'MATCH the answers are on the first screen'); process.exit(bad?1:0) })();
