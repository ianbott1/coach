/* Round 152 (Ian, Tier 1 item 3): "These are also natural points to change team and tactics so it should be easy to
   access that page or leave the game and come back." Per sport, AT A BREAK (live.ask set): the Team and tactics
   button and the Leave button are there, pressing tactics really opens the tactics page, pressing leave really
   parks the game, and coming back from either restores the SAME break, with the call still pending and the score
   and the drives where they were. Fails on the published build, where a break carries neither button.
     node test/live-access.js [dist]    last line: MATCH or MISMATCH */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{
  const b=await chromium.launch(); let bad=0, checks=0;
  for(const [f,team] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    for(const press of ['wtactics','wleave']){
      const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
      const errs=[]; p.on('pageerror',e=>errs.push(e.message));
      await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(500);
      await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
      for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
      // walk to a break and stop there
      let at=null;
      for(let i=0;i<300;i++){ await p.waitForTimeout(100);
        at=await p.evaluate(()=>{ if(typeof live==="undefined"||!live||live.done)return null;
          /* the pre-match plan is a call too; Ian means a break IN the game, so answer anything that comes
             before a drive has been played and walk on to the real one */
          if(!live.ask)return {wait:1};
          if(!((live.drives||[]).length)){ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} return {wait:1} }
          return { ask:String((live.ask.dp&&live.ask.dp.k)||'call'),
                   h:liveH(), a:liveA(), n:(live.drives||[]).length } });
        if(!at||!at.wait)break }
      if(!at||at.wait){ console.log('  '+name.padEnd(13)+press.padEnd(9)+' never reached a break'); bad++; await p.close(); continue }
      const there=await p.evaluate(id=>!!document.getElementById(id),press);
      // press it, see where we land, then come back and compare the break
      const after=await p.evaluate(id=>{ const el=document.getElementById(id); if(!el)return null; el.click();
        return { away:(typeof liveAway!=="undefined")&&!!liveAway, tac:(typeof tacticsOpen!=="undefined")&&!!tacticsOpen,
                 onTactics:!!document.querySelector('[data-tacset],.tacman,.tacgrid,#tacwrap')||/tactic/i.test(document.getElementById('app').innerHTML.slice(0,4000)) } },press);
      const back=await p.evaluate(()=>{ if(typeof tacticsOpen!=="undefined")tacticsOpen=false; backToLive();
        if(typeof live==="undefined"||!live)return null;
        return { ask:!!live.ask, k:String((live.ask&&live.ask.dp&&live.ask.dp.k)||'call'), h:liveH(), a:liveA(), n:(live.drives||[]).length } });
      const ok= there && after && (press==='wtactics'? after.tac : after.away)
                && back && back.ask && back.k===at.ask && back.h===at.h && back.a===at.a && back.n===at.n;
      checks++; if(!ok)bad++;
      console.log('  '+name.padEnd(13)+press.padEnd(9)+(there?'there':'ABSENT')
        +'   pressed -> '+(after?(press==='wtactics'?('tactics page '+(after.tac?'open':'NOT OPEN')):('parked '+(after.away?'yes':'NO'))):'no button')
        +'   back at the same break: '+(back&&back.ask?('yes, '+back.k+' '+back.h+'-'+back.a+' after '+back.n):'NO')
        +(errs.length?('   page error: '+errs[0].slice(0,40)):'')+'   '+(ok?'ok':'FAIL'));
      await p.close();
    }
  }
  await b.close();
  console.log('  cases: '+checks+' of 10, failures: '+bad);
  console.log(bad?'MISMATCH':'MATCH');
})();
