const {chromium}=require('playwright'), path=require('path');
const M=process.argv[2]||'key';
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(m=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights=m; S.watchSpeed='rapid'; render() },M);
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<150;i++){ await p.waitForTimeout(120);
   const r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
     if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
     return {n:(live.drives||[]).length} });
   if(!r)break; if(r.skip)continue; if(r.n>=2)break }
 const out=await p.evaluate(()=>{ const d=document.querySelector('details.livestats'), l=document.getElementById('lstats');
   const R=e=>{ if(!e)return null; const r=e.getBoundingClientRect(); return {top:Math.round(r.top),h:Math.round(r.height),w:Math.round(r.width)} };
   return { panel:R(d), panelOpen:d?d.open:null, summaryText:d&&d.querySelector('summary')?d.querySelector('summary').textContent:null,
            men:R(l), menDisp:l?getComputedStyle(l).display:null, menText:(l&&l.textContent||'').replace(/\s+/g,' ').trim().slice(0,90),
            box:R(d&&d.querySelector('.lsbox')), boxDisp:d&&d.querySelector('.lsbox')?getComputedStyle(d.querySelector('.lsbox')).display:null,
            docH:document.documentElement.scrollHeight } });
 console.log('  mode '+M+': '+JSON.stringify(out));
 await b.close(); })();
