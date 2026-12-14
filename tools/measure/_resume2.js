const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 await p.goto('file://'+path.resolve(process.argv[2]||'dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<400;i++){ await p.waitForTimeout(90);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 await p.evaluate(()=>{ document.getElementById('wtactics').click() });
 await p.evaluate(()=>{ tacticsOpen=false; backToLive() });
 const ui=await p.evaluate(()=>({ paused:!!live.paused,
   buttons:[...document.querySelectorAll('button')].map(b=>(b.textContent||'').replace(/\s+/g,' ').trim()).filter(t=>t&&t.length<28).slice(0,14) }));
 console.log('  paused after coming back: '+ui.paused);
 console.log('  buttons on screen: '+JSON.stringify(ui.buttons));
 await b.close(); })();
