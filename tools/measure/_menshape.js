/* Round 152: hlStatRows feeds HL_SPORT.liveStats(live), which reads live.drives, the FULL list, not liveShown().
   The team box had the same flaw and it leaked. Print each sport's men's rows at a moment when the engine is
   ahead of the board, so the spoiler check can be written against what the rows really say.
     node tools/measure/_menshape.js [mode] */
const {chromium}=require('playwright'), path=require('path');
const MODE=process.argv[2]||'goals';
const G=[['football-coach-pro.html','Green Bay'],['basketball-coach-pro.html','Boston'],['hockey-coach-pro.html','Boston'],
         ['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of G){ const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve('dist',f)); await p.waitForTimeout(400);
  await p.evaluate(([t,m])=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; S.highlights=m; render() },[t,MODE]);
  for(let i=0;i<8;i++){ if(await p.evaluate(()=>typeof live!=="undefined"&&!!live))break; await p.evaluate(()=>doAdvance()); await p.waitForTimeout(350) }
  let shown=0, out=[];
  for(let i=0;i<1600;i++){ await p.waitForTimeout(60);
    const st=await p.evaluate(()=>{ if(!live)return {gone:1}; if(live.done)return {done:1};
      const wn=[...document.querySelectorAll('.wside .wn')].slice(0,2).map(x=>+x.textContent.trim());
      const rows=[...document.querySelectorAll('.lsrow')].map(r=>r.textContent.replace(/\s+/g,' ').trim());
      const ahead=(live.eng.h+live.eng.a)-(wn.length===2?wn[0]+wn[1]:0);
      return {ask:!!live.ask, board:wn, eng:[live.eng.h,live.eng.a], ahead, rows:rows.slice(0,4), nrows:rows.length,
              shownN:(typeof liveShown==="function")?liveShown().length:null, allN:(live.drives||[]).length} });
    if(st.gone||st.done)break;
    if(st.rows&&st.rows.length&&st.ahead>0&&shown<1){ shown++;
      out.push('board '+st.board.join('-')+'  engine '+st.eng.join('-')+'  drives shown '+st.shownN+' of '+st.allN);
      st.rows.forEach(r=>out.push('   '+r.slice(0,100))) }
    if(st.ask)await p.evaluate(()=>{ try{ answerLive(live.ask.dp.opts[0][0]) }catch(e){} }) }
  console.log('  == '+f.replace('-coach','').replace('.html',''));
  (out.length?out:['   never caught the engine ahead of the board']).forEach(l=>console.log('  '+l));
  await p.close() }
 await b.close(); })();
