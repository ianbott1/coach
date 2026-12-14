/* Round 152: press what is ON SCREEN. At a break, open the tactics page with its button, then press the page's own
   Back and see where it lands. live-access called backToLive() itself, which would hide a Back that does not return.
     node tools/measure/tac-back.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const GAMES=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],
             ['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{
  const b=await chromium.launch(); let bad=0;
  for(const [f,team] of GAMES){
    const name=f.replace('-coach','').replace('.html','');
    const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
    await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
    await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights='key'; S.watchSpeed='rapid'; render() },team);
    for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
    let at=false;
    for(let i=0;i<500;i++){ await p.waitForTimeout(80);
      const st=await p.evaluate(()=>!live?{gone:1}:live.done?{done:1}:{ask:!!live.ask,n:(live.drives||[]).length});
      if(st.gone||st.done)break; if(st.ask&&st.n>0){ at=true; break }
      if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
    if(!at){ console.log('  '+name.padEnd(13)+'never reached an in-game break'); bad++; await p.close(); continue }
    const opened=await p.evaluate(()=>{ const t=document.getElementById('wtactics'); if(!t)return null; t.click();
      return { tac:!!tacticsOpen, away:!!liveAway, backs:document.querySelectorAll('[data-tpback]').length,
               backText:[...document.querySelectorAll('[data-tpback]')].map(b=>(b.textContent||'').trim()).slice(0,3) } });
    /* soccer's page has no [data-tpback]; read the state anyway rather than returning a blank, which made an
       earlier run report "no way back" for a page that carries "Back to the game". */
    const landed=await p.evaluate(()=>{ const bk=document.querySelector('[data-tpback]'); if(bk)bk.click();
      return { tac:!!tacticsOpen, away:!!liveAway, live:(typeof live!=="undefined"&&!!live&&!live.done),
               onMatch:!!document.getElementById('wleave')||!!document.querySelector('.callopts'),
               wback:!!document.getElementById('wback'),
               wbackText:document.getElementById('wback')?(document.getElementById('wback').textContent||'').trim():null,
               view:(typeof view!=="undefined")?String(view):null } });
    const ok=opened&&landed&&(landed.onMatch||landed.wback);
    if(!ok)bad++;
    console.log('  '+name.padEnd(13)+'opened (back buttons '+(opened?opened.backs:'?')+' '+JSON.stringify(opened&&opened.backText)+')'
      +'   after Back: parked '+(landed.away?'STILL':'no')+', on the match '+(landed.onMatch?'yes':'NO')
      +', a way back on screen: '+(landed.wback?JSON.stringify(landed.wbackText):'NONE')
      +'   '+(ok?'ok':'FAIL'));
    await p.close();
  }
  await b.close();
  console.log('  sports where Back did not return to the match: '+bad+' of '+GAMES.length);
  console.log(bad?'MISMATCH':'MATCH');
})();
