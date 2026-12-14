const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<900;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.n>2)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 const r=await p.evaluate(()=>{ const T=HL_SPORT.liveStats(live); const g=live.g;
   const tt=T.__team; const rows=(tt&&tt[g.home])?tt[g.home].map(x=>Array.isArray(x)?x[0]:(x&&x.l)||JSON.stringify(x).slice(0,30)):null;
   const bx=document.querySelector('.lsbox'); const boxRows=bx?[...bx.querySelectorAll('tr')].map(r=>r.children[0]?r.children[0].textContent.trim():''):null;
   return {summary:rows, box:boxRows} });
 console.log('  the live summary rows: '+JSON.stringify(r.summary));
 console.log('  the box rows:          '+JSON.stringify(r.box));
 await b.close(); })();
