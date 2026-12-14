/* Round 153: what does the shared team page actually offer in the six non-soccer games? Census its data
   attributes rather than looking for soccer's, which is how an earlier probe concluded, wrongly, that football
   has no team sheet at all.
     node tools/measure/_sheetcensus.js [dist] */
const {chromium}=require('playwright'), path=require('path');
const DIST=process.argv[2]||'dist';
const G=[['football-coach-pro.html','Green Bay'],['football-coach.html','Alabama'],['basketball-coach-pro.html','Boston'],
         ['basketball-coach.html','Duke'],['hockey-coach-pro.html','Boston'],['baseball-coach-pro.html','Boston'],['soccer-coach.html','Arsenal']];
(async()=>{ const b=await chromium.launch();
 for(const [f,t] of G){ const p=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();
  await p.goto('file://'+path.resolve(DIST,f)); await p.waitForTimeout(400);
  await p.evaluate(t=>{ newDynasty(t,7,'T'); S.title=false; S.guide=false; render() },t);
  const r=await p.evaluate(()=>{ gameSel=null; playerSel=null; tacticsOpen=true; render();
    const A=document.getElementById('app'); const cen={};
    [...A.querySelectorAll('*')].forEach(e=>{ for(const a of e.attributes) if(a.name.indexOf('data-')===0) cen[a.name]=(cen[a.name]||0)+1 });
    const heads=[...A.querySelectorAll('.grouphead')].map(h=>h.textContent.trim().slice(0,36));
    return {cen, heads, chars:A.textContent.replace(/\s+/g,' ').length} });
  console.log('  == '+f.replace('-coach','').replace('.html',''));
  console.log('     attrs: '+JSON.stringify(r.cen).slice(0,190));
  console.log('     heads: '+JSON.stringify(r.heads).slice(0,170));
  await p.close() }
 await b.close(); })();
