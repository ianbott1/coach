const {chromium}=require('playwright'), path=require('path');
(async()=>{ const b=await chromium.launch(); const p=await (await b.newContext()).newPage();
 await p.goto('file://'+path.resolve('dist','football-coach-pro.html')); await p.waitForTimeout(400);
 await p.evaluate(()=>{ newDynasty('Green Bay',7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() });
 for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
 for(let i=0;i<300;i++){ await p.waitForTimeout(80);
   const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
   if(st.gone||st.done)break; if(st.n>=3)break;
   if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
 console.log('  '+JSON.stringify(await p.evaluate(()=>{ const D=live.drives||[], d=D[0]||{};
   return { myTeam:S.myTeam, fbTacOn:(typeof fbTacOn==="function")?fbTacOn():'no such function',
            engV:(typeof ENGINE_V!=="undefined")?ENGINE_V:null,
            driveKeys:Object.keys(d), driveTeamish:{tm:d.tm,team:d.team,off:d.off,side:d.side,home:d.home},
            plays:Array.isArray(d.pl)?d.pl.length:null, play0:JSON.stringify((d.pl||[])[0]||null).slice(0,220) } })));
 await b.close(); })();
