const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist','soccer-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.watchSpeed='instant'; render() });
 for(let i=0;i<3;i++){ await p.evaluate(()=>{ try{ if(live)skipLive() }catch(e){} try{ doAdvance() }catch(e){} }); await p.waitForTimeout(350) }
 const r=await p.evaluate(()=>{
   view='roster'; gameSel=null; playerSel=null; tacticsOpen=false; render();
   const A=document.getElementById('app');
   return { nextcard:A.querySelectorAll('.nextcard').length, wxline:A.querySelectorAll('.wxline').length,
            heads:[...A.querySelectorAll('.grouphead')].map(h=>h.textContent.trim().slice(0,28)).slice(0,6),
            card:(A.querySelector('.nextcard')||{}).innerHTML } });
 console.log('  soccer: '+JSON.stringify(r));
 await b.close(); })();
