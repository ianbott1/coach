/* Round 152, the access half of Ian's item 3: "These are also natural points to change team and tactics so it
   should be easy to access that page or leave the game and come back." Counts, per sport, whether the live screen
   carries the Team and tactics button and the Leave button, BOTH in open play and at a break (live.ask set). */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const [f,team] of GAMES){
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
    for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
    const has=()=>p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
      return { ask:!!live.ask, tac:!!document.getElementById('wtactics'), leave:!!document.getElementById('wleave'),
               hasPage:typeof sportTacticsView==="function", xi:!!(live.eng&&live.eng.XI) } });
    let play=null, brk=null;
    for(let i=0;i<300;i++){ await p.waitForTimeout(100); const r=await has(); if(!r)break;
      if(r.ask){ if(!brk)brk=r; if(play)break; try{ await p.evaluate(()=>answerLive(live.ask.dp.opts[0][0])) }catch(e){} }
      else { if(!play)play=r; if(brk)break } }
    const row=(lbl,r)=>'    '+lbl.padEnd(10)+(r?('tactics button '+(r.tac?'yes':'NO ')+'   leave button '+(r.leave?'yes':'NO ')
        +'   has a tactics page '+(r.hasPage?'yes':'no')+'   engine XI '+(r.xi?'yes':'no')):'never reached');
    console.log('  '+f.replace('-coach','').replace('.html',''));
    console.log(row('open play',play)); console.log(row('at a break',brk));
    if(!play||!play.tac||!play.leave)bad++; if(!brk||!brk.tac||!brk.leave)bad++;
    await p.close();
  }
  await b.close();
  console.log('  cases missing a control: '+bad+' of 10');
  console.log(bad?'MISMATCH':'MATCH');
})();
