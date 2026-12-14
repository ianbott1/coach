const {chromium}=require('playwright'), path=require('path');
const M=process.argv[2]||'full', D=process.argv[3]||'dist';
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve(D,'football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(m=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights=m; S.watchSpeed='rapid'; render() },M);
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<150;i++){ await p.waitForTimeout(120);
   const r=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
     if(live.ask){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {skip:1} }
     return {n:(live.drives||[]).length} });
   if(!r)break; if(r.skip)continue; if(r.n>=2)break }
 await p.evaluate(()=>{ const d=document.querySelector('details.livestats'); if(d)d.scrollIntoView({block:'center'}) });
 await p.waitForTimeout(300);
 await p.screenshot({path:'dist/phone/_panel-'+M+'-'+(D==='.'?'pub':'new')+'.png'});
 await b.close(); })();
