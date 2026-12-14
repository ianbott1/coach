const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve('dist','soccer-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<500;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 console.log('  '+JSON.stringify(await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return {noBtn:1}; t.click();
   const ds={};
   document.querySelectorAll('button,[data-ns],[role=button]').forEach(e=>{
     const ks=Object.keys(e.dataset||{}); if(!ks.length)return; ks.forEach(k=>{ ds[k]=(ds[k]||0)+1 }) });
   return { tacOpen:!!tacticsOpen, dataAttrs:ds,
            headings:[...document.querySelectorAll('.grouphead,h2,h3')].map(x=>(x.textContent||'').trim().slice(0,26)).slice(0,8) } })));
 await b.close(); })();
