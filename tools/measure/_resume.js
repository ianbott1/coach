const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
 const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 // walk to an in-game break
 for(let i=0;i<400;i++){ await p.waitForTimeout(90);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break;
   if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 const state=()=>p.evaluate(()=>!live?{gone:1}:({ask:!!live.ask,done:!!live.done,paused:!!live.paused,timer:!!live.timer,
   away:(typeof liveAway!=="undefined")&&!!liveAway,tac:(typeof tacticsOpen!=="undefined")&&!!tacticsOpen,n:(live.drives||[]).length}));
 console.log('  at the break:      '+JSON.stringify(await state()));
 await p.evaluate(()=>{ document.getElementById('wtactics').click() });
 console.log('  after wtactics:    '+JSON.stringify(await state()));
 const btn=await p.evaluate(()=>{ const bs=[...document.querySelectorAll('[data-tacax]')]; if(!bs.length)return null;
   const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur[x.dataset.tacax]!==x.dataset.tacopt)||bs[0];
   pick.click(); return pick.dataset.tacax+'='+pick.dataset.tacopt });
 console.log('  flipped '+btn+':   '+JSON.stringify(await state()));
 await p.evaluate(()=>{ tacticsOpen=false; backToLive() });
 console.log('  after backToLive:  '+JSON.stringify(await state()));
 await p.waitForTimeout(1500);
 console.log('  1.5s later:        '+JSON.stringify(await state()));
 await p.evaluate(()=>{ try{ if(live&&live.ask)answerLive(live.ask.dp.opts[0][0]) }catch(e){ return String(e.message) } });
 await p.waitForTimeout(2000);
 console.log('  after answering:   '+JSON.stringify(await state()));
 console.log('  page errors: '+JSON.stringify(errs.slice(0,2)));
 await b.close(); })();
