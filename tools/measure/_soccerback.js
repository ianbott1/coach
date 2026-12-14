const {chromium}=require('playwright'), path=require('path');
const D=process.argv[2]||'dist';
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve(D,'soccer-coach.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Arsenal',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<500;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 console.log('  before opening: '+JSON.stringify(await p.evaluate(()=>({away:!!liveAway,tac:!!tacticsOpen,wback:!!document.getElementById('wback')}))));
 console.log('  '+JSON.stringify(await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return {noBtn:1}; t.click();
   const btns=[...document.querySelectorAll('button')].map(b=>({t:(b.textContent||'').replace(/\s+/g,' ').trim().slice(0,22),
     id:b.id||null, d:Object.keys(b.dataset||{}).join(',')||null})).filter(x=>x.t||x.id).slice(0,16);
   return { away:!!liveAway, tac:!!tacticsOpen, wback:!!document.getElementById('wback'), buttons:btns } })));
 await b.close(); })();
