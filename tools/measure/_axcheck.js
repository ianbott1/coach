const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<500;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.ask&&st.n>0)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 const rd=()=>p.evaluate(()=>{ const tm=S.myTeam;
   return { tac:JSON.stringify(S.tac||{}), seaTac:JSON.stringify((typeof SEA!=="undefined"&&SEA&&SEA.tac)||{}),
            tacOf:JSON.stringify(typeof tacOf==="function"?tacOf(SEA,tm):null),
            pp:typeof fbTacPass==="function"?fbTacPass(SEA,tm):null,
            tw:typeof fbTacTw==="function"?fbTacTw(SEA,tm):null,
            FBTAC:(typeof FBTAC!=="undefined"&&FBTAC)?JSON.stringify(FBTAC):null } });
 console.log('  before: '+JSON.stringify(await rd()));
 const did=await p.evaluate(()=>{ document.getElementById('wtactics').click();
   const bs=[...document.querySelectorAll('[data-tacax]')].filter(x=>x.dataset.tacax==='lean');
   if(!bs.length)return {no:'no lean buttons'};
   const cur=(S&&S.tac)||{}; const pick=bs.find(x=>cur.lean!==x.dataset.tacopt)||bs[0];
   const v=pick.dataset.tacopt; pick.click(); tacticsOpen=false; backToLive(); return {v} });
 console.log('  flipped: '+JSON.stringify(did));
 console.log('  after:  '+JSON.stringify(await rd()));
 // play on, and read FBTAC as each of the next drives is built
 for(let i=0;i<300;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length,
     fb:(typeof FBTAC!=="undefined"&&FBTAC)?JSON.stringify(FBTAC):null, tm:(live.drives||[]).slice(-1)[0]?((live.drives||[]).slice(-1)[0].tm||null):null});
   if(st.gone||st.done){ console.log('  ended'); break }
   if(st.fb){ console.log('  next drives: FBTAC='+st.fb+'  drives='+st.n+'  last drive team='+st.tm+'  (my team '+(await p.evaluate(()=>S.myTeam))+')'); break }
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 await b.close(); })();
